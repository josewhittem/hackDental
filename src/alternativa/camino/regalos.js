// Qué regalo tiene ya quien visita la web. Así la home le ofrece el que le falta sin preguntarle nada.
// Vive solo en su navegador (hd_regalos). Los enlaces de correos y de WhatsApp pueden decirlo también: ?tengo=ebook | web | diseno
const CLAVE = 'hd_regalos';
const REGALOS = ['ebook', 'web', 'diseno', 'fuera']; // pidió el ebook · pidió su web · ya vio su diseño · el filtro dijo que no encaja

const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE) || '{}') || {}; } catch { return {}; } };

/** Apunta uno o varios regalos y deja calculado qué tiene y qué le toca (lo lee el script en línea de la home antes de pintar) */
export function apuntar(...nuevos) {
  const r = leer();
  const t = new Set([...(r.tiene || '').split(' '), ...nuevos].filter((k) => REGALOS.includes(k)));
  if (t.has('web') || t.has('diseno')) t.delete('fuera'); // si al final encajó, manda eso
  // leido: no encaja, pero ya se llevó el ebook. No hay siguiente escalón que ofrecerle
  const quien = t.has('fuera') && t.has('ebook') ? 'leido' : ['diseno', 'web', 'fuera', 'ebook'].find((k) => t.has(k)) || 'nada';
  const toca = { nada: 'ver', ebook: 'ver', fuera: 'leer', leido: '', diseno: 'hablar', web: t.has('ebook') ? 'hablar' : 'leer' }[quien];
  const estado = { tiene: [...t].join(' '), quien, toca };
  try { if (t.size) localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch { /* sin almacenamiento: vale para esta visita */ }
  return estado;
}

/** Lo que tiene ahora, contando lo que diga la dirección */
export const estado = () => apuntar(...(new URLSearchParams(location.search).get('tengo') || '').split(','));
