// Convierte las secciones de src/views (HTML con huecos) en el HTML que se sirve.
//
//   [[ nombre ]]            dato fijo: teléfono, enlace de WhatsApp o imagen (img/archivo.webp)
//   {{ valor }}             valor que cambia en el navegador (plazas, cuenta atrás, test...). Aquí se pinta el valor
//                           inicial y se deja una marca data-* para que src/scripts/vistas.js lo actualice.
//   <sc-if value="{{ v }}">   bloque que se muestra solo si v es verdadero
//   <sc-for list="{{ l }}" as="x">   bloque que se repite por cada elemento de la lista
//
// Los valores salen de src/scripts/home-logica.js y rediseno-logica.js, que se usan igual aquí y en el navegador.

const HOLE = /\{\{\s*([\w.]+)\s*\}\}/g;
const ONE_HOLE = /^\s*\{\{\s*([\w.]+)\s*\}\}\s*$/;
const TAG = /<([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|[^>"])*)>/g;
const ATTR = /\s([a-zA-Z][\w-]*)="([^"]*)"/g;
const PHRASING = new Set(['span', 'b', 'i', 'a', 'button', 'img', 'svg']);

const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function look(expr, vals, scope) {
  const path = expr.split('.');
  let v = scope && path[0] in scope ? scope[path[0]] : vals[path[0]];
  for (let i = 1; i < path.length; i++) v = v == null ? v : v[path[i]];
  return v;
}

/** Etiquetas con huecos en atributos y textos con huecos. */
function holes(html, vals, scope) {
  html = html.replace(TAG, (all, tag, attrs) => {
    if (!attrs.includes('{{')) return all;
    let extra = '';
    const out = attrs.replace(ATTR, (a, name, value) => {
      if (!value.includes('{{')) return a;
      const ev = /^on([A-Z]\w*)$/.exec(name);
      if (ev) {
        const m = ONE_HOLE.exec(value);
        if (!m) throw new Error('Evento con algo más que un hueco: ' + a);
        return ` data-on-${ev[1].toLowerCase()}="${m[1]}"`;
      }
      extra += ` data-b-${name.toLowerCase()}="${value.replace(HOLE, '{$1}')}"`;
      return ` ${name}="${value.replace(HOLE, (_, e) => esc(look(e, vals, scope)))}"`;
    });
    return `<${tag}${out}${extra}>`;
  });
  // Texto: si el hueco es todo el contenido del elemento, la marca va en el propio elemento
  html = html.replace(/<([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|[^>"])*)>\s*\{\{\s*([\w.]+)\s*\}\}\s*<\/\1>/g, (all, tag, attrs, e) =>
    `<${tag}${attrs} data-t="${e}">${esc(look(e, vals, scope))}</${tag}>`);
  html = html.replace(HOLE, (_, e) => `<span data-t="${e}">${esc(look(e, vals, scope))}</span>`);
  return html;
}

export function renderSection(html, vals, consts) {
  html = html.replace(/\[\[\s*([^\]\s]+)\s*\]\]/g, (_, k) => {
    if (!(k in consts)) throw new Error('Falta el dato fijo «' + k + '»');
    return esc(consts[k]);
  });
  html = html.replace(/<sc-for list="\{\{\s*([\w.]+)\s*\}\}" as="(\w+)"\s*>([\s\S]*?)<\/sc-for>/g, (_, list, as, inner) => {
    const items = look(list, vals) || [];
    const first = /^\s*<([a-zA-Z0-9-]+)/.exec(inner);
    const wrap = first && PHRASING.has(first[1].toLowerCase()) ? 'span' : 'div';
    const body = items.map((item) => holes(inner.trim(), vals, { [as]: item })).join('');
    return `<${wrap} data-for="${list}" data-as="${as}" style="display: contents">${body}</${wrap}>`;
  });
  html = html.replace(/<sc-if value="\{\{\s*([\w.]+)\s*\}\}"\s*>/g, (_, e) => `<div data-if="${e}" style="display: ${look(e, vals) ? 'contents' : 'none'}">`);
  html = html.replace(/<\/sc-if>/g, '</div>');
  if (/<\/?sc-/.test(html)) throw new Error('Queda una etiqueta sc- sin convertir');
  return holes(html, vals, null);
}

/** Todas las secciones de una vista, en orden. */
export function renderView(view, vals, consts) {
  return view.secciones.map((s) => renderSection(s, vals, consts)).join('\n');
}

/** Imágenes de src/assets/site como datos fijos «img/archivo». */
export function imageConsts() {
  const files = import.meta.glob('../../assets/site/*.{webp,svg}', { eager: true, import: 'default' });
  const out = {};
  for (const [path, mod] of Object.entries(files)) out['img/' + path.split('/').pop()] = typeof mod === 'string' ? mod : mod.src;
  return out;
}
