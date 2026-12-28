// src/screens/Config.jsx
// perfil: você, seu amor, aparência, notificações, versão e sair
import { useState, useEffect } from 'preact/hooks';
import { Svg, Pix, Switch, Sheet, Avatar, shrinkImage, DateInput } from '../ui.jsx';
import { IC } from '../assets.js';
import { PALS } from '../theme.js';
import * as D from '../data.js';
import { fmtLong, dateBR, parseDateBR, birthdayError } from '../util.js';
import { runningVersion } from '../updater.js';
import { isNative } from '../native.js';
import { keyboardOn, setKeyboardOn } from '../Teclado.jsx';
import { Px } from '../regicons.jsx';

export const SLOTS = [
  { id: 'manha', name: 'bom dia', desc: 'pergunta nova e um bom dia', icon: IC.sunrise },
  { id: 'almoco', name: 'almoço', desc: 'um cuidado na hora de comer', icon: IC.lunch },
  { id: 'tarde', name: 'pausa da tarde', desc: 'um carinho no meio do dia', icon: IC.coffee },
  { id: 'janta', name: 'resumo do dia', desc: 'quantas vezes lembraram de você', icon: IC.dinner },
  { id: 'madrugada', name: 'segredinho', desc: 'chega sem som e sem vibrar', icon: IC.moon }
];

const bday = (p) => (p && p.birthday ? fmtLong(p.birthday).replace(/ de \d{4}$/, '') : '');

