// src/historico.js
// o que aconteceu no app em cada dia, montado a partir das datas que cada coisa já guarda
import { dkey, fmtTime } from './util.js';
import { resumoTreino } from './treinos.js';

const TIPO = { video: 'um vídeo', gif: 'um GIF' };
export function historico({ couple, photos, treinos, myId, pId, pNick }) {
  const dias = {};
  const nome = (id) => (id === myId ? 'você' : pNick);
  const poe = (k, x) => { (dias[k] = dias[k] || []).push(x); };
  // quando = horário em ms, ou só o dia
  const add = (quando, ic, t, sub, tela, id, extra) => {
    if (!quando) return;
    const hora = typeof quando === 'number';
    poe(hora ? dkey(new Date(quando)) : quando, { ms: hora ? quando : 0, hora: hora ? fmtTime(quando) : '', ic, t, sub, tela, id, ...extra });
  };
  const cada = (o, f) => Object.entries(o || {}).forEach(([id, v]) => v && f(id, v));

  cada(couple.letters, (id, l) => {
    if (!l.from) return;
    add(l.at, 'envelope', nome(l.from) + ' escreveu uma carta', l.title, 'cartas', id);
    (l.edits || []).forEach((q) => add(q, 'notepad', nome(l.from) + ' editou uma carta', l.title, 'cartas', id));
    (l.lidas || []).forEach((q) => add(q, 'envHeart', nome(l.to) + ' leu a carta até o fim', l.title, 'cartas', id));
  });
  (photos || []).forEach((p) => add(p.at, 'camera', nome(p.by) + ' guardou ' + (TIPO[p.tipo] || 'uma foto'), p.cap, 'album', p.id, { img: p.data }));
  (treinos || []).forEach((t) => add(dkey(new Date(t.at)) === t.dia ? t.at : t.dia, 'halter', nome(t.by) + ' treinou', resumoTreino(t), 'treino', t.id, t.data ? { img: t.data } : {}));
  cada(couple.vales, (id, v) => {
    add(v.at, 'ticket', nome(v.from) + ' deu um vale', v.title, 'vales', id);
    add(v.redeemedAt, 'gift', nome(v.to) + ' resgatou um vale', v.title, 'vales', id);
  });
  cada(couple.rems, (id, r) => {
    if ((r.from === pId && r.to === pId) || r.auto === 'capsula' || r.auto === 'treino') return; // lembrete do outro pra si mesmo não interessa aqui
    add(r.at, 'bell', nome(r.from) + (r.auto ? ' pediu um carinho extra' : ' criou um lembrete'), r.text, 'lembretes', id);
    if (r.done) add(r.doneAt, 'bell', nome(r.to) + ' cumpriu um lembrete', r.text, 'lembretes', id);
  });
  cada(couple.bucket, (id, b) => {
    // antes da 1.7 a hora de criação ficava só na ordem da lista
    if (b.by) add(b.at || (b.order > 1e12 ? b.order : 0), 'sparkle', nome(b.by) + ' quer fazer junto', b.title, 'juntos', id);
    if (b.done) add(b.doneAt, 'sparkle', 'vocês fizeram juntos', b.title, 'juntos', id, { feito: true });
  });
  cada(couple.capsulas, (id, c) => {
    add(c.at, 'capsula', nome(c.by) + ' criou uma cápsula do tempo', c.title, 'capsula', id);
    cada(c.partes, (uid, p) => { if (uid !== c.by) add(p.at, 'capsula', nome(uid) + ' guardou algo na cápsula', c.title, 'capsula', id); });
    if (c.abre <= dkey()) add(c.abre, 'capsula', 'a cápsula do tempo abriu', c.title, 'capsula', id);
  });
  cada(couple.ach, (id, a) => { if (!a.locked && !a.approx) add(a.date, 'trophy', 'conquista de vocês', a.title, 'conquistas', id); });
  cada(couple.places, (id, p) => add(p.at, 'flower', nome(p.by) + ' colocou um lugar na roleta', p.name, 'roleta', id));
  cada(couple.answers, (k, a) => {
    if (a[myId] || a[pId]) add(k, 'chat', a[myId] && a[pId] ? 'vocês responderam a pergunta' : nome(a[myId] ? myId : pId) + ' respondeu a pergunta', '', 'pergunta', k, { pergunta: true });
  });
  const c = couple.counts || {}, meu = c[myId] || {}, seu = c[pId] || {};
  new Set([...Object.keys(meu), ...Object.keys(seu)]).forEach((k) => {
    const vezes = (n) => n + (n === 1 ? ' vez' : ' vezes');
    if (meu[k] || seu[k]) add(k, 'thought', 'vocês lembraram um do outro', [meu[k] && 'você ' + vezes(meu[k]), seu[k] && pNick + ' ' + vezes(seu[k])].filter(Boolean).join(' · '), 'lembrei');
  });
  for (const k in dias) dias[k].sort((a, b) => a.ms - b.ms);
  return dias;
}
