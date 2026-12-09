// /api/leads/estado (panel): cambia el estado de un lead, lo marca cualificado, guarda notas o lo borra.
// Reunión → evento Schedule a Meta · Cliente → Purchase con el valor · Cualificado → LeadCalificado.
import type { APIRoute } from 'astro';
import { isAuthed } from '../../../lib/ab/auth';
import { clean } from '../../../lib/backend/util';
import { getLead, patchLead, deleteLead, STATES, type State } from '../../../lib/backend/leads';
import { capiForLead } from '../../../lib/backend/process';

export const prerender = false;
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

export const POST: APIRoute = async ({ request, cookies }) => {
  if (!(await isAuthed(cookies))) return json({ ok: false, error: 'sesión' }, 401);
  let b: Record<string, unknown>;
  try { b = await request.json(); } catch { return json({ ok: false, error: 'json' }, 400); }
  const l = await getLead(clean(b.id, 40));
  if (!l) return json({ ok: false, error: 'no existe' }, 404);

  if (b.action === 'delete') { await deleteLead(l); return json({ ok: true, deleted: true }); }

  const p: Record<string, unknown> = {};
  let capi = '';
  if (typeof b.notes === 'string') p.notes = clean(b.notes, 2000);
  if (b.qualified && !l.qualified) {
    p.qualified = 1; l.qualified = 1;
    const r = await capiForLead(l, ['LeadCalificado'], request);
    capi = r.info;
  }
  const state = clean(b.state, 20) as State;
  if (state && state in STATES && state !== l.state) {
    p.state = state; p.stateTs = Date.now(); l.state = state; l.stateTs = p.stateTs as number;
    if (state === 'reunion') { const r = await capiForLead(l, ['Schedule'], request); capi = r.info; }
    if (state === 'cliente') {
      const value = Math.max(0, Number(b.value) || l.value || 0);
      p.value = value; l.value = value;
      const r = await capiForLead(l, ['Purchase'], request, { value, currency: 'EUR' }); capi = r.info;
    }
  } else if (b.value !== undefined && state === 'cliente') p.value = Math.max(0, Number(b.value) || 0);
  if (capi) p.capi = capi;
  await patchLead(l.id, p);
  return json({ ok: true, capi, state: l.state });
};
