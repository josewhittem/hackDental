// Acceso al dashboard: una contraseña (variable AB_PASSWORD en Vercel) y una cookie firmada durante 30 días.
import type { AstroCookies } from 'astro';
import { env } from './redis';

const COOKIE = 'hd_ab';
const DAYS = 30;

export const passwordSet = () => Boolean(env('AB_PASSWORD'));

async function key() {
  const secret = `${env('AB_PASSWORD') || ''}|${env('AB_SECRET') || 'hackdental-ab'}`;
  return crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
}

async function sign(data: string) {
  const sig = await crypto.subtle.sign('HMAC', await key(), new TextEncoder().encode(data));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export async function checkPassword(pw: string) {
  const real = env('AB_PASSWORD');
  if (!real) return false;
  return safeEqual(await sign(`pw:${pw}`), await sign(`pw:${real}`));
}

export async function login(cookies: AstroCookies) {
  const exp = Date.now() + DAYS * 864e5;
  cookies.set(COOKIE, `${exp}.${await sign(String(exp))}`, {
    httpOnly: true, secure: import.meta.env.PROD, sameSite: 'lax', path: '/', maxAge: DAYS * 86400,
  });
}

export function logout(cookies: AstroCookies) {
  cookies.delete(COOKIE, { path: '/' });
}

export async function isAuthed(cookies: AstroCookies) {
  if (!passwordSet()) return false;
  const v = cookies.get(COOKIE)?.value || '';
  const [exp, sig] = v.split('.');
  if (!exp || !sig || +exp < Date.now()) return false;
  return safeEqual(sig, await sign(exp));
}
