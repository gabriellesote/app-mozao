// src/screens/Config.jsx
// perfil: você, seu amor, aparência, notificações, versão e sair
import { useState, useEffect } from 'preact/hooks';
import { Svg, Pix, Switch, Sheet, Avatar, DateInput, Nuvem, Marcado } from '../ui.jsx';
import { Bicho, bichoDe, EscolheBicho } from '../bichos.jsx';
import { IC } from '../assets.js';
import { PALS } from '../theme.js';
import * as D from '../data.js';
import { fmtLong, dateBR, parseDateBR, birthdayError, nickOf } from '../util.js';
import { runningVersion } from '../updater.js';
import { isNative, notifStatus, askNotifPermission, openExactSetting, testNotif, pushActive } from '../native.js';
import { keyboardOn, setKeyboardOn } from '../Teclado.jsx';
import { Px } from '../regicons.jsx';
import { MIMOS } from '../ciclo.js';

export const SLOTS = [
  { id: 'manha', name: 'bom dia', desc: 'pergunta nova e um bom dia', icon: IC.sunrise },
  { id: 'almoco', name: 'almoço', desc: 'um cuidado na hora de comer', icon: IC.lunch },
  { id: 'tarde', name: 'pausa da tarde', desc: 'um carinho no meio do dia', icon: IC.coffee },
  { id: 'janta', name: 'resumo do dia', desc: 'quantas vezes lembraram de você', icon: IC.dinner },
  { id: 'madrugada', name: 'segredinho', desc: 'chega sem som e sem vibrar', icon: IC.moon }
];

// avisos do que o outro faz: cada pessoa desliga os que não quiser (me.avisos)
const GRUPOS = [
  ['recados', 'recadinhos e cutucões', 'quando alguém lembra de você', IC.heart],
  ['mimos', 'cartas e vales', 'chegou, foi resgatado ou já pode abrir', IC.envelope],
  ['pergunta', 'pergunta do dia', 'quando chega a resposta', IC.chat],
  ['album', 'álbum', 'foto nova', IC.camera],
  ['conquistas', 'conquistas', 'quando uma é desbloqueada', IC.trophy],
  ['datas', 'datas importantes', 'data nova, na véspera e no dia', IC.star],
  ['planos', 'planos', 'fazer juntos e roleta', IC.sparkle],
  ['dia', 'registro do dia', 'só avisa que registrou, sem contar o quê', IC.sunrise]
];

const bday = (p) => (p && p.birthday ? fmtLong(p.birthday).replace(/ de \d{4}$/, '') : '');

