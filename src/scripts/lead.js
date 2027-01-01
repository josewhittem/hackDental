// Envío de un formulario al backend (/api/lead) con todo lo que se sabe del visitante, y evento Lead al píxel
// con el mismo identificador que usa el servidor (así Meta no lo cuenta dos veces).
import { attr, qa, vid, consent, cookie, path, uuid } from './hd-core.js';
import { guardar } from './regalo.js';

/** Lo que aceptó la persona, para guardarlo con su ficha */
const aceptado = (d) => (d.acepto ? 'Acepta que HackDental le escriba por WhatsApp' : d.correos ? 'Pidió el ebook y acepta recibir correos de HackDental' : 'Pidió el ebook, sin más correos');

/**
 * @param {Record<string, string>} datos  campos del formulario (email, telefono, website, nombre, hp…)
 * @param {'ebook-home' | 'ebook-landing' | 'rediseno-web' | 'rediseno-formulario' | 'rediseno-solicitud'} from
 * @returns {Promise<{ ok: boolean, id: string, grade: string, ebookUrl?: string, correo?: boolean }>}
 */
export async function enviarLead(datos, from) {
  const eid = uuid();
  const c = consent();
  const body = {
    ...datos, from, page: path, vid: vid(), consent: c, attr: attr(), qa: qa() || undefined, eid, t0: window.__hdT0 || 0,
    fbp: c === 'all' ? cookie('_fbp') : '', fbc: c === 'all' ? cookie('_fbc') : '',
    consentText: `${aceptado(datos)} (${new Date().toISOString()})`,
  };
  const res = await fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || !j.ok) throw new Error(j.error || 'No se ha podido enviar');
  if (c === 'all' && typeof window.fbq === 'function') window.fbq('track', 'Lead', { content_name: from }, { eventID: j.eid || eid });
  const ahora = Date.now();
  guardar({
    ...(from.startsWith('ebook') ? { ebook: ahora, correo: j.correo ? ahora : 0 } : { web: ahora, no: 0 }),
    ...(j.ebookUrl && { ebookUrl: j.ebookUrl }), ...(datos.website && { sitio: datos.website }),
  });
  return j;
}
