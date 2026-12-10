// Catálogo de las pruebas A/B: qué páginas se miden, qué secciones tienen y qué elementos se pueden probar.
// Si añades un botón o una sección nueva a una página, añádelo aquí para que el dashboard lo muestre con su nombre.

export type TextMode = 'plain' | 'heading' | 'cta';

export interface Target {
  key: string;
  label: string;
  /** Elemento que se mide y al que se aplica el cambio. Los botones se buscan por su data-cta. */
  sel: string;
  mode: TextMode;
  /** Sección o zona donde está (para la tabla de botones) */
  zone: string;
  /** Admite prueba de texto */
  text?: boolean;
  /** Admite prueba de estilo (solo botones morados sobre fondo claro) */
  style?: boolean;
  /** Texto de plazas: admite {n} y sustituye también los textos de «quedan pocas» y «completo» */
  seat?: boolean;
  hint?: string;
}

export interface Section {
  key: string;
  label: string;
  sel: string;
  /** Se puede mover u ocultar en una prueba de orden */
  movable?: boolean;
}

export interface PageDef {
  path: string;
  label: string;
  sections: Section[];
  targets: Target[];
}

const cta = (key: string, label: string, zone: string, o: Partial<Target> = {}): Target =>
  ({ key, label, zone, sel: `[data-cta="${key}"]`, mode: 'cta', text: true, ...o });
const seatHint = 'Usa {n} para el número de plazas libres. Este texto se ve en todos los estados del cupo, también cuando está completo.';
const hlHint = 'Pon entre *asteriscos* la parte en morado y usa | para un salto de línea.';

export const pages: PageDef[] = [
  {
    path: '/',
    label: 'Home',
    sections: [
      { key: 'top', label: 'Hero', sel: '#top' },
      { key: 'anuncios', label: 'Anuncios', sel: '#anuncios', movable: true },
      { key: 'cifras', label: 'Cifras', sel: '#cifras', movable: true },
      { key: 'resultados', label: 'Resultados', sel: '#resultados', movable: true },
      { key: 'test', label: 'Test de perfil', sel: '#test', movable: true },
      { key: 'recursos', label: 'Recursos gratis', sel: '#recursos', movable: true },
      { key: 'jose', label: 'Hola, soy Jose', sel: '#jose', movable: true },
      { key: 'faq', label: 'Preguntas', sel: '#faq', movable: true },
      { key: 'contacto', label: '¿Listo para crecer? (final)', sel: '#contacto' },
    ],
    targets: [
      { key: 'h1', label: 'Titular del hero', sel: '#top h1', mode: 'heading', zone: 'top', text: true, hint: hlHint },
      { key: 'sub', label: 'Frase bajo el titular', sel: '#top h1 + p', mode: 'plain', zone: 'top', text: true },
      cta('cabecera-plaza', 'Botón de la cabecera', 'cabecera', { style: true }),
      cta('hero-plaza', 'Botón del hero (plazas)', 'top', { style: true, seat: true, hint: seatHint }),
      cta('resultados-plaza', 'Botón de Resultados', 'resultados', { style: true }),
      cta('test-rediseno', 'Test: «Pedir mi rediseño gratis»', 'test', { style: true }),
      cta('test-ebook', 'Test: «Descargar el ebook»', 'test', { style: true }),
      cta('recursos-ebook', 'Recursos: «Descargar el ebook»', 'recursos', { style: true }),
      cta('recursos-rediseno', 'Recursos: «Pedir mi rediseño gratis»', 'recursos', { style: true }),
      cta('recursos-plaza', 'Recursos: botón de plazas', 'recursos', { style: true, seat: true, hint: seatHint }),
      cta('jose-plaza', 'Botón de «Hola, soy Jose»', 'jose', { style: true, seat: true, hint: seatHint }),
      cta('contacto-whatsapp', 'Botón final (abre WhatsApp)', 'contacto', { seat: true, hint: seatHint }),
      cta('barra-plaza', 'Botón de la barra fija inferior', 'barra-fija', { seat: true, hint: seatHint }),
      cta('popup-enviar', 'Botón del pop-up del ebook', 'popup-ebook', { style: true }),
      cta('pie-ebook', 'Pie: «Ebook»', 'pie', { text: false }),
      cta('pie-rediseno', 'Pie: «Rediseño web gratis»', 'pie', { text: false }),
      { key: 'final-title', label: 'Título del bloque final', sel: '#contacto h2', mode: 'plain', zone: 'contacto', text: true },
      { key: 'pop-title', label: 'Título del pop-up del ebook', sel: '#pop-h', mode: 'plain', zone: 'popup-ebook', text: true },
    ],
  },
  {
    path: '/rediseno-web',
    label: 'Rediseño web gratis',
    sections: [
      { key: 'top', label: 'Hero', sel: '#top' },
      { key: 'ejemplos', label: 'Ejemplos de páginas', sel: '#ejemplos', movable: true },
      { key: 'como', label: 'Cómo funciona', sel: '#como', movable: true },
      { key: 'quien', label: 'Es para ti si…', sel: '#quien', movable: true },
      { key: 'faq', label: 'Preguntas', sel: '#faq', movable: true },
      { key: 'pedir', label: 'Mándanos tu web hoy (final)', sel: '#pedir' },
    ],
    targets: [
      { key: 'h1', label: 'Titular del hero', sel: '#top h1', mode: 'heading', zone: 'top', text: true, hint: hlHint },
      { key: 'sub', label: 'Frase bajo el titular', sel: '#top h1 + p', mode: 'plain', zone: 'top', text: true },
      cta('cabecera-pedir', 'Botón de la cabecera', 'cabecera', { style: true }),
      cta('hero-pedir', 'Botón grande del hero', 'top', { style: true }),
      cta('quien-pedir', 'Botón de «Es para ti si…»', 'quien', { style: true }),
      cta('pedir-whatsapp', 'Botón final de WhatsApp', 'pedir'),
      cta('pedir-enviar', 'Botón del formulario', 'pedir'),
      cta('barra-pedir', 'Botón de la barra fija inferior', 'barra-fija'),
      { key: 'final-title', label: 'Título del bloque final', sel: '#pedir h2', mode: 'plain', zone: 'pedir', text: true },
    ],
  },
  {
    path: '/rediseno-formulario',
    label: 'Rediseño con formulario',
    sections: [
      { key: 'top', label: 'Hero con formulario', sel: '#top' },
      { key: 'datos', label: 'Cifras y ejemplos', sel: '#datos', movable: true },
      { key: 'jose', label: 'Hola, soy Jose', sel: '#jose', movable: true },
    ],
    targets: [
      { key: 'h1', label: 'Titular del hero', sel: '#top h1', mode: 'heading', zone: 'top', text: true, hint: hlHint },
      cta('cabecera-formulario', 'Botón de la cabecera', 'cabecera', { style: true }),
      cta('hero-enviar', 'Botón de enviar del formulario', 'top', { style: true }),
      cta('jose-formulario', 'Botón de «Hola, soy Jose»', 'jose', { style: true }),
    ],
  },
  {
    path: '/rediseno-solicitud',
    label: 'Rediseño con solicitud (filtro)',
    sections: [
      { key: 'top', label: 'Hero', sel: '#top' },
      { key: 'encaja', label: 'Es para tu clínica si…', sel: '#encaja', movable: true },
      { key: 'recibes', label: 'Qué recibes en 7 días', sel: '#recibes', movable: true },
      { key: 'pedir', label: 'Formulario con filtro', sel: '#pedir' },
      { key: 'faq', label: 'Antes de pedirlo', sel: '#faq', movable: true },
    ],
    targets: [
      { key: 'h1', label: 'Titular del hero', sel: '#top h1', mode: 'heading', zone: 'top', text: true, hint: hlHint },
      cta('cabecera-formulario', 'Botón de la cabecera', 'cabecera', { style: true }),
      cta('hero-formulario', 'Botón del hero', 'top', { style: true }),
      cta('filtro-continuar', 'Botón «Continuar» del filtro', 'pedir'),
      cta('solicitud-enviar', 'Botón de enviar del formulario', 'pedir'),
      cta('faq-formulario', 'Botón de «Antes de pedirlo»', 'faq', { style: true }),
    ],
  },
];

