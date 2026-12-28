// src/data.js
// Tudo que fala com o servidor (Firebase Auth + Firestore) fica aqui.
import { initializeApp } from 'firebase/app';
import {
  initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, connectAuthEmulator,
  createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, sendPasswordResetEmail,
  onAuthStateChanged, updateProfile
} from 'firebase/auth';
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager, memoryLocalCache, connectFirestoreEmulator,
  doc, collection, getDoc, getDocFromServer, enableNetwork, disableNetwork, setDoc, updateDoc, addDoc, deleteDoc, onSnapshot, runTransaction, writeBatch,
  serverTimestamp, Timestamp, increment, deleteField, query, orderBy, limit
} from 'firebase/firestore';
import cfg from './firebase-config.js';
import { AVISOS_URL } from './version.js';
import { SEED_ACH, SEED_BUCKET, SEED_EVENTS } from './seed.js';
import { uid as newId, dkey } from './util.js';

const EMU = (import.meta.env && import.meta.env.VITE_EMU) || globalThis.__GANKA_EMU; // ex.: "127.0.0.1" pra testar com os emuladores
export const configured = !!(EMU || (cfg && cfg.apiKey && cfg.projectId));

let app, auth, db;
if (configured) {
  app = initializeApp(EMU ? { apiKey: 'demo-key', projectId: 'demo-mozao', authDomain: 'demo-mozao.firebaseapp.com' } : cfg);
  auth = initializeAuth(app, { persistence: typeof indexedDB !== 'undefined' ? [indexedDBLocalPersistence, browserLocalPersistence] : [] });
  let cache;
  try { cache = EMU ? memoryLocalCache() : persistentLocalCache({ tabManager: persistentMultipleTabManager() }); }
  catch (e) { cache = memoryLocalCache(); }
  db = initializeFirestore(app, { localCache: cache, experimentalAutoDetectLongPolling: true });
  if (EMU) {
    connectAuthEmulator(auth, 'http://' + EMU + ':9099', { disableWarnings: true });
    connectFirestoreEmulator(db, EMU, 8080);
  }
}

// ---------- erros em português ----------
export function errMsg(e) {
  const c = (e && e.code) || '';
  const map = {
    'auth/invalid-email': 'esse e-mail não parece certo',
    'auth/missing-email': 'coloca o seu e-mail',
    'auth/missing-password': 'falta a senha',
    'auth/weak-password': 'a senha precisa ter pelo menos 8 caracteres',
    'auth/email-already-in-use': 'já existe uma conta com esse e-mail. Tenta entrar',
    'auth/invalid-credential': 'e-mail ou senha não batem',
    'auth/wrong-password': 'e-mail ou senha não batem',
    'auth/user-not-found': 'não achei conta com esse e-mail',
    'auth/too-many-requests': 'muitas tentativas. Espera um pouquinho e tenta de novo',
    'auth/network-request-failed': 'sem internet agora. Tenta de novo quando conectar',
    'unavailable': 'sem internet agora. Tenta de novo quando conectar',
    'deadline-exceeded': 'a internet está lenta. Tenta de novo',
    'permission-denied': 'esse código não vale mais. Pede um novo pro seu amor'
  };
  return map[c] || (e && e.friendly) || 'deu algo errado. Tenta de novo';
}
function fail(msg) { const e = new Error(msg); e.friendly = msg; return e; }
// se o servidor recusa uma gravação que sempre deveria passar, faltou publicar as regras do Firestore
async function rulesGuard(p) {
  try { return await p; } catch (e) {
    if (e && e.code === 'permission-denied') throw fail('o servidor recusou a gravação. Confere se as regras do Firestore (arquivo firestore.rules) foram publicadas');
    throw e;
  }
}

// Sem internet, o Firestore guarda a gravação no celular e manda sozinho quando a conexão volta,
// mas a promessa dele só termina nessa hora. As telas esperam no máximo 2,5 s e seguem em frente.
export const PENDING = 'pendente';
const soon = (p) => Promise.race([p, new Promise((r) => setTimeout(() => r(PENDING), 2500))]);

// ---------- conta ----------
export const onAuth = (cb) => (configured ? onAuthStateChanged(auth, cb) : (cb(null), () => {}));
export const currentUid = () => auth && auth.currentUser && auth.currentUser.uid;

