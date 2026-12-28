// src/screens/Fun.jsx
// roleta do date, álbum e "lembrei de você"
import { useState, useRef, useEffect } from 'preact/hooks';
import { Svg, Pix, Seg, Sheet, Empty, shrinkImage } from '../ui.jsx';
import { IC } from '../assets.js';
import * as D from '../data.js';
import { countStats, dkey, fmtTime } from '../util.js';

export function Roleta({ ctx }) {
  const { couple, myId, nameOf, toast } = ctx;
  const places = Object.entries(couple.places || {}).map(([id, p]) => ({ id, ...p })).sort((a, b) => (a.at || 0) - (b.at || 0));
  const n = places.length;
  const seg = n ? 360 / n : 360;
  const [rot, setRot] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState('');
  const [inp, setInp] = useState('');
  const tm = useRef();
  useEffect(() => () => clearTimeout(tm.current), []);
  const cols = ['var(--accent)', 'var(--alt)', 'var(--strong)', 'var(--soft)'];
  // com muitos lugares as bolinhas encolhem e vão pra borda, senão uma cobre a outra
  const far = n > 14 ? 92 : 75, dot = Math.max(12, Math.min(28, Math.floor((2 * Math.PI * far) / Math.max(n, 1)) - 2));
  const colOf = (i) => (n % 4 === 1 && i === n - 1 && n > 1 ? cols[1] : cols[i % 4]);
  const stops = places.map((p, i) => colOf(i) + ' ' + i * seg + 'deg ' + (i + 1) * seg + 'deg').join(',');

  const spin = () => {
    if (spinning || n < 2) { if (n < 2) toast('coloca pelo menos 2 lugares na roleta'); return; }
    const k = Math.floor(Math.random() * n);
    const center = k * seg + seg / 2;
    const target = rot - (rot % 360) + 360 * 5 + (360 - center);
    const name = places[k].name;
    setRot(target); setSpinning(true); setResult('');
    clearTimeout(tm.current);
    tm.current = setTimeout(() => { setSpinning(false); setResult(name); }, 3500);
  };
  const add = async (e) => {
    e && e.preventDefault();
    const v = inp.trim(); if (!v) return;
    const id = D.newKey();
    await D.patchCouple({ ['places.' + id]: { name: v, by: myId, at: Date.now() } }, ['lugar', id]);
    setInp(''); setResult('');
  };
  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <div style={{ position: 'relative', width: 230, height: 242 }}>
          <svg style={{ position: 'absolute', left: '50%', top: 0, marginLeft: -15, zIndex: 2, filter: 'drop-shadow(0 3px 0 rgba(0,0,0,.15))' }} width="30" height="32" viewBox="0 0 30 32" aria-hidden="true">
            <path d="M3 3h24L15 29Z" fill="var(--deep)" stroke="#fff" stroke-width="3" stroke-linejoin="round" />
          </svg>
          <div style={{ position: 'absolute', left: 0, top: 12, width: 230, height: 230, borderRadius: '50%', border: '7px solid #fff', boxShadow: '0 0 0 3px rgba(255,255,255,.9), 0 16px 30px -14px rgba(var(--deep-rgb),.45)',
            transition: 'transform 3.4s cubic-bezier(.17,.67,.16,1)', transform: 'rotate(' + rot + 'deg)', background: n ? 'conic-gradient(' + stops + ')' : 'var(--soft)' }}>
            {places.map((p, i) => {
              const c = i * seg + seg / 2;
              return <span key={p.id} style={{ position: 'absolute', left: '50%', top: '50%', width: dot, height: dot, margin: -dot / 2 + 'px 0 0 ' + -dot / 2 + 'px', borderRadius: '50%', background: '#fff', fontSize: Math.min(13, dot * 0.6), fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: 'rotate(' + c + 'deg) translateY(' + -far + 'px) rotate(' + -c + 'deg)' }}>{i + 1}</span>;
            })}
            <span style={{ position: 'absolute', left: '50%', top: '50%', width: 46, height: 46, margin: '-23px 0 0 -23px', borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 6px rgba(0,0,0,.12)' }}><Svg n="heart" w={24} color="var(--strong)" /></span>
          </div>
        </div>
        <button class="btn" style={{ borderRadius: 99, padding: '0 38px', height: 48, opacity: spinning || n < 2 ? 0.6 : 1 }} onClick={spin}>{spinning ? 'girando…' : 'girar'}</button>
      </div>
      {result && (
        <div class="pop" role="status" style={{ background: 'var(--deep)', color: '#fff', borderRadius: 10, padding: '16px 18px', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,.85)' }}>o date de hoje é…</span>
          <span class="h" style={{ fontSize: 24, fontWeight: 700 }}>{result}</span>
        </div>
      )}
      <div class="card-flat" style={{ padding: '8px 14px', display: 'flex', flexDirection: 'column' }}>
        {!n && <span style={{ fontSize: 13, fontWeight: 600, padding: '12px 0' }}>a roleta está vazia. Coloquem os lugares que vocês querem ir.</span>}
        {places.map((p, i) => {
          const c = colOf(i);
          return (
            <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 48, borderBottom: '1px solid rgba(var(--deep-rgb),.08)' }}>
              <span style={{ width: 28, height: 28, flex: 'none', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600, background: c, color: c === 'var(--strong)' ? '#fff' : 'var(--deep)', border: '1px solid rgba(var(--deep-rgb),.08)' }}>{i + 1}</span>
              <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
                <span style={{ fontSize: 15, fontWeight: 700 }}>{p.name}</span>
                <span style={{ fontSize: 11, fontWeight: 600 }}>adicionado por {nameOf(p.by)}</span>
              </span>
              {p.by === myId && <button class="icon-btn" style={{ width: 40, height: 40 }} aria-label={'Remover ' + p.name} onClick={() => { D.patchCouple({ ['places.' + p.id]: D.delField() }); setResult(''); }}><Svg n="x" w={14} /></button>}
            </div>
          );
        })}
        <form onSubmit={add} style={{ display: 'flex', gap: 8, padding: '12px 0 6px', alignItems: 'flex-end' }}>
          <label class="field" style={{ flex: 1, fontSize: 12 }}>novo lugar<input class="input" style={{ height: 46, background: 'var(--bg)' }} value={inp} onInput={(e) => setInp(e.target.value)} placeholder="ex: sorveteria" /></label>
          <button class="btn sm flat" style={{ height: 46 }} disabled={!inp.trim()}>adicionar</button>
        </form>
      </div>
      <span style={{ fontSize: 12, fontWeight: 600, textAlign: 'center' }}>cada um só pode remover os lugares que adicionou</span>
    </>
  );
}

