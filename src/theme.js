// src/theme.js
export const PALS = [
  { id: 'rosa', name: 'ganka', accent: '#EA8EAB', strong: '#9E3A63', deep: '#4A2C3A', soft: '#FFE4EC', bg: '#FFF3F7', alt: '#F6C3D2', card: '#FFF7FA', muted: '#6F6875', pk: '#E05A86', pkl: '#F3A6BF' },
  { id: 'lavanda', name: 'lavanda', accent: '#A98BEB', strong: '#7552C9', deep: '#3D2A78', soft: '#EEE6FF', bg: '#FAF7FF', alt: '#DCCEFF', card: '#FCFAFF', muted: '#6B6680', pk: '#9A78E6', pkl: '#CDB8F8' },
  { id: 'menta', name: 'menta', accent: '#5DC3A0', strong: '#1F7F62', deep: '#14503E', soft: '#DDF6EC', bg: '#F5FCF9', alt: '#C2EEDC', card: '#F8FDFB', muted: '#5E706A', pk: '#3FAF88', pkl: '#A6E0CB' },
  { id: 'ceu', name: 'céu', accent: '#6FAEEB', strong: '#2F6FB8', deep: '#1A3F6B', soft: '#E0EFFD', bg: '#F6FAFF', alt: '#C9E2FA', card: '#F9FCFF', muted: '#5F6B7A', pk: '#4A8FDB', pkl: '#A9D0F5' },
  { id: 'pessego', name: 'pêssego', accent: '#F5A06E', strong: '#B0531C', deep: '#6E3412', soft: '#FFE9DA', bg: '#FFF8F3', alt: '#FFD5BB', card: '#FFFBF7', muted: '#76685F', pk: '#EC7F45', pkl: '#FAC19E' }
];
// cor de quem está chegando: "ele" começa no azul, "ela" no rosa (dá pra mudar no perfil)
export const palFor = (pronoun) => (pronoun === 'ele' ? 'ceu' : 'rosa');
export function pal(id) {
  return PALS.find((p) => p.id === id) || PALS[0];
}
import { Capacitor, registerPlugin } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';

// pinta a faixa do relógio (em cima) e a dos botões do Android (embaixo): ver BarrasPlugin.java
export const Barras = registerPlugin('Barras');
const SAVED = 'ganka-cor';
export const lastPalette = () => localStorage.getItem(SAVED) || 'rosa';

export function applyPalette(id) {
  const p = pal(id), r = document.documentElement.style;
  for (const k of ['accent', 'strong', 'deep', 'soft', 'bg', 'alt', 'card', 'muted', 'pk', 'pkl']) r.setProperty('--' + k, p[k]);
  r.setProperty('--deep-rgb', [1, 3, 5].map((i) => parseInt(p.deep.slice(i, i + 2), 16)).join(','));
  localStorage.setItem(SAVED, p.id);
  const meta = document.querySelector('meta[name=theme-color]');
  if (meta) meta.setAttribute('content', p.alt);
  if (Capacitor.isNativePlatform()) {
    StatusBar.setBackgroundColor({ color: p.alt }).catch(() => {});
    Barras.pintar({ cima: p.alt, baixo: p.card }).catch(() => {});
    StatusBar.setStyle({ style: Style.Light }).catch(() => {});
  }
  return p;
}
