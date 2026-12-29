// scripts/gera-widget.mjs
// O widget é desenhado pelo Android, que não lê os desenhos do app. Este script copia bichinhos, ícones de humor,
// cores dos temas e a lista de humores para DesenhosWidget.java. Rode de novo se mudar algum deles:
//   node scripts/gera-widget.mjs
import fs from 'node:fs';
import { HUMOR_F, HUMOR_M, PISTA } from '../src/humores.js';

const le = (f) => fs.readFileSync(new URL('../src/' + f, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
// tira um pedaço de um arquivo que tem tela junto (o Node não abre .jsx)
const pega = (f, re, antes = '') => new Function(antes + 'return ' + le(f).match(re)[1])();
const BICHOS = pega('bichos.jsx', /export const BICHOS = (\{[\s\S]*?\n\});/);
const CORES = pega('bichos.jsx', /export const CORES = (\{[\s\S]*?\n\});/);
const PALS = pega('theme.js', /export const PALS = (\[[\s\S]*?\n\]);/);
const TINTAS = pega('pixel.jsx', /const C = (\{[\s\S]*?\});/);
const ICONES = pega('icones.js', /export default (\{[\s\S]*?\n\});/);
const rosto = le('regicons.jsx').match(/const HEAD = [\s\S]*?\n\}\)\.join\(''\)\);/)[0];
const G = pega('regicons.jsx', /const G = (\{[\s\S]*?\n\});/, rosto + '\n');
const MAPA = pega('regicons.jsx', /const MAP = (\{[\s\S]*?\n\});/);

const s = (x) => JSON.stringify(x);
const mapa = (nome, pares) => `    static final Map<String, String[]> ${nome} = new HashMap<>();\n    static {\n${pares.map(([k, v]) => `        ${nome}.put(${s(k)}, new String[] { ${v.map(s).join(', ')} });`).join('\n')}\n    }\n`;
const linhas = (v) => (typeof v === 'string' ? v.split('/') : v);
// na paleta: as cores do tema que aparecem nos desenhos e no cartão
const TEMA = ['deep', 'strong', 'accent', 'alt', 'soft', 'card', 'muted', 'pk', 'pkl'];

const java = `// android/app/src/main/java/com/gabriellesote/ganka/DesenhosWidget.java
// Gerado por scripts/gera-widget.mjs a partir de src/. Não mude aqui: mude lá e rode o script.
package com.gabriellesote.ganka;

import java.util.HashMap;
import java.util.Map;

final class DesenhosWidget {

    private DesenhosWidget() {}

    // bichinhos: cada letra é uma cor, "." é vazio
${mapa('BICHOS', Object.entries(BICHOS).map(([k, v]) => [k, linhas(v)]))}
    // pelo e detalhe de cada cor de bichinho
${mapa('CORES', Object.entries(CORES))}
    // ${TEMA.join(', ')}
${mapa('PALETAS', PALS.map((p) => [p.id, TEMA.map((k) => p[k])]))}
    // carinha de cada humor, a mesma do registro do dia
${mapa('ICONES', HUMOR_F.map((h) => [h, linhas(G[MAPA[h]])]))}
    // letras que têm cor própria; k, h, H e m seguem o tema
${mapa('TINTAS', Object.entries(TINTAS).filter(([, v]) => v[0] === '#').map(([k, v]) => [k, [v]]))}
    static final String[] ENVELOPE = { ${linhas(ICONES.envHeart).map(s).join(', ')} };

    static final String[] HUMOR_F = { ${HUMOR_F.map(s).join(', ')} };
    static final String[] HUMOR_M = { ${HUMOR_M.map(s).join(', ')} };

    // palavras que entregam o humor no título de uma carta antiga
${mapa('PISTAS', Object.entries(PISTA).map(([k, v]) => [k, [v]]))}}
`;
fs.writeFileSync(new URL('../android/app/src/main/java/com/gabriellesote/ganka/DesenhosWidget.java', import.meta.url), java);
console.log('desenhos do widget prontos:', HUMOR_F.length, 'humores,', Object.keys(BICHOS).length, 'bichinhos');
