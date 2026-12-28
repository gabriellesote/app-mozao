// src/screens/Days.jsx
// calendário, registro do dia, lembretes e pergunta do dia
import { useState } from 'preact/hooks';
import { Svg, Pix, Seg, Sheet, Avatar, Empty, DateField, Check, Marcado } from '../ui.jsx';
import { IC } from '../assets.js';
import * as D from '../data.js';
import { MONTHS, MON3, WEEK, pad, dkey, parseKey, addDays, fmtShort } from '../util.js';
import { questionFor } from '../seed.js';
import { Px, iconOf } from '../regicons.jsx';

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
  return { humor: len(L.humor), corpo: len(L.sint), ciclo: !!L.fluxo || len(L.sec), nos: len(((day || {}).casal || {}).sexo) || !!L.libido,
    remedios: len(L.occ) || Object.values(L.meds || {}).some(Boolean) };
}
// opções que não combinam com nenhuma outra
const ALONE = ['não fizemos', 'tudo bem', 'sem secreção'];
const bleeds = (logs, k, ids) => ids.some((id) => { const x = ((logs[k] || {})[id] || {}).fluxo; return x && x !== 'escape'; });

const REG = {
  humorF: ['calma', 'feliz', 'energética', 'alegre', 'mudanças de humor', 'irritada', 'triste', 'ansiosa', 'desanimada', 'sensível', 'pouca energia', 'apática', 'confusa', 'muito autocrítica'],
  humorM: ['calmo', 'feliz', 'energético', 'alegre', 'mudanças de humor', 'irritado', 'triste', 'ansioso', 'desanimado', 'sensível', 'pouca energia', 'apático', 'confuso', 'muito autocrítico'],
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
  Object.values(couple.rems || {}).forEach((r) => { if (r.date === key) ev.push({ t: r.text, kind: 'lembrete pra ' + ctx.nameOf(r.to) + ' · ' + r.time, color: '#7552C9', bell: true }); });
  return ev;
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
  const people = [[me, myId, 'você'], [partner, pId, pNick]];
  // o dia de cada um, um assunto por linha: humor, corpo, ciclo, libido e remédios
  const summarize = (who) => {
    const L = (logs[sel] || {})[who] || {}, meds = (couple.meds || {})[who] || {};
    const took = Object.keys(L.meds || {}).filter((k) => L.meds[k] && meds[k]).map((k) => meds[k].name).concat(L.occ || []);
    return [['humor', L.humor], ['corpo', L.sint], ['ciclo', [...(L.fluxo ? ['fluxo ' + L.fluxo] : []), ...(L.sec || [])]], ['libido', L.libido ? [L.libido] : []], ['nós dois', L.sexo], ['remédios', took]]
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
    await D.patchCouple({ ['events.' + D.newKey()]: { date: sel, t: ev.t.trim(), yearly: ev.yearly, gold: ev.gold, by: myId } });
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
            const star = info.some((e) => !e.cake && !e.bell), gold = info.some((e) => e.gold), bell = info.some((e) => e.bell), cake = info.some((e) => e.cake);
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
              <button key={k} onClick={() => setSel(k)} aria-label={dd + ' de ' + MONTHS[m] + (per ? ', menstruação' : '') + (faces[0] ? ', você: ' + faces[0] : '') + (faces[1] ? ', ' + pNick + ': ' + faces[1] : '')} aria-pressed={k === sel ? 'true' : 'false'}
                class={'day' + (per ? ' per' : '') + (per && (col === 0 || dd === 1 || edge(-1)) ? ' a' : '') + (per && (col === 6 || dd === nDays || edge(1)) ? ' z' : '') + (k === today ? ' today' : '') + (k === sel ? ' sel' : '')}>
                <span class="n">{dd}</span><span class="fs">{faces.map((f, j) => <span key={j}>{f && <Px n={iconOf(f)} w={17} />}</span>)}</span><span class="m">{marks}</span>
              </button>
            );
          })}
        </div>
        <div class="legend" aria-hidden="true">
          <span><Px n="feliz" w={16} />humor: você à esquerda, {pNick} à direita</span>
          <span><i style={{ width: 18, height: 12, borderRadius: 4, background: '#FBD0DA' }} />menstruação</span>
          <span><Svg n="heart" w={12} color="#E0245E" />intimidade</span><span><Svg n="star" w={12} color="var(--strong)" />data</span><span><Svg n="bell" w={12} color="#7552C9" />lembrete</span>
        </div>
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
          <div key={i} class="row" style={{ minHeight: 46, padding: '3px 0' }}>
            <span class="tile" style={{ width: 36, height: 36 }}><Pix src={e.cake ? IC.party : e.bell ? IC.bell : e.gold ? IC.trophy : IC.star} w={22} /></span>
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
  const { couple, me, myId, back, pNick } = ctx;
  const list = cats(me);
  const [sel, setSelS] = useState(getSel() > dkey() ? dkey() : getSel());
  const setSel = (k) => { SEL = { k, on: dkey() }; setSelS(k); };
  const [cat, setCatS] = useState(list.some(([id]) => id === CAT) ? CAT : 'humor');
  const setCat = (c) => { CAT = c; setCatS(c); };
  const [med, setMed] = useState('');
  const sd = parseKey(sel);
  const day = (couple.logs || {})[sel] || {};
  const L = day[myId] || {}, done = filled(day, myId);
  const setField = (field, val, who = myId) => D.patchCouple({ ['logs.' + sel + '.' + who + '.' + field]: val });
  const sunday = addDays(sel, -sd.getDay()), today = dkey();
  const goWeek = (n) => { const k = addDays(sel, n); setSel(k > today ? today : k); };
  const ela = me.pronoun !== 'ele';

  // cartão com opções em desenho; quem = de quem é o registro
  const section = (title, hint, field, opts, single, quem = myId) => {
    const cur = (day[quem] || {})[field], has = (o) => (single ? cur === o : (cur || []).includes(o));
    const pick = (o) => {
      if (single) return setField(field, has(o) ? '' : o, quem);
      if (has(o)) return setField(field, cur.filter((v) => v !== o), quem);
      setField(field, ALONE.includes(o) ? [o] : [...(cur || []).filter((v) => !ALONE.includes(v)), o], quem);
    };
    return (
      <div key={field} class="card in" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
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

  const myMeds = Object.entries((couple.meds || {})[myId] || {});
  const occ = (couple.occ || {})[myId] || ['dipirona', 'ibuprofeno', 'antialérgico'];
  const addMed = async (fixed) => {
    const v = med.trim(); if (!v) return;
    if (fixed) await D.patchCouple({ ['meds.' + myId + '.' + D.newKey()]: { name: v, info: 'todo dia' } });
    else await D.patchCouple({ ['occ.' + myId]: occ.includes(v) ? occ : [...occ, v], ['logs.' + sel + '.' + myId + '.occ']: [...((day[myId] || {}).occ || []).filter((x) => x !== v), v] });
    setMed('');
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
      {cat === 'humor' && section('humor', 'como você se sentiu', 'humor', ela ? REG.humorF : REG.humorM)}
      {cat === 'corpo' && section('sintomas', 'o corpo hoje', 'sint', me.cycles ? REG.sint.concat(REG.sintC) : REG.sint)}
      {cat === 'ciclo' && [section('menstruação', 'fluxo de hoje', 'fluxo', REG.fluxo, true), section('secreção vaginal', 'opcional', 'sec', REG.sec)]}
      {cat === 'nos' && [section('sexo e intimidade', 'vale pros dois', 'sexo', REG.sexo, false, 'casal'), section('sua libido', 'escolha uma', 'libido', REG.libido, true)]}
      {cat === 'remedios' && (
        <div class="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span class="h" style={{ fontSize: 16, fontWeight: 700 }}>remédios</span>
            <span style={{ fontSize: 11, fontWeight: 500 }}>um toque e pronto</span>
          </div>
          {myMeds.map(([id, m]) => {
            const on = !!(L.meds || {})[id];
            return (
              <div key={id} style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(255,255,255,.8)', borderRadius: 10, padding: '10px 10px 10px 14px' }}>
                <span class="tile" style={{ width: 36, height: 36 }}><Pix src={IC.pill} w={22} /></span>
                <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{m.name}</span>
                  <span style={{ fontSize: 11.5, fontWeight: 500 }}>{m.info}</span>
                </span>
                <button aria-pressed={on ? 'true' : 'false'} onClick={() => setField('meds.' + id, !on)}
                  style={{ height: 38, padding: '0 14px', borderRadius: 99, fontSize: 13, fontWeight: 600, ...(on ? { border: 'none', background: 'var(--strong)', color: '#fff' } : { border: '1px solid var(--strong)', background: 'transparent', color: 'var(--deep)' }) }}>{on ? 'tomei' : 'marcar'}</button>
                <button class="icon-btn" style={{ width: 36, height: 36 }} aria-label={'Tirar ' + m.name + ' da lista'} onClick={() => D.patchCouple({ ['meds.' + myId + '.' + id]: D.delField() })}><Svg n="x" w={10} /></button>
              </div>
            );
          })}
          {!myMeds.length && <span style={{ fontSize: 13, fontWeight: 500 }}>nenhum remédio fixo ainda. Adicione abaixo os que você toma todo dia.</span>}
          <span style={{ fontSize: 12, fontWeight: 600, marginTop: 2 }}>de vez em quando</span>
          <div class="chips">
            {occ.map((lab) => {
              const on = (L.occ || []).includes(lab);
              return <button key={lab} class={'chip' + (on ? ' on' : '')} aria-pressed={on ? 'true' : 'false'} onClick={() => { const c = (L.occ || []).filter((x) => x !== lab); if (!on) c.push(lab); setField('occ', c); }}>{lab}</button>;
            })}
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
            <label class="field" style={{ flex: 1, fontSize: 12 }}>outro remédio<input class="input" style={{ height: 44 }} value={med} onInput={(e) => setMed(e.target.value)} placeholder="nome e dose" /></label>
            <button class="btn sm flat" style={{ padding: '0 12px', fontSize: 12.5 }} onClick={() => addMed(true)} disabled={!med.trim()}>todo dia</button>
            <button class="btn-ghost sm" style={{ padding: '0 12px', fontSize: 12.5 }} onClick={() => addMed(false)} disabled={!med.trim()}>só hoje</button>
          </div>
        </div>
      )}
      <button class="btn sm" onClick={back}>pronto</button>
    </>
  );
}

export function Lembretes({ ctx }) {
  const { couple, myId, pId, pNick, nameOf, toast } = ctx;
  // depois das 20h o padrão já é amanhã
  const [f, setF] = useState({ text: '', to: pId, date: new Date().getHours() < 20 ? dkey() : addDays(dkey(), 1), time: '20:00' });
  const all = Object.entries(couple.rems || {}).map(([id, r]) => ({ id, ...r })).sort((a, b) => (a.done - b.done) || (a.date + a.time).localeCompare(b.date + b.time));
  const add = async () => {
    if (!f.text.trim()) return;
    if (!f.date) return toast('confere a data: dia, mês e ano, tipo 22/12/2026');
    const [hh, mm] = (f.time || '09:00').split(':').map(Number), when = parseKey(f.date);
    when.setHours(hh, mm);
    if (when.getTime() <= Date.now()) return toast('esse horário já passou. Escolhe um mais pra frente');
    await D.patchCouple({ ['rems.' + D.newKey()]: { text: f.text.trim(), to: f.to, from: myId, date: f.date, time: f.time || '09:00', done: false, at: Date.now() } });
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
          <div key={r.id} class="card-flat in" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', opacity: r.done ? 0.6 : 1 }}>
            <button role="checkbox" aria-checked={r.done ? 'true' : 'false'} aria-label={'Feito: ' + r.text} onClick={() => D.patchCouple({ ['rems.' + r.id + '.done']: !r.done })}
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
  const { couple, myId, pId, pNick } = ctx;
  const today = dkey();
  const a = (couple.answers || {})[today] || {};
  const [inp, setInp] = useState('');
  const answered = !!a[myId];
  const answer = async () => { const v = inp.trim(); if (!v) return; await D.patchCouple({ ['answers.' + today + '.' + myId]: v }); setInp(''); };
  const past = Object.entries(couple.answers || {}).filter(([k, v]) => k < today && v[myId] && v[pId]).sort((x, y) => y[0].localeCompare(x[0])).slice(0, 10);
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
            <span style={{ fontSize: 12, fontWeight: 600 }}>sua resposta</span>
            <span style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.45 }}>{a[myId]}</span>
          </>
        )}
      </div>
      <div class="soft" style={{ position: 'relative', padding: 16, display: 'flex', flexDirection: 'column', gap: 6, overflow: 'hidden', minHeight: 80 }}>
        <span style={{ fontSize: 12, fontWeight: 600 }}>resposta de {pNick}</span>
        {answered ? (
          <span class="pop" style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.45 }}>{a[pId] || pNick + ' ainda não respondeu. Quando responder, aparece aqui.'}</span>
        ) : (
          <>
            <span aria-hidden="true" style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.45, filter: 'blur(7px)', opacity: 0.6 }}>{a[pId] ? 'uma resposta bem fofa escondidinha aqui' : 'ainda sem resposta por aqui'}</span>
            <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontSize: 13, fontWeight: 600, color: 'var(--strong)', padding: 10, textAlign: 'center' }}>
              <Svg n="lock" w={16} /> {a[pId] ? pNick + ' já respondeu! Responda pra ver' : 'responda pra ver a de ' + pNick}
            </span>
          </>
        )}
      </div>
      <span style={{ fontSize: 12, fontWeight: 600, textAlign: 'center' }}>amanhã tem pergunta nova</span>
      {past.length > 0 && <span class="h" style={{ fontSize: 17, fontWeight: 700, marginTop: 6 }}>respostas de antes</span>}
      {past.map(([k, v]) => (
        <div key={k} class="card-flat" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.6px' }}>{fmtShort(k)}</span>
          <span class="h" style={{ fontSize: 14, fontWeight: 700 }}>{questionFor(k)}</span>
          <span style={{ fontSize: 13, fontWeight: 500 }}><strong>você:</strong> {v[myId]}</span>
          <span style={{ fontSize: 13, fontWeight: 500 }}><strong>{pNick}:</strong> {v[pId]}</span>
        </div>
      ))}
    </>
  );
}
