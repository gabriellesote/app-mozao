// src/regicons.jsx
// ícones em pixel art do registro do dia, desenhados aqui mesmo (cada letra é uma cor, ver pixel.jsx)
import { Grid } from './pixel.jsx';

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
  apaixonada: face('H', ['.r.r.r.r.', '.rrr.rrr.', '..r...r..', '.........', '..kkkkk..', '...kkk...']),
  orgulhosa: face('y', ['kkkkkkkkk', '.kwk.kwk.', '.kkk.kkk.', '.........', '.....kk..', '..kkk....']),
  manhosa: face('P', ['.ww...ww.', '.kw...kw.', '.kk...kk.', 'p.......p', '..k.k.k..', '...k.k...']),
  carente: face('s', ['.........', '.wk...wk.', '.kk...kk.', '...r.r...', '...rrr...', '....r....']),
  saudade: ['.kk...kk...', 'khhk.khhk..', 'khwhkhhhk..', 'khhhhhhhk..', 'khhhhhhhk..', '.khhhhhk.B.', '..khhhk.BBB', '...khk..BBB', '....k....B.'],
  ciumenta: face('G', ['.kk...kk.', '...k.k...', '..k...k..', '.........', '...kkkk..', '..k......']),
  preguicosa: face('b', ['.........', '.kkk.kkk.', '.......B.', '...kkk.B.', '...kpk...', '...kkk...']),
  estressada: face('o', ['.k.....k.', '..kk.kk..', '..k...k..', '.........', '.kkkkkkk.', '.kwkwkwk.']),
  surtada: face('v', ['.www.www.', '.wkw.wkw.', '.www.www.', '..kkkkk..', '..kpppk..', '..kkkkk..']),
  compulsiva: face('p', ['.www.www.', '.wkk.kkw.', '.wkw.wkw.', '.........', '.k.k.k.k.', '..k.k.k..']),
  entediada: face('g', ['.kkk.kkk.', '..kk..kk.', '.........', '.........', '..kkkkk..', '.........']),
  medo: face('b', ['.ww...ww.', '.wk...wk.', '.ww...ww.', '.........', '..kkkkk..', '..kwwwk..']),
  // como foi o dia
  calor: ['k.........k', 'kk.......kk', '.kkkkkkkkk.', '.krrrrrrrk.', 'krkkrrrkkrk', 'krrykrkyrrk', 'krrrrrrrrrk', 'krkrrrrrkrk', '.krkkkkkrk.', '.kkrrrrrkk.', '...kkkkk...'],
  frio: ['.....B.....', '...B.B.B...', '....BBB....', '.B...B...B.', '..B.BBB.B..', 'BBBBBwBBBBB', '..B.BBB.B..', '.B...B...B.', '....BBB....', '...B.B.B...', '.....B.....'],
  guarda: ['.....k.....', '...kkvkk...', '..kvvvvvk..', '.kvvvvvvvk.', 'kvvvvvvvvvk', 'kkkkkkkkkkk', 'B....k....B', '..B..k..B..', '.....k.k...', '.....kkk...'],
  arcoiris: ['...rrrrr...', '..rooooor..', '.royyyyyor.', 'royGGGGGyor', 'royGBBBGyor', 'royGB.BGyor', 'royGB.BGyor', 'wwwww.wwwww', 'wwwww.wwwww'],
  relogio: ['...kkkkk...', '..kwwwwwk..', '.kwwwkwwwk.', 'kwwwwkwwwwk', 'kwwwwkwwwwk', 'kwwwwkkkwwk', 'kwwwwwwwwwk', '.kwwwwwwwk.', '..kwwwwwk..', '...kkkkk...'],
  lista: ['kkkkkkkkk', 'kwwwwwwwk', 'kwGwkkkwk', 'kwwwwwwwk', 'kwGwkkkwk', 'kwwwwwwwk', 'kwGwkkkwk', 'kwwwwwwwk', 'kkkkkkkkk'],
  praia: ['....yyy....', '...yyyyy...', '..yyyyyyy..', '..yyyyyyy..', 'BBBBBBBBBBB', 'BwwBBBwwBBB', 'BBBBBBBBBBB', 'ooooooooooo', 'ooooooooooo'],
  livro: ['.kkkk.kkkk.', 'kwwwwkwwwwk', 'kwkkwkwkkwk', 'kwwwwkwwwwk', 'kwkkwkwkkwk', 'kwwwwkwwwwk', 'kvvvvkvvvvk', '.kkkkkkkkk.'],
  lanche: ['..kkkkkkk..', '.kooyoooyk.', 'kooooooyook', 'kkkkkkkkkkk', 'kGGGGGGGGGk', 'krrrrrrrrrk', 'kNNNNNNNNNk', 'kkkkkkkkkkk', 'koooooooook', '.kkkkkkkkk.'],
  moeda: ['...kkkkk...', '..kyyyyyk..', '.kyykkkyyk.', 'kyykyyyyyyk', 'kyyykkkyyyk', 'kyyyyyykyyk', '.kyykkkyyk.', '..kyyyyyk..', '...kkkkk...'],
  raio: ['...kkkk....', '..kggggkk..', '.kgggggggk.', 'kgggggggggk', '.kkkkkkkkk.', '.....yy....', '....yy.....', '...yyyy....', '.....yy....', '....yy.....'],
  // cardio
  esteira: ['.......kkkk', '.......kBBk', '........kkk', '.........kk', '........kk.', '........kk.', 'kkkkkkkkkk.', 'kggggggggkk', 'kkkkkkkkkkk', '.kk.....kk.'],
  corrida: ['.kkkk......', '.krrkk.....', '.krrrrkk...', '.krwrwrrkk.', '.krrrrrrrrk', '.kwwwwwwwwk', '.kkkkkkkkkk'],
  caminhada: ['.kk........', 'kook.......', 'kook.......', 'kook..kk...', '.kk..kook..', '.oo..kook..', '.kk..kook..', '......kk...', '......oo...', '......kk...'],
  bicicleta: ['..kk...kk..', '...r...r...', '...rrrrr...', '..r.r.r.r..', '.kk.r.r.kk.', 'k..krr.k..k', 'k..k.k.k..k', '.kk.....kk.'],
  escada: ['........kkk', '........kvk', '.....kkkkvk', '.....kvvvvk', '..kkkkvvvvk', '..kvvvvvvvk', 'kkkvvvvvvvk', 'kvvvvvvvvvk', 'kkkkkkkkkkk'],
  eliptico: ['.k....kkkk.', '..k...kBBk.', '..k....kk..', '...k...k...', '...kk.kk...', '..oo.k.oo..', '.kkkkkkkkk.', 'kgggkkkgggk', '.kkk...kkk.'],
  corda: ['.rr.....rr.', '.rr.....rr.', '.rr.....rr.', '.rr.....rr.', '..k.....k..', '.k.......k.', 'k.........k', 'k.........k', '.k.......k.', '..kk...kk..', '....kkk....'],
  natacao: ['......kkk..', '.....ksssk.', '..kkkksssk.', '.kssssskk..', 'kss........', 'BBwBBBwBBBw', 'bBBBwBBBwBB', 'BBBBBBBBBBB'],
  pulso: ['.kkk...kkk.', 'krrrk.krrrk', 'krrrrkrrrrk', 'krrwrrrrrrk', 'kwwrwrwwwwk', '.krrrwrrrk.', '..krrrrrk..', '...krrrk...', '....krk....', '.....k.....'],
  // corpo
  tudobem: ['.kk...kk.', 'kGGk.kGGk', 'kGGGkGGGk', 'kGGGGGwGk', 'kGGGGwGGk', '.kwGwGGk.', '..kwGGk..', '...kGk...', '....k....'],
  cabeca: ['r....r....r', '.r...r...r.', '...kkkkk...', '.kkssssskk.', '.ksssssssk.', 'kskkssskksk', 'ksssssssssk', 'ksssssssssk', '.ksskkkssk.', '.kkssssskk.', '...kkkkk...'],
  fadiga: ['......kkkkk', '.........k.', '.VVVV...k..', '....V..k...', '...V..kkkkk', '..V........', '.VVVV......', '...........', '.....vvv...', '......v....', '.....vvv...'],
  lua: ['....kkk....', '..kkyyk....', '.kyyyk.....', '.kyyk....v.', 'kyyyk...vwv', 'kyyyk....v.', 'kyyyyk....k', '.kyyyykkkyk', '.kyyyyyyyk.', '..kkyyykk..', '....kkk....'],
  acne: face('s', ['..k...k..', '..k...k.r', 'r........', '.......r.', 'r.kkkkk..', '......r..']),
  costas: ['...kkkkk...', '...ksssk...', '.kkksssskk.', 'kssssgssssk', 'kskssgssksk', 'kskssrssksk', 'kskrrrrrksk', 'kskssrssksk', '.kkssgsskk.', '..ksssssk..', '..kkkkkkk..'],
  nausea: face('G', ['.k.k.k.k.', '..k...k..', '.k.k.k.k.', '.........', '..k.k.k..', '...k.k...']),
  doce: ['.....r.....', '...kkkkk...', '..kHHwHHk..', '.kHHHHHwHk.', 'kHwHHHHHHHk', 'kHHHHwHHHHk', '.kkkkkkkkk.', '..kononok..', '..kononok..', '...kkkkk...'],
  inchaco: ['...kkkkk...', '..kHHHHHk..', '.kHwwHHHHk.', '.kHwHHHHHk.', '.kHHHHHHHk.', '.kHHHHHHHk.', '..kHHHHHk..', '...kkHkk...', '.....k.....', '....k......', '.....k.....'],
  colica: ['kkk.....kkk', 'kPPkkkkkPPk', '.kkPPPPPkk.', 'kk.kPPPk.kk', 'kwkkPPPkkwk', 'kk.kPrPk.kk', '...kPrPk...', '....kPk....', '....kPk....', '....kkk....'],
  sutia: ['.k.......k.', '.k.......k.', '.kk.....kk.', 'kHHk...kHHk', 'kHHHk.kHHHk', 'kHwHHkHHwHk', 'kHHHHkHHHHk', '.kHHk.kHHk.', '..kk...kk..'],
  barriga: ['.kk.....kk.', '.ksk...ksk.', '..ksssssk..', '..kssrssk..', '..ksrrrsk..', '.ksssrsssk.', '.ksssssssk.', '.ksssksssk.', 'khhhhhhhhhk', 'khhhhhhhhhk', '.kkkkkkkkk.'],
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
  semprot: ['.kk...kk.', 'khhk.khhk', 'khwhkhhhk', 'khhhhhhhk', 'khhhhhhhk', '.khhhhhk.', '..khhhk..', '...khk...', '....k....'],
  boca: ['...kk.kk...', '..kppkppk..', '.kpppppppk.', 'kppkkkkkppk', 'kkkwwwwwkkk', 'kppkkkkkppk', '.kpppppppk.', '..kpPPPpk..', '...kkkkk...'],
  pessego: ['.....kkk...', '....kGGGk..', '..kkkkGkk..', '.kssoksssk.', 'ksssokssssk', 'ksssokssssk', 'kPssokssPPk', 'kPPsokPPPPk', '.kPPokPPPk.', '..kkkkkkk..'],
  mao: ['....kk.....', '...kssk....', '...ksskkk..', '...kssksskk', '.kkksssssk.', 'kssksssssk.', 'kssssssssk.', '.ksssssssk.', '..ksssssk..', '..kkkkkkk..'],
  pena: ['........kk.', '......kkvk.', '.....kvvvk.', '....kvvwvk.', '...kvvwvk..', '...kvwvvk..', '...kwvvk...', '..kwkkk....', '.kk........', 'k..........'],
  varinha: ['......y....', '.....kyk...', '..kkkyyykkk', '...kyyyyyk.', '....kyyyk..', '...kkykyk..', '..kVkk.kk..', '.kVk.......', 'kVk........', 'kk.........'],
  explosaoA: ['.....p.....', '.p...p...p.', '..p..y..p..', '....yyy....', '...yywyy...', 'pp.ywwwy.pp', '...yywyy...', '....yyy....', '..p..y..p..', '.p...p...p.', '.....p.....'],
  explosaoE: ['.....B.....', '.B...B...B.', '..B..y..B..', '....yyy....', '...yywyy...', 'BB.ywwwy.BB', '...yywyy...', '....yyy....', '..B..y..B..', '.B...B...B.', '.....B.....'],
  // de uma cor só, pro menu
  tocar: ['cc.......', 'cccc.....', 'cccccc...', 'cccccccc.', 'ccccccccc', 'cccccccc.', 'cccccc...', 'cccc.....', 'cc.......'],
  pausar: ['ccc.ccc', 'ccc.ccc', 'ccc.ccc', 'ccc.ccc', 'ccc.ccc', 'ccc.ccc', 'ccc.ccc'],
  som: ['...cc...c.', '..ccc....c', 'ccccc..c.c', 'ccccc...cc', 'ccccc...cc', 'ccccc..c.c', '..ccc....c', '...cc...c.'],
  mudo: ['...cc.....', '..ccc.....', 'ccccc.c..c', 'ccccc..cc.', 'ccccc..cc.', 'ccccc.c..c', '..ccc.....', '...cc.....'],
  duo: ['.cc.cc......', 'ccccccc.....', 'ccccccc.....', '.ccccc......', '..ccc.cc.cc.', '...c.ccccccc', '.....ccccccc', '......ccccc.', '.......ccc..', '........c...'],
  olho: ['...ccccc...', '..c.....c..', '.c..ccc..c.', 'c...ccc...c', '.c..ccc..c.', '..c.....c..', '...ccccc...'],
  olhofechado: ['c.........c', '.c.......c.', '..cc...cc..', '.c..ccc..c.', '...c.c.c...', '..c..c..c..'],
  teclado: ['ccccccccccc', 'c.........c', 'c.c.c.c.c.c', 'c.........c', 'c.c.c.c.c.c', 'c.........c', 'c..ccccc..c', 'c.........c', 'ccccccccccc']
};

