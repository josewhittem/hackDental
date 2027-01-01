// Sección «Anuncios» de la home: qué anuncio se ve en el móvil. Cambia solo mientras está a la vista; en cuanto alguien elige, se para.
import { tratamientos } from './tratamientos.js';

const caja = document.querySelector('.anu');
const claves = Object.keys(tratamientos);
const cinta = caja.querySelector('.pan-t');
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
let en = 0;

function pintar(i) {
  const k = claves[i];
  caja.dataset.tto = k;
  caja.querySelectorAll('[data-caso]').forEach((e) => { e.textContent = tratamientos[k][e.dataset.caso]; });
  caja.querySelectorAll('[data-tto-ir]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ttoIr === k)));
}
function ir(i, vuelta = false) {
  // Los nuestros están en los puestos pares; entre medias va el de siempre. El último puesto repite el primero
  cinta.style.setProperty('--n', String(vuelta ? claves.length * 2 : i * 2));
  en = i;
  pintar(i);
}
cinta.addEventListener('transitionend', (e) => {
  if (e.target !== cinta || Number(cinta.style.getPropertyValue('--n')) !== claves.length * 2) return;
  cinta.style.transition = 'none';
  cinta.style.setProperty('--n', '0');
  void cinta.offsetHeight;
  cinta.style.transition = '';
});

/* Dentro de la pantalla recortada el navegador no baja cada foto hasta que asoma y se vería negra: al acercarse, se piden todas */
const cerca = new IntersectionObserver(([e]) => {
  if (!e.isIntersecting) return;
  cerca.disconnect();
  caja.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; });
}, { rootMargin: '1400px 0px' });
cerca.observe(caja);

/* Cada tratamiento se queda el tiempo de leerlo */
let reloj = 0;
let suelto = !quieto;
const parar = () => { clearInterval(reloj); reloj = 0; };
const seguir = () => { if (suelto && !reloj) reloj = setInterval(() => ir((en + 1) % claves.length, en + 1 === claves.length), 5200); };
new IntersectionObserver(([e]) => (e.isIntersecting ? seguir() : parar()), { threshold: .35 }).observe(caja.querySelector('.anu-e'));
caja.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') parar(); });
caja.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') seguir(); });

/* También sigue al selector de «Qué montamos» */
document.addEventListener('click', (e) => {
  const b = e.target instanceof Element && e.target.closest('[data-tto-ir]');
  if (!b) return;
  suelto = false;
  parar();
  ir(claves.indexOf(b.dataset.ttoIr));
});
