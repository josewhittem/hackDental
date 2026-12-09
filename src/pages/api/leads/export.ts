// /api/leads/export (panel): todos los leads en CSV (para una hoja de cálculo o un CRM).
import type { APIRoute } from 'astro';
import { isAuthed } from '../../../lib/ab/auth';
import { listLeads } from '../../../lib/backend/leads';
import { qaText } from '../../../lib/backend/process';

export const prerender = false;
const COLS = ['id', 'fecha', 'origen', 'nombre', 'email', 'telefono', 'web', 'puntuacion', 'nota', 'estado', 'valor', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'test', 'pais', 'ciudad', 'cookies', 'ref', 'notas'];

export const GET: APIRoute = async ({ cookies }) => {
  if (!(await isAuthed(cookies))) return new Response('no', { status: 401 });
  const leads = await listLeads(5000);
  const q = (s: unknown) => `"${String(s ?? '').replace(/"/g, '""')}"`;
  const rows = leads.map((l) => [l.id, new Date(l.ts).toISOString(), l.from, l.name, l.email, l.phone, l.website, l.total, l.grade, l.state, l.value || '', l.utm_source, l.utm_medium, l.utm_campaign, l.utm_content, qaText(l.qa), l.country, l.city, l.consent, l.ref, l.notes].map(q).join(';'));
  const csv = '﻿' + [COLS.join(';'), ...rows].join('\r\n');
  return new Response(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="leads-${new Date().toISOString().slice(0, 10)}.csv"`, 'Cache-Control': 'no-store' } });
};
