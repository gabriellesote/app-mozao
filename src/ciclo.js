// src/ciclo.js
// Previsão do ciclo e do humor. Só conta, sem tela nem banco, pra dar pra testar.
// É uma estimativa pra carinho, não serve pra evitar gravidez: por isso o app não fala em período fértil.
import { parseKey, addDays, dkey } from './util.js';
import { HUMOR_F, mesmoHumor } from './humores.js';

export const sangra = (logs, k, id) => { const x = ((logs[k] || {})[id] || {}).fluxo; return !!x && x !== 'escape'; };
const entre = (a, b) => Math.round((parseKey(b) - parseKey(a)) / 86400000);
const meio = (l) => { const s = [...l].sort((a, b) => a - b), n = s.length >> 1; return s.length % 2 ? s[n] : Math.round((s[n - 1] + s[n]) / 2); };
export const TPM = 5; // dias antes da menstruação

// começos: dia com fluxo depois de pelo menos 3 dias sem
export function comecos(logs, id) {
  const out = [];
  let ultimo = '';
  for (const k of Object.keys(logs || {}).filter((d) => sangra(logs, d, id)).sort()) {
    if (!ultimo || entre(ultimo, k) > 3) out.push({ k, dias: 1 }); else out[out.length - 1].dias = entre(out[out.length - 1].k, k) + 1;
    ultimo = k;
  }
  return out;
}
const fase = (dia, dura, total) => (dia <= dura ? 'menstruacao' : dia > total - TPM ? 'tpm' : dia <= total - 17 ? 'depois' : dia <= total - 12 ? 'meio' : 'segunda');

// quanto cada humor costuma aparecer em cada fase, antes de conhecer a pessoa. Os registros dela vão tomando o lugar disto
const COMUM = {
  menstruacao: { 'pouca energia': 45, 'sensível': 40, 'manhosa': 30, 'carente': 20, 'preguiçosa': 20, 'irritada': 25, 'desanimada': 25, 'triste': 20, 'calma': 20 },
  depois: { 'feliz': 40, 'energética': 35, 'calma': 35, 'alegre': 30 },
  meio: { 'energética': 40, 'feliz': 40, 'alegre': 35, 'calma': 30, 'apaixonada': 25 },
  segunda: { 'calma': 35, 'feliz': 30, 'pouca energia': 25, 'sensível': 20 },
  tpm: { 'sensível': 45, 'irritada': 40, 'manhosa': 30, 'carente': 30, 'compulsiva': 20, 'estressada': 20, 'mudanças de humor': 35, 'pouca energia': 35, 'ansiosa': 30, 'triste': 25, 'desanimada': 25 }
};
const PESO = 6; // o "comum" vale como 6 dias registrados

export function ciclo(logs, id, hoje = dkey()) {
  const c = comecos(logs, id).filter((x) => x.k <= hoje);
  if (!c.length) return null;
  // intervalo fora de 20 a 45 dias costuma ser mês que ficou sem registrar
  const voltas = c.slice(1).map((x, i) => entre(c[i].k, x.k)).filter((n) => n >= 20 && n <= 45).slice(-6);
  const total = voltas.length ? meio(voltas) : 28;
  const cheias = c.filter((x) => x.dias >= 2 && x.dias <= 9 && entre(x.k, hoje) > x.dias).slice(-6);
  const dura = cheias.length ? meio(cheias.map((x) => x.dias)) : 5;
  const inicio = c[c.length - 1].k, proxima = addDays(inicio, total), atraso = entre(proxima, hoje);
  if (atraso > 10) return null; // faz tempo que ninguém registra: melhor não adivinhar

  const vem = atraso >= 0 ? addDays(hoje, 1) : proxima; // atrasou: pode vir a qualquer dia
  const faseDe = (k) => {
    if (sangra(logs, k, id)) return 'menstruacao';
    const i = c.filter((x) => x.k <= k).length - 1;
    if (i < 0) return null;
    if (k > hoje && k >= vem) return fase((entre(vem, k) % total) + 1, dura, total);
    const real = i < c.length - 1 ? entre(c[i].k, c[i + 1].k) : total, dia = entre(c[i].k, k) + 1;
    if (real < 20 || real > 45) return null;
    // o fluxo já parou de ser marcado: não insiste que ainda está menstruada
    if (k <= hoje && dia <= dura && dia > c[i].dias + 1) return 'depois';
    return fase(dia, dura, real);
  };
  // chance de cada humor num dia: o comum da fase misturado com o que ela já registrou em dias da mesma fase
  const humores = (k) => {
    const f = faseDe(k);
    if (!f) return { lista: [], dias: 0 };
    const iguais = Object.keys(logs).filter((d) => d <= hoje && d !== k && (((logs[d] || {})[id] || {}).humor || []).length && faseDe(d) === f);
    const lista = HUMOR_F.map((h) => {
      const vezes = iguais.filter((d) => logs[d][id].humor.some((x) => mesmoHumor(x, h))).length;
      return { h, pct: Math.round((vezes * 100 + (COMUM[f][h] || 3) * PESO) / (iguais.length + PESO)) };
    }).sort((a, b) => b.pct - a.pct);
    return { lista, dias: iguais.length };
  };
  return { inicio, total, dura, proxima, atraso, medido: voltas.length, faseDe, humores, dia: (k) => entre(inicio, k) + 1,
    previsto: (k) => k > hoje && [0, 1].some((n) => { const d = entre(addDays(vem, n * total), k); return d >= 0 && d < dura; }) };
}

