// Medición para las pruebas A/B y el dashboard: visitas, secciones vistas, botones vistos, clics y conversiones.
// Conversión = clic en un enlace de WhatsApp o formulario enviado (evento «hd:lead» que lanzan home.js y rediseno.js).
// No mide: robots, visitas con ?ab=… (vista previa de una versión) ni el navegador donde marcaste «No contar mis visitas».
import { pages } from '../lib/ab/catalog';

const path = location.pathname.replace(/\/+$/, '') || '/';
const page = pages.find((p) => p.path === path);

if (page) {
  let ignore = false;
  try { ignore = localStorage.getItem('hd_ab_ignore') === '1'; } catch { /* sin almacenamiento */ }
  if (navigator.webdriver && !location.search.includes('abtrack')) ignore = true;
  const off = ignore || Boolean(window.__ABN);
  const vid = window.__ABV || 'anon';
  const exps = window.__ABX || [];
  const q = [{ k: 'pv' }];

  const send = () => {
    if (!q.length) return;
    const body = JSON.stringify({ v: vid, p: path, x: exps, e: q.splice(0) });
    if (off) return;
    const blob = new Blob([body], { type: 'text/plain' });
    if (!(navigator.sendBeacon && navigator.sendBeacon('/api/ab/collect', blob))) {
      fetch('/api/ab/collect', { method: 'POST', body, keepalive: true }).catch(() => {});
    }
  };
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') send(); });
  addEventListener('pagehide', send);
  setInterval(send, 15000);
  setTimeout(send, 3000);

  /* Secciones: cuenta como vista cuando se ve un 35 % de ella o media pantalla (una vez por visita, aunque cambie la vista) */
  const secSel = page.sections.map((s) => s.sel).join(',');
  const secSeen = new Set();
  const thresholds = Array.from({ length: 21 }, (_, i) => i / 20);
  const secIO = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      if (en.intersectionRatio >= 0.35 || en.intersectionRect.height >= innerHeight * 0.5) {
        const s = page.sections.find((x) => en.target.matches(x.sel));
        if (s && !secSeen.has(s.key)) { secSeen.add(s.key); q.push({ k: 'sec', s: s.key }); }
        secIO.unobserve(en.target);
      }
    }
  }, { threshold: thresholds });

  /* Botones: los del diseño llevan data-cta; también cuentan los enlaces de WhatsApp y los botones de enviar */
  const CTA = '[data-cta], a[href*="wa.me"], button[type=submit]';
  const known = new Set(page.targets.map((t) => t.key));
  const zone = (el) => {
    const sec = secSel && el.closest(secSel);
    if (sec) { const s = page.sections.find((x) => sec.matches(x.sel)); if (s) return s.key; }
    if (el.closest('header')) return 'cabecera';
    if (el.closest('#deadbar, #stick')) return 'barra-fija';
    if (el.closest('#pop')) return 'popup-ebook';
    if (el.closest('footer')) return 'pie';
    return '';
  };
  const label = (el) => (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 50);
  const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  const keyOf = (el) => {
    const c = el.getAttribute('data-cta');
    if (c && known.has(c)) return c;
    return `auto:${zone(el)}:${c || slug(label(el)) || 'boton'}`;
  };

  const btnSeen = new Set();
  const btnIO = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      const r = en.target.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      const b = keyOf(en.target);
      btnIO.unobserve(en.target);
      if (btnSeen.has(b)) continue;
      btnSeen.add(b);
      q.push(b.startsWith('auto:') ? { k: 'bi', b, s: zone(en.target), l: label(en.target) } : { k: 'bi', b, s: zone(en.target) });
    }
  }, { threshold: 0.6 });

  const observe = () => {
    secIO.disconnect(); btnIO.disconnect();
    page.sections.forEach((s) => { const el = document.querySelector(s.sel); if (el && !secSeen.has(s.key)) secIO.observe(el); });
    document.querySelectorAll(CTA).forEach((el) => btnIO.observe(el));
  };
  observe();
  document.addEventListener('hd:view', () => setTimeout(observe, 0));

  /* Botón que empezó el camino (p. ej. el del hero que baja al bloque de WhatsApp) */
  const ORIGIN = 'hd_ab_o';
  const getOrigin = () => {
    try {
      const o = JSON.parse(sessionStorage.getItem(ORIGIN) || 'null');
      return o && o.p === path && Date.now() - o.t < 30 * 60e3 ? o : null;
    } catch { return null; }
  };
  const setOrigin = (b, s) => { try { sessionStorage.setItem(ORIGIN, JSON.stringify({ b, s, p: path, t: Date.now() })); } catch { /* nada */ } };

  document.addEventListener('click', (e) => {
    const el = e.target instanceof Element && e.target.closest(CTA);
    if (!el) return;
    const b = keyOf(el), s = zone(el);
    const ev = { k: 'clk', b, s };
    if (b.startsWith('auto:')) ev.l = label(el);
    q.push(ev);
    const href = el.getAttribute('href') || '';
    if (/wa\.me|whatsapp\.com/.test(href)) {
      const o = getOrigin();
      q.push({ k: 'cv', g: 'wa', b, s, o: o ? o.b : b, os: o ? o.s : s });
      send();
    } else if (!(el.tagName === 'BUTTON' && el.getAttribute('type') === 'submit')) {
      setOrigin(b, s);
    }
  }, true);

  document.addEventListener('hd:lead', (e) => {
    const form = e.detail && e.detail.form ? document.querySelector(e.detail.form) : null;
    const btn = form && form.querySelector('button[type=submit]');
    const b = btn ? keyOf(btn) : 'formulario', s = btn ? zone(btn) : '';
    const o = getOrigin();
    q.push({ k: 'cv', g: 'form', b, s, o: o ? o.b : b, os: o ? o.s : s });
    send();
  });
}
