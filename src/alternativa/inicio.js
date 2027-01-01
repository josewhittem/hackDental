// Home: lo que cambia según el regalo que la persona ya tiene (src/scripts/regalo.js).
import { leer, situacion } from '../scripts/regalo.js';

const raiz = document.getElementById('alt');

function poner() {
  const g = leer();
  const s = situacion(g);
  raiz.dataset.regalo = s;
  if (g.ebookUrl) {
    // Su propio enlace: el ebook se abre sin volver a pasar por el formulario
    raiz.querySelectorAll('[data-descarga]').forEach((a) => { a.href = g.ebookUrl; a.target = '_blank'; a.rel = 'noopener'; });
    raiz.querySelectorAll('[data-descarga-txt]').forEach((e) => { e.textContent = 'Sin formulario: ya tenemos tus datos'; });
  }
  if (g.ebook) raiz.querySelectorAll('[data-descarga-txt2]').forEach((e) => { e.textContent = 'Abrir mi ebook'; });
}
poner();
// Al volver con el botón de atrás después de pedir un regalo
addEventListener('pageshow', (e) => { if (e.persisted) poner(); });

/* Enlaces antiguos a la ventana del ebook */
if (/[?&]ebook\b/.test(location.search)) location.replace(`/ebook${location.search.replace(/([?&])ebook(=[^&]*)?&?/, '$1').replace(/[?&]$/, '')}`);

/* El test no manda a por un regalo que ya tiene */
document.addEventListener('hd:test', (e) => {
  const s = situacion();
  const fin = raiz.querySelector('.tes-r');
  const hablar = e.detail.result === 'web' && (s === 'web' || s === 'dos');
  fin.querySelector('[data-r-hablar]').hidden = !hablar;
  if (!hablar) return;
  fin.querySelector('[data-r-web]').hidden = true;
  fin.querySelector('[data-r="paso"]').textContent = 'Tu web ya está en marcha. Lo siguiente es hablar.';
  fin.querySelector('[data-r="motivo"]').textContent = 'Cuéntale a Jose qué tratamiento quieres llenar y te dice si hay plaza en tu zona.';
});
