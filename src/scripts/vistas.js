// Mantiene al día en el navegador los valores que src/lib/vistas/render.js dejó marcados en el HTML:
//   data-t="valor"            texto del elemento
//   data-b-style="... {valor} ..."   atributo con huecos (style, class, aria-pressed)
//   data-if="valor"           bloque visible solo si el valor es verdadero
//   data-for="lista"          bloque repetido: cada hijo es un elemento de la lista
//   data-on-click="accion"    acción al hacer clic (data-on-submit, al enviar un formulario)
//
// La página tiene dos vistas, escritorio y móvil. Solo una está en el documento a la vez (ver SiteLayout.astro);
// al cambiar de una a otra se avisa con el evento «hd:view» y aquí se vuelven a leer las marcas.

const HOLE = /\{([\w.]+)\}/g;

/**
 * @param {(state: object, set: (patch: object) => void) => object} valores  calcula los valores a partir del estado
 * @param {(state: object, patch: object) => void} [onChange]  se llama después de cada cambio de estado
 * @returns {{ set: (patch: object) => void, update: () => void, state: object }}
 */
export function crearVista(valores, onChange) {
  const state = {};
  let vals = {};
  let binds = [];

  const scopeOf = (el) => {
    const box = el.closest('[data-for]');
    if (!box) return null;
    let item = el;
    while (item.parentElement !== box) item = item.parentElement;
    return { list: box.dataset.for, as: box.dataset.as, index: Array.prototype.indexOf.call(box.children, item) };
  };

  const look = (expr, scope) => {
    const path = expr.split('.');
    let v = scope && path[0] === scope.as ? (vals[scope.list] || [])[scope.index] : vals[path[0]];
    for (let i = 1; i < path.length; i++) v = v == null ? v : v[path[i]];
    return v;
  };

  const collect = () => {
    binds = [];
    for (const el of document.querySelectorAll('[data-view] *')) {
      let scope;
      let scoped = false;
      const sc = () => {
        if (!scoped) {
          scope = scopeOf(el);
          scoped = true;
        }
        return scope;
      };
      for (const a of el.attributes) {
        if (a.name === 'data-t') binds.push({ el, kind: 'text', expr: a.value, scope: sc(), last: el.textContent });
        else if (a.name === 'data-if') binds.push({ el, kind: 'if', expr: a.value, scope: sc(), last: null });
        else if (a.name.startsWith('data-b-')) {
          const name = a.name.slice(7);
          binds.push({ el, kind: 'attr', name, tpl: a.value, scope: sc(), last: el.getAttribute(name) });
        }
      }
    }
  };

  const update = () => {
    vals = valores(state, set);
    for (const b of binds) {
      if (b.kind === 'attr') {
        const v = b.tpl.replace(HOLE, (_, e) => String(look(e, b.scope) ?? ''));
        if (v !== b.last) {
          b.el.setAttribute(b.name, v);
          b.last = v;
        }
      } else if (b.kind === 'text') {
        const v = String(look(b.expr, b.scope) ?? '');
        if (v !== b.last) {
          b.el.textContent = v;
          b.last = v;
        }
      } else {
        const v = look(b.expr, b.scope) ? 'contents' : 'none';
        if (v !== b.last) {
          b.el.style.display = v;
          b.last = v;
        }
      }
    }
  };

  function set(patch) {
    Object.assign(state, patch);
    update();
    if (onChange) onChange(state, patch);
  }

  const on = (type, attr) => {
    document.addEventListener(type, (e) => {
      const el = e.target instanceof Element ? e.target.closest('[' + attr + ']') : null;
      if (!el) return;
      const fn = look(el.getAttribute(attr), scopeOf(el));
      if (typeof fn === 'function') fn(e, el);
    });
  };
  on('click', 'data-on-click');
  on('submit', 'data-on-submit');

  document.addEventListener('hd:view', () => {
    collect();
    update();
  });
  collect();
  update();
  return { set, update, state };
}

/** Envío de un formulario con la validación del navegador. Devuelve los datos o null si falta algo. */
export function datosDe(form) {
  if (!form.checkValidity()) {
    form.reportValidity();
    return null;
  }
  const out = {};
  for (const el of form.elements) if (el.name) out[el.name] = el.value.trim();
  return out;
}
