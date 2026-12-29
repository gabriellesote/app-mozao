// src/retro.js
// olhar pra trás: a lembrança de "neste dia" e o resumo do mês. Só conta, sem tela.
import { dkey, parseKey, addDays } from './util.js';
import { HUMOR_F, mesmoHumor } from './humores.js';

// o mesmo dia, n meses antes (31 de março não tem par em fevereiro)
function mesesAntes(k, n) {
  const d = parseKey(k), x = new Date(d.getFullYear(), d.getMonth() - n, d.getDate());
  return x.getDate() === d.getDate() ? dkey(x) : null;
}
const VALOR = { camera: 5, trophy: 4, envelope: 3, sparkle: 2, gift: 1 };
export function nesteDia(hist, hoje = dkey()) {
  const voltas = [];
  for (let a = 10; a > 0; a--) voltas.push([mesesAntes(hoje, a * 12), a === 1 ? 'há um ano' : 'há ' + a + ' anos']);
  for (let m = 11; m > 0; m--) voltas.push([mesesAntes(hoje, m), m === 1 ? 'há um mês' : 'há ' + m + ' meses']);
  voltas.push([addDays(hoje, -7), 'há uma semana']);
  for (const [k, quando] of voltas) {
    const x = ((k && hist[k]) || []).filter((i) => VALOR[i.ic]).sort((a, b) => VALOR[b.ic] - VALOR[a.ic])[0];
    if (x) return { ...x, quando, dia: k };
  }
  return null;
}

// ym = 'AAAA-MM'
export function resumoDoMes({ couple, photos, myId, pId }, hist, ym) {
  const dias = Object.keys(hist).filter((k) => k.startsWith(ym)), itens = dias.flatMap((k) => hist[k]);
  const n = (ic) => itens.filter((x) => x.ic === ic).length;
  const soma = (id) => Object.entries((couple.counts || {})[id] || {}).reduce((s, [k, v]) => s + (k.startsWith(ym) ? v : 0), 0);
  const logs = Object.entries(couple.logs || {}).filter(([k]) => k.startsWith(ym)).map(([, d]) => d);
  const campeao = (l) => { const c = {}; l.forEach((x) => { c[x] = (c[x] || 0) + 1; }); const m = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; return m ? { nome: m[0], n: m[1] } : null; };
  const de = (id) => {
    const h = logs.map((d) => (d[id] || {}).humor || []);
    return { humor: campeao(h.flatMap((l) => l.map((x) => HUMOR_F.find((f) => mesmoHumor(f, x)) || x))), dia: campeao(logs.flatMap((d) => (d[id] || {}).dia || [])), registros: h.filter((l) => l.length).length };
  };
  const cheio = dias.map((k) => [k, hist[k].length]).sort((a, b) => b[1] - a[1])[0];
  return {
    fotos: photos.filter((p) => dkey(new Date(p.at)).startsWith(ym)), cartas: n('envelope'), vales: itens.filter((x) => x.ic === 'gift').length, juntos: itens.filter((x) => x.ic === 'sparkle' && x.feito).length,
    perguntas: Object.entries(couple.answers || {}).filter(([k, a]) => k.startsWith(ym) && a[myId] && a[pId]).length, treinos: n('halter'), conquistas: itens.filter((x) => x.ic === 'trophy'), lembrei: [soma(myId), soma(pId)],
    eu: de(myId), par: de(pId), cheio: cheio ? { k: cheio[0], n: cheio[1] } : null, vazio: !itens.length && !logs.length
  };
}
