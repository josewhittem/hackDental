// /api/leads/nuevo (panel): añadir a mano un lead que llegó por WhatsApp. Con el código del mensaje («ref ABCD»)
// recupera de dónde venía (anuncio, test de perfil) y lo puntúa como lead de WhatsApp.
import type { APIRoute } from 'astro';
import { isAuthed } from '../../../lib/ab/auth';
import { clean, normEmail, normPhone, normWebsite, newId } from '../../../lib/backend/util';
import { emptyLead, findLead, saveLead, vidByCode, getVisitor, touchVisitor, type Lead } from '../../../lib/backend/leads';
import { rescore, afterLead } from '../../../lib/backend/process';

export const prerender = false;
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

export const POST: APIRoute = async ({ request, cookies }) => {
  if (!(await isAuthed(cookies))) return json({ ok: false, error: 'sesión' }, 401);
  let b: Record<string, unknown>;
  try { b = await request.json(); } catch { return json({ ok: false, error: 'json' }, 400); }
  const phone = normPhone(b.phone), email = normEmail(b.email), website = normWebsite(b.website), name = clean(b.name, 80);
  if (!phone && !email) return json({ ok: false, error: 'Hace falta el WhatsApp o el correo.' }, 400);
  const code = clean(b.ref, 8).toUpperCase();
  const vid = code ? await vidByCode(code) : '';
  const vis = vid ? await getVisitor(vid) : {};
  let l = (await findLead(email, phone)) as Lead | null;
  const isNew = !l;
  if (!l) { l = emptyLead(); l.id = newId(); l.ts = Date.now(); l.from = 'whatsapp'; l.eid = `${l.id}:lead`; }
  else { l.resubmits += 1; l.from = 'whatsapp'; }
  Object.assign(l, {
    name: name || l.name, email: email || l.email, phone: phone || l.phone, website: website || l.website, ref: code || l.ref, vid: vid || l.vid,
    page: clean(b.page, 80) || l.page || '/', consent: l.consent || (vid ? '' : ''), notes: clean(b.notes, 2000) || l.notes,
    landing: clean(vis.landing, 200) || l.landing, fbclid: clean(vis.fbclid, 200) || l.fbclid, gclid: clean(vis.gclid, 200) || l.gclid,
    country: clean(vis.country, 4) || l.country, qa: clean(vis.qa, 40) || l.qa,
    waClicks: Math.max(l.waClicks, Number(vis.waClicks) || 0, 1), visits: Math.max(l.visits, Number(vis.visits) || 0),
  });
  for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) (l as unknown as Record<string, string>)[k] = clean((vis as Record<string, string>)[k], 120) || l[k as keyof Lead] as string;
  await rescore(l);
  await saveLead(l);
  if (vid) await touchVisitor(vid, { leadId: l.id });
  const steps = await afterLead(l, request, { isNew, quiet: true });
  return json({ ok: true, id: l.id, grade: l.grade, steps, found: Boolean(vid) });
};
