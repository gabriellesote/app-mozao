// src/screens/Album.jsx
// Nosso álbum: cada foto, GIF ou vídeo é um selo. Tocar abre o cartão-postal com a legenda e o carimbo da data.
import { useState, useRef, useEffect } from 'preact/hooks';
import { Svg, Pix, Seg, Sheet, Empty, Avatar } from '../ui.jsx';
import { Px } from '../regicons.jsx';
import { IC } from '../assets.js';
import * as D from '../data.js';
import { isNative } from '../native.js';
import { escolheNaGaleria, cancelaEscolha, deArquivo } from '../midia.js';
import { MON3 } from '../util.js';
import { useAlvo } from '../alvo.js';
import { Reacoes } from '../reacoes.jsx';

const relogio = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const dia = (ms) => { const d = new Date(ms); return d.getDate() + ' ' + MON3[d.getMonth()]; };

// ---------- vídeo com a cara do app ----------
const BLOCOS = 24;
export function Player({ src, capa, w, h }) {
  const v = useRef(), pega = useRef(false);
  const [on, setOn] = useState(false), [t, setT] = useState(0), [dur, setDur] = useState(0), [mudo, setMudo] = useState(false), [ruim, setRuim] = useState(false);
  useEffect(() => {
    let raf;
    const passo = () => { if (v.current && !pega.current) setT(v.current.currentTime); raf = requestAnimationFrame(passo); };
    if (on) raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
  }, [on]);
  useEffect(() => {
    const some = () => { if (document.hidden && v.current) v.current.pause(); };
    document.addEventListener('visibilitychange', some);
    return () => document.removeEventListener('visibilitychange', some);
  }, []);
  const toca = () => { const x = v.current; if (x.paused) x.play().catch(() => setRuim(true)); else x.pause(); };
  const cheio = dur ? Math.round((t / dur) * BLOCOS) : 0;
  return (
    <div class="player">
      <button class="tela" onClick={toca} aria-label={on ? 'Pausar vídeo' : 'Tocar vídeo'} style={{ aspectRatio: w && h ? w + ' / ' + h : undefined }}>
        <video ref={v} src={src} poster={capa} playsInline preload="metadata" muted={mudo}
          onLoadedMetadata={(e) => setDur(isFinite(e.target.duration) ? e.target.duration : 0)} onDurationChange={(e) => isFinite(e.target.duration) && setDur(e.target.duration)}
          onPlay={() => setOn(true)} onPause={() => setOn(false)} onEnded={(e) => { setOn(false); e.target.currentTime = 0; setT(0); }} onError={() => setRuim(true)} />
        {!on && !ruim && <span class="bolha"><Px n="tocar" w={30} /></span>}
        {ruim && <span class="aviso">este celular não conseguiu tocar o vídeo</span>}
      </button>
      <div class="fita">
        <button onClick={toca} aria-label={on ? 'Pausar' : 'Tocar'}><Px n={on ? 'pausar' : 'tocar'} w={20} /></button>
        <span class="trilho">
          {Array.from({ length: BLOCOS }, (_, i) => <i key={i} class={i < cheio ? 'on' : ''} />)}
          <input type="range" min="0" max={dur || 1} step="0.05" value={t} aria-label="Posição do vídeo" aria-valuetext={relogio(t) + ' de ' + relogio(dur)}
            onPointerDown={() => { pega.current = true; }} onPointerUp={() => { pega.current = false; }} onPointerCancel={() => { pega.current = false; }}
            onInput={(e) => { const x = +e.target.value; v.current.currentTime = x; setT(x); }} />
        </span>
        <span class="tempo">{relogio(on || t ? t : dur)}</span>
        <button onClick={() => setMudo(!mudo)} aria-label={mudo ? 'Ligar o som' : 'Tirar o som'} aria-pressed={mudo ? 'true' : 'false'}><Px n={mudo ? 'mudo' : 'som'} w={20} /></button>
      </div>
    </div>
  );
}

// ---------- o que está guardado, em tamanho grande ----------
export function Inteira({ p }) {
  const [src, setSrc] = useState(null), [pct, setPct] = useState(0), [err, setErr] = useState(''), [vez, setVez] = useState(0);
  useEffect(() => {
    if (!p.n) return; // foto antiga: já veio inteira
    let vivo = true, u;
    setErr('');
    D.fetchMidia(p, (x) => vivo && setPct(x)).then((b) => { if (vivo) { u = URL.createObjectURL(b); setSrc(u); } }).catch((e) => vivo && setErr(D.errMsg(e)));
    return () => { vivo = false; if (u) URL.revokeObjectURL(u); };
  }, [p.id, vez]);
  if (p.tipo === 'video' && src) return <Player src={src} capa={p.data} w={p.w} h={p.h} />;
  return (
    <span style={{ position: 'relative', display: 'block' }}>
      <img class="grande" src={(p.tipo !== 'video' && src) || p.data} alt={p.cap || 'foto'} width={p.w} height={p.h} />
      {p.n && !src && !err && <span class="baixando" role="status">{p.tipo === 'video' ? 'carregando o vídeo' : 'carregando'}{pct ? ' ' + pct + '%' : '…'}</span>}
      {err && <button class="baixando" onClick={() => setVez(vez + 1)}>{err}. Toca pra tentar de novo</button>}
    </span>
  );
}

