// src/screens/Treino.jsx
// registro de treino de cada um: o que foi feito, cardio com minutos e uma foto
import { useState, useRef } from 'preact/hooks';
import { Svg, Pix, Sheet, Empty, Avatar, DateField, Marcado } from '../ui.jsx';
import { Px, iconOf } from '../regicons.jsx';
import { IC } from '../assets.js';
import * as D from '../data.js';
import { isNative } from '../native.js';
import { WEEK, dkey, parseKey, addDays, fmtShort, fmtTime, pad } from '../util.js';
import { GRUPOS, CARDIO, minCardio, minutos, resumoTreino, domingo, nomeTempo, semanaDe, sequencia } from '../treinos.js';
import { useAlvo } from '../alvo.js';
import { Reacoes } from '../reacoes.jsx';
import { Inteira } from './Album.jsx';
import { escolheNaGaleria, cancelaEscolha, deArquivo } from '../midia.js';

const VAZIO = { dia: '', grupos: [], feito: '', cardio: [], min: '' };
const quando = (t) => { const h = dkey(); return (t.dia === h ? 'hoje' : t.dia === addDays(h, -1) ? 'ontem' : WEEK[parseKey(t.dia).getDay()] + ', ' + fmtShort(t.dia)) + (dkey(new Date(t.at)) === t.dia ? ' às ' + fmtTime(t.at) : ''); };
const soNumero = (e) => { const v = e.target.value.replace(/\D/g, '').slice(0, 3); e.target.value = v; return v; };

