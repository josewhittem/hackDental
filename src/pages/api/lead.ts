// /api/lead: recibe los formularios del ebook y del rediseño. Sustituye al webhook de n8n.
// Orden: filtrar robots → normalizar → GUARDAR en Redis → puntuar → Meta (si hay consentimiento) → aviso a Jose → ebook.
// Si Redis no está conectado, el lead solo se procesa (aviso + ebook) y se avisa en el panel.
import type { APIRoute } from 'astro';
import { redisReady } from '../../lib/ab/redis';
import { BOT_UA, clean, normEmail, normPhone, normWebsite, newId, ipOf, countryOf, cityOf, nowSec } from '../../lib/backend/util';
import { emptyLead, findLead, saveLead, rateLimit, getVisitor, touchVisitor, type Lead } from '../../lib/backend/leads';
import { rescore, afterLead, ebookLink } from '../../lib/backend/process';

export const prerender = false;

const FROM = new Set(['ebook-home', 'ebook-landing', 'rediseno-web', 'rediseno-formulario', 'rediseno-solicitud']);
const UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const;
const json = (o: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers } });

export const POST: APIRoute = async ({ request, cookies }) => {
  const ua = request.headers.get('user-agent') || '';
  if (BOT_UA.test(ua)) return json({ ok: true });
  let b: Record<string, unknown>;
  try {
    const text = await request.text();
    if (text.length > 20000) return json({ ok: false, error: 'demasiado grande' }, 413);
    b = JSON.parse(text);
  } catch { return json({ ok: false, error: 'json' }, 400); }

  // Trampa para robots: un campo que las personas no ven
  if (clean(b.hp)) return json({ ok: true, id: 'ok' });

  const ip = ipOf(request);
  if (!(await rateLimit(`lead:${ip || 'x'}`, 6, 600))) return json({ ok: false, error: 'Demasiados envíos. Prueba en unos minutos.' }, 429);

  const from = clean(b.from, 40);
  if (!FROM.has(from)) return json({ ok: false, error: 'origen' }, 400);
  const email = normEmail(b.email);
  const phone = normPhone(b.telefono ?? b.phone);
  const website = normWebsite(b.website);
  const name = clean(b.nombre ?? b.name, 80);
  if (!email && !phone) return json({ ok: false, error: 'Falta el correo o el WhatsApp.' }, 400);
  if (b.email && !email) return json({ ok: false, error: 'Revisa el correo.' }, 400);
  if ((b.telefono ?? b.phone) && !phone) return json({ ok: false, error: 'Revisa el número de WhatsApp.' }, 400);

  const consent = b.consent === 'all' ? 'all' : b.consent === 'none' ? 'none' : '';
  const vid = clean(b.vid, 40);
  const attr = (b.attr && typeof b.attr === 'object' ? b.attr : {}) as Record<string, unknown>;
  const qaIn = Array.isArray(b.qa) ? (b.qa as unknown[]).slice(0, 4).map((x) => Math.max(0, Math.min(2, Number(x) || 0))) : [];
  const t0 = Number(b.t0) || 0;
  const spam = t0 && Date.now() - t0 < 2000 ? 1 : 0;

  const vis = redisReady() ? await getVisitor(vid) : {};
  let l = (redisReady() ? await findLead(email, phone) : null) as Lead | null;
  const isNew = !l;
  if (!l) {
    l = emptyLead();
    l.id = newId();
    l.ts = Date.now();
    l.eid = clean(b.eid, 60) || `${l.id}:lead`;
    l.from = from;
  } else {
    l.resubmits += 1;
    // Un rediseño pedido pesa más que un ebook; nunca se baja
    if (from.startsWith('rediseno') || l.from.startsWith('ebook')) l.from = from;
    if (l.state === 'descartado') l.state = 'nuevo';
  }
  Object.assign(l, {
    page: clean(b.page, 80) || l.page, name: name || l.name, email: email || l.email, phone: phone || l.phone, website: website || l.website,
    consent: consent || l.consent, consentText: clean(b.consentText, 200) || l.consentText, vid: vid || l.vid,
    landing: clean(attr.landing, 200) || clean(vis.landing, 200) || l.landing,
    fbclid: clean(attr.fbclid, 200) || clean(vis.fbclid, 200) || l.fbclid, gclid: clean(attr.gclid, 200) || clean(vis.gclid, 200) || l.gclid,
    country: countryOf(request) || l.country, city: cityOf(request) || l.city, ip: ip || l.ip, ua: clean(ua, 200) || l.ua,
    qa: qaIn.length ? JSON.stringify(qaIn) : clean(vis.qa, 40) || l.qa,
    waClicks: Math.max(l.waClicks, Number(vis.waClicks) || 0), visits: Math.max(l.visits, Number(vis.visits) || 0),
    filtro: clean(b.filtro, 160) || l.filtro,
    spam: l.spam || spam,
  });
  for (const k of UTM) (l as unknown as Record<string, string>)[k] = clean(attr[k], 120) || clean((vis as Record<string, string>)[k], 120) || l[k];
  if (l.consent === 'all') {
    l.fbp = clean(b.fbp, 120) || l.fbp;
    l.fbc = clean(b.fbc, 200) || (l.fbclid ? `fb.1.${nowSec() * 1000}.${l.fbclid}` : l.fbc);
  } else { l.fbp = ''; l.fbc = ''; }
  if (l.ref === '' && clean(attr.ref, 8)) l.ref = clean(attr.ref, 8);

  await rescore(l);

  if (redisReady()) {
    try {
      await saveLead(l);
      if (vid) await touchVisitor(vid, { leadId: l.id });
    } catch (err) { console.error('lead save', err); }
  }

  let steps: Record<string, string> = {};
  try { steps = await afterLead(l, request, { isNew, ebook: from.startsWith('ebook') }); } catch (err) { console.error('lead after', err); steps = { error: String(err) }; }

  cookies.set('hd_lid', l.id, { httpOnly: true, secure: import.meta.env.PROD, sameSite: 'lax', path: '/', maxAge: 365 * 86400 });
  const out: Record<string, unknown> = { ok: true, id: l.id, grade: l.grade, eid: l.eid, stored: redisReady() };
  // También a quien pide el rediseño: así la home le da el ebook sin otro formulario
  out.ebookUrl = await ebookLink(l.id, request);
  if (from.startsWith('ebook')) out.correo = steps.ebook === 'email ok';
  if (import.meta.env.DEV || b.debug) out.steps = steps;
  return json(out);
};
