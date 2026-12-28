// src/ui.jsx
// pecinhas visuais reaproveitadas em todas as telas
import { useEffect, useRef, useState } from 'preact/hooks';
import ICONES from './icones.js';
import { Grid } from './pixel.jsx';
import { Bicho, bichoDe } from './bichos.jsx';
import { afterTouch } from './keyboard.js';
import { maskDate, parseDateBR, dateBR } from './util.js';

export const Pix = ({ src, w = 24 }) => <Grid rows={ICONES[src]} w={w} />;

// selecionado: caixinha com check, em pixel art
const CHECK = '..kkkkkkk../.kmmmmmmmk./kmmmmmmmmmk/kmmmmmmmwmk/kmmmmmmwwmk/kmwmmmwwmmk/kmwwmwwmmmk/kmmwwwmmmmk/kmmmwmmmmmk/.kmmmmmmmk./..kkkkkkk..';
const VAZIO = { m: '#fff', w: '#fff', k: 'var(--strong)' };
export const Check = ({ w = 22, off }) => <Grid rows={CHECK} w={w} colors={off ? VAZIO : undefined} />;
export const Marcado = () => <span class="ok-dot"><Check /></span>;

const P = {
  heart: ['0 0 9 8', 'M1 0h3v1h-3ZM5 0h3v1h-3ZM0 1h9v1h-9ZM0 2h9v1h-9ZM0 3h9v1h-9ZM1 4h7v1h-7ZM2 5h5v1h-5ZM3 6h3v1h-3ZM4 7h1v1h-1Z'],
  back: ['0 0 5 7', 'M3 0h2v1h-2ZM2 1h2v1h-2ZM1 2h2v1h-2ZM0 3h2v1h-2ZM1 4h2v1h-2ZM2 5h2v1h-2ZM3 6h2v1h-2Z'],
  next: ['0 0 5 7', 'M0 0h2v1h-2ZM1 1h2v1h-2ZM2 2h2v1h-2ZM3 3h2v1h-2ZM2 4h2v1h-2ZM1 5h2v1h-2ZM0 6h2v1h-2Z'],
  x: ['0 0 7 5', 'M0 0h2v1h-2ZM5 0h2v1h-2ZM1 1h2v1h-2ZM4 1h2v1h-2ZM2 2h3v1h-3ZM1 3h2v1h-2ZM4 3h2v1h-2ZM0 4h2v1h-2ZM5 4h2v1h-2Z'],
  check: ['0 0 9 6', 'M7 0h2v1h-2ZM6 1h2v1h-2ZM0 2h2v1h-2ZM5 2h2v1h-2ZM1 3h2v1h-2ZM4 3h2v1h-2ZM2 4h3v1h-3ZM3 5h1v1h-1Z'],
  plus: ['0 0 6 6', 'M2 0h2v1h-2ZM2 1h2v1h-2ZM0 2h6v1h-6ZM0 3h6v1h-6ZM2 4h2v1h-2ZM2 5h2v1h-2Z'],
  lock: ['0 0 8 7', 'M2 0h4v1h-4ZM1 1h1v1h-1ZM6 1h1v1h-1ZM1 2h1v1h-1ZM6 2h1v1h-1ZM0 3h8v1h-8ZM0 4h3v1h-3ZM5 4h3v1h-3ZM0 5h3v1h-3ZM5 5h3v1h-3ZM0 6h8v1h-8Z'],
  star: ['0 0 9 7', 'M4 0h1v1h-1ZM3 1h3v1h-3ZM0 2h9v1h-9ZM1 3h7v1h-7ZM2 4h5v1h-5ZM1 5h3v1h-3ZM5 5h3v1h-3ZM1 6h1v1h-1ZM7 6h1v1h-1Z'],
  bell: ['0 0 8 6', 'M3 0h2v1h-2ZM2 1h4v1h-4ZM1 2h6v1h-6ZM1 3h6v1h-6ZM0 4h8v1h-8ZM3 5h2v1h-2Z'],
  cake: ['0 0 6 5', 'M2 0h1v1h-1ZM0 1h6v1h-6ZM0 2h1v1h-1ZM2 2h1v1h-1ZM4 2h1v1h-1ZM0 3h6v1h-6ZM0 4h6v1h-6Z'],
  drop: ['0 0 5 5', 'M2 0h1v1h-1ZM1 1h3v1h-3ZM0 2h5v1h-5ZM0 3h5v1h-5ZM1 4h3v1h-3Z'],
  home: ['0 0 9 9', 'M4 0h1v1h-1ZM3 1h3v1h-3ZM2 2h5v1h-5ZM1 3h7v1h-7ZM0 4h9v1h-9ZM1 5h2v1h-2ZM6 5h2v1h-2ZM1 6h2v1h-2ZM4 6h1v1h-1ZM6 6h2v1h-2ZM1 7h2v1h-2ZM4 7h1v1h-1ZM6 7h2v1h-2ZM1 8h7v1h-7Z'],
  cup: ['0 0 9 9', 'M0 0h9v1h-9ZM0 1h1v1h-1ZM2 1h5v1h-5ZM8 1h1v1h-1ZM0 2h1v1h-1ZM2 2h5v1h-5ZM8 2h1v1h-1ZM1 3h7v1h-7ZM2 4h5v1h-5ZM3 5h3v1h-3ZM4 6h1v1h-1ZM3 7h3v1h-3ZM2 8h5v1h-5Z'],
  cal: ['0 0 9 9', 'M1 0h1v1h-1ZM7 0h1v1h-1ZM0 1h9v1h-9ZM0 2h1v1h-1ZM8 2h1v1h-1ZM0 3h9v1h-9ZM0 4h1v1h-1ZM2 4h1v1h-1ZM4 4h1v1h-1ZM6 4h1v1h-1ZM8 4h1v1h-1ZM0 5h1v1h-1ZM8 5h1v1h-1ZM0 6h1v1h-1ZM2 6h1v1h-1ZM4 6h1v1h-1ZM6 6h3v1h-3ZM0 7h1v1h-1ZM6 7h3v1h-3ZM0 8h9v1h-9Z'],
  grid: ['0 0 9 9', 'M0 0h4v1h-4ZM5 0h4v1h-4ZM0 1h1v1h-1ZM3 1h1v1h-1ZM5 1h1v1h-1ZM8 1h1v1h-1ZM0 2h1v1h-1ZM3 2h1v1h-1ZM5 2h1v1h-1ZM8 2h1v1h-1ZM0 3h4v1h-4ZM5 3h4v1h-4ZM0 5h4v1h-4ZM5 5h4v1h-4ZM0 6h1v1h-1ZM3 6h1v1h-1ZM5 6h1v1h-1ZM8 6h1v1h-1ZM0 7h1v1h-1ZM3 7h1v1h-1ZM5 7h1v1h-1ZM8 7h1v1h-1ZM0 8h4v1h-4ZM5 8h4v1h-4Z']
};
export function Svg({ n, w = 16, h, color = 'currentColor', cls }) {
  const [vb, d] = P[n];
  const [, , vw, vh] = vb.split(' ').map(Number);
  return (
    <svg class={cls} width={w} height={h || Math.round((w * vh) / vw)} viewBox={vb} shape-rendering="crispEdges" aria-hidden="true">
      <path d={d} fill={color} />
    </svg>
  );
}

