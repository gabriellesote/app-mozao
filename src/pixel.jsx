// src/pixel.jsx
// desenha pixel art a partir de texto: cada letra é uma cor, "." é vazio.
// contorno (k) e rosas (h, H) seguem o tema; as outras cores são do próprio desenho.
const C = { k: 'var(--deep)', h: 'var(--pk)', H: 'var(--pkl)', w: '#FFFFFF', y: '#FFD45C', o: '#F2A541', g: '#E0DADF', v: '#CDBBF2', V: '#8F6FD0', b: '#A9D8F5', B: '#5B9BD5',
  m: 'var(--strong)', e: '#E8455F', p: '#E05A86', P: '#F7B3C6', r: '#C21E4F', G: '#8FD6AE', n: '#C99068', N: '#8E5C3C', s: '#FFDCC2', c: 'currentColor' };

const cache = new Map();
function runs(rows) {
  if (cache.has(rows)) return cache.get(rows);
  const list = typeof rows === 'string' ? rows.split('/') : rows, out = [];
  list.forEach((row, y) => { for (let x = 0; x < row.length;) { let e = x + 1; while (e < row.length && row[e] === row[x]) e++; if (row[x] !== '.') out.push([x, y, e - x, row[x]]); x = e; } });
  const w = Math.max(...list.map((l) => l.length)), h = list.length;
  // meio do que está pintado de verdade: é ele que fica no centro, não a folha com as sobras vazias
  const cx = (Math.min(...out.map((o) => o[0])) + Math.max(...out.map((o) => o[0] + o[2]))) / 2, cy = (out[0][1] + out[out.length - 1][1] + 1) / 2;
  const r = { out, w, h, cx, cy };
  cache.set(rows, r);
  return r;
}
// square: cabe num quadrado w × w. Sem square: largura w e altura na proporção do desenho
export function Grid({ rows, w = 24, square, colors }) {
  const { out, w: gw, h: gh, cx, cy } = runs(rows), vw = square ? Math.max(gw, gh) : gw, vh = square ? vw : gh;
  return (
    <svg class="pix" width={w} height={square ? w : Math.round((w * gh) / gw)} viewBox={`${cx - vw / 2} ${cy - vh / 2} ${vw} ${vh}`}
      shape-rendering="crispEdges" aria-hidden="true" style={{ flex: 'none', display: 'block' }}>
      {out.map(([x, y, l, c], i) => <rect key={i} x={x} y={y} width={l} height="1" fill={(colors && colors[c]) || C[c]} />)}
    </svg>
  );
}
