// /api/evento: recolector de eventos de primera parte. Recibe del navegador (sendBeacon) lo que pasa en la página:
//   land  llegada con UTM / fbclid / gclid         qa  respuestas del test de perfil
//   wa    clic a WhatsApp con el código de origen   (y manda Contact a Meta por servidor si hay consentimiento)
import type { APIRoute } from 'astro';
import { redisReady } from '../../lib/ab/redis';
import { BOT_UA, clean, ipOf, countryOf, cityOf } from '../../lib/backend/util';
import { touchVisitor, setWaCode, rateLimit } from '../../lib/backend/leads';
import { sendEvents, metaReady } from '../../lib/backend/meta';

export const prerender = false;
const UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid', 'landing'];

export const POST: APIRoute = async ({ request }) => {
  try {
    const ua = request.headers.get('user-agent') || '';
    if (BOT_UA.test(ua)) return new Response(null, { status: 204 });
    const text = await request.text();
    if (text.length > 20000) return new Response(null, { status: 413 });
    const b = JSON.parse(text) as { v?: string; p?: string; c?: string; fbp?: string; fbc?: string; e?: Record<string, unknown>[] };
    const vid = clean(b.v, 40);
    if (!vid || !Array.isArray(b.e)) return new Response(null, { status: 204 });
    const ip = ipOf(request);
    if (!(await rateLimit(`ev:${ip || 'x'}`, 120, 600))) return new Response(null, { status: 429 });
    const consent = b.c === 'all' ? 'all' : b.c === 'none' ? 'none' : '';
    const country = countryOf(request);

    for (const e of b.e.slice(0, 20)) {
      const k = clean(e.k, 10);
      if (k === 'land') {
        const p: Record<string, string> = { country };
        for (const f of UTM) { const v = clean(e[f], 200); if (v) p[f] = v; }
        if (redisReady()) await touchVisitor(vid, p, { visit: true });
      } else if (k === 'qa' && Array.isArray(e.qa)) {
        const qa = (e.qa as unknown[]).slice(0, 4).map((x) => Math.max(0, Math.min(2, Number(x) || 0)));
        if (redisReady()) await touchVisitor(vid, { qa: JSON.stringify(qa), result: clean(e.r, 10) });
      } else if (k === 'wa') {
        const code = clean(e.code, 8).toUpperCase();
        if (redisReady()) { await setWaCode(code, vid); await touchVisitor(vid, { ref: code, waBtn: clean(e.b, 90) }, { wa: true }); }
        if (consent === 'all' && metaReady()) {
          const id = clean(e.id, 80) || `${vid}:contact:${Date.now()}`;
          const url = new URL(request.url);
          await sendEvents([{ name: 'Contact', id, url: `${url.protocol}//${url.host}${clean(b.p, 80) || '/'}`,
            user: { externalId: vid, ip, ua, fbp: clean(b.fbp, 120) || undefined, fbc: clean(b.fbc, 200) || undefined, country: country ? country.toLowerCase() : undefined, city: cityOf(request) || undefined },
            custom: { button: clean(e.b, 90), ref: code } }]);
        }
      }
    }
  } catch (err) { console.error('evento', err); }
  return new Response(null, { status: 204 });
};
