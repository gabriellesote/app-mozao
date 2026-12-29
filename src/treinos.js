// src/treinos.js
// contas do treino, sem tela. Treino: { id, by, at, dia, grupos: [], feito, cardio: [{ t, min }], min, data?, n? }
import { dkey, parseKey, addDays } from './util.js';

export const GRUPOS = ['perna', 'glúteo', 'costas', 'peito', 'ombro', 'braço', 'abdômen', 'corpo todo', 'funcional', 'alongamento', 'pilates', 'yoga', 'luta', 'dança', 'esporte'];
export const CARDIO = ['esteira', 'corrida', 'caminhada', 'bicicleta', 'escada', 'elíptico', 'pular corda', 'natação', 'outro cardio'];
export const minCardio = (t) => (t.cardio || []).reduce((s, c) => s + (c.min || 0), 0);
// o tempo total nunca é menor que o do cardio
export const minutos = (t) => Math.max(t.min || 0, minCardio(t));
export const resumoTreino = (t) => [...(t.grupos || []), ...(t.cardio || []).map((c) => c.t + (c.min ? ' ' + c.min + ' min' : ''))].join(', ') || (t.feito || '').slice(0, 60);
export const domingo = (k) => addDays(k, -parseKey(k).getDay());
export const nomeTempo = (m) => (m < 60 ? m + ' min' : Math.floor(m / 60) + 'h' + (m % 60 ? String(m % 60).padStart(2, '0') : ''));

// a meta é de dias por semana: dois treinos no mesmo dia contam um
export function semanaDe(treinos, id, hoje = dkey()) {
  const d0 = domingo(hoje), fim = addDays(d0, 6), l = treinos.filter((t) => t.by === id && t.dia >= d0 && t.dia <= fim);
  return { dias: new Set(l.map((t) => t.dia)), min: l.reduce((s, t) => s + minutos(t), 0) };
}
// semanas seguidas batendo a meta. A semana de agora só entra quando já bateu, e não quebra a sequência antes de acabar
export function sequencia(treinos, id, meta, hoje = dkey()) {
  if (!meta) return 0;
  let n = semanaDe(treinos, id, hoje).dias.size >= meta ? 1 : 0;
  for (let k = addDays(hoje, -7); semanaDe(treinos, id, k).dias.size >= meta; k = addDays(k, -7)) n++;
  return n;
}
