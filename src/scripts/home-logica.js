// Valores de la home que dependen del cupo, de la fecha de cierre y de lo que hace la persona (test, ventana del ebook).
// Se usa igual al construir la página (valores iniciales) y en el navegador (src/scripts/home.js).
// Los datos del cupo salen de src/data/site.ts.

const PREGUNTAS = [
  { q: '¿De dónde llegan hoy tus pacientes nuevos?', o: ['Del boca a boca, como toda la vida.', 'De anuncios que pago sin saber cuál funciona.', 'De una agencia: informes sí, pacientes no.'] },
  { q: '11 de la noche. Un WhatsApp: “¿Cuánto cuesta un implante?”', o: ['Se contesta mañana, si hay un hueco.', 'Contesto yo, cuando lo veo.', 'Se contesta en minutos y sale con cita.'] },
  { q: '¿Cómo está la web de tu clínica?', o: ['Lleva años igual.', 'Es bonita, pero casi nadie pide cita desde ella.', 'No tengo web propia.'] },
  { q: '¿Cuánto factura tu clínica al año?', o: ['Menos de 500.000 €', 'Entre 500.000 € y 1 millón', 'Más de 1 millón'] },
];

/**
 * @param {object} st   estado: pop, popSent, popError, popUrl (enlace del ebook), qa (respuestas del test), qAt (pregunta actual)
 * @param {{ now: number, cap: number, taken: number, deadline: string, barOn: boolean }} env
 * @param {(patch: object) => void} [set]  cambia el estado (solo en el navegador)
 */
