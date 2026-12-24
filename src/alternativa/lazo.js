// Traza el lazo de los cierres (Lazo.astro) la primera vez que el botón entra en pantalla, con la mano en la punta del rotulador.
const lazo = document.querySelector('.lazo-t');
if (lazo && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const trazo = lazo.querySelector('path');
  const mano = lazo.querySelector('.mano');
  const largo = trazo.getTotalLength();
  const { width: W, height: H } = trazo.ownerSVGElement.viewBox.baseVal;
  const PASOS = 40;
  const puntos = Array.from({ length: PASOS + 1 }, (_, i) => trazo.getPointAtLength(largo * i / PASOS));
  // El trazo se dibuja sobre los mismos puntos por los que pasa la mano, así van siempre a la par
  const hasta = (i) => `M${puntos.slice(0, i + 1).map((p) => `${p.x} ${p.y}`).join('L')}`;
  const entero = trazo.getAttribute('d');
  const MS = 1500;
  trazo.setAttribute('d', hasta(0));
  mano.style.opacity = 0;
  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    mano.style.opacity = '';
    const [{ x, y }] = puntos;
    mano.animate([{ left: `${x / W * 100 + 30}%`, top: `${y / H * 100 + 260}%` }, { left: `${x / W * 100}%`, top: `${y / H * 100}%` }], { duration: 480, easing: 'cubic-bezier(.2, .7, .2, 1)', fill: 'forwards' }).finished.then(() => {
      const inicio = performance.now();
      const paso = (ahora) => {
        const t = Math.min(1, (ahora - inicio) / MS);
        const s = t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
        const p = trazoEn(s);
        mano.style.left = `${p.x / W * 100}%`;
        mano.style.top = `${p.y / H * 100}%`;
        if (t < 1) return requestAnimationFrame(paso);
        trazo.setAttribute('d', entero);
        mano.classList.add('suelta');
        mano.style.left = mano.style.top = ''; // a su sitio de descanso (Lazo.astro)
      };
      mano.getAnimations().forEach((a) => a.cancel());
      requestAnimationFrame(paso);
    });
  }, { threshold: .75 }).observe(lazo.parentElement);
  const trazoEn = (s) => {
    const i = Math.floor(s * PASOS);
    const a = puntos[i];
    const b = puntos[Math.min(PASOS, i + 1)];
    const k = s * PASOS - i;
    const p = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
    trazo.setAttribute('d', `${hasta(i)}L${p.x} ${p.y}`);
    return p;
  };
}
