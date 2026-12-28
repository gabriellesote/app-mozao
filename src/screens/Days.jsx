// src/screens/Days.jsx
// calendário, registro do dia, lembretes e pergunta do dia
import { useState } from 'preact/hooks';
import { Svg, Pix, Seg, Avatar, Empty, DateField, Exp } from '../ui.jsx';
import { IC } from '../assets.js';
import * as D from '../data.js';
import { MONTHS, MON3, WEEK, pad, dkey, parseKey, addDays, fmtShort } from '../util.js';
import { questionFor } from '../seed.js';

// dia escolhido, compartilhado entre calendário e registro
let SEL = null; // { k: dia, on: quando escolheu }: virou o dia, volta pra hoje
const getSel = () => (SEL && SEL.on === dkey() ? SEL.k : dkey());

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
  const summarize = (who) => {
    const L = (logs[sel] || {})[who] || {}, out = [];
    if ((L.humor || []).length) out.push(['humor', L.humor.join(', ')]);
    if ((L.sint || []).length) out.push(['sintomas', L.sint.join(', ')]);
    if (L.libido) out.push(['libido', L.libido.replace('libido ', '')]);
    if (L.fluxo) out.push(['menstruação', 'fluxo ' + L.fluxo + ((L.sec || []).length ? ' · ' + L.sec.join(', ') : '')]);
    const meds = (couple.meds || {})[who] || {};
    const took = Object.keys(L.meds || {}).filter((k) => L.meds[k] && meds[k]).map((k) => meds[k].name).concat(L.occ || []);
    if (took.length) out.push(['remédios', took.join(', ')]);
    if ((L.sexo || []).length) out.push(['intimidade', L.sexo.join(', ')]);
    return out;
  };
  const sums = [...people.map(([p, id, label]) => ({ p, who: label, lines: summarize(id) })), { casal: true, who: 'vocês dois', lines: summarize('casal') }].filter((x) => x.lines.length);

  const saveEv = async () => {
    if (!ev.t.trim()) return;
    await D.patchCouple({ ['events.' + D.newKey()]: { date: sel, t: ev.t.trim(), yearly: ev.yearly, gold: ev.gold, by: myId } });
    setEv({ t: '', yearly: true, gold: false }); setEvOpen(false);
  };
  const myEvents = Object.entries(couple.events || {}).filter(([, e]) => e.date === sel || (e.yearly && e.date.slice(5) === sel.slice(5) && e.date <= sel));

  return (
    <>
      <div class="card-flat" style={{ padding: '14px 12px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 2px' }}>
          <button class="icon-btn" onClick={() => shift(-1)} aria-label="Mês anterior"><Svg n="back" w={18} /></button>
          <span class="h" style={{ fontSize: 20, fontWeight: 600 }}>{MONTHS[m]} {y}</span>
          <button class="icon-btn" onClick={() => shift(1)} aria-label="Próximo mês"><Svg n="next" w={18} /></button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0,1fr))', textAlign: 'center', fontSize: 11, fontWeight: 600 }} aria-hidden="true">
          {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => <span key={i}>{d}</span>)}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0,1fr))', gap: '4px 3px' }}>
          {cells.map((k, i) => {
            if (!k) return <span key={'b' + i} />;
            const info = dayInfo(ctx, k);
            const L = logs[k] || {};
            const star = info.some((e) => !e.cake && !e.bell), gold = info.some((e) => e.gold), bell = info.some((e) => e.bell), cake = info.some((e) => e.cake);
            const menst = !!((L[myId] || {}).fluxo || (L[pId] || {}).fluxo);
            const love = ((L.casal || {}).sexo || []).some((x) => x !== 'não fizemos');
            const isSel = k === sel, isToday = k === today;
            return (
              <button key={k} onClick={() => setSel(k)} aria-label={parseKey(k).getDate() + ' de ' + MONTHS[m]} aria-pressed={isSel ? 'true' : 'false'}
                style={{ height: 50, border: 'none', borderRadius: 14, padding: '5px 0 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, fontSize: 14, fontWeight: 600,
                  ...(isSel ? { background: 'var(--strong)', color: '#fff' } : isToday ? { background: 'var(--soft)', color: 'var(--deep)', boxShadow: 'inset 0 0 0 2px var(--strong)' } : { background: 'transparent', color: 'var(--deep)' }) }}>
                <span>{parseKey(k).getDate()}</span>
                <span style={{ height: 13, display: 'flex', alignItems: 'center', gap: 2 }}>
                  {star && <Svg n="star" w={11} color={gold ? '#E9B949' : isSel ? '#fff' : 'var(--accent)'} />}
                  {bell && <Svg n="bell" w={11} color="#9E86E0" />}
                  {cake && <Svg n="cake" w={12} color="#C99068" />}
                  {menst && <Svg n="drop" w={10} color="#C21E4F" />}
                  {love && <Svg n="heart" w={12} color="#E0245E" />}
                </span>
              </button>
            );
          })}
        </div>
        {(y !== new Date().getFullYear() || m !== new Date().getMonth()) && <button class="link" onClick={() => { setYm([new Date().getFullYear(), new Date().getMonth()]); setSel(today); }}>voltar pra hoje</button>}
      </div>

      <div class="soft" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span class="h" style={{ fontSize: 18, fontWeight: 600 }}>{WEEK[sd.getDay()] + ', ' + sd.getDate() + ' de ' + MONTHS[sd.getMonth()]}</span>
        {events.map((e, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'var(--card)', borderRadius: 10, padding: '10px 12px' }}>
            <span style={{ width: 9, height: 9, flex: 'none', borderRadius: '50%', background: e.color }} />
            <span style={{ display: 'flex', flexDirection: 'column', gap: 1, flex: 1 }}>
              <span style={{ fontSize: 14, fontWeight: 600 }}>{e.t}</span>
              <span style={{ fontSize: 11, fontWeight: 600 }}>{e.kind}</span>
            </span>
          </div>
        ))}
        {sums.map((s, i) => (
          <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', background: 'var(--card)', borderRadius: 10, padding: 12 }}>
            {s.casal ? <span style={{ width: 38, height: 38, borderRadius: '50%', background: 'var(--soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Pix src={IC.twoHearts} w={23} /></span> : <Avatar person={s.p} size={38} />}
            <span style={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
              <span style={{ fontSize: 14, fontWeight: 700 }}>{s.who}</span>
              {s.lines.map(([k, v]) => <span key={k} style={{ fontSize: 12.5, fontWeight: 500, lineHeight: 1.4 }}><strong style={{ fontWeight: 600 }}>{k}:</strong> {v}</span>)}
            </span>
          </div>
        ))}
        {!events.length && !sums.length && <span style={{ fontSize: 13, fontWeight: 600 }}>nada marcado nesse dia ainda</span>}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 8 }}>
          <button onClick={() => nav('registro')} disabled={sel > today} style={{ minHeight: 92, border: 'none', borderRadius: 10, background: 'var(--strong)', color: '#fff', padding: 12, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, textAlign: 'left', boxShadow: '0 12px 24px -12px rgba(74,44,58,.55)' }}>
            <span style={{ width: 38, height: 38, borderRadius: 13, background: 'rgba(255,255,255,.18)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Pix src={IC.notepad} w={23} /></span>
            <span style={{ display: 'flex', flexDirection: 'column', gap: 1 }}><span style={{ fontSize: 14, fontWeight: 700 }}>registrar o dia</span><span style={{ fontSize: 11, fontWeight: 500, color: 'rgba(255,255,255,.85)' }}>{sel > today ? 'esse dia ainda não chegou' : 'humor, corpo, remédios'}</span></span>
          </button>
          <button onClick={() => setEvOpen(!evOpen)} aria-expanded={evOpen ? 'true' : 'false'} style={{ minHeight: 92, borderRadius: 10, border: '2px solid var(--alt)', background: 'var(--card)', color: 'var(--deep)', padding: 12, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, textAlign: 'left' }}>
            <span class="tile" style={{ width: 38, height: 38, borderRadius: 13 }}><Pix src={IC.star} w={23} /></span>
            <span style={{ display: 'flex', flexDirection: 'column', gap: 1 }}><span style={{ fontSize: 14, fontWeight: 700 }}>{evOpen ? 'cancelar' : 'data importante'}</span><span style={{ fontSize: 11, fontWeight: 500 }}>{evOpen ? 'fechar o formulário' : 'pra lembrar pra sempre'}</span></span>
          </button>
        </div>
        <Exp open={evOpen}>
          <div style={{ background: 'var(--card)', borderRadius: 10, padding: 14, display: 'flex', flexDirection: 'column', gap: 12, marginTop: 2 }}>
            <span style={{ fontSize: 12.5, fontWeight: 500, lineHeight: 1.4 }}>uma data que vocês querem lembrar pra sempre: aniversário de namoro, viagem, show, o dia do pedido…</span>
            <label class="field" style={{ fontSize: 12 }}>nome da data em {sd.getDate()} de {MONTHS[sd.getMonth()]}
              <input class="input" value={ev.t} onInput={(e) => setEv({ ...ev, t: e.target.value })} placeholder="ex: nossa primeira viagem" />
            </label>
            <div class="chips">
              <button class={'chip' + (ev.yearly ? ' on' : '')} aria-pressed={ev.yearly} onClick={() => setEv({ ...ev, yearly: !ev.yearly })}>repetir todo ano</button>
              <button class="chip" aria-pressed={ev.gold} onClick={() => setEv({ ...ev, gold: !ev.gold })} style={ev.gold ? { background: '#E9B949', borderColor: '#E9B949', color: '#3B2708' } : {}}>data lendária (dourada)</button>
            </div>
            <button class="btn sm flat" onClick={saveEv} disabled={!ev.t.trim()}>salvar data</button>
            {myEvents.length > 0 && <span style={{ fontSize: 12, fontWeight: 600 }}>datas deste dia</span>}
            {myEvents.map(([id, e]) => (
              <div key={id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <span style={{ fontSize: 13, fontWeight: 600 }}>{e.t}</span>
                <button class="link" style={{ color: '#B3123F', minHeight: 36 }} onClick={() => D.patchCouple({ ['events.' + id]: D.delField() })}>apagar</button>
              </div>
            ))}
          </div>
        </Exp>
      </div>
      <span style={{ fontSize: 12, fontWeight: 600, textAlign: 'center' }}>tudo que um marca aparece na hora no calendário do outro</span>
    </>
  );
}

export function Registro({ ctx }) {
  const { couple, me, myId, back, pNick } = ctx;
  const [sel, setSelS] = useState(getSel() > dkey() ? dkey() : getSel());
  const setSel = (k) => { SEL = { k, on: dkey() }; setSelS(k); };
  const [tab, setTab] = useState('me');
  const [med, setMed] = useState('');
  const sd = parseKey(sel);
  const day = (couple.logs || {})[sel] || {};
  const who = tab === 'us' ? 'casal' : myId;
  const L = day[who] || {};
  const setField = (field, val) => D.patchCouple({ ['logs.' + sel + '.' + who + '.' + field]: val });
  const ela = me.pronoun !== 'ele';

  const section = (title, hint, field, list, col, single) => (
    <div key={field} class="card in" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
        <span class="h" style={{ fontSize: 16, fontWeight: 700 }}>{title}</span>
        <span style={{ fontSize: 11, fontWeight: 500 }}>{hint}</span>
      </div>
      <div class="chips">
        {list.map((lab) => {
          const on = single ? L[field] === lab : (L[field] || []).includes(lab);
          return (
            <button key={lab} class={'chip' + (on ? ' on' : '')} aria-pressed={on ? 'true' : 'false'} style={{ paddingLeft: 7 }}
              onClick={() => {
                if (single) setField(field, on ? '' : lab);
                else { const c = (L[field] || []).filter((x) => x !== lab); if (!on) c.push(lab); setField(field, c); }
              }}>
              <span class="dot" style={{ marginLeft: 0, background: on ? col : col + '38' }}>{on && <Svg n="check" w={10} color="#fff" />}</span>
              {lab}
            </button>
          );
        })}
      </div>
    </div>
  );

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
      <div class="card-flat" style={{ padding: 6, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button class="icon-btn" style={{ background: 'transparent' }} onClick={() => setSel(addDays(sel, -1))} aria-label="Dia anterior"><Svg n="back" w={18} /></button>
        <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
          <span class="h" style={{ fontSize: 16, fontWeight: 700 }}>{sel === dkey() ? 'hoje' : WEEK[sd.getDay()]}</span>
          <span style={{ fontSize: 11, fontWeight: 500 }}>{sd.getDate()} de {MONTHS[sd.getMonth()]}</span>
        </span>
        <button class="icon-btn" style={{ background: 'transparent' }} onClick={() => setSel(addDays(sel, 1))} aria-label="Próximo dia" disabled={sel >= dkey()}><Svg n="next" w={18} /></button>
      </div>
      <Seg items={[['me', 'meu dia'], ['us', 'nosso dia']]} value={tab} onPick={setTab} />
      <span style={{ fontSize: 12, fontWeight: 500, textAlign: 'center', marginTop: -6 }}>{tab === 'us' ? 'o que vocês registrarem aqui aparece pros dois' : 'registrando como ' + ctx.myName + ' · ' + pNick + ' também vê'}</span>
      {tab === 'us'
        ? section('sexo e intimidade', 'registro do casal', 'sexo', REG.sexo, '#E0245E', false)
        : [
          section('humor', 'como você se sentiu', 'humor', ela ? REG.humorF : REG.humorM, '#F2A541', false),
          section('sintomas', 'o corpo hoje', 'sint', me.cycles ? REG.sint.concat(REG.sintC) : REG.sint, '#9B7BD8', false),
          section('libido', 'escolha uma', 'libido', REG.libido, '#EA8EAB', true),
          ...(me.cycles ? [section('menstruação', 'fluxo de hoje', 'fluxo', REG.fluxo, '#C21E4F', true), section('secreção vaginal', 'opcional', 'sec', REG.sec, '#6F8FD8', false)] : [])
        ]}
      {tab === 'me' && (
        <div class="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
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
      <button class="btn" onClick={back}>salvar e voltar pro calendário</button>
      <span style={{ fontSize: 12, fontWeight: 500, textAlign: 'center' }}>só vocês dois veem esses registros. Tudo salva na hora.</span>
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
              <span style={{ width: 28, height: 28, borderRadius: '50%', border: '2.5px solid var(--strong)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: r.done ? 'var(--strong)' : '#fff' }}><Svg n="check" w={13} color="#fff" /></span>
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
