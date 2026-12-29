// src/screens/Cartas.jsx
// cartas "abra quando": primeiro a folha pra escrever, depois o envelope (título, humor e data).
// Tudo que é digitado fica guardado no celular na hora, então sair sem querer não perde nada.
import { useState, useEffect, useRef } from 'preact/hooks';
import { Svg, Pix, Sheet, Seg, Empty, DateField, Exp, Check } from '../ui.jsx';
import { IC } from '../assets.js';
import { Px, iconOf } from '../regicons.jsx';
import * as D from '../data.js';
import { dkey, fmtShort, fmtLong, fmtWhen } from '../util.js';
import { LETTER_IDEAS } from '../seed.js';
import { humoresDe, humoresDaCarta, mesmoHumor, lidaEm } from '../humores.js';
import { useAlvo } from '../alvo.js';

// rascunhos: { nova: carta, <id de uma carta que está sendo editada>: carta }
const lugar = (uid) => 'ganka-cartas-' + uid;
const leRascunhos = (uid) => { try { return JSON.parse(localStorage.getItem(lugar(uid)) || '{}') || {}; } catch (e) { return {}; } };
const gravaRascunho = (uid, k, w) => {
  const r = leRascunhos(uid);
  if (w) r[k] = w; else delete r[k];
  try { localStorage.setItem(lugar(uid), JSON.stringify(r)); } catch (e) { /* celular sem espaço */ }
  return r;
};
const temAlgo = (w) => !!(w && (w.text.trim() || w.title.trim()));

// o texto da carta aberta. Só conta como lida quando o fim aparece na tela e deu tempo de ler até lá
function Folha({ l, aberta, onLida }) {
  const fim = useRef(), feito = useRef(onLida);
  feito.current = onLida;
  const falta = !!onLida;
  useEffect(() => {
    if (!aberta || !falta) return;
    let viu = false, tempo = 0;
    const min = Math.min(30000, 1200 + l.text.length * 20); // leitura bem rápida
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) viu = true; }, { threshold: 0.9 });
    io.observe(fim.current);
    const t = setInterval(() => {
      if (!document.hidden) tempo += 200;
      if (viu && tempo >= min) { clearInterval(t); io.disconnect(); feito.current(); }
    }, 200);
    return () => { clearInterval(t); io.disconnect(); };
  }, [aberta, falta, l.text]);
  return (
    <div style={{ margin: '10px 6px 4px', padding: '20px 20px 18px', borderRadius: '6px 22px 22px 22px', background: '#FFFDF8', backgroundImage: 'repeating-linear-gradient(transparent 0 31px, var(--alt) 31px 32px)', boxShadow: '0 6px 16px rgba(0,0,0,.08)', transform: 'rotate(-.6deg)' }}>
      <p class="hand" style={{ margin: 0, fontSize: 24, lineHeight: '32px', whiteSpace: 'pre-wrap', userSelect: 'text' }}>{l.text}</p>
      <p ref={fim} class="hand" style={{ margin: '10px 0 0', fontSize: 24, lineHeight: '32px', textAlign: 'right', color: 'var(--strong)' }}>com todo o meu amor</p>
    </div>
  );
}

