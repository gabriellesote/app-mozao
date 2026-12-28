// src/screens/Story.jsx
// conquistas, coisas pra fazer juntos, cartas "abra quando" e vale-presentes
import { useState } from 'preact/hooks';
import { Svg, Pix, Sheet, Seg, Empty, Switch, DateField, Exp } from '../ui.jsx';
import { IC, ACH_ICONS } from '../assets.js';
import * as D from '../data.js';
import { dkey, fmtShort, fmtLong, fmtWhen } from '../util.js';
import { VALE_IDEAS, LETTER_IDEAS } from '../seed.js';

// ---------------- conquistas ----------------
export function Conquistas({ ctx }) {
  const { couple, me, partner, pName, myName, toast } = ctx;
  const all = Object.entries(couple.ach || {}).map(([id, a]) => ({ id, ...a }));
  const done = all.filter((a) => !a.locked).sort((a, b) => (a.date || '').localeCompare(b.date || '') || a.order - b.order);
  const future = all.filter((a) => a.locked).sort((a, b) => (a.order || 0) - (b.order || 0));
  const list = [...done, ...future];
  const [open, setOpen] = useState(done.length ? done[done.length - 1].id : null);
  const [edit, setEdit] = useState(null); // {id?, title, date, desc, gold, locked, icon}
  const pct = all.length ? Math.round((done.length / all.length) * 100) : 0;
  const names = ((me.nicks || [])[0] || pName) + ' & ' + (((partner && partner.nicks) || [])[0] || myName);

  const save = async () => {
    const e = edit;
    if (!e.title.trim()) return;
    if (!e.locked && !e.date) return toast('confere a data em que aconteceu: dia, mês e ano');
    if (!e.locked && e.date > dkey()) return toast('essa data ainda não chegou. Marca como “ainda vai vir”');
    const id = e.id || D.newKey();
    const base = all.find((a) => a.id === id) || {};
    await D.patchCouple({ ['ach.' + id]: { icon: e.icon || 'star', order: base.order != null ? base.order : all.length + 1, title: e.title.trim(), desc: e.desc.trim(), gold: !!e.gold, locked: !!e.locked, date: e.locked ? '' : e.date, by: ctx.myId, ...(e.approx && !e.locked ? { approx: e.approx } : {}) } }, !e.locked && (!e.id || base.locked) ? ['conquista', id] : null);
    setEdit(null); setOpen(id);
  };
  const remove = async () => { await D.patchCouple({ ['ach.' + edit.id]: D.delField() }); setEdit(null); };

  return (
    <>
      <div style={{ background: 'var(--deep)', borderRadius: 10, padding: 16, color: '#fff', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
          <span class="h" style={{ fontSize: 17, fontWeight: 700 }}>{names}</span>
          <span style={{ fontSize: 13, fontWeight: 600 }}>{done.length} de {all.length} ({pct}%)</span>
        </div>
        <span style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,.85)' }}>conquistas desbloqueadas em “nós dois”</span>
        <div style={{ height: 10, borderRadius: 99, background: 'rgba(255,255,255,.15)', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: pct + '%', borderRadius: 99, background: 'linear-gradient(90deg, var(--accent), #F7D46B)', transition: 'width .6s' }} />
        </div>
      </div>
      <span style={{ fontSize: 12, fontWeight: 600, textAlign: 'center', marginTop: -4 }}>toque numa conquista pra ver a história</span>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {list.map((a, i) => {
          const L = !!a.locked, g = !!a.gold, isOpen = open === a.id, right = i % 2 === 0;
          const showFuture = L && (i === 0 || !list[i - 1].locked);
          const pill = L
            ? { border: '2px dashed ' + (g ? '#E9B949' : 'rgba(255,255,255,.3)'), background: '#57515E' }
            : g ? { border: '2px solid #E9B949', background: 'linear-gradient(135deg,#3B2708,#5E4211)', boxShadow: '0 0 0 2px rgba(233,185,73,.3),0 8px 18px rgba(233,185,73,.3)' }
              : { border: '2px solid transparent', background: 'var(--deep)', boxShadow: (isOpen ? '0 0 0 3px var(--accent),' : '') + '0 6px 14px rgba(0,0,0,.14)' };
          const tile = L ? { background: '#403B47', border: g ? '2px dashed #E9B949' : 'none' }
            : g ? { background: 'radial-gradient(circle at 35% 30%,#FFE9A8,#E3AE34 60%,#A9741A)', border: '2px solid #FFF1C2' }
              : { background: 'linear-gradient(135deg,var(--accent),var(--strong))' };
          const node = L ? { background: '#8E8796', border: '3px solid ' + (g ? '#E9B949' : '#fff') }
            : g ? { background: 'radial-gradient(circle at 35% 30%,#FFE9A8,#E3AE34 60%,#A9741A)', border: '3px solid #FFF1C2' }
              : { background: 'var(--strong)', border: '3px solid #fff', boxShadow: '0 0 0 3px var(--alt)' };
          const titleColor = L ? (g ? '#F2D48A' : 'rgba(255,255,255,.92)') : g ? '#FFD873' : '#fff';
          const card = L ? { background: '#57515E', border: '2px dashed ' + (g ? '#E9B949' : 'rgba(255,255,255,.28)') }
            : g ? { background: 'linear-gradient(135deg,#3B2708,#5E4211 55%,#3B2708)', border: '2px solid #E9B949' } : { background: 'var(--deep)' };
          return (
            <div key={a.id} class="in" style={{ position: 'relative', display: 'flex', flexDirection: 'column', padding: '9px 0', animationDelay: i * 50 + 'ms' }}>
              <span style={{ position: 'absolute', left: '50%', marginLeft: -1.25, width: 0, top: i === 0 ? 30 : 0, bottom: i === list.length - 1 ? 'auto' : 0, height: i === list.length - 1 ? 30 : undefined,
                borderLeft: L ? '2.5px dashed #B9B2C0' : '2.5px solid var(--accent)' }} />
              {showFuture && <span style={{ position: 'relative', alignSelf: 'center', margin: '4px 0 16px', fontSize: 11, fontWeight: 600, letterSpacing: '.6px', textTransform: 'uppercase', background: 'var(--bg)', border: '2px solid var(--alt)', padding: '5px 14px', borderRadius: 99 }}>o que ainda vem</span>}
              <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-start', flexDirection: right ? 'row-reverse' : 'row' }}>
                <button onClick={() => setOpen(isOpen ? null : a.id)} aria-expanded={isOpen ? 'true' : 'false'}
                  style={{ width: 'calc(50% - 22px)', borderRadius: 10, padding: '7px 10px 7px 7px', display: 'flex', alignItems: 'center', gap: 8, textAlign: 'left', minHeight: 52, transform: isOpen ? 'scale(1.04)' : 'none', transition: 'transform .3s', ...pill }}>
                  <span style={{ width: 38, height: 38, flex: 'none', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', ...tile }}>
                    <Pix src={L ? IC.lock : ACH_ICONS[a.icon] || IC.sparkles} w={24} />
                  </span>
                  <span class="h" style={{ fontSize: 'min(13.5px, 3.6vw)', fontWeight: 600, lineHeight: 1.15, color: titleColor }}>{a.title}</span>
                </button>
                <div style={{ width: 44, display: 'flex', justifyContent: 'center', paddingTop: 11 }}>
                  <span class={g && !L ? 'glow' : ''} style={{ width: 30, height: 30, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', ...node }}>
                    <Svg n={L ? 'lock' : g ? 'star' : 'check'} w={g && !L ? 16 : 12} color="#fff" />
                  </span>
                </div>
                <span style={{ width: 'calc(50% - 22px)', paddingTop: 18, fontSize: 11, fontWeight: 600, letterSpacing: '.4px', textTransform: 'uppercase', textAlign: right ? 'right' : 'left', color: L ? '#7A7280' : 'var(--deep)' }}>
                  {L ? 'em breve' : a.approx ? a.approx.replace('de ', '') : fmtShort(a.date)}
                </span>
              </div>
              <Exp open={isOpen}>
                <div style={{ marginTop: 12, borderRadius: 10, padding: 16, display: 'flex', flexDirection: 'column', gap: 6, ...card }}>
                  {g && <span style={{ alignSelf: 'flex-start', fontSize: 10, fontWeight: 600, letterSpacing: '.6px', textTransform: 'uppercase', padding: '3px 9px', borderRadius: 99, ...(L ? { border: '1.5px dashed #E9B949', color: '#F2D48A' } : { background: 'linear-gradient(90deg,#F7D46B,#E0A92E)', color: '#4A3200' }) }}>{L ? 'lendária · bloqueada' : 'conquista lendária'}</span>}
                  <span class="h" style={{ fontSize: 18, fontWeight: 600, lineHeight: 1.2, color: titleColor }}>{a.title}</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,.85)' }}>{L ? 'ainda não desbloqueada' : 'desbloqueada em ' + (a.approx || fmtLong(a.date))}</span>
                  {a.desc && <span style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.45, color: 'rgba(255,255,255,.92)' }}>{a.desc}</span>}
                  <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                    {L && <button class="btn sm flat" style={{ background: g ? '#E9B949' : 'var(--accent)', color: '#2A1A20' }} onClick={() => setEdit({ ...a, locked: false, date: dkey() })}>desbloquear</button>}
                    <button class="btn-ghost sm" style={{ background: 'transparent', color: '#fff', borderColor: 'rgba(255,255,255,.4)' }} onClick={() => setEdit({ ...a, date: a.date || '' })}>editar</button>
                  </div>
                </div>
              </Exp>
            </div>
          );
        })}
      </div>
      <button class="btn-dash" onClick={() => setEdit({ title: '', date: dkey(), desc: '', gold: false, locked: false, icon: 'star' })}><Svg n="plus" w={16} /> nova conquista</button>

      {edit && (
        <Sheet title={edit.id ? 'editar conquista' : 'nova conquista'} onClose={() => setEdit(null)}>
          <label class="field">nome<input class="input" value={edit.title} onInput={(e) => setEdit({ ...edit, title: e.target.value })} placeholder="ex: primeira viagem" /></label>
          <div class="field">já aconteceu?
            <Seg items={[['sim', 'já aconteceu'], ['nao', 'ainda vai vir']]} value={edit.locked ? 'nao' : 'sim'} onPick={(v) => setEdit({ ...edit, locked: v === 'nao' })} />
          </div>
          {!edit.locked && <label class="field">quando<DateField value={edit.date} onPick={(date) => setEdit((o) => ({ ...o, date, approx: '' }))} /></label>}
          <label class="field">a história<textarea class="input" rows={3} value={edit.desc} onInput={(e) => setEdit({ ...edit, desc: e.target.value })} placeholder="conta como foi…" /></label>
          <div class="field">ícone
            <div class="chips">
              {Object.keys(ACH_ICONS).map((k) => (
                <button key={k} class={'chip' + (edit.icon === k ? ' on' : '')} aria-label={k} aria-pressed={edit.icon === k} onClick={() => setEdit({ ...edit, icon: k })} style={{ padding: '0 10px' }}><Pix src={ACH_ICONS[k]} w={22} /></button>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 14, fontWeight: 600 }}>conquista lendária (dourada)</span>
            <Switch on={edit.gold} label="Conquista lendária" onClick={() => setEdit({ ...edit, gold: !edit.gold })} />
          </div>
          <button class="btn" onClick={save} disabled={!edit.title.trim()}>salvar</button>
          {edit.id && <button class="link" style={{ color: '#B3123F' }} onClick={remove}>apagar esta conquista</button>}
        </Sheet>
      )}
    </>
  );
}

// ---------------- coisas pra fazer juntos ----------------
export function Juntos({ ctx }) {
  const { couple } = ctx;
  const items = Object.entries(couple.bucket || {}).map(([id, b]) => ({ id, ...b })).sort((a, b) => (a.order || 0) - (b.order || 0));
  const done = items.filter((b) => b.done).length;
  const [just, setJust] = useState(null);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(false);
  const [t, setT] = useState('');
  const toggle = (b) => {
    setJust(b.done ? null : b.id);
    D.patchCouple({ ['bucket.' + b.id + '.done']: !b.done, ['bucket.' + b.id + '.doneAt']: b.done ? '' : dkey() }, b.done ? null : ['feito', b.id]);
  };
  const add = async () => {
    if (!t.trim()) return;
    const id = D.newKey();
    await D.patchCouple({ ['bucket.' + id]: { title: t.trim(), done: false, order: Date.now(), by: ctx.myId } }, ['juntos', id]);
    setT(''); setAdding(false);
  };
  return (
    <>
      <div class="card-flat" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <span class="h" style={{ fontSize: 17, fontWeight: 700 }}>mini conquistas</span>
          <span style={{ fontSize: 13, fontWeight: 600 }}>{done} de {items.length}</span>
        </div>
        <div style={{ height: 10, borderRadius: 99, background: 'var(--soft)', overflow: 'hidden' }}>
          <div style={{ height: '100%', borderRadius: 99, background: 'var(--strong)', transition: 'width .6s', width: (items.length ? Math.round((done / items.length) * 100) : 0) + '%' }} />
        </div>
        <span style={{ fontSize: 12, fontWeight: 600 }}>toque numa coisinha quando vocês fizerem</span>
      </div>
      {!items.length && <Empty icon={IC.sparkle} text="a lista está vazia. Adiciona a primeira coisa que vocês querem fazer juntos." />}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 12 }}>
        {items.map((b, i) => (
          <div key={b.id} style={{ position: 'relative' }}>
            <button onClick={() => toggle(b)} aria-pressed={b.done ? 'true' : 'false'} class="in"
              style={{ width: '100%', borderRadius: 10, padding: '12px 10px 10px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 7, textAlign: 'center', minHeight: 126, color: 'var(--deep)', animationDelay: i * 40 + 'ms',
                ...(b.done ? { background: 'var(--card)', border: '2px solid var(--alt)', boxShadow: 'inset 0 0 0 3px rgba(255,255,255,.8),4px 4px 0 var(--alt)' } : { background: 'rgba(255,255,255,.35)', border: '1px dashed rgba(var(--deep-rgb),.3)' }) }}>
              <span class={just === b.id ? 'pop' : ''} style={{ width: 50, height: 50, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                ...(b.done ? { background: 'radial-gradient(circle at 35% 30%,var(--accent),var(--strong))', boxShadow: '0 0 0 4px var(--soft)' } : { background: 'rgba(var(--deep-rgb),.1)' }) }}>
                <Pix src={b.done ? IC.medal : IC.lock} w={30} />
              </span>
              <span style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.25 }}>{b.title}</span>
              <span style={{ fontSize: 11, fontWeight: 600, color: b.done ? 'var(--strong)' : 'var(--muted)' }}>{b.done ? (just === b.id ? 'desbloqueada agora!' : 'desbloqueada' + (b.doneAt ? ' em ' + fmtShort(b.doneAt) : '')) : 'ainda não'}</span>
            </button>
            {editing && <button class="icon-btn" aria-label={'Remover ' + b.title} style={{ position: 'absolute', top: -8, right: -8, background: '#fff', border: '2px solid var(--alt)' }}
              onClick={() => D.patchCouple({ ['bucket.' + b.id]: D.delField() })}><Svg n="x" w={12} /></button>}
          </div>
        ))}
      </div>
      <button class="btn-dash" onClick={() => setAdding(true)}><Svg n="plus" w={16} /> nova coisa pra fazer juntos</button>
      {items.length > 0 && <button class="link" onClick={() => setEditing(!editing)}>{editing ? 'pronto' : 'tirar coisas da lista'}</button>}
      {adding && (
        <Sheet title="nova coisa pra fazer juntos" onClose={() => setAdding(false)}>
          <form onSubmit={(e) => { e.preventDefault(); add(); }} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <label class="field">o quê?<input class="input" value={t} onInput={(e) => setT(e.target.value)} placeholder="ex: andar de patins" /></label>
            <button class="btn" disabled={!t.trim()}>adicionar</button>
          </form>
        </Sheet>
      )}
    </>
  );
}

