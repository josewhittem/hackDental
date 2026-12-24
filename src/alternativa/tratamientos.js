// Los tres tratamientos de la alternativa. De aquí salen el titular del hero, la agenda, el recorrido del paciente
// y el mensaje de WhatsApp, tanto al construir la página como al elegir otro tratamiento en el navegador.

export const tratamientos = {
  implantes: {
    chip: 'Implantes', palabra: 'implantes', cita: 'Implante', v: '1ª visita', t: 'Cirugía', r: 'Corona',
    titular: '¿Te falta una muela?', titular2: 'Vuelve a masticar por los dos lados.', zona: 'Chamberí',
    pregunta: 'Hola, he visto el anuncio de implantes. ¿Cuánto cuesta uno?',
    respuesta: '¡Hola! Depende de tu caso. En la primera visita lo miramos y te damos el precio.',
  },
  ortodoncia: {
    chip: 'Ortodoncia', palabra: 'ortodoncia', cita: 'Ortodoncia', v: '1ª visita', t: 'Colocación', r: 'Alineadores',
    titular: '¿Sonríes con la boca cerrada?', titular2: 'Ortodoncia que no se ve.', zona: 'Triana',
    pregunta: 'Hola, ¿la ortodoncia invisible sirve para mi caso?',
    respuesta: '¡Hola! Depende de tus dientes. En la primera visita te hacemos un escaneo y te lo decimos.',
  },
  carillas: {
    chip: 'Carillas', palabra: 'carillas', cita: 'Carillas', v: '1ª visita', t: 'Colocación', r: 'Prueba',
    titular: '¿Sales serio en todas las fotos?', titular2: 'Carillas que no parecen carillas.', zona: 'Málaga',
    pregunta: 'Hola, ¿las carillas se notan mucho?',
    respuesta: '¡Hola! Si están bien hechas, no. En la primera visita vemos tu sonrisa y te enseñamos opciones.',
  },
};

export const dias = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'];
export const horas = ['10:00', '11:00', '12:00', '13:00', '16:00', '17:00', '18:00', '19:00'];

/** Citas del tratamiento elegido: día (0-4), hora (0-7), cuántas horas dura y tipo (v primera visita, t tratamiento, r revisión) */
export const citas = [
  { d: 0, h: 0, n: 1, k: 'v' }, { d: 0, h: 2, n: 2, k: 't' }, { d: 0, h: 5, n: 1, k: 'v' }, { d: 0, h: 6, n: 1, k: 'r' },
  { d: 1, h: 1, n: 1, k: 'v' }, { d: 1, h: 3, n: 1, k: 'v' }, { d: 1, h: 4, n: 2, k: 't' }, { d: 1, h: 7, n: 1, k: 'v' },
  { d: 2, h: 0, n: 1, k: 'v' }, { d: 2, h: 1, n: 2, k: 't' }, { d: 2, h: 5, n: 1, k: 'v' }, { d: 2, h: 6, n: 1, k: 'v' },
  { d: 3, h: 1, n: 1, k: 'v' }, { d: 3, h: 2, n: 2, k: 't' }, { d: 3, h: 5, n: 1, k: 'r' },
  { d: 4, h: 0, n: 1, k: 'v' }, { d: 4, h: 2, n: 1, k: 'v' }, { d: 4, h: 3, n: 1, k: 'r' }, { d: 4, h: 5, n: 2, k: 't' },
];

/** Lo que la agenda ya tenía */
export const otras = [
  { d: 0, h: 1, t: 'Limpieza' }, { d: 0, h: 4, t: 'Revisión' }, { d: 0, h: 7, t: 'Limpieza' },
  { d: 1, h: 0, t: 'Limpieza' }, { d: 1, h: 2, t: 'Revisión' }, { d: 1, h: 6, t: 'Empaste' },
  { d: 2, h: 3, t: 'Limpieza' }, { d: 2, h: 4, t: 'Empaste' }, { d: 2, h: 7, t: 'Revisión' },
  { d: 3, h: 0, t: 'Revisión' }, { d: 3, h: 4, t: 'Limpieza' }, { d: 4, h: 1, t: 'Limpieza' }, { d: 4, h: 4, t: 'Empaste' },
];

/** La agenda de papel de la versión viva. Seis tramos; `t` es lo que ya estaba escrito y `k`, lo que escribe la mano */
export const tramos = ['10:00', '11:00', '12:00', '13:00', '16:00', '17:00'];
export const semana = [
  { d: 0, h: 0, k: 'v' }, { d: 0, h: 1, t: 'Limpieza' }, { d: 0, h: 2, n: 2, k: 't' }, { d: 0, h: 4, t: 'Revisión' }, { d: 0, h: 5, k: 'v' },
  { d: 1, h: 0, t: 'Empaste' }, { d: 1, h: 1, n: 2, k: 't' }, { d: 1, h: 3, k: 'v' }, { d: 1, h: 4, k: 'v' }, { d: 1, h: 5, t: 'Limpieza' },
  { d: 2, h: 0, n: 2, k: 't' }, { d: 2, h: 2, t: 'Revisión' }, { d: 2, h: 3, k: 'v' }, { d: 2, h: 4, k: 'r' }, { d: 2, h: 5, k: 'v' },
  { d: 3, h: 0, t: 'Limpieza' }, { d: 3, h: 1, k: 'v' }, { d: 3, h: 2, n: 2, k: 't' }, { d: 3, h: 4, t: 'Empaste' }, { d: 3, h: 5, k: 'r' },
  { d: 4, h: 0, k: 'v' }, { d: 4, h: 1, t: 'Revisión' }, { d: 4, h: 2, k: 'v' }, { d: 4, h: 3, k: 'r' }, { d: 4, h: 4, n: 2, k: 't' },
];

/** Mensaje que se abre ya escrito en WhatsApp */
export const mensaje = (tto) => `Hola Jose, quiero llenar mi agenda de ${tratamientos[tto].palabra}. Mi clínica está en `;
