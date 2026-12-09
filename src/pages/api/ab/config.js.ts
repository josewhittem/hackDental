// /api/ab/config.js: las pruebas activas, en un script pequeño que la web carga en el <head>.
// Se guarda en la caché de Vercel 20 s, así que un cambio en el dashboard tarda como mucho medio minuto en verse.
import type { APIRoute } from 'astro';
import { liveTests } from '../../../lib/ab/store';
import { pageByPath } from '../../../lib/ab/catalog';

export const prerender = false;

export const GET: APIRoute = async () => {
  let tests: unknown[] = [];
  try {
    tests = (await liveTests()).map((t) => {
      const page = pageByPath(t.page);
      const target = page?.targets.find((x) => x.key === t.target);
      const secs: Record<string, string> = {};
      page?.sections.forEach((s) => { if (s.movable) secs[s.key] = s.sel; });
      return {
        id: t.id, p: t.page, type: t.type, st: t.status, w: t.winner, tg: t.target,
        sel: t.type === 'hide' ? secs[t.target || ''] : target?.sel, mode: target?.mode, seat: target?.seat ? 1 : undefined, secs: t.type === 'order' || t.type === 'hide' ? secs : undefined,
        v: t.variants.map((v) => ({ id: v.id, text: v.text, short: v.short, style: v.style, order: v.order })),
      };
    }).filter((t) => t.sel || t.type === 'order');
  } catch (err) {
    console.error('ab config', err);
  }
  const js = `window.__AB=${JSON.stringify({ t: tests }).replace(/</g, '\\u003c')};` +
    `(function(){var p=location.pathname.replace(/\\/+$/,'')||'/',c=[];(window.__AB.t||[]).forEach(function(t){if(t.p!==p)return;` +
    `if(t.type==='order'){for(var k in t.secs)c.push(t.secs[k]);}else if(t.sel)c.push(t.sel);});` +
    `if(!c.length)return;var s=document.createElement('style');s.id='ab-hide';s.textContent=c.join(',')+'{visibility:hidden!important}';` +
    `document.head.appendChild(s);setTimeout(function(){s.remove()},2000);})();`;
  return new Response(js, {
    headers: {
      'Content-Type': 'application/javascript; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=20, stale-while-revalidate=300',
    },
  });
};