export function Album({ ctx }) {
  const { photos, myId, pId, pNick, pPron, toast } = ctx;
  const [tab, setTab] = useState('outro');
  const [up, setUp] = useState(null); // { data, cap }
  const [view, setView] = useState(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef();
  // "dele/dela" = fotos de quem você ama; "da gente" = fotos dos dois
  const list = photos.filter((p) => (tab === 'nos' ? p.tab === 'nos' : p.tab === 'pessoa' && p.of === pId));
  const pick = async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try { setUp({ data: await shrinkImage(f), cap: '' }); } catch (x) { toast('não consegui abrir essa foto'); }
  };
  const save = async () => {
    setBusy(true);
    try { await D.addPhoto({ data: up.data, cap: up.cap.trim(), tab: tab === 'nos' ? 'nos' : 'pessoa', of: tab === 'nos' ? '' : pId }); setUp(null); }
    catch (x) { toast('a foto ficou grande demais ou a internet caiu. Tenta outra'); }
    setBusy(false);
  };
  const tilts = ['rotate(-2deg)', 'rotate(2deg)', 'rotate(1.5deg)', 'rotate(-2.5deg)'];
  return (
    <>
      <Seg items={[['outro', pPron === 'ele' ? 'dele' : 'dela'], ['nos', 'da gente']]} value={tab} onPick={setTab} />
      {!list.length && <Empty icon={IC.camera} text={tab === 'nos' ? 'nenhuma foto de vocês dois ainda.' : 'guarda aqui as fotos favoritas de ' + pNick + '.'} />}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 14 }}>
        {list.map((p, i) => (
          <button key={p.id} onClick={() => setView(p)} style={{ background: '#fff', padding: '8px 8px 10px', borderRadius: 10, border: 'none', boxShadow: 'inset 0 0 0 3px rgba(255,255,255,.8), 4px 4px 0 var(--alt)', display: 'flex', flexDirection: 'column', gap: 8, transform: tilts[i % 4], marginTop: i % 2 ? 14 : 0, color: 'var(--deep)' }}>
            <img src={p.data} alt={p.cap || 'foto'} style={{ width: '100%', height: 130, objectFit: 'cover', borderRadius: 8, border: '2px solid var(--alt)' }} />
            {p.cap && <span style={{ fontSize: 12, fontWeight: 600, textAlign: 'center' }}>{p.cap}</span>}
          </button>
        ))}
      </div>
      <button class="btn-dash" onClick={() => fileRef.current.click()}><Svg n="plus" w={16} /> colocar foto</button>
      <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={pick} />
      {up && (
        <Sheet title="nova foto" onClose={() => setUp(null)}>
          <img src={up.data} alt="" style={{ width: '100%', maxHeight: 320, objectFit: 'contain', borderRadius: 10, background: '#fff' }} />
          <label class="field">legenda (opcional)<input class="input" value={up.cap} maxLength={60} onInput={(e) => setUp({ ...up, cap: e.target.value })} placeholder="ex: aquele sorriso" /></label>
          <button class="btn" onClick={save} disabled={busy}>{busy ? 'guardando…' : 'guardar no álbum'}</button>
        </Sheet>
      )}
      {view && (
        <Sheet title={view.cap || 'foto'} onClose={() => setView(null)}>
          <img src={view.data} alt={view.cap || ''} style={{ width: '100%', borderRadius: 10 }} />
          {view.by === myId && <button class="link" style={{ color: '#B3123F' }} onClick={async () => { await D.delPhoto(view.id); setView(null); }}>apagar esta foto</button>}
        </Sheet>
      )}
    </>
  );
}

