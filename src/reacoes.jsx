// src/reacoes.jsx
// reagir a uma foto ou resposta: aparece o bichinho de quem reagiu junto com o desenho
import { useState } from 'preact/hooks';
import { Avatar } from './ui.jsx';
import { Px } from './regicons.jsx';

export const REACOES = [['amei', 'semprot', 'amei'], ['ri', 'alegre', 'ri muito'], ['emocao', 'sensivel', 'me emocionei'], ['uau', 'fogo2', 'uau'], ['saudade', 'saudade', 'que saudade']];
const de = (id) => REACOES.find(([r]) => r === id);

// mapa: { uid: { r, at } }. onPick recebe o id, ou '' pra tirar
export function Reacoes({ mapa = {}, ctx, pode, onPick }) {
  const { me, partner, myId, pId, pNick } = ctx, [abre, setAbre] = useState(false);
  const minha = (mapa[myId] || {}).r;
  const quem = [[pId, partner, pNick], [myId, me, 'você']].filter(([id]) => mapa[id] && de(mapa[id].r));
  if (!quem.length && !pode) return null;
  return (
    <div class="reacoes">
      {quem.map(([id, p, nome]) => { const [, ic, l] = de(mapa[id].r); return <span key={id + ic} class="reacao pop" role="img" aria-label={nome + ': ' + l}><Avatar person={p} size={24} /><Px n={ic} w={20} />{l}</span>; })}
      {pode && <button class="chip mini" aria-expanded={abre ? 'true' : 'false'} onClick={() => setAbre(!abre)}>{minha ? 'trocar' : 'reagir'}</button>}
      {pode && abre && <div class="escolhe pop">{REACOES.map(([id, ic, l]) => <button key={id} aria-label={l} aria-pressed={minha === id ? 'true' : 'false'} class={minha === id ? 'on' : ''} onClick={() => { onPick(minha === id ? '' : id); setAbre(false); }}><Px n={ic} w={28} /></button>)}</div>}
    </div>
  );
}
