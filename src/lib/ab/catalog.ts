// Catálogo de las pruebas A/B: qué páginas se miden, qué secciones tienen y qué elementos se pueden probar.
// Si añades un botón o una sección nueva a una página, añádelo aquí para que el dashboard lo muestre con su nombre.

export type TextMode = 'plain' | 'heading' | 'seat' | 'states' | 'cta2' | 'textnode' | 'span';

export interface Target {
  key: string;
  label: string;
  /** Elemento que se mide (clics, veces visto) y al que se aplica el estilo */
  sel: string;
  /** Cómo se cambia el texto */
  mode: TextMode;
  /** Admite prueba de texto */
  text?: boolean;
  /** Admite prueba de estilo (solo botones sobre fondo claro) */
  style?: boolean;
  /** Admite un texto corto distinto para móvil */
  short?: boolean;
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

const seatHint = 'Usa {n} para el número de plazas libres. Si el cupo está completo, este texto también sustituye a «Entra en la lista de espera».';

export const pages: PageDef[] = [
  {
    path: '/',
    label: 'Home',
    sections: [
      { key: 'top', label: 'Hero', sel: '#top' },
      { key: 'anuncios', label: 'Anuncios (carrusel)', sel: '#anuncios', movable: true },
      { key: 'cifras', label: 'Cifras', sel: '#cifras', movable: true },
      { key: 'resultados', label: 'Resultados', sel: '#resultados', movable: true },
      { key: 'herramientas', label: 'Herramientas', sel: '#herramientas', movable: true },
      { key: 'jose', label: 'Hola, soy Jose', sel: '#jose', movable: true },
      { key: 'faq', label: 'Preguntas', sel: '#faq', movable: true },
      { key: 'contacto', label: '¿Listo para crecer? (final)', sel: '#contacto' },
    ],
    targets: [
      { key: 'h1', label: 'Titular del hero', sel: '#top h1', mode: 'heading', text: true, hint: 'Pon entre *asteriscos* la parte que va subrayada.' },
      { key: 'sub', label: 'Frase bajo el titular', sel: '#top .sub', mode: 'plain', text: true },
      { key: 'hero-btn', label: 'Botón del hero (plazas)', sel: '#top .pz', mode: 'seat', text: true, style: true, hint: seatHint },
      { key: 'header-cta', label: 'Botón de la cabecera', sel: '.hd-main-in .hd-cta', mode: 'cta2', text: true, style: true, short: true },
      { key: 'strip-link', label: 'Enlace de la franja superior', sel: '.hd-strip a', mode: 'plain', text: true },
      { key: 'resultados-btn', label: 'Botón de Resultados', sel: '#resultados .btn-wa', mode: 'textnode', text: true, style: true },
      { key: 'tools-plaza-btn', label: 'Botón de plazas en Herramientas', sel: '#herramientas .pz', mode: 'seat', text: true, style: true, hint: seatHint },
      { key: 'tools-ebook-btn', label: 'Botón «Descargar el ebook»', sel: '#herramientas [data-pop].btn', mode: 'textnode', text: true, style: true },
      { key: 'tools-rediseno-btn', label: 'Botón «Pedir mi rediseño gratis»', sel: '#herramientas a[href="/rediseno-web"].btn', mode: 'textnode', text: true, style: true },
      { key: 'jose-btn', label: 'Botón de «Hola, soy Jose»', sel: '#jose .pz', mode: 'seat', text: true, style: true, hint: seatHint },
      { key: 'final-title', label: 'Título del bloque final', sel: '#contacto h2', mode: 'plain', text: true },
      { key: 'final-btn', label: 'Botón final (abre WhatsApp)', sel: '#contacto .pz', mode: 'seat', text: true, hint: seatHint },
      { key: 'bar-btn', label: 'Botón de la barra fija inferior', sel: '#deadbar .btn', mode: 'states', text: true },
      { key: 'pop-btn', label: 'Botón del pop-up del ebook', sel: '#pop-form button', mode: 'plain', text: true, style: true },
      { key: 'pop-title', label: 'Título del pop-up del ebook', sel: '#pop-h', mode: 'plain', text: true },
    ],
  },
  {
    path: '/rediseno-web',
    label: 'Rediseño web gratis',
    sections: [
      { key: 'top', label: 'Hero', sel: '#top' },
      { key: 'como', label: 'Cómo funciona', sel: '#como', movable: true },
      { key: 'quien', label: 'Es para ti si…', sel: '#quien', movable: true },
      { key: 'faq', label: 'Preguntas', sel: '#faq', movable: true },
      { key: 'pedir', label: 'Mándanos tu web hoy (final)', sel: '#pedir' },
    ],
    targets: [
      { key: 'h1', label: 'Titular del hero', sel: '#top h1', mode: 'heading', text: true, hint: 'Pon entre *asteriscos* la parte que va subrayada.' },
      { key: 'sub', label: 'Frase bajo el titular', sel: '#top .sub', mode: 'plain', text: true },
      { key: 'hero-btn', label: 'Botón grande del hero', sel: '#top .hd-btn', mode: 'span', text: true, style: true },
      { key: 'header-cta', label: 'Botón de la cabecera', sel: '.hd-main-in .hd-cta', mode: 'cta2', text: true, style: true, short: true },
      { key: 'strip-link', label: 'Enlace de la franja superior', sel: '.hd-strip a', mode: 'plain', text: true },
      { key: 'stick-btn', label: 'Botón de la barra fija inferior', sel: '#stick .btn', mode: 'span', text: true, style: true },
      { key: 'final-title', label: 'Título del bloque final', sel: '#pedir h2', mode: 'plain', text: true },
      { key: 'final-wa-btn', label: 'Botón final de WhatsApp', sel: '#pedir a.btn-light', mode: 'span', text: true },
      { key: 'form-btn', label: 'Botón del formulario', sel: '#pform button', mode: 'plain', text: true },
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
  noche: 'Verde noche (más oscuro)',
  contorno: 'Blanco con borde verde',
  grande: 'Más grande',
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

/** Dónde está un botón del catálogo (sección o zona), para la tabla de botones */
export function whereIs(page: PageDef | undefined, key: string, stored?: Record<string, string>): string {
  if (key.startsWith('auto:')) return key.split(':')[1] || stored?.[`sec@${key}`] || '';
  const t = page?.targets.find((x) => x.key === key);
  if (!t || !page) return '';
  const s = page.sections.find((x) => t.sel.startsWith(x.sel + ' ') || t.sel === x.sel);
  if (s) return s.key;
  if (t.sel.includes('hd-')) return 'cabecera';
  if (t.sel.includes('#deadbar') || t.sel.includes('#stick')) return 'barra-fija';
  if (t.sel.includes('#pop')) return 'popup-ebook';
  return '';
}
