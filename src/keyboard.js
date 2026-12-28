// src/keyboard.js
// O teclado do Android pode cobrir a parte de baixo da tela sem avisar o app.
// Quando um campo de texto recebe foco, a tela rola até ele ficar na metade de cima.
import { isNative } from './native.js';

const isText = (el) => el && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !/^(file|date|time|checkbox|radio|range|button|submit)$/.test(el.type)));

export function keepInputVisible(force = false) {
  if (!isNative && !force) return;
  const root = document.documentElement;
  const TOP = 110; // espaço pro nome do campo aparecer junto
  const full = window.innerHeight;
  const reveal = () => {
    const el = document.activeElement;
    if (!isText(el)) return;
    const r = el.getBoundingClientRect();
    if (r.bottom <= full * 0.45 && r.top >= 40) return; // já está à vista
    let box = el.parentElement;
    while (box && !(box.classList.contains('scroll') || box.classList.contains('sheet'))) box = box.parentElement;
    if (box) box.scrollBy({ top: r.top - Math.max(TOP, box.getBoundingClientRect().top + 60), behavior: 'smooth' });
  };
  document.addEventListener('focusin', (e) => {
    if (!isText(e.target)) return;
    root.classList.add('typing');
    requestAnimationFrame(reveal);
    setTimeout(reveal, 350); // de novo depois que o teclado terminou de subir
  });
  document.addEventListener('focusout', () => setTimeout(() => { if (!isText(document.activeElement)) root.classList.remove('typing'); }, 150));
}