export function Perfil({ ctx }) {
  const { me, partner, pName, update, toast, nav } = ctx;
  const [nickEdit, setNickEdit] = useState(false);
  const [prof, setProf] = useState(false);
  const [ver, setVer] = useState('');
  const [kb, setKb] = useState(keyboardOn());
  useEffect(() => { runningVersion().then(setVer); }, []);
  const active = SLOTS.filter((s) => ((me.notif || {})[s.id] || {}).on).length;

  return (
    <>
      {update && (
        <div class="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span class="h" style={{ fontSize: 17 }}>tem versão nova do Ganka</span>
          <button class="btn sm flat" onClick={() => update.open()}>atualizar pra versão {update.version}</button>
        </div>
      )}
      <div class="card" style={{ padding: '20px 16px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, textAlign: 'center' }}>
        <span style={{ display: 'flex', alignItems: 'center' }}>
          <Avatar person={me} size={84} ring /><span style={{ margin: '0 -9px', zIndex: 1 }}><Pix src={IC.heart} w={34} /></span><Avatar person={partner} size={84} ring />
        </span>
        <span class="h" style={{ fontSize: 21, lineHeight: 1.15 }}>{ctx.myName} e {pName}</span>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 8, width: '100%' }}>
          <button class="btn sm flat" style={{ padding: '0 8px' }} onClick={() => setProf(true)}>editar perfil</button>
          <button class="btn-ghost sm" style={{ padding: '0 8px' }} onClick={() => setNickEdit(true)}>apelidinhos</button>
        </div>
      </div>
      <div class="card-flat" style={{ padding: '2px 14px' }}>
        {[[me, me.name, bday(me) || 'toque em editar perfil pra colocar', pName + ' te chama de', (partner && partner.nicks) || []],
          [partner, partner ? partner.name : '…', bday(partner) || 'ainda não colocou', 'você chama de', me.nicks || []]].map(([p, name, b, call, nicks], i) => (
          <div key={i} class="row"><Avatar person={p} size={40} /><span class="tx"><b>{name}</b><span>aniversário: {b}</span><span>{call}: {nicks.join(' · ') || 'ainda sem apelido'}</span></span></div>
        ))}
      </div>

      <div class="sec"><span class="h" style={{ fontSize: 19 }}>aparência</span></div>
      <div class="card-flat" style={{ padding: '16px 14px 2px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0,1fr))', gap: 8 }}>
          {PALS.map((x) => (
            <button key={x.id} onClick={() => D.updateMe({ palette: x.id })} aria-label={x.name} aria-pressed={me.palette === x.id ? 'true' : 'false'}
              style={{ border: 'none', background: 'transparent', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: 0, color: 'var(--deep)' }}>
              <span style={{ width: 48, height: 48, borderRadius: '50%', display: 'flex', overflow: 'hidden', boxShadow: me.palette === x.id ? '0 0 0 3px #fff,0 0 0 6px ' + x.strong : '0 0 0 2px #fff' }}>
                <span style={{ flex: 1, background: x.accent }} /><span style={{ flex: 1, background: x.alt }} />
              </span>
              <span style={{ fontSize: 11, fontWeight: 600 }}>{x.name}</span>
            </button>
          ))}
        </div>
        <span class="hint">cada um escolhe a sua, não muda no celular do outro</span>
        <div class="row line">
          <span class="tile" style={{ color: 'var(--strong)' }}><Px n="teclado" w={24} /></span>
          <span class="tx"><b>teclado do Ganka</b><span>nas cores do seu tema. Ele não corrige palavras nem desliza: se sentir falta, desliga aqui</span></span>
          <Switch on={kb} label="Teclado do Ganka" onClick={() => { setKeyboardOn(!kb); setKb(!kb); }} />
        </div>
      </div>

      <div class="sec"><span class="h" style={{ fontSize: 19 }}>ajustes</span></div>
      <div class="card-flat" style={{ padding: '2px 14px' }}>
        <button class="row" onClick={() => nav('avisos')}>
          <span class="tile"><Pix src={IC.bell} w={26} /></span>
          <span class="tx"><b>notificações</b><span>{active ? active + (active === 1 ? ' ligada' : ' ligadas') + ' por dia' : 'todas desligadas'}</span></span><Svg n="next" w={9} />
        </button>
        <div class="row">
          <span class="tile"><Px n="gota1" w={28} /></span>
          <span class="tx"><b>ciclo menstrual</b><span>mostra o registro de menstruação no calendário</span></span>
          <Switch on={!!me.cycles} label="Tenho ciclos menstruais" onClick={() => D.updateMe({ cycles: !me.cycles })} />
        </div>
        <div class="row">
          <span class="tile"><Pix src={IC.gift} w={26} /></span>
          <span class="tx"><b>versão {ver || '…'}</b><span>{update ? 'tem uma mais nova esperando' : 'o app procura versão nova sozinho'}</span></span>
          {isNative && !update && <button class="btn-ghost sm" style={{ padding: '0 12px' }} onClick={() => ctx.checkNow && ctx.checkNow()}>procurar</button>}
        </div>
      </div>
      <button class="link" onClick={() => D.logOut()}>sair da conta</button>

      {nickEdit && <NickSheet me={me} pName={pName} onClose={() => setNickEdit(false)} />}
      {prof && <ProfileSheet me={me} toast={toast} onClose={() => setProf(false)} />}
    </>
  );
}

export function Avisos({ ctx }) {
  const notif = ctx.me.notif || {};
  const setNotif = (id, patch) => D.updateMe({ ['notif.' + id]: { ...(notif[id] || {}), ...patch } });
  return (
    <div class="card-flat" style={{ padding: '14px 14px 4px', display: 'flex', flexDirection: 'column' }}>
      <span style={{ fontSize: 13, margin: '0 0 8px' }}>toque no horário pra mudar. Cada uma chega uma vez por dia.</span>
      {!isNative && <span class="hint" style={{ marginBottom: 6 }}>(no navegador as notificações não aparecem, só no celular)</span>}
      {SLOTS.map((s) => {
          const n = notif[s.id] || {};
          return (
            <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 66, padding: '8px 0', borderTop: '1px solid rgba(74,44,58,.08)' }}>
              <span class="tile" style={{ width: 40, height: 40, borderRadius: 14 }}><Pix src={s.icon} w={23} /></span>
              <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
                <span style={{ fontSize: 'min(15px, 4vw)', fontWeight: 600 }}>{s.name}</span>
                <span style={{ fontSize: 11.5, fontWeight: 600 }}>{s.desc}</span>
              </span>
              <input type="time" class="time" aria-label={'Horário de ' + s.name} value={n.time || '08:00'} onChange={(e) => e.target.value && setNotif(s.id, { time: e.target.value })} />
              <Switch on={!!n.on} label={s.name} onClick={() => setNotif(s.id, { on: !n.on })} />
            </div>
          );
        })}
    </div>
  );
}

