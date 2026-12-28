// src/assets.js
// nomes dos ícones em pixel art (os desenhos ficam em icones.js)
import ICONES from './icones.js';

export const IC = {};
for (const k in ICONES) IC[k] = k;
export const ACH_ICONS = { game: IC.gamepad, movie: IC.popcorn, party: IC.party, chat: IC.chat, heart: IC.heart, star: IC.sparkles, gift: IC.gift, trophy: IC.trophy };
