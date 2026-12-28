// src/theme.js
export const PALS = [
  { id: 'rosa', name: 'ganka', accent: '#EA8EAB', strong: '#9E3A63', deep: '#4A2C3A', soft: '#FFE4EC', bg: '#FFF3F7', alt: '#F6C3D2' },
  { id: 'lavanda', name: 'lavanda', accent: '#A98BEB', strong: '#7552C9', deep: '#3D2A78', soft: '#EEE6FF', bg: '#FAF7FF', alt: '#DCCEFF' },
  { id: 'menta', name: 'menta', accent: '#5DC3A0', strong: '#1F7F62', deep: '#14503E', soft: '#DDF6EC', bg: '#F5FCF9', alt: '#C2EEDC' },
  { id: 'ceu', name: 'céu', accent: '#6FAEEB', strong: '#2F6FB8', deep: '#1A3F6B', soft: '#E0EFFD', bg: '#F6FAFF', alt: '#C9E2FA' },
  { id: 'pessego', name: 'pêssego', accent: '#F5A06E', strong: '#B0531C', deep: '#6E3412', soft: '#FFE9DA', bg: '#FFF8F3', alt: '#FFD5BB' }
];
export function pal(id) {
  return PALS.find((p) => p.id === id) || PALS[0];
}
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';

export function applyPalette(id) {
  const p = pal(id), r = document.documentElement.style;
  for (const k of ['accent', 'strong', 'deep', 'soft', 'bg', 'alt']) r.setProperty('--' + k, p[k]);
  const meta = document.querySelector('meta[name=theme-color]');
  if (meta) meta.setAttribute('content', p.alt);
  if (Capacitor.isNativePlatform()) {
    StatusBar.setBackgroundColor({ color: p.alt }).catch(() => {});
    StatusBar.setStyle({ style: Style.Light }).catch(() => {});
  }
  return p;
}
