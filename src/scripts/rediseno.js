// Landing «Rediseño web gratis»: palabra que rota, ejemplos de página, lista «Es para ti si…» y formulario.
import { enviarLead } from './lead.js';
import { N_EJEMPLOS, N_PALABRAS, redisenoVals } from './rediseno-logica.js';
import { crearVista, datosDe } from './vistas.js';

let auto;
let enviando = false;

const startAuto = () => {
  clearInterval(auto);
  auto = setInterval(() => vista.set({ slide: ((vista.state.slide ?? 0) + 1) % N_EJEMPLOS }), 5000);
};
const go = (i) => {
  vista.set({ slide: i });
  startAuto();
};

async function send(e) {
  e.preventDefault();
  const form = e.target;
  const datos = datosDe(form);
  if (!datos || enviando) return;
  enviando = true;
  const btn = form.querySelector('button[type=submit]');
  if (btn) btn.disabled = true;
  try {
    await enviarLead({ website: datos.website, telefono: datos.telefono, hp: datos.hp || '' }, 'rediseno-web');
    vista.set({ sent: true, sentError: false });
    document.dispatchEvent(new CustomEvent('hd:lead', { detail: { form: '#pform' } }));
  } catch (err) {
    vista.set({ sent: true, sentError: true });
  } finally {
    enviando = false;
    if (btn) btn.disabled = false;
  }
}

const vista = crearVista((state, set) => ({ ...redisenoVals(state, { vw: window.innerWidth }, set, go), send }));

setInterval(() => vista.set({ w: ((vista.state.w ?? 0) + 1) % N_PALABRAS }), 2600);
startAuto();
window.addEventListener('resize', vista.update);
