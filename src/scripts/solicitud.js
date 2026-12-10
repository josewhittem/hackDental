// Landing «Rediseño gratis con solicitud»: formulario en dos pasos.
// Paso 1: cuatro preguntas que filtran. Si la clínica no encaja se dice en el momento y no se piden datos.
// Paso 2: datos de contacto; se envían con las respuestas del filtro a /api/lead (origen «rediseno-solicitud»).
import { enviarLead } from './lead.js';
import { encaja, resumenFiltro } from './solicitud-logica.js';

const $ = (id) => document.getElementById(id);
const form = $('sform');
if (form) {
  const paso1 = $('s-1'), paso2 = $('s-2'), no = $('s-no'), fin = $('s-ok-fin'), barra = $('s-paso'), barraT = $('s-paso-t'), err = $('s-err');
  const grupos = [...form.querySelectorAll('.sol-q')];
  let enviando = false;

  const respuestas = () => Object.fromEntries(grupos.map((g) => [g.dataset.q, (g.querySelector('input:checked') || {}).value || '']));

  function ver(cual) {
    paso1.hidden = cual !== 1;
    paso2.hidden = cual !== 2;
    form.hidden = cual !== 1 && cual !== 2;
    no.hidden = cual !== 'no';
    fin.hidden = cual !== 'fin';
    barra.hidden = cual === 'no' || cual === 'fin';
    barra.style.setProperty('--w', cual === 2 ? '100%' : '50%');
    barraT.textContent = cual === 2 ? 'Paso 2 de 2 · Tus datos' : 'Paso 1 de 2 · Tu clínica';
    if (cual !== 1) $('formulario').scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  grupos.forEach((g) => g.addEventListener('change', () => g.classList.remove('falta')));

  $('s-sig').addEventListener('click', () => {
    const r = respuestas();
    let primero = null;
    grupos.forEach((g) => { const falta = !r[g.dataset.q]; g.classList.toggle('falta', falta); if (falta && !primero) primero = g; });
    if (primero) { primero.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    const v = encaja(r);
    if (v.ok) { ver(2); setTimeout(() => $('s-nom').focus({ preventScroll: true }), 350); return; }
    $('s-motivos').replaceChildren(...v.motivos.map((m) => Object.assign(document.createElement('li'), { textContent: m })));
    ver('no');
  });

  document.querySelectorAll('[data-volver]').forEach((b) => b.addEventListener('click', () => ver(1)));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (enviando) return;
    const r = respuestas();
    if (!encaja(r).ok) { ver(1); return; }
    if (!form.reportValidity()) return;
    const d = Object.fromEntries(new FormData(form));
    enviando = true;
    const btn = form.querySelector('button[type=submit]');
    btn.disabled = true;
    err.hidden = true;
    try {
      await enviarLead({ nombre: d.nombre, telefono: d.telefono, website: d.website, acepto: d.acepto || '', hp: d.hp || '', filtro: resumenFiltro(r) }, 'rediseno-solicitud');
      ver('fin');
      document.dispatchEvent(new CustomEvent('hd:lead', { detail: { form: '#sform' } }));
    } catch {
      err.hidden = false;
    } finally {
      enviando = false;
      btn.disabled = false;
    }
  });
}
