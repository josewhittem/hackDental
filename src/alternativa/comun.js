// Lo que comparten la home y las landings: un solo botón ámbar a la vista y la ventana del ebook.
import { enviarLead } from '../scripts/lead.js';

const raiz = document.getElementById('alt');

/* El botón de la cabecera y la barra del móvil esperan a que no haya otro [data-ambar] en pantalla */
const vistos = new Set();
const io = new IntersectionObserver((es) => {
  es.forEach((e) => vistos[e.isIntersecting ? 'add' : 'delete'](e.target));
  raiz.classList.toggle('sin-ambar', vistos.size === 0);
}, { rootMargin: '-76px 0px 0px' });
raiz.querySelectorAll('[data-ambar]').forEach((b) => io.observe(b));

/* Ventana del ebook (solo en las páginas que la llevan) */
const pop = document.getElementById('pop');
if (pop) ventana();
function ventana() {
  const form = document.getElementById('pop-form');
  const err = pop.querySelector('.eb-err');
  const ok = pop.querySelector('.eb-ok');
  document.addEventListener('click', (e) => {
    if (!(e.target instanceof Element)) return;
    if (e.target.closest('[data-ebook]')) pop.showModal();
    else if (e.target.closest('[data-cerrar]') || e.target === pop) pop.close();
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const b = form.querySelector('button');
    if (b.disabled) return;
    const v = Object.fromEntries(new FormData(form));
    b.disabled = true;
    err.hidden = true;
    try {
      const r = await enviarLead({ email: v.email, website: v.website || '', hp: v.hp || '' }, 'ebook-home');
      const a = ok.querySelector('a');
      a.hidden = !r.ebookUrl;
      if (r.ebookUrl) a.href = r.ebookUrl;
      form.hidden = true;
      ok.hidden = false;
      document.dispatchEvent(new CustomEvent('hd:lead', { detail: { form: '#pop-form' } }));
    } catch (x) {
      err.textContent = x && /correo|envíos/.test(x.message) ? x.message : 'No se ha podido enviar. Vuelve a intentarlo en un momento.';
      err.hidden = false;
    } finally {
      b.disabled = false;
    }
  });
  if (/[?&]ebook\b/.test(location.search)) pop.showModal();
}
