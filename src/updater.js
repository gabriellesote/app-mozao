// src/updater.js
// Procura versão nova nas Releases do GitHub e troca o app sem reinstalar o APK.
import { CapacitorHttp } from '@capacitor/core';
import { CapacitorUpdater } from '@capgo/capacitor-updater';
import { isNative } from './native.js';
import { APP_VERSION, NATIVE_VERSION, REPO } from './version.js';
import { semverGt } from './util.js';

const MANIFEST = 'https://github.com/' + REPO + '/releases/latest/download/update.json';

export async function appReady() {
  if (!isNative) return;
  try { await CapacitorUpdater.notifyAppReady(); } catch (e) {}
}

// versão que está rodando agora (a do APK ou a última baixada)
export async function runningVersion() {
  if (!isNative) return APP_VERSION;
  try {
    const c = await CapacitorUpdater.current();
    return c.bundle && c.bundle.version && c.bundle.version !== 'builtin' ? c.bundle.version : APP_VERSION;
  } catch (e) { return APP_VERSION; }
}

// devolve null (nada novo) ou { version, notes, url, needsApk, apkUrl }
export async function checkUpdate() {
  if (!isNative) return null;
  try {
    const r = await CapacitorHttp.get({ url: MANIFEST + '?t=' + Date.now(), responseType: 'json' });
    if (r.status !== 200) return null;
    const m = typeof r.data === 'string' ? JSON.parse(r.data) : r.data;
    const cur = await runningVersion();
    if (!m || !m.version || !semverGt(m.version, cur)) return null;
    return { version: m.version, notes: m.notes || '', url: m.bundle, checksum: m.checksum || '', needsApk: (m.native || 1) > NATIVE_VERSION || !m.checksum, apkUrl: m.apk };
  } catch (e) { return null; }
}

export async function applyUpdate(u, onProgress) {
  let h;
  if (onProgress) h = await CapacitorUpdater.addListener('download', (e) => onProgress(e.percent || 0));
  try {
    // o plugin só aceita o pacote com o SHA-256 do zip (vem no update.json)
    const b = await CapacitorUpdater.download({ url: u.url, version: u.version, checksum: u.checksum });
    await CapacitorUpdater.set({ id: b.id }); // recarrega o app já na versão nova
  } finally { if (h) h.remove(); }
}
