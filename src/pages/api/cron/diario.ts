// /api/cron/diario: tarea programada (vercel.json, cada noche). Reintenta lo que falló y sube las audiencias a Meta.
// Vercel la llama con «Authorization: Bearer CRON_SECRET». También se puede lanzar a mano desde el panel (sesión iniciada).
import type { APIRoute } from 'astro';
import { isAuthed } from '../../../lib/ab/auth';
import { cmd, pipeline, toObj, redisReady } from '../../../lib/ab/redis';
import { env, safeEqual } from '../../../lib/backend/util';
import { listLeads, takeTasks } from '../../../lib/backend/leads';
import { retryTasks } from '../../../lib/backend/process';
import { AUDIENCES, adAccount, createAudience, metaReady, uploadAudience, type AudienceKey } from '../../../lib/backend/meta';

export const prerender = false;

export async function audienceIds(create: boolean) {
  const stored = toObj(await cmd(['HGETALL', 'meta:aud']));
  const ids: Partial<Record<AudienceKey, string>> = {};
  for (const k of Object.keys(AUDIENCES) as AudienceKey[]) {
    ids[k] = env(AUDIENCES[k].env) || stored[k] || '';
    if (!ids[k] && create && adAccount()) {
      try { ids[k] = await createAudience(k); if (ids[k]) await cmd(['HSET', 'meta:aud', k, ids[k] as string]); } catch (err) { console.error(err); }
    }
  }
  return ids;
}

export async function runDaily(request: Request) {
  const log: string[] = [];
  if (!redisReady()) return ['Redis no conectado'];
  const tasks = await takeTasks();
  if (tasks.length) log.push(...(await retryTasks(tasks, request)));
  else log.push('Sin tareas pendientes');

  if (metaReady()) {
    const ids = await audienceIds(true);
    const leads = (await listLeads(5000)).filter((l) => !l.spam && (l.email || l.phone));
    const lists: Record<AudienceKey, typeof leads> = {
      semilla: leads.filter((l) => l.state === 'cliente' || (l.grade === 'A' && l.state !== 'descartado')),
      leads: leads,
      pequenas: leads.filter((l) => l.grade === 'C' || (l.country && l.country !== 'ES')),
    };
    for (const k of Object.keys(lists) as AudienceKey[]) {
      if (!ids[k]) { log.push(`Audiencia ${k}: sin id (pon ${AUDIENCES[k].env} o META_AD_ACCOUNT_ID)`); continue; }
      const r = await uploadAudience(ids[k] as string, lists[k].map((l) => ({ email: l.email, phone: l.phone })));
      log.push(`Audiencia ${k} (${ids[k]}): ${r.info}`);
    }
  } else log.push('Meta: sin token, no se suben audiencias');

  await pipeline([['HSET', 'cron:last', 'at', Date.now(), 'log', log.join('\n')]]);
  return log;
}

export const GET: APIRoute = async ({ request, cookies }) => {
  const secret = env('CRON_SECRET') || '';
  const auth = request.headers.get('authorization') || '';
  const byCron = secret && auth.startsWith('Bearer ') && safeEqual(auth.slice(7), secret);
  if (!byCron && !(await isAuthed(cookies))) return new Response('no', { status: 401 });
  const log = await runDaily(request);
  return new Response(JSON.stringify({ ok: true, log }), { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
};