export function Cartas({ ctx }) {
  const { couple, myId, pId, pNick, pPron, toast } = ctx;
  const [pedida, alvo] = useAlvo('cartas');
  const [tab, setTab] = useState(((couple.letters || {})[pedida] || {}).from === myId ? 'eu' : 'pra');
  const [open, setOpen] = useState(pedida);
  const [w, setW] = useState(null);
  const [passo, setPasso] = useState('folha');
  const [ras, setRas] = useState(() => leRascunhos(myId));
  const [busy, setBusy] = useState(false);
  const [todos, setTodos] = useState(false);
  const today = dkey();
  const letters = couple.letters || {};
  const all = Object.entries(letters).map(([id, l]) => ({ id, ...l })).sort((a, b) => (b.at || 0) - (a.at || 0));
  const list = all.filter((l) => (tab === 'pra' ? l.to === myId : l.from === myId));

  const muda = (patch) => { const n = { ...w, ...patch }; setW(n); gravaRascunho(myId, n.id || 'nova', temAlgo(n) ? n : null); };
  const escreve = (l) => {
    const r = leRascunhos(myId)[l ? l.id : 'nova'];
    setPasso('folha'); setTodos(false);
    setW(r || (l ? { ...l, humor: humoresDaCarta(l) } : { title: '', text: '', unlockAt: '', humor: [] }));
  };
  const fecha = () => {
    if (busy) return;
    if (passo === 'envelope') return setPasso('folha');
    const r = leRascunhos(myId);
    // abriu pra editar e não mudou nada: não vira rascunho
    if (r[w.id || 'nova']) toast('guardei o que você escreveu. É só voltar pra continuar');
    setRas(r); setW(null);
  };
  const descarta = (k) => setRas(gravaRascunho(myId, k, null));
  const save = async () => {
    if (!w.title.trim() || !w.text.trim() || busy) return;
    if (w.unlockAt === null) return toast('confere a data: dia, mês e ano, ou deixa vazio');
    const base = w.id && letters[w.id], id = base ? w.id : D.newKey(), agora = Date.now(), L = 'letters.' + id;
    const novo = { title: w.title.trim(), text: w.text.trim(), unlockAt: w.unlockAt || '', humor: w.humor || [] };
    // edição mexe só nos campos da carta: a data de criação e as leituras ficam
    const patch = base ? { ...Object.fromEntries(Object.entries(novo).map(([k, v]) => [L + '.' + k, v])), [L + '.edits']: [...(base.edits || []), agora].slice(-20), ...(novo.text !== base.text ? { [L + '.textoEm']: agora } : {}) }
      : { [L]: { ...novo, from: myId, to: pId, at: agora } };
    setBusy(true);
    try {
      await D.patchCouple(patch, base ? null : ['letters', id]);
      descarta(w.id || 'nova'); setW(null); setTab('eu');
    } catch (e) { toast('não consegui guardar agora, mas o texto continua aqui. Tenta de novo'); }
    setBusy(false);
  };
  const marca = (h) => { const l = w.humor || []; muda({ humor: l.some((x) => mesmoHumor(x, h)) ? l.filter((x) => !mesmoHumor(x, h)) : [...l, h] }); };
  const ideia = (t) => muda({ title: t, ...((w.humor || []).length ? {} : { humor: humoresDaCarta({ title: t }).map((x) => humoresDe(pPron).find((h) => mesmoHumor(h, x))) }) });
  const humores = humoresDe(pPron), vistos = todos ? humores : humores.filter((h, i) => i < 6 || ((w && w.humor) || []).some((x) => mesmoHumor(x, h)));

  return (
    <>
      <Seg items={[['pra', 'pra mim'], ['eu', 'que eu escrevi']]} value={tab} onPick={(v) => { setTab(v); setOpen(null); }} />
      {temAlgo(ras.nova) && (
        <div class="card-flat in" style={{ padding: '10px 6px 10px 12px', display: 'flex', alignItems: 'center', gap: 12, border: '2px dashed var(--accent)' }}>
          <span class="tile"><Px n="pena" w={28} /></span>
          <button onClick={() => escreve(null)} style={{ flex: 1, minWidth: 0, background: 'none', border: 'none', padding: 0, textAlign: 'left', color: 'var(--deep)', minHeight: 44 }}>
            <span class="h" style={{ display: 'block', fontSize: 16, fontWeight: 700 }}>carta pela metade</span>
            <span style={{ display: 'block', fontSize: 12.5, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{ras.nova.text.trim() || ras.nova.title}</span>
          </button>
          <button class="link" style={{ padding: '0 8px', color: '#B3123F' }} onClick={() => descarta('nova')}>jogar fora</button>
        </div>
      )}
      {!list.length && <Empty icon={IC.envelope} text={tab === 'pra' ? pNick + ' ainda não escreveu nenhuma carta pra você. Quando escrever, ela aparece aqui.' : 'escreve uma carta pra ' + pNick + ' abrir na hora certa.'} />}
      {list.map((l, i) => {
        const locked = l.unlockAt && l.unlockAt > today && tab === 'pra';
        const lida = lidaEm(l), isOpen = open === l.id, hs = tab === 'eu' ? humoresDaCarta(l) : [];
        return (
          <div key={l.id} ref={l.id === pedida ? alvo : null} class="in" style={{ display: 'flex', flexDirection: 'column', animationDelay: i * 60 + 'ms' }}>
            <button onClick={() => setOpen(isOpen ? null : l.id)} aria-expanded={isOpen ? 'true' : 'false'}
              style={{ display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left', borderRadius: 10, padding: '12px 14px', minHeight: 68, color: 'var(--deep)', background: 'var(--card)',
                border: locked ? '1px dashed rgba(var(--deep-rgb),.3)' : '1px solid #fff', boxShadow: isOpen ? '0 0 0 3px var(--accent)' : 'none' }}>
              <span class="tile" style={{ width: 46, height: 46, borderRadius: 10, background: locked ? 'rgba(var(--deep-rgb),.1)' : 'var(--soft)' }}><Pix src={locked ? IC.lock : isOpen ? IC.envHeart : IC.envelope} w={28} /></span>
              <span style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1, minWidth: 0 }}>
                <span class="h" style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.2 }}>{l.title}</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: locked ? 'var(--muted)' : 'var(--strong)' }}>
                  {ras[l.id] ? 'tem mudanças que você não guardou' : locked ? 'abre em ' + fmtLong(l.unlockAt) : tab === 'eu' ? (l.unlockAt && l.unlockAt > today ? 'lacrada até ' + fmtShort(l.unlockAt) : lida ? pNick + ' leu até o fim' : (l.lidas || []).length ? 'você mudou depois que ' + pNick + ' leu' : 'ainda não foi lida até o fim') : isOpen ? 'aberta' : lida ? 'você já leu' : (l.lidas || []).length ? 'mudou depois que você leu' : 'toque pra abrir'}
                </span>
              </span>
              {!!lida && <span role="img" aria-label="lida até o fim"><Check w={24} /></span>}
              {hs.length > 0 && <span style={{ display: 'flex', gap: 2 }} aria-label={'combina com ' + hs.join(', ')}>{hs.slice(0, 2).map((h) => <Px key={h} n={iconOf(h)} w={22} />)}</span>}
            </button>
            <Exp open={isOpen}>
              {locked ? (
                <p style={{ margin: '10px 8px 4px', fontSize: 13, fontWeight: 600, lineHeight: 1.45 }}>Essa carta ainda está lacrada. Ela abre sozinha em {fmtLong(l.unlockAt)}.</p>
              ) : (
                <>
                  <Folha l={l} aberta={isOpen} onLida={tab === 'pra' && !lida ? () => D.patchCouple({ ['letters.' + l.id + '.lidas']: [...(l.lidas || []), Date.now()].slice(-20) }) : null} />
                  <p class="recibo">{lida ? (tab === 'eu' ? pNick + ' leu até o fim em ' : 'você leu até o fim em ') + fmtWhen(lida) : tab === 'eu' ? 'quando ' + pNick + ' ler até o fim, aparece aqui' : 'quando você chegar no fim, ' + pNick + ' fica sabendo'}</p>
                </>
              )}
              {tab === 'eu' && (
                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', margin: '8px 6px 0' }}>
                  <button class="link" onClick={() => escreve(l)}>editar</button>
                  <button class="link" style={{ color: '#B3123F' }} onClick={() => { descarta(l.id); D.patchCouple({ ['letters.' + l.id]: D.delField() }); }}>apagar</button>
                </div>
              )}
            </Exp>
          </div>
        );
      })}
      {!temAlgo(ras.nova) && <button class="btn-dash" onClick={() => escreve(null)}><Svg n="plus" w={16} /> escrever nova carta</button>}

      {w && passo === 'folha' && (
        <Sheet key="folha" cls="folha" title={'carta pra ' + pNick} onClose={fecha}>
          <label class="papel"><textarea class="hand" aria-label="a carta" value={w.text} onInput={(e) => muda({ text: e.target.value })} placeholder="escreve com carinho…" /></label>
          <button class="btn sm" onClick={() => setPasso('envelope')} disabled={!w.text.trim()}><Pix src={IC.envelope} w={20} /> pôr no envelope</button>
        </Sheet>
      )}
      {w && passo === 'envelope' && (
        <Sheet key="envelope" title="no envelope" onClose={fecha}>
          <button onClick={() => setPasso('folha')} aria-label="Voltar pra carta" class="bilhete"><span class="hand">{w.text}</span><span style={{ fontSize: 12, textDecoration: 'underline', flex: 'none' }}>mudar</span></button>
          <label class="field">título<input class="input" value={w.title} onInput={(e) => muda({ title: e.target.value })} placeholder="abra quando…" /></label>
          <div class="chips line">{LETTER_IDEAS.map((t) => <button key={t} class="chip" onClick={() => ideia(t)}>{t}</button>)}</div>
          <div class="field">sugerir quando {pNick} se sentir
            <div class="chips">
              {vistos.map((h) => { const on = (w.humor || []).some((x) => mesmoHumor(x, h)); return <button key={h} class={'chip hum' + (on ? ' on' : '')} aria-pressed={on ? 'true' : 'false'} onClick={() => marca(h)}><Px n={iconOf(h)} w={22} />{h}</button>; })}
              {!todos && <button class="chip hum" onClick={() => setTodos(true)}>mais…</button>}
            </div>
            <span class="hint">quando {pNick} marcar esse humor no dia, a carta aparece na hora</span>
          </div>
          <label class="field">só abre a partir de (opcional)
            <DateField value={w.unlockAt} onPick={(unlockAt) => muda({ unlockAt })} />
            <span class="hint">deixa vazio pra {pNick} poder abrir quando precisar</span>
          </label>
          <button class="btn" onClick={save} disabled={busy || !w.title.trim() || !w.text.trim()}>{busy ? 'guardando…' : 'guardar carta'}</button>
        </Sheet>
      )}
    </>
  );
}
