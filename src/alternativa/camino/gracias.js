// Página de gracias del ebook: pone el enlace propio de la persona, dice a qué correo se mandó (solo si salió) y trae su web ya escrita.
import '../comun.js';
import { apuntar } from './regalos.js';

let d = {};
try { d = JSON.parse(sessionStorage.getItem('hd_ebook') || '{}') || {}; } catch { /* sin datos: vale el enlace normal */ }
apuntar('ebook');
if (/^(https?:\/\/|\/)/.test(d.url || '')) document.getElementById('g-pdf').href = d.url;
if (d.email) {
  const p = document.getElementById('g-mail');
  p.querySelector('b').textContent = d.email;
  p.hidden = false;
}
if (d.web) document.getElementById('g-web').value = d.web;
