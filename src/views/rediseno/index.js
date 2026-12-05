// Secciones de cada vista, en el orden en que se pintan. Para mover una sección basta con cambiar el orden de la lista.
import d01 from './escritorio/01-cabecera.html?raw';
import d02 from './escritorio/02-hero.html?raw';
import d03 from './escritorio/03-ejemplos.html?raw';
import d04 from './escritorio/04-como.html?raw';
import d05 from './escritorio/05-quien.html?raw';
import d06 from './escritorio/06-preguntas.html?raw';
import d07 from './escritorio/07-pedir.html?raw';
import d08 from './escritorio/08-pie.html?raw';
import d09 from './escritorio/09-barra.html?raw';
import m01 from './movil/01-cabecera.html?raw';
import m02 from './movil/02-hero.html?raw';
import m03 from './movil/03-ejemplos.html?raw';
import m04 from './movil/04-como.html?raw';
import m05 from './movil/05-quien.html?raw';
import m06 from './movil/06-preguntas.html?raw';
import m07 from './movil/07-pedir.html?raw';
import m08 from './movil/08-pie.html?raw';
import m09 from './movil/09-barra.html?raw';

export const escritorio = {
  estilo: 'position: relative; display: flex; flex-direction: column; width: 100%; min-height: 100vh; overflow-x: clip; background: radial-gradient(ellipse 34% 300px at 50% 0, rgba(255, 255, 255, .75) 0%, rgba(255, 255, 255, 0) 100%), radial-gradient(ellipse 62% 520px at 50% 0, rgba(144, 95, 241, .42) 0%, rgba(178, 147, 246, .2) 46%, rgba(239, 239, 238, 0) 100%), #efefee; color: #131628; font-family: Poppins, system-ui, sans-serif; font-size: 16px; line-height: 1.5',
  secciones: [d01, d02, d03, d04, d05, d06, d07, d08, d09],
};
export const movil = {
  estilo: 'width: 100%; max-width: 480px; min-height: 100vh; margin: 0 auto; display: flex; flex-direction: column; position: relative; overflow-x: clip; background: radial-gradient(ellipse 70% 220px at 50% 0, rgba(255, 255, 255, .7) 0%, rgba(255, 255, 255, 0) 100%), radial-gradient(ellipse 130% 420px at 50% 0, rgba(144, 95, 241, .38) 0%, rgba(178, 147, 246, .18) 46%, rgba(239, 239, 238, 0) 100%), #efefee; color: #131628; font-family: Poppins, system-ui, sans-serif; font-size: 15px; line-height: 1.5',
  secciones: [m01, m02, m03, m04, m05, m06, m07, m08, m09],
};