export const Px = ({ n, w = 30 }) => <Grid rows={G[n]} w={w} square />;

// qual desenho vai em cada opção (o texto salvo continua igual ao de antes)
const MAP = {
  'calma': 'calma', 'calmo': 'calma', 'feliz': 'feliz', 'energética': 'energia', 'energético': 'energia', 'alegre': 'alegre', 'mudanças de humor': 'mudanca',
  'irritada': 'irritada', 'irritado': 'irritada', 'triste': 'triste', 'ansiosa': 'ansiosa', 'ansioso': 'ansiosa', 'desanimada': 'desanimada', 'desanimado': 'desanimada',
  'sensível': 'sensivel', 'pouca energia': 'bateria', 'apática': 'apatica', 'apático': 'apatica', 'confusa': 'confusa', 'confuso': 'confusa', 'muito autocrítica': 'nuvem', 'muito autocrítico': 'nuvem',
  ...Object.fromEntries(['apaixonad', 'orgulhos', 'manhos', 'ciument', 'estressad', 'surtad', 'compulsiv', 'entediad'].flatMap((r) => [[r + 'a', r + 'a'], [r + 'o', r + 'a']])),
  'carente': 'carente', 'com saudade': 'saudade', 'preguiçosa': 'preguicosa', 'preguiçoso': 'preguicosa', 'com medo': 'medo',
  'calor do diabo': 'calor', 'frio de rachar': 'frio', 'dia de chuva': 'guarda', 'dia perfeito': 'arcoiris', 'dia corrido': 'relogio', 'dia produtivo': 'lista', 'de folga': 'praia', 'estudando': 'livro',
  'comi demais': 'lanche', 'gastei demais': 'moeda', 'sem bateria social': 'bateria', 'tudo deu errado': 'raio',
  'esteira': 'esteira', 'corrida': 'corrida', 'caminhada': 'caminhada', 'bicicleta': 'bicicleta', 'escada': 'escada', 'elíptico': 'eliptico', 'pular corda': 'corda', 'natação': 'natacao', 'outro cardio': 'pulso',
  'tudo bem': 'tudobem', 'dor de cabeça': 'cabeca', 'fadiga': 'fadiga', 'insônia': 'lua', 'acne': 'acne', 'dor nas costas': 'costas', 'náusea': 'nausea', 'desejos': 'doce', 'inchaço': 'inchaco',
  'cólicas': 'colica', 'seios sensíveis': 'sutia', 'dor abdominal': 'barriga', 'libido alta': 'fogo3', 'libido neutra': 'fogo2', 'libido baixa': 'fogo1',
  'leve': 'gota1', 'médio': 'gota2', 'intenso': 'gota3', 'escape': 'escape',
  'sem secreção': 'seca', 'aquosa': 'aquosa', 'pastosa': 'pastosa', 'viscosa': 'viscosa', 'clara de ovo': 'ovo', 'incomum': 'incomum',
  'não fizemos': 'nao', 'com proteção': 'protegido', 'sem proteção': 'semprot', 'oral': 'boca', 'anal': 'pessego', 'masturbação': 'mao', 'toque sensual': 'pena', 'brinquedos': 'varinha',
  'orgasmo dela': 'explosaoA', 'orgasmo dele': 'explosaoE'
};
export const iconOf = (label) => MAP[label] || 'feliz';