export async function signUp({ name, email, password, birthday, cycles, pronoun, avatar, palette }) {
  if (!name.trim()) throw fail('qual é o seu nome?');
  if ((password || '').length < 8) throw fail('a senha precisa ter pelo menos 8 caracteres');
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await updateProfile(cred.user, { displayName: name.trim() });
  await rulesGuard(setDoc(doc(db, 'users', cred.user.uid), {
    name: name.trim(), email: email.trim(), birthday: birthday || '', cycles: !!cycles, pronoun: pronoun || 'ela',
    photo: '', avatar: avatar || null, nicks: [], palette: palette || 'rosa', coupleId: null, createdAt: serverTimestamp(),
    notif: { manha: { on: true, time: '08:00' }, almoco: { on: true, time: '12:30' }, tarde: { on: true, time: '16:00' }, janta: { on: true, time: '20:00' }, madrugada: { on: false, time: '03:00' } }
  }));
  return cred.user;
}
export const logIn = (email, password) => signInWithEmailAndPassword(auth, email.trim(), password);
export async function logOut() {
  // este celular para de receber os avisos desta conta
  try { await soon(updateDoc(doc(db, 'users', currentUid()), { push: deleteField() })); } catch (e) { /* sai mesmo assim */ }
  return signOut(auth);
}
export const resetPassword = (email) => sendPasswordResetEmail(auth, email.trim());

export function watchUser(id, cb) {
  return onSnapshot(doc(db, 'users', id), (s) => cb(s.exists() ? { id, ...s.data() } : null), () => cb(null));
}
export const updateMe = (patch) => soon(updateDoc(doc(db, 'users', currentUid()), patch));

