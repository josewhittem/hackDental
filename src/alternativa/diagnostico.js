// Test «¿Por qué tu agenda tiene huecos?»: preguntas y resultado.
// Las respuestas se guardan con los mismos índices que el test de la home actual, para que el panel de leads las lea igual.

export const preguntas = [
  { q: '¿De dónde llegan hoy tus pacientes nuevos?', o: ['Del boca a boca', 'De anuncios, pero no sé cuál funciona', 'De una agencia que me manda informes'] },
  { q: 'Son las 11 de la noche y preguntan por un implante. ¿Cuándo contestáis?', o: ['Al día siguiente, si hay un hueco', 'Cuando yo lo veo', 'En minutos y con cita'] },
  { q: '¿Cómo está la web de tu clínica?', o: ['Lleva años igual', 'Es bonita, pero casi nadie pide cita', 'No tengo web propia'] },
  { q: '¿Cuánto factura tu clínica al mes?', o: ['Menos de 10.000\u00a0€', 'Entre 10.000 y 40.000\u00a0€', 'Más de 40.000\u00a0€'] },
];

/** @param {number[]} r  índice de la respuesta a cada pregunta */
export function diagnostico([a, b, c, d]) {
  const sinWeb = c === 2;
  const web = !sinWeb && d !== 0;
  return {
    titulo: ['Tu agenda depende de que alguien te recomiende.', 'Pagas anuncios sin saber cuál te llena la agenda.', 'Pagas informes, no pacientes.'][a],
    texto: `${['El WhatsApp de la noche se contesta al día siguiente', 'El WhatsApp lo contestas tú, cuando puedes', 'El WhatsApp se contesta en minutos'][b]}${b === 2 ? ', pero ' : ' y '}${['tu web lleva años igual', 'desde tu web casi nadie pide cita', 'no tienes web propia'][c]}.`,
    web,
    paso: web ? 'Empieza por tu web: te la rediseñamos gratis.' : 'Empieza por el ebook, también gratis.',
    motivo: web
      ? 'En 7 días recibes el diseño de tu nueva home y de la página del tratamiento que quieres llenar.'
      : `${sinWeb ? 'El rediseño gratis necesita una web de partida.' : 'El rediseño gratis es para clínicas que facturan más de 10.000\u00a0€ al mes.'} El ebook explica por qué la agenda se queda a medias y cómo se arregla.`,
    // En el panel la facturación va por tramos anuales (menos de 500.000 €, hasta 1 millón, más): 40.000 €/mes son 480.000 € al año
    qa: [a, b, c, d === 2 ? 1 : 0],
  };
}
