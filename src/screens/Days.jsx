// src/screens/Days.jsx
// calendário, registro do dia, lembretes e pergunta do dia
import { useState, useMemo } from 'preact/hooks';
import { Svg, Pix, Seg, Sheet, Avatar, Empty, DateField, Check, Marcado, Fala } from '../ui.jsx';
import { IC } from '../assets.js';
import * as D from '../data.js';
import { MONTHS, MON3, WEEK, pad, dkey, parseKey, addDays, fmtShort } from '../util.js';
import { questionFor } from '../seed.js';
import { Px, iconOf } from '../regicons.jsx';
import { gruposDe, DIA, cartasPara, nomeHumor } from '../humores.js';
import { ciclo, comecos, divide, sensivel, mimoDo, recado } from '../ciclo.js';
import { historico } from '../historico.js';
import { useAlvo, irPara } from '../alvo.js';
import { Reacoes } from '../reacoes.jsx';
import { Remedios, medLabel } from '../remedios.jsx';

// dia escolhido, compartilhado entre calendário e registro
let SEL = null; // { k: dia, on: quando escolheu }: virou o dia, volta pra hoje
const getSel = () => (SEL && SEL.on === dkey() ? SEL.k : dkey());
let CAT = 'humor'; // parte do registro que abre primeiro
export const openLog = (k, cat) => { SEL = { k, on: dkey() }; CAT = cat; };

