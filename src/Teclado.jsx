// src/Teclado.jsx
// Teclado do Ganka, nas cores do tema. O Android não deixa um app pintar o teclado do celular,
// então os campos de texto abrem este aqui. Só a tela de entrar usa o do celular (preenchimento automático da senha salva).
//
// Enquanto ele está aberto o campo fica "só leitura" pro Android. Sem isso o teclado do celular continua
// ligado no campo, escondido, e reescreve ou engole letras por conta própria. O cursor é desenhado aqui.
import { useState, useEffect, useLayoutEffect, useRef } from 'preact/hooks';
import { Clipboard } from '@capacitor/clipboard';
import { Svg } from './ui.jsx';
import { Px } from './regicons.jsx';
import { isNative } from './native.js';
import { showCaret, caretAt, isText, afterTouch } from './keyboard.js';

const PREF = 'ganka-teclado';
const touch = () => isNative || matchMedia('(pointer: coarse)').matches;
export const keyboardOn = () => touch() && localStorage.getItem(PREF) !== 'off';
export const setKeyboardOn = (v) => localStorage.setItem(PREF, v ? 'on' : 'off');

// data-celular: campo que sempre usa o teclado do celular (tela de entrar)
// data-tk: "email" ou "senha", que trocam emojis e acentos por @ e símbolos
const ours = (el) => !!el && (!el.readOnly || el.dataset.ganka) && !el.disabled && !('celular' in el.dataset) && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && /^(text|search|password)$/.test(el.type)));
const take = (el) => { el.dataset.ganka = '1'; el.readOnly = true; };
const release = (el) => { if (el.dataset.ganka) { delete el.dataset.ganka; el.readOnly = false; } };

const ACC = { a: 'áãâà', e: 'éê', i: 'í', o: 'óõô', u: 'úü', c: 'ç' };
const plain = (c) => c.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const EMO = ['❤️', '🥰', '😘', '😍', '🥺', '😂', '🤭', '😊', '😴', '😭', '🙈', '🔥', '✨', '🎉', '🌸', '🌙', '☀️', '🐱', '🐶', '🧸', '🍕', '🍫', '☕', '🎁', '💌', '💋', '🫶', '🤗', '👀', '🙏', '👍', '💪'];
const ABC = ['qwertyuiop', 'asdfghjklç', 'zxcvbnm'];
const SIMB = ['1234567890', '@#&*()-+/=', '_$%\'":!?'];
const DOM = ['@gmail.com', '@hotmail.com', '@outlook.com'];
const NUM = ['1234567890', '@#&*()-+/=', '"\':;!?%'];

// apaga um "caractere de verdade" (emoji conta como um só)
const lastLen = (s) => { const l = window.Intl && Intl.Segmenter ? [...new Intl.Segmenter('pt').segment(s)].map((x) => x.segment) : Array.from(s); return l.length ? l[l.length - 1].length : 0; };