export function Perfil({ ctx }) {
  const { me, partner, pName, update, toast, nav } = ctx;
  const [nickEdit, setNickEdit] = useState(false);
  const [prof, setProf] = useState(false);
  const [ver, setVer] = useState('');
  const [cuida, setCuida] = useState(false);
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
      <div class="card" style={{ padding: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, textAlign: 'center' }}>
        <span style={{ display: 'flex', alignItems: 'center' }}>
          <Avatar person={me} size={64} ring /><span style={{ margin: '0 -8px', zIndex: 1 }}><Pix src={IC.heart} w={30} /></span><Avatar person={partner} size={64} ring />
        </span>
        <span class="h" style={{ fontSize: 21, lineHeight: 1.15 }}>{ctx.myName} e {pName}</span>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 8, width: '100%' }}>
          <button class="btn sm flat" style={{ padding: '0 8px' }} onClick={() => setProf(true)}>editar perfil</button>
          <button class="btn-ghost sm" style={{ padding: '0 8px' }} onClick={() => setNickEdit(true)}>apelidinho</button>
        </div>
      </div>
      <div class="card-flat" style={{ padding: '2px 14px' }}>
        {[[me, me.name, bday(me) || 'toque em editar perfil pra colocar', pName + ' te chama de', nickOf(partner)],
          [partner, partner ? partner.name : '…', bday(partner) || 'ainda não colocou', 'você chama de', nickOf(me)]].map(([p, name, b, call, nick], i) => (
          <div key={i} class="row"><Avatar person={p} size={40} /><span class="tx"><b>{name}</b><span>aniversário: {b}</span><span>{call}: {nick || 'ainda sem apelido'}</span></span></div>
        ))}
      </div>

      <div class="card-flat" style={{ padding: '2px 14px' }}>
        <button class="row" onClick={() => nav('aparencia')}>
          <span class="tile" style={{ color: 'var(--strong)' }}><Px n="semprot" w={26} /></span>
          <span class="tx"><b>aparência</b><span>cor {(PALS.find((x) => x.id === me.palette) || PALS[0]).name}, mascote e teclado</span></span><Svg n="next" w={9} />
        </button>
        <button class="row" onClick={() => nav('avisos')}>
          <span class="tile"><Pix src={IC.bell} w={26} /></span>
          <span class="tx"><b>notificações</b><span>{active ? active + (active === 1 ? ' ligada' : ' ligadas') + ' por dia' : 'todas desligadas'}</span></span><Svg n="next" w={9} />
        </button>
        <div class="row">
          <span class="tile"><Px n="gota1" w={28} /></span>
          <span class="tx"><b>ciclo menstrual</b><span>menstruação no calendário</span></span>
          <Switch on={!!me.cycles} label="Tenho ciclos menstruais" onClick={() => D.updateMe({ cycles: !me.cycles })} />
        </div>
        {me.cycles && <button class="row" onClick={() => setCuida(true)}>
          <span class="tile"><Pix src={IC.heart} w={26} /></span>
          <span class="tx"><b>dias sensíveis</b><span>{me.cicloAviso === false ? 'só você vê a previsão' : ctx.pNick + ' recebe um toque com jeitinho'}</span></span><Svg n="next" w={9} />
        </button>}
        <div class="row">
          <span class="tile"><Pix src={IC.gift} w={26} /></span>
          <span class="tx"><b>versão {ver || '…'}</b><span>{update ? 'tem uma mais nova esperando' : 'o app procura versão nova sozinho'}</span></span>
          {isNative && !update && <button class="btn-ghost sm" style={{ padding: '0 12px' }} onClick={() => ctx.checkNow && ctx.checkNow()}>procurar</button>}
        </div>
      </div>
      <button class="link" onClick={() => D.logOut()}>sair da conta</button>

      {cuida && <CuidaSheet ctx={ctx} onClose={() => setCuida(false)} />}
      {nickEdit && <NickSheet me={me} pName={pName} onClose={() => setNickEdit(false)} />}
      {prof && <ProfileSheet me={me} toast={toast} onClose={() => setProf(false)} />}
    </>
  );
}

export function Aparencia({ ctx }) {
  const { me, partner, pName } = ctx;
  const [kb, setKb] = useState(keyboardOn());
  return (
    <div class="card-flat" style={{ padding: '16px 14px 4px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0,1fr))', gap: 8 }}>
        {PALS.map((x) => (
          <button key={x.id} onClick={() => D.updateMe({ palette: x.id, corEscolhida: true })} aria-label={x.name} aria-pressed={me.palette === x.id ? 'true' : 'false'}
            style={{ border: 'none', background: 'transparent', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: 0, color: 'var(--deep)' }}>
            <span style={{ width: 48, height: 48, borderRadius: '50%', display: 'flex', overflow: 'hidden', boxShadow: me.palette === x.id ? '0 0 0 3px #fff,0 0 0 6px ' + x.strong : '0 0 0 2px #fff' }}>
              <span style={{ flex: 1, background: x.accent }} /><span style={{ flex: 1, background: x.alt }} />
            </span>
            <span style={{ fontSize: 11, fontWeight: 600 }}>{x.name}</span>
          </button>
        ))}
      </div>
      <div class="field">mascote do canto da tela
        <div class="mascs">
          {[['nuvem', 'nuvem', <Nuvem w={54} />], ['par', 'bichinho de ' + pName, <Bicho de={bichoDe(partner)} w={42} />]].map(([id, l, ic]) => {
            const on = (me.mascote || 'nuvem') === id;
            return <button key={id} class={'opt' + (on ? ' on' : '')} style={{ justifyContent: 'space-between' }} aria-pressed={on ? 'true' : 'false'} onClick={() => D.updateMe({ mascote: id })}><span style={{ height: 44, display: 'flex', alignItems: 'center' }}>{ic}</span>{l}{on && <Marcado />}</button>;
          })}
        </div>
      </div>
      <div class="row line">
        <span class="tile" style={{ color: 'var(--strong)' }}><Px n="teclado" w={24} /></span>
        <span class="tx"><b>teclado do Ganka</b><span>nas cores do seu tema. Ele não corrige palavras nem desliza: se sentir falta, desliga aqui</span></span>
        <Switch on={kb} label="Teclado do Ganka" onClick={() => { setKeyboardOn(!kb); setKb(!kb); }} />
      </div>
    </div>
  );
}

