// Home del camino: plazas y test (los mismos de las otras versiones) y lo que cambia según el regalo que la persona ya tiene.
import '../home.js';
import { estado } from './regalos.js';

const raiz = document.getElementById('alt');
const poner = () => Object.assign(raiz.dataset, estado());
poner();
document.addEventListener('hd:regalos', poner); // acaba de pedir el ebook en la ventana

/* El test no ofrece otra vez lo que ya tiene: si pidió su web, pasa a hablar; si tiene el ebook, se lo abre */
document.addEventListener('hd:test', (e) => {
  const fin = raiz.querySelector('.tes-r');
  const q = (s) => fin.querySelector(s);
  const web = e.detail.result === 'web';
  const tiene = raiz.dataset.tiene.split(' ');
  const pedida = web && (tiene.includes('web') || tiene.includes('diseno'));
  const leido = !web && tiene.includes('ebook');
  q('[data-r-wa]').hidden = !pedida;
  q('[data-r-pdf]').hidden = !leido;
  if (pedida) {
    q('[data-r-web]').hidden = true;
    q('[data-r="paso"]').textContent = 'Ya has pedido tu rediseño: lo siguiente es hablar.';
    q('[data-r="motivo"]').textContent = 'Cuéntame qué tratamiento quieres llenar y te digo por dónde empezaría.';
  }
  if (leido) {
    q('[data-r-ebook]').hidden = true;
    q('[data-r="paso"]').textContent = 'Empieza por el ebook que ya tienes.';
  }
});
