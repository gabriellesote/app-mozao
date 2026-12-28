// src/screens/Home.jsx
// início, "nós" (tudo que é do casal) e carinho (o coração do menu)
import { useState } from 'preact/hooks';
import { Svg, Pix } from '../ui.jsx';
import { IC } from '../assets.js';
import * as D from '../data.js';
import { countStats, dkey, fmtTime, parseKey, addDays } from '../util.js';
import { questionFor } from '../seed.js';
import { heartbeat } from '../native.js';
import { openLog } from './Days.jsx';

// com 3 dígitos ou mais as plaquinhas encolhem pra caber no cartão
const Digits = ({ n }) => {
  const s = String(n).padStart(2, '0'), small = s.length > 2 ? { width: 22, height: 36, fontSize: 21 } : undefined;
  return (
    <span style={{ display: 'flex', gap: small ? 3 : 5 }}>
      {s.split('').map((d, i) => <span key={i} class="flip h" style={small}>{d}</span>)}
    </span>
  );
};

// o que está esperando por mim agora (usado nos avisos do início e nos numerozinhos dos atalhos)
function pending(ctx) {
  const { couple, myId } = ctx, today = dkey();
  const vals = (o) => Object.values(o || {});
  return {
    vales: vals(couple.vales).filter((v) => v.to === myId && !v.redeemedAt).length,
    rems: vals(couple.rems).filter((r) => r.to === myId && !r.done && r.date <= today)
  };
}
// próxima data especial ou aniversário, até 14 dias à frente
function nextDate({ couple, me, partner, pName }) {
  for (let i = 0; i <= 14; i++) {
    const k = addDays(dkey(), i);
    const e = Object.values(couple.events || {}).find((x) => x.date === k || (x.yearly && x.date.slice(5) === k.slice(5) && x.date <= k));
    const bd = [me, partner].find((p) => p && p.birthday && p.birthday.slice(5) === k.slice(5));
    if (e || bd) return { t: e ? e.t : bd.id === me.id ? 'seu aniversário' : 'aniversário de ' + pName, when: i === 0 ? 'é hoje!' : i === 1 ? 'é amanhã' : 'faltam ' + i + ' dias', cake: !e };
  }
  return null;
}
// uma ideia por dia, pra nenhuma função ficar esquecida
const IDEAS = [
  ['cartas', IC.envelope, 'escreve uma carta', 'pra abrir num dia difícil'], ['roleta', IC.flower, 'gira a roleta do date', 'deixa a sorte escolher'],
  ['vales', IC.ticket, 'dá um vale de presente', 'massagem, café na cama…'], ['album', IC.camera, 'guarda uma foto nova', 'a favorita da semana'],
  ['juntos', IC.sparkle, 'escolham algo pra fazer', 'e marquem quando rolar'], ['lembretes', IC.bell, 'manda um lembrete', 'um cuidado na hora certa'],
  ['conquistas', IC.trophy, 'relembra uma conquista', 'a história de vocês']
];
const Row = ({ icon, t, sub, onClick }) => (
  <button class="row" onClick={onClick}>
    <span class="tile"><Pix src={icon} w={26} /></span>
    <span class="tx"><b>{t}</b><span>{sub}</span></span>
    <Svg n="next" w={9} />
  </button>
);

