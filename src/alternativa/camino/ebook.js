// Landing del ebook: envía el formulario y lleva a la página de gracias. Y la mano que subraya la página del ebook.
import '../comun.js';
import { enviarLead } from '../../scripts/lead.js';
import { apuntar } from './regalos.js';

const raiz = document.getElementById('alt');
const form = document.getElementById('pedir');
const mail = document.getElementById('e-mail');
const err = document.getElementById('e-err');

/* Los botones de abajo vuelven al formulario con el cursor ya en el correo */
document.addEventListener('click', (e) => {
  if (!(e.target instanceof Element) || !e.target.closest('[data-pedir]')) return;
  e.preventDefault();
  mail.focus({ preventScroll: true });
  form.scrollIntoView({ block: 'center' });
});

const fallo = (t) => {
  err.textContent = t;
  err.hidden = !t;
  mail.toggleAttribute('aria-invalid', /correo/.test(t));
};
mail.addEventListener('input', () => fallo(''));
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const b = form.querySelector('button');
  if (b.disabled) return;
  if (!mail.value.trim() || !mail.checkValidity()) {
    fallo(mail.value.trim() ? 'Revisa el correo: parece que falta algo.' : 'Escribe tu correo para mandártelo.');
    return mail.focus();
  }
  const v = Object.fromEntries(new FormData(form));
  b.disabled = true;
  fallo('');
  try {
    const r = await enviarLead({ email: v.email, website: v.website || '', correos: v.correos || '', hp: v.hp || '' }, 'ebook-landing');
    apuntar('ebook');
    document.dispatchEvent(new CustomEvent('hd:lead', { detail: { form: '#pedir' } }));
    // Lo que la página de gracias necesita, para no volver a preguntarlo
    try { sessionStorage.setItem('hd_ebook', JSON.stringify({ url: r.ebookUrl || '', email: r.mailed ? v.email : '', web: v.website || '' })); } catch { /* se queda con el enlace normal */ }
    setTimeout(() => location.assign(raiz.dataset.gracias), 250); // deja salir la medición
  } catch (x) {
    fallo(x && /correo|envíos/.test(x.message) ? x.message : 'No se ha podido enviar. Vuelve a intentarlo en un momento.');
    b.disabled = false;
  }
});
window.addEventListener('pageshow', () => { form.querySelector('button').disabled = false; });

/* La mano subraya la frase, rodea el anuncio que funciona y se aparta */
const hoja = document.getElementById('hoja');
const mano = hoja.querySelector('.mano');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const { width: W, height: H } = hoja.querySelector('svg').viewBox.baseVal;
  const trazos = [...hoja.querySelectorAll('path')].map((p) => ({ p, largo: p.getTotalLength() }));
  const en = ({ p, largo }, s) => { const { x, y } = p.getPointAtLength(largo * s); return { left: `${x / W * 100}%`, top: `${y / H * 100}%` }; };
  const suave = 'cubic-bezier(.3, 0, .2, 1)';
  const final = { left: mano.style.left || getComputedStyle(mano).left, top: getComputedStyle(mano).top };
  trazos.forEach(({ p, largo }) => { p.style.strokeDasharray = largo; p.style.strokeDashoffset = largo; });
  // Mano y tinta comparten duración y ritmo: la punta va siempre en el final del trazo
  const trazar = (t, ms) => {
    const N = 48;
    const o = { duration: ms, easing: 'cubic-bezier(.45, .05, .4, 1)', fill: 'forwards' };
    t.p.animate([{ strokeDashoffset: t.largo }, { strokeDashoffset: 0 }], o);
    return mano.animate(Array.from({ length: N + 1 }, (_, i) => en(t, i / N)), o).finished;
  };
  const mover = (a, b, ms) => mano.animate([a, b], { duration: ms, easing: suave, fill: 'forwards' }).finished;
  const ir = async () => {
    await mover({ left: '120%', top: '120%' }, en(trazos[0], 0), 700);
    await trazar(trazos[0], 1100);
    await mover(en(trazos[0], 1), en(trazos[1], 0), 480);
    await trazar(trazos[1], 1250);
    await mover(en(trazos[1], 1), final, 700);
  };
  mano.style.opacity = 0;
  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    setTimeout(() => { mano.style.opacity = ''; ir().catch(() => {}); }, 350);
  }, { threshold: .3 }).observe(hoja);
}
