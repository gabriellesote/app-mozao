// src/midia.js
// Escolhe foto, GIF ou vídeo e devolve pronto pra guardar no álbum: { tipo, blob, mime, capa, w, h, dur, cortado }.
// No celular quem abre e converte é o MidiaPlugin.java (HEIC, vídeo grande, HDR…). No navegador vai o que ele souber abrir.
import { Capacitor, registerPlugin } from '@capacitor/core';
import { isNative } from './native.js';

const Midia = registerPlugin('Midia');
const MB = 1024 * 1024;
const erro = (m) => Object.assign(new Error(m), { friendly: m });

// desenha numa folha menor. A capa é pequena de propósito: é ela que a lista do álbum carrega
const desenha = (fonte, w, h, max, q) => {
  const s = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s));
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); // PNG transparente não fica preto
  g.drawImage(fonte, 0, 0, c.width, c.height);
  return { c, q };
};
const capaDe = (fonte, w, h) => { const { c } = desenha(fonte, w, h, 400); return c.toDataURL('image/jpeg', 0.66); };
const abre = (blob) => new Promise((ok, no) => {
  const i = new Image(), u = URL.createObjectURL(blob);
  i.onload = () => { ok(i); setTimeout(() => URL.revokeObjectURL(u), 2000); };
  i.onerror = () => { URL.revokeObjectURL(u); no(erro('não consegui abrir essa foto')); };
  i.src = u;
});

async function deFoto(blob) {
  const i = await abre(blob), { c } = desenha(i, i.naturalWidth, i.naturalHeight, 1600);
  const menor = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.82));
  return { tipo: 'foto', blob: menor, mime: 'image/jpeg', capa: capaDe(i, i.naturalWidth, i.naturalHeight), w: c.width, h: c.height };
}
async function deGif(blob, mime) {
  if (blob.size > 8 * MB) throw erro('esse GIF é grande demais. O limite é 8 MB');
  const i = await abre(blob);
  return { tipo: 'gif', blob, mime, capa: capaDe(i, i.naturalWidth, i.naturalHeight), w: i.naturalWidth, h: i.naturalHeight };
}
async function deVideo(blob, mime) {
  if (blob.size > 10 * MB) throw erro('esse vídeo é grande demais pra mandar por aqui');
  const v = document.createElement('video'), u = URL.createObjectURL(blob);
  v.muted = true; v.preload = 'auto';
  try {
    await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(erro('não consegui abrir esse vídeo')); v.src = u; });
    if (isFinite(v.duration)) await new Promise((ok) => { v.onseeked = ok; v.currentTime = Math.min(1, v.duration / 3); });
    return { tipo: 'video', blob, mime, capa: capaDe(v, v.videoWidth, v.videoHeight), w: v.videoWidth, h: v.videoHeight, dur: isFinite(v.duration) ? v.duration : 0 };
  } finally { v.removeAttribute('src'); URL.revokeObjectURL(u); }
}
export function deArquivo(f) {
  if (f.type.startsWith('video/')) return deVideo(f, f.type);
  if (f.type === 'image/gif') return deGif(f, f.type);
  return deFoto(f);
}

const le = async (caminho, mime) => new Blob([await (await fetch(Capacitor.convertFileSrc(caminho))).blob()], { type: mime });
export async function escolheNaGaleria(onPct) {
  const l = await Midia.addListener('progresso', (e) => onPct(e.pct));
  try {
    const r = await Midia.escolher();
    if (r.cancelou) return null;
    const blob = await le(r.caminho, r.mime);
    if (r.tipo === 'gif') return await deGif(blob, r.mime);
    if (r.crua) return await deFoto(blob);
    const i = await abre(r.tipo === 'video' ? await le(r.capa, 'image/jpeg') : blob);
    return { tipo: r.tipo, blob, mime: r.mime, capa: capaDe(i, i.naturalWidth, i.naturalHeight), w: r.w, h: r.h, ...(r.tipo === 'video' ? { dur: r.dur, cortado: r.cortado } : {}) };
  } catch (e) {
    throw e.friendly ? e : erro(e.code ? e.message : 'não consegui abrir esse arquivo');
  } finally { l.remove(); }
}
export const cancelaEscolha = () => { if (isNative) Midia.cancelar().catch(() => {}); };

// ---------- guardado no celular: rever não baixa de novo ----------
const CAIXA = 'ganka-midia', chave = (id) => '/midia/' + id;
const caixa = () => (globalThis.caches ? caches.open(CAIXA) : Promise.reject(new Error('sem caches')));
export async function lembra(id) { try { const r = await (await caixa()).match(chave(id)); return r ? await r.blob() : null; } catch (e) { return null; } }
export async function guarda(id, blob) {
  try {
    const c = await caixa();
    await c.put(chave(id), new Response(blob, { headers: { 'content-type': blob.type } }));
    const ks = await c.keys();
    for (const k of ks.slice(0, Math.max(0, ks.length - 60))) await c.delete(k); // só as mais recentes
  } catch (e) { /* sem espaço: baixa de novo quando precisar */ }
}
export const esquece = (id) => caixa().then((c) => c.delete(chave(id))).catch(() => {});
export const esqueceTudo = () => (globalThis.caches ? caches.delete(CAIXA).catch(() => {}) : Promise.resolve());