// ---------- o que ajuda nesses dias ----------
// [id, ícone, nome, recado dela, dica pra ele]. O recado sai como lembrete: nada de contar o motivo na tela bloqueada
export const MIMOS = [
  ['doce', 'gift', 'algo doce', 'se um docinho aparecer por aqui, eu não vou fazer perguntas', 'um docinho surpresa costuma fazer milagre'],
  ['colo', 'heart', 'colo', 'um abraço daqueles demorados cairia muito bem', 'abraço demorado, sem pressa de soltar'],
  ['quente', 'coffee', 'bebida quentinha', 'aceito qualquer coisa quentinha numa caneca', 'oferece um chá ou um chocolate quente'],
  ['bolsa', 'sunrise', 'bolsa de água quente', 'uma bolsa de água quente e eu viro outra pessoa', 'deixa a bolsa de água quente por perto'],
  ['filme', 'popcorn', 'filme e coberta', 'voto em filme, coberta e zero compromisso', 'filme e coberta ganham de qualquer programa'],
  ['massagem', 'sparkle', 'massagem', 'minhas costas mandaram um oi pras suas mãos', 'uma massagem nas costas vale ouro'],
  ['comida', 'lunch', 'comida gostosa', 'hoje eu não quero decidir o que comer. Surpresa?', 'resolve a comida de hoje sem perguntar muito'],
  ['paciencia', 'chat', 'paciência', 'se eu responder atravessado, não é com você', 'escuta mais, conserta menos']
];
const ABRE = ['hoje eu tô mais sensível que o normal', 'hoje o coração tá na flor da pele', 'aviso de utilidade pública: hoje eu tô mais manhosa', 'hoje eu tô precisando de um carinho extra'];
const vira = (k) => Math.floor(parseKey(k).getTime() / 86400000 + 0.5);
export function mimoDo(k, pessoa) {
  const quer = ((pessoa || {}).mimos || []), l = quer.length ? MIMOS.filter(([id]) => quer.includes(id)) : MIMOS;
  return l[vira(k) % l.length] || MIMOS[0];
}
export const recado = (k, pessoa) => ABRE[vira(k) % ABRE.length].replace('manhosa', pessoa && pessoa.pronoun === 'ele' ? 'manhoso' : 'manhosa') + '. ' + mimoDo(k, pessoa)[3].replace(/^./, (x) => x.toUpperCase());
export const divide = (p) => !!(p && p.cycles && p.cicloAviso !== false); // a pessoa deixa o par saber
// dias em que vale um cuidado a mais
export const sensivel = (c, k) => { const f = c && c.faseDe(k); return f === 'tpm' ? c.dia(k) <= c.total + 3 : f === 'menstruacao' && c.dia(k) <= 3; };
