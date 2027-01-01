// Alternativa del rediseño gratis: formulario con una pregunta por pantalla.
// En cuanto una respuesta no encaja se dice y no se pide ningún dato. Si encaja, se envía a /api/lead como la landing actual.
import './comun.js';
import { enviarLead } from '../scripts/lead.js';
import { guardar, leer } from '../scripts/regalo.js';
import { encaja, resumenFiltro } from '../scripts/solicitud-logica.js';

const $ = (id) => document.getElementById(id);
const tarjeta = $('formulario');
const form = $('sform');
const pasos = [...form.querySelectorAll('[data-paso]')];
const DATOS = pasos.length - 1;
const CLINICA = { ind: { pais: 'es', tipo: 'ind' }, cadena: { pais: 'es', tipo: 'cadena' }, fuera: { pais: 'fuera', tipo: 'ind' } };
// Mientras falta una respuesta se cuenta como válida: así el aviso sale justo en la pregunta que no encaja
const VALIDAS = { pais: 'es', tipo: 'ind', factura: '10a40', decide: 'yo' };
const resp = {};
let en = 0;
const sitio = leer().sitio; // la web que ya dejó al pedir el ebook
if (sitio) form.elements.website.value = sitio;

const enfocar = (caja) => {
  if (tarjeta.getBoundingClientRect().top < 0) tarjeta.scrollIntoView({ block: 'start' });
  caja.querySelector('h2').focus({ preventScroll: true });
};
function ver(cual) {
  form.hidden = typeof cual !== 'number';
  $('s-no').hidden = cual !== 'no';
  $('s-fin').hidden = cual !== 'fin';
  if (typeof cual === 'number') {
    en = cual;
    pasos.forEach((p, i) => { p.hidden = i !== en; });
    $('s-barra').setAttribute('aria-label', `Paso ${en + 1} de ${pasos.length}`);
    [...$('s-barra').children].forEach((b, i) => b.classList.toggle('on', i <= en));
    $('s-atras').hidden = en === 0;
  }
  enfocar(form.hidden ? $(cual === 'no' ? 's-no' : 's-fin') : pasos[en]);
}

const filtro = () => ({ ...VALIDAS, ...CLINICA[resp.clinica], ...(resp.factura && { factura: resp.factura }), ...(resp.decide && { decide: resp.decide }) });

let espera = 0;
form.addEventListener('click', (e) => {
  const b = e.target instanceof Element && e.target.closest('.ops button');
  if (!b) return;
  const paso = b.closest('[data-paso]');
  resp[paso.dataset.q] = b.dataset.v;
  paso.querySelectorAll('.ops button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  clearTimeout(espera);
  espera = setTimeout(() => {
    const v = encaja(filtro());
    if (v.ok) { if (leer().no) guardar({ no: 0 }); return ver(Number(paso.dataset.paso) + 1); }
    // Si decide otra persona, lo útil es pasarle el enlace; en el resto, el ebook
    const otra = paso.dataset.q === 'decide';
    if (!otra) guardar({ no: Date.now() }); // la home deja de ofrecerle el rediseño
    $('s-no-t').textContent = otra ? 'Pásaselo a quien decide' : 'Ahora mismo no encaja';
    $('s-motivo').textContent = otra ? 'La llamada para repasar el diseño es con quien decide el marketing de la clínica.' : v.motivos[0];
    document.querySelectorAll('[data-no]').forEach((x) => { x.hidden = (x.dataset.no === 'enlace') !== otra; });
    ver('no');
  }, 220);
});
$('s-atras').addEventListener('click', () => ver(en - 1));
$('s-cambiar').addEventListener('click', () => ver(en));
$('s-copiar').addEventListener('click', async (e) => {
  try {
    await navigator.clipboard.writeText(location.origin + location.pathname);
    e.target.textContent = 'Enlace copiado';
  } catch {
    e.target.textContent = location.host + location.pathname;
  }
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const b = form.querySelector('[type=submit]');
  if (en !== DATOS || b.disabled || !form.reportValidity()) return;
  const d = Object.fromEntries(new FormData(form));
  b.disabled = true;
  $('s-err').hidden = true;
  try {
    await enviarLead({
      nombre: d.nombre, telefono: d.telefono, website: d.website, acepto: d.acepto || '', hp: d.hp || '',
      filtro: `Quiere llenar: ${resp.tto} · ${resumenFiltro(filtro())}`,
    }, 'rediseno-solicitud');
    ver('fin');
    document.dispatchEvent(new CustomEvent('hd:lead', { detail: { form: '#sform' } }));
  } catch {
    $('s-err').hidden = false;
  } finally {
    b.disabled = false;
  }
});

/* Ejemplos por tratamiento */
const tabs = [...document.querySelectorAll('[data-web]')];
tabs.forEach((t) => t.addEventListener('click', () => {
  tabs.forEach((x) => x.setAttribute('aria-pressed', String(x === t)));
  document.querySelectorAll('[data-ver]').forEach((w) => { w.hidden = w.dataset.ver !== t.dataset.web; });
}));
