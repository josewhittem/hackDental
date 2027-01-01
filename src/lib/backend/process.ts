// Qué pasa después de guardar un lead: puntuación, eventos a Meta, aviso a Jose y ebook.
// Cada paso se intenta con tiempo límite; si falla se apunta como tarea y la tarea diaria lo reintenta.
import { type Lead, type Task, getLead, patchLead, pushTask, getVisitor } from './leads';
import { score, gradeLabel } from './score';
import { sendEvents, metaReady, type CapiEvent } from './meta';
import { notifyLead, notifyReady, sendEbook, mailReady } from './notify';
import { sign, siteUrl, env } from './util';

const PREGS = ['Pacientes', 'WhatsApp', 'Web', 'Factura'];
const RESP = [
  ['boca a boca', 'anuncios a ciegas', 'agencia sin pacientes'],
  ['WhatsApp mañana', 'WhatsApp lo contesta él', 'WhatsApp en minutos'],
  ['web años igual', 'web bonita sin citas', 'sin web propia'],
  ['< 500 k €', '500 k – 1 M €', '> 1 M €'],
];
export const qaText = (qa: string) => {
  try { const a = JSON.parse(qa || '[]') as number[]; return a.map((x, i) => `${PREGS[i]}: ${RESP[i]?.[x] ?? '?'}`).join(' · '); } catch { return ''; }
};
export const qaArr = (qa: string): number[] => { try { const a = JSON.parse(qa || '[]'); return Array.isArray(a) ? a.map(Number) : []; } catch { return []; } };

export const fromLabel: Record<string, string> = { 'ebook-home': 'Ebook (home)', 'ebook-landing': 'Ebook (landing)', 'rediseno-web': 'Rediseño web', 'rediseno-formulario': 'Rediseño (formulario)', 'rediseno-solicitud': 'Rediseño (solicitud con filtro)', whatsapp: 'WhatsApp', panel: 'Añadido a mano' };

/** Recalcula la puntuación con lo que se sabe del lead y del visitante */
export async function rescore(l: Lead) {
  const v = l.vid ? await getVisitor(l.vid) : {};
  const s = score({
    from: l.from, email: l.email, phone: l.phone, website: l.website, country: l.country, qa: qaArr(l.qa),
    waClicks: Math.max(l.waClicks, Number(v.waClicks) || 0), visits: Math.max(l.visits, Number(v.visits) || 0),
    ebookOpened: Boolean(l.ebookOpened), resubmits: l.resubmits,
  });
  Object.assign(l, { fit: s.fit, intent: s.intent, total: s.total, grade: s.grade, why: s.why.join(' · ') });
  return s;
}

export async function ebookLink(id: string, req?: Request) {
  return `${siteUrl(req)}/api/ebook?l=${encodeURIComponent(id)}&s=${await sign(`ebook:${id}`)}`;
}

const waTo = (l: Lead) => {
  if (!l.phone) return '';
  const first = l.name ? l.name.split(' ')[0] : '';
  const msg = `Hola${first ? ' ' + first : ''}, soy Jose, de HackDental. He visto que ${l.from.startsWith('rediseno') ? 'has pedido el rediseño gratis de la web de tu clínica' : 'has descargado el ebook'}. ¿Te viene bien que hablemos?`;
  return `https://wa.me/${l.phone.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`;
};

export function leadSummary(l: Lead, req?: Request) {
  const site = siteUrl(req);
  const dot = l.grade === 'A' ? '🟢' : l.grade === 'B' ? '🟡' : '⚪';
  const lines = [
    `${dot} <b>Lead ${l.grade} (${l.total})</b> · ${fromLabel[l.from] || l.from}${l.resubmits ? ' · ya existía' : ''}`,
    [l.name, l.phone, l.email].filter(Boolean).join(' · '),
    l.website ? `Web: ${l.website}` : 'Sin web',
    [l.utm_source && `Origen: ${l.utm_source}${l.utm_medium ? '/' + l.utm_medium : ''}`, l.utm_campaign && `campaña ${l.utm_campaign}`, l.utm_content && `anuncio ${l.utm_content}`, l.fbclid && 'clic de Meta', l.gclid && 'clic de Google'].filter(Boolean).join(' · ') || `Origen: directo (${l.landing || l.page})`,
    l.qa ? `Test: ${qaText(l.qa)}` : 'Sin test',
    l.filtro ? `Filtro: ${l.filtro}` : '',
    [l.country && `Desde ${l.city ? l.city + ', ' : ''}${l.country}`, l.consent === 'all' ? 'cookies aceptadas' : l.consent === 'none' ? 'cookies rechazadas' : ''].filter(Boolean).join(' · '),
    `Por qué: ${l.why}`,
    l.phone ? `WhatsApp: ${waTo(l)}` : '',
    `Panel: ${site}/ab/leads/${l.id}`,
  ].filter(Boolean);
  const html = lines.join('\n');
  const text = html.replace(/<[^>]+>/g, '');
  return { html, text, subject: `${dot} Lead ${l.grade} · ${l.name || l.email || l.phone} · ${fromLabel[l.from] || l.from}` };
}

