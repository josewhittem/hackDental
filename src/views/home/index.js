// Secciones de cada vista, en el orden en que se pintan. Para mover una sección basta con cambiar el orden de la lista.
import d01 from './escritorio/01-cabecera.html?raw';
import d02 from './escritorio/02-hero.html?raw';
import d03 from './escritorio/03-anuncios.html?raw';
import d04 from './escritorio/04-cifras.html?raw';
import d05 from './escritorio/05-resultados.html?raw';
import d06 from './escritorio/06-test.html?raw';
import d07 from './escritorio/07-recursos.html?raw';
import d08 from './escritorio/08-jose.html?raw';
import d09 from './escritorio/09-preguntas.html?raw';
import d10 from './escritorio/10-contacto.html?raw';
import d11 from './escritorio/11-pie.html?raw';
import d12 from './escritorio/12-barra.html?raw';
import d13 from './escritorio/13-popup.html?raw';
import m01 from './movil/01-cabecera.html?raw';
import m02 from './movil/02-menu.html?raw';
import m03 from './movil/03-hero.html?raw';
import m04 from './movil/04-anuncios.html?raw';
import m05 from './movil/05-cifras.html?raw';
import m06 from './movil/06-resultados.html?raw';
import m07 from './movil/07-test.html?raw';
import m08 from './movil/08-recursos.html?raw';
import m09 from './movil/09-jose.html?raw';
import m10 from './movil/10-preguntas.html?raw';
import m11 from './movil/11-contacto.html?raw';
import m12 from './movil/12-pie.html?raw';
import m13 from './movil/13-barra.html?raw';
import m14 from './movil/14-popup.html?raw';

export const escritorio = {
  estilo: 'position: relative; display: flex; flex-direction: column; width: 100%; min-height: 100vh; overflow-x: clip; background: radial-gradient(ellipse 34% 300px at 50% 0, rgba(255, 255, 255, .75) 0%, rgba(255, 255, 255, 0) 100%), radial-gradient(ellipse 62% 520px at 50% 0, rgba(144, 95, 241, .42) 0%, rgba(178, 147, 246, .2) 46%, rgba(239, 239, 238, 0) 100%), #efefee; color: #131628; font-family: Poppins, system-ui, sans-serif; font-size: 16px; line-height: 1.5',
  secciones: [d01, d02, d03, d04, d05, d06, d07, d08, d09, d10, d11, d12, d13],
};
export const movil = {
  estilo: 'width: 100%; max-width: 480px; min-height: 100vh; margin: 0 auto; display: flex; flex-direction: column; position: relative; overflow-x: clip; background: radial-gradient(ellipse 70% 220px at 50% 0, rgba(255, 255, 255, .7) 0%, rgba(255, 255, 255, 0) 100%), radial-gradient(ellipse 130% 420px at 50% 0, rgba(144, 95, 241, .38) 0%, rgba(178, 147, 246, .18) 46%, rgba(239, 239, 238, 0) 100%), #efefee; color: #131628; font-family: Poppins, system-ui, sans-serif; font-size: 15px; line-height: 1.5',
  secciones: [m01, m02, m03, m04, m05, m06, m07, m08, m09, m10, m11, m12, m13, m14],
};