const Carimbo = ({ at }) => {
  const d = new Date(at);
  return (
    <svg class="carimbo" viewBox="0 0 96 54" width="96" height="54" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="27" cy="27" r="24" /><circle cx="27" cy="27" r="19" stroke-dasharray="2 2.4" />
      {[14, 23, 32, 41].map((y) => <path key={y} d={`M54 ${y}q5 -5 10 0t10 0t10 0t10 0`} />)}
      <text x="27" y="27" text-anchor="middle" fill="currentColor" stroke="none" font-size="13">{d.getDate()} {MON3[d.getMonth()]}</text>
      <text x="27" y="39" text-anchor="middle" fill="currentColor" stroke="none" font-size="11">{d.getFullYear()}</text>
    </svg>
  );
};

const Selo = ({ p, i, quem, onOpen }) => (
  <button class="selo" onClick={onOpen} style={{ '--gira': [-1.6, 1.2, 0.8, -1][i % 4] + 'deg' }} aria-label={(p.tipo === 'video' ? 'vídeo' : p.tipo === 'gif' ? 'GIF' : 'foto') + (p.cap ? ': ' + p.cap : '') + ', ' + dia(p.at)}>
    <span class="picote">
      <span class="fig" style={{ aspectRatio: String(Math.min(1.35, Math.max(0.74, p.w && p.h ? p.w / p.h : 0.9))) }}>
        <img src={p.data} alt="" loading="lazy" />
        {p.tipo === 'video' && <span class="marca"><Px n="tocar" w={13} />{relogio(p.dur || 0)}</span>}
        {p.tipo === 'gif' && <span class="marca">GIF</span>}
      </span>
      {p.cap && <span class="cap">{p.cap}</span>}
      <span class="rod"><Avatar person={quem} size={22} />{dia(p.at)}</span>
    </span>
  </button>
);

