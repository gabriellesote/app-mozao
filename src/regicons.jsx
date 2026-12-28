// src/regicons.jsx
// ícones em pixel art do registro do dia, desenhados aqui mesmo (cada letra é uma cor)
const C = { k: '#4A2C3A', p: '#E05A86', P: '#F7B3C6', w: '#FFFFFF', y: '#FFD45C', o: '#F2A541', b: '#A9D8F5', B: '#5B9BD5', v: '#CDBBF2', V: '#8F6FD0',
  r: '#C21E4F', g: '#E0DADF', G: '#8FD6AE', n: '#C08A5A', s: '#FFDCC2', c: 'currentColor' };

// carinha redonda 11x11: cor + desenho de olhos e boca (linhas 3 a 8, colunas 1 a 9)
const HEAD = ['...kkkkk...', '.kkfffffkk.', '.kfffffffk.', 'kfffffffffk', 'kfffffffffk', 'kfffffffffk', 'kfffffffffk', 'kfffffffffk', '.kfffffffk.', '.kkfffffkk.', '...kkkkk...'];
const face = (f, feat, f2) => HEAD.map((row, y) => row.split('').map((ch, x) => {
  const o = y >= 3 && y <= 8 && x >= 1 && x <= 9 ? (feat[y - 3] || '')[x - 1] : '.';
  if (o && o !== '.') return o;
  return ch === 'f' ? (f2 && x > 5 ? f2 : f) : ch;
}).join(''));

