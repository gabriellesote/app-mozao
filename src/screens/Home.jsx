// src/screens/Home.jsx
// início, interagir (o coração do menu) e "mais"
import { useState } from 'preact/hooks';
import { Svg, Pix } from '../ui.jsx';
import { IC } from '../assets.js';
import * as D from '../data.js';
import { countStats, dkey, fmtTime } from '../util.js';
import { questionFor } from '../seed.js';
import { heartbeat } from '../native.js';

// com 3 dígitos ou mais as plaquinhas encolhem pra caber no cartão
const Digits = ({ n }) => {
  const s = String(n).padStart(2, '0'), small = s.length > 2 ? { width: 22, height: 36, fontSize: 21 } : undefined;
  return (
    <span style={{ display: 'flex', gap: small ? 3 : 5 }}>
      {s.split('').map((d, i) => <span key={i} class="flip h" style={small}>{d}</span>)}
    </span>
  );
};

export function Home({ ctx }) {
  const { couple, myId, pId, pNick, nav, love } = ctx;
  const cin = countStats((couple.counts || {})[pId]);
  const cout = countStats((couple.counts || {})[myId]);
  const lastFromThem = love.find((l) => l.from === pId && l.text);
  const bucket = Object.values(couple.bucket || {});
  const done = bucket.filter((b) => b.done).length;
  const ach = Object.values(couple.ach || {}).filter((a) => !a.locked).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const today = dkey();
  const ans = (couple.answers || {})[today] || {};
  const q = questionFor(today);
  const qStatus = ans[myId] && ans[pId] ? 'vocês dois já responderam, toque pra ver' : ans[myId] ? 'esperando a resposta de ' + pNick : 'responda pra ver a de ' + pNick;
  return (
    <>
      <button onClick={() => nav('lembrei')} class="card" style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 12, padding: 16, color: 'var(--deep)' }}>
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

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 12 }}>
        <button onClick={() => nav('conquistas')} class="card" style={{ textAlign: 'left', padding: 14, display: 'flex', flexDirection: 'column', gap: 8, color: 'var(--deep)' }}>
          <span class="tile"><Pix src={IC.trophy} w={25} /></span>
          <span class="h" style={{ fontSize: 15, fontWeight: 700 }}>conquistas</span>
          <span style={{ fontSize: 11.5, fontWeight: 500 }}>{ach[0] ? 'última: ' + ach[0].title.toLowerCase() : 'a história de vocês'}</span>
        </button>
        <button onClick={() => nav('juntos')} class="card" style={{ textAlign: 'left', padding: 14, display: 'flex', flexDirection: 'column', gap: 8, color: 'var(--deep)' }}>
          <span class="tile"><Pix src={IC.sparkle} w={25} /></span>
          <span class="h" style={{ fontSize: 15, fontWeight: 700 }}>fazer juntos</span>
          <span style={{ fontSize: 11.5, fontWeight: 500 }}>{done} de {bucket.length} feitas</span>
        </button>
      </div>

      <button onClick={() => nav('pergunta')} class="card" style={{ textAlign: 'left', padding: '14px 16px', display: 'flex', gap: 14, alignItems: 'flex-start', color: 'var(--deep)' }}>
        <span class="tile"><Pix src={IC.envHeart} w={28} /></span>
        <span style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
          <span class="label">pergunta do dia</span>
          <span class="h" style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.25 }}>{q}</span>
          <span style={{ fontSize: 11.5, fontWeight: 500 }}>{qStatus}</span>
        </span>
      </button>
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

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 8 }}>
        {[['cartas', IC.envelope, 'carta'], ['vales', IC.ticket, 'vale'], ['lembretes', IC.bell, 'lembrete'], ['roleta', IC.flower, 'roleta']].map(([s, ic, l]) => (
          <button key={s} onClick={() => nav(s)} class="card" style={{ padding: '10px 4px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, fontSize: 11.5, fontWeight: 600, color: 'var(--deep)' }}>
            <Pix src={ic} w={25} />{l}
          </button>
        ))}
      </div>
    </>
  );
}

export function Mais({ ctx }) {
  const { couple, nav, myId, pId, love } = ctx;
  const rems = Object.values(couple.rems || {}).filter((r) => !r.done && (r.to === myId)).length;
  const bucket = Object.values(couple.bucket || {});
  const vales = Object.values(couple.vales || {}).filter((v) => v.to === myId && !v.redeemedAt).length;
  const places = Object.keys(couple.places || {}).length;
  const today = dkey();
  const ans = ((couple.answers || {})[today] || {});
  const cin = countStats((couple.counts || {})[pId]);
  const items = [
    ['lembretes', IC.bell, 'lembretes', rems + ' pra você'],
    ['juntos', IC.sparkle, 'coisas pra fazer juntos', bucket.filter((b) => b.done).length + ' de ' + bucket.length + ' feitas'],
    ['cartas', IC.envelope, 'abra quando…', 'cartas pra hora certa'],
    ['pergunta', IC.envHeart, 'pergunta do dia', ans[myId] ? 'respondida hoje' : 'esperando você'],
    ['vales', IC.ticket, 'vale-presentes', vales + ' pra resgatar'],
    ['roleta', IC.flower, 'roleta do date', places + ' lugares na roleta'],
    ['album', IC.camera, 'nosso álbum', 'as fotos favoritas'],
    ['lembrei', IC.thought, 'lembrei de você', cin.day + (cin.day === 1 ? ' vez hoje' : ' vezes hoje')]
  ];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 14 }}>
      {items.map(([s, ic, t, sub]) => (
        <button key={s} onClick={() => nav(s)} class="card-flat" style={{ textAlign: 'left', padding: 16, display: 'flex', flexDirection: 'column', gap: 8, minHeight: 118, color: 'var(--deep)' }}>
          <span class="tile" style={{ width: 46, height: 46, borderRadius: 10 }}><Pix src={ic} w={28} /></span>
          <span class="h" style={{ fontSize: 16, fontWeight: 700 }}>{t}</span>
          <span style={{ fontSize: 12, fontWeight: 600 }}>{sub}</span>
        </button>
      ))}
    </div>
  );
}

export { fmtTime };
