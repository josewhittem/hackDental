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
/** Botón de la alternativa: se mide, pero no entra en pruebas de texto ni de estilo */
const alt = (key: string, label: string, zone: string): Target => cta(key, label, zone, { text: false });
const seatHint = 'Usa {n} para el número de plazas libres. Este texto se ve en todos los estados del cupo, también cuando está completo.';
const hlHint = 'Pon entre *asteriscos* la parte en morado y usa | para un salto de línea.';

// Alternativa de las dos landings (src/alternativa): se mide igual que las actuales; las pruebas de texto y estilo se hacen sobre las actuales
const alternativa: PageDef[] = [
  {
    path: '/alternativa',
    label: 'Home (alternativa)',
    sections: [
      { key: 'top', label: 'Hero con la agenda', sel: '#top' },
      { key: 'como', label: 'Del anuncio al sillón', sel: '#como' },
      { key: 'anuncios', label: 'Anuncios', sel: '#anuncios' },
      { key: 'test', label: 'Test: ¿por qué tu agenda tiene huecos?', sel: '#test' },
      { key: 'jose', label: 'Soy Jose', sel: '#jose' },
      { key: 'recursos', label: 'Empieza gratis', sel: '#recursos' },
      { key: 'faq', label: 'Preguntas', sel: '#faq' },
      { key: 'contacto', label: 'Cierre', sel: '#contacto' },
    ],
    targets: [
      alt('cabecera-plaza', 'Botón de la cabecera', 'cabecera'),
      alt('hero-plaza', 'Botón del hero (abre WhatsApp)', 'top'),
      alt('test-rediseno', 'Test: rediseño gratis', 'test'),
      alt('test-ebook', 'Test: ebook', 'test'),
      alt('recursos-rediseno', 'Empieza gratis: rediseño', 'recursos'),
      alt('recursos-ebook', 'Empieza gratis: ebook', 'recursos'),
      alt('contacto-whatsapp', 'Botón del cierre (abre WhatsApp)', 'contacto'),
      alt('barra-plaza', 'Barra del móvil (abre WhatsApp)', 'barra-fija'),
      alt('popup-enviar', 'Botón del pop-up del ebook', 'popup-ebook'),
      alt('pie-ebook', 'Pie: «Ebook»', 'pie'),
    ],
  },
  {
    path: '/alternativa/rediseno-solicitud',
    label: 'Rediseño web gratis (alternativa)',
    sections: [
      { key: 'top', label: 'Hero con el formulario', sel: '#top' },
      { key: 'ejemplos', label: 'Así se ve una web que da citas', sel: '#ejemplos' },
      { key: 'recibes', label: 'Presupuesto', sel: '#recibes' },
      { key: 'faq', label: 'Antes de pedirlo', sel: '#faq' },
      { key: 'cierre', label: 'Cierre', sel: '#cierre' },
    ],
    targets: [
      alt('cabecera-formulario', 'Botón de la cabecera', 'cabecera'),
      alt('solicitud-enviar', 'Botón de enviar del formulario', 'top'),
      alt('filtro-ebook', 'No encaja: ebook', 'top'),
      alt('filtro-enlace', 'Decide otra persona: copiar el enlace', 'top'),
      alt('presupuesto-formulario', 'Botón del presupuesto', 'recibes'),
      alt('cierre-formulario', 'Botón del cierre', 'cierre'),
      alt('barra-formulario', 'Barra del móvil', 'barra-fija'),
      alt('popup-enviar', 'Botón del pop-up del ebook', 'popup-ebook'),
      alt('pie-ebook', 'Pie: «Ebook»', 'pie'),
    ],
  },
];
/** Las mismas dos páginas en otra versión: con curvas (/alternativa/curva) o viva (/alternativa/viva) */
const version = (ruta: string, nombre: string): PageDef[] => alternativa.map((p) => ({
  ...p, path: p.path.replace('/alternativa', `/alternativa/${ruta}`), label: p.label.replace('(alternativa)', `(alternativa ${nombre})`),
}));
/** Las páginas del camino del usuario (src/alternativa/camino) */
const camino: PageDef[] = [
  {
    path: '/alternativa/camino',
    label: 'Home (camino del usuario)',
    sections: [
      { key: 'top', label: 'Hero con el sillón', sel: '#top' },
      { key: 'como', label: 'Del anuncio al sillón', sel: '#como' },
      { key: 'empezar', label: 'Leer, ver, hablar', sel: '#empezar' },
      { key: 'anuncios', label: 'Anuncios', sel: '#anuncios' },
      { key: 'jose', label: 'Soy Jose', sel: '#jose' },
      { key: 'escribir', label: '¿Y si te escribo, qué pasa?', sel: '#escribir' },
      { key: 'test', label: 'Test: ¿por dónde empieza tu clínica?', sel: '#test' },
      { key: 'faq', label: 'Preguntas', sel: '#faq' },
      { key: 'contacto', label: 'Cierre', sel: '#contacto' },
    ],
    targets: [
      alt('cabecera-whatsapp', 'Botón de la cabecera (abre WhatsApp)', 'cabecera'),
      alt('hero-rediseno', 'Hero: rediseño gratis', 'top'),
      alt('hero-ebook', 'Hero: ebook, a quien no encaja', 'top'),
      alt('hero-ebook-directo', 'Hero: ebook sin formulario, a quien espera su diseño', 'top'),
      alt('hero-whatsapp', 'Hero: WhatsApp, a quien ya vio su diseño', 'top'),
      alt('hero-ebook-2', 'Hero, segundo enlace: ebook', 'top'),
      alt('hero-whatsapp-2', 'Hero, segundo enlace: WhatsApp', 'top'),
      alt('empezar-ebook', 'Leer: pedir el ebook', 'empezar'),
      alt('empezar-ebook-directo', 'Leer: abrir el ebook', 'empezar'),
      alt('empezar-rediseno', 'Ver: rediseño gratis', 'empezar'),
      alt('empezar-whatsapp', 'Hablar: WhatsApp', 'empezar'),
      alt('encaja-ebook', 'Encajamos si…: ebook', 'escribir'),
      alt('test-rediseno', 'Test: rediseño gratis', 'test'),
      alt('test-ebook', 'Test: pedir el ebook', 'test'),
      alt('test-ebook-directo', 'Test: abrir el ebook', 'test'),
      alt('test-whatsapp', 'Test: WhatsApp', 'test'),
      alt('contacto-whatsapp', 'Botón del cierre (abre WhatsApp)', 'contacto'),
      alt('barra-whatsapp', 'Barra del móvil (abre WhatsApp)', 'barra-fija'),
      alt('popup-enviar', 'Botón del pop-up del ebook', 'popup-ebook'),
    ],
  },
  {
    path: '/alternativa/camino/ebook',
    label: 'Ebook (landing)',
    sections: [
      { key: 'top', label: 'Hero con el formulario', sel: '#top' },
      { key: 'dentro', label: 'Ábrelo por donde más te duela', sel: '#dentro' },
      { key: 'faq', label: 'Quién lo escribe y dudas', sel: '#faq' },
      { key: 'cierre', label: 'Cierre', sel: '#cierre' },
    ],
    targets: [
      alt('ebook-enviar', 'Botón de enviar del formulario', 'top'),
      alt('cierre-formulario', 'Botón del cierre', 'cierre'),
      alt('barra-formulario', 'Barra del móvil', 'barra-fija'),
    ],
  },
  {
    path: '/alternativa/camino/ebook/gracias',
    label: 'Ebook: gracias',
    sections: [
      { key: 'top', label: 'Descarga', sel: '#top' },
      { key: 'puente', label: 'Ahora míralo aplicado a tu clínica', sel: '#puente' },
    ],
    targets: [
      alt('gracias-descargar', 'Descargar el ebook', 'top'),
      alt('gracias-rediseno', 'Rediseño gratis', 'puente'),
      alt('gracias-home', 'Ver qué hace HackDental', 'puente'),
      alt('gracias-whatsapp', 'Escribir a Jose', 'puente'),
    ],
  },
];
const alternativas = [...alternativa, ...version('curva', 'con curvas'), ...version('viva', 'viva'), ...camino];

