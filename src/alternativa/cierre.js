// Cierre de la home: las plazas se llenan la primera vez que la agenda entra en pantalla. Sin JavaScript ya están llenas.
const agenda = document.querySelector('.agj');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && agenda.getBoundingClientRect().top > innerHeight) {
  agenda.classList.add('espera');
  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    agenda.classList.replace('espera', 'va');
  }, { threshold: .3 }).observe(agenda);
}