/** Eventos a Meta por la API de conversiones, solo si la persona aceptó cookies. */
export async function capiForLead(l: Lead, names: ('Lead' | 'LeadCalificado' | 'Schedule' | 'Purchase' | 'Contact')[], req?: Request, custom: Record<string, unknown> = {}) {
  if (!metaReady()) return { ok: false, info: 'sin token de Meta' };
  if (l.consent !== 'all') return { ok: false, info: 'sin consentimiento, no se envía' };
  const site = siteUrl(req);
  const events: CapiEvent[] = names.map((name) => ({
    name, id: name === 'Lead' && l.eid ? l.eid : `${l.id}:${name.toLowerCase()}:${name === 'Lead' ? 0 : l.stateTs || l.ts}`,
    url: `${site}${l.page || '/'}`,
    user: { email: l.email, phone: l.phone, name: l.name, externalId: l.id, ip: l.ip, ua: l.ua, fbp: l.fbp, fbc: l.fbc, country: l.country ? l.country.toLowerCase() : undefined, city: l.city },
    custom: { lead_source: l.from, grade: l.grade, score: l.total, ...custom },
  }));
  return sendEvents(events);
}

/** Pasos tras crear o actualizar un lead. Devuelve un resumen por paso. */
export async function afterLead(l: Lead, req: Request, opts: { isNew: boolean; quiet?: boolean; ebook?: boolean }) {
  const out: Record<string, string> = {};
  const fail = (t: Task['type'], err: string, payload?: unknown) => pushTask({ type: t, leadId: l.id, payload, tries: 0, at: Date.now(), err });

  if (l.spam) return { spam: 'no se procesa' };

  // 1. Meta: Lead (solo la primera vez) + LeadCalificado si es A
  const names: ('Lead' | 'LeadCalificado')[] = [];
  if (opts.isNew) names.push('Lead');
  if (l.grade === 'A' && !l.qualified) names.push('LeadCalificado');
  if (names.length && metaReady() && l.consent === 'all') {
    const r = await capiForLead(l, names, req);
    out.capi = r.info;
    if (r.ok) { l.capi = r.info; if (names.includes('LeadCalificado')) l.qualified = 1; }
    else await fail('capi', r.info, { names });
  } else out.capi = !metaReady() ? 'sin token de Meta' : l.consent !== 'all' ? 'sin consentimiento' : 'nada que enviar';

  // 2. Aviso a Jose (A y B siempre; C solo si es nuevo)
  if (!opts.quiet && notifyReady() && (opts.isNew || l.grade !== 'C')) {
    const s = leadSummary(l, req);
    const r = await notifyLead(s.text, s.html, s.subject);
    out.aviso = r.info;
    if (r.ok) l.notified = Date.now(); else await fail('notify', r.info);
  } else out.aviso = notifyReady() ? 'no toca' : 'sin canal configurado (Telegram o email)';

  // 3. Ebook por email, también a quien ya había pedido el rediseño
  if ((opts.ebook || l.from.startsWith('ebook')) && l.email && !l.ebookSent) {
    if (mailReady()) {
      const r = await sendEbook(l.email, l.name, await ebookLink(l.id, req));
      out.ebook = r.info;
      if (r.ok) l.ebookSent = Date.now(); else await fail('ebook', r.info);
    } else out.ebook = 'sin email configurado: se muestra el enlace en la web';
  }

  await patchLead(l.id, { capi: l.capi, qualified: l.qualified, notified: l.notified, ebookSent: l.ebookSent });
  return out;
}

/** Reintenta las tareas que fallaron (lo llama la tarea diaria). */
export async function retryTasks(tasks: Task[], req: Request) {
  const log: string[] = [];
  for (const t of tasks) {
    const l = t.leadId ? await getLead(t.leadId) : null;
    if (!l) continue;
    let r = { ok: false, info: 'tipo desconocido' };
    if (t.type === 'capi') r = await capiForLead(l, ((t.payload as { names?: CapiEvent['name'][] })?.names || ['Lead']) as never, req);
    else if (t.type === 'notify') { const s = leadSummary(l, req); r = await notifyLead(s.text, s.html, s.subject); }
    else if (t.type === 'ebook' && l.email) r = await sendEbook(l.email, l.name, await ebookLink(l.id, req));
    log.push(`${t.type} ${l.id}: ${r.info}`);
    if (r.ok) {
      if (t.type === 'capi') await patchLead(l.id, { capi: r.info });
      if (t.type === 'notify') await patchLead(l.id, { notified: Date.now() });
      if (t.type === 'ebook') await patchLead(l.id, { ebookSent: Date.now() });
    } else if (t.tries < 3) await pushTask({ ...t, tries: t.tries + 1, err: r.info });
  }
  return log;
}

export { gradeLabel, env };