// nuvenzinhas e estrelinhas do fundo
export function Sky() {
  const cloud = (l, t, w, o) => (
    <svg style={{ position: 'absolute', left: l, top: t, opacity: o }} width={w} height={w / 4} viewBox="0 0 12 3" shape-rendering="crispEdges" aria-hidden="true">
      <rect x="3" y="0" width="3" height="1" fill="#fff" /><rect x="1" y="1" width="7" height="1" fill="#fff" />
      <rect x="9" y="1" width="2" height="1" fill="#fff" /><rect x="0" y="2" width="12" height="1" fill="#fff" />
    </svg>
  );
  const star = (l, t, s, delay, white) => (
    <span class="tw" style={{ position: 'absolute', left: l, top: t, width: s, height: s, background: white ? '#fff' : '#FFE27A',
      boxShadow: white ? 'none' : '0 0 0 3px rgba(255,226,122,.45), 0 0 18px rgba(255,226,122,.8)', animationDelay: delay + 's' }} />
  );
  return (
    <div aria-hidden="true" style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 0 }}>
      {cloud('5%', '9%', 72, 0.9)}{cloud('64%', '5%', 40, 0.8)}{cloud('74%', '30%', 72, 0.7)}{cloud('-5%', '50%', 60, 0.6)}
      {cloud('67%', '66%', 48, 0.75)}{cloud('10%', '83%', 72, 0.6)}
      {star('85%', '13%', 14, 0)}{star('90%', '18%', 8, 0.8)}{star('7%', '39%', 10, 1.4)}
      {star('30%', '18%', 4, 0.2, 1)}{star('51%', '38%', 4, 1.1, 1)}{star('15%', '62%', 4, 0.6, 1)}{star('87%', '56%', 4, 1.7, 1)}{star('46%', '76%', 4, 0.9, 1)}
      <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.14) 0 1px, transparent 1px 3px)' }} />
    </div>
  );
}

