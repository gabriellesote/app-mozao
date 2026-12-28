// src/native.js
// recursos do celular (com alternativa quando roda no navegador)
import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';
import { Clipboard } from '@capacitor/clipboard';
import { Haptics } from '@capacitor/haptics';
import { LocalNotifications } from '@capacitor/local-notifications';

export const isNative = Capacitor.isNativePlatform();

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
export async function notifyNow(title, body, key) {
  if (!(await canNotify())) return;
  try { await LocalNotifications.schedule({ notifications: [{ id: nid(key || title + body + Date.now()), title, body, smallIcon: 'ic_stat_heart' }] }); } catch (e) {}
}
// agenda uma lista completa (tira as antigas do mesmo grupo antes)
export async function replaceScheduled(group, list) {
  if (!(await canNotify())) return;
  try {
    const pend = await LocalNotifications.getPending();
    const mine = pend.notifications.filter((n) => n.extra && n.extra.group === group).map((n) => ({ id: n.id }));
    if (mine.length) await LocalNotifications.cancel({ notifications: mine });
    const now = Date.now();
    const notifs = list
      .filter((n) => n.repeats || n.at > now)
      .slice(0, 60)
      .map((n) => ({
        id: nid(group + ':' + n.key), title: n.title, body: n.body, smallIcon: 'ic_stat_heart', extra: { group },
        schedule: n.repeats ? { on: { hour: n.hour, minute: n.minute }, allowWhileIdle: true } : { at: new Date(n.at), allowWhileIdle: true },
        ...(n.silent ? { silent: true } : {})
      }));
    if (notifs.length) await LocalNotifications.schedule({ notifications: notifs });
  } catch (e) { console.warn('notif', e); }
}
