// Puntuación de cada lead: encaje (hasta 60) + intención (hasta 40). A ≥ 70, B 40–69, C < 40.
// Los pesos se ajustan aquí; conviene revisarlos con los primeros 30–50 leads.
import { emailIsCorporate, phoneIsSpanish } from './util';

export interface ScoreInput {
  from: string;                // ebook-home | ebook-landing | rediseno-web | rediseno-formulario | whatsapp
  email?: string;
  phone?: string;
  website?: string;
  country?: string;            // ES, …
  qa?: number[];               // respuestas del test de perfil (índices), 4 preguntas
  waClicks?: number;           // clics a WhatsApp del visitante
  visits?: number;             // visitas distintas del visitante
  ebookOpened?: boolean;
  resubmits?: number;          // veces que volvió a enviar un formulario
  isOwnerHint?: boolean;
}

export interface Score { fit: number; intent: number; total: number; grade: 'A' | 'B' | 'C'; why: string[] }

export function score(i: ScoreInput): Score {
  const why: string[] = [];
  let fit = 0, intent = 0;
  const qa = i.qa || [];

  // ---- Encaje (60) ----
  const bill = qa[3];
  if (bill === 2) { fit += 30; why.push('Factura más de 1 M €'); }
  else if (bill === 1) { fit += 25; why.push('Factura entre 500 k y 1 M €'); }
  else if (bill === 0) { why.push('Factura menos de 500 k €'); }
  else { fit += 12; why.push('Facturación sin datos'); }

  if (i.website) { fit += 10; why.push('Tiene web propia'); }
  else if (qa[2] === 2) { why.push('Sin web propia'); }
  else { fit += 5; }

  if (i.email) { if (emailIsCorporate(i.email)) { fit += 8; why.push('Email de empresa'); } else fit += 3; }

  if (i.phone) { if (phoneIsSpanish(i.phone)) { fit += 7; why.push('Teléfono español'); } else why.push('Teléfono de fuera de España'); }
  else fit += 2;

  if (i.country === 'ES') fit += 5;
  else if (i.country) why.push(`Visita desde ${i.country}`);
  else fit += 3;

  // ---- Intención (40) ----
  if (i.from === 'whatsapp') { intent += 30; why.push('Escribió por WhatsApp'); }
  else if (i.from === 'rediseno-web' || i.from === 'rediseno-formulario' || i.from === 'rediseno-solicitud') { intent += 25; why.push('Pidió el rediseño gratis'); }
  else { intent += 10; why.push('Pidió el ebook'); }

  if (qa.length >= 4) { intent += 5; why.push('Terminó el test de perfil'); }
  if (i.waClicks) { intent += 10; why.push('Pulsó WhatsApp'); }
  if ((i.visits || 0) >= 2) { intent += 5; why.push('Volvió a la web'); }
  if (i.ebookOpened) { intent += 5; why.push('Abrió el ebook'); }
  if ((i.resubmits || 0) >= 1) intent += 3;

  fit = Math.min(60, fit);
  intent = Math.min(40, intent);
  const total = fit + intent;
  return { fit, intent, total, grade: total >= 70 ? 'A' : total >= 40 ? 'B' : 'C', why };
}

export const gradeLabel: Record<string, string> = { A: 'A · llamar hoy', B: 'B · seguir', C: 'C · ebook' };
