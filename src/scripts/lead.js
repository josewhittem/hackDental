// Envío de un formulario al backend (/api/lead) con todo lo que se sabe del visitante, y evento Lead al píxel
// con el mismo identificador que usa el servidor (así Meta no lo cuenta dos veces).
import { attr, qa, vid, consent, cookie, path, uuid } from './hd-core.js';

/**
 * @param {Record<string, string>} datos  campos del formulario (email, telefono, website, nombre, hp…); `acepto`: WhatsApp · `correos`: consejos por correo
 * @param {'ebook-home' | 'ebook-landing' | 'rediseno-web' | 'rediseno-formulario' | 'rediseno-solicitud'} from
 * @returns {Promise<{ ok: boolean, id: string, grade: string, ebookUrl?: string, mailed?: boolean }>}
 */
export async function enviarLead(datos, from) {
  const eid = uuid();
  const c = consent();
  const body = {
    ...datos, from, page: path, vid: vid(), consent: c, attr: attr(), qa: qa() || undefined, eid, t0: window.__hdT0 || 0,
    fbp: c === 'all' ? cookie('_fbp') : '', fbc: c === 'all' ? cookie('_fbc') : '',
    consentText: datos.acepto ? 'Acepta que HackDental le escriba por WhatsApp (' + new Date().toISOString() + ')' : (datos.correos ? 'Pidió el ebook y acepta recibir consejos por correo (' : 'Pidió el ebook (') + new Date().toISOString() + ')',
  };
  const res = await fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || !j.ok) throw new Error(j.error || 'No se ha podido enviar');
  if (c === 'all' && typeof window.fbq === 'function') window.fbq('track', 'Lead', { content_name: from }, { eventID: j.eid || eid });
  return j;
}