/** Zonas fuera de las secciones, para saber dónde se hizo clic */
export const zones: Record<string, string> = {
  cabecera: 'Cabecera',
  'barra-fija': 'Barra fija inferior',
  'popup-ebook': 'Pop-up del ebook',
  pie: 'Pie de página',
};

export const stylePresets: Record<string, string> = {
  noche: 'Oscuro (tinta)',
  contorno: 'Blanco con borde morado',
  grande: 'Más alto',
};

export const goals: Record<string, string> = {
  any: 'Cualquier conversión (WhatsApp o formulario)',
  wa: 'Clic en WhatsApp',
  form: 'Formulario enviado',
  click: 'Clic en el elemento probado',
};

export const testTypes: Record<string, string> = {
  text: 'Texto de un botón o titular',
  style: 'Estilo de un botón',
  order: 'Orden de las secciones',
  hide: 'Quitar una sección',
};

export const pageByPath = (p: string) => pages.find((x) => x.path === p);

export function labelFor(page: PageDef | undefined, key: string, stored?: Record<string, string>): string {
  if (!page) return key;
  const t = page.targets.find((x) => x.key === key);
  if (t) return t.label;
  const s = page.sections.find((x) => x.key === key);
  if (s) return s.label;
  if (zones[key]) return zones[key];
  if (stored?.[key]) return `«${stored[key]}»`;
  if (key.startsWith('auto:')) { const t = key.split(':')[2] || ''; return `«${t.charAt(0).toUpperCase()}${t.slice(1).replace(/-/g, ' ')}»`; }
  return key;
}

export function sectionLabel(page: PageDef | undefined, key: string): string {
  if (!key) return '—';
  const s = page?.sections.find((x) => x.key === key);
  return s ? s.label : zones[key] || key;
}

/** Dónde está un botón (sección o zona), para la tabla de botones */
export function whereIs(page: PageDef | undefined, key: string, stored?: Record<string, string>): string {
  const t = page?.targets.find((x) => x.key === key);
  if (t) return t.zone;
  if (key.startsWith('auto:')) return key.split(':')[1] || '';
  return stored?.[`sec@${key}`] || '';
}
