// Recolector de primera parte (todas las páginas del sitio):
//   · apunta de dónde llega la visita (UTM, fbclid, gclid) y la guarda 30 días para unirla al lead;
//   · guarda las respuestas del test de perfil (evento «hd:test» que lanza home.js);
//   · en cada clic a WhatsApp añade al mensaje un código de origen («ref ABCD») y manda el evento Contact a Meta
//     (píxel + servidor, con el mismo identificador para que no se cuente dos veces).
import { attr, qa, vid, consent, sendEvents, shortCode, ignored, uuid } from './hd-core.js';

const a = attr();
sendEvents([{ k: 'land', ...a }]);

document.addEventListener('hd:test', (e) => {
  const d = e.detail || {};
  if (!Array.isArray(d.qa)) return;
  try { sessionStorage.setItem('hd_qa', JSON.stringify(d.qa)); } catch { /* nada */ }
  sendEvents([{ k: 'qa', qa: d.qa, r: d.result || '' }]);
});

/* WhatsApp: código de origen en el mensaje + Contact */
const code = () => shortCode(vid() || 'anon');
document.addEventListener('click', (e) => {
  const el = e.target instanceof Element && e.target.closest('a[href*="wa.me"], a[href*="whatsapp.com"]');
  if (!el) return;
  const c = code();
  try {
    const u = new URL(el.href);
    const text = u.searchParams.get('text') || '';
    if (!/\(ref [A-Z0-9]{4}\)/.test(text)) {
      u.searchParams.set('text', (text ? text + '\n\n' : '') + '(ref ' + c + ')');
      el.href = u.toString();
    }
  } catch { /* enlace raro: se deja igual */ }
  if (ignored()) return;
  const id = vid() + ':contact:' + uuid().slice(0, 8);
  sendEvents([{ k: 'wa', code: c, b: el.getAttribute('data-cta') || '', id }]);
  if (consent() === 'all' && typeof window.fbq === 'function') window.fbq('track', 'Contact', { content_name: el.getAttribute('data-cta') || 'whatsapp' }, { eventID: id });
}, true);

/* Si ya había respondido el test en esta sesión y vuelve, la home lo sabe */
window.__hdQa = qa();