// ---------- pareamento ----------
const inTime = (p) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(fail('a internet está lenta. Tenta de novo')), 20000))]);
const ALPH = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function genCode() {
  let s = '';
  const a = new Uint32Array(6);
  crypto.getRandomValues(a);
  for (let i = 0; i < 6; i++) s += ALPH[a[i] % ALPH.length];
  return s;
}
export const normCode = (s) => (s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
export const showCode = (c) => (c ? c.slice(0, 3) + '·' + c.slice(3) : '');

function seedCouple(me) {
  const ach = {}, bucket = {}, events = {};
  SEED_ACH.forEach((a, i) => { ach['a' + i] = { ...a, order: i, by: me }; });
  SEED_BUCKET.forEach((t, i) => { bucket['b' + i] = { title: t, done: false, order: i, by: me }; });
  SEED_EVENTS.forEach((e, i) => { events['e' + i] = { ...e, by: me }; });
  return { ach, bucket, events, places: {}, letters: {}, vales: {}, rems: {}, answers: {}, logs: {}, meds: {}, occ: {}, counts: {}, poke: null };
}

// cria o cantinho e um convite que vale 24 horas.
// Transação, e não gravação em lote: o lote aparece neste celular antes de chegar no servidor, o app já ia
// escutar um cantinho que ainda não existia, era recusado e voltava pro começo sem dizer nada.
export async function createCouple(myName) {
  const me = currentUid();
  const cref = doc(collection(db, 'couples'));
  const code = genCode();
  await rulesGuard(inTime(runTransaction(db, async (tx) => {
    tx.set(cref, { members: [me], createdBy: me, createdAt: serverTimestamp(), inviteCode: code, ...seedCouple(me) });
    tx.set(doc(db, 'invites', code), {
      coupleId: cref.id, createdBy: me, creatorName: myName || '', createdAt: serverTimestamp(),
      expiresAt: Timestamp.fromMillis(Date.now() + 24 * 3600 * 1000), usedBy: null
    });
    tx.update(doc(db, 'users', me), { coupleId: cref.id });
  })));
  return { coupleId: cref.id, code };
}

// gera um código novo pro mesmo cantinho (quando o anterior venceu)
export async function newInvite(coupleId, myName) {
  const me = currentUid();
  const code = genCode();
  const b = writeBatch(db);
  b.set(doc(db, 'invites', code), {
    coupleId, createdBy: me, creatorName: myName || '', createdAt: serverTimestamp(),
    expiresAt: Timestamp.fromMillis(Date.now() + 24 * 3600 * 1000), usedBy: null
  });
  b.update(doc(db, 'couples', coupleId), { inviteCode: code });
  await b.commit();
  return code;
}

export async function peekInvite(code) {
  const s = await getDoc(doc(db, 'invites', normCode(code)));
  if (!s.exists()) return null;
  const d = s.data();
  return { ...d, valid: !d.usedBy && d.expiresAt.toMillis() > Date.now() && d.createdBy !== currentUid() };
}

export async function joinCouple(rawCode) {
  const me = currentUid();
  const code = normCode(rawCode);
  if (code.length !== 6) throw fail('o código tem 6 letras e números');
  await runTransaction(db, async (tx) => {
    const iref = doc(db, 'invites', code);
    const inv = await tx.get(iref);
    if (!inv.exists()) throw fail('não achei esse código. Confere se digitou certinho');
    const d = inv.data();
    if (d.createdBy === me) throw fail('esse é o seu próprio código. Manda ele pro seu amor');
    if (d.usedBy) throw fail('esse código já foi usado');
    if (d.expiresAt.toMillis() < Date.now()) throw fail('esse código venceu. Pede um novo');
    tx.update(doc(db, 'couples', d.coupleId), { members: [d.createdBy, me], joinCode: code, joinedAt: serverTimestamp() });
    tx.update(iref, { usedBy: me, usedAt: serverTimestamp() });
    tx.update(doc(db, 'users', me), { coupleId: d.coupleId });
  });
}

// ---------- dados do casal ----------
let CID = null;
export const setCouple = (id) => { CID = id; };
const cdoc = () => doc(db, 'couples', CID);

export function watchCouple(id, cb, onErr) {
  return onSnapshot(doc(db, 'couples', id), (s) => cb(s.exists() ? { id, ...s.data() } : null), onErr);
}
// pergunta direto pro servidor, sem depender do aviso em tempo real
export async function fetchCouple(id) {
  const s = await getDocFromServer(doc(db, 'couples', id));
  return s.exists() ? { id, ...s.data() } : null;
}
// o Android congela o app em segundo plano e a conexão pode voltar morta: abre outra na hora
let reconnecting = null;
export function reconnect() {
  if (!configured) return Promise.resolve();
  if (!reconnecting) reconnecting = disableNetwork(db).catch(() => {}).then(() => enableNetwork(db)).catch(() => {}).then(() => { reconnecting = null; });
  return reconnecting;
}
// Depois que a gravação chega no banco, pede pro servidor avisar o celular do outro (servidor/Avisos.gs).
// Sem internet, a gravação espera a conexão voltar, e o aviso vai junto. Se ele falhar, o recado já está salvo.
function tell(write, tipo, id) {
  if (AVISOS_URL) write.then(async (r) => {
    const t = await auth.currentUser.getIdToken();
    await fetch(AVISOS_URL, { method: 'POST', mode: 'no-cors', keepalive: true, body: JSON.stringify({ t, tipo, id: String(typeof id === 'function' ? id(r) : id) }) });
  }).catch(() => {});
  return write;
}
// patch com caminhos tipo "places.abc": {...}. aviso: [tipo, id] quando o outro precisa saber
export const patchCouple = (patch, aviso) => { const w = updateDoc(cdoc(), patch); return soon(aviso ? tell(w, ...aviso) : w); };
export const delField = deleteField;
export const inc = increment;
export const newKey = newId;

export async function sendLove(text) {
  const me = currentUid(), today = dkey(), at = Date.now();
  return soon(tell(Promise.all([
    addDoc(collection(db, 'couples', CID, 'love'), { from: me, text: (text || '').trim().slice(0, 140), at, day: today }),
    updateDoc(cdoc(), { ['counts.' + me + '.' + today]: increment(1), lastLove: { from: me, text: (text || '').trim().slice(0, 140), at } })
  ]), 'love', at));
}
export function watchLove(cb) {
  const q = query(collection(db, 'couples', CID, 'love'), orderBy('at', 'desc'), limit(40));
  return onSnapshot(q, (s) => cb(s.docs.map((d) => ({ id: d.id, ...d.data() }))), () => cb([]));
}
export const poke = () => { const at = Date.now(); return soon(tell(updateDoc(cdoc(), { poke: { from: currentUid(), at } }), 'poke', at)); };

// fotos ficam como imagem comprimida dentro de documentos (cabe no plano grátis)
export function watchPhotos(cb) {
  const q = query(collection(db, 'couples', CID, 'photos'), orderBy('at', 'desc'), limit(60));
  return onSnapshot(q, (s) => cb(s.docs.map((d) => ({ id: d.id, ...d.data() }))), () => cb([]));
}
export const addPhoto = (p) => soon(tell(addDoc(collection(db, 'couples', CID, 'photos'), { ...p, by: currentUid(), at: Date.now() }), 'foto', (d) => d.id));
export const delPhoto = (id) => soon(deleteDoc(doc(db, 'couples', CID, 'photos', id)));