export default function Teclado() {
  const [el, setEl] = useState(null);
  const [page, setPage] = useState('abc');
  const [shift, setShift] = useState(false);
  const [caps, setCaps] = useState(false); // dois toques no Aa: fica travado em maiúscula
  const box = useRef(), caret = useRef(), hold = useRef(), act = useRef();
  const lastAa = useRef(0);
  const fingers = useRef(new Map()); // dedo na tela -> tecla que ele apertou
  const [, redraw] = useState(0);
  const phone = useRef(null); // campo que pediu o teclado do celular

  useEffect(() => {
    // precisa ser avisado antes do foco, senão o teclado do celular sobe junto
    const prep = (e) => {
      const lab = e.target && e.target.closest && e.target.closest('label');
      const t = e.target && e.target.closest && (e.target.closest('input, textarea') || (lab && !e.target.closest('button') && lab.querySelector('input, textarea')));
      if (!ours(t)) return;
      if (phone.current === t || !keyboardOn()) release(t); else take(t);
    };
    const focus = (e) => {
      const t = e.target;
      // foi pra um botão: quem fecha é o blur, depois que o toque termina
      if (!isText(t)) return;
      if (!ours(t) || phone.current === t || !keyboardOn()) return setEl(null);
      take(t);
      // só abre depois que o toque acaba: a tela sobe, e o clique cairia em outro lugar
      setTimeout(() => { if (document.activeElement === t && t.dataset.ganka) { setEl(t); setPage('abc'); setCaps(false); setShift(sentence(t)); } }, 30);
    };
    const blur = (e) => {
      if (phone.current === e.target && !e.target.dataset.swap) phone.current = null;
      if (e.target.dataset) release(e.target);
      afterTouch(() => setEl((c) => (c && document.activeElement !== c ? null : c)));
    };
    document.addEventListener('pointerdown', prep, true);
    document.addEventListener('focusin', focus);
    document.addEventListener('focusout', blur);
    return () => { document.removeEventListener('pointerdown', prep, true); document.removeEventListener('focusin', focus); document.removeEventListener('focusout', blur); };
  }, []);

  // põe o cursor desenhado no lugar certo
  const place = () => {
    const c = caret.current;
    if (!c || !el || !el.isConnected) return;
    const r = el.getBoundingClientRect(), p = caretAt(el), h = Math.round(parseFloat(getComputedStyle(el).fontSize) * 1.35);
    const x = r.left + p.bx + p.x - el.scrollLeft, y = p.area ? r.top + p.by + p.y - el.scrollTop + (p.h - h) / 2 : r.top + (r.height - h) / 2;
    const seen = el.selectionStart === el.selectionEnd && x >= r.left && x <= r.right && y + h > r.top && y < r.bottom && y + h <= window.innerHeight - (box.current ? box.current.offsetHeight : 0);
    c.style.cssText = 'height:' + h + 'px;transform:translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px);' + (seen ? '' : 'display:none');
  };
  useLayoutEffect(place);

  useEffect(() => {
    if (!el) return;
    // a janelinha fechou com o campo dentro: o teclado sai junto
    const t = setInterval(() => { if (!el.isConnected) setEl(null); }, 250);
    const up = () => redraw((x) => x + 1);
    // a janelinha sobe deslizando e isso não avisa ninguém: o cursor confere o lugar do campo a cada quadro
    let raf, last = '';
    const follow = () => {
      const r = el.getBoundingClientRect(), now = [r.left, r.top, r.width, r.height, el.scrollTop, el.scrollLeft].join();
      if (now !== last) { last = now; place(); }
      raf = requestAnimationFrame(follow);
    };
    follow();
    // teclado de mesa ou bluetooth: o campo não escreve sozinho, então passa por aqui
    const keys = (e) => {
      if (e.target !== el || !e.isTrusted || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key === 'Backspace' ? 'del' : e.key === 'Enter' ? 'enter' : e.key.length === 1 ? '=' + e.key : '';
      if (k) { e.preventDefault(); act.current(k); }
    };
    document.addEventListener('selectionchange', up);
    document.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    document.addEventListener('keydown', keys);
    return () => {
      cancelAnimationFrame(raf); clearInterval(t); clearInterval(hold.current); fingers.current.clear();
      document.removeEventListener('selectionchange', up); document.removeEventListener('scroll', place, true); window.removeEventListener('resize', place); document.removeEventListener('keydown', keys);
    };
  }, [el]);

  // avisa a altura pra tela se ajeitar (keyboard.js)
  useLayoutEffect(() => { window.dispatchEvent(new CustomEvent('ganka-teclado', { detail: el && box.current ? box.current.offsetHeight : 0 })); }, [el, page]);

  if (!el) return null;

  const mode = el.getAttribute('inputmode'), numeric = mode === 'numeric' || mode === 'decimal', tipo = el.dataset.tk;
  const before = () => el.value.slice(0, el.selectionStart);
  const edit = (txt, s, e) => { el.setRangeText(txt, s, e, 'end'); el.dispatchEvent(new InputEvent('input', { bubbles: true })); showCaret(el); setShift(sentence(el)); redraw((x) => x + 1); };
  const put = (txt, back = 0) => {
    lastAa.current = 0; // Aa, letra, Aa não é toque duplo
    const s = Math.max(0, el.selectionStart - back), e = el.selectionEnd;
    if (el.maxLength > 0 && el.value.length - (e - s) + txt.length > el.maxLength) return;
    edit(txt, s, e);
  };
  const del = () => {
    const s = el.selectionStart, e = el.selectionEnd;
    if (s === e && !s) return;
    edit('', s === e ? s - lastLen(el.value.slice(0, s)) : s, e);
  };
  const enter = () => {
    if (el.tagName === 'TEXTAREA') return put('\n');
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    if (el.form) el.form.requestSubmit(); else el.blur();
  };
  const paste = async () => {
    try {
      let t = isNative ? (await Clipboard.read()).value : await navigator.clipboard.readText();
      if (el.tagName !== 'TEXTAREA') t = t.replace(/\s*\n\s*/g, ' ');
      if (el.maxLength > 0) t = t.slice(0, Math.max(0, el.maxLength - el.value.length + el.selectionEnd - el.selectionStart));
      if (t) put(t);
    } catch (e) { /* nada copiado, ou sem permissão */ }
  };
  const toPhone = () => {
    phone.current = el; el.dataset.swap = '1'; setEl(null);
    el.blur(); release(el); el.focus(); delete el.dataset.swap;
  };
  const upper = () => {
    const twice = Date.now() - lastAa.current < 350;
    lastAa.current = twice ? 0 : Date.now();
    if (caps) { setCaps(false); setShift(false); } else if (twice) { setCaps(true); setShift(true); } else setShift(!shift);
  };
  // letra que acabou de sair: oferece os acentos dela
  const last = before().slice(-1), base = last && plain(last).toLowerCase();
  const acc = !tipo && ACC[base] ? [base, ...ACC[base]].map((c) => (last === last.toLowerCase() ? c : c.toUpperCase())).filter((c) => c !== last) : null;

  // cada tecla tem um nome em data-k: "=x" escreve x, "~x" troca a última letra por x
  act.current = (k) => {
    if (k[0] === '=' && k.length > 1) put(k.slice(1));
    else if (k[0] === '~') put(k.slice(1), 1);
    else ({ del, enter, upper, paste, ok: () => el.blur(), 123: () => setPage(page === 'abc' ? '123' : 'abc'), emo: () => setPage(page === 'emo' ? 'abc' : 'emo') })[k]();
  };

  // Um dedo = uma tecla, na hora em que encosta. Toque torto vai pra tecla mais perto.
  const down = (e) => {
    e.preventDefault();
    if (e.target.closest('.tk-t') || fingers.current.has(e.pointerId)) return;
    let key = null, best = 20;
    for (const b of box.current.querySelectorAll('[data-k]')) {
      const r = b.getBoundingClientRect(), dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right), dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom), d = Math.hypot(dx, dy);
      if (d < best) { best = d; key = b; }
    }
    if (!key) return;
    fingers.current.set(e.pointerId, key);
    key.classList.add('down');
    act.current(key.dataset.k);
    clearInterval(hold.current);
    if (key.dataset.k === 'del') { let n = 0; hold.current = setInterval(() => { if (++n > 4) act.current('del'); }, 80); }
  };
  const lift = (e) => {
    const key = fingers.current.get(e.pointerId);
    if (!key) return;
    fingers.current.delete(e.pointerId);
    if (![...fingers.current.values()].includes(key)) key.classList.remove('down');
    if (key.dataset.k === 'del') clearInterval(hold.current);
  };
  // leitor de tela não encosta o dedo: ele manda só o clique
  const click = (e) => { const b = e.target.closest('[data-k]'); if (b && !e.detail && !e.pointerType) act.current(b.dataset.k); };

  const B = ({ k, cls = '', label, on, children }) => <button type="button" tabIndex={-1} class={'tk ' + cls} data-k={k} aria-label={label} aria-pressed={on == null ? undefined : on ? 'true' : 'false'}>{children}</button>;
  const key = (c) => { const v = (shift || caps) && page === 'abc' && !numeric ? c.toUpperCase() : c; return <button key={c} type="button" tabIndex={-1} class="tk let" data-k={'=' + v} data-v={v}>{v}</button>; };
  const back = B({ k: 'del', cls: 'alt w', label: 'Apagar', children: <Svg n="back" w={12} /> });
  const keep = (e) => e.preventDefault(); // o campo não perde o foco

  return (
    <>
      <span class="tk-caret" ref={caret} key={el.value + el.selectionStart} aria-hidden="true" />
      <div class="teclado" ref={box} role="group" aria-label="Teclado do Ganka" onMouseDown={keep} onPointerDown={down} onPointerUp={lift} onPointerCancel={lift} onClick={click} onContextMenu={keep}>
        <div class="tk-top">
          <div class="tk-sug">
            {tipo === 'email' && !el.value.includes('@') && DOM.map((d) => <button key={d} type="button" tabIndex={-1} class="tk-s tk-dom" data-k={'=' + d}>{d}</button>)}
            {numeric || tipo ? null : (acc || EMO.slice(0, 6)).map((c) => <button key={c} type="button" tabIndex={-1} class="tk-s" data-k={(acc ? '~' : '=') + c}>{c}</button>)}
          </div>
          <button class="tk-t" aria-label="Usar o teclado do celular" type="button" tabIndex={-1} onClick={toPhone}><Px n="teclado" w={20} /></button>
          <button class="tk-t" aria-label="Esconder teclado" type="button" tabIndex={-1} onClick={() => el.blur()}><Svg n="check" w={18} /></button>
        </div>
        {numeric ? (
          <div class="tk-num">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => key(String(n)))}
            {back}{key('0')}
            {mode === 'decimal' ? key(',') : B({ k: 'ok', cls: 'go', children: 'ok' })}
          </div>
        ) : page === 'emo' ? (
          <div class="tk-emo">{EMO.map((c) => <button key={c} type="button" tabIndex={-1} class="tk-s" data-k={'=' + c}>{c}</button>)}</div>
        ) : (page === 'abc' ? ABC : tipo ? SIMB : NUM).map((row, i) => (
          <div class="tk-row" key={page + i}>
            {i === 2 && (page === 'abc' ? B({ k: 'upper', cls: 'alt w' + (caps ? ' on caps' : shift ? ' on' : ''), label: caps ? 'Maiúsculas travadas' : 'Maiúscula', on: shift || caps, children: 'Aa' }) : B({ k: 'paste', cls: 'alt w sml', children: 'colar' }))}
            {(tipo ? row.replace('ç', '') : row).split('').map(key)}
            {i === 2 && back}
          </div>
        ))}
        {!numeric && (
          <div class="tk-row">
            {B({ k: '123', cls: 'alt w', children: page === 'abc' ? '123' : 'abc' })}
            {tipo ? key('@') : B({ k: 'emo', cls: 'alt' + (page === 'emo' ? ' on' : ''), label: 'Emojis', children: <Svg n="heart" w={16} /> })}
            {tipo !== 'email' && key(',')}
            {tipo === 'email' ? B({ k: '=.com', cls: 'space', children: '.com' }) : B({ k: '= ', cls: 'space', label: 'Espaço', children: 'Ganka' })}
            {key('.')}
            {page === 'emo' && B({ k: 'del', cls: 'alt', label: 'Apagar', children: <Svg n="back" w={12} /> })}
            {B({ k: 'enter', cls: 'go w', label: el.tagName === 'TEXTAREA' ? 'Nova linha' : 'Pronto', children: el.tagName === 'TEXTAREA' ? '↵' : 'ok' })}
          </div>
        )}
      </div>
    </>
  );
}

// começo de frase já vem com maiúscula, como no teclado do celular
function sentence(t) {
  if (t.getAttribute('autocapitalize') === 'none') return false;
  return /(^|[.!?…]\s+|\n)$/.test(t.value.slice(0, t.selectionStart));
}
