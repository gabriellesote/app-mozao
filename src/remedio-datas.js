// src/remedio-datas.js
// em que dias cada remédio cai
import { parseKey, dkey, pad } from './util.js';

const STEP = { mensal: 1, trimestral: 3 };

// remédio cadastrado antes desta versão só tinha nome: conta como todo dia
export const freqOf = (m) => m.freq || 'diario';
export const medLabel = (m) => m.name + (m.dose ? ' ' + m.dose + ' ' + (m.unit || 'mg') : '');

// primeira vez que cai no dia k ou depois dele (null = não volta mais)
export function nextDose(m, k) {
  const f = freqOf(m), s = m.start || k;
  if (f === 'diario') return k > s ? k : s;
  if (k <= s) return s;
  if (f === 'hoje') return null;
  const d = parseKey(k), a = parseKey(s);
  if (f === 'semanal') { d.setDate(d.getDate() + ((a.getDay() - d.getDay() + 7) % 7)); return dkey(d); }
  // dia 31 num mês mais curto cai no último dia dele
  for (let n = 0; ; n += STEP[f]) {
    const y = a.getFullYear(), mo = a.getMonth() + n, last = new Date(y, mo + 1, 0), x = last.getFullYear() + '-' + pad(last.getMonth() + 1) + '-' + pad(Math.min(a.getDate(), last.getDate()));
    if (x >= k) return x;
  }
}