function NickSheet({ me, pName, onClose }) {
  const [list, setList] = useState(me.nicks || []);
  const [inp, setInp] = useState('');
  const add = () => { const v = inp.trim(); if (v && !list.includes(v)) setList([...list, v]); setInp(''); };
  return (
    <Sheet title={'apelidinhos de ' + pName} onClose={onClose}>
      <span class="hint">é assim que {pName} aparece pra você. Eles vão se revezando.</span>
      <form style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }} onSubmit={(e) => { e.preventDefault(); add(); }}>
        <label class="field" style={{ flex: 1 }}>apelidinho<input class="input" value={inp} onInput={(e) => setInp(e.target.value)} placeholder="ex: Nene" /></label>
        <button class="btn sm">adicionar</button>
      </form>
      <div class="chips">{list.map((n) => <button key={n} class="chip" style={{ background: 'var(--card)' }} aria-label={'Remover ' + n} onClick={() => setList(list.filter((x) => x !== n))}>{n}<Svg n="x" w={10} /></button>)}</div>
      <button class="btn" onClick={async () => { const l = inp.trim() && !list.includes(inp.trim()) ? [...list, inp.trim()] : list; await D.updateMe({ nicks: l }); onClose(); }}>salvar</button>
    </Sheet>
  );
}

function ProfileSheet({ me, toast, onClose }) {
  const [f, setF] = useState({ name: me.name || '', birthday: dateBR(me.birthday), photo: me.photo || '', pronoun: me.pronoun || 'ela' });
  const pick = async (e) => { const file = e.target.files && e.target.files[0]; if (file) setF({ ...f, photo: await shrinkImage(file, 240, 0.8) }); };
  const save = async () => {
    if (!f.name.trim()) return toast('coloca seu nome');
    const bad = birthdayError(f.birthday);
    if (bad) return toast(bad);
    await D.updateMe({ name: f.name.trim(), birthday: parseDateBR(f.birthday) || '', photo: f.photo, pronoun: f.pronoun });
    onClose();
  };
  return (
    <Sheet title="seu perfil" onClose={onClose}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <label aria-label="Trocar foto" style={{ cursor: 'pointer' }}>
          <Avatar person={{ ...me, photo: f.photo }} size={76} />
          <input type="file" accept="image/*" onChange={pick} style={{ display: 'none' }} />
        </label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span class="hint">toque na foto pra trocar</span>
          {f.photo && <button class="link" style={{ minHeight: 30, alignSelf: 'flex-start' }} onClick={() => setF({ ...f, photo: '' })}>tirar foto</button>}
        </div>
      </div>
      <label class="field">nome<input class="input" value={f.name} onInput={(e) => setF({ ...f, name: e.target.value })} /></label>
      <label class="field">aniversário<DateInput value={f.birthday} onValue={(v) => setF({ ...f, birthday: v })} /></label>
      <div class="field">no app, falar de você como
        <div class="seg" style={{ '--n': 2 }}>
          {['ela', 'ele'].map((p) => <button key={p} class={f.pronoun === p ? 'on' : ''} onClick={() => setF({ ...f, pronoun: p })}>{p}</button>)}
        </div>
      </div>
      <button class="btn" onClick={save}>salvar</button>
    </Sheet>
  );
}
