// Home: plazas y cuenta atrás, barra fija de abajo, test de perfil y ventana del ebook.
import { ApiService } from '../api/service.js';
import { homeVals } from './home-logica.js';
import { crearVista, datosDe } from './vistas.js';

const sitio = document.getElementById('site').dataset;

// La barra de abajo aparece al dejar atrás el hero y se va al llegar al bloque de contacto
const barOn = () => {
  const hero = document.getElementById('top');
  if (!hero) return window.scrollY > 520;
  const fin = document.getElementById('contacto');
  const past = hero.getBoundingClientRect().bottom < 90;
  const end = fin ? fin.getBoundingClientRect().top < window.innerHeight * 0.7 : false;
  return past && !end;
};

let bar = barOn();
let enviando = false;

async function sendPop(e) {
  e.preventDefault();
  const form = e.target;
  const datos = datosDe(form);
  if (!datos || enviando) return;
  enviando = true;
  const btn = form.querySelector('button[type=submit]');
  if (btn) btn.disabled = true;
  try {
    // PENDIENTE: confirmar en n8n que el flujo acepta este payload (solo correo, origen «ebook-home»).
    await ApiService.sendData({ email: datos.email, from: 'ebook-home' });
    vista.set({ popSent: true, popError: false });
    document.dispatchEvent(new CustomEvent('hd:lead', { detail: { form: '#pop-form' } }));
  } catch (err) {
    vista.set({ popSent: true, popError: true });
  } finally {
    enviando = false;
    if (btn) btn.disabled = false;
  }
}

const vista = crearVista((state, set) => ({
  ...homeVals(state, { now: Date.now(), cap: Number(sitio.cap), taken: Number(sitio.taken), deadline: sitio.deadline, barOn: bar }, set),
  sendPop,
}));

setInterval(vista.update, 1000);
window.addEventListener('resize', vista.update);
window.addEventListener(
  'scroll',
  () => {
    const on = barOn();
    if (on !== bar) {
      bar = on;
      vista.update();
    }
  },
  { capture: true, passive: true },
);
document.addEventListener('hd:view', () => {
  bar = barOn();
  vista.update();
});

// La ventana del ebook se cierra con Escape o tocando fuera
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && vista.state.pop) vista.set({ pop: false });
});
document.addEventListener('click', (e) => {
  if (e.target instanceof Element && e.target.id === 'pop') vista.set({ pop: false });
});
