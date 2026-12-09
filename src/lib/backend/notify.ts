// Avisos a Jose (Telegram y/o email) y entrega del ebook por email (Resend).
// Variables: TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID · RESEND_API_KEY + MAIL_FROM («Jose de HackDental <jose@m.tudominio.com>») + NOTIFY_EMAIL
import { env, fetchT } from './util';

export const telegramReady = () => Boolean(env('TELEGRAM_BOT_TOKEN') && env('TELEGRAM_CHAT_ID'));
export const mailReady = () => Boolean(env('RESEND_API_KEY') && env('MAIL_FROM'));
export const notifyReady = () => telegramReady() || (mailReady() && Boolean(env('NOTIFY_EMAIL')));

const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c] as string));

export async function telegram(text: string): Promise<{ ok: boolean; info: string }> {
  if (!telegramReady()) return { ok: false, info: 'sin telegram' };
  const base = env('TELEGRAM_API_URL') || 'https://api.telegram.org';
  try {
    const res = await fetchT(`${base}/bot${env('TELEGRAM_BOT_TOKEN')}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: env('TELEGRAM_CHAT_ID'), text, parse_mode: 'HTML', disable_web_page_preview: true }),
    }, 6000);
    return res.ok ? { ok: true, info: 'telegram ok' } : { ok: false, info: `telegram ${res.status}` };
  } catch (err) { return { ok: false, info: `telegram: ${(err as Error).message}` }; }
}

export interface Mail { to: string; subject: string; html: string; text: string; replyTo?: string }

export async function sendMail(m: Mail): Promise<{ ok: boolean; info: string }> {
  if (!mailReady()) return { ok: false, info: 'sin resend' };
  const base = env('RESEND_API_URL') || 'https://api.resend.com';
  try {
    const res = await fetchT(`${base}/emails`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env('RESEND_API_KEY')}` },
      body: JSON.stringify({ from: env('MAIL_FROM'), to: [m.to], subject: m.subject, html: m.html, text: m.text, reply_to: m.replyTo || env('REPLY_TO') || undefined }),
    }, 8000);
    if (!res.ok) { const t = await res.text().catch(() => ''); return { ok: false, info: `resend ${res.status} ${t.slice(0, 100)}` }; }
    return { ok: true, info: 'email ok' };
  } catch (err) { return { ok: false, info: `resend: ${(err as Error).message}` }; }
}

/** Aviso del lead a Jose por los canales configurados. */
export async function notifyLead(text: string, html: string, subject: string) {
  const out: string[] = [];
  let ok = false;
  if (telegramReady()) { const r = await telegram(html); out.push(r.info); ok = ok || r.ok; }
  const to = env('NOTIFY_EMAIL');
  if (mailReady() && to) { const r = await sendMail({ to, subject, html: `<pre style="font: 15px/1.5 -apple-system, Segoe UI, sans-serif; white-space: pre-wrap">${html}</pre>`, text }); out.push(r.info); ok = ok || r.ok; }
  if (!out.length) return { ok: false, info: 'sin canal de aviso' };
  return { ok, info: out.join(' · ') };
}

/** Email con el enlace del ebook. */
export async function sendEbook(to: string, name: string, link: string) {
  const hi = name ? `Hola, ${esc(name.split(' ')[0])}` : 'Hola';
  const text = `${hi}.\n\nAquí tienes el ebook: ${link}\n\nEs una guía para que un dentista sin experiencia en marketing pueda empezar desde cero. Si al leerla te surge una duda, responde a este correo y te contesto yo.\n\nJose Whittembury\nHackDental`;
  const html = `<div style="font: 16px/1.55 -apple-system, Segoe UI, Roboto, sans-serif; color: #131628; max-width: 560px">
<p>${hi}.</p>
<p>Aquí tienes el ebook:</p>
<p><a href="${esc(link)}" style="display: inline-block; padding: 14px 22px; background: #5c17d3; color: #fff; border-radius: 99px; text-decoration: none; font-weight: 700">Descargar el ebook</a></p>
<p>Es una guía para que un dentista sin experiencia en marketing pueda empezar desde cero. Si al leerla te surge una duda, responde a este correo y te contesto yo.</p>
<p>Jose Whittembury<br>HackDental</p>
<p style="color: #7a7f93; font-size: 13px">Si no pediste este ebook, ignora este correo.</p></div>`;
  return sendMail({ to, subject: 'Tu ebook de HackDental', html, text });
}
