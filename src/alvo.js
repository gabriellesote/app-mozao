// src/alvo.js
// ir pra uma tela já mostrando um item dela (do histórico do calendário, da sugestão de carta…)
import { useRef, useEffect } from 'preact/hooks';

let alvo = null; // { tela, id }
export const irPara = (nav, tela, id) => { alvo = id ? { tela, id } : null; nav(tela); };
// a tela lê uma vez só. O item recebe a ref, aparece no meio da tela e pisca
export function useAlvo(tela) {
  const id = useRef(undefined), ref = useRef();
  if (id.current === undefined) { id.current = alvo && alvo.tela === tela ? alvo.id : null; alvo = null; }
  useEffect(() => {
    // espera a casca do app terminar de voltar a rolagem pro topo
    const t = setTimeout(() => { if (ref.current) { ref.current.scrollIntoView({ block: 'center' }); ref.current.classList.add('achado'); } }, 90);
    return () => clearTimeout(t);
  }, []);
  return [id.current, ref];
}
