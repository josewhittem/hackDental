// Leads, visitantes y tareas pendientes en Upstash Redis.
//   lead:{id}          hash con todos los datos del lead
//   leads:all          zset (fecha → id) para listar
//   lead:em:{email} / lead:ph:{tel}   id del lead (para no duplicar)
//   vis:{vid}          hash del visitante (origen, respuestas del test, clics)
//   wa:{code}          vid del visitante que pulsó WhatsApp con ese código
//   tasks              lista de tareas que fallaron y se reintentan cada noche
import { pipeline, cmd, toObj, redisReady } from '../ab/redis';
import { clean } from './util';

export type State = 'nuevo' | 'contactado' | 'reunion' | 'cliente' | 'descartado';
export const STATES: Record<State, string> = { nuevo: 'Nuevo', contactado: 'Contactado', reunion: 'Reunión', cliente: 'Cliente', descartado: 'Descartado' };

export interface Lead {
  id: string; ts: number; from: string; page: string;
  name: string; email: string; phone: string; website: string;
  consent: string;            // all | none | '' (cookies)
  consentText: string;        // qué aceptó en el último formulario y cuándo
  mailOk: number;             // cuándo aceptó recibir correos comerciales (0: no lo ha aceptado)
  vid: string; ref: string;   // visitante y código de WhatsApp
  utm_source: string; utm_medium: string; utm_campaign: string; utm_content: string; utm_term: string;
  fbclid: string; gclid: string; fbp: string; fbc: string; landing: string;
  country: string; city: string; ip: string; ua: string;
  qa: string;                 // respuestas del test, JSON de índices
  filtro: string;             // respuestas del filtro de /rediseno-solicitud, en texto
  fit: number; intent: number; total: number; grade: string; why: string;
  state: State; stateTs: number; notes: string; value: number;
  qualified: number; ebookOpened: number; resubmits: number; waClicks: number; visits: number;
  eid: string;                // event_id del evento Lead (navegador + servidor)
  capi: string;               // resultados de la API de conversiones (texto corto)
  notified: number; ebookSent: number; spam: number;
}

export const emptyLead = (): Lead => ({
  id: '', ts: 0, from: '', page: '', name: '', email: '', phone: '', website: '', consent: '', consentText: '', mailOk: 0, vid: '', ref: '',
  utm_source: '', utm_medium: '', utm_campaign: '', utm_content: '', utm_term: '', fbclid: '', gclid: '', fbp: '', fbc: '', landing: '',
  country: '', city: '', ip: '', ua: '', qa: '', filtro: '', fit: 0, intent: 0, total: 0, grade: '', why: '', state: 'nuevo', stateTs: 0, notes: '', value: 0,
  qualified: 0, ebookOpened: 0, resubmits: 0, waClicks: 0, visits: 0, eid: '', capi: '', notified: 0, ebookSent: 0, spam: 0,
});

const NUM = new Set(['ts', 'fit', 'intent', 'total', 'stateTs', 'value', 'qualified', 'ebookOpened', 'resubmits', 'waClicks', 'visits', 'notified', 'ebookSent', 'spam', 'mailOk']);

export function fromHash(h: Record<string, string>): Lead | null {
  if (!h.id) return null;
  const l = emptyLead() as unknown as Record<string, unknown>;
  for (const [k, v] of Object.entries(h)) l[k] = NUM.has(k) ? Number(v) || 0 : v;
  return l as unknown as Lead;
}

const flat = (l: Partial<Lead>) => Object.entries(l).filter(([, v]) => v !== undefined).flatMap(([k, v]) => [k, String(v ?? '')]);

export async function getLead(id: string): Promise<Lead | null> {
  if (!id) return null;
  return fromHash(toObj(await cmd(['HGETALL', `lead:${clean(id, 40)}`])));
}

export async function findLead(email: string, phone: string): Promise<Lead | null> {
  const c: (string | number)[][] = [];
  if (email) c.push(['GET', `lead:em:${email}`]);
  if (phone) c.push(['GET', `lead:ph:${phone}`]);
  if (!c.length) return null;
  const r = await pipeline(c);
  const id = r.find((x) => typeof x === 'string' && x) as string | undefined;
  return id ? getLead(id) : null;
}

