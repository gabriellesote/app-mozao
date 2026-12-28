// src/screens/Config.jsx
// configurações: cores, perfil, apelidinhos, notificações e atualização
import { useState, useEffect } from 'preact/hooks';
import { Svg, Pix, Switch, Sheet, Avatar, shrinkImage, DateInput } from '../ui.jsx';
import { IC } from '../assets.js';
import { PALS } from '../theme.js';
import * as D from '../data.js';
import { fmtLong, dateBR, parseDateBR, birthdayError } from '../util.js';
import { runningVersion } from '../updater.js';
import { isNative } from '../native.js';

export const SLOTS = [
  { id: 'manha', name: 'bom dia', desc: 'pergunta nova e um bom dia', icon: IC.sunrise },
  { id: 'almoco', name: 'almoço', desc: 'um cuidado na hora de comer', icon: IC.lunch },
  { id: 'tarde', name: 'pausa da tarde', desc: 'um carinho no meio do dia', icon: IC.coffee },
  { id: 'janta', name: 'resumo do dia', desc: 'quantas vezes lembraram de você', icon: IC.dinner },
  { id: 'madrugada', name: 'segredinho', desc: 'chega sem som e sem vibrar', icon: IC.moon }
];

export function Config({ ctx }) {
  const { me, partner, pName, update, toast } = ctx;
  const [nickEdit, setNickEdit] = useState(false);
  const [prof, setProf] = useState(false);
  const [ver, setVer] = useState('');
  useEffect(() => { runningVersion().then(setVer); }, []);
  const notif = me.notif || {};
  const setNotif = (id, patch) => D.updateMe({ ['notif.' + id]: { ...(notif[id] || {}), ...patch } });

  return (
    <>
      <div class="card-flat" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <span class="h" style={{ fontSize: 17, fontWeight: 700 }}>paleta de cores</span>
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
      </div>

      <div class="card-flat" style={{ padding: '6px 18px', display: 'flex', flexDirection: 'column' }}>
        <button onClick={() => setProf(true)} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', border: 'none', background: 'transparent', textAlign: 'left', color: 'var(--deep)', borderBottom: '1px solid rgba(74,44,58,.08)' }}>
          <Avatar person={me} size={46} />
          <span style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: 1 }}>
            <span style={{ fontSize: 15, fontWeight: 700 }}>{me.name}</span>
            <span style={{ fontSize: 12, fontWeight: 600 }}>aniversário: {me.birthday ? fmtLong(me.birthday).replace(/ de \d{4}$/, '') : 'toque pra colocar'}</span>
            <span style={{ fontSize: 12, fontWeight: 600 }}>como {pName} te chama: {((partner && partner.nicks) || []).join(' · ') || 'ainda sem apelido'}</span>
          </span>
          <Svg n="next" w={10} />
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid rgba(74,44,58,.08)' }}>
          <Avatar person={partner} size={46} />
          <span style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <span style={{ fontSize: 15, fontWeight: 700 }}>{partner ? partner.name : '…'}</span>
            <span style={{ fontSize: 12, fontWeight: 600 }}>aniversário: {partner && partner.birthday ? fmtLong(partner.birthday).replace(/ de \d{4}$/, '') : 'ainda não colocou'}</span>
            <span style={{ fontSize: 12, fontWeight: 600 }}>como você chama {pName}: {(me.nicks || []).join(' · ') || 'ainda sem apelido'}</span>
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '12px 0' }}>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <span style={{ fontSize: 14, fontWeight: 700 }}>você tem ciclos menstruais?</span>
            <span style={{ fontSize: 11.5, fontWeight: 500 }}>mostra o registro de menstruação no seu calendário</span>
          </span>
          <Switch on={!!me.cycles} label="Tenho ciclos menstruais" onClick={() => D.updateMe({ cycles: !me.cycles })} />
        </div>
        <div style={{ padding: '0 0 12px' }}>
          <button class="btn-ghost sm" style={{ width: '100%', borderColor: 'var(--strong)', background: 'transparent' }} onClick={() => setNickEdit(true)}>editar apelidinhos de {pName}</button>
        </div>
      </div>

      <div class="card-flat" style={{ padding: '18px 18px 8px', display: 'flex', flexDirection: 'column' }}>
        <span class="h" style={{ fontSize: 17, fontWeight: 700 }}>notificações do dia</span>
        <span style={{ fontSize: 12, fontWeight: 600, margin: '4px 0 6px' }}>toque no horário pra mudar. Cada uma chega uma vez por dia.</span>
        {!isNative && <span class="hint" style={{ marginBottom: 6 }}>(no navegador as notificações não aparecem, só no celular)</span>}
        {SLOTS.map((s) => {
          const n = notif[s.id] || {};
          return (
            <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 66, borderTop: '1px solid rgba(74,44,58,.08)' }}>
              <span class="tile" style={{ width: 40, height: 40, borderRadius: 14 }}><Pix src={s.icon} w={23} /></span>
              <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
                <span style={{ fontSize: 15, fontWeight: 600 }}>{s.name}</span>
                <span style={{ fontSize: 11.5, fontWeight: 600 }}>{s.desc}</span>
              </span>
              <input type="time" aria-label={'Horário de ' + s.name} value={n.time || '08:00'} onChange={(e) => e.target.value && setNotif(s.id, { time: e.target.value })}
                style={{ height: 36, width: 84, padding: '0 6px', borderRadius: 12, border: '2px solid var(--alt)', background: 'var(--bg)', fontSize: 13, fontWeight: 600 }} />
              <Switch on={!!n.on} label={s.name} onClick={() => setNotif(s.id, { on: !n.on })} />
            </div>
          );
        })}
      </div>

      <div class="card-flat" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span class="h" style={{ fontSize: 17, fontWeight: 700 }}>versão do app</span>
        <span style={{ fontSize: 13, fontWeight: 600 }}>você está na versão {ver || '…'}</span>
        {update ? (
          <button class="btn sm flat" onClick={() => update.open()}>atualizar pra versão {update.version}</button>
        ) : (
          <span class="hint">o Ganka procura versão nova sozinho toda vez que abre. Quando tiver, ele pergunta se pode atualizar.</span>
        )}
        {isNative && !update && <button class="btn-ghost sm" onClick={() => ctx.checkNow && ctx.checkNow()}>procurar agora</button>}
      </div>

      <button class="link" onClick={() => D.logOut()}>sair da conta</button>

      {nickEdit && <NickSheet me={me} pName={pName} onClose={() => setNickEdit(false)} />}
      {prof && <ProfileSheet me={me} toast={toast} onClose={() => setProf(false)} />}
    </>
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
