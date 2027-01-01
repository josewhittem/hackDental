// Plazas y fecha de cierre (los datos salen de src/data/site.ts). Se usa igual al construir la página y en el navegador.

const NUM = ['ninguno', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'];

/** @param {{ now: number, cap: number, taken: number, deadline: string }} env */
export function cupo({ now, cap, taken, deadline }) {
  const fin = new Date(deadline).getTime();
  const falta = Number.isNaN(fin) ? 0 : Math.max(0, fin - now);
  const libres = falta > 0 ? Math.max(0, cap - taken) : 0;
  const lleno = libres === 0;
  const dos = (n) => String(n).padStart(2, '0');
  return {
    libres,
    lleno,
    boton: lleno ? 'Entra en la lista de espera' : 'Quiero crecer mi clínica dental',
    boton2: lleno ? 'Te aviso por WhatsApp cuando se abra una plaza' : 'Te digo por WhatsApp si hay plaza en tu zona',
    botonCorto: lleno ? 'Lista de espera' : 'Quiero crecer mi clínica',
    plazas: lleno ? 'Cupo completo' : libres === 1 ? `Queda 1 de ${cap} plazas` : `Quedan ${libres} de ${cap} plazas`,
    final: lleno ? 'En la mía no queda ninguno.' : libres === 1 ? 'En la mía queda uno.' : `En la mía quedan ${NUM[libres] || libres}.`,
    guia: `Cuéntame qué tratamiento quieres llenar y te ${lleno ? 'aviso cuando se abra una plaza' : 'digo si hay plaza'} en tu zona.`,
    /** Cierre de la home: la única frase y cuánto falta, en días o en horas */
    frase: lleno ? 'Ahora no hay plaza. Escríbeme por WhatsApp y te aviso cuando se abra una en tu zona.' : 'Escríbeme por WhatsApp y te digo si hay plaza en tu zona.',
    cierra: falta >= 1728e5 ? `El grupo cierra en ${Math.floor(falta / 864e5)} días` : falta >= 72e5 ? `El grupo cierra en ${Math.floor(falta / 36e5)} horas` : 'El grupo cierra hoy',
    reloj: { d: String(Math.floor(falta / 864e5)), h: dos(Math.floor(falta / 36e5) % 24), m: dos(Math.floor(falta / 6e4) % 60), s: dos(Math.floor(falta / 1e3) % 60) },
  };
}
