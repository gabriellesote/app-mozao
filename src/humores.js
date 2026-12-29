// src/humores.js
// humores do registro do dia e as cartas que combinam com cada um
export const HUMOR_F = ['calma', 'feliz', 'energética', 'alegre', 'mudanças de humor', 'irritada', 'triste', 'ansiosa', 'desanimada', 'sensível', 'pouca energia', 'apática', 'confusa', 'muito autocrítica'];
export const HUMOR_M = ['calmo', 'feliz', 'energético', 'alegre', 'mudanças de humor', 'irritado', 'triste', 'ansioso', 'desanimado', 'sensível', 'pouca energia', 'apático', 'confuso', 'muito autocrítico'];
// pra carta, os dias difíceis vêm primeiro
const ORDEM = [6, 7, 8, 9, 5, 10, 13, 11, 12, 4, 1, 3, 0, 2];
export const humoresDe = (pronoun) => { const l = pronoun === 'ele' ? HUMOR_M : HUMOR_F; return ORDEM.map((i) => l[i]); };

const raiz = (s) => s.toLowerCase().replace(/[ao]$/, ''); // "ansiosa" e "ansioso" são o mesmo humor
export const mesmoHumor = (a, b) => raiz(a) === raiz(b);
// carta antiga não tem humor marcado: vale o que o título diz ("abra quando estiver triste")
const doTitulo = (t) => HUMOR_F.filter((h) => new RegExp('(^|[^\\p{L}])' + raiz(h) + '[ao]?s?($|[^\\p{L}])', 'iu').test(t || ''));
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