export function Avisos({ ctx }) {
  const notif = ctx.me.notif || {};
  const [st, setSt] = useState(null); // { on, exact }
  const look = async () => { const s = await notifStatus(); setSt((o) => { if (s && o && (s.on !== o.on || s.exact !== o.exact)) ctx.reschedule(); return s; }); };
  useEffect(() => { look(); const f = () => { if (!document.hidden) look(); }; document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f); }, []);
  const allow = async () => { if (!(await askNotifPermission())) ctx.toast('abre as Configurações do celular, Apps, Ganka, Notificações, e liga lá'); look(); };
  const test = async () => ctx.toast((await testNotif()) ? 'sai do app agora: ela chega em 5 segundos' : 'o celular está bloqueando. Liga em Configurações, Apps, Ganka, Notificações');
  const setNotif = (id, patch) => D.updateMe({ ['notif.' + id]: { ...(notif[id] || {}), ...patch } });
  return (
    <>
    {st && (
      <div class="card-flat" style={{ padding: '2px 14px' }}>
        <div class="row">
          <span class="tile"><Pix src={IC.bell} w={24} /></span>
          <span class="tx"><b>{st.on ? 'o celular deixa o Ganka avisar' : 'o celular está bloqueando os avisos'}</b><span>{st.on ? 'manda uma de teste pra conferir' : 'sem isso nenhuma notificação aparece'}</span></span>
          <button class="btn-ghost sm" style={{ padding: '0 12px' }} onClick={st.on ? test : allow}>{st.on ? 'testar' : 'liberar'}</button>
        </div>
        {st.on && !st.exact && (
          <div class="row">
            <span class="tile"><Pix src={IC.sunrise} w={24} /></span>
            <span class="tx"><b>podem chegar atrasadas</b><span>libera “alarmes e lembretes” pra chegarem na hora certa</span></span>
            <button class="btn-ghost sm" style={{ padding: '0 12px' }} onClick={openExactSetting}>liberar</button>
          </div>
        )}
      </div>
    )}
    <div class="card-flat" style={{ padding: '14px 14px 4px', display: 'flex', flexDirection: 'column' }}>
      <span style={{ fontSize: 13, margin: '0 0 8px' }}>toque no horário pra mudar. Cada uma chega uma vez por dia.</span>
      {!isNative && <span class="hint" style={{ marginBottom: 6 }}>(no navegador as notificações não aparecem, só no celular)</span>}
      {SLOTS.map((s) => {
          const n = notif[s.id] || {};
          return (
            <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 66, padding: '8px 0', borderTop: '1px solid rgba(var(--deep-rgb),.08)' }}>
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
    <div class="card-flat" style={{ padding: '2px 14px' }}>
      {GRUPOS.concat(ctx.partner && ctx.partner.cycles ? [['cuidado', 'dias sensíveis', 'quando ' + ctx.pNick + ' pode precisar de carinho', IC.heart]] : []).map(([id, nome, desc, icon], i) => {
        const on = (ctx.me.avisos || {})[id] !== false;
        return (
          <div key={id} class={'row' + (i ? ' line' : '')}>
            <span class="tile"><Pix src={icon} w={24} /></span>
            <span class="tx"><b>{nome}</b><span>{desc}</span></span>
            <Switch on={on} label={'Avisar: ' + nome} onClick={() => D.updateMe({ ['avisos.' + id]: !on })} />
          </div>
        );
      })}
    </div>
    <span class="hint" style={{ textAlign: 'center' }}>a hora do remédio você escolhe em cada remédio, no calendário</span>
    <span class="hint" style={{ textAlign: 'center' }}>{pushActive() ? 'os avisos de ' + ctx.pNick + ' chegam mesmo com o Ganka fechado' : 'os avisos de ' + ctx.pNick + ' só avisam com o Ganka aberto ou recém-minimizado'}{pushActive() && ctx.partner && !ctx.partner.push ? '. Pra ' + ctx.pNick + ' receber os seus, falta instalar e abrir a versão nova no outro celular' : ''}</span>
    </>
  );
}

function CuidaSheet({ ctx, onClose }) {
  const { me, pNick } = ctx, on = me.cicloAviso !== false, quer = me.mimos || [];
  return (
    <Sheet title="dias sensíveis" onClose={onClose}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ flex: 1, fontSize: 15 }}>dar um toque pra {pNick}</span>
        <Switch on={on} label={'Avisar ' + pNick + ' nos dias sensíveis'} onClick={() => D.updateMe({ cicloAviso: !on })} />
      </div>
      <span class="hint">{on ? 'no dia em que a menstruação começa, vai um recado seu na hora. Nos dias antes da próxima e no segundo dia, o celular de ' + pNick + ' lembra com uma ideia de carinho. Nenhum deles conta o motivo.' : pNick + ' não recebe nada e não vê a previsão. O que você registra no calendário continua aparecendo.'}</span>
      {on && <div class="field">o que você aceita nesses dias
        <div class="chips">{MIMOS.map(([id, ic, nome]) => { const x = quer.includes(id); return <button key={id} class={'chip hum' + (x ? ' on' : '')} aria-pressed={x ? 'true' : 'false'} onClick={() => D.updateMe({ mimos: x ? quer.filter((q) => q !== id) : [...quer, id] })}><Pix src={IC[ic]} w={20} />{nome}</button>; })}</div>
        <span class="hint">{quer.length ? 'as ideias saem só daqui, uma diferente por dia' : 'sem escolher nada, vai um pouco de cada'}</span>
      </div>}
    </Sheet>
  );
}