// ---------------- cartas "abra quando" ----------------
export function Cartas({ ctx }) {
  const { couple, myId, pId, pNick, toast } = ctx;
  const [tab, setTab] = useState('pra');
  const [open, setOpen] = useState(null);
  const [w, setW] = useState(null);
  const today = dkey();
  const all = Object.entries(couple.letters || {}).map(([id, l]) => ({ id, ...l })).sort((a, b) => (b.at || 0) - (a.at || 0));
  const list = all.filter((l) => (tab === 'pra' ? l.to === myId : l.from === myId));
  const save = async () => {
    if (!w.title.trim() || !w.text.trim()) return;
    if (w.unlockAt === null) return toast('confere a data: dia, mês e ano, ou deixa vazio');
    const id = w.id || D.newKey();
    await D.patchCouple({ ['letters.' + id]: { title: w.title.trim(), text: w.text.trim(), unlockAt: w.unlockAt || '', from: myId, to: pId, at: w.at || Date.now() } }, w.id ? null : ['letters', id]);
    setW(null); setTab('eu');
  };
  return (
    <>
      <Seg items={[['pra', 'pra mim'], ['eu', 'que eu escrevi']]} value={tab} onPick={(v) => { setTab(v); setOpen(null); }} />
      {!list.length && <Empty icon={IC.envelope} text={tab === 'pra' ? pNick + ' ainda não escreveu nenhuma carta pra você. Quando escrever, ela aparece aqui.' : 'escreve uma carta pra ' + pNick + ' abrir na hora certa.'} />}
      {list.map((l, i) => {
        const locked = l.unlockAt && l.unlockAt > today && tab === 'pra';
        const isOpen = open === l.id;
        return (
          <div key={l.id} class="in" style={{ display: 'flex', flexDirection: 'column', animationDelay: i * 60 + 'ms' }}>
            <button onClick={() => setOpen(isOpen ? null : l.id)} aria-expanded={isOpen ? 'true' : 'false'}
              style={{ display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left', borderRadius: 10, padding: '12px 14px', minHeight: 68, color: 'var(--deep)', background: 'var(--card)',
                border: locked ? '1px dashed rgba(var(--deep-rgb),.3)' : '1px solid #fff', boxShadow: isOpen ? '0 0 0 3px var(--accent)' : 'none' }}>
              <span class="tile" style={{ width: 46, height: 46, borderRadius: 10, background: locked ? 'rgba(var(--deep-rgb),.1)' : 'var(--soft)' }}><Pix src={locked ? IC.lock : isOpen ? IC.envHeart : IC.envelope} w={28} /></span>
              <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <span class="h" style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.2 }}>{l.title}</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: locked ? 'var(--muted)' : 'var(--strong)' }}>
                  {locked ? 'abre em ' + fmtLong(l.unlockAt) : tab === 'eu' ? (l.unlockAt && l.unlockAt > today ? 'lacrada até ' + fmtShort(l.unlockAt) : 'já pode ser lida') : isOpen ? 'aberta' : 'toque pra abrir'}
                </span>
              </span>
            </button>
            <Exp open={isOpen}>
              {locked ? (
                <p style={{ margin: '10px 8px 4px', fontSize: 13, fontWeight: 600, lineHeight: 1.45 }}>Essa carta ainda está lacrada. Ela abre sozinha em {fmtLong(l.unlockAt)}.</p>
              ) : (
                <div style={{ margin: '10px 6px 4px', padding: '20px 20px 18px', borderRadius: '6px 22px 22px 22px', background: '#FFFDF8', backgroundImage: 'repeating-linear-gradient(transparent 0 31px, var(--alt) 31px 32px)', boxShadow: '0 6px 16px rgba(0,0,0,.08)', transform: 'rotate(-.6deg)' }}>
                  <p class="hand" style={{ margin: 0, fontSize: 24, lineHeight: '32px', whiteSpace: 'pre-wrap', userSelect: 'text' }}>{l.text}</p>
                  <p class="hand" style={{ margin: '10px 0 0', fontSize: 24, lineHeight: '32px', textAlign: 'right', color: 'var(--strong)' }}>com todo o meu amor</p>
                </div>
              )}
              {tab === 'eu' && (
                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', margin: '8px 6px 0' }}>
                  <button class="link" onClick={() => setW({ ...l })}>editar</button>
                  <button class="link" style={{ color: '#B3123F' }} onClick={() => D.patchCouple({ ['letters.' + l.id]: D.delField() })}>apagar</button>
                </div>
              )}
            </Exp>
          </div>
        );
      })}
      <button class="btn-dash" onClick={() => setW({ title: '', text: '', unlockAt: '' })}><Svg n="plus" w={16} /> escrever nova carta</button>
      {w && (
        <Sheet title={'carta pra ' + pNick} onClose={() => setW(null)}>
          <label class="field">título<input class="input" value={w.title} onInput={(e) => setW({ ...w, title: e.target.value })} placeholder="abra quando…" /></label>
          <div class="chips line">{LETTER_IDEAS.map((t) => <button key={t} class="chip" onClick={() => setW({ ...w, title: t })}>{t}</button>)}</div>
          <label class="field">a carta<textarea class="input" rows={5} value={w.text} onInput={(e) => setW({ ...w, text: e.target.value })} placeholder="escreve com carinho…" /></label>
          <label class="field">só abre a partir de (opcional)
            <DateField value={w.unlockAt} onPick={(unlockAt) => setW((o) => ({ ...o, unlockAt }))} />
            <span class="hint">deixa vazio pra {pNick} poder abrir quando precisar</span>
          </label>
          <button class="btn" onClick={save} disabled={!w.title.trim() || !w.text.trim()}>guardar carta</button>
        </Sheet>
      )}
    </>
  );
}