export const pages: PageDef[] = [
  {
    path: '/',
    label: 'Home',
    sections: [
      { key: 'top', label: 'Hero', sel: '#top' },
      { key: 'anuncios', label: 'Anuncios', sel: '#anuncios', movable: true },
      { key: 'cifras', label: 'Qué hacemos por tu clínica', sel: '#cifras', movable: true },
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
    path: '/rediseno-solicitud',
    label: 'Rediseño web gratis',
    sections: [
      { key: 'top', label: 'Hero', sel: '#top' },
      { key: 'recibes', label: 'Qué recibes en 7 días', sel: '#recibes', movable: true },
      { key: 'encaja', label: 'Es para tu clínica si…', sel: '#encaja', movable: true },
      { key: 'pedir', label: 'Formulario con filtro', sel: '#pedir' },
      { key: 'faq', label: 'Antes de pedirlo', sel: '#faq', movable: true },
    ],
    targets: [
      { key: 'h1', label: 'Titular del hero', sel: '#top h1', mode: 'heading', zone: 'top', text: true, hint: hlHint },
      cta('hero-formulario', 'Botón del hero', 'top', { style: true }),
      cta('filtro-continuar', 'Botón «Continuar» del filtro', 'pedir'),
      cta('solicitud-enviar', 'Botón de enviar del formulario', 'pedir'),
      cta('faq-formulario', 'Botón de «Antes de pedirlo»', 'faq', { style: true }),
    ],
  },
  ...alternativas,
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
