// Home: tratamiento elegido, plazas y test. La usan la home (Inicio.astro) y las versiones que se comparan (Home.astro).
import './comun.js';
import { tratamientos, mensaje } from './tratamientos.js';
import { diagnostico } from './diagnostico.js';
import { cupo } from './cupo.js';

const raiz = document.getElementById('alt');
const todos = (sel, en = raiz) => [...en.querySelectorAll(sel)];

/* ---- Tratamiento: cambia el titular, la agenda, el recorrido y el mensaje de WhatsApp ---- */
const palabra = document.getElementById('palabra');
/** `solo`: lo cambia la mano de la ficha, no la persona. El mensaje de WhatsApp se queda como está */
function elegir(k, solo = false) {
  const t = tratamientos[k];
  raiz.dataset.tto = k;
  if (palabra) {
    palabra.textContent = t.palabra;
    palabra.classList.remove('va');
    void palabra.offsetWidth;
    palabra.classList.add('va');
  }
  todos('[data-tto-ir]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ttoIr === k)));
  todos('.ci.on').forEach((c) => { c.firstElementChild.textContent = t.cita; c.lastElementChild.textContent = t[c.dataset.k]; });
  // La mano vuelve a empezar la semana con el rotulador nuevo (cuaderno.js)
  document.getElementById('agenda')?.dispatchEvent(new Event('cuaderno'));
  todos('[data-tto-txt]').forEach((e) => { e.textContent = t[e.dataset.ttoTxt]; });
  if (solo) return;
  raiz.dataset.elegido = k;
  const url = `https://wa.me/${raiz.dataset.tel}?text=${encodeURIComponent(mensaje(k))}`;
  todos('[data-wa]').forEach((a) => { a.href = url; });
}
todos('[data-tto-ir]').forEach((b) => b.addEventListener('click', () => elegir(b.dataset.ttoIr)));
raiz.addEventListener('tratamiento', (e) => elegir(e.detail, true));

/* ---- Plazas y cuenta atrás ---- */
const d = document.getElementById('site').dataset;
function plazas() {
  const c = cupo({ now: Date.now(), cap: Number(d.cap), taken: Number(d.taken), deadline: d.deadline });
  todos('[data-cupo]').forEach((e) => { if (e.textContent !== c[e.dataset.cupo]) e.textContent = c[e.dataset.cupo]; });
  todos('.pla').forEach((lista) => [...lista.children].forEach((li, i, l) => { const libre = i >= l.length - c.libres; li.classList.toggle('libre', libre); li.textContent = libre && !('casillas' in li.parentElement.dataset) ? 'Libre' : ''; }));
  document.getElementById('reloj').hidden = c.lleno;
  todos('[data-reloj]').forEach((e) => { e.textContent = c.reloj[e.dataset.reloj]; });
}
plazas();
setInterval(plazas, 1000);

/* ---- Test: una pregunta por pantalla ---- */
const test = document.getElementById('tform');
const pasos = todos('[data-p]', test);
const fin = test.querySelector('.tes-r');
const atras = test.querySelector('.tes-a');
const resp = [];
let en = 0;
function paso(n) {
  en = n;
  pasos.forEach((p, i) => { p.hidden = i !== n; });
  todos('.tes-b i', test).forEach((b, i) => b.classList.toggle('on', i <= n));
  fin.hidden = n < pasos.length;
  atras.hidden = n === 0;
  atras.textContent = n < pasos.length ? 'Volver a la pregunta anterior' : 'Repetir el test';
  (pasos[n] || fin).querySelector('h3').focus({ preventScroll: true });
}
function resultado() {
  const r = diagnostico(resp);
  todos('[data-r]', fin).forEach((e) => { e.textContent = r[e.dataset.r]; });
  fin.querySelector('[data-r-web]').hidden = !r.web;
  fin.querySelector('[data-r-ebook]').hidden = r.web;
  paso(pasos.length);
  document.dispatchEvent(new CustomEvent('hd:test', { detail: { qa: r.qa, result: r.web ? 'web' : 'ebook' } }));
}
let espera = 0;
test.addEventListener('click', (e) => {
  const b = e.target instanceof Element && e.target.closest('[data-o]');
  if (!b) return;
  resp[en] = Number(b.dataset.o);
  todos('[data-o]', pasos[en]).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  clearTimeout(espera);
  espera = setTimeout(() => (en + 1 < pasos.length ? paso(en + 1) : resultado()), 220);
});
atras.addEventListener('click', () => {
  if (en < pasos.length) return paso(en - 1);
  todos('[data-o]', test).forEach((x) => x.setAttribute('aria-pressed', 'false'));
  paso(0);
});