const G = {
  // humor
  calma: face('G', ['.........', '.kk...kk.', '.........', 'P.......P', '..k...k..', '...kkk...']),
  feliz: face('y', ['..k...k..', '..k...k..', '.........', 'p.k...k.p', '...kkk...', '.........']),
  energia: ['.....kkkkk.', '....kyyyk..', '...kyyyk...', '..kyyykkkk.', '.kyyyyyyk..', '.kkkkyyk...', '...kyyk....', '...kyk.....', '..kyk......', '..kk.......'],
  alegre: face('y', ['.kk...kk.', 'k..k.k..k', '.........', 'p.kkkkk.p', '..kpppk..', '...kkk...']),
  mudanca: face('y', ['..k...k..', '..k...k..', '........B', '.....kk.B', '.k..k..k.', '..kk.....'], 'b'),
  irritada: face('p', ['.k.....k.', '..k...k..', '..k...k..', '.........', '...kkk...', '..k...k..']),
  triste: face('b', ['.........', '..k...k..', '..k...k..', '.B.......', '.B.kkk...', '..k...k..']),
  ansiosa: face('v', ['.ww...ww.', '.wk...kw.', '.........', '.........', '.k.k.k.k.', '..k.k.k..']),
  desanimada: face('v', ['.........', '.kkk.kkk.', '..k...k..', '.........', '...kkkk..', '..k......']),
  sensivel: face('P', ['..k...k..', '.wk...kw.', '.B.....B.', '.B.....B.', '...k.k...', '....k....']),
  bateria: ['..........', '.kkkkkkkk.', '.kwwwwwwkk', '.kpwwwwwkk', '.kpwwwwwkk', '.kpwwwwwkk', '.kwwwwwwkk', '.kkkkkkkk.'],
  apatica: face('g', ['.........', '..k...k..', '..k...k..', '.........', '..kkkkk..', '.........']),
  confusa: face('o', ['.kk...k..', '.kk......', '......k..', '.........', '..kk..k..', '....kk...']),
  nuvem: ['...kkkk....', '..kggggkk..', '.kgggggggk.', 'kgggggggggk', 'kgggggggggk', '.kkkkkkkkk.', '..B..B..B..', '.B..B..B...', '...........', '..B..B..B..'],
  // corpo
  tudobem: ['.kk...kk.', 'kGGk.kGGk', 'kGGGkGGGk', 'kGGGGGwGk', 'kGGGGwGGk', '.kwGwGGk.', '..kwGGk..', '...kGk...', '....k....'],
  cabeca: ['r....r....r', '.r...r...r.', '...kkkkk...', '.kkssssskk.', '.ksssssssk.', 'kskkssskksk', 'ksssssssssk', 'ksssssssssk', '.ksskkkssk.', '.kkssssskk.', '...kkkkk...'],
  fadiga: ['......kkkkk', '.........k.', '.VVVV...k..', '....V..k...', '...V..kkkkk', '..V........', '.VVVV......', '...........', '.....vvv...', '......v....', '.....vvv...'],
  lua: ['....kkk....', '..kkyyk....', '.kyyyk.....', '.kyyk....v.', 'kyyyk...vwv', 'kyyyk....v.', 'kyyyyk....k', '.kyyyykkkyk', '.kyyyyyyyk.', '..kkyyykk..', '....kkk....'],
  acne: face('s', ['..k...k..', '..k...k.r', 'r........', '.......r.', 'r.kkkkk..', '......r..']),
  costas: ['...kkkkk...', '...ksssk...', '.kkksssskk.', 'kssssgssssk', 'kskssgssksk', 'kskssrssksk', 'kskrrrrrksk', 'kskssrssksk', '.kkssgsskk.', '..ksssssk..', '..kkkkkkk..'],
  nausea: face('G', ['.k.k.k.k.', '..k...k..', '.k.k.k.k.', '.........', '..k.k.k..', '...k.k...']),
  doce: ['.....r.....', '...kkkkk...', '..kPPwPPk..', '.kPPPPPwPk.', 'kPwPPPPPPPk', 'kPPPPwPPPPk', '.kkkkkkkkk.', '..kononok..', '..kononok..', '...kkkkk...'],
  inchaco: ['...kkkkk...', '..kPPPPPk..', '.kPwwPPPPk.', '.kPwPPPPPk.', '.kPPPPPPPk.', '.kPPPPPPPk.', '..kPPPPPk..', '...kkPkk...', '.....k.....', '....k......', '.....k.....'],
  colica: ['kkk.....kkk', 'kPPkkkkkPPk', '.kkPPPPPkk.', 'kk.kPPPk.kk', 'kwkkPPPkkwk', 'kk.kPrPk.kk', '...kPrPk...', '....kPk....', '....kPk....', '....kkk....'],
  sutia: ['.k.......k.', '.k.......k.', '.kk.....kk.', 'kPPk...kPPk', 'kPPPk.kPPPk', 'kPwPPkPPwPk', 'kPPPPkPPPPk', '.kPPk.kPPk.', '..kk...kk..'],
  barriga: ['.kk.....kk.', '.ksk...ksk.', '..ksssssk..', '..kssrssk..', '..ksrrrsk..', '.ksssrsssk.', '.ksssssssk.', '.ksssksssk.', 'kpppppppppk', 'kpppppppppk', '.kkkkkkkkk.'],
  // libido
  fogo3: ['.....k.....', '....kpk....', '...kppk.k..', '..kpppkkpk.', '.kpppppppk.', '.kppoooppk.', 'kppooyooppk', 'kpooyyyoopk', '.kpoyyyopk.', '..kkkkkkk..'],
  fogo2: ['...........', '.....k.....', '....kok....', '...kook....', '..koooook..', '..kooyook..', '..koyyyok..', '...kyyyk...', '....kkk....'],
  fogo1: ['...........', '...........', '...........', '....k......', '...kbk.....', '..kbbk.....', '..kbwbk....', '..kbwbk....', '...kkk.....'],
  // fluxo
  gota1: ['...........', '.....k.....', '....krk....', '...krrrk...', '..krrrrrk..', '..krPrrrk..', '..krrrrrk..', '...krrrk...', '....kkk....'],
  gota2: ['...k.......', '..krk......', '.krrrk.....', '.krPrk.k...', '.krrrkkrk..', '..kkkkrrrk.', '.....krPrk.', '.....krrrk.', '......kkk..'],
  gota3: ['.....k.....', '....krk....', '...krrrk...', '...krPrk...', '..kkrrrkk..', '.krkkkkkrk.', 'krrrk.krrrk', 'krPrk.krPrk', 'krrrk.krrrk', '.kkk...kkk.'],
  escape: ['...........', '...........', '..rr.......', '..rr...r...', '...........', '.....rr....', '.....rr..r.', '..r........', '...........'],
  // secreção
  seca: ['.....k...r.', '....kwk.r..', '...kwwwr...', '..kwwwrwk..', '..kwwrwwk..', '..kwrwwwk..', '...rwwwk...', '..r.kkk....', '.r.........'],
  aquosa: ['...........', '.....k.....', '....kbk....', '...kbbbk...', '..kbbbbbk..', '..kbwbbbk..', '..kbbbbbk..', '...kbbbk...', '....kkk....'],
  pastosa: ['...........', '...kkkk....', '..kwwwwkk..', '.kwwwwwwwk.', 'kwwwwwwwwgk', 'kwwwwwwwggk', '.kwwggggkk.', '..kkkkkk...'],
  viscosa: ['kkkkkkkkkkk', 'kgggggggggk', '.kgkkgkkgk.', '.kgk.k.kgk.', '..k.....k..', '.......kgk.', '..k....kgk.', '.kgk....k..', '.kgk.......', '..k........'],
  ovo: ['...kkkk....', '..kwwwwkk..', '.kwwyyywwk.', 'kwwyyyyywwk', 'kwwywyyywwk', 'kwwyyyyywk.', '.kwwyyywwk.', '..kwwwwwwk.', '...kkkkkk..'],
  incomum: ['.....k.....', '....kyk....', '....kyk....', '...kykyk...', '...kykyk...', '..kyykyyk..', '..kyyyyyk..', '.kyyykyyyk.', '.kkkkkkkkk.'],
  // nós dois (tudo em metáfora)
  nao: ['.kk...kk...', 'kggk.kggk..', 'kgggkgggk..', 'kgggggggk..', 'kgggggggk..', '.kgggggkVVV', '..kgggk..V.', '...kgk..V..', '....k...VVV'],
  protegido: ['.....k.....', '..kkkbkkk..', '.kbbbbbbbk.', 'kbbpbbbpbbk', 'kbpppbpppbk', 'kbbpppppbbk', 'kbbbpppbbbk', '.kbbbpbbbk.', '..kbbbbbk..', '...kbbbk...', '....kkk....'],
  semprot: ['.kk...kk.', 'kppk.kppk', 'kpwpkpppk', 'kpppppppk', 'kpppppppk', '.kpppppk.', '..kpppk..', '...kpk...', '....k....'],
  boca: ['...kk.kk...', '..kppkppk..', '.kpppppppk.', 'kppkkkkkppk', 'kkkwwwwwkkk', 'kppkkkkkppk', '.kpppppppk.', '..kpPPPpk..', '...kkkkk...'],
  pessego: ['.....kkk...', '....kGGGk..', '..kkkkGkk..', '.kssoksssk.', 'ksssokssssk', 'ksssokssssk', 'kPssokssPPk', 'kPPsokPPPPk', '.kPPokPPPk.', '..kkkkkkk..'],
  mao: ['....kk.....', '...kssk....', '...ksskkk..', '...kssksskk', '.kkksssssk.', 'kssksssssk.', 'kssssssssk.', '.ksssssssk.', '..ksssssk..', '..kkkkkkk..'],
  pena: ['........kk.', '......kkvk.', '.....kvvvk.', '....kvvwvk.', '...kvvwvk..', '...kvwvvk..', '...kwvvk...', '..kwkkk....', '.kk........', 'k..........'],
  varinha: ['......y....', '.....kyk...', '..kkkyyykkk', '...kyyyyyk.', '....kyyyk..', '...kkykyk..', '..kVkk.kk..', '.kVk.......', 'kVk........', 'kk.........'],
  explosaoA: ['.....p.....', '.p...p...p.', '..p..y..p..', '....yyy....', '...yywyy...', 'pp.ywwwy.pp', '...yywyy...', '....yyy....', '..p..y..p..', '.p...p...p.', '.....p.....'],
  explosaoE: ['.....B.....', '.B...B...B.', '..B..y..B..', '....yyy....', '...yywyy...', 'BB.ywwwy.BB', '...yywyy...', '....yyy....', '..B..y..B..', '.B...B...B.', '.....B.....'],
  // de uma cor só, pro menu
  duo: ['.cc.cc......', 'ccccccc.....', 'ccccccc.....', '.ccccc......', '..ccc.cc.cc.', '...c.ccccccc', '.....ccccccc', '......ccccc.', '.......ccc..', '........c...'],
  teclado: ['ccccccccccc', 'c.........c', 'c.c.c.c.c.c', 'c.........c', 'c.c.c.c.c.c', 'c.........c', 'c..ccccc..c', 'c.........c', 'ccccccccccc']
};