export function Home({ ctx }) {
  const { couple, myId, pId, pNick, nav, love } = ctx;
  const cin = countStats((couple.counts || {})[pId]);
  const cout = countStats((couple.counts || {})[myId]);
  const lastFromThem = love.find((l) => l.from === pId && l.text);
  const today = dkey();
  const ans = (couple.answers || {})[today] || {};
  const pend = pending(ctx), date = nextDate(ctx);
  const myLog = ((couple.logs || {})[today] || {})[myId];
  const idea = IDEAS[Math.floor(parseKey(today).getTime() / 86400000) % IDEAS.length];
  const apps = [
    ['cartas', IC.envelope, 'cartas'], ['vales', IC.ticket, 'vales', pend.vales], ['roleta', IC.flower, 'roleta'], ['juntos', IC.sparkle, 'fazer juntos'],
    ['album', IC.camera, 'álbum'], ['conquistas', IC.trophy, 'conquistas'], ['lembretes', IC.bell, 'lembretes', pend.rems.length], ['pergunta', IC.envHeart, 'pergunta', ans[myId] ? 0 : 1]
  ];
  return (
    <>
      <button onClick={() => nav('lembrei')} class="card" style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 12, padding: 14, color: 'var(--deep)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 10, width: '100%' }}>
          {[[cin, IC.thought, pNick + ' pensou em ti hoje'], [cout, IC.heartsSoft, 'você pensou em ' + pNick]].map(([c, ic, label], i) => (
            <div key={i} class="soft" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 4, position: 'relative' }}>
              {c.day < 1000 && <span style={{ position: 'absolute', right: 8, top: 8 }}><Pix src={ic} w={c.day > 99 ? 18 : 23} /></span>}
              <Digits n={c.day} />
              <span style={{ fontSize: 12.5, fontWeight: 600, lineHeight: 1.25 }}>{label}</span>
              <span style={{ fontSize: 11, fontWeight: 500 }}>{c.week} na semana · {c.month} no mês</span>
            </div>
          ))}
        </div>
        <span style={{ fontSize: 12.5, fontWeight: 500, lineHeight: 1.35 }}>
          {lastFromThem ? 'última de ' + pNick + ': “' + lastFromThem.text + '”' : 'toca no coração lá embaixo pra mandar um “lembrei de você”'}
        </span>
      </button>

      <div class="apps">
        {apps.map(([s, ic, l, n]) => (
          <button key={s} class="app" onClick={() => nav(s)}>
            <span class="sq"><Pix src={ic} w={32} />{n > 0 && <span class="badge" aria-label={n + ' esperando você'}>{n}</span>}</span>{l}
          </button>
        ))}
      </div>

      <div class="sec"><span class="h" style={{ fontSize: 19 }}>pra hoje</span></div>
      <button onClick={() => nav('pergunta')} class="card" style={{ textAlign: 'left', padding: '14px 16px', display: 'flex', gap: 14, alignItems: 'flex-start', color: 'var(--deep)' }}>
        <span class="tile"><Pix src={IC.envHeart} w={28} /></span>
        <span style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
          <span class="label">pergunta do dia</span>
          <span class="h" style={{ fontSize: 17, lineHeight: 1.25 }}>{questionFor(today)}</span>
          <span style={{ fontSize: 12.5 }}>{ans[myId] && ans[pId] ? 'vocês dois já responderam, toque pra ver' : ans[myId] ? 'esperando a resposta de ' + pNick : 'responda pra ver a de ' + pNick}</span>
        </span>
      </button>
      <div class="card-flat" style={{ padding: '2px 14px' }}>
        {date && <Row icon={date.cake ? IC.party : IC.star} t={date.t} sub={date.when} onClick={() => nav('calendario')} />}
        {pend.rems[0] && <Row icon={IC.bell} t={pend.rems[0].text} sub={'lembrete · ' + pend.rems[0].time + (pend.rems.length > 1 ? ' · mais ' + (pend.rems.length - 1) : '')} onClick={() => nav('lembretes')} />}
        {!myLog && <Row icon={IC.notepad} t="como foi seu dia?" sub="registra humor e corpo em segundos" onClick={() => { openLog(today, 'humor'); nav('registro'); }} />}
        <Row icon={idea[1]} t={idea[2]} sub={idea[3]} onClick={() => nav(idea[0])} />
      </div>
    </>
  );
}

