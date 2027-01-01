// Van pasando pacientes por el sillón de la home (Sillon.astro): se levanta uno, el sillón queda libre un momento y se sienta el siguiente.
// Con el movimiento reducido no hace nada. Se para si no se ve o si el ratón está encima.
const si = document.getElementById('sillon');
const QUIETO = 3400;

function montar() {
  const [luces, pacientes, notas] = ['.si-luz', '.si-p', '.si-n'].map((s) => [...si.querySelectorAll(s)]);
  let visible = true;
  let encima = false;
  let seguir = null;
  const revisar = () => { if (visible && !encima && !document.hidden) { seguir?.(); seguir = null; } };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; revisar(); }, { threshold: .25 }).observe(si);
  document.addEventListener('visibilitychange', revisar);
  if (matchMedia('(hover: hover)').matches) {
    si.addEventListener('pointerenter', () => { encima = true; });
    si.addEventListener('pointerleave', () => { encima = false; revisar(); });
  }
  const libre = () => visible && !encima && !document.hidden ? null : new Promise((ok) => { seguir = ok; });
  const pausa = (ms) => new Promise((ok) => { setTimeout(ok, ms); });
  const marcar = (l, i) => l.forEach((e, j) => e.classList.toggle('on', i === j));
  const OCULTO = 'inset(-20% 100% -20% -4%)';
  const ENTERO = 'inset(-20% -6% -20% -4%)';

  /** La nota se escribe de izquierda a derecha, línea a línea, y la flecha al final */
  function escribir(n) {
    const [titulo, como] = [n.querySelector('span'), n.querySelector('small')];
    const flecha = n.querySelector('path');
    const o = { fill: 'backwards', easing: 'linear' };
    titulo.animate({ clipPath: [OCULTO, ENTERO] }, { ...o, duration: 620 });
    como.animate({ clipPath: [OCULTO, ENTERO] }, { ...o, duration: 700, delay: 640 });
    flecha.animate({ strokeDashoffset: [1, 0], opacity: [0, 1, 1] }, { ...o, duration: 420, delay: 1340, easing: 'ease-out' });
  }
  async function turno(i) {
    await pausa(QUIETO);
    await libre();
    const fuera = pacientes[i];
    notas[i].animate({ opacity: [1, 0] }, { duration: 260 });
    await fuera.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate(-3%, -7%)' }], { duration: 380, easing: 'cubic-bezier(.5, 0, .9, .5)' }).finished;
    const s = (i + 1) % pacientes.length;
    marcar(pacientes, -1);
    marcar(notas, -1);
    marcar(luces, s);
    await pausa(420);
    marcar(pacientes, s);
    marcar(notas, s);
    escribir(notas[s]);
    await pacientes[s].animate([
      { opacity: 0, transform: 'translate(-2%, -12%)' },
      { opacity: 1, transform: 'translate(0, .9%)', offset: .62, easing: 'ease-out' },
      { transform: 'translate(0, -.5%)', offset: .82, easing: 'ease-in-out' },
      { opacity: 1, transform: 'none' },
    ], { duration: 620, easing: 'cubic-bezier(.5, 0, .8, .6)' }).finished;
    return turno(s);
  }
  turno(0).catch(() => {});
}
if (si && !matchMedia('(prefers-reduced-motion: reduce)').matches) montar();