export function Album({ ctx }) {
  const { photos, me, partner, myId, pId, pNick, pPron, toast } = ctx;
  const dele = pPron === 'ele' ? 'dele' : 'dela';
  const [tab, setTab] = useState('tudo');
  const [up, setUp] = useState(null); // { tipo, blob, capa, url, cap, de }
  const [pct, setPct] = useState(null); // preparando o arquivo escolhido
  const [envio, setEnvio] = useState(-1);
  const [ver, setVer] = useState(useAlvo('album')[0]);
  const fileRef = useRef(), vivo = useRef(true);
  useEffect(() => () => { vivo.current = false; }, []);
  useEffect(() => () => { if (up && up.url) URL.revokeObjectURL(up.url); }, [up && up.url]);

  const nossa = (p) => p.tab === 'nos';
  const list = photos.filter((p) => tab === 'tudo' || (tab === 'nos' ? nossa(p) : !nossa(p) && p.of === (tab === 'mim' ? myId : pId)));
  const at = ver ? list.findIndex((p) => p.id === ver) : -1, p = list[at];
  // duas colunas: o próximo selo entra na mais curta
  const col = [[], []], alto = [0, 0];
  list.forEach((x, i) => { const c = alto[0] <= alto[1] ? 0 : 1; col[c].push([x, i]); alto[c] += 1 / Math.min(1.35, Math.max(0.74, x.w && x.h ? x.w / x.h : 0.9)) + (x.cap ? 0.55 : 0.35); });

  const recebe = async (fn) => {
    try {
      const m = await fn();
      if (m && vivo.current) { setUp({ ...m, url: URL.createObjectURL(m.blob), cap: '', de: tab === 'nos' ? 'nos' : 'pessoa' }); if (m.cortado) toast('o vídeo era comprido: guardei o primeiro minuto'); }
    } catch (e) { toast(e.friendly || 'não consegui abrir esse arquivo'); }
    setPct(null);
  };
  const escolhe = () => (isNative ? recebe(() => escolheNaGaleria(setPct)) : fileRef.current.click());
  const doArquivo = (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) { setPct(0); recebe(() => deArquivo(f)); } };
  const save = async () => {
    setEnvio(0);
    try {
      await D.addMidia(up.blob, { data: up.capa, cap: up.cap.trim(), tab: up.de, of: up.de === 'nos' ? '' : pId, tipo: up.tipo, mime: up.mime, w: up.w, h: up.h, ...(up.dur ? { dur: Math.round(up.dur * 10) / 10 } : {}) }, setEnvio);
      if (vivo.current) { if (tab !== 'tudo') setTab(up.de === 'nos' ? 'nos' : 'pessoa'); setUp(null); }
    } catch (e) { toast(D.errMsg(e)); }
    setEnvio(-1);
  };
  const vazio = { tudo: 'o álbum de vocês começa aqui. Guarda a primeira lembrança.', pessoa: 'guarda aqui as fotos e vídeos favoritos de ' + pNick + '.', mim: 'o que ' + pNick + ' guardar de você aparece aqui.', nos: 'nada de vocês dois juntos ainda.' };

  return (
    <>
      <Seg items={[['tudo', 'tudo'], ['pessoa', dele], ['mim', 'de mim'], ['nos', 'da gente']]} value={tab} onPick={setTab} />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 40 }}>
        <span style={{ fontSize: 13 }}>{list.length ? list.length + (list.length === 1 ? ' lembrança' : ' lembranças') : ''}</span>
        <button class="chip" onClick={escolhe} disabled={pct !== null} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontWeight: 600 }}><Svg n="plus" w={12} /> guardar</button>
      </div>
      <input ref={fileRef} type="file" accept="image/*,video/*" style={{ display: 'none' }} onChange={doArquivo} />
      {!list.length && <Empty icon={IC.camera} text={vazio[tab]} />}
      <div class="selos">
        {col.map((c, n) => <div key={n}>{c.map(([x, i]) => <Selo key={x.id} p={x} i={i} quem={x.by === myId ? me : partner} onOpen={() => setVer(x.id)} />)}</div>)}
      </div>

      {pct !== null && (
        <Sheet title="preparando…" onClose={() => { cancelaEscolha(); }}>
          <span style={{ fontSize: 14, lineHeight: 1.45 }}>{pct ? 'deixando o vídeo no tamanho certo pra chegar rápido' : 'abrindo o que você escolheu'}</span>
          <span class="bar"><span style={{ width: pct + '%' }} /></span>
        </Sheet>
      )}
      {up && (
        <Sheet title="nova lembrança" onClose={() => { if (envio < 0) setUp(null); }}>
          <div class="previa">{up.tipo === 'video' ? <Player src={up.url} capa={up.capa} w={up.w} h={up.h} /> : <img class="grande" src={up.url} alt="" />}</div>
          <div class="field">quem aparece?<Seg items={[['pessoa', 'só ' + (pPron === 'ele' ? 'ele' : 'ela')], ['nos', 'nós dois']]} value={up.de} onPick={(de) => setUp({ ...up, de })} /></div>
          <label class="field">legenda (opcional)<input class="input" value={up.cap} maxLength={90} onInput={(e) => setUp({ ...up, cap: e.target.value })} placeholder="ex: aquele sorriso" /></label>
          {envio >= 0 && <span class="bar"><span style={{ width: envio + '%' }} /></span>}
          <button class="btn" onClick={save} disabled={envio >= 0}>{envio >= 0 ? 'guardando… ' + envio + '%' : 'guardar no álbum'}</button>
        </Sheet>
      )}
      {p && (
        <Sheet title={nossa(p) ? 'da gente' : p.of === myId ? 'de você' : 'de ' + pNick} onClose={() => setVer(null)}>
          <div class="postal" key={p.id}>
            <Inteira p={p} />
            <div class="verso">
              <Carimbo at={p.at} />
              {p.cap && <p class="hand">{p.cap}</p>}
              <span class="rod"><Avatar person={p.by === myId ? me : partner} size={26} />{p.by === myId ? 'você guardou' : pNick + ' guardou'}</span>
              <Reacoes key={'r' + p.id} mapa={p.reacoes} ctx={ctx} pode={p.by !== myId} onPick={(r) => D.reagir(p.id, r).catch((e) => toast(D.errMsg(e)))} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <button class="icon-btn" aria-label="Lembrança anterior" disabled={at < 1} onClick={() => setVer(list[at - 1].id)}><Svg n="back" w={12} /></button>
            {p.by === myId ? <button class="link" style={{ color: '#B3123F' }} onClick={async () => { setVer(null); try { await D.delMidia(p); } catch (e) { toast(D.errMsg(e)); } }}>apagar do álbum</button> : <span style={{ fontSize: 12.5 }}>{at + 1} de {list.length}</span>}
            <button class="icon-btn" aria-label="Próxima lembrança" disabled={at >= list.length - 1} onClick={() => setVer(list[at + 1].id)}><Svg n="next" w={12} /></button>
          </div>
        </Sheet>
      )}
    </>
  );
}
