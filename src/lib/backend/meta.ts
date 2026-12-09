// Meta: API de conversiones (eventos desde el servidor) y audiencias personalizadas (listas de clientes).
// Variables: META_PIXEL_ID (por defecto el píxel del sitio), META_CAPI_TOKEN (token de sistema con ads_management),
// META_TEST_EVENT_CODE (opcional, para ver los eventos en «Probar eventos»), META_AD_ACCOUNT_ID (act_… o el número, para crear las audiencias).
import { env, sha256, fetchT, nowSec } from './util';

export const PIXEL = () => env('META_PIXEL_ID') || '1940026369882958';
const TOKEN = () => env('META_CAPI_TOKEN') || '';
const GRAPH = () => (env('META_GRAPH_URL') || 'https://graph.facebook.com/v23.0').replace(/\/+$/, '');
export const metaReady = () => Boolean(TOKEN());

export interface UserData { email?: string; phone?: string; name?: string; externalId?: string; ip?: string; ua?: string; fbp?: string; fbc?: string; country?: string; city?: string }
export interface CapiEvent { name: string; id: string; time?: number; url?: string; user: UserData; custom?: Record<string, unknown> }

async function hashed(v?: string) { return v ? [await sha256(v.trim().toLowerCase())] : undefined; }

export async function userData(u: UserData) {
  const out: Record<string, unknown> = {};
  if (u.email) out.em = await hashed(u.email);
  if (u.phone) out.ph = await hashed(u.phone.replace(/\D/g, ''));
  if (u.name) { const [fn, ...ln] = u.name.trim().split(/\s+/); out.fn = await hashed(fn); if (ln.length) out.ln = await hashed(ln.join(' ')); }
  if (u.externalId) out.external_id = await hashed(u.externalId);
  if (u.country) out.country = await hashed(u.country);
  if (u.city) out.ct = await hashed(u.city.replace(/\s+/g, ''));
  if (u.ip) out.client_ip_address = u.ip;
  if (u.ua) out.client_user_agent = u.ua;
  if (u.fbp) out.fbp = u.fbp;
  if (u.fbc) out.fbc = u.fbc;
  return out;
}

/** Envía uno o varios eventos. Devuelve un texto corto con el resultado (para guardarlo en el lead). */
export async function sendEvents(events: CapiEvent[]): Promise<{ ok: boolean; info: string }> {
  if (!metaReady()) return { ok: false, info: 'sin token' };
  const data = [];
  for (const e of events) {
    data.push({
      event_name: e.name, event_time: e.time || nowSec(), event_id: e.id, action_source: 'website',
      event_source_url: e.url || undefined, user_data: await userData(e.user), custom_data: e.custom || undefined,
    });
  }
  const body: Record<string, unknown> = { data };
  const test = env('META_TEST_EVENT_CODE');
  if (test) body.test_event_code = test;
  try {
    const res = await fetchT(`${GRAPH()}/${PIXEL()}/events?access_token=${encodeURIComponent(TOKEN())}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    }, 6000);
    const j = (await res.json().catch(() => ({}))) as { events_received?: number; error?: { message?: string } };
    if (!res.ok) return { ok: false, info: `error ${res.status}: ${j.error?.message || ''}`.slice(0, 160) };
    return { ok: true, info: `${events.map((e) => e.name).join('+')} ok` };
  } catch (err) {
    return { ok: false, info: `fallo de red: ${(err as Error).message}`.slice(0, 160) };
  }
}

/* ---------- Audiencias ---------- */
export type AudienceKey = 'semilla' | 'leads' | 'pequenas';
export const AUDIENCES: Record<AudienceKey, { env: string; name: string; description: string }> = {
  semilla: { env: 'META_AUDIENCE_SEED', name: 'HackDental · Clientes y leads A (semilla)', description: 'Clientes y leads con puntuación A. Base para audiencias similares.' },
  leads: { env: 'META_AUDIENCE_LEADS', name: 'HackDental · Todos los leads (excluir)', description: 'Todas las personas que ya dejaron sus datos. Para excluir de captación.' },
  pequenas: { env: 'META_AUDIENCE_SMALL', name: 'HackDental · Leads C (excluir)', description: 'Leads de clínicas pequeñas o fuera de España. Para excluir.' },
};

export const adAccount = () => { const a = env('META_AD_ACCOUNT_ID') || ''; return a ? (a.startsWith('act_') ? a : `act_${a}`) : ''; };

export async function createAudience(key: AudienceKey): Promise<string> {
  const acc = adAccount();
  if (!acc || !metaReady()) return '';
  const a = AUDIENCES[key];
  const res = await fetchT(`${GRAPH()}/${acc}/customaudiences?access_token=${encodeURIComponent(TOKEN())}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: a.name, description: a.description, subtype: 'CUSTOM', customer_file_source: 'USER_PROVIDED_ONLY' }),
  }, 8000);
  const j = (await res.json().catch(() => ({}))) as { id?: string; error?: { message?: string } };
  if (!res.ok || !j.id) throw new Error(`no se pudo crear la audiencia ${key}: ${j.error?.message || res.status}`);
  return j.id;
}

/** Sube (añade) personas a una audiencia. people = [{email, phone}] */
export async function uploadAudience(audienceId: string, people: { email?: string; phone?: string }[]) {
  if (!audienceId || !metaReady()) return { ok: false, info: 'sin audiencia o token' };
  const rows: (string | '')[][] = [];
  for (const p of people) {
    const em = p.email ? await sha256(p.email.trim().toLowerCase()) : '';
    const ph = p.phone ? await sha256(p.phone.replace(/\D/g, '')) : '';
    if (em || ph) rows.push([em, ph]);
  }
  if (!rows.length) return { ok: true, info: 'vacía' };
  let sent = 0;
  for (let i = 0; i < rows.length; i += 1000) {
    const res = await fetchT(`${GRAPH()}/${audienceId}/users?access_token=${encodeURIComponent(TOKEN())}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ payload: { schema: ['EMAIL', 'PHONE'], data: rows.slice(i, i + 1000) } }),
    }, 10000);
    if (!res.ok) { const j = (await res.json().catch(() => ({}))) as { error?: { message?: string } }; return { ok: false, info: `error ${res.status}: ${j.error?.message || ''}`.slice(0, 160) }; }
    sent += Math.min(1000, rows.length - i);
  }
  return { ok: true, info: `${sent} personas` };
}
