// src/native.js
// recursos do celular (com alternativa quando roda no navegador)
import { useEffect, useRef } from 'preact/hooks';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { Share } from '@capacitor/share';
import { Clipboard } from '@capacitor/clipboard';
import { Haptics } from '@capacitor/haptics';
import { LocalNotifications } from '@capacitor/local-notifications';
import { PushNotifications } from '@capacitor/push-notifications';
import { PUSH, AVISOS_URL } from './version.js';

export const isNative = Capacitor.isNativePlatform();

// botão voltar do Android: fecha a janelinha aberta ou faz o que a tela pedir (null = outra tela cuida)
export function useBack(fn) {
  const ref = useRef(fn);
  ref.current = fn;
  const on = !!fn;
  useEffect(() => {
    if (!isNative || !on) return;
    const h = CapApp.addListener('backButton', () => {
      if (document.querySelector('.teclado')) document.activeElement.blur();
      else if (document.querySelector('.sheet-bg')) window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      else if (ref.current) ref.current();
    });
    return () => { h.then((x) => x.remove()); };
  }, [on]);
}
export const leaveApp = () => { if (isNative) CapApp.minimizeApp(); };

export async function share(text) {
  try {
    if (isNative) return await Share.share({ text });
    if (navigator.share) return await navigator.share({ text });
  } catch (e) { /* cancelou */ return; }
  await copy(text);
}
export async function copy(text) {
  try {
    if (isNative) return await Clipboard.write({ string: text });
    await navigator.clipboard.writeText(text);
  } catch (e) { /* sem permissão */ }
}

// tum-tum: duas batidas, três vezes
export async function heartbeat() {
  const beat = async (ms) => {
    if (isNative) { try { await Haptics.vibrate({ duration: ms }); } catch (e) {} }
    else if (navigator.vibrate) navigator.vibrate(ms);
  };
  for (let i = 0; i < 3; i++) {
    await beat(90); await wait(160); await beat(140); await wait(650);
  }
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- notificações locais ----------
// bichinho do par nas notificações: silhueta no alto da tela, colorido dentro (scripts/gera-bichos.mjs)
let bicho = null;
export const setBicho = (b) => { bicho = b; };
const icones = () => (bicho ? { smallIcon: 'ic_bicho_' + bicho.b, largeIcon: 'bicho_' + bicho.b + '_' + bicho.c } : { smallIcon: 'ic_stat_heart' });
let permOk = null;
export async function askNotifPermission() {
  if (!isNative) return false;
  try {
    let p = await LocalNotifications.checkPermissions();
    if (p.display !== 'granted') p = await LocalNotifications.requestPermissions();
    permOk = p.display === 'granted';
  } catch (e) { permOk = false; }
  return permOk;
}
async function canNotify() {
  if (!isNative) return false;
  if (permOk === null) await askNotifPermission();
  return permOk;
}
// id numérico estável a partir de um texto
export function nid(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return Math.abs(h) % 2000000000;
}
// como estão os avisos neste celular: permissão e horário certinho (o Android 14 nasce com ele desligado)
export async function notifStatus() {
  if (!isNative) return null;
  let on = false, exact = true;
  try { on = (await LocalNotifications.checkPermissions()).display === 'granted'; permOk = on; } catch (e) {}
  try { exact = (await LocalNotifications.checkExactNotificationSetting()).exact_alarm === 'granted'; } catch (e) {}
  return { on, exact };
}
export async function openExactSetting() { try { await LocalNotifications.changeExactNotificationSetting(); } catch (e) {} }
// daqui a 5 segundos, pra dar tempo de sair do app e ver chegando
export async function testNotif() {
  if (!(await askNotifPermission())) return false;
  try { await LocalNotifications.schedule({ notifications: [{ id: 77, title: 'oi, sou eu, o Ganka', body: 'as notificações estão funcionando neste celular', ...icones(), schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true } }] }); return true; } catch (e) { return false; }
}
export async function notifyNow(title, body, key) {
  if (!(await canNotify())) return;
  try { await LocalNotifications.schedule({ notifications: [{ id: nid(key || title + body + Date.now()), title, body, ...icones() }] }); } catch (e) {}
}
// ---------- avisos com o app fechado (Firebase Cloud Messaging) ----------
let pushOk = false; // este celular já está registrado: o servidor avisa, o app não repete
export const pushActive = () => pushOk;
let openCb = null, openLater = null;
// abre(tela, item): item é o id de uma coisa daquela tela (a carta do widget)
const abre = (tela, item) => { if (!tela) return; if (openCb) openCb(tela, item); else openLater = [tela, item]; };
export function onOpenScreen(cb) {
  openCb = cb;
  if (openLater) { cb(...openLater); openLater = null; }
  return () => { openCb = null; };
}
// tocou num aviso que o próprio celular agendou: abre a tela dele
if (isNative) LocalNotifications.addListener('localNotificationActionPerformed', (a) => abre(((a.notification || {}).extra || {}).tela));
export function startPush(onToken, onArrive) {
  if (!isNative || !PUSH || !AVISOS_URL) return () => {};
  const hs = [
    PushNotifications.addListener('registration', (t) => { pushOk = true; onToken(t.value); }),
    // chegou com o app aberto: o Android não mostra nada, então o app mostra
    PushNotifications.addListener('pushNotificationReceived', (n) => onArrive && onArrive(n)),
    PushNotifications.addListener('registrationError', (e) => console.warn('push', e)),
    PushNotifications.addListener('pushNotificationActionPerformed', (a) => { const d = (a.notification || {}).data || {}; abre(d.tela, d.item); })
  ];
  (async () => {
    try {
      if (!(await askNotifPermission())) return;
      await PushNotifications.createChannel({ id: 'carinho', name: 'recadinhos do seu amor', description: 'lembrei de você, cutucões, cartas, vales e lembretes', importance: 5, visibility: 0, vibration: true });
      await PushNotifications.register();
    } catch (e) { console.warn('push', e); }
  })();
  return () => { pushOk = false; hs.forEach((h) => h.then((x) => x.remove())); };
}
// saiu da conta: os avisos agendados dela não podem continuar tocando
export async function clearScheduled() {
  if (!isNative) return;
  try {
    const pend = await LocalNotifications.getPending();
    if (pend.notifications.length) await LocalNotifications.cancel({ notifications: pend.notifications.map((n) => ({ id: n.id })) });
  } catch (e) {}
}
// agenda uma lista completa (tira as antigas do mesmo grupo antes)
let fila = Promise.resolve(); // uma de cada vez, senão uma lista velha pode voltar por cima da nova
export const replaceScheduled = (group, list) => (fila = fila.then(() => reschedule(group, list)).catch(() => {}));
async function reschedule(group, list) {
  if (!(await canNotify())) return;
  try {
    const pend = await LocalNotifications.getPending();
    const mine = pend.notifications.filter((n) => n.extra && n.extra.group === group).map((n) => ({ id: n.id }));
    if (mine.length) await LocalNotifications.cancel({ notifications: mine });
    const now = Date.now();
    const notifs = list
      .filter((n) => n.repeats || n.at > now)
      .slice(0, 150)
      .map((n) => ({
        id: nid(group + ':' + n.key), title: n.title, body: n.body, ...icones(), extra: { group, tela: n.tela || '' },
        schedule: n.repeats ? { on: { hour: n.hour, minute: n.minute }, allowWhileIdle: true } : { at: new Date(n.at), allowWhileIdle: true },
        ...(n.silent ? { silent: true } : {})
      }));
    if (notifs.length) await LocalNotifications.schedule({ notifications: notifs });
  } catch (e) { console.warn('notif', e); }
}
