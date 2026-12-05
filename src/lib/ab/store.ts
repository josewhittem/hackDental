// Pruebas A/B guardadas en Redis: definición de las pruebas, registro de eventos y lectura de resultados.
import { pipeline, cmd, toObj } from './redis';
import { pageByPath } from './catalog';

export type Status = 'draft' | 'running' | 'paused' | 'done' | 'winner';
export interface Variant { id: string; name: string; text?: string; short?: string; style?: string; order?: string[] }
export interface Test {
  id: string; name: string; page: string; type: 'text' | 'style' | 'order' | 'hide';
  target?: string; goal: 'any' | 'wa' | 'form' | 'click'; status: Status; winner?: string;
  variants: Variant[]; created: number; started?: number; ended?: number;
}

const TESTS = 'ab:tests';
const TTL = 400 * 86400;

export const day = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(d);

/* ---------- Pruebas ---------- */
let cache: { at: number; tests: Test[] } | null = null;

export async function listTests(fresh = false): Promise<Test[]> {
  if (!fresh && cache && Date.now() - cache.at < 15000) return cache.tests;
  const raw = toObj(await cmd(['HGETALL', TESTS]));
  const tests = Object.values(raw).map((v) => { try { return JSON.parse(v) as Test; } catch { return null; } })
    .filter((t): t is Test => Boolean(t)).sort((a, b) => b.created - a.created);
  cache = { at: Date.now(), tests };
  return tests;
}

export async function getTest(id: string) {
  const v = await cmd(['HGET', TESTS, id]);
  return v ? (JSON.parse(String(v)) as Test) : null;
}

export async function saveTest(t: Test) {
  await cmd(['HSET', TESTS, t.id, JSON.stringify(t)]);
  cache = null;
}

export async function deleteTest(t: Test) {
  const keys: string[] = [];
  for (const v of t.variants) {
    keys.push(`ab:t:${t.id}:${v.id}`, `ab:tu:${t.id}:${v.id}`);
    for (const g of ['any', 'wa', 'form', 'click']) keys.push(`ab:tc:${t.id}:${v.id}:${g}`);
  }
  await pipeline([['HDEL', TESTS, t.id], ['DEL', ...keys]]);
  cache = null;
}

/** Pruebas que la web tiene que conocer: en marcha, terminadas con la ganadora para todos,
 *  y borradores o pausadas (estas solo se aplican en la vista previa con ?ab=…) */
export async function liveTests() {
  return (await listTests()).filter((t) => t.status !== 'done');
}

/* ---------- Eventos ---------- */
export interface Ev { k: 'pv' | 'sec' | 'bi' | 'clk' | 'cv'; s?: string; b?: string; l?: string; g?: 'wa' | 'form'; o?: string; os?: string }
export interface Batch { v: string; p: string; x?: { t: string; v: string }[]; e: Ev[]; n?: boolean }

const clean = (s: unknown, n = 80) => (typeof s === 'string' ? s.replace(/[\u0000-\u001f]/g, '').trim().slice(0, n) : '');

export async function record(b: Batch) {
  const page = pageByPath(b.p);
  const vid = clean(b.v, 40);
  if (!page || !vid || !Array.isArray(b.e)) return;
  const d = day();
  const dk = `ab:d:${page.path}:${d}`, du = `ab:du:${page.path}:${d}`, dc = `ab:dc:${page.path}:${d}`, lbl = `ab:lbl:${page.path}`;
  const tests = await listTests();
  const exps = (Array.isArray(b.x) ? b.x : []).slice(0, 10).map((x) => {
    const t = tests.find((tt) => tt.id === x?.t && tt.status === 'running' && tt.page === page.path);
    return t && t.variants.some((v) => v.id === x.v) ? { t, v: x.v } : null;
  }).filter((x): x is { t: Test; v: string } => Boolean(x));

  const c: (string | number)[][] = [];
  const inc = (key: string, f: string) => c.push(['HINCRBY', key, f, 1]);
  let touched = false;

  for (const e of b.e.slice(0, 120)) {
    const s = clean(e.s, 40), bt = clean(e.b, 90);
    touched = true;
    if (e.k === 'pv') {
      inc(dk, 'pv'); c.push(['PFADD', du, vid]);
      for (const x of exps) { inc(`ab:t:${x.t.id}:${x.v}`, 'pv'); c.push(['PFADD', `ab:tu:${x.t.id}:${x.v}`, vid]); }
    } else if (e.k === 'sec' && s) {
      inc(dk, `sec:${s}`);
      for (const x of exps) inc(`ab:t:${x.t.id}:${x.v}`, `sec:${s}`);
    } else if (e.k === 'bi' && bt) {
      inc(dk, `bi:${bt}`);
      if (bt.startsWith('auto:') && e.l) c.push(['HSET', lbl, bt, clean(e.l, 60)]);
      for (const x of exps) if (x.t.target === bt) inc(`ab:t:${x.t.id}:${x.v}`, 'bi');
    } else if (e.k === 'clk' && bt) {
      inc(dk, `clk:${bt}`); if (s) inc(dk, `cs:${s}`);
      if (bt.startsWith('auto:') && e.l) c.push(['HSET', lbl, bt, clean(e.l, 60)]);
      if (bt.startsWith('auto:') && s) c.push(['HSET', lbl, `sec@${bt}`, s]);
      for (const x of exps) if (x.t.target === bt) { inc(`ab:t:${x.t.id}:${x.v}`, 'clk'); c.push(['PFADD', `ab:tc:${x.t.id}:${x.v}:click`, vid]); }
    } else if (e.k === 'cv' && (e.g === 'wa' || e.g === 'form')) {
      const o = clean(e.o, 90) || bt, os = clean(e.os, 40) || s;
      inc(dk, `cv:${e.g}`); c.push(['PFADD', dc, vid]);
      if (bt) inc(dk, `cvb:${bt}`);
      if (s) inc(dk, `cvs:${s}`);
      if (o) inc(dk, `cvo:${o}`);
      if (os) inc(dk, `cvos:${os}`);
      for (const x of exps) {
        inc(`ab:t:${x.t.id}:${x.v}`, `cv:${e.g}`);
        c.push(['PFADD', `ab:tc:${x.t.id}:${x.v}:${e.g}`, vid], ['PFADD', `ab:tc:${x.t.id}:${x.v}:any`, vid]);
      }
    }
  }
  if (!touched) return;
  c.push(['EXPIRE', dk, TTL], ['EXPIRE', du, TTL], ['EXPIRE', dc, TTL]);
  await pipeline(c);
}

