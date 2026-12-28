// scripts/test-pair.mjs
// Teste do pareamento contra os emuladores do Firebase (auth + firestore).
// Uso: firebase emulators:start --project demo-mozao --only auth,firestore  e depois
//      node scripts/test-pair.mjs <papel> <arquivo-de-troca>
import fs from 'node:fs';
globalThis.__GANKA_EMU = '127.0.0.1';
const D = await import('../src/data.js');
const [role, file] = process.argv.slice(2);
const st = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
const save = () => fs.writeFileSync(file, JSON.stringify(st));
const wait = (cond, ms = 8000) => new Promise((res, rej) => { const t0 = Date.now(); const iv = setInterval(() => { const v = cond(); if (v) { clearInterval(iv); res(v); } else if (Date.now() - t0 > ms) { clearInterval(iv); rej(new Error('timeout')); } }, 100); });
const ok = (c, m) => { if (!c) { console.error('FALHOU:', m); process.exit(1); } console.log('ok -', m); };
const stamp = st.stamp || (st.stamp = Date.now()); save();

if (role === 'ela') {
  await D.signUp({ name: 'Gabrielle Teste', email: `ela${stamp}@teste.com`, password: 'senha1234', birthday: '2000-05-10', cycles: true, pronoun: 'ela' });
  const uid = D.currentUid();
  let me; const un = D.watchUser(uid, (u) => (me = u));
  await wait(() => me);
  ok(me.coupleId === null && me.cycles === true, 'cadastro da Gabi criou o perfil');
  const { coupleId, code } = await D.createCouple(me.name);
  ok(/^[A-Z0-9]{6}$/.test(code), 'código gerado: ' + D.showCode(code));
  st.code = code; st.coupleId = coupleId; st.ela = uid; save();
  D.setCouple(coupleId);
  let couple; D.watchCouple(coupleId, (c) => (couple = c));
  await wait(() => couple);
  ok(couple.members.length === 1 && Object.keys(couple.ach).length === 11, 'cantinho criado com as conquistas iniciais');
  console.log('esperando ele entrar…');
  await wait(() => couple && couple.members.length === 2, 60000);
  ok(couple.members[1] === JSON.parse(fs.readFileSync(file, 'utf8')).ele, 'ele entrou no cantinho (a tela dela muda sozinha)');
  const pid = couple.members[1];
  let partner; D.watchUser(pid, (u) => (partner = u));
  await wait(() => partner);
  ok(partner.name === 'Pedro Teste', 'ela consegue ler o perfil dele');
  await D.sendLove('vi um gatinho e lembrei de você');
  await D.patchCouple({ ['places.' + D.newKey()]: { name: 'japonês', by: uid, at: Date.now() } });
  await D.patchCouple({ ['letters.l1']: { title: 'abra quando sentir saudade', text: 'oi amor', from: uid, to: pid, unlockAt: '', at: Date.now() } });
  st.elaDone = true; save();
  console.log('PASSOU (ela)');
  process.exit(0);
}

if (role === 'ele') {
  await wait(() => JSON.parse(fs.readFileSync(file, 'utf8')).code, 30000);
  const s2 = JSON.parse(fs.readFileSync(file, 'utf8'));
  await D.signUp({ name: 'Pedro Teste', email: `ele${stamp}@teste.com`, password: 'senha1234', birthday: '', cycles: false, pronoun: 'ele' });
  const uid = D.currentUid();
  st.ele = uid; Object.assign(st, s2, { ele: uid }); save();
  const inv = await D.peekInvite(s2.code);
  ok(inv && inv.valid && inv.creatorName === 'Gabrielle Teste', 'ele vê de quem é o convite');
  let bad = null; try { await D.joinCouple('ZZZZZZ'); } catch (e) { bad = D.errMsg(e); }
  ok(bad && /não achei/.test(bad), 'código errado é recusado: ' + bad);
  await D.joinCouple(D.showCode(s2.code).toLowerCase());
  let me; D.watchUser(uid, (u) => (me = u));
  await wait(() => me && me.coupleId === s2.coupleId);
  ok(true, 'ele entrou com o código (aceita minúsculas e o ponto do meio)');
  D.setCouple(s2.coupleId);
  let couple; D.watchCouple(s2.coupleId, (c) => (couple = c));
  await wait(() => couple && couple.members.length === 2);
  ok(true, 'ele lê o cantinho');
  await wait(() => JSON.parse(fs.readFileSync(file, 'utf8')).elaDone, 30000);
  let love = []; D.watchLove((l) => (love = l));
  await wait(() => couple.letters && couple.letters.l1 && love.length);
  ok(love[0].text === 'vi um gatinho e lembrei de você' && couple.counts[s2.ela], 'o “lembrei de você” dela chegou nele');
  ok(couple.letters.l1.to === uid, 'a carta dela chegou pra ele');
  st.eleDone = true; save();
  console.log('PASSOU (ele)');
  process.exit(0);
}

if (role === 'intruso') {
  const s2 = JSON.parse(fs.readFileSync(file, 'utf8'));
  await D.signUp({ name: 'Intruso', email: `x${stamp}@teste.com`, password: 'senha1234', pronoun: 'ele', cycles: false });
  let denied = 0;
  try { await D.joinCouple(s2.code); } catch (e) { denied++; console.log('  entrar de novo com o código usado:', D.errMsg(e)); }
  D.setCouple(s2.coupleId);
  try { await D.patchCouple({ hack: 1 }); } catch (e) { denied++; console.log('  escrever no cantinho dos outros:', e.code); }
  const got = await new Promise((r) => D.watchCouple(s2.coupleId, () => r('leu'), (e) => r(e.code)));
  if (got !== 'leu') denied++;
  console.log('  ler o cantinho dos outros:', got);
  const pu = await new Promise((r) => D.watchUser(s2.ela, (u) => r(u ? 'leu' : 'negado')));
  if (pu === 'negado') denied++;
  console.log('  ler o perfil dela:', pu);
  ok(denied === 4, 'um terceiro não entra, não lê e não escreve nada do casal');
  console.log('PASSOU (intruso)');
  process.exit(0);
}