function NickSheet({ me, pName, onClose }) {
  const [v, setV] = useState(nickOf(me));
  return (
    <Sheet title={'apelidinho de ' + pName} onClose={onClose}>
      <span class="hint">é assim que {pName} aparece pra você no app e nas notificações.</span>
      <form style={{ display: 'flex', flexDirection: 'column', gap: 14 }} onSubmit={async (e) => { e.preventDefault(); await D.updateMe({ nicks: v.trim() ? [v.trim()] : [] }); onClose(); }}>
        <label class="field">como você chama {pName}<input class="input" value={v} maxLength={30} onInput={(e) => setV(e.target.value)} placeholder="ex: Nene" /></label>
        <button class="btn">salvar</button>
      </form>
    </Sheet>
  );
}

function ProfileSheet({ me, toast, onClose }) {
  const [f, setF] = useState({ name: me.name || '', birthday: dateBR(me.birthday), avatar: null, pronoun: me.pronoun || 'ela' });
  const save = async () => {
    if (!f.name.trim()) return toast('coloca seu nome');
    const bad = birthdayError(f.birthday);
    if (bad) return toast(bad);
    await D.updateMe({ name: f.name.trim(), birthday: parseDateBR(f.birthday) || '', pronoun: f.pronoun, ...(f.avatar ? { avatar: f.avatar, photo: '' } : {}) });
    onClose();
  };
  return (
    <Sheet title="seu perfil" onClose={onClose}>
      {me.photo && !f.avatar && <span class="hint">agora aparece a sua foto antiga. Escolher um bichinho troca a foto por ele.</span>}
      <EscolheBicho mini value={f.avatar || bichoDe(me)} onPick={(avatar) => setF({ ...f, avatar })} />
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
