// src/humores.js
// humores do registro do dia e as cartas que combinam com cada um
// três grupos, na ordem em que aparecem no registro
export const GRUPOS_F = [
  ['pra cima', ['feliz', 'calma', 'alegre', 'energética', 'apaixonada', 'orgulhosa']],
  ['do coração', ['manhosa', 'carente', 'com saudade', 'sensível', 'ciumenta', 'preguiçosa']],
  ['mais difíceis', ['triste', 'ansiosa', 'irritada', 'desanimada', 'estressada', 'surtada', 'compulsiva', 'mudanças de humor', 'pouca energia', 'confusa', 'apática', 'entediada', 'com medo', 'muito autocrítica']]
];
const MASC = { 'com saudade': 'com saudade', 'mudanças de humor': 'mudanças de humor', 'pouca energia': 'pouca energia' };
const masc = (h) => MASC[h] || h.replace(/a$/, 'o');
export const gruposDe = (pronoun) => GRUPOS_F.map(([n, l]) => [n, pronoun === 'ele' ? l.map(masc) : l]);
export const HUMOR_F = GRUPOS_F.flatMap(([, l]) => l);
export const HUMOR_M = HUMOR_F.map(masc);
// não é humor, é como o dia foi. Fica em logs.<dia>.<pessoa>.dia
export const DIA = ['calor do diabo', 'frio de rachar', 'dia de chuva', 'dia perfeito', 'dia corrido', 'dia produtivo', 'de folga', 'estudando', 'comi demais', 'gastei demais', 'sem bateria social', 'tudo deu errado'];
// pra carta, os dias difíceis vêm primeiro
const ORDEM = ['triste', 'ansiosa', 'desanimada', 'sensível', 'irritada', 'com saudade', 'carente', 'estressada', 'manhosa', 'surtada', 'com medo', 'compulsiva', 'pouca energia', 'muito autocrítica', 'ciumenta', 'apática', 'confusa', 'entediada', 'preguiçosa', 'mudanças de humor', 'feliz', 'alegre', 'apaixonada', 'orgulhosa', 'calma', 'energética'];
export const humoresDe = (pronoun) => (pronoun === 'ele' ? ORDEM.map(masc) : ORDEM);

const raiz = (s) => s.toLowerCase().replace(/[ao]$/, ''); // "ansiosa" e "ansioso" são o mesmo humor
export const mesmoHumor = (a, b) => raiz(a) === raiz(b);
// carta antiga não tem humor marcado: vale o que o título diz ("abra quando estiver triste")
export const PISTA = { 'com saudade': 'saudades?', 'com medo': 'medo|coragem' };
const doTitulo = (t) => HUMOR_F.filter((h) => new RegExp('(^|[^\\p{L}])(' + (PISTA[h] || raiz(h) + '[ao]?s?') + ')($|[^\\p{L}])', 'iu').test(t || ''));
export const humoresDaCarta = (l) => l.humor || doTitulo(l.title);
export function cartasPara(couple, myId, humores, hoje) {
  return Object.entries(couple.letters || {}).map(([id, l]) => ({ id, ...l }))
    .filter((l) => l.to === myId && !(l.unlockAt && l.unlockAt > hoje))
    .map((l) => ({ ...l, para: humores.find((h) => humoresDaCarta(l).some((x) => mesmoHumor(x, h))) }))
    .filter((l) => l.para).sort((a, b) => (b.at || 0) - (a.at || 0));
}

// quando o outro leu até o fim. Se o texto mudou depois, precisa ler de novo
export const lidaEm = (l) => { const q = (l.lidas || []).slice(-1)[0] || 0; return q >= (l.textoEm || l.at || 0) ? q : 0; };
// o nome do humor no jeito de falar da pessoa
export const nomeHumor = (h, pronoun) => (pronoun === 'ele' && HUMOR_M[HUMOR_F.indexOf(h)]) || h;
