// Utilidades del backend: normalizar datos del lead, hashes para Meta, firmas y tiempos límite.
import { env } from '../ab/redis';

export { env };

/** SHA-256 en hexadecimal (lo que pide la API de conversiones de Meta) */
export async function sha256(s: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** HMAC-SHA256 con la clave del sitio (LEAD_SECRET, o AB_SECRET/AB_PASSWORD si no existe), 16 caracteres */
export async function sign(data: string): Promise<string> {
  const secret = env('LEAD_SECRET') || env('AB_SECRET') || env('AB_PASSWORD') || 'hackdental';
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
}

export function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

const ALPH = 'abcdefghjkmnpqrstuvwxyz23456789';
export function newId(len = 10) {
  const a = new Uint8Array(len);
  crypto.getRandomValues(a);
  return Date.now().toString(36).slice(-4) + [...a].map((b) => ALPH[b % ALPH.length]).join('');
}

/** Código corto para el mensaje de WhatsApp (4 caracteres sin confusables), a partir de un identificador */
export function shortCode(s: string) {
  const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let x = 2166136261;
  for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); }
  x >>>= 0;
  let out = '';
  for (let i = 0; i < 4; i++) { out += A[x % A.length]; x = Math.floor(x / A.length); }
  return out;
}

export const clean = (s: unknown, n = 200) =>
  typeof s === 'string' ? s.replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim().slice(0, n) : '';

const FREE_MAIL = /^(gmail|googlemail|hotmail|outlook|live|msn|yahoo|icloud|me|mac|protonmail|proton|aol|gmx|mail|yandex|terra|telefonica|movistar|orange|ono|wanadoo)\./i;

export function normEmail(s: unknown) {
  const e = clean(s, 120).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(e)) return '';
  return e;
}
export const emailIsCorporate = (e: string) => Boolean(e) && !FREE_MAIL.test(e.split('@')[1] || '');

/** Teléfono a formato +34XXXXXXXXX. Sin prefijo se asume España. */
export function normPhone(s: unknown) {
  let p = clean(s, 40).replace(/[^\d+]/g, '');
  if (!p) return '';
  if (p.startsWith('00')) p = '+' + p.slice(2);
  if (!p.startsWith('+')) {
    const d = p.replace(/\D/g, '');
    if (d.length === 9 && /^[6789]/.test(d)) p = '+34' + d;
    else if (d.length === 11 && d.startsWith('34')) p = '+' + d;
    else if (d.length >= 9) p = '+' + d;
    else return '';
  }
  p = '+' + p.slice(1).replace(/\D/g, '');
  return /^\+\d{8,15}$/.test(p) ? p : '';
}
export const phoneIsSpanish = (p: string) => /^\+34[6-9]\d{8}$/.test(p);

/** Web de la clínica: acepta «tuclinica.es», «www.tuclinica.es/x» o con https. Devuelve https://host/ruta o ''. */
export function normWebsite(s: unknown) {
  let w = clean(s, 200).toLowerCase();
  if (!w || /^(no|ninguna|no tengo|-)$/.test(w) || w.includes('@') || /\s/.test(w)) return '';
  if (!/^https?:\/\//.test(w)) w = 'https://' + w;
  try {
    const u = new URL(w);
    if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(u.hostname)) return '';
    const path = u.pathname.replace(/\/+$/, '');
    return `https://${u.hostname.replace(/^www\./, '')}${path}`;
  } catch { return ''; }
}

/** fetch con tiempo límite */
export async function fetchT(url: string, init: RequestInit = {}, ms = 5000): Promise<Response> {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  try { return await fetch(url, { ...init, signal: c.signal }); } finally { clearTimeout(t); }
}

export const ipOf = (req: Request) =>
  (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || req.headers.get('x-real-ip') || '';

export const countryOf = (req: Request) => (req.headers.get('x-vercel-ip-country') || '').toUpperCase();
export const cityOf = (req: Request) => { try { return decodeURIComponent(req.headers.get('x-vercel-ip-city') || ''); } catch { return ''; } };

export const BOT_UA = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|whatsapp|vercel|python|curl|wget/i;

/** Dirección pública del sitio (para enlaces en correos y avisos) */
export const siteUrl = (req?: Request) => {
  const s = env('SITE_URL') || env('PUBLIC_SITE_URL');
  if (s) return s.replace(/\/+$/, '');
  if (req) { const u = new URL(req.url); return `${u.protocol}//${u.host}`; }
  return 'https://hackdental.com';
};

export const nowSec = () => Math.floor(Date.now() / 1000);