const cache = {};
function runs(n) {
  if (cache[n]) return cache[n];
  const out = [], rows = G[n];
  rows.forEach((row, y) => { for (let x = 0; x < row.length;) { let e = x + 1; while (e < row.length && row[e] === row[x]) e++; if (row[x] !== '.') out.push([x, y, e - x, C[row[x]]]); x = e; } });
  return (cache[n] = { out, w: Math.max(...rows.map((r) => r.length)), h: rows.length });
}
export function Px({ n, w = 30 }) {
  const { out, w: gw, h: gh } = runs(n), s = Math.max(gw, gh);
  return (
    <svg width={w} height={w} viewBox={`${(gw - s) / 2} ${(gh - s) / 2} ${s} ${s}`} shape-rendering="crispEdges" aria-hidden="true" style={{ flex: 'none', display: 'block' }}>
      {out.map(([x, y, l, c], i) => <rect key={i} x={x} y={y} width={l} height="1" fill={c} />)}
    </svg>
  );
}
export const ICON_NAMES = Object.keys(G);

// qual desenho vai em cada opção (o texto salvo continua igual ao de antes)
const MAP = {
  'calma': 'calma', 'calmo': 'calma', 'feliz': 'feliz', 'energética': 'energia', 'energético': 'energia', 'alegre': 'alegre', 'mudanças de humor': 'mudanca',
  'irritada': 'irritada', 'irritado': 'irritada', 'triste': 'triste', 'ansiosa': 'ansiosa', 'ansioso': 'ansiosa', 'desanimada': 'desanimada', 'desanimado': 'desanimada',
  'sensível': 'sensivel', 'pouca energia': 'bateria', 'apática': 'apatica', 'apático': 'apatica', 'confusa': 'confusa', 'confuso': 'confusa', 'muito autocrítica': 'nuvem', 'muito autocrítico': 'nuvem',
  'tudo bem': 'tudobem', 'dor de cabeça': 'cabeca', 'fadiga': 'fadiga', 'insônia': 'lua', 'acne': 'acne', 'dor nas costas': 'costas', 'náusea': 'nausea', 'desejos': 'doce', 'inchaço': 'inchaco',
  'cólicas': 'colica', 'seios sensíveis': 'sutia', 'dor abdominal': 'barriga', 'libido alta': 'fogo3', 'libido neutra': 'fogo2', 'libido baixa': 'fogo1',
  'leve': 'gota1', 'médio': 'gota2', 'intenso': 'gota3', 'escape': 'escape',
  'sem secreção': 'seca', 'aquosa': 'aquosa', 'pastosa': 'pastosa', 'viscosa': 'viscosa', 'clara de ovo': 'ovo', 'incomum': 'incomum',
  'não fizemos': 'nao', 'com proteção': 'protegido', 'sem proteção': 'semprot', 'oral': 'boca', 'anal': 'pessego', 'masturbação': 'mao', 'toque sensual': 'pena', 'brinquedos': 'varinha',
  'orgasmo dela': 'explosaoA', 'orgasmo dele': 'explosaoE'
};
export const iconOf = (label) => MAP[label] || 'feliz';