export function Treino({ ctx }) {
  const { couple, me, partner, myId, pId, pNick, toast, treinos } = ctx, hoje = dkey(), d0 = domingo(hoje);
  const [pedido, alvo] = useAlvo('treino'), lugar = 'ganka-treino-' + myId;
  const [f, setF] = useState(null); // formulário aberto. velho: o treino que está sendo mudado
  const [m, setM] = useState(null); // arquivo escolhido
  const [pct, setPct] = useState(null), [envio, setEnvio] = useState(-1);
  const [meta, setMeta] = useState(false), [ver, setVer] = useState(null), [apaga, setApaga] = useState(''), [mais, setMais] = useState(12);
  const arq = useRef();
  const list = [...treinos].sort((a, b) => b.dia.localeCompare(a.dia) || b.at - a.at);
  const quantos = pedido ? Math.max(mais, list.findIndex((t) => t.id === pedido) + 1) : mais, foto = ver && treinos.find((t) => t.id === ver);

  const muda = (p) => { const n = { ...f, ...p }; setF(n); if (!n.velho) try { localStorage.setItem(lugar, JSON.stringify(n)); } catch (e) { /* sem espaço */ } };
  const novo = () => { let r = null; try { r = JSON.parse(localStorage.getItem(lugar) || 'null'); } catch (e) { /* começa do zero */ } setM(null); setF({ ...VAZIO, ...r, dia: (r && r.dia) || hoje }); };
  const edita = (t) => { setM(null); setF({ velho: t, dia: t.dia, grupos: t.grupos || [], feito: t.feito || '', cardio: (t.cardio || []).map((c) => ({ t: c.t, min: c.min ? String(c.min) : '' })), min: t.min ? String(t.min) : '' }); };
  const recebe = async (fn) => { try { const x = await fn(); if (x) setM(x); } catch (e) { toast(e.friendly || 'não consegui abrir esse arquivo'); } setPct(null); };
  const escolhe = () => (isNative ? recebe(() => escolheNaGaleria(setPct)) : arq.current.click());
  const tem = f && (f.grupos.length || f.cardio.length || f.feito.trim() || m || (f.velho && f.velho.data));

  const save = async () => {
    if (!f.dia) return toast('confere a data do treino');
    if (f.dia > hoje) return toast('esse dia ainda não chegou');
    const v = f.velho, x = { dia: f.dia, grupos: f.grupos, feito: f.feito.trim(), cardio: f.cardio.map((c) => ({ t: c.t, min: +c.min || 0 })), min: +f.min || 0 };
    setEnvio(0);
    try {
      if (m) {
        await D.addMidia(m.blob, { ...x, data: m.capa, tipo: m.tipo, mime: m.mime, w: m.w, h: m.h, ...(m.dur ? { dur: Math.round(m.dur * 10) / 10 } : {}), ...(v ? { troca: true, reacoes: v.reacoes || {} } : {}) }, setEnvio, false, 'treinos');
        if (v) await D.delMidia(v, 'treinos');
      } else if (v) await D.mudaTreino(v.id, x);
      else await D.addTreino(x);
      if (!v) {
        localStorage.removeItem(lugar);
        // o aviso vai pelo caminho dos lembretes, que já chega com o app fechado. Fica só o último de cada um
        if (f.dia >= addDays(hoje, -1)) {
          const q = new Date(), rem = 'treino-' + D.newKey(), velhos = Object.entries(couple.rems || {}).filter(([, r]) => r.auto === 'treino' && r.from === myId).map(([id]) => ['rems.' + id, D.delField()]);
          D.patchCouple({ ...Object.fromEntries(velhos), ['rems.' + rem]: { text: ('treino feito! ' + resumoTreino(x)).trim().slice(0, 120), to: pId, from: myId, date: hoje, time: pad(q.getHours()) + ':' + pad(q.getMinutes()), done: true, doneAt: 0, at: Date.now(), auto: 'treino' } }, ['rems', rem]).catch(() => {});
        }
      }
      setF(null); setM(null);
    } catch (e) { toast(D.errMsg(e)); }
    setEnvio(-1);
  };
  const tira = async (t) => { if (apaga !== t.id) return setApaga(t.id); setApaga(''); try { await D.delMidia(t, 'treinos'); } catch (e) { toast(D.errMsg(e)); } };

  const dupla = [[myId, me, 'você'], [pId, partner, pNick]].map(([id, p, nome]) => { const x = semanaDe(treinos, id, hoje), alvoN = (p && p.treinoMeta) || 0; return { id, p, nome, ...x, meta: alvoN, seq: sequencia(treinos, id, alvoN, hoje) }; });
  return (
    <>
      <div class="card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <span class="h" style={{ fontSize: 18 }}>essa semana</span>
        <div class="week treinou">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => { const k = addDays(d0, i), q = dupla.filter((x) => x.dias.has(k)); return (
            <span key={k} class={k === hoje ? 'hoje' : ''} role="img" aria-label={WEEK[i] + ': ' + (q.length ? q.map((x) => x.nome).join(' e ') + (q.length > 1 ? ' treinaram' : ' treinou') : 'sem treino')}>
              {'DSTQQSS'[i]}{dupla.map((x) => <i key={x.id}>{x.dias.has(k) && <Avatar person={x.p} size={30} />}</i>)}
            </span>
          ); })}
        </div>
        <div class="placar">
          {dupla.map((x) => (
            <div key={x.id} class="soft">
              <span style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 13, fontWeight: 600 }}><Avatar person={x.p} size={26} />{x.nome}</span>
              <span class="h" style={{ fontSize: 24, lineHeight: 1 }}>{x.dias.size}{x.meta ? ' de ' + x.meta : x.dias.size === 1 ? ' dia' : ' dias'}</span>
              {x.meta > 0 && <span class="bar" style={{ background: 'var(--card)' }}><span style={{ width: Math.min(100, (x.dias.size / x.meta) * 100) + '%' }} /></span>}
              <span style={{ fontSize: 12.5, lineHeight: 1.3 }}>{[x.meta && x.dias.size >= x.meta && 'meta batida!', x.min > 0 && nomeTempo(x.min), x.seq > 1 && x.seq + ' semanas seguidas'].filter(Boolean).join(' · ') || (x.meta ? 'a semana tá só começando' : 'sem meta ainda')}</span>
            </div>
          ))}
        </div>
        <button class="link" style={{ alignSelf: 'center' }} onClick={() => setMeta(true)}>{me.treinoMeta ? 'mudar a minha meta' : 'escolher a minha meta'}</button>
      </div>
      <button class="btn" onClick={novo}><Pix src={IC.halter} w={26} />registrar treino</button>

      {!list.length && <Empty icon={IC.halter} text={'nenhum treino ainda. O primeiro de vocês aparece aqui.'} />}
      {list.slice(0, quantos).map((t) => {
        const meu = t.by === myId, total = minutos(t);
        return (
          <div key={t.id} ref={t.id === pedido ? alvo : null} class="card-flat conversa">
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Avatar person={meu ? me : partner} size={38} />
              <span style={{ flex: 1, minWidth: 0 }}><span class="h" style={{ display: 'block', fontSize: 17, lineHeight: 1.15 }}>{meu ? 'você treinou' : pNick + ' treinou'}</span><span style={{ fontSize: 12.5 }}>{quando(t)}</span></span>
              {total > 0 && <span class="h" style={{ fontSize: 18 }}>{nomeTempo(total)}</span>}
            </span>
            {t.data && <button class="flagra" aria-label="Abrir a foto do treino" onClick={() => setVer(t.id)}><img src={t.data} alt="" />{t.tipo === 'video' && <span><Px n="tocar" w={22} /></span>}</button>}
            {(t.grupos || []).length + (t.cardio || []).length > 0 && <span class="feitos">
              {(t.grupos || []).map((g) => <span key={g}>{g}</span>)}
              {(t.cardio || []).map((c) => <span key={c.t}><Px n={iconOf(c.t)} w={20} />{c.t}{c.min ? ' ' + c.min + ' min' : ''}</span>)}
            </span>}
            {t.feito && <span style={{ fontSize: 14.5, lineHeight: 1.45, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{t.feito}</span>}
            <Reacoes mapa={t.reacoes} ctx={ctx} pode={!meu} onPick={(r) => D.reagir(t.id, r, 'treinos').catch((e) => toast(D.errMsg(e)))} />
            {meu && <span style={{ display: 'flex', gap: 18 }}><button class="link" onClick={() => edita(t)}>editar</button><button class="link" style={{ color: '#B3123F' }} onClick={() => tira(t)}>{apaga === t.id ? 'apagar mesmo?' : 'apagar'}</button></span>}
          </div>
        );
      })}
      {list.length > quantos && <button class="btn-ghost sm" onClick={() => setMais(quantos + 12)}>ver mais treinos</button>}

      <input ref={arq} type="file" accept="image/*,video/*" style={{ display: 'none' }} onChange={(e) => { const a = e.target.files && e.target.files[0]; e.target.value = ''; if (a) { setPct(0); recebe(() => deArquivo(a)); } }} />
      {f && (
        <Sheet title={f.velho ? 'editar treino' : 'novo treino'} onClose={() => { if (envio < 0) { setF(null); cancelaEscolha(); } }}>
          <div class="field">o que você treinou?
            <div class="chips">{GRUPOS.map((g) => { const on = f.grupos.includes(g); return <button key={g} class={'chip mini' + (on ? ' on' : '')} aria-pressed={on ? 'true' : 'false'} onClick={() => muda({ grupos: on ? f.grupos.filter((x) => x !== g) : [...f.grupos, g] })}>{g}</button>; })}</div>
          </div>
          <label class="field">o que foi feito (opcional)<textarea class="input" rows={3} maxLength={600} value={f.feito} onInput={(e) => muda({ feito: e.target.value })} placeholder="ex: agachamento 4x12 com 20 kg" /></label>
          <div class="field">fez cardio?
            <div class="opts">{CARDIO.map((c) => { const on = f.cardio.some((x) => x.t === c); return <button key={c} class={'opt' + (on ? ' on' : '')} aria-pressed={on ? 'true' : 'false'} onClick={() => muda({ cardio: on ? f.cardio.filter((x) => x.t !== c) : [...f.cardio, { t: c, min: '' }] })}><Px n={iconOf(c)} w={31} />{c}{on && <Marcado />}</button>; })}</div>
          </div>
          {f.cardio.map((c) => <label key={c.t} class="minutos"><Px n={iconOf(c.t)} w={26} /><span>{c.t}</span><input class="input" inputMode="numeric" autocomplete="off" maxLength={3} aria-label={'Minutos de ' + c.t} value={c.min} placeholder="0" onInput={(e) => { const v = soNumero(e); muda({ cardio: f.cardio.map((x) => (x.t === c.t ? { ...x, min: v } : x)) }); }} />min</label>)}
          <label class="minutos"><Pix src={IC.halter} w={26} /><span>treino todo (opcional)</span><input class="input" inputMode="numeric" autocomplete="off" maxLength={3} aria-label="Minutos do treino todo" value={f.min} placeholder={String(minCardio({ cardio: f.cardio.map((c) => ({ min: +c.min || 0 })) }))} onInput={(e) => muda({ min: soNumero(e) })} />min</label>
          <label class="field">dia<DateField value={f.dia} onPick={(dia) => muda({ dia })} /></label>
          {m ? <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}><img src={m.capa} alt="" style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 8 }} /><span style={{ flex: 1, fontSize: 14 }}>{m.tipo === 'video' ? 'vídeo pronto' : m.tipo === 'gif' ? 'GIF pronto' : 'foto pronta'}</span><button class="link" disabled={envio >= 0} onClick={() => setM(null)}>tirar</button></span>
            : <button class="btn-ghost sm" onClick={escolhe} disabled={pct !== null}><Pix src={IC.camera} w={22} />{pct !== null ? 'preparando… ' + pct + '%' : f.velho && f.velho.data ? 'trocar a foto' : 'juntar uma foto'}</button>}
          {envio >= 0 && m && <span class="bar"><span style={{ width: envio + '%' }} /></span>}
          <button class="btn" onClick={save} disabled={envio >= 0 || pct !== null || !tem}>{envio >= 0 ? 'guardando…' : f.velho ? 'salvar' : 'guardar treino'}</button>
        </Sheet>
      )}
      {meta && (
        <Sheet title="minha meta" onClose={() => setMeta(false)}>
          <span style={{ fontSize: 14, lineHeight: 1.45 }}>quantos dias por semana você quer treinar?</span>
          <div class="week meta">{[1, 2, 3, 4, 5, 6, 7].map((n) => <button key={n} class={'wd' + (me.treinoMeta === n ? ' on' : '')} aria-pressed={me.treinoMeta === n ? 'true' : 'false'} aria-label={n + (n === 1 ? ' dia' : ' dias') + ' por semana'} onClick={() => { setMeta(false); D.updateMe({ treinoMeta: n }).catch((e) => toast(D.errMsg(e))); }}><b>{n}</b></button>)}</div>
          {me.treinoMeta > 0 && <button class="link" onClick={() => { setMeta(false); D.updateMe({ treinoMeta: 0 }).catch((e) => toast(D.errMsg(e))); }}>ficar sem meta</button>}
        </Sheet>
      )}
      {foto && <Sheet title={foto.by === myId ? 'seu treino' : 'treino de ' + pNick} onClose={() => setVer(null)}><Inteira p={foto} /></Sheet>}
    </>
  );
}