// partes do registro: [id, desenho, nome]
const cats = (me) => [['humor', 'feliz', 'humor'], ['corpo', 'costas', 'corpo'], ...(me.cycles ? [['ciclo', 'gota1', 'ciclo']] : []), ['nos', 'semprot', 'nós dois'], ['remedios', null, 'remédios']];
const CatIcon = ({ n, w }) => (n ? <Px n={n} w={w} /> : <span style={{ width: w, height: w, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Pix src={IC.pill} w={Math.round(w * 0.9)} /></span>);
// o que já foi marcado em cada parte
function filled(day, myId) {
  const L = (day || {})[myId] || {}, len = (a) => (a || []).length > 0;
  return { humor: len(L.humor) || len(L.dia), corpo: len(L.sint), ciclo: !!L.fluxo || len(L.sec), nos: len(((day || {}).casal || {}).sexo) || !!L.libido,
    remedios: len(L.occ) || Object.values(L.meds || {}).some(Boolean) };
}
// opções que não combinam com nenhuma outra
const ALONE = ['não fizemos', 'tudo bem', 'sem secreção'];
const bleeds = (logs, k, ids) => ids.some((id) => { const x = ((logs[k] || {})[id] || {}).fluxo; return x && x !== 'escape'; });

const REG = {
  sint: ['tudo bem', 'dor de cabeça', 'fadiga', 'insônia', 'acne', 'dor nas costas', 'náusea', 'desejos', 'inchaço'],
  sintC: ['cólicas', 'seios sensíveis', 'dor abdominal'],
  libido: ['libido alta', 'libido neutra', 'libido baixa'],
  fluxo: ['leve', 'médio', 'intenso', 'escape'],
  sec: ['sem secreção', 'aquosa', 'pastosa', 'viscosa', 'clara de ovo', 'incomum'],
  sexo: ['não fizemos', 'com proteção', 'sem proteção', 'oral', 'anal', 'masturbação', 'toque sensual', 'brinquedos', 'orgasmo dela', 'orgasmo dele']
};

// junta datas especiais (com as que repetem todo ano), aniversários e lembretes de um dia
function dayInfo(ctx, key) {
  const { couple, me, partner } = ctx;
  const ev = [];
  Object.values(couple.events || {}).forEach((e) => {
    if (e.date === key || (e.yearly && e.date.slice(5) === key.slice(5) && e.date <= key)) ev.push({ t: e.t, kind: (e.gold ? 'data lendária' : 'data especial') + (e.yearly ? ' · todo ano' : ''), color: e.gold ? '#E9B949' : 'var(--accent)', gold: !!e.gold });
  });
  [me, partner].forEach((p) => {
    if (p && p.birthday && p.birthday.slice(5) === key.slice(5)) ev.push({ t: 'aniversário ' + (p.id === me.id ? 'seu' : 'de ' + ctx.pName), kind: 'aniversário', color: '#F5A06E', cake: true });
  });
  Object.values(couple.rems || {}).forEach((r) => { if (r.date === key && r.auto !== 'treino') ev.push({ t: r.text, kind: 'lembrete pra ' + ctx.nameOf(r.to) + ' · ' + r.time, color: '#7552C9', bell: true }); });
  Object.entries(couple.letters || {}).forEach(([id, l]) => { if (l.unlockAt === key) ev.push({ t: l.title, kind: 'carta que abre neste dia', ic: 'envelope', env: ['cartas', id] }); });
  Object.entries(couple.capsulas || {}).forEach(([id, c]) => { if (c.abre === key && key >= dkey()) ev.push({ t: c.title, kind: 'cápsula do tempo que abre neste dia', ic: 'capsula', env: ['capsula', id] }); });
  return ev;
}

const FASE = {
  menstruacao: ['menstruação', 'corpo pedindo descanso'], depois: ['depois da menstruação', 'a energia costuma voltar'], meio: ['meio do ciclo', 'costumam ser os dias mais animados'],
  segunda: ['segunda metade', 'o ritmo começa a baixar'], tpm: ['dias de TPM', 'tudo pode vir um pouco mais forte']
};
// previsão do dia: em que parte do ciclo está e como o humor costuma ficar
function CicloCard({ c, k, quem, dela, pNick }) {
  const f = c.faseDe(k), { lista, dias } = c.humores(k), hoje = dkey();
  if (!f) return null;
  const falta = -c.atraso;
  return (
    <div class="card-flat ciclo">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span class="tile"><Px n="gota1" w={28} /></span>
        <span style={{ flex: 1, minWidth: 0 }}><span class="h" style={{ display: 'block', fontSize: 18, lineHeight: 1.15 }}>{FASE[f][0]}{dela ? ' de ' + pNick : ''}</span><span style={{ fontSize: 13 }}>{FASE[f][1]}</span></span>
      </div>
      <span style={{ fontSize: 13 }}>{k === hoje ? 'como o humor pode estar hoje' : 'como o humor pode estar neste dia'}</span>
      {lista.slice(0, 4).map(({ h, pct }) => (
        <div key={h} class="chance"><Px n={iconOf(h)} w={24} /><span>{nomeHumor(h, quem.pronoun)}</span><span class="bar"><span style={{ width: pct + '%' }} /></span><b>{pct}%</b></div>
      ))}
      {dela && sensivel(c, k) && <span class="soft" style={{ padding: '9px 12px', fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 10 }}><Pix src={IC.heart} w={22} />ideia: {mimoDo(k, quem)[4]}</span>}
      <span class="hint">{falta > 0 ? 'próxima menstruação por volta de ' + fmtShort(c.proxima) : 'a menstruação pode vir a qualquer dia'}. {dias ? 'Estimativa com ' + dias + (dias === 1 ? ' registro' : ' registros') + ' de dias parecidos' : 'Estimativa geral, melhora conforme os registros'}. Não serve pra evitar gravidez.</span>
    </div>
  );
}

// tudo que aconteceu no app naquele dia. Tocar leva até a coisa
function Historia({ itens, nav }) {
  const [tudo, setTudo] = useState(false);
  return (
    <div class="card-flat" style={{ padding: '10px 14px 4px' }}>
      <span class="h" style={{ fontSize: 18 }}>o que rolou neste dia</span>
      {(tudo ? itens : itens.slice(0, 6)).map((x, i) => (
        <button key={i} class="row" onClick={() => irPara(nav, x.tela, x.id)}>
          <span class="tile" style={{ overflow: 'hidden' }}>{x.img ? <img src={x.img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Pix src={IC[x.ic]} w={25} />}</span>
          <span class="tx"><b>{x.t}</b>{(x.pergunta || x.sub) && <span class="corta">{x.pergunta ? questionFor(x.id) : x.sub}</span>}</span>
          <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>{x.hora}</span><Svg n="next" w={9} />
        </button>
      ))}
      {!tudo && itens.length > 6 && <button class="link" style={{ width: '100%' }} onClick={() => setTudo(true)}>ver mais {itens.length - 6}</button>}
    </div>
  );
}

export function Calendario({ ctx }) {
  const { couple, me, partner, myId, pId, pNick, nav } = ctx;
  const [sel, setSelS] = useState(getSel());
  const setSel = (k) => { SEL = { k, on: dkey() }; setSelS(k); };
  const sd = parseKey(sel);
  const [ym, setYm] = useState([sd.getFullYear(), sd.getMonth()]);
  const [y, m] = ym;
  const [evOpen, setEvOpen] = useState(false);
  const [ev, setEv] = useState({ t: '', yearly: true, gold: false });
  const today = dkey();
  const first = new Date(y, m, 1).getDay();
  const nDays = new Date(y, m + 1, 0).getDate();
  const logs = couple.logs || {};
  const cells = [];
  for (let i = 0; i < first; i++) cells.push(null);
  for (let d = 1; d <= nDays; d++) cells.push(y + '-' + pad(m + 1) + '-' + pad(d));
  const shift = (n) => { let mm = m + n, yy = y; if (mm < 0) { mm = 11; yy--; } if (mm > 11) { mm = 0; yy++; } setYm([yy, mm]); };

  const events = dayInfo(ctx, sel);
  const hist = useMemo(() => historico(ctx), [couple, ctx.photos, ctx.treinos, pNick]);
  // o ciclo de quem menstrua: o meu, ou o do outro se ele divide a previsão
  const dono = me.cycles ? me : divide(partner) ? partner : null;
  const c = useMemo(() => dono && ciclo(logs, dono.id, today), [logs, dono && dono.id, today]);
  const people = [[me, myId, 'você'], [partner, pId, pNick]];
  // o dia de cada um, um assunto por linha: humor, corpo, ciclo, libido e remédios
  const summarize = (who) => {
    const L = (logs[sel] || {})[who] || {}, meds = (couple.meds || {})[who] || {};
    const took = Object.entries(L.meds || {}).filter(([k, v]) => v && (typeof v === 'string' || meds[k])).map(([k, v]) => (typeof v === 'string' ? v : medLabel(meds[k]))).concat(L.occ || []);
    return [['humor', L.humor], ['o dia', L.dia], ['corpo', L.sint], ['ciclo', [...(L.fluxo ? ['fluxo ' + L.fluxo] : []), ...(L.sec || [])]], ['libido', L.libido ? [L.libido] : []], ['nós dois', L.sexo], ['remédios', took]]
      .filter(([, l]) => l && l.length);
  };
  const ids = [myId, pId].filter(Boolean), done = filled(logs[sel], myId);
  let cycleDay = 0;
  if (bleeds(logs, sel, ids)) for (let k = sel; bleeds(logs, k, ids) && cycleDay < 15; k = addDays(k, -1)) cycleDay++;
  const open = (cat) => { openLog(sel, cat); nav('registro'); };
  const sums = [...people.map(([p, id, label]) => ({ p, who: label, lines: summarize(id) })), { casal: true, who: 'vocês dois', lines: summarize('casal') }].filter((x) => x.lines.length);

  const closeEv = () => { setEv({ t: '', yearly: true, gold: false }); setEvOpen(false); };
  const saveEv = async () => {
    if (!ev.t.trim()) return;
    const id = D.newKey();
    await D.patchCouple({ ['events.' + id]: { date: sel, t: ev.t.trim(), yearly: ev.yearly, gold: ev.gold, by: myId } }, ['data', id]);
    closeEv();
  };
  const myEvents = Object.entries(couple.events || {}).filter(([, e]) => e.date === sel || (e.yearly && e.date.slice(5) === sel.slice(5) && e.date <= sel));

  return (
    <>
      <div class="card-flat" style={{ padding: '6px 10px 10px', display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button class="icon-btn" onClick={() => shift(-1)} aria-label="Mês anterior"><Svg n="back" w={13} /></button>
          <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <span class="h" style={{ fontSize: 21 }}>{MONTHS[m]} {y}</span>
            {(y !== new Date().getFullYear() || m !== new Date().getMonth()) && <button class="link" style={{ minHeight: 26, padding: '0 10px' }} onClick={() => { setYm([new Date().getFullYear(), new Date().getMonth()]); setSel(today); }}>voltar pra hoje</button>}
          </span>
          <button class="icon-btn" onClick={() => shift(1)} aria-label="Próximo mês"><Svg n="next" w={13} /></button>
        </div>
        <div class="cal" style={{ textAlign: 'center', fontSize: 13, color: 'var(--muted)' }} aria-hidden="true">
          {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => <span key={i}>{d}</span>)}
        </div>
        <div class="cal">
          {cells.map((k, i) => {
            if (!k) return <span key={'b' + i} />;
            const info = dayInfo(ctx, k), L = logs[k] || {}, dd = parseKey(k).getDate();
            const star = info.some((e) => !e.cake && !e.bell && !e.env), gold = info.some((e) => e.gold), bell = info.some((e) => e.bell), cake = info.some((e) => e.cake);
            const per = bleeds(logs, k, ids), spot = !per && ids.some((id) => (L[id] || {}).fluxo);
            const love = ((L.casal || {}).sexo || []).some((x) => x !== 'não fizemos');
            const marks = [
              love && <Svg n="heart" w={10} color="#E0245E" />, star && <Svg n="star" w={10} color={gold ? '#D9A02E' : 'var(--strong)'} />, cake && <Svg n="cake" w={10} color="#B9713F" />,
              bell && <Svg n="bell" w={10} color="#7552C9" />, (per || spot) && <Svg n="drop" w={8} color="#C21E4F" />
            ].filter(Boolean).slice(0, 3);
            // carinha do dia: a última que cada um marcou. Você sempre à esquerda, seu amor à direita
            const faces = [myId, pId].map((id) => ((L[id] || {}).humor || []).slice(-1)[0]);
            const edge = (n) => !bleeds(logs, addDays(k, n), ids), col = i % 7;
            return (
              <button key={k} onClick={() => setSel(k)} aria-label={dd + ' de ' + MONTHS[m] + (per ? ', menstruação' : c && c.previsto(k) ? ', menstruação prevista' : '') + (hist[k] ? ', ' + hist[k].length + (hist[k].length === 1 ? ' momento' : ' momentos') : '') + (faces[0] ? ', você: ' + faces[0] : '') + (faces[1] ? ', ' + pNick + ': ' + faces[1] : '')} aria-pressed={k === sel ? 'true' : 'false'}
                class={'day' + (per ? ' per' : c && c.previsto(k) ? ' prev' : '') + (per && (col === 0 || dd === 1 || edge(-1)) ? ' a' : '') + (per && (col === 6 || dd === nDays || edge(1)) ? ' z' : '') + (k === today ? ' today' : '') + (k === sel ? ' sel' : '')}>
                {hist[k] && <i class="tem" />}<span class="n">{dd}</span><span class="fs">{faces.map((f, j) => <span key={j}>{f && <Px n={iconOf(f)} w={17} />}</span>)}</span><span class="m">{marks}</span>
              </button>
            );
          })}
        </div>
        <div class="legend" aria-hidden="true">
          <span><Px n="feliz" w={16} />humor: você à esquerda, {pNick} à direita</span>
          <span><i style={{ width: 18, height: 12, borderRadius: 4, background: '#FBD0DA' }} />menstruação</span>
          {c && <span><i class="day prev" style={{ width: 18, height: 12, borderRadius: 4 }} />previsão</span>}
          <span><i class="tem" style={{ position: 'static' }} />tem história</span>
          <span><Svg n="heart" w={12} color="#E0245E" />intimidade</span><span><Svg n="star" w={12} color="var(--strong)" />data</span><span><Svg n="bell" w={12} color="#7552C9" />lembrete</span>
        </div>
        {y + '-' + pad(m + 1) <= today.slice(0, 7) && <button class="link" style={{ alignSelf: 'center' }} onClick={() => irPara(nav, 'retro', y + '-' + pad(m + 1))}>ver o resumo de {MONTHS[m]}</button>}
      </div>

      <div class="card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
          <span class="h" style={{ fontSize: 19, lineHeight: 1.15 }}>{(sel === today ? 'hoje' : WEEK[sd.getDay()]) + ', ' + sd.getDate() + ' de ' + MONTHS[sd.getMonth()]}</span>
          <span style={{ fontSize: 13 }}>{sel > today ? 'esse dia ainda não chegou, mas dá pra marcar uma data' : cycleDay ? cycleDay + 'º dia de menstruação' : 'toque pra registrar'}</span>
        </span>
        <button class="btn-dash" style={{ width: 'auto', flex: 'none', height: 40, padding: '0 10px', fontSize: 13, gap: 6 }} aria-label="data importante" onClick={() => setEvOpen(true)}><Svg n="plus" w={11} />data</button>
        </div>
        {events.length > 0 && <div style={{ margin: '-4px 0' }}>{events.map((e, i) => (
          <div key={i} class="row" role={e.env ? 'button' : undefined} onClick={e.env ? () => irPara(nav, ...e.env) : undefined} style={{ minHeight: 46, padding: '3px 0' }}>
            <span class="tile" style={{ width: 36, height: 36 }}><Pix src={e.env ? IC[e.ic] : e.cake ? IC.party : e.bell ? IC.bell : e.gold ? IC.trophy : IC.star} w={22} /></span>
            <span class="tx" style={{ gap: 0 }}><b>{e.t}</b><span>{e.kind}</span></span>
          </div>
        ))}</div>}
        {sel <= today && (
          <div class="quick">
            {cats(me).map(([id, ic, l]) => (
              <button key={id} class={'qk' + (done[id] ? ' on' : '')} aria-label={'Registrar ' + l} onClick={() => open(id)}>
                <CatIcon n={ic} w={30} />{l}{done[id] && <Marcado />}
              </button>
            ))}
          </div>
        )}
        {sums.map((s, i) => (
          <div key={i} class="who">
            {s.casal ? <span style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Pix src={IC.twoHearts} w={22} /></span> : <Avatar person={s.p} size={34} />}
            <div class="day-of">
              {!s.casal && <b>{s.who}</b>}
              {s.lines.map(([k, l]) => (
                <div key={k} class={'st' + (k === 'humor' ? ' mood' : '')}>
                  <span class="lb">{k}</span>
                  <span class="vs">{l.map((t) => <span key={t}><CatIcon n={k === 'remédios' ? null : iconOf(t.replace(/^fluxo /, ''))} w={k === 'humor' ? 26 : 19} />{t}</span>)}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {c && sel >= today && <CicloCard key={sel} c={c} k={sel} quem={dono} dela={dono.id !== myId} pNick={pNick} />}
      {hist[sel] && <Historia key={'h' + sel} itens={hist[sel]} nav={nav} />}

      {evOpen && (
        <Sheet title="data importante" onClose={closeEv}>
            <span style={{ fontSize: 12.5, fontWeight: 500, lineHeight: 1.4 }}>uma data que vocês querem lembrar pra sempre: aniversário de namoro, viagem, show, o dia do pedido…</span>
            <label class="field">nome da data em {sd.getDate()} de {MONTHS[sd.getMonth()]}
              <input class="input" value={ev.t} onInput={(e) => setEv({ ...ev, t: e.target.value })} placeholder="ex: nossa primeira viagem" />
            </label>
            <div class="chips">
              <button class={'chip' + (ev.yearly ? ' on' : '')} aria-pressed={ev.yearly} onClick={() => setEv({ ...ev, yearly: !ev.yearly })}>repetir todo ano</button>
              <button class="chip" aria-pressed={ev.gold} onClick={() => setEv({ ...ev, gold: !ev.gold })} style={ev.gold ? { background: '#E9B949', borderColor: '#E9B949', color: '#3B2708' } : {}}>data lendária (dourada)</button>
            </div>
            <button class="btn" onClick={saveEv} disabled={!ev.t.trim()}>salvar data</button>
            {myEvents.length > 0 && <span style={{ fontSize: 12, fontWeight: 600 }}>datas deste dia</span>}
            {myEvents.map(([id, e]) => (
              <div key={id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <span style={{ fontSize: 13, fontWeight: 600 }}>{e.t}</span>
                <button class="link" style={{ color: '#B3123F', minHeight: 36 }} onClick={() => D.patchCouple({ ['events.' + id]: D.delField() })}>apagar</button>
              </div>
            ))}
        </Sheet>
      )}
    </>
  );
}

export function Registro({ ctx }) {
  const { couple, me, myId, pId, back, pNick, nav, toast } = ctx;
  const list = cats(me);
  const [sel, setSelS] = useState(getSel() > dkey() ? dkey() : getSel());
  const setSel = (k) => { SEL = { k, on: dkey() }; setSelS(k); };
  const [cat, setCatS] = useState(list.some(([id]) => id === CAT) ? CAT : 'humor');
  const setCat = (c) => { CAT = c; setCatS(c); };
  const sd = parseKey(sel);
  const day = (couple.logs || {})[sel] || {};
  const L = day[myId] || {}, done = filled(day, myId);
  // o outro fica sabendo que o dia de hoje foi registrado (sem dizer o quê), uma vez só por dia
  const setField = (field, val, who = myId) => {
    const visto = 'ganka-dia-' + myId, novo = sel === dkey() && val && val.length && localStorage.getItem(visto) !== sel;
    if (novo) localStorage.setItem(visto, sel);
    if (field === 'fluxo' && sel === dkey()) {
      const id = 'ciclo' + sel.replace(/-/g, ''), rems = couple.rems || {}, desce = val && val !== 'escape', x = comecos(couple.logs, myId).slice(-1)[0];
      // primeiro dia: vai um recado com jeitinho, como lembrete. Um por ciclo
      if (desce && divide(me) && !rems[id] && (!x || x.k === sel || addDays(x.k, x.dias + 2) < sel)) {
        const q = new Date(), texto = recado(sel, me);
        D.patchCouple({ ['rems.' + id]: { text: texto, to: pId, from: myId, date: sel, time: pad(q.getHours()) + ':' + pad(q.getMinutes()), done: false, at: Date.now(), auto: 'ciclo' }, ['logs.' + sel + '.' + who + '.' + field]: val }, ['rems', id]);
        return toast('avisei ' + pNick + ' com jeitinho: “' + texto + '”');
      }
      // marcou sem querer e tirou: o recado sai junto
      if (!desce && rems[id] && !rems[id].done) D.patchCouple({ ['rems.' + id]: D.delField() });
    }
    return (field === 'humor' && sel === dkey() ? D.patchHumor : D.patchCouple)({ ['logs.' + sel + '.' + who + '.' + field]: val }, novo ? ['dia', sel] : null);
  };
  const sunday = addDays(sel, -sd.getDay()), today = dkey();
  const goWeek = (n) => { const k = addDays(sel, n); setSel(k > today ? today : k); };

  // cartão com opções em desenho; quem = de quem é o registro
  const section = (title, hint, field, opts, single, quem = myId) => {
    const cur = (day[quem] || {})[field], has = (o) => (single ? cur === o : (cur || []).includes(o));
    const pick = (o) => {
      if (single) return setField(field, has(o) ? '' : o, quem);
      if (has(o)) return setField(field, cur.filter((v) => v !== o), quem);
      setField(field, ALONE.includes(o) ? [o] : [...(cur || []).filter((v) => !ALONE.includes(v)), o], quem);
    };
    return (
      <div key={field + title} class="card in" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
          <span class="h" style={{ fontSize: 18 }}>{title}</span><span style={{ fontSize: 12.5, textAlign: 'right' }}>{hint}</span>
        </div>
        <div class="opts">
          {opts.map((o) => (
            <button key={o} class={'opt' + (has(o) ? ' on' : '')} aria-pressed={has(o) ? 'true' : 'false'} onClick={() => pick(o)}>
              <Px n={iconOf(o)} w={31} />{o}{has(o) && <Marcado />}
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <>
      <div class="card-flat" style={{ padding: '3px 6px 5px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button class="icon-btn" style={{ background: 'transparent', height: 38 }} onClick={() => goWeek(-7)} aria-label="Semana anterior"><Svg n="back" w={12} /></button>
          <span class="h" style={{ fontSize: 17 }}>{sel === today ? 'hoje' : WEEK[sd.getDay()]}, {sd.getDate()} de {MONTHS[sd.getMonth()]}</span>
          <button class="icon-btn" style={{ background: 'transparent', height: 38 }} onClick={() => goWeek(7)} aria-label="Próxima semana" disabled={addDays(sunday, 7) > today}><Svg n="next" w={12} /></button>
        </div>
        <div class="week">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const k = addDays(sunday, i), has = Object.values(filled((couple.logs || {})[k], myId)).some(Boolean);
            return <button key={k} class={'wd' + (k === sel ? ' on' : '') + (has ? ' has' : '')} disabled={k > today} aria-label={parseKey(k).getDate() + ' de ' + MONTHS[parseKey(k).getMonth()]} aria-pressed={k === sel ? 'true' : 'false'} onClick={() => setSel(k)}>{'DSTQQSS'[i]}<b>{parseKey(k).getDate()}</b><i /></button>;
          })}
        </div>
      </div>
      <div class="quick" role="tablist">
        {list.map(([id, ic, l]) => (
          <button key={id} role="tab" aria-selected={cat === id ? 'true' : 'false'} aria-label={'Parte ' + l} class={'qk' + (cat === id ? ' on' : '')} onClick={() => setCat(id)}>
            <CatIcon n={ic} w={26} />{l}{done[id] && <Marcado />}
          </button>
        ))}
      </div>
      {cat === 'humor' && gruposDe(me.pronoun).map(([nome, l], i) => section(nome, i ? '' : 'como você se sentiu', 'humor', l))}
      {cat === 'humor' && sel === today && cartasPara(couple, myId, L.humor || [], today).slice(0, 3).map((l) => (
        <button key={l.id} class="card in" onClick={() => irPara(nav, 'cartas', l.id)} style={{ padding: 12, display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left', color: 'var(--deep)', boxShadow: '0 0 0 3px var(--accent)' }}>
          <span class="tile"><Pix src={IC.envHeart} w={28} /></span>
          <span style={{ flex: 1, minWidth: 0 }}><span class="h" style={{ display: 'block', fontSize: 17, lineHeight: 1.15 }}>{pNick} deixou uma carta pra agora</span><span style={{ fontSize: 13 }}>{l.title}</span></span>
          <Svg n="next" w={9} />
        </button>
      ))}
      {cat === 'humor' && section('como foi o dia', 'nem tudo é humor', 'dia', DIA)}
      {cat === 'corpo' && section('sintomas', 'o corpo hoje', 'sint', me.cycles ? REG.sint.concat(REG.sintC) : REG.sint)}
      {cat === 'ciclo' && [section('menstruação', 'fluxo de hoje', 'fluxo', REG.fluxo, true), section('secreção vaginal', 'opcional', 'sec', REG.sec)]}
      {cat === 'nos' && [section('sexo e intimidade', 'vale pros dois', 'sexo', REG.sexo, false, 'casal'), section('sua libido', 'escolha uma', 'libido', REG.libido, true)]}
      {cat === 'remedios' && <Remedios couple={couple} myId={myId} sel={sel} day={day} />}
      <button class="btn sm" onClick={back}>pronto</button>
    </>
  );
}

export function Lembretes({ ctx }) {
  const { couple, myId, pId, pNick, nameOf, toast } = ctx;
  const [pedida, alvo] = useAlvo('lembretes');
  // depois das 20h o padrão já é amanhã
  const [f, setF] = useState({ text: '', to: pId, date: new Date().getHours() < 20 ? dkey() : addDays(dkey(), 1), time: '20:00' });
  const all = Object.entries(couple.rems || {}).map(([id, r]) => ({ id, ...r })).filter((r) => r.auto !== 'treino').sort((a, b) => (a.done - b.done) || (a.date + a.time).localeCompare(b.date + b.time));
  const add = async () => {
    if (!f.text.trim()) return;
    if (!f.date) return toast('confere a data: dia, mês e ano, tipo 22/12/2026');
    const [hh, mm] = (f.time || '09:00').split(':').map(Number), when = parseKey(f.date);
    when.setHours(hh, mm);
    if (when.getTime() <= Date.now()) return toast('esse horário já passou. Escolhe um mais pra frente');
    const id = D.newKey();
    await D.patchCouple({ ['rems.' + id]: { text: f.text.trim(), to: f.to, from: myId, date: f.date, time: f.time || '09:00', done: false, at: Date.now() } }, f.to === myId ? null : ['rems', id]);
    setF({ ...f, text: '' });
  };
  return (
    <>
      <div class="card-flat" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <span class="h" style={{ fontSize: 17, fontWeight: 700 }}>novo lembrete</span>
        <label class="field" style={{ fontSize: 12 }}>o que lembrar<input class="input" value={f.text} onInput={(e) => setF({ ...f, text: e.target.value })} placeholder="ex: beber água antes de dormir" /></label>
        <div class="field" style={{ fontSize: 12 }}>pra quem
          <Seg items={[[pId, pNick], [myId, 'pra mim']]} value={f.to} onPick={(v) => setF({ ...f, to: v })} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 8 }}>
          <label class="field" style={{ fontSize: 12 }}>dia<DateField value={f.date} onPick={(date) => setF((o) => ({ ...o, date }))} /></label>
          <label class="field" style={{ fontSize: 12 }}>hora<input class="input" type="time" value={f.time} onInput={(e) => setF({ ...f, time: e.target.value })} /></label>
        </div>
        <button class="btn sm flat" style={{ height: 50 }} onClick={add} disabled={!f.text.trim()}>criar lembrete</button>
      </div>
      {!all.length && <Empty icon={IC.bell} text={'nenhum lembrete ainda. Cria um pra cuidar de ' + pNick + ' de longe.'} />}
      {all.map((r) => {
        const p = r.date.split('-');
        return (
          <div key={r.id} ref={r.id === pedida ? alvo : null} class="card-flat in" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', opacity: r.done ? 0.6 : 1 }}>
            <button role="checkbox" aria-checked={r.done ? 'true' : 'false'} aria-label={'Feito: ' + r.text} onClick={() => D.patchCouple({ ['rems.' + r.id + '.done']: !r.done, ['rems.' + r.id + '.doneAt']: r.done ? 0 : Date.now() })}
              style={{ width: 44, height: 44, flex: 'none', border: 'none', background: 'transparent', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Check w={33} off={!r.done} />
            </button>
            <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0, flex: 1 }}>
              <span style={{ fontSize: 15, fontWeight: 600, textDecoration: r.done ? 'line-through' : 'none' }}>{r.text}</span>
              <span style={{ fontSize: 12, fontWeight: 600 }}>pra {nameOf(r.to)} · {(+p[2]) + ' ' + MON3[+p[1] - 1]} · {r.time}</span>
              <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--strong)' }}>de {nameOf(r.from)}</span>
            </span>
            {r.from === myId && <button class="icon-btn" style={{ width: 36, height: 36 }} aria-label={'Apagar ' + r.text} onClick={() => D.patchCouple({ ['rems.' + r.id]: D.delField() })}><Svg n="x" w={10} /></button>}
          </div>
        );
      })}
      <span style={{ fontSize: 12, fontWeight: 600, textAlign: 'center' }}>o lembrete aparece como notificação no celular de quem vai receber</span>
    </>
  );
}

export function Pergunta({ ctx }) {
  const { couple, me, partner, myId, pId, pNick } = ctx;
  const today = dkey();
  const a = (couple.answers || {})[today] || {};
  const [inp, setInp] = useState('');
  const answered = !!a[myId];
  const answer = async () => { const v = inp.trim(); if (!v) return; await D.patchCouple({ ['answers.' + today + '.' + myId]: v }, ['pergunta', today]); setInp(''); };
  // reacoes.<dia>.<quem reagiu>: sempre à resposta do outro
  const reacao = (k, dele) => { const r = (couple.reacoes || {})[k] || {}, id = dele ? myId : pId; return <Reacoes mapa={r[id] ? { [id]: r[id] } : {}} ctx={ctx} pode={dele} onPick={(x) => D.patchCouple({ ['reacoes.' + k + '.' + myId]: x ? { r: x, at: Date.now() } : D.delField() })} />; };
  const [pedida, alvo] = useAlvo('pergunta');
  const past = Object.entries(couple.answers || {}).filter(([k, v]) => k < today && ((v[myId] && v[pId]) || (k === pedida && v[myId]))).sort((x, y) => y[0].localeCompare(x[0]));
  const [ate, setAte] = useState(Math.max(10, past.findIndex(([k]) => k === pedida) + 1));
  return (
    <>
      <div style={{ background: 'var(--deep)', color: '#fff', borderRadius: 10, padding: '22px 20px', display: 'flex', flexDirection: 'column', gap: 8, position: 'relative', overflow: 'hidden' }}>
        <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '.7px', textTransform: 'uppercase', color: 'rgba(255,255,255,.85)' }}>pergunta de hoje · {fmtShort(today)}</span>
        <span class="h" style={{ fontSize: 23, fontWeight: 600, lineHeight: 1.2 }}>{questionFor(today)}</span>
        <span style={{ position: 'absolute', right: -14, bottom: -18, opacity: 0.18 }}><Svg n="heart" w={110} color="#fff" /></span>
      </div>
      <div class="card-flat" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {!answered ? (
          <>
            <label class="field">sua resposta<textarea class="input" rows={3} value={inp} onInput={(e) => setInp(e.target.value)} placeholder="escreve aqui…" style={{ background: 'var(--bg)' }} /></label>
            <button class="btn sm flat" style={{ height: 50 }} onClick={answer} disabled={!inp.trim()}>responder</button>
          </>
        ) : (
          <>
            <Fala meu person={me} nome="você" pe={reacao(today, false)}>{a[myId]}</Fala>
            <Fala person={partner} nome={pNick} pe={a[pId] && reacao(today, true)}>{a[pId] || <i>{pNick} ainda não respondeu. Quando responder, aparece aqui.</i>}</Fala>
          </>
        )}
      </div>
      {!answered && (
        <Fala person={partner} nome={pNick}>
          <span class="lacre">
            <span aria-hidden="true">{a[pId] ? 'uma resposta bem fofa escondidinha aqui' : 'ainda sem resposta por aqui'}</span>
            <span><Svg n="lock" w={16} /> {a[pId] ? pNick + ' já respondeu! Responda pra ver' : 'responda pra ver a de ' + pNick}</span>
          </span>
        </Fala>
      )}
      <span style={{ fontSize: 12, fontWeight: 600, textAlign: 'center' }}>amanhã tem pergunta nova</span>
      {past.length > 0 && <span class="h" style={{ fontSize: 17, fontWeight: 700, marginTop: 6 }}>respostas de antes</span>}
      {past.slice(0, ate).map(([k, v]) => (
        <div key={k} ref={k === pedida ? alvo : null} class="card-flat conversa">
          <span class="label">{fmtShort(k)}</span>
          <span class="h" style={{ fontSize: 18, lineHeight: 1.2 }}>{questionFor(k)}</span>
          <Fala meu person={me} nome="você" pe={reacao(k, false)}>{v[myId]}</Fala>
          <Fala person={partner} nome={pNick} pe={v[pId] && reacao(k, true)}>{v[pId] || <i>não respondeu</i>}</Fala>
        </div>
      ))}
      {past.length > ate && <button class="link" onClick={() => setAte(ate + 20)}>ver respostas mais antigas</button>}
    </>
  );
}
