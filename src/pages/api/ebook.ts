// /api/ebook?l=ID&s=FIRMA: enlace del ebook por lead. Apunta «abrió el ebook» (suma intención) y manda al PDF.
import type { APIRoute } from 'astro';
import { sign, safeEqual, clean } from '../../lib/backend/util';
import { getLead, patchLead } from '../../lib/backend/leads';
import { rescore } from '../../lib/backend/process';

export const prerender = false;
export const PDF = '/descargables/Ebook.pdf';

export const GET: APIRoute = async ({ url, redirect }) => {
  const id = clean(url.searchParams.get('l'), 40);
  const s = clean(url.searchParams.get('s'), 20);
  if (id && s && safeEqual(s, await sign(`ebook:${id}`))) {
    try {
      const l = await getLead(id);
      if (l && !l.ebookOpened) {
        l.ebookOpened = Date.now();
        await rescore(l);
        await patchLead(id, { ebookOpened: l.ebookOpened, fit: l.fit, intent: l.intent, total: l.total, grade: l.grade, why: l.why });
      }
    } catch (err) { console.error('ebook', err); }
    return redirect(PDF, 302);
  }
  return redirect('/', 302);
};
