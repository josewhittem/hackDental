// Landing del ebook: envía el formulario y pasa a la página de gracias, que da la descarga.
import './comun.js';
import { enviarLead } from '../scripts/lead.js';
import { leer } from '../scripts/regalo.js';

const form = document.getElementById('formulario');
const err = form.querySelector('.er');
const g = leer();
if (g.sitio) form.elements.website.value = g.sitio; // ya nos dijo cuál es su web

// Los botones de la página llevan al formulario con el cursor puesto en el correo
document.querySelectorAll('a[href="#formulario"]').forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault();
  form.scrollIntoView({ block: 'center' });
  form.elements.email.focus({ preventScroll: true });
}));

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const b = form.querySelector('button');
  if (b.disabled) return;
  const v = Object.fromEntries(new FormData(form));
  b.disabled = true;
  err.hidden = true;
  try {
    await enviarLead({ email: v.email, website: v.website || '', correos: v.correos || '', hp: v.hp || '' }, 'ebook-landing');
    document.dispatchEvent(new CustomEvent('hd:lead', { detail: { form: '#formulario' } }));
    location.assign('/ebook/gracias');
  } catch (x) {
    err.textContent = x && /correo|envíos/.test(x.message) ? x.message : 'No se ha podido enviar. Vuelve a intentarlo en un momento.';
    err.hidden = false;
    b.disabled = false;
  }
});
addEventListener('pageshow', (e) => { if (e.persisted) form.querySelector('button').disabled = false; });