export function Lembrei({ ctx }) {
  const { couple, pId, pNick, love } = ctx;
  const [period, setPeriod] = useState('dia');
  const c = countStats((couple.counts || {})[pId]);
  const pv = { dia: [c.day, 'vezes hoje'], semana: [c.week, 'vezes nesta semana'], mes: [c.month, 'vezes neste mês'], ano: [c.year, 'vezes neste ano'] };
  const max = Math.max(1, ...c.bars);
  const today = dkey();
  const msgs = love.filter((l) => l.from === pId && l.day === today);
  return (
    <>
      <Seg items={[['dia', 'dia'], ['semana', 'semana'], ['mes', 'mês'], ['ano', 'ano']]} value={period} onPick={setPeriod} />
      <div class="soft" style={{ padding: 22, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center' }}>
        <span class="h" style={{ fontSize: 58, fontWeight: 600, lineHeight: 1, color: 'var(--strong)' }}>{pv[period][0]}</span>
        <span style={{ fontSize: 14, fontWeight: 600 }}>{pv[period][0] === 1 ? pv[period][1].replace('vezes', 'vez') : pv[period][1]}</span>
      </div>
      <div class="card-flat" style={{ padding: 18 }}>
        <span class="h" style={{ fontSize: 15, fontWeight: 600 }}>essa semana</span>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: 120, marginTop: 12, gap: 8 }}>
          {['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'].map((d, i) => (
            <div key={d} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 10, fontWeight: 600 }}>{c.bars[i] || ''}</span>
              <div style={{ width: '100%', borderRadius: '12px 12px 6px 6px', background: 'var(--accent)', height: Math.max(6, Math.round((c.bars[i] / max) * 80)) }} />
              <span style={{ fontSize: 11, fontWeight: 600 }}>{d}</span>
            </div>
          ))}
        </div>
      </div>
      <span class="h" style={{ fontSize: 17, fontWeight: 700 }}>recadinhos de hoje</span>
      {!msgs.length && <Empty icon={IC.thought} text={pNick + ' ainda não mandou recadinho hoje.'} />}
      {msgs.map((m) => (
        <div key={m.id} class="card-flat" style={{ display: 'flex', gap: 12, alignItems: 'flex-start', borderRadius: '10px 10px 10px 4px', padding: 14 }}>
          <Pix src={IC.thought} w={23} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ fontSize: 14, fontWeight: 700 }}>{m.text || 'lembrou de você'}</span>
            <span style={{ fontSize: 11, fontWeight: 600 }}>{fmtTime(m.at)}</span>
          </div>
        </div>
      ))}
    </>
  );
}
