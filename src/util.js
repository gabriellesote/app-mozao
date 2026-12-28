// src/util.js
export const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const MON3 = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
export const WEEK = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
export const pad = (n) => (n < 10 ? '0' : '') + n;

// chave de data no fuso do aparelho: AAAA-MM-DD
export function dkey(d = new Date()) {
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}
export function parseKey(k) {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
}
export function addDays(k, n) {
  const d = parseKey(k);
  d.setDate(d.getDate() + n);
  return dkey(d);
}
// data digitada: "22122002" vira "22/12/2002"
export function maskDate(s) {
  const n = (s || '').replace(/\D/g, '').slice(0, 8);
  return [n.slice(0, 2), n.slice(2, 4), n.slice(4)].filter(Boolean).join('/');
}
// "22/12/2002" vira "2002-12-22"; devolve null se a data não existe
export function parseDateBR(s) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s || '');
  if (!m) return null;
  const [d, mo, y] = [+m[1], +m[2], +m[3]];
  const dt = new Date(y, mo - 1, d);
  if (y < 1900 || dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
  return dkey(dt);
}
export const dateBR = (k) => (k ? k.split('-').reverse().join('/') : '');
// aniversário é opcional: vazio vale, mas data inventada ou no futuro não
export function birthdayError(text) {
  if (!text) return '';
  const k = parseDateBR(text);
  if (!k) return 'confere a data: dia, mês e ano, tipo 22/12/2002';
  return k > dkey() ? 'essa data ainda não chegou' : '';
}
export function fmtShort(k) {
  const d = parseKey(k);
  return d.getDate() + ' ' + MON3[d.getMonth()];
}
export function fmtLong(k) {
  const d = parseKey(k);
  return d.getDate() + ' de ' + MONTHS[d.getMonth()] + ' de ' + d.getFullYear();
}
export function fmtTime(ms) {
  const d = new Date(ms);
  return pad(d.getHours()) + ':' + pad(d.getMinutes());
}
// momento exato: "25 dez 2026 às 14:30"
export function fmtWhen(ms) {
  const d = new Date(ms);
  return d.getDate() + ' ' + MON3[d.getMonth()] + ' ' + d.getFullYear() + ' às ' + fmtTime(ms);
}
export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
// compara versões "1.2.3"
export function semverGt(a, b) {
  const pa = String(a).split('.').map(Number), pb = String(b).split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    const x = pa[i] || 0, y = pb[i] || 0;
    if (x !== y) return x > y;
  }
  return false;
}
// conta quantas vezes no dia, semana (seg a dom), mês e ano a partir de um mapa { 'AAAA-MM-DD': n }
export function countStats(map = {}) {
  const today = dkey();
  const t = parseKey(today);
  const dow = (t.getDay() + 6) % 7; // segunda = 0
  const weekStart = addDays(today, -dow);
  const ym = today.slice(0, 7), y = today.slice(0, 4);
  let day = 0, week = 0, month = 0, year = 0;
  for (const k in map) {
    const n = map[k] || 0;
    if (k === today) day += n;
    if (k >= weekStart && k <= today) week += n;
    if (k.slice(0, 7) === ym) month += n;
    if (k.slice(0, 4) === y) year += n;
  }
  const bars = [];
  for (let i = 0; i < 7; i++) bars.push(map[addDays(weekStart, i)] || 0);
  return { day, week, month, year, bars };
}
export function initial(name) {
  return (name || '?').trim().charAt(0).toUpperCase();
}
export function firstName(name) {
  return (name || '').trim().split(/\s+/)[0] || '';
}

// o apelido que a pessoa escolheu pro par (fica como lista de um só, no formato das versões antigas)
export const nickOf = (p) => ((p && p.nicks) || []).filter(Boolean)[0] || '';
