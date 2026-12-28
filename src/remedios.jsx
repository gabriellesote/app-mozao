// src/remedios.jsx
// remédios: nome, dose, descrição e de quanto em quanto tempo
import { useState } from 'preact/hooks';
import { Svg, Pix, Sheet, DateField, Switch } from './ui.jsx';
import { IC } from './assets.js';
import * as D from './data.js';
import { parseKey, dkey, fmtShort, WEEK } from './util.js';
import { freqOf, medLabel, nextDose } from './remedio-datas.js';
export { medLabel, nextDose };

const UNITS = ['mg', 'g', 'ml', 'gotas', 'comp'];
const FREQ = [['hoje', 'só hoje'], ['diario', 'todo dia'], ['semanal', 'toda semana'], ['mensal', 'todo mês'], ['trimestral', 'a cada 3 meses']];
const when = (m) => (freqOf(m) === 'semanal' && m.start ? 'toda semana, ' + WEEK[parseKey(m.start).getDay()] : (FREQ.find(([id]) => id === freqOf(m)) || FREQ[1])[1]);

export function Remedios({ couple, myId, sel, day }) {
  const [edit, setEdit] = useState(null);
  const L = day[myId] || {}, took = L.meds || {};
  const all = Object.entries((couple.meds || {})[myId] || {}).map(([id, m]) => ({ id, m, next: nextDose(m, sel) }));
  const due = all.filter((x) => x.next === sel || took[x.id]), later = all.filter((x) => !due.includes(x) && x.next).sort((a, b) => a.next.localeCompare(b.next));
  const occ = (couple.occ || {})[myId] || ['dipirona', 'ibuprofeno', 'antialérgico'];
  const log = 'logs.' + sel + '.' + myId + '.';
  // guarda o nome junto: se o remédio sair da lista depois, o histórico continua certo
  const mark = (id, m, on) => D.patchCouple({ [log + 'meds.' + id]: on ? medLabel(m) : false });
  const row = ({ id, m, next }) => {
    const on = !!took[id];
    return (
      <div key={id} class="med">
        <button class="med-i" aria-label={'Editar ' + m.name} onClick={() => setEdit({ id, ...m })}>
          <span class="tile" style={{ width: 38, height: 38 }}><Pix src={IC.pill} w={23} /></span>
          <span class="tx"><b>{medLabel(m)}</b><span>{when(m)}{m.time ? ' às ' + m.time : ''}{next && next !== sel ? ' · próximo: ' + fmtShort(next) : ''}</span>{m.desc && <span class="muted">{m.desc}</span>}</span>
        </button>
        <button class={'chip' + (on ? ' on' : '')} aria-pressed={on ? 'true' : 'false'} onClick={() => mark(id, m, !on)}>{on ? 'tomei' : 'marcar'}</button>
      </div>
    );
  };
  return (
    <div class="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
        <span class="h" style={{ fontSize: 18 }}>remédios</span><span style={{ fontSize: 12.5 }}>{all.length ? 'toque no nome pra editar' : ''}</span>
      </div>
      {!all.length && <span style={{ fontSize: 13 }}>coloca aqui os remédios que você toma: nome, dose e de quanto em quanto tempo.</span>}
      {due.map(row)}
      {later.length > 0 && <span class="label">mais pra frente</span>}
      {later.map(row)}
      <button class="btn-dash" style={{ height: 46 }} onClick={() => setEdit({ name: '', dose: '', unit: 'mg', desc: '', freq: 'diario', start: sel })}><Svg n="plus" w={13} />novo remédio</button>
      <span style={{ fontSize: 12.5, marginTop: 2 }}>de vez em quando</span>
      <div class="chips">
        {occ.map((lab) => {
          const on = (L.occ || []).includes(lab);
          return <button key={lab} class={'chip' + (on ? ' on' : '')} aria-pressed={on ? 'true' : 'false'} onClick={() => D.patchCouple({ [log + 'occ']: on ? L.occ.filter((x) => x !== lab) : [...(L.occ || []), lab] })}>{lab}</button>;
        })}
      </div>
      {edit && <MedSheet m={edit} myId={myId} sel={sel} log={log} onClose={() => setEdit(null)} />}
    </div>
  );
}