// aba "nós": tudo que é do casal, com um pedacinho de cada coisa já à mostra
export function Nos({ ctx }) {
  const { couple, nav, photos, pNick, myId } = ctx;
  const vals = (o) => Object.values(o || {});
  const ach = vals(couple.ach), won = ach.filter((x) => !x.locked).sort((x, y) => (y.date || '').localeCompare(x.date || ''));
  const bucket = vals(couple.bucket), done = bucket.filter((x) => x.done).length;
  const next = bucket.filter((x) => !x.done).sort((x, y) => (x.order || 0) - (y.order || 0))[0];
  const letters = vals(couple.letters).filter((l) => l.to === myId).length, pend = pending(ctx), places = vals(couple.places).length;
  const Sec = ({ t }) => <div class="sec"><span class="h" style={{ fontSize: 19 }}>{t}</span></div>;
  const progress = (n, total) => <span class="bar" style={{ marginTop: 5 }}><span style={{ width: (total ? (n / total) * 100 : 0) + '%' }} /></span>;
  return (
    <>
      <Sec t="memórias" />
      <button class="card" onClick={() => nav('album')} style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12, textAlign: 'left', color: 'var(--deep)' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%' }}>
          <span class="tile"><Pix src={IC.camera} w={27} /></span>
          <span style={{ flex: 1, minWidth: 0 }}><span class="h" style={{ display: 'block', fontSize: 17 }}>nosso álbum</span><span style={{ fontSize: 12.5 }}>{photos.length ? photos.length + (photos.length === 1 ? ' foto guardada' : ' fotos guardadas') : 'coloca a primeira foto'}</span></span>
          <Svg n="next" w={9} />
        </span>
        {photos.length > 0 && <span style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 8, width: '100%' }}>
          {photos.slice(0, 4).map((p) => <img key={p.id} src={p.data} alt={p.cap || 'foto'} style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', borderRadius: 8, border: '2px solid #fff' }} />)}
        </span>}
      </button>
      <div class="card-flat" style={{ padding: '2px 14px' }}>
        <button class="row" onClick={() => nav('conquistas')}>
          <span class="tile"><Pix src={IC.trophy} w={27} /></span>
          <span class="tx"><b>conquistas</b><span>{won[0] ? 'última: ' + won[0].title.toLowerCase() : 'a história de vocês'}</span>{progress(won.length, ach.length)}</span>
          <span style={{ fontSize: 14 }}>{won.length}/{ach.length}</span>
        </button>
        <Row icon={IC.thought} t="lembrei de você" sub={'quantas vezes ' + pNick + ' pensou em ti'} onClick={() => nav('lembrei')} />
      </div>

      <Sec t="planos" />
      <div class="card-flat" style={{ padding: '2px 14px' }}>
        <button class="row" onClick={() => nav('juntos')}>
          <span class="tile"><Pix src={IC.sparkle} w={27} /></span>
          <span class="tx"><b>fazer juntos</b><span>{next ? 'que tal: ' + next.title.toLowerCase() : 'coloquem ideias novas'}</span>{progress(done, bucket.length)}</span>
          <span style={{ fontSize: 14 }}>{done}/{bucket.length}</span>
        </button>
        <Row icon={IC.flower} t="roleta do date" sub={places ? places + (places === 1 ? ' lugar' : ' lugares') + ' na roleta' : 'coloquem os lugares que querem ir'} onClick={() => nav('roleta')} />
      </div>

      <Sec t="mimos" />
      <div class="card-flat" style={{ padding: '2px 14px' }}>
        <Row icon={IC.envelope} t="abra quando…" sub={letters ? letters + (letters === 1 ? ' carta pra você' : ' cartas pra você') : 'cartas pra hora certa'} onClick={() => nav('cartas')} />
        <Row icon={IC.ticket} t="vale-presentes" sub={pend.vales ? pend.vales + ' pra resgatar' : 'dá um vale pra ' + pNick} onClick={() => nav('vales')} />
        <Row icon={IC.envHeart} t="pergunta do dia" sub="e as respostas de antes" onClick={() => nav('pergunta')} />
        <Row icon={IC.bell} t="lembretes" sub={pend.rems.length ? pend.rems.length + ' pra você agora' : 'um cuidando do outro'} onClick={() => nav('lembretes')} />
      </div>
    </>
  );
}

