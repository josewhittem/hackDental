// /api/ab/tests: crear, iniciar, pausar, terminar y borrar pruebas (solo con sesión del dashboard).
import type { APIRoute } from 'astro';
import { isAuthed } from '../../../lib/ab/auth';
import { getTest, saveTest, deleteTest, listTests, type Test, type Variant } from '../../../lib/ab/store';
import { pageByPath, stylePresets, goals, testTypes } from '../../../lib/ab/catalog';
import { redisReady } from '../../../lib/ab/redis';

export const prerender = false;

const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
const str = (v: unknown, n = 160) => (typeof v === 'string' ? v.trim().slice(0, n) : '');

function validate(b: Record<string, unknown>): Test | string {
  const page = pageByPath(str(b.page));
  if (!page) return 'Elige una página.';
  const type = str(b.type) as Test['type'];
  if (!testTypes[type]) return 'Elige qué quieres probar.';
  const name = str(b.name, 80);
  if (!name) return 'Ponle un nombre a la prueba.';
  let goal = str(b.goal) as Test['goal'];
  if (!goals[goal]) goal = 'any';
  if ((type === 'order' || type === 'hide') && goal === 'click') goal = 'any';
  const target = str(b.target, 40);
  const movable = page.sections.filter((s) => s.movable).map((s) => s.key);
  if (type === 'text' && !page.targets.some((t) => t.key === target && t.text)) return 'Elige el texto que quieres probar.';
  if (type === 'style' && !page.targets.some((t) => t.key === target && t.style)) return 'Elige el botón.';
  if (type === 'hide' && !movable.includes(target)) return 'Elige la sección que quieres quitar.';
  const raw = Array.isArray(b.variants) ? (b.variants as Record<string, unknown>[]).slice(0, 3) : [];
  const variants: Variant[] = [{ id: 'a', name: 'Original' }];
  const ids = ['b', 'c', 'd'];
  for (const [i, r] of raw.entries()) {
    const v: Variant = { id: ids[i], name: `Versión ${ids[i].toUpperCase()}` };
    if (type === 'text') {
      v.text = str(r.text, 160); v.short = str(r.short, 60) || undefined;
      if (!v.text) continue;
    } else if (type === 'style') {
      v.style = str(r.style, 20);
      if (!stylePresets[v.style]) continue;
    } else if (type === 'order') {
      const o = Array.isArray(r.order) ? (r.order as unknown[]).map((x) => str(x, 40)) : [];
      if (o.length !== movable.length || !movable.every((k) => o.includes(k))) return 'El orden de las secciones no es válido.';
      if (o.join() === movable.join()) continue;
      v.order = o;
    }
    v.id = ids[variants.length - 1];
    v.name = `Versión ${v.id.toUpperCase()}`;
    variants.push(v);
  }
  if (type === 'hide') variants.splice(1, variants.length, { id: 'b', name: 'Sin la sección' });
  if (variants.length < 2) return 'Añade al menos una versión distinta de la original.';
  return {
    id: Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3),
    name, page: page.path, type, target: type === 'order' ? undefined : target, goal, status: 'draft', variants, created: Date.now(),
  };
}

export const POST: APIRoute = async ({ request, cookies }) => {
  if (!(await isAuthed(cookies))) return json({ error: 'Tu sesión ha caducado. Vuelve a entrar.' }, 401);
  if (!(request.headers.get('content-type') || '').includes('application/json')) return json({ error: 'Petición no válida' }, 400);
  if (!redisReady()) return json({ error: 'Falta conectar Upstash Redis en Vercel.' }, 503);
  const b = (await request.json()) as Record<string, unknown>;
  const action = str(b.action);

  if (action === 'create') {
    const t = validate(b);
    if (typeof t === 'string') return json({ error: t }, 400);
    await saveTest(t);
    return json({ id: t.id });
  }

  const t = await getTest(str(b.id, 20));
  if (!t) return json({ error: 'No encuentro esa prueba.' }, 404);

  if (action === 'start') {
    const clash = (await listTests(true)).find((o) => o.id !== t.id && o.page === t.page && (o.status === 'running' || o.status === 'winner') &&
      ((t.target && o.target === t.target) || (t.type === 'order' && (o.type === 'order' || o.type === 'hide')) || (o.type === 'order' && t.type === 'hide')));
    if (clash) return json({ error: `Ya hay otra prueba activa sobre lo mismo: «${clash.name}». Termínala antes.` }, 409);
    t.status = 'running'; t.started = t.started || Date.now(); t.ended = undefined; t.winner = undefined;
  } else if (action === 'pause') {
    t.status = 'paused';
  } else if (action === 'finish') {
    const w = str(b.winner, 2);
    t.ended = Date.now();
    if (w && w !== 'a' && t.variants.some((v) => v.id === w)) { t.status = 'winner'; t.winner = w; } else { t.status = 'done'; t.winner = w === 'a' ? 'a' : undefined; }
  } else if (action === 'delete') {
    await deleteTest(t);
    return json({ ok: true });
  } else {
    return json({ error: 'Acción desconocida' }, 400);
  }
  await saveTest(t);
  return json({ ok: true });
};
