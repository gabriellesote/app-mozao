// scripts/gera-bichos.mjs
// Desenha os bichinhos (src/bichos.jsx) como ícones de notificação do Android. Rode de novo se mudar um bichinho ou cor.
//   ic_bicho_<bicho>.xml      silhueta, pro alto da tela (o Android só aceita uma cor)
//   bicho_<bicho>_<cor>.png   colorido, dentro da notificação
import fs from 'node:fs';
import zlib from 'node:zlib';

const src = fs.readFileSync(new URL('../src/bichos.jsx', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const pega = (n) => new Function('return ' + src.match(new RegExp('export const ' + n + ' = (\\{[\\s\\S]*?\\n\\});'))[1])();
const BICHOS = pega('BICHOS'), CORES = pega('CORES'), RES = new URL('../android/app/src/main/res/', import.meta.url);
fs.mkdirSync(new URL('drawable-nodpi/', RES), { recursive: true });

function png(w, h, px) {
  const crc = (b) => { let c = ~0; for (const x of b) { c ^= x; for (let i = 0; i < 8; i++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0); } return ~c >>> 0; };
  const parte = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(8); o.writeUInt32BE(d.length, 0); const c = Buffer.alloc(4); c.writeUInt32BE(crc(b)); return Buffer.concat([o.subarray(0, 4), b, c]); };
  const cab = Buffer.alloc(13); cab.writeUInt32BE(w, 0); cab.writeUInt32BE(h, 4); cab[8] = 8; cab[9] = 2;
  const cru = Buffer.alloc(h * (w * 3 + 1));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = parseInt(px(x, y).slice(1), 16), i = y * (w * 3 + 1) + 1 + x * 3; cru[i] = c >> 16; cru[i + 1] = (c >> 8) & 255; cru[i + 2] = c & 255; }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), parte('IHDR', cab), parte('IDAT', zlib.deflateSync(cru, { level: 9 })), parte('IEND', Buffer.alloc(0))]);
}

for (const [nome, txt] of Object.entries(BICHOS)) {
  const g = txt.split('/'), W = g[0].length, H = g.length, em = (x, y) => (g[y] || '')[x] || '.';
  // contorno = os "k" ligados à borda; os que sobram são olhos e nariz, e viram furinhos
  const fora = new Set(), fila = [];
  const poe = (x, y) => { const k = x + ',' + y; if (em(x, y) === 'k' && !fora.has(k)) { fora.add(k); fila.push([x, y]); } };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!x || !y || x === W - 1 || y === H - 1 || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => em(x + a, y + b) === '.')) poe(x, y);
  while (fila.length) { const [x, y] = fila.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) poe(x + a, y + b); }
  const furo = (x, y) => (em(x, y) === 'k' && !fora.has(x + ',' + y)) || (nome === 'panda' && em(x, y) === 'd' && y > 3);
  const cx = (24 - W * 2) / 2, cy = (24 - H * 2) / 2; let d = '';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (em(x, y) !== '.' && !furo(x, y)) { let n = 1; while (x + n < W && em(x + n, y) !== '.' && !furo(x + n, y)) n++; d += `M${cx + x * 2},${cy + y * 2}h${n * 2}v2h-${n * 2}z`; x += n - 1; }
  fs.writeFileSync(new URL(`drawable/ic_bicho_${nome}.xml`, RES), `<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">\n    <path android:fillColor="#FFFFFFFF" android:pathData="${d}" />\n</vector>\n`);
  const L = 192, c = 14, ox = (L - W * c) / 2, oy = (L - H * c) / 2;
  for (const [cor, [f, dd]] of Object.entries(CORES)) {
    const tinta = { k: '#4A2737', f, d: dd, w: '#FFFFFF', H: '#F3A6BF' };
    fs.writeFileSync(new URL(`drawable-nodpi/bicho_${nome}_${cor}.png`, RES), png(L, L, (x, y) => tinta[em(Math.floor((x - ox) / c), Math.floor((y - oy) / c))] || '#FFE3EC'));
  }
}
console.log('bichinhos prontos');
