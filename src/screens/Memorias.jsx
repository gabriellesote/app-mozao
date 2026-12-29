// src/screens/Memorias.jsx
// resumo do mês e cápsula do tempo
import { useState, useRef, useMemo } from 'preact/hooks';
import { Svg, Pix, Sheet, Empty, Avatar, Fala, DateField, Check } from '../ui.jsx';
import { Px, iconOf } from '../regicons.jsx';
import { IC } from '../assets.js';
import * as D from '../data.js';
import { isNative } from '../native.js';
import { MONTHS, dkey, parseKey, addDays, fmtLong, pad } from '../util.js';
import { historico } from '../historico.js';
import { resumoDoMes } from '../retro.js';
import { nomeHumor } from '../humores.js';
import { useAlvo, irPara } from '../alvo.js';
import { escolheNaGaleria, cancelaEscolha, deArquivo } from '../midia.js';

// ---------------- resumo do mês ----------------
export function Retro({ ctx }) {
  const { me, partner, pNick, nav, couple, photos } = ctx, agora = dkey().slice(0, 7);
  const [ym, setYm] = useState(useAlvo('retro')[0] || agora);
  const [y, m] = ym.split('-').map(Number);
  const anda = (n) => { const d = new Date(y, m - 1 + n, 1); setYm(d.getFullYear() + '-' + pad(d.getMonth() + 1)); };
  const r = useMemo(() => resumoDoMes(ctx, historico(ctx), ym), [couple, photos, ctx.treinos, ym]);
  const nums = [[r.fotos.length, 'camera', 'lembrança guardada', 'lembranças guardadas'], [r.cartas, 'envelope', 'carta escrita', 'cartas escritas'], [r.lembrei[0] + r.lembrei[1], 'thought', '“lembrei de você”', '“lembrei de você”'],
    [r.perguntas, 'chat', 'pergunta respondida pelos dois', 'perguntas respondidas pelos dois'], [r.juntos, 'sparkle', 'coisa feita juntos', 'coisas feitas juntos'], [r.treinos, 'halter', 'treino feito', 'treinos feitos'], [r.vales, 'gift', 'vale resgatado', 'vales resgatados']].filter(([n]) => n);
  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button class="icon-btn" aria-label="Mês anterior" onClick={() => anda(-1)}><Svg n="back" w={13} /></button>
        <span class="h" style={{ fontSize: 22 }}>{MONTHS[m - 1]} {y}</span>
        <button class="icon-btn" aria-label="Próximo mês" disabled={ym >= agora} onClick={() => anda(1)}><Svg n="next" w={13} /></button>
      </div>
      {r.vazio ? <Empty icon={IC.capsula} text={'vocês ainda não tinham nada guardado em ' + MONTHS[m - 1] + '.'} /> : (
        <>
          <div class="cartaz">
            <span style={{ display: 'flex', alignItems: 'center' }}><Avatar person={me} size={52} ring /><span style={{ margin: '0 -7px', zIndex: 1 }}><Pix src={IC.heart} w={26} /></span><Avatar person={partner} size={52} ring /></span>
            <span class="h" style={{ fontSize: 25, lineHeight: 1.1 }}>{ym === agora ? MONTHS[m - 1] + ' até agora' : 'o ' + MONTHS[m - 1] + ' de vocês'}</span>
            {r.fotos.length > 0 && <div class="leque">{r.fotos.slice(0, 3).map((p, i) => <button key={p.id} style={{ '--g': [-6, 3, 7][i] + 'deg' }} aria-label={p.cap || 'foto'} onClick={() => irPara(nav, 'album', p.id)}><img src={p.data} alt="" /></button>)}</div>}
          </div>
          {nums.length > 0 && <div class="nums">{nums.map(([n, ic, um, varios]) => <div key={ic} class="card-flat"><Pix src={IC[ic]} w={26} /><b class="h">{n}</b><span>{n === 1 ? um : varios}</span></div>)}</div>}
          <div class="nums">
            {[[me, r.eu, 'você'], [partner, r.par, pNick]].map(([p, x, nome], i) => (
              <div key={i} class="card-flat">
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Avatar person={p} size={26} />{nome}</span>
                {x.humor ? <><Px n={iconOf(x.humor.nome)} w={44} /><b class="h" style={{ fontSize: 19 }}>{nomeHumor(x.humor.nome, p && p.pronoun)}</b><span>humor que mais apareceu, {x.humor.n} {x.humor.n === 1 ? 'dia' : 'dias'}</span></> : <span>nenhum humor registrado</span>}
                {x.dia && <span class="soft" style={{ padding: '6px 8px', display: 'flex', alignItems: 'center', gap: 6 }}><Px n={iconOf(x.dia.nome)} w={22} />{x.dia.nome}: {x.dia.n}x</span>}
              </div>
            ))}
          </div>
          <div class="card-flat" style={{ padding: '2px 14px' }}>
            {r.cheio && <div class="row"><span class="tile"><Pix src={IC.star} w={25} /></span><span class="tx"><b>{fmtLong(r.cheio.k)}</b><span>o dia mais cheio, com {r.cheio.n} {r.cheio.n === 1 ? 'momento' : 'momentos'}</span></span></div>}
            {r.conquistas.map((x) => <button key={x.id} class="row" onClick={() => irPara(nav, 'conquistas', x.id)}><span class="tile"><Pix src={IC.trophy} w={25} /></span><span class="tx"><b>{x.sub}</b><span>conquista do mês</span></span><Svg n="next" w={9} /></button>)}
          </div>
        </>
      )}
    </>
  );
}