/* ---------- Lectura ---------- */
export interface PageStats { days: number; pv: number; uv: number; conv: number; fields: Record<string, number>; labels: Record<string, string>; daily: { d: string; pv: number; cv: number }[] }

export async function pageStats(path: string, days: number): Promise<PageStats> {
  const list: string[] = [];
  for (let i = days - 1; i >= 0; i--) list.push(day(new Date(Date.now() - i * 864e5)));
  const uniq = [...new Set(list)];
  const res = await pipeline([
    ...uniq.map((d) => ['HGETALL', `ab:d:${path}:${d}`]),
    ['PFCOUNT', ...uniq.map((d) => `ab:du:${path}:${d}`)],
    ['PFCOUNT', ...uniq.map((d) => `ab:dc:${path}:${d}`)],
    ['HGETALL', `ab:lbl:${path}`],
  ]);
  const fields: Record<string, number> = {};
  const daily = uniq.map((d, i) => {
    const o = toObj(res[i]);
    for (const [k, v] of Object.entries(o)) fields[k] = (fields[k] || 0) + (+v || 0);
    return { d, pv: +o.pv || 0, cv: (+o['cv:wa'] || 0) + (+o['cv:form'] || 0) };
  });
  return {
    days, pv: fields.pv || 0, uv: Number(res[uniq.length]) || 0, conv: Number(res[uniq.length + 1]) || 0,
    fields, labels: toObj(res[uniq.length + 2]), daily,
  };
}

export interface VariantStats { id: string; visitors: number; pv: number; conv: Record<string, number>; fields: Record<string, number> }

export async function testStats(t: Test): Promise<VariantStats[]> {
  const goals = ['any', 'wa', 'form', 'click'];
  const c: (string | number)[][] = [];
  for (const v of t.variants) {
    c.push(['HGETALL', `ab:t:${t.id}:${v.id}`], ['PFCOUNT', `ab:tu:${t.id}:${v.id}`]);
    for (const g of goals) c.push(['PFCOUNT', `ab:tc:${t.id}:${v.id}:${g}`]);
  }
  const r = await pipeline(c);
  const per = 2 + goals.length;
  return t.variants.map((v, i) => {
    const o = toObj(r[i * per]);
    const fields: Record<string, number> = {};
    for (const [k, val] of Object.entries(o)) fields[k] = +val || 0;
    const conv: Record<string, number> = {};
    goals.forEach((g, j) => { conv[g] = Number(r[i * per + 2 + j]) || 0; });
    return { id: v.id, visitors: Number(r[i * per + 1]) || 0, pv: fields.pv || 0, conv, fields };
  });
}

/* ---------- Estadística ---------- */
const phi = (z: number) => {
  // Aproximación de la normal acumulada
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
};

/** Probabilidad aproximada de que la versión B convierta mejor que la A (0–1) */
export function probBetter(cA: number, nA: number, cB: number, nB: number) {
  if (!nA || !nB) return null;
  const pA = cA / nA, pB = cB / nB;
  const se = Math.sqrt((pA * (1 - pA)) / nA + (pB * (1 - pB)) / nB);
  if (!se) return pB > pA ? 1 : pB < pA ? 0 : 0.5;
  return phi((pB - pA) / se);
}

export const MIN_VISITORS = 100;
export const MIN_CONV = 10;
