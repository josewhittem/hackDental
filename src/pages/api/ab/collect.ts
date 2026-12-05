// /api/ab/collect: recibe los eventos de la web (visitas, secciones vistas, clics y conversiones).
import type { APIRoute } from 'astro';
import { record, type Batch } from '../../../lib/ab/store';

export const prerender = false;

const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|whatsapp|vercel/i;

export const POST: APIRoute = async ({ request }) => {
  try {
    if (BOT.test(request.headers.get('user-agent') || '')) return new Response(null, { status: 204 });
    const text = await request.text();
    if (text.length > 20000) return new Response(null, { status: 413 });
    const body = JSON.parse(text) as Batch;
    if (!body.n) await record(body);
  } catch (err) {
    console.error('ab collect', err);
  }
  return new Response(null, { status: 204 });
};