export function Interagir({ ctx }) {
  const { pNick, nav, toast, couple, myId, pId } = ctx;
  const [text, setText] = useState('');
  const [sent, setSent] = useState(0);
  const [busy, setBusy] = useState(false);
  const [poked, setPoked] = useState(false);
  const today = dkey();
  const ans = (couple.answers || {})[today] || {};
  const [qIn, setQIn] = useState('');

  const send = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const r = await D.sendLove(text);
      setText('');
      if (r === D.PENDING) toast('sem internet agora. Vai sozinho quando a conexão voltar'); else setSent((s) => s + 1);
    }
    catch (e) { toast('não consegui mandar agora. Confere a internet'); }
    setBusy(false);
  };
  const doPoke = async () => {
    setPoked(true); heartbeat();
    try { await D.poke(); } catch (e) { toast('não consegui cutucar agora'); }
    setTimeout(() => setPoked(false), 2800);
  };
  const answer = async () => {
    const v = qIn.trim(); if (!v) return;
    await D.patchCouple({ ['answers.' + today + '.' + myId]: v });
    setQIn('');
  };
  return (
    <>
      <div class="card" style={{ padding: '20px 18px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
        <span class="h" style={{ fontSize: 18, fontWeight: 700, textAlign: 'center' }}>lembrou de {pNick} agora?</span>
        <button key={sent} onClick={send} class={sent ? 'pop' : ''} aria-label="Mandar lembrei de você" disabled={busy}
          style={{ width: 140, height: 140, borderRadius: '50%', border: '6px solid rgba(255,255,255,.9)', background: 'var(--strong)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, boxShadow: '0 16px 30px -12px rgba(74,44,58,.6)', color: '#fff', opacity: 1 }}>
          <Svg n="heart" w={52} color="#fff" />
          <span style={{ fontSize: 14, fontWeight: 600 }}>lembrei de você</span>
        </button>
        <label class="field" style={{ width: '100%', fontSize: 12 }}>frase (opcional)
          <input class="input" value={text} maxLength={140} onInput={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder="vi um gatinho e lembrei de você…" />
        </label>
        {sent > 0 && <span class="pop" key={'s' + sent} role="status" style={{ fontSize: 13, fontWeight: 600, color: 'var(--strong)' }}>enviado! {pNick} vai receber agora</span>}
      </div>

      <div class="soft" style={{ border: '1px solid #fff', padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 14 }}>
        <button onClick={doPoke} aria-label="Mandar cutucão" class={poked ? 'beat' : ''} style={{ width: 58, height: 58, flex: 'none', borderRadius: '50%', border: '3px solid #fff', background: 'var(--strong)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '4px 4px 0 var(--deep)' }}>
          <Pix src={IC.heartsPoke} w={30} />
        </button>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span class="h" style={{ fontSize: 16, fontWeight: 700 }}>cutucão</span>
          <span style={{ fontSize: 12, fontWeight: 500, lineHeight: 1.35 }}>{poked ? 'tum-tum… o celular de ' + pNick + ' está vibrando no ritmo do seu coração' : 'toca pro celular de ' + pNick + ' vibrar no ritmo do seu coração'}</span>
        </div>
      </div>

      <div class="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <span class="tile" style={{ width: 42, height: 42 }}><Pix src={IC.envHeart} w={25} /></span>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <span class="label">pergunta do dia</span>
            <span class="h" style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.25 }}>{questionFor(today)}</span>
          </span>
        </div>
        {!ans[myId] ? (
          <>
            <textarea class="input" rows={2} value={qIn} onInput={(e) => setQIn(e.target.value)} aria-label="Sua resposta" placeholder="sua resposta…" />
            <button class="btn sm flat" onClick={answer} disabled={!qIn.trim()}>responder e ver a de {pNick}</button>
          </>
        ) : (
          <>
            <span style={{ fontSize: 13, fontWeight: 500, lineHeight: 1.4 }}><strong style={{ fontWeight: 600 }}>você:</strong> {ans[myId]}</span>
            <span class="pop" style={{ fontSize: 13, fontWeight: 500, lineHeight: 1.4 }}><strong style={{ fontWeight: 600 }}>{pNick}:</strong> {ans[pId] || 'ainda não respondeu'}</span>
          </>
        )}
      </div>

      <div class="sec"><span class="h" style={{ fontSize: 19 }}>mandar um mimo</span></div>
      <div class="apps" style={{ gridTemplateColumns: 'repeat(3, minmax(0,1fr))' }}>
        {[['cartas', IC.envelope, 'carta'], ['vales', IC.ticket, 'vale'], ['lembretes', IC.bell, 'lembrete']].map(([s, ic, l]) => (
          <button key={s} class="app" onClick={() => nav(s)}><span class="sq"><Pix src={ic} w={32} /></span>{l}</button>
        ))}
      </div>
    </>
  );
}

export { fmtTime };
