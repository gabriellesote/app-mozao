// src/bichos.jsx
// bichinhos de perfil: f = pelo, d = detalhe (orelha, mancha), w = branco, H = bochecha
import { Grid } from './pixel.jsx';

export const BICHOS = {
  coelho: '.kk....kk./kfdk..kdfk/kfdk..kdfk/kffkkkkffk/kffffffffk/kfkffffkfk/kHffkkffHk/kffffffffk/.kkkkkkkk.',
  urso: 'kkk....kkk/kfdk..kdfk/kkfkkkkfkk/.kffffffk./kfkffffkfk/kfffwwfffk/kffwkkwffk/.kffwwffk./..kkkkkk..',
  gato: 'kk......kk/kdk....kdk/kfdkkkkdfk/kffdffdffk/kffffffffk/kfkffffkfk/kHffkkffHk/.kffffffk./..kkkkkk..',
  cachorro: '..kkkkkkkk../.kddffffddk./kdddffffdddk/kddfkffkfddk/kddffffffddk/kddfwkkwfddk/.kkfwwwwfkk./...kwHHwk.../....kkkk....',
  raposa: 'kk......kk/kdk....kdk/kffkkkkffk/kffffffffk/kfkffffkfk/kwwffffwwk/.kwwffwwk./..kwkkwk../...kkkk...',
  coala: '.kkk....kkk./kffdkkkkdffk/kfddffffddfk/kfdffffffdfk/.kkfkffkfkk./..kffkkffk../..kHfkkfHk../..kffffffk../...kkkkkk...',
  panda: '.kk....kk./kddk..kddk/kddkkkkddk/.kwwwwwwk./kwddwwddwk/kwdwwwwdwk/kwwwkkwwwk/.kHwwwwHk./..kkkkkk..'
};
// [nome, pelo, detalhe]
export const CORES = {
  branco: ['#FFFFFF', '#F3A6BF'], cinza: ['#CFCAD6', '#8E8796'], preto: ['#7D7688', '#554E60'], caramelo: ['#C99068', '#8E5C3C'], creme: ['#FFE3C2', '#E0A878'], laranja: ['#F7A55A', '#D8702A'],
  amarelo: ['#FFE08A', '#E9A93A'], vermelho: ['#F0897B', '#C5483B'], rosa: ['#F9BCCD', '#E05A86'], lilas: ['#CDBBF2', '#8F6FD0'], azul: ['#A9D8F5', '#4C8FD0'], verde: ['#A9E2C0', '#4FA67C']
};
export const NOMES = { lilas: 'lilás' };

// quem ainda não escolheu fica com o bichinho de sempre
export function bichoDe(p) {
  const a = p && p.avatar;
  if (a && BICHOS[a.b] && CORES[a.c]) return a;
  return p && p.pronoun === 'ele' ? { b: 'urso', c: 'caramelo' } : { b: 'coelho', c: 'branco' };
}
export function Bicho({ de, w = 40 }) {
  const [f, d] = CORES[de.c];
  return <Grid rows={BICHOS[de.b]} w={w} square colors={{ f, d, H: '#F3A6BF' }} />;
}

// escolher bichinho e cor (cadastro e perfil)
export function EscolheBicho({ value, onPick, mini }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {!mini && <span class="pop" key={value.b + value.c} style={{ alignSelf: 'center', width: 84, height: 84, borderRadius: '50%', background: 'var(--soft)', border: '4px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Bicho de={value} w={54} /></span>}
      <div class="field">bichinho
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 8 }}>
          {Object.keys(BICHOS).map((b) => (
            <button key={b} type="button" class={'opt' + (value.b === b ? ' on' : '')} aria-pressed={value.b === b ? 'true' : 'false'} onClick={() => onPick({ ...value, b })}><Bicho de={{ b, c: value.c }} w={38} />{b}</button>
          ))}
        </div>
      </div>
      <div class="field">cor
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0,1fr))', gap: 8, justifyItems: 'center' }}>
          {Object.entries(CORES).map(([c, [f, d]]) => (
            <button key={c} type="button" aria-label={'cor ' + (NOMES[c] || c)} aria-pressed={value.c === c ? 'true' : 'false'} onClick={() => onPick({ ...value, c })}
              style={{ width: 42, height: 42, padding: 0, borderRadius: 12, border: '3px solid ' + (value.c === c ? 'var(--strong)' : '#fff'), background: `linear-gradient(135deg, ${f} 50%, ${d} 50%)` }} />
          ))}
        </div>
      </div>
    </div>
  );
}
