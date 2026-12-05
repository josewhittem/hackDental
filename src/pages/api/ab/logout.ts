import type { APIRoute } from 'astro';
import { logout } from '../../../lib/ab/auth';

export const prerender = false;

export const POST: APIRoute = async ({ cookies, redirect }) => {
  logout(cookies);
  return redirect('/ab/login', 303);
};
