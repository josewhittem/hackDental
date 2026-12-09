// Landing «Rediseño gratis con formulario»: envío del formulario.
import { enviarLead } from './lead.js';
import { formularioVals } from './formulario-logica.js';
import { crearVista, datosDe } from './vistas.js';

let enviando = false;

async function send(e) {
  e.preventDefault();
  const form = e.target;
  const datos = datosDe(form);
  if (!datos || enviando) return;
  enviando = true;
  const btn = form.querySelector('button[type=submit]');
  if (btn) btn.disabled = true;
  try {
    await enviarLead({ nombre: datos.nombre, telefono: datos.telefono, website: datos.website, acepto: datos.acepto || '', hp: datos.hp || '' }, 'rediseno-formulario');
    vista.set({ sent: true, failed: false });
    document.dispatchEvent(new CustomEvent('hd:lead', { detail: { form: '#pform' } }));
  } catch (err) {
    vista.set({ failed: true });
  } finally {
    enviando = false;
    if (btn) btn.disabled = false;
  }
}

const vista = crearVista((state) => ({ ...formularioVals(state), send }));
