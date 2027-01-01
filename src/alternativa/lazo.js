// Traza el lazo de los cierres (Lazo.astro) la primera vez que el botón entra en pantalla.
// Se dibuja punto a punto: el trazo no escala con el botón (non-scaling-stroke) y con stroke-dasharray quedaría a medias.
const caja = document.querySelector('.lazo');
const trazo = caja?.querySelector('path');
if (trazo && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const entero = trazo.getAttribute('d');
  const largo = trazo.getTotalLength();
  const PASOS = 48;
  const puntos = Array.from({ length: PASOS + 1 }, (_, i) => trazo.getPointAtLength(largo * i / PASOS));
  const MS = 1100;
  trazo.style.visibility = 'hidden';
  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    trazo.style.visibility = '';
    const inicio = performance.now();
    const paso = (ahora) => {
      const t = Math.min(1, Math.max(0, ahora - inicio) / MS);
      if (t === 1) return trazo.setAttribute('d', entero);
      const s = t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
      trazo.setAttribute('d', `M${puntos.slice(0, Math.max(2, Math.ceil(s * PASOS) + 1)).map((p) => `${p.x} ${p.y}`).join('L')}`);
      requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }, { threshold: .75 }).observe(caja);
}
