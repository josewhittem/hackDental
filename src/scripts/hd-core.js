// Base compartida del lado del navegador: consentimiento, identificador de visitante, origen (UTM, fbclid, gclid),
// cookies de Meta y envío de eventos al recolector /api/evento. La usan hd-track.js y lead.js.

export const path = location.pathname.replace(/\/+$/, '') || '/';

export const cookie = (name) => {
  const m = document.cookie.match(new RegExp('(?:^|; )' + name.replace(/[.$]/g, '\\$&') + '=([^;]*)'));
  return m ? decodeURIComponent(m[1]) : '';
};

/** 'all' | 'none' | '' (todavía no ha elegido) */
export const consent = () => (window.hd && window.hd.consent ? window.hd.consent() : cookie('hd_consent'));

export const vid = () => window.__ABV || (() => { try { return localStorage.getItem('hd_vid') || ''; } catch { return ''; } })();

/** Visitas que no se miden: robots, vista previa de A/B y el navegador de Jose (marcado en el panel) */
export const ignored = () => {
  let ig = false;
  try { ig = localStorage.getItem('hd_ab_ignore') === '1'; } catch { /* sin almacenamiento */ }
  if (navigator.webdriver && !location.search.includes('abtrack')) ig = true;
  return ig || Boolean(window.__ABN);
};

const KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid'];
const ATTR = 'hd_attr';

/** Origen de la visita: lo que trae la URL de hoy o, si no trae nada, lo guardado (30 días). */
export function attr() {
  let cur = null;
  try { cur = JSON.parse(localStorage.getItem(ATTR) || 'null'); } catch { cur = null; }
  if (cur && Date.now() - (cur.t || 0) > 30 * 864e5) cur = null;
  const q = new URLSearchParams(location.search);
  const fresh = {};
  let any = false;
  for (const k of KEYS) { const v = (q.get(k) || '').trim().slice(0, 200); if (v) { fresh[k] = v; any = true; } }
  if (any || !cur) {
    const ref = (() => { try { return document.referrer ? new URL(document.referrer).hostname : ''; } catch { return ''; } })();
    cur = { ...fresh, landing: (path + location.search).slice(0, 200), ref, t: Date.now() };
    try { localStorage.setItem(ATTR, JSON.stringify(cur)); } catch { /* nada */ }
  }
  return cur;
}

/** Respuestas del test de perfil (las guarda hd-track.js al terminar el test) */
export function qa() {
  try { const a = JSON.parse(sessionStorage.getItem('hd_qa') || 'null'); return Array.isArray(a) ? a : null; } catch { return null; }
}

/** Código corto de 4 letras para el mensaje de WhatsApp, a partir del identificador del visitante */
export function shortCode(s) {
  const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let x = 2166136261;
  for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); }
  x >>>= 0;
  let out = '';
  for (let i = 0; i < 4; i++) { out += A[x % A.length]; x = Math.floor(x / A.length); }
  return out;
}

export const uuid = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));

/** Envía eventos al recolector (no bloquea la página). */
export function sendEvents(events) {
  if (!events.length || ignored()) return;
  const body = JSON.stringify({ v: vid(), p: path, c: consent(), fbp: cookie('_fbp'), fbc: cookie('_fbc'), e: events });
  const blob = new Blob([body], { type: 'text/plain' });
  if (!(navigator.sendBeacon && navigator.sendBeacon('/api/evento', blob))) {
    fetch('/api/evento', { method: 'POST', body, keepalive: true }).catch(() => {});
  }
}
