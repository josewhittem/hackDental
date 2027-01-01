// La mano que rellena la ficha del hero (Ficha.astro). Escribe cada dato, rodea el 0 € y después va cambiando el tratamiento:
// tapa la palabra, coge otro rotulador y escribe la siguiente. El color del hero cambia con ella.
// Con el movimiento reducido no hace nada: el HTML ya la trae rellena. Si la persona elige tratamiento, la mano deja de cambiarlo.
const ficha = document.getElementById('ficha');
const raiz = document.getElementById('alt');

function montar() {
  const papel = ficha.querySelector('.fic-p');
  const mano = ficha.querySelector('.mano');
  const escritos = [...ficha.querySelectorAll('[data-e]')];
  const palabra = ficha.querySelector('strong[data-e]');
  const lazo = ficha.querySelector('[data-lazo]');
  const TTOS = ['implantes', 'ortodoncia', 'carillas'];
  let aLaVista = true;
  let despertar = null;
  let en = [0, 0];
  let giro = 0;

  new IntersectionObserver(([e]) => { aLaVista = e.isIntersecting; if (aLaVista) despertar?.(); }, { threshold: .2 }).observe(papel);
  const visible = () => aLaVista ? null : new Promise((ok) => { despertar = ok; });
  const pausa = (ms) => new Promise((ok) => { setTimeout(ok, ms); });
  // Medidas sin el giro del papel: se calcula con desplazamientos, no con getBoundingClientRect
  const caja = (el) => {
    let x = 0; let y = 0; let n = el;
    while (n && n !== papel) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight };
  };
  const mover = (puntos, ms, easing = 'linear') => {
    const camino = [en, ...puntos].map(([x, y]) => ({ translate: `${x}px ${y}px` }));
    en = puntos.at(-1);
    return mano.animate(camino, { duration: ms, easing, fill: 'forwards' }).finished;
  };
  const ir = (x, y) => mover([[x, y]], Math.min(420, 110 + Math.hypot(x - en[0], y - en[1]) * .6), 'ease-in-out');
  const TAPADO = 'inset(-12% 100% -12% -2%)';
  const VISTO = 'inset(-12% -4% -12% -2%)';

  async function escribir(el, porLetra = 34) {
    const c = caja(el);
    const n = Math.max(3, el.textContent.trim().length);
    await ir(c.x, c.y + c.h * .6);
    const puntos = Array.from({ length: n * 2 }, (_, i) => [c.x + c.w * (i + 1) / (n * 2), c.y + c.h * (i % 2 ? .76 : [.3, .48, .38][(i >> 1) % 3])]);
    el.animate({ clipPath: [TAPADO, VISTO] }, { duration: n * porLetra });
    el.style.clipPath = '';
    await mover(puntos, n * porLetra);
  }
  async function rodear() {
    const svg = lazo.ownerSVGElement;
    const c = caja(svg.parentElement);
    const largo = lazo.getTotalLength();
    const puntos = Array.from({ length: 25 }, (_, i) => { const p = lazo.getPointAtLength(largo * i / 24); return [c.x + c.w * p.x / 300, c.y + c.h * p.y / 120]; });
    await ir(...puntos[0]);
    lazo.animate({ strokeDashoffset: [1, 0] }, { duration: 620 });
    lazo.style.strokeDashoffset = 0;
    await mover(puntos.slice(1), 620);
  }
  const reposo = () => { const c = caja(palabra); return mover([[Math.min(papel.offsetWidth * .84, c.x + c.w + 26), c.y + c.h * .9]], 420, 'ease-in-out'); };

  async function rellenar() {
    escritos.forEach((e) => { e.style.clipPath = TAPADO; });
    lazo.style.strokeDashoffset = 1;
    en = [papel.offsetWidth * .9, papel.offsetHeight * .5];
    ficha.classList.add('lista');
    for (const e of escritos) { await visible(); await escribir(e, e === palabra ? 62 : 24); }
    await rodear();
    await reposo();
  }
  async function cambiar() {
    for (;;) {
      await pausa(3000);
      await visible();
      if (raiz.dataset.elegido) return;
      const c = caja(palabra);
      // Se aparta hacia atrás borrando y vuelve con el rotulador del tratamiento siguiente
      await ir(c.x + c.w, c.y + c.h * .55);
      palabra.animate({ clipPath: [VISTO, TAPADO] }, { duration: 260, easing: 'ease-in' });
      palabra.style.clipPath = TAPADO;
      await mover([[c.x, c.y + c.h * .55]], 260, 'ease-in');
      if (!raiz.dataset.elegido) {
        giro = (giro + 1) % TTOS.length;
        raiz.dispatchEvent(new CustomEvent('tratamiento', { detail: TTOS[giro] }));
      }
      await escribir(palabra, 62);
      await reposo();
    }
  }
  const todo = () => document.fonts.ready.then(rellenar).then(cambiar).catch(() => {});
  todo();
  // Al cambiar el ancho, la mano vuelve a su sitio
  let ancho = papel.offsetWidth;
  new ResizeObserver(() => { if (papel.offsetWidth !== ancho) { ancho = papel.offsetWidth; reposo().catch(() => {}); } }).observe(papel);
}

if (ficha && !matchMedia('(prefers-reduced-motion: reduce)').matches) montar();