// ---------------- cápsula do tempo ----------------
const lugar = (uid, id) => 'ganka-capsula-' + uid + '-' + id;
const leRascunho = (uid, id) => { try { return JSON.parse(localStorage.getItem(lugar(uid, id)) || 'null'); } catch (e) { return null; } };
const daqui = (meses) => { const h = parseKey(dkey()), d = new Date(h.getFullYear(), h.getMonth() + meses, h.getDate()); return dkey(d); };
const faltam = (k) => Math.round((parseKey(k) - parseKey(dkey())) / 86400000);

export function Capsula({ ctx }) {
  const { couple, me, partner, myId, pId, pNick, toast, nav, photos, guardadas } = ctx, hoje = dkey();
  const [pedida, alvo] = useAlvo('capsula');
  const [w, setW] = useState(null); // { id?, title, abre, text }
  const [m, setM] = useState(null); // arquivo escolhido
  const [pct, setPct] = useState(null), [envio, setEnvio] = useState(-1), [apaga, setApaga] = useState('');
  const arq = useRef();
  const list = Object.entries(couple.capsulas || {}).map(([id, c]) => ({ id, ...c })).filter((c) => c.abre).sort((a, b) => (a.abre <= hoje) - (b.abre <= hoje) || a.abre.localeCompare(b.abre));

  const muda = (p) => { const n = { ...w, ...p }; setW(n); try { localStorage.setItem(lugar(myId, n.id || 'nova'), JSON.stringify(n)); } catch (e) { /* sem espaço */ } };
  const comeca = (c) => { setM(null); setW(leRascunho(myId, c ? c.id : 'nova') || (c ? { id: c.id, title: c.title, abre: c.abre, text: ((c.partes || {})[myId] || {}).text || '' } : { title: '', abre: daqui(6), text: '' })); };
  const recebe = async (fn) => { try { const x = await fn(); if (x) setM(x); } catch (e) { toast(e.friendly || 'não consegui abrir esse arquivo'); } setPct(null); };
  const escolhe = () => (isNative ? recebe(() => escolheNaGaleria(setPct)) : arq.current.click());
  const save = async () => {
    if (!w.id && (!w.abre || w.abre <= hoje)) return toast('escolhe uma data que ainda vai chegar');
    const id = w.id || D.newKey(), agora = Date.now(), parte = { text: w.text.trim(), at: agora };
    setEnvio(0);
    try {
      if (w.id) await D.patchCouple({ ['capsulas.' + id + '.partes.' + myId]: parte });
      else {
        // o convite pro outro vai como lembrete, que já chega com o app fechado
        const q = new Date(), rem = 'capsula' + id;
        await D.patchCouple({ ['capsulas.' + id]: { title: w.title.trim(), abre: w.abre, by: myId, at: agora, partes: { [myId]: parte } },
          ['rems.' + rem]: { text: 'fiz uma cápsula do tempo pra gente abrir em ' + fmtLong(w.abre) + '. Falta a sua parte', to: pId, from: myId, date: hoje, time: pad(q.getHours()) + ':' + pad(q.getMinutes()), done: false, at: agora, auto: 'capsula' } }, ['rems', rem]);
      }
      localStorage.removeItem(lugar(myId, w.id || 'nova'));
      if (m) {
        try { await D.addMidia(m.blob, { data: m.capa, cap: w.title.trim(), tab: 'nos', of: '', tipo: m.tipo, mime: m.mime, w: m.w, h: m.h, ...(m.dur ? { dur: Math.round(m.dur * 10) / 10 } : {}), capsula: id, abre: w.abre }, setEnvio, false); }
        catch (e) { toast('o texto ficou guardado, mas o arquivo não subiu. Toca em “mudar a minha parte” pra tentar de novo'); }
      }
      setW(null); setM(null);
    } catch (e) { toast('não consegui guardar agora, mas o texto continua aqui'); }
    setEnvio(-1);
  };
  const tira = async (c) => {
    if (apaga !== c.id) return setApaga(c.id);
    setApaga('');
    try { for (const p of guardadas.filter((x) => x.capsula === c.id)) await D.delMidia(p); await D.patchCouple({ ['capsulas.' + c.id]: D.delField(), ['rems.capsula' + c.id]: D.delField() }); } catch (e) { toast(D.errMsg(e)); }
  };

  return (
    <>
      {!list.length && <Empty icon={IC.capsula} text={'cada um guarda um texto e, se quiser, uma foto ou vídeo. Ninguém vê o do outro até o dia de abrir.'} />}
      {list.map((c) => {
        const abriu = c.abre <= hoje, partes = c.partes || {}, fotos = photos.filter((p) => p.capsula === c.id), minhas = guardadas.filter((p) => p.capsula === c.id && p.by === myId).length;
        return (
          <div key={c.id} ref={c.id === pedida ? alvo : null} class="card-flat conversa">
            <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span class="tile"><Pix src={abriu ? IC.sparkles : IC.capsula} w={26} /></span>
              <span style={{ flex: 1, minWidth: 0 }}><span class="h" style={{ display: 'block', fontSize: 19, lineHeight: 1.15 }}>{c.title}</span><span style={{ fontSize: 13 }}>{abriu ? 'aberta em ' + fmtLong(c.abre) : faltam(c.abre) === 1 ? 'abre amanhã' : 'abre em ' + faltam(c.abre) + ' dias, ' + fmtLong(c.abre)}</span></span>
            </span>
            {abriu ? (
              <>
                {[[myId, me, 'você'], [pId, partner, pNick]].map(([id, p, nome]) => <Fala key={id} meu={id === myId} person={p} nome={nome}>{(partes[id] || {}).text || <i>{partes[id] ? 'não escreveu nada' : 'não guardou nada'}</i>}</Fala>)}
                {fotos.length > 0 && <div class="leque">{fotos.slice(0, 3).map((p, i) => <button key={p.id} style={{ '--g': [-5, 3, 6][i] + 'deg' }} aria-label={p.cap || 'foto'} onClick={() => irPara(nav, 'album', p.id)}><img src={p.data} alt="" /></button>)}</div>}
              </>
            ) : (
              <>
                {[[myId, me, 'você já guardou a sua parte' + (minhas ? ', com ' + minhas + (minhas === 1 ? ' arquivo' : ' arquivos') : ''), 'falta a sua parte'], [pId, partner, pNick + ' já guardou', 'esperando ' + pNick]].map(([id, p, sim, nao]) => (
                  <span key={id} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}><Avatar person={p} size={30} /><span style={{ flex: 1 }}>{partes[id] ? sim : nao}</span><Check w={22} off={!partes[id]} /></span>
                ))}
                <button class={partes[myId] ? 'btn-ghost sm' : 'btn sm'} onClick={() => comeca(c)}>{partes[myId] ? 'mudar a minha parte' : 'guardar a minha parte'}</button>
              </>
            )}
            {c.by === myId && <button class="link" style={{ color: '#B3123F', minHeight: 32 }} onClick={() => tira(c)}>{apaga === c.id ? 'apagar mesmo? Some o que vocês dois guardaram nela' : 'apagar cápsula'}</button>}
          </div>
        );
      })}
      <button class="btn-dash" onClick={() => comeca(null)}><Svg n="plus" w={16} /> nova cápsula do tempo</button>
      <input ref={arq} type="file" accept="image/*,video/*" style={{ display: 'none' }} onChange={(e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) { setPct(0); recebe(() => deArquivo(f)); } }} />
      {w && (
        <Sheet title={w.id ? w.title : 'nova cápsula do tempo'} onClose={() => { if (envio < 0) { setW(null); cancelaEscolha(); } }}>
          {!w.id && <label class="field">nome<input class="input" value={w.title} maxLength={60} onInput={(e) => muda({ title: e.target.value })} placeholder="ex: a gente daqui a um ano" /></label>}
          {!w.id && <label class="field">abre em<DateField value={w.abre} onPick={(abre) => muda({ abre })} key={w.vez} /></label>}
          {!w.id && <div class="chips">{[[1, 'um mês'], [6, 'seis meses'], [12, 'um ano']].map(([n, l]) => <button key={n} class={'chip' + (w.abre === daqui(n) ? ' on' : '')} onClick={() => muda({ abre: daqui(n), vez: Date.now() })}>daqui a {l}</button>)}</div>}
          <label class="field">a sua parte<textarea class="input" rows={5} value={w.text} onInput={(e) => muda({ text: e.target.value })} placeholder="um recado, uma promessa, um palpite…" /></label>
          {m ? <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}><img src={m.capa} alt="" style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 8 }} /><span style={{ flex: 1, fontSize: 14 }}>{m.tipo === 'video' ? 'vídeo pronto' : m.tipo === 'gif' ? 'GIF pronto' : 'foto pronta'}</span><button class="link" disabled={envio >= 0} onClick={() => setM(null)}>tirar</button></span>
            : <button class="btn-ghost sm" onClick={escolhe} disabled={pct !== null}><Pix src={IC.camera} w={22} />{pct !== null ? 'preparando… ' + pct + '%' : 'juntar foto ou vídeo'}</button>}
          <span class="hint">{pNick} só vê a sua parte no dia de abrir.</span>
          {envio >= 0 && m && <span class="bar"><span style={{ width: envio + '%' }} /></span>}
          <button class="btn" onClick={save} disabled={envio >= 0 || pct !== null || !w.title.trim() || !(w.text.trim() || m)}>{envio >= 0 ? 'guardando…' : 'lacrar a minha parte'}</button>
        </Sheet>
      )}
    </>
  );
}