export function Sheet({ title, onClose, children }) {
  const closeRef = useRef(onClose), bg = useRef(false); // bg: o toque começou no fundo escuro
  closeRef.current = onClose;
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && closeRef.current();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);
  return (
    <div class="sheet-bg" onPointerDown={(e) => { bg.current = e.target === e.currentTarget; }} onClick={(e) => e.target === e.currentTarget && bg.current && onClose()}>
      <div class="sheet" role="dialog" aria-modal="true" aria-label={title}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <span class="h" style={{ fontSize: 20, fontWeight: 700 }}>{title}</span>
          <button class="icon-btn" aria-label="Fechar" onClick={onClose}><Svg n="x" w={14} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

// data digitada com as barras entrando sozinhas (dd/mm/aaaa)
export const DateInput = ({ value, onValue, ...rest }) => (
  <input class="input" type="text" inputMode="numeric" autocomplete="off" placeholder="dd/mm/aaaa" maxLength={10} {...rest}
    onFocus={(e) => { const t = e.target, v = t.value; if (v) afterTouch(() => { if (document.activeElement === t && t.value === v) t.select(); }, 0); }}
    value={value} onInput={(e) => {
      // mexeu no meio da data: o cursor continua onde estava, contando só os números
      const t = e.target, n = t.value.slice(0, t.selectionStart).replace(/\D/g, '').length, end = t.selectionStart === t.value.length, v = maskDate(t.value);
      t.value = v;
      let p = 0;
      for (let i = 0; i < n && p < v.length; p++) if (/\d/.test(v[p])) i++;
      if (end) p = v.length;
      t.setSelectionRange(p, p);
      onValue(v);
    }} />
);

// igual ao DateInput, mas conversa em AAAA-MM-DD: '' = vazio, null = data que não existe
export function DateField({ value, onPick, ...rest }) {
  const [t, setT] = useState(dateBR(value));
  return <DateInput {...rest} value={t} onValue={(v) => { setT(v); onPick(v ? parseDateBR(v) : ''); }} />;
}

export const Exp = ({ open, children }) => <div class={'exp' + (open ? ' open' : '')} style={{ position: 'relative' }}>{children}</div>;

export const Switch = ({ on, onClick, label }) => (
  <button class={'switch' + (on ? ' on' : '')} role="switch" aria-checked={on ? 'true' : 'false'} aria-label={label} onClick={onClick}><span /></button>
);

export function Seg({ items, value, onPick }) {
  return (
    <div class="seg" style={{ '--n': items.length }}>
      {items.map(([v, l]) => <button key={v} class={value === v ? 'on' : ''} aria-pressed={value === v ? 'true' : 'false'} onClick={() => onPick(v)}>{l}</button>)}
    </div>
  );
}

// o bichinho da pessoa (ou a foto, pra quem já tinha uma antes)
export function Avatar({ person, size = 44, ring }) {
  const st = { width: size, height: size, flex: 'none', borderRadius: '50%', background: 'var(--soft)', display: 'flex',
    alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: ring ? '4px solid #fff' : 'none' };
  if (person && person.photo) return <span style={st}><img src={person.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></span>;
  return <span style={st}><Bicho de={bichoDe(person)} w={Math.round(size * 0.62)} /></span>;
}

const NUVEM = '....aaaaa........./...awwwwwa.aaaa.../..awwwwwwwawwwwa../.aawwwwwwwwwwwwwa./awwwwwwwwwwwwwwwwa/awwwwkwwwwwwkwwwwa/awwwwkwwwwwwkwwwwa/awwccwwwwmwwwccwwa/awwwwwwwmmmwwwwwwa/.awwwwwwwwwwwwwwa./..aaaaaaaaaaaaaa../....ssss..ssss....';
const NUVEM_COR = { a: 'var(--accent)', c: 'var(--pkl)', m: 'var(--strong)', s: 'var(--soft)' };
export const Nuvem = ({ w = 72 }) => <Grid rows={NUVEM} w={w} colors={NUVEM_COR} />;
// quem fica no canto da tela: a nuvem ou o bichinho que o par escolheu
export function Mascote({ me, partner }) {
  const par = me.mascote === 'par' && partner;
  return (
    <span class="float mascote" aria-hidden="true" style={{ position: 'absolute', right: 20, top: 'calc(' + (par ? 12 : 18) + 'px + var(--safe-top))' }}>
      {par ? <Bicho de={bichoDe(partner)} w={60} /> : <Nuvem />}
    </span>
  );
}

export function Empty({ icon, text }) {
  return (
    <div class="card-flat" style={{ padding: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, textAlign: 'center' }}>
      {icon && <Pix src={icon} w={34} />}
      <span style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.45 }}>{text}</span>
    </div>
  );
}

// reduz uma foto pra caber no banco grátis (JPEG ~ até 900px)
export function shrinkImage(file, max = 900, quality = 0.72) {
  return new Promise((res, rej) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg', quality));
    };
    img.onerror = rej;
    img.src = url;
  });
}