export function homeVals(st, env, set = () => {}) {
  const stop = (e) => {
    if (e && e.preventDefault) e.preventDefault();
  };

  // ---- Cupo y cuenta atrás ----
  const cap = env.cap;
  const taken = Math.max(0, Math.min(cap, Math.round(Number.isNaN(Number(env.taken)) ? 0 : Number(env.taken))));
  const end = new Date(env.deadline).getTime();
  const diff = Number.isNaN(end) ? 0 : Math.max(0, end - env.now);
  const left = cap - taken;
  const full = left <= 0 || diff <= 0;
  const urg = !full && left <= 3;
  const pad = (v) => String(v).padStart(2, '0');
  const dd = Math.floor(diff / 864e5);
  const hh = Math.floor(diff / 36e5) % 24;
  const mm = Math.floor(diff / 6e4) % 60;
  const ss = Math.floor(diff / 1e3) % 60;
  const clock = (dd > 0 ? dd + 'd ' : '') + hh + 'h ' + pad(mm) + 'm';
  const cta = (label) => (full ? 'Entra en la lista de espera' : urg ? 'Solicita una de las ' + left + ' plazas' : label);
  const seats = [];
  const seatsInv = [];
  for (let i = 0; i < cap; i++) {
    const free = !full && i >= taken;
    seats.push({ bg: free ? '#905ff1' : '#c8cbe0', cls: free ? 'ping' : '' });
    seatsInv.push({ bg: free ? '#ffffff' : 'rgba(255, 255, 255, .32)' });
  }
  const quedan = urg ? 'Quedan ' + left + ' de ' + cap + ' plazas' : left + ' de ' + cap + ' plazas libres';

  // ---- Test de perfil ----
  const qa = st.qa ?? [];
  const at = Math.max(0, Math.min(PREGUNTAS.length, st.qAt ?? 0));
  const asking = at < PREGUNTAS.length;
  const cur = PREGUNTAS[Math.min(at, PREGUNTAS.length - 1)];
  const qzOpts = cur.o.map((text, i) => {
    const on = asking && qa[at] === i;
    return {
      key: 'ABC'[i],
      text,
      on: on ? 'true' : 'false',
      bg: on ? '#f2eefb' : '#ffffff',
      bd: on ? '#5c17d3' : '#e4e6ee',
      kBg: on ? '#5c17d3' : '#f2eefb',
      kFg: on ? '#ffffff' : '#3c108e',
      pick: () => {
        const next = qa.slice();
        next[at] = i;
        set({ qa: next, qAt: at + 1 });
      },
    };
  });
  const qzPips = PREGUNTAS.map((x, i) => ({ bg: !asking || i < at ? '#5c17d3' : i === at ? '#b293f6' : '#e1e2ea' }));
  const a0 = qa[0] ?? 0;
  const a1 = qa[1] ?? 0;
  const a2 = qa[2] ?? 0;
  const a3 = qa[3] ?? 0;
  // Sin web propia o por debajo de 500.000 €: ebook. El resto: rediseño gratis.
  const noWeb = a2 === 2;
  const toWeb = !noWeb && a3 !== 0;
  const qzName = ['La clínica del boca a boca', 'La clínica que anuncia a ciegas', 'La clínica que paga informes'][a0];
  const qzIntro = ['Creces cuando alguien te recomienda.', 'Pagas anuncios y no sabes cuál funciona.', 'Tu agencia te manda informes, no pacientes.'][a0];
  const qzWa = ['El WhatsApp se contesta mañana', 'El WhatsApp lo contestas tú', 'El WhatsApp se contesta en minutos'][a1];
  const qzSite = ['tu web lleva años igual', 'desde tu web casi nadie pide cita', 'no tienes web propia'][a2];
  const qzEbook = 'El ebook explica por qué la agenda se queda a medias y cómo se arregla.';

  return {
    // Barra fija de abajo
    barOp: env.barOn ? '1' : '0',
    barTf: env.barOn ? 'translateY(0)' : 'translateY(12px)',
    barPe: env.barOn ? 'auto' : 'none',
    barLabelD: full ? 'Cupo completo · lista de espera' : quedan + ' · Grupo 2027 · solo España',
    barLabel: full ? 'Cupo completo · lista de espera' : quedan,
    barCta: full ? 'Lista de espera' : 'Pedir plaza',
    // Ventana del ebook
    popShow: st.pop ? 'flex' : 'none',
    popFormShow: st.popSent ? 'none' : 'flex',
    popDoneShow: st.popSent ? 'block' : 'none',
    popDoneText: st.popError ? (st.popErrorText || 'No se ha podido enviar. Escríbeme por WhatsApp y te lo mando.') : '¡Listo! Te lo mando al correo. Si no lo ves, descárgalo aquí:',
    popLinkShow: st.popSent && !st.popError && st.popUrl ? 'inline-flex' : 'none',
    popUrl: st.popUrl || '#',
    openPop: (e) => {
      stop(e);
      set({ pop: true });
    },
    closePop: (e) => {
      stop(e);
      // Si el envío falló, al volver a abrir se puede intentar otra vez
      set(st.popError ? { pop: false, popSent: false, popError: false, popErrorText: '' } : { pop: false });
    },
    // Botones y textos de plazas
    ctaHero: cta('Solicita tu plaza'),
    ctaJose: cta('Pregúntame si hay plaza'),
    ctaCard: cta('Pedir plaza'),
    ctaFinal: cta('Pedir plaza'),
    seats,
    seatsInv,
    leftLabel: full ? 'Cupo completo · lista de espera' : 'Quedan ' + left + ' de ' + cap,
    clockLine: full ? '' : 'Cierra en ' + clock,
    cdD: full ? '00' : pad(dd),
    cdH: full ? '00' : pad(hh),
    cdM: full ? '00' : pad(mm),
    cdS: full ? '00' : pad(ss),
    doorLabel: full ? 'Plazo cerrado' : 'La puerta se cierra en',
    badgeHot: full ? 'Cupo completo' : urg ? 'Últimas plazas' : 'Solo ' + cap + ' plazas',
    // Test
    qzAsk: asking,
    qzDone: !asking,
    qzCls: 'qz' + at,
    qzLabel: 'Pregunta ' + (Math.min(at, PREGUNTAS.length - 1) + 1) + ' de ' + PREGUNTAS.length,
    qzQ: cur.q,
    qzOpts,
    qzPips,
    qzBackVis: at > 0 ? 'visible' : 'hidden',
    qzBack: () => set({ qa, qAt: Math.max(0, at - 1) }),
    qzReset: () => set({ qa: [], qAt: 0 }),
    qzName,
    qzMirror: qzIntro + ' ' + qzWa + (a1 === 2 ? ', pero ' : ' y ') + qzSite + '.',
    qzStep: toWeb ? 'El rediseño gratis de tu web' : 'Mi ebook, gratis',
    qzWhy: toWeb
      ? 'Tu clínica encaja: tiene web propia y pasa de 500.000 € al año. En 7 días recibes tu nueva home y la página de un tratamiento.'
      : (noWeb ? 'El rediseño gratis parte de una web que ya existe. ' : 'El rediseño gratis es para clínicas de más de 500.000 €. ') + qzEbook,
    qzWeb: !asking && toWeb,
    qzBook: !asking && !toWeb,
    qzResult: asking ? '' : toWeb ? 'web' : 'ebook',
  };
}
