// Valores de la landing «Rediseño gratis con formulario» que cambian en el navegador: estado del formulario.
// Se usa igual al construir la página (valores iniciales) y en el navegador (src/scripts/formulario.js).

/**
 * @param {object} st  estado: sent (enviado bien), failed (el envío falló)
 */
export function formularioVals(st) {
  const sent = !!st.sent;
  return {
    formShow: sent ? 'none' : 'flex',
    doneShow: sent ? 'flex' : 'none',
    errShow: !sent && st.failed ? 'block' : 'none',
  };
}
