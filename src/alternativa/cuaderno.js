// La mano que llena la agenda del hero (Cuaderno.astro). Escribe cita a cita, remarca, y al llenar la semana pasa la página.
// Con el movimiento reducido no hace nada: el HTML ya trae la semana llena.

const cua = document.getElementById('agenda');
const EMPEZADAS = 4; // citas ya escritas al llegar, para que se entienda de un vistazo

function montar() {
  const papel = cua.querySelector('.cua-p');
  const hoja = cua.querySelector('.hoja.arriba');
  const mano = cua.querySelector('.mano');
  const llena = cua.querySelector('.fin-s');
  const raya = llena.querySelector('path');
  let turno = 0; // al elegir otro tratamiento se empieza de nuevo y la vuelta anterior se abandona
  let aLaVista = true;
  let despertar = null;
  let en = [0, 0];

  new IntersectionObserver(([e]) => { aLaVista = e.isIntersecting; if (aLaVista) despertar?.(); }).observe(papel);
  const visible = () => aLaVista ? null : new Promise((ok) => { despertar = ok; });
  const pausa = (ms) => new Promise((ok) => { setTimeout(ok, ms); });
  const caja = (el) => { const a = papel.getBoundingClientRect(); const b = el.getBoundingClientRect(); return { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height }; };
  /** Mueve la punta del rotulador por una lista de puntos */
  const mover = (puntos, ms, easing = 'linear') => {
    const recorrido = [en, ...puntos].map(([x, y]) => ({ translate: `${x}px ${y}px` }));
    en = puntos.at(-1);
    return mano.animate(recorrido, { duration: ms, easing, fill: 'forwards' }).finished;
  };
  const ir = (x, y) => mover([[x, y]], Math.min(320, 90 + Math.hypot(x - en[0], y - en[1]) * .55), 'ease-in-out');
  const tapar = (el) => { el.style.clipPath = 'inset(-10% 100% -10% 0)'; };
  const destapar = (el) => { el.style.clipPath = ''; };

  async function escribir(el, porLetra = 46) {
    const c = caja(el);
    const n = Math.max(3, el.textContent.length);
    await ir(c.x, c.y + c.h * .6);
    // La mano sube y baja letra a letra mientras el texto aparece a su paso
    const letras = Array.from({ length: n * 2 }, (_, i) => [c.x + c.w * (i + 1) / (n * 2), c.y + c.h * (i % 2 ? .74 : [.3, .46, .38][(i >> 1) % 3])]);
    el.animate({ clipPath: ['inset(-10% 100% -10% 0)', 'inset(-10% 0% -10% 0)'] }, { duration: n * porLetra });
    destapar(el);
    await mover(letras, n * porLetra);
  }
  async function cita(el) {
    const [nombre, detalle] = el.children;
    await escribir(nombre);
    if (detalle.offsetParent) await escribir(detalle, 32);
    const c = caja(el);
    await ir(c.x + 8, c.y + c.h * .55);
    el.animate({ '--pasada': ['0%', '100%'] }, { duration: 210, easing: 'ease-out' });
    el.style.setProperty('--pasada', '100%');
    await mover([[c.x + c.w - 6, c.y + c.h * .45]], 210, 'ease-out');
  }
  const borrar = (el) => { el.style.setProperty('--pasada', '0%'); [...el.children].forEach(tapar); };
  const poner = (el) => { el.style.setProperty('--pasada', '100%'); [...el.children].forEach(destapar); };

  async function vueltas(mio, empezadas) {
    const sigue = () => mio === turno;
    const citas = [...hoja.querySelectorAll('.ci.on')].filter((c) => c.offsetParent);
    hoja.getAnimations().forEach((a) => a.cancel());
    citas.forEach((c, i) => (i < empezadas ? poner : borrar)(c));
    tapar(llena);
    raya.style.strokeDashoffset = 1;
    cua.classList.add('lista');
    for (const c of citas.slice(empezadas)) {
      await visible();
      if (!sigue()) return;
      await cita(c);
    }
    if (!sigue()) return;
    await pausa(120);
    await escribir(llena, 70);
    const c = caja(raya);
    await ir(c.x, c.y + c.h * .5);
    raya.animate({ strokeDashoffset: [1, 0] }, { duration: 420, easing: 'ease-out' });
    raya.style.strokeDashoffset = 0;
    await mover([[c.x + c.w, c.y], [c.x + c.w * .25, c.y + c.h]], 420, 'ease-out');
    await mover([[c.x + c.w * .55, c.y + c.h + 46]], 380, 'ease-out');
    await pausa(2600);
    await visible();
    if (!sigue()) return;
    // Se pasa la página y se empieza otra semana
    const base = cua.querySelector('.rej').getBoundingClientRect();
    const a = papel.getBoundingClientRect();
    mover([[base.width * .62, a.height * .7], [base.width * .62, a.height * .12]], 760, 'ease-in-out').catch(() => {});
    await hoja.animate({ transform: ['rotateX(0)', 'rotateX(92deg)'] }, { duration: 760, easing: 'cubic-bezier(.5, 0, .8, .6)' }).finished;
    if (sigue()) return vueltas(mio, 0);
  }
  const empezar = () => {
    turno += 1;
    mano.getAnimations().forEach((a) => a.cancel()); // corta a media palabra la vuelta anterior
    vueltas(turno, EMPEZADAS).catch(() => {});
  };

  cua.addEventListener('cuaderno', empezar);
  let ancho = papel.offsetWidth;
  new ResizeObserver(() => { if (papel.offsetWidth !== ancho) { ancho = papel.offsetWidth; empezar(); } }).observe(papel);
  document.fonts.ready.then(empezar);
}

if (cua?.classList.contains('cua') && !matchMedia('(prefers-reduced-motion: reduce)').matches) montar();
