// src/keyboard.js
// Quando um teclado abre, a tela anda só o necessário pro campo ficar logo acima dele,
// e volta pro lugar quando ele fecha.
import { isNative } from './native.js';
import { Barras } from './theme.js';

export const isText = (el) => !!el && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !/^(file|date|time|checkbox|radio|range|button|submit)$/.test(el.type)));

// A tela nunca pode se mexer no meio de um toque: senão o dedo desce em "salvar" e solta em outro lugar.
let pressed = false;
document.addEventListener('pointerdown', () => { pressed = true; }, true);
for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, () => setTimeout(() => { pressed = false; }, 60), true);
export const afterTouch = (fn, wait = 120) => setTimeout(() => (pressed ? afterTouch(fn, 40) : fn()), wait);

const root = document.documentElement;
let box = null, home = 0, goal = null, field = null, full = 0;

// quanto a tela precisa andar pro campo (e o nome dele) caber entre o topo e o teclado
function missing(b, el, floor) {
  const r = el.getBoundingClientRect(), bar = b.querySelector('.topbar');
  const ceil = Math.max(0, b.getBoundingClientRect().top) + (bar ? bar.offsetHeight : 0) + 30;
  const down = Math.max(0, r.bottom + 14 - floor);
  return r.top - down < ceil ? Math.min(down, r.top - ceil) : down;
}
function open(h) {
  const el = document.activeElement, b = isText(el) && (el.closest('.sheet') || el.closest('.scroll'));
  if (!b) return;
  if (b !== box) { close(); box = b; home = b.scrollTop; }
  field = el;
  root.style.setProperty('--kb', h + 'px');
  root.classList.add('typing');
  const floor = window.innerHeight - h;
  // a janelinha sobe inteira (styles.css); a tela comum ganha espaço embaixo pra poder rolar
  if (!b.classList.contains('sheet')) b.style.paddingBottom = Math.max(0, b.getBoundingClientRect().bottom - floor) + 'px';
  const d = Math.round(missing(b, el, floor));
  goal = Math.max(0, b.scrollTop + d);
  if (Math.abs(d) > 1) b.scrollTo({ top: goal, behavior: 'smooth' });
}
function close() {
  const b = box, el = field, still = b && Math.abs(b.scrollTop - goal) < 6; // a pessoa não rolou no meio
  root.classList.remove('typing');
  root.style.removeProperty('--kb');
  box = field = goal = null;
  if (!b || !b.isConnected) return;
  b.style.paddingBottom = '';
  if (!still) return;
  // só volta se o campo que estava sendo escrito continuar à vista
  const y = el.isConnected ? el.getBoundingClientRect().top + b.scrollTop - home : 0;
  if (y >= 0 && y < b.getBoundingClientRect().bottom - 40) b.scrollTo({ top: home, behavior: 'smooth' });
}

export function keepInputVisible(force = false, ask = () => Barras.teclado()) {
  // o teclado do Ganka conta a altura certinha
  window.addEventListener('ganka-teclado', (e) => (e.detail ? open(e.detail) : isText(document.activeElement) ? 0 : close()));
  document.addEventListener('focusout', () => afterTouch(() => { if (box && !isText(document.activeElement)) close(); }, 150));
  if (!isNative && !force) return;
  // O do celular pode cobrir a tela sem avisar, e sumir sem tirar o foco do campo (botão de esconder).
  // Enquanto ele está em uso, pergunta pro Android onde ele está (BarrasPlugin.java)
  let knows = false, watching = 0;
  const watch = async (id, since, seen, last) => {
    if (id !== watching || !isText(document.activeElement) || document.querySelector('.teclado')) return;
    let k = null;
    try { k = await ask(); knows = true; } catch (e) { return; }
    if (id !== watching || !isText(document.activeElement) || document.querySelector('.teclado')) return;
    if (k.aberto) { const h = Math.max(1, k.sobra); if (h !== last) open(h); seen = true; last = h; }
    else if (seen || Date.now() - since > 900) { if (box) close(); last = -1; }
    setTimeout(() => watch(id, since, seen, last), 150);
  };
  // sem essa resposta (navegador), se a tela não encolheu, conta com quase metade
  full = window.innerHeight;
  const phone = () => {
    if (knows || !isText(document.activeElement) || document.querySelector('.teclado')) return;
    full = Math.max(full, window.innerHeight);
    const seen = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    open(window.innerHeight < full * 0.85 ? 1 : seen < full * 0.85 ? Math.round(window.innerHeight - seen) : Math.round(full * 0.45));
  };
  document.addEventListener('focusin', () => { const id = ++watching; setTimeout(() => watch(id, Date.now(), false, -1), 40); setTimeout(phone, 60); setTimeout(phone, 380); });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', phone);
}

// (nada de clientLeft/clientWidth em <input>: conforme a versão do Chrome eles contam ou não a margem de dentro)
// onde o cursor está dentro do campo: copia o texto numa folha invisível igualzinha e mede
let sheet = null;
const LOOK = ['fontFamily', 'fontSize', 'fontWeight', 'letterSpacing', 'textTransform', 'textAlign', 'lineHeight', 'paddingLeft', 'paddingRight', 'paddingTop', 'overflowWrap'];
export function caretAt(el) {
  const cs = getComputedStyle(el), area = el.tagName === 'TEXTAREA', at = el.selectionEnd;
  if (!sheet) { sheet = document.createElement('div'); sheet.setAttribute('aria-hidden', 'true'); document.body.appendChild(sheet); }
  for (const p of LOOK) sheet.style[p] = cs[p];
  Object.assign(sheet.style, { position: 'fixed', left: '-9999px', top: '0', visibility: 'hidden', pointerEvents: 'none', width: (area ? el.clientWidth : el.offsetWidth) + 'px', boxSizing: 'border-box', whiteSpace: area ? 'pre-wrap' : 'pre' });
  const mark = document.createElement('span');
  mark.textContent = '\u200b';
  const v = el.type === 'password' ? '•'.repeat(el.value.length) : el.value; // senha escondida: mede as bolinhas
  sheet.replaceChildren(v.slice(0, at), mark, v.slice(at));
  return { x: mark.offsetLeft, y: mark.offsetTop, h: mark.offsetHeight, area, bx: parseFloat(cs.borderLeftWidth), by: parseFloat(cs.borderTopWidth), pl: parseFloat(cs.paddingLeft), pr: parseFloat(cs.paddingRight) };
}
// letra nova (ou cursor) que caiu fora da parte visível do campo: rola o campo até ela
export function showCaret(el) {
  const c = caretAt(el);
  if (!c.area) {
    const x = c.x - c.pl, w = el.offsetWidth - 2 * c.bx - c.pl - c.pr; // só a parte que mostra texto
    if (x > el.scrollLeft + w) el.scrollLeft = x - w + 10;
    else if (x < el.scrollLeft) el.scrollLeft = Math.max(0, x - 30);
  } else if (c.y + c.h + 8 > el.scrollTop + el.clientHeight) el.scrollTop = c.y + c.h + 12 - el.clientHeight;
  else if (c.y < el.scrollTop) el.scrollTop = Math.max(0, c.y - 12);
}
