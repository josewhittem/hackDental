// /api/ab/login: comprueba la contraseña del dashboard (máx. 10 intentos cada 15 min por conexión).
import type { APIRoute } from 'astro';
import { checkPassword, login } from '../../../lib/ab/auth';
import { pipeline } from '../../../lib/ab/redis';

export const prerender = false;

export const POST: APIRoute = async ({ request, cookies, redirect, clientAddress }) => {
  const form = await request.formData();
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || clientAddress || 'x';
  const [tries] = await pipeline([['INCR', `ab:login:${ip}`], ['EXPIRE', `ab:login:${ip}`, 900]]).catch(() => [0]);
  if (Number(tries) > 10) return redirect('/ab/login?e=intentos', 303);
  if (await checkPassword(String(form.get('password') || ''))) {
    await login(cookies);
    return redirect('/ab', 303);
  }
  return redirect('/ab/login?e=1', 303);
};
