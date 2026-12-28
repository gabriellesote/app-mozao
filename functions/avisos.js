// functions/avisos.js
// decide quais avisos uma mudança gera. Só lógica, sem Firebase, pra dar pra testar sozinho.
const first = (n) => (n || '').trim().split(/\s+/)[0];
// como quem recebe chama quem mandou
export const nick = (to, from) => ((to && to.nicks) || []).filter(Boolean)[0] || first(from && from.name) || 'seu amor';
const cut = (s, n = 140) => { s = String(s || '').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };

// recadinho novo em couples/{cid}/love
export function avisoLove(love, members) {
  const to = members.find((m) => m !== love.from);
  if (!to || !members.includes(love.from)) return [];
  return [{ to, from: love.from, title: (n) => n + ' pensou em ti', body: cut(love.text) || 'lembrou de você agora', tela: 'lembrei' }];
}
// o documento do casal mudou: compara antes e depois
export function avisosCouple(before, after) {
  const out = [], members = after.members || [], other = (id) => members.find((m) => m !== id);
  const add = (from, to, title, body, tela) => { if (from && to && from !== to && members.includes(from) && members.includes(to)) out.push({ from, to, title, body: cut(body), tela }); };
  const p = after.poke, q = before.poke;
  if (p && p.at !== (q && q.at)) add(p.from, other(p.from), (n) => 'tum-tum: ' + n, 'te deu um cutucão', 'interagir');
  const novos = (k) => Object.entries(after[k] || {}).filter(([id]) => !(before[k] || {})[id]).map(([, v]) => v);
  novos('letters').forEach((l) => add(l.from, l.to, (n) => n + ' te escreveu uma carta', l.title, 'cartas'));
  novos('vales').forEach((v) => add(v.from, v.to, (n) => 'vale novo de ' + n, v.title, 'vales'));
  novos('rems').forEach((r) => add(r.from, r.to, (n) => 'lembrete de ' + n, r.text, 'lembretes'));
  Object.entries(after.vales || {}).forEach(([id, v]) => {
    const old = (before.vales || {})[id];
    if (old && !old.redeemedAt && v.redeemedAt) add(v.to, v.from, (n) => n + ' resgatou um vale', v.title, 'vales');
  });
  return out;
}
