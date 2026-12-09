// Valores de la landing «Rediseño web gratis» que cambian en el navegador: palabra que rota en el titular,
// ejemplo de página a la vista, lista «Es para ti si…» y estado del formulario.
// Se usa igual al construir la página (valores iniciales) y en el navegador (src/scripts/rediseno.js).

const PALABRAS = ['clínicas dentales', 'clínicas de implantes', 'clínicas de ortodoncia'];
const EJEMPLOS = [
  { title: 'Implantes', text: 'Resuelve dudas de precio y dolor antes de la primera cita.' },
  { title: 'Ortodoncia', text: 'Vende alineadores invisibles con pago a meses.' },
  { title: 'Blanqueamiento', text: 'Convierte una búsqueda rápida en una cita para hoy.' },
  { title: 'El doctor', text: 'Tu cara y tu trayectoria generan la confianza que cierra la cita.' },
];
const ENCAJA = [
  'Tu clínica está en España, tiene web propia y pasa de 500.000 € al año.',
  'Haces o quieres hacer publicidad y la web es donde aterriza.',
  'Quieres llenar un tratamiento concreto, no «tener más visitas».',
  'Alguien contesta el WhatsApp en horario de clínica.',
];
export const N_PALABRAS = PALABRAS.length;
export const N_EJEMPLOS = EJEMPLOS.length;

/**
 * @param {object} st   estado: w (palabra), slide (ejemplo), ok (casillas marcadas), sent, sentError
 * @param {{ vw: number }} env  ancho de la ventana
 * @param {(patch: object) => void} [set]  cambia el estado (solo en el navegador)
 * @param {(i: number) => void} [go]       muestra un ejemplo y reinicia el paso automático
 */
export function redisenoVals(st, env, set = () => {}, go = () => {}) {
  const compact = env.vw < 1280;
  const w = st.w ?? 0;
  const slide = st.slide ?? 0;
  const tile = (i) => {
    const on = i === slide;
    return {
      on: on ? 'true' : 'false',
      bg: on ? '#ffffff' : '#262a45',
      fg: on ? '#3c108e' : '#ffffff',
      bd: on ? '#ffffff' : '#3d4263',
      sh: on ? '#905ff1' : '#0c0e18',
    };
  };
  const ok = st.ok ?? ENCAJA.map(() => false);
  const count = ok.filter(Boolean).length;
  const all = count === ENCAJA.length;
  const yes = ENCAJA.map((text, i) => {
    const on = !!ok[i];
    return {
      text,
      on: on ? 'true' : 'false',
      bg: on ? '#f2eefb' : '#ffffff',
      bd: on ? '#5c17d3' : '#e4e6ee',
      boxBg: on ? '#5c17d3' : '#ffffff',
      boxFg: on ? '#ffffff' : 'transparent',
      boxBd: on ? '#5c17d3' : '#cabbed',
      toggle: () => {
        const next = ok.slice();
        next[i] = !on;
        set({ ok: next });
      },
    };
  });
  return {
    contactShow: compact ? 'none' : 'flex',
    hdCtaD: compact ? 'Pedir mi web' : 'Quiero mi nuevo sitio web',
    word: PALABRAS[w],
    wordCls: w % 2 === 0 ? 'pop-a' : 'pop-b',
    curTitle: EJEMPLOS[slide].title,
    curText: EJEMPLOS[slide].text,
    curNum: slide + 1 + '/' + EJEMPLOS.length,
    op0: slide === 0 ? '1' : '0',
    op1: slide === 1 ? '1' : '0',
    op2: slide === 2 ? '1' : '0',
    op3: slide === 3 ? '1' : '0',
    t0: tile(0),
    t1: tile(1),
    t2: tile(2),
    t3: tile(3),
    go0: () => go(0),
    go1: () => go(1),
    go2: () => go(2),
    go3: () => go(3),
    yes,
    okLabel: count + ' de ' + ENCAJA.length,
    okBg: all ? '#f6d234' : '#f2eefb',
    okBd: all ? '#131628' : '#f2eefb',
    okCta: all ? 'flex' : 'none',
    sentShow: st.sent ? 'block' : 'none',
    sentText: st.sentError ? 'No se ha podido enviar. Escríbenos por WhatsApp.' : '¡Recibido! Te escribimos por WhatsApp en menos de 24 horas.',
  };
}
