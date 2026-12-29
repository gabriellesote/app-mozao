// src/agenda.js
// O que o celular avisa sozinho, com hora marcada: remédio, data importante chegando e carta que já pode abrir.
// Só conta, sem tocar no celular, pra dar pra testar. Quem agenda é o native.js.
import { parseKey, dkey, addDays } from './util.js';
import { nextDose, medLabel } from './remedio-datas.js';
import { ciclo, divide, mimoDo, TPM } from './ciclo.js';

// quantas vezes pra frente cada remédio fica agendado (abrir o app renova)
const VEZES = { diario: 21, semanal: 8, mensal: 4, trimestral: 3, hoje: 1 };
const em = (k, hora) => { const d = parseKey(k), [h, m] = hora.split(':').map(Number); d.setHours(h, m, 0, 0); return d.getTime(); };
// próxima vez que um dia do ano cai de hoje em diante
function proxima(data, hoje) {
  const [, m, d] = data.split('-').map(Number), y = +hoje.slice(0, 4);
  for (const ano of [y, y + 1]) { const k = dkey(new Date(ano, m - 1, d)); if (k >= hoje) return k; }
}

export function agenda({ couple, me, partner, pId, pNick }, agora = Date.now()) {
  const hoje = dkey(new Date(agora)), out = [], quer = (g) => (me.avisos || {})[g] !== false;
  const add = (key, k, hora, title, body, tela) => { const at = em(k, hora); if (at > agora) out.push({ key, at, title, body, tela }); };

  for (const [id, m] of Object.entries((couple.meds || {})[me.id] || {})) {
    if (!m.time) continue;
    let k = hoje;
    for (let n = VEZES[m.freq || 'diario'] || 1; n > 0; n--) {
      const d = nextDose(m, k);
      if (!d) break;
      const tomou = (((couple.logs || {})[d] || {})[me.id] || {}).meds;
      if (!(tomou && tomou[id])) add('med' + id + d, d, m.time, 'hora do remédio', medLabel(m) + (m.desc ? ' · ' + m.desc : ''), 'registro');
      k = addDays(d, 1);
    }
  }

  if (quer('datas')) {
    const data = (key, k, nome) => { add(key + 'v' + k, addDays(k, -1), '09:00', 'é amanhã!', nome, 'calendario'); add(key + 'd' + k, k, '09:00', 'é hoje!', nome, 'calendario'); };
    for (const [id, e] of Object.entries(couple.events || {})) {
      if (!e.date) continue;
      if (!e.yearly || e.date >= hoje) { if (e.date >= hoje) data('ev' + id, e.date, e.t); } else data('ev' + id, proxima(e.date, hoje), e.t);
    }
    if (partner && partner.birthday) data('niver' + pId, proxima(partner.birthday, hoje), 'aniversário de ' + pNick);
    if (me.birthday) { const k = proxima(me.birthday, hoje); add('meu' + k, k, '09:00', 'feliz aniversário!', 'hoje o dia é todo seu', 'home'); }
  }
  if (quer('mimos')) for (const [id, l] of Object.entries(couple.letters || {})) if (l.to === me.id && l.unlockAt && l.unlockAt >= hoje) add('carta' + id + l.unlockAt, l.unlockAt, '09:00', 'uma carta de ' + pNick + ' já pode ser aberta', l.title, 'cartas');

  for (const [id, x] of Object.entries(couple.capsulas || {})) if (x.abre && x.abre >= hoje) add('capsula' + id + x.abre, x.abre, '09:00', 'a cápsula do tempo abriu!', x.title, 'capsula');

  // dias mais sensíveis do par, só se ele deixou avisar. O texto não conta o motivo
  const c = quer('cuidado') && divide(partner) && ciclo(couple.logs, pId, hoje);
  if (c) {
    const antes = addDays(c.proxima, -TPM), dois = addDays(c.inicio, 1);
    add('cuida' + antes, antes, '10:00', 'modo carinho ligado', pNick + ' pode ficar mais sensível nos próximos dias. Ideia: ' + mimoDo(antes, partner)[4], 'calendario');
    add('cuida' + dois, dois, '10:00', 'hoje pode ser um dia puxado', 'um cuidado pra ' + pNick + ': ' + mimoDo(dois, partner)[4], 'calendario');
  }

  return out.sort((a, b) => a.at - b.at).slice(0, 150);
}