// ---------------- vale-presentes ----------------
export function Vales({ ctx }) {
  const { couple, myId, pId, pNick } = ctx;
  const [tab, setTab] = useState('pra');
  const [w, setW] = useState(null);
  const all = Object.entries(couple.vales || {}).map(([id, v]) => ({ id, ...v })).sort((a, b) => (!!a.redeemedAt - !!b.redeemedAt) || (b.at || 0) - (a.at || 0));
  const list = all.filter((v) => (tab === 'pra' ? v.to === myId : v.from === myId));
  const save = async () => {
    if (!w.title.trim()) return;
    const id = D.newKey();
    await D.patchCouple({ ['vales.' + id]: { title: w.title.trim(), desc: w.desc.trim(), from: myId, to: pId, at: Date.now(), redeemedAt: 0 } }, ['vales', id]);
    setW(null); setTab('eu');
  };
  return (
    <>
      <Seg items={[['pra', 'pra mim'], ['eu', 'que eu dei']]} value={tab} onPick={setTab} />
      {!list.length && <Empty icon={IC.ticket} text={tab === 'pra' ? 'nenhum vale de ' + pNick + ' ainda. Quando ganhar um, ele aparece aqui pra resgatar.' : 'cria um vale pra dar de presente pra ' + pNick + '.'} />}
      {list.map((v, i) => {
        const used = !!v.redeemedAt;
        return (
          <div key={v.id} class="in" style={{ position: 'relative', display: 'flex', borderRadius: 10, overflow: 'hidden', boxShadow: 'inset 0 0 0 3px rgba(255,255,255,.8), 4px 4px 0 var(--alt)', animationDelay: i * 60 + 'ms', ...(used ? { filter: 'saturate(.45)' } : {}) }}>
            <div style={{ width: 78, flex: 'none', background: 'var(--strong)', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, padding: '12px 0' }}>
              <span class="h" style={{ fontSize: 13, fontWeight: 700, letterSpacing: 1.5 }}>VALE</span>
              <Pix src={IC.gift} w={28} />
            </div>
            <div style={{ flex: 1, background: 'rgba(255,255,255,.88)', borderLeft: '1.5px dashed var(--alt)', padding: '14px 14px 14px 16px', display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
              <span class="h" style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.2 }}>{v.title}</span>
              {v.desc && <span style={{ fontSize: 12.5, fontWeight: 600, lineHeight: 1.35 }}>{v.desc}</span>}
              {v.at > 0 && <span style={{ fontSize: 12, color: 'var(--muted)' }}>criado em {fmtWhen(v.at)}</span>}
              {tab === 'pra' && !used && <button class="btn sm flat" style={{ alignSelf: 'flex-start', marginTop: 4, height: 36, borderRadius: 99 }} onClick={() => D.patchCouple({ ['vales.' + v.id + '.redeemedAt']: Date.now() }, ['resgate', v.id])}>resgatar</button>}
              {used && <span class="pop" style={{ alignSelf: 'flex-start', marginTop: 4, fontSize: 12.5, lineHeight: 1.25, fontWeight: 600, background: 'var(--soft)', padding: '6px 10px', borderRadius: 8 }}>{tab === 'eu' ? pNick + ' usou' : 'usado'} em {fmtWhen(v.redeemedAt)}</span>}
              {tab === 'eu' && !used && <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--strong)' }}>esperando {pNick} resgatar</span>}
              {tab === 'eu' && <button class="link" style={{ alignSelf: 'flex-start', minHeight: 32, fontSize: 12 }} onClick={() => D.patchCouple({ ['vales.' + v.id]: D.delField() })}>apagar</button>}
            </div>
            <span style={{ position: 'absolute', left: 68, top: -10, width: 20, height: 20, borderRadius: '50%', background: 'var(--bg)' }} />
            <span style={{ position: 'absolute', left: 68, bottom: -10, width: 20, height: 20, borderRadius: '50%', background: 'var(--bg)' }} />
          </div>
        );
      })}
      <button class="btn-dash" onClick={() => setW({ title: '', desc: '' })}><Svg n="plus" w={16} /> criar novo vale</button>
      {w && (
        <Sheet title={'vale pra ' + pNick} onClose={() => setW(null)}>
          <label class="field">vale…<input class="input" value={w.title} onInput={(e) => setW({ ...w, title: e.target.value })} placeholder="ex: vale massagem" /></label>
          <label class="field">detalhe (opcional)<input class="input" value={w.desc} onInput={(e) => setW({ ...w, desc: e.target.value })} placeholder="ex: 20 minutinhos, quando quiser" /></label>
          <span style={{ fontSize: 12, fontWeight: 600 }}>ideias</span>
          <div class="chips">{VALE_IDEAS.map((v) => <button key={v.title} class="chip" onClick={() => setW({ title: v.title, desc: v.desc })}>{v.title}</button>)}</div>
          <button class="btn" onClick={save} disabled={!w.title.trim()}>dar o vale</button>
        </Sheet>
      )}
    </>
  );
}