function MedSheet({ m, myId, sel, log, onClose }) {
  const [f, setF] = useState({ name: m.name || '', dose: m.dose || '', unit: m.unit || 'mg', desc: m.desc || '', freq: freqOf(m), start: m.start || sel, time: m.time || '' });
  const set = (k, v) => setF((o) => ({ ...o, [k]: v }));
  const path = 'meds.' + myId + '.';
  const spaced = ['semanal', 'mensal', 'trimestral'].includes(f.freq), ok = f.name.trim() && (!spaced || f.start);
  const save = () => {
    if (!ok) return;
    const id = m.id || D.newKey(), start = f.freq === 'hoje' && m.freq !== 'hoje' ? sel : f.start || sel;
    // info: é o texto que as versões antigas do app mostram
    const x = { name: f.name.trim(), dose: f.dose.trim(), unit: f.unit, desc: f.desc.trim(), freq: f.freq, start, time: f.time, info: FREQ.find(([i]) => i === f.freq)[1] };
    // "só hoje" conta como tomado na hora, a não ser que ainda vá tocar o aviso
    const [h, mi] = (f.time || '0:0').split(':').map(Number), vem = f.time && (sel > dkey() || (sel === dkey() && h * 60 + mi > new Date().getHours() * 60 + new Date().getMinutes()));
    D.patchCouple({ [path + id]: x, ...(!m.id && f.freq === 'hoje' && !vem ? { [log + 'meds.' + id]: medLabel(x) } : {}) });
    onClose();
  };
  return (
    <Sheet title={m.id ? 'editar remédio' : 'novo remédio'} onClose={onClose}>
      <label class="field">nome<input class="input" value={f.name} maxLength={60} onInput={(e) => set('name', e.target.value)} placeholder="ex: vitamina D" /></label>
      <div class="dose">
        <label class="field">dose<input class="input" inputMode="decimal" autocomplete="off" maxLength={7} value={f.dose} onInput={(e) => { const v = e.target.value.replace(/[^\d.,]/g, ''); e.target.value = v; set('dose', v); }} placeholder="ex: 500" /></label>
        <div class="seg" role="group" aria-label="unidade da dose" style={{ '--n': UNITS.length }}>{UNITS.map((u) => <button key={u} type="button" class={f.unit === u ? 'on' : ''} aria-pressed={f.unit === u ? 'true' : 'false'} onClick={() => set('unit', u)}>{u}</button>)}</div>
      </div>
      <div class="field">de quanto em quanto tempo
        <div class="chips">{FREQ.map(([id, l]) => <button key={id} type="button" class={'chip' + (f.freq === id ? ' on' : '')} aria-pressed={f.freq === id ? 'true' : 'false'} onClick={() => set('freq', id)}>{l}</button>)}</div>
      </div>
      {spaced && <label class="field">primeira vez<DateField value={f.start} onPick={(v) => set('start', v)} /></label>}
      <div class="row" style={{ minHeight: 48, padding: 0 }}>
        <span class="tx"><b>me avisar na hora</b><span>toca só no seu celular</span></span>
        {f.time && <input type="time" class="time" style={{ width: 76 }} aria-label="Horário do remédio" value={f.time} onChange={(e) => e.target.value && set('time', e.target.value)} />}
        <Switch on={!!f.time} label="Avisar na hora do remédio" onClick={() => set('time', f.time ? '' : '08:00')} />
      </div>
      <label class="field">descrição (opcional)<textarea class="input" rows={2} value={f.desc} maxLength={200} onInput={(e) => set('desc', e.target.value)} placeholder="ex: depois do almoço, com água" /></label>
      <button class="btn" onClick={save} disabled={!ok}>salvar</button>
      {m.id && <button class="link" style={{ color: '#B3123F' }} onClick={() => { D.patchCouple({ [path + m.id]: D.delField() }); onClose(); }}>tirar da lista</button>}
    </Sheet>
  );
}
