// Reglas del filtro de /rediseno-solicitud. Jose trabaja solo con clínicas dentales en España, independientes,
// que facturan más de 10.000 € al mes, y habla con quien decide. Para cambiar el criterio basta con tocar este archivo.

/** @param {{ pais?: string, tipo?: string, factura?: string, decide?: string }} r */
export function encaja(r) {
  const motivos = [];
  if (r.pais !== 'es') motivos.push('Solo trabajamos con clínicas en España.');
  if (r.tipo !== 'ind') motivos.push('Solo trabajamos con clínicas independientes.');
  if (r.factura === 'lt10') motivos.push('El rediseño es para clínicas que facturan más de 10.000 € al mes.');
  if (r.decide === 'otro') motivos.push('Necesitamos hablar con quien decide el marketing.');
  return { ok: motivos.length === 0, motivos };
}

const TXT = {
  pais: { es: 'España', fuera: 'Fuera de España' },
  tipo: { ind: 'Independiente', cadena: 'Franquicia o cadena' },
  factura: { lt10: 'Menos de 10.000 €/mes', '10a40': '10.000 a 40.000 €/mes', gt40: 'Más de 40.000 €/mes' },
  decide: { yo: 'Decide él o ella', socios: 'Decide con socios', otro: 'Decide otra persona' },
};

/** Texto corto con las respuestas, para el aviso y el panel de leads */
export const resumenFiltro = (r) => ['pais', 'tipo', 'factura', 'decide'].map((k) => (TXT[k] || {})[r[k]] || '?').join(' · ');
