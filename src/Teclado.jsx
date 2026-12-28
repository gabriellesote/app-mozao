// src/Teclado.jsx
// Teclado do Ganka, nas cores do tema. O Android não deixa um app pintar o teclado do celular,
// então os campos de texto abrem este aqui. E-mail e senha continuam no do celular (preenchimento automático).
import { useState, useEffect, useLayoutEffect, useRef } from 'preact/hooks';
import { Svg } from './ui.jsx';
import { Px } from './regicons.jsx';
import { isNative } from './native.js';
import { showCaret, isText, afterTouch } from './keyboard.js';

const PREF = 'ganka-teclado';
const touch = () => isNative || matchMedia('(pointer: coarse)').matches;
export const keyboardOn = () => touch() && localStorage.getItem(PREF) !== 'off';
export const setKeyboardOn = (v) => localStorage.setItem(PREF, v ? 'on' : 'off');

const ours = (el) => !!el && !el.readOnly && !el.disabled && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && /^(text|search)$/.test(el.type)));
const ACC = { a: 'áãâà', e: 'éê', i: 'í', o: 'óõô', u: 'úü', c: 'ç' };
const plain = (c) => c.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const EMO = ['❤️', '🥰', '😘', '😍', '🥺', '😂', '🤭', '😊', '😴', '😭', '🙈', '🔥', '✨', '🎉', '🌸', '🌙', '☀️', '🐱', '🐶', '🧸', '🍕', '🍫', '☕', '🎁', '💌', '💋', '🫶', '🤗', '👀', '🙏', '👍', '💪'];
const ABC = ['qwertyuiop', 'asdfghjklç', 'zxcvbnm'];
const NUM = ['1234567890', '@#&*()-+/=', '"\':;!?%'];

// apaga um "caractere de verdade" (emoji conta como um só)
const lastLen = (s) => { const l = window.Intl && Intl.Segmenter ? [...new Intl.Segmenter('pt').segment(s)].map((x) => x.segment) : Array.from(s); return l.length ? l[l.length - 1].length : 0; };

