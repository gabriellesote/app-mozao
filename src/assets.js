// src/assets.js
// ícones em pixel art copiados do protótipo (public/icons)
const ids = {
  envHeart: '0a9011e0f89bc984cd5166e811008857', camera: 'f89babf446632be49729353e80103e8d', lock: 'a433697f4b65d729b723795000560e67',
  envelope: '62d3dbfe8228908793e8ce48c56e0a92', thought: '1b56999b276158c4e1896bf3b1552157', bell: 'f45d1a3adc90cb0f8f63ed896d490234',
  ticket: '9e73702e53a413aa3a227e47a19bcde6', sparkle: '7d54cbc929e80eed49821cd41c6580a9', flower: '4092f1e8424d3fc7388c0d8bcd21a699',
  star: 'fb4521e210a827ce4bf40e4f937e02b3', sunrise: 'd56a8c5c0d139990b58f7ddc4726eb02', popcorn: 'cf1c2b6cf40ba0df70560cbb7fae7458',
  chat: 'c7759943a2f2af66aa788b54ccbe8774', cat: 'c76d60bc72543644230d887c01525a44', party: 'be6dafe25c765e5ef7c926daeb726425',
  dog: 'bc412b69a54071c6be4c27ef7a2b352c', trophy: '9e58c6b218c6cedbbbc919b9625b04b7', gear: '13ee00dd0006c387a966179bfda4e250',
  heartsSoft: '13794ae534ba0eaca5ef7a7001720b9d', heartsPoke: '964341b48d84a6bfc061bab4dabf0d60', heart: '962f5c59177a7b1e26e5db62f891e78c',
  coffee: '93944036634de791c07c29bfa0ff950f', medal: '916bf92fb2c4bab67d26694bb15943ee', pill: '88618aa26297591322f58c77b9865ea0',
  lunch: '7b0b690ec2ce4b889a382a9b601259ac', twoHearts: '5fc5a85317b37aad1f2ada2aad13dba6', gift: '4fce74688ac6160d348f34071018c8d2',
  sparkles: '2e72fc0f06cf0822c524f93ae7c28e7a', moon: '284eb9eeb6ccf5605e87d69012e15dde', notepad: '15a6468c12d82181d27afccf45403c6d',
  gamepad: '0bb21e6a1731e0479ade1ba9c8ddc7ff', dinner: '0428a217cac036456b9bac8055a710ad'
};
export const IC = {};
for (const k in ids) IC[k] = './icons/' + ids[k] + '.svg';
export const ACH_ICONS = { game: IC.gamepad, movie: IC.popcorn, party: IC.party, chat: IC.chat, heart: IC.heart, star: IC.sparkles, gift: IC.gift, trophy: IC.trophy };
