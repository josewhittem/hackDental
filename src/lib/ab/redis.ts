// Cliente mínimo para Upstash Redis por REST (sin dependencias).
// Vercel añade solas las variables al conectar Upstash desde Storage: KV_REST_API_URL y KV_REST_API_TOKEN
// (o UPSTASH_REDIS_REST_URL y UPSTASH_REDIS_REST_TOKEN). Sin ellas todo sigue funcionando, pero no se guarda nada.

type Cmd = (string | number)[];

const env = (k: string): string | undefined => (import.meta.env as Record<string, string | undefined>)[k] ?? process.env[k];

const url = () => env('KV_REST_API_URL') || env('UPSTASH_REDIS_REST_URL');
const token = () => env('KV_REST_API_TOKEN') || env('UPSTASH_REDIS_REST_TOKEN');

export const redisReady = () => Boolean(url() && token());

/** Ejecuta varios comandos en una sola llamada. Devuelve el resultado de cada uno (o null si falla). */
export async function pipeline(cmds: Cmd[]): Promise<unknown[]> {
  if (!cmds.length) return [];
  if (!redisReady()) return cmds.map(() => null);
  const res = await fetch(`${url()}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmds.map((c) => c.map(String))),
  });
  if (!res.ok) throw new Error(`Redis ${res.status}`);
  const out = (await res.json()) as { result?: unknown; error?: string }[];
  return out.map((r) => (r && 'result' in r ? r.result : null));
}

export async function cmd(c: Cmd): Promise<unknown> {
  const [r] = await pipeline([c]);
  return r;
}

/** HGETALL de Upstash devuelve [campo, valor, campo, valor…] */
export function toObj(arr: unknown): Record<string, string> {
  const o: Record<string, string> = {};
  if (Array.isArray(arr)) for (let i = 0; i < arr.length; i += 2) o[String(arr[i])] = String(arr[i + 1]);
  return o;
}

export { env };