export async function saveLead(l: Lead) {
  const c: (string | number)[][] = [['HSET', `lead:${l.id}`, ...flat(l)], ['ZADD', 'leads:all', l.ts, l.id]];
  if (l.email) c.push(['SET', `lead:em:${l.email}`, l.id]);
  if (l.phone) c.push(['SET', `lead:ph:${l.phone}`, l.id]);
  await pipeline(c);
}

export async function patchLead(id: string, p: Partial<Lead>) {
  const f = flat(p);
  if (f.length) await cmd(['HSET', `lead:${id}`, ...f]);
}

export async function listLeads(limit = 500): Promise<Lead[]> {
  const ids = (await cmd(['ZREVRANGE', 'leads:all', 0, limit - 1])) as string[] | null;
  if (!ids?.length) return [];
  const r = await pipeline(ids.map((id) => ['HGETALL', `lead:${id}`]));
  return r.map((h) => fromHash(toObj(h))).filter((l): l is Lead => Boolean(l));
}

export async function deleteLead(l: Lead) {
  const c: (string | number)[][] = [['DEL', `lead:${l.id}`], ['ZREM', 'leads:all', l.id]];
  if (l.email) c.push(['DEL', `lead:em:${l.email}`]);
  if (l.phone) c.push(['DEL', `lead:ph:${l.phone}`]);
  await pipeline(c);
}

/* ---------- Visitantes ---------- */
export interface Visitor { vid: string; first: number; last: number; visits: number; landing: string; utm_source: string; utm_medium: string; utm_campaign: string; utm_content: string; utm_term: string; fbclid: string; gclid: string; qa: string; result: string; waClicks: number; ref: string; leadId: string; country: string }

export async function getVisitor(vid: string): Promise<Partial<Visitor>> {
  if (!vid) return {};
  const h = toObj(await cmd(['HGETALL', `vis:${clean(vid, 40)}`]));
  const v: Record<string, unknown> = { ...h };
  for (const k of ['first', 'last', 'visits', 'waClicks']) if (k in h) v[k] = Number(h[k]) || 0;
  return v as Partial<Visitor>;
}

export async function touchVisitor(vid: string, p: Record<string, string | number>, opts: { visit?: boolean; wa?: boolean } = {}) {
  if (!vid) return;
  const key = `vis:${vid}`;
  const c: (string | number)[][] = [];
  const f = Object.entries(p).filter(([, v]) => v !== '' && v !== undefined).flatMap(([k, v]) => [k, String(v)]);
  if (f.length) c.push(['HSET', key, ...f]);
  c.push(['HSETNX', key, 'first', Date.now()], ['HSET', key, 'last', Date.now()]);
  if (opts.visit) c.push(['HINCRBY', key, 'visits', 1]);
  if (opts.wa) c.push(['HINCRBY', key, 'waClicks', 1]);
  c.push(['EXPIRE', key, 400 * 86400]);
  await pipeline(c);
}

export async function setWaCode(code: string, vid: string) {
  if (!code || !vid) return;
  await pipeline([['SET', `wa:${code}`, vid], ['EXPIRE', `wa:${code}`, 400 * 86400]]);
}
export async function vidByCode(code: string) {
  const v = await cmd(['GET', `wa:${clean(code, 8).toUpperCase()}`]);
  return typeof v === 'string' ? v : '';
}

/* ---------- Límite de envíos por IP ---------- */
export async function rateLimit(key: string, limit: number, windowSec: number) {
  if (!redisReady()) return true;
  const [n] = await pipeline([['INCR', `rl:${key}`], ['EXPIRE', `rl:${key}`, windowSec]]);
  return Number(n) <= limit;
}

/* ---------- Tareas que fallaron (se reintentan desde la tarea diaria) ---------- */
export interface Task { type: 'capi' | 'notify' | 'ebook' | 'audience'; leadId?: string; payload?: unknown; tries: number; at: number; err?: string }

export async function pushTask(t: Task) {
  await pipeline([['RPUSH', 'tasks', JSON.stringify(t)], ['LTRIM', 'tasks', -500, -1]]);
}
export async function takeTasks(): Promise<Task[]> {
  const r = await pipeline([['LRANGE', 'tasks', 0, -1], ['DEL', 'tasks']]);
  const arr = Array.isArray(r[0]) ? (r[0] as string[]) : [];
  return arr.map((s) => { try { return JSON.parse(s) as Task; } catch { return null; } }).filter((t): t is Task => Boolean(t));
}