export default function Teclado() {
  const [el, setEl] = useState(null);
  const [page, setPage] = useState('abc');
  const [shift, setShift] = useState(false);
  const [caps, setCaps] = useState(false); // dois toques no Aa: fica travado em maiúscula
  const box = useRef();
  const lastAa = useRef(0);
  const [, redraw] = useState(0);
  const phone = useRef(null); // campo que pediu o teclado do celular
  const orig = useRef(new WeakMap());
  const hold = useRef();

  useEffect(() => {
    // precisa ser avisado antes do foco, senão o teclado do celular sobe junto
    const prep = (e) => {
      const t = e.target && e.target.closest && (e.target.closest('input, textarea') || (e.target.closest('label') && e.target.closest('label').querySelector('input, textarea')));
      if (!ours(t) || phone.current === t || !keyboardOn()) return;
      if (!orig.current.has(t)) orig.current.set(t, t.getAttribute('inputmode') || '');
      t.setAttribute('inputmode', 'none');
    };
    const focus = (e) => {
      const t = e.target;
      // foi pra um botão: quem fecha é o blur, depois que o toque termina
      if (!isText(t)) return;
      if (!ours(t) || phone.current === t || !keyboardOn()) return setEl(null);
      prep(e); setEl(t); setPage('abc'); setCaps(false); setShift(sentence(t));
    };
    const blur = (e) => { if (phone.current === e.target && !e.target.dataset.swap) { phone.current = null; restore(e.target); } afterTouch(() => setEl((c) => (c && document.activeElement !== c ? null : c))); };
    document.addEventListener('pointerdown', prep, true);
    document.addEventListener('focusin', focus);
    document.addEventListener('focusout', blur);
    return () => { document.removeEventListener('pointerdown', prep, true); document.removeEventListener('focusin', focus); document.removeEventListener('focusout', blur); };
  }, []);

  // a janelinha fechou com o campo dentro: o teclado sai junto
  useEffect(() => {
    if (!el) return;
    const t = setInterval(() => { if (!el.isConnected) setEl(null); }, 250);
    const up = () => redraw((x) => x + 1);
    document.addEventListener('selectionchange', up);
    return () => { clearInterval(t); clearInterval(hold.current); document.removeEventListener('selectionchange', up); };
  }, [el]);

  // avisa a altura pra tela se ajeitar (keyboard.js)
  useLayoutEffect(() => { window.dispatchEvent(new CustomEvent('ganka-teclado', { detail: el && box.current ? box.current.offsetHeight : 0 })); }, [el, page]);

  const restore = (t) => { const v = orig.current.get(t); if (v) t.setAttribute('inputmode', v); else t.removeAttribute('inputmode'); };
  if (!el) return null;

  const numeric = orig.current.get(el) === 'numeric';
  const before = () => el.value.slice(0, el.selectionStart);
  const fire = () => { el.dispatchEvent(new InputEvent('input', { bubbles: true })); showCaret(el); redraw((x) => x + 1); };
  const put = (txt, back = 0) => {
    lastAa.current = 0; // Aa, letra, Aa não é toque duplo
    const s = Math.max(0, el.selectionStart - back), e = el.selectionEnd;
    if (el.maxLength > 0 && el.value.length - (e - s) + txt.length > el.maxLength) return;
    el.setRangeText(txt, s, e, 'end'); fire();
    setShift(sentence(el));
  };
  const del = () => {
    const s = el.selectionStart, e = el.selectionEnd;
    if (s === e && !s) return;
    el.setRangeText('', s === e ? s - lastLen(el.value.slice(0, s)) : s, e, 'end'); fire();
    setShift(sentence(el));
  };
  const enter = () => {
    if (el.tagName === 'TEXTAREA') return put('\n');
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    if (el.form) el.form.requestSubmit(); else el.blur();
  };
  const toPhone = () => {
    phone.current = el; el.dataset.swap = '1'; restore(el); setEl(null);
    el.blur(); el.focus(); delete el.dataset.swap;
  };
  const upper = () => {
    const twice = Date.now() - lastAa.current < 350;
    lastAa.current = twice ? 0 : Date.now();
    if (caps) { setCaps(false); setShift(false); } else if (twice) { setCaps(true); setShift(true); } else setShift(!shift);
  };
  // pointerdown + preventDefault: a tecla responde na hora e o campo não perde o foco
  const on = (fn) => ({ type: 'button', tabIndex: -1, onMouseDown: (e) => e.preventDefault(), onPointerDown: (e) => { e.preventDefault(); fn(); } });
  const holdDel = { ...on(() => { del(); clearInterval(hold.current); let n = 0; hold.current = setInterval(() => { if (++n > 4) del(); }, 80); }),
    onPointerUp: () => clearInterval(hold.current), onPointerLeave: () => clearInterval(hold.current), onPointerCancel: () => clearInterval(hold.current) };
  const key = (c) => { const v = (shift || caps) && page === 'abc' ? c.toUpperCase() : c; return <button key={c} class="tk" {...on(() => put(v))}>{v}</button>; };

  // letra que acabou de sair: oferece os acentos dela
  const last = before().slice(-1), base = last && plain(last).toLowerCase();
  const acc = ACC[base] ? [base, ...ACC[base]].map((c) => (last === last.toLowerCase() ? c : c.toUpperCase())).filter((c) => c !== last) : null;

  return (
    <div class="teclado" ref={box} role="group" aria-label="Teclado do Ganka" onMouseDown={(e) => e.preventDefault()}>
      <div class="tk-top">
        <div class="tk-sug">
          {numeric ? null : (acc || EMO.slice(0, 6)).map((c) => <button key={c} class="tk-s" {...on(() => put(c, acc ? 1 : 0))}>{c}</button>)}
        </div>
        <button class="tk-t" aria-label="Usar o teclado do celular" type="button" tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onClick={toPhone}><Px n="teclado" w={20} /></button>
        <button class="tk-t" aria-label="Esconder teclado" type="button" tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onClick={() => el.blur()}><Svg n="check" w={18} /></button>
      </div>
      {numeric ? (
        <div class="tk-num">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => key(String(n)))}
          <button class="tk alt" aria-label="Apagar" {...holdDel}><Svg n="back" w={12} /></button>{key('0')}
          <button class="tk go" {...on(() => el.blur())}>ok</button>
        </div>
      ) : page === 'emo' ? (
        <div class="tk-emo">{EMO.map((c) => <button key={c} class="tk-s" {...on(() => put(c))}>{c}</button>)}</div>
      ) : (page === 'abc' ? ABC : NUM).map((row, i) => (
        <div class="tk-row" key={i}>
          {i === 2 && (page === 'abc' ? <button class={'tk alt w' + (caps ? ' on caps' : shift ? ' on' : '')} aria-label={caps ? 'Maiúsculas travadas' : 'Maiúscula'} aria-pressed={shift || caps ? 'true' : 'false'} {...on(upper)}>Aa</button> : null)}
          {row.split('').map(key)}
          {i === 2 && <button class="tk alt w" aria-label="Apagar" {...holdDel}><Svg n="back" w={12} /></button>}
        </div>
      ))}
      {!numeric && (
        <div class="tk-row">
          <button class="tk alt w" {...on(() => setPage(page === 'abc' ? '123' : 'abc'))}>{page === 'abc' ? '123' : 'abc'}</button>
          <button class={'tk alt' + (page === 'emo' ? ' on' : '')} aria-label="Emojis" {...on(() => setPage(page === 'emo' ? 'abc' : 'emo'))}><Svg n="heart" w={16} /></button>
          {key(',')}
          <button class="tk space" aria-label="Espaço" {...on(() => put(' '))}>Ganka</button>
          {key('.')}
          {page === 'emo' && <button class="tk alt" aria-label="Apagar" {...holdDel}><Svg n="back" w={12} /></button>}
          <button class="tk go w" aria-label={el.tagName === 'TEXTAREA' ? 'Nova linha' : 'Pronto'} {...on(enter)}>{el.tagName === 'TEXTAREA' ? '↵' : 'ok'}</button>
        </div>
      )}
    </div>
  );
}

// começo de frase já vem com maiúscula, como no teclado do celular
function sentence(t) {
  if (t.getAttribute('autocapitalize') === 'none') return false;
  return /(^|[.!?…]\s+|\n)$/.test(t.value.slice(0, t.selectionStart));
}
