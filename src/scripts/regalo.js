// Qué regalo tiene ya quien visita la web (ebook, rediseño o los dos). Con eso la home le ofrece el paso que le falta y no le
// vuelve a pedir un dato que ya dio. Se guarda solo en su navegador (hd_regalo). Los enlaces del correo y del PDF llevan ?r=ebook
// para que también lo reconozca otro navegador.

const CLAVE = 'hd_regalo';

/** @returns {{ ebook?: number, web?: number, no?: number, ebookUrl?: string, sitio?: string, correo?: number }} */
export function leer() {
  let g = {};
  try { g = JSON.parse(localStorage.getItem(CLAVE) || '{}') || {}; } catch { /* sin almacenamiento */ }
  if (!g.ebook && new URLSearchParams(location.search).get('r') === 'ebook') g = guardar({ ...g, ebook: Date.now() });
  return g;
}

export function guardar(nuevo) {
  let g = {};
  try { g = JSON.parse(localStorage.getItem(CLAVE) || '{}') || {}; } catch { /* nada */ }
  const todo = { ...g, ...nuevo };
  try { localStorage.setItem(CLAVE, JSON.stringify(todo)); } catch { /* nada */ }
  return todo;
}

/** nada · ebook · web · dos · no (no cumple las condiciones del rediseño) · leido (no las cumple y ya tiene el ebook) */
export function situacion(g = leer()) {
  if (g.web) return g.ebook ? 'dos' : 'web';
  if (g.no) return g.ebook ? 'leido' : 'no';
  return g.ebook ? 'ebook' : 'nada';
}
