// src/App.jsx
// decide qual tela mostrar e mantém os dados do casal sincronizados
import { useState, useEffect, useRef, useMemo } from 'preact/hooks';
import { Sky, Svg, Sheet } from './ui.jsx';
import Teclado from './Teclado.jsx';
import { Auth, Connect, Waiting, Celebrate } from './Entrada.jsx';
import Main from './Shell.jsx';
import * as D from './data.js';
import { resumoTreino } from './treinos.js';
import { applyPalette } from './theme.js';
import { appReady, checkUpdate, applyUpdate } from './updater.js';
import { isNative, setBicho, notifyNow, replaceScheduled, heartbeat, askNotifPermission, clearScheduled, startPush, pushActive } from './native.js';
import { agenda } from './agenda.js';
import { bichoDe } from './bichos.jsx';
import { APP_VERSION, NATIVE_VERSION } from './version.js';
import { firstName, dkey, nickOf } from './util.js';
import { lidaEm } from './humores.js';
import { contaProWidget, limpaWidget } from './widget.js';
import { SLOTS } from './screens/Config.jsx';

// estes o app já mostra na tela quando está aberto (mais abaixo); os outros ele mostra quando o aviso chega
const JA_AVISA = ['love', 'poke', 'letters', 'vales', 'resgate', 'rems'];

export default function App() {
  const [authUser, setAuthUser] = useState(undefined);
  const [me, setMe] = useState(undefined);
  const [couple, setCouple] = useState(undefined);
  const [partner, setPartner] = useState(null);
  const [love, setLove] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [treinos, setTreinos] = useState([]);
  // o que está numa cápsula ainda fechada não aparece no álbum, no histórico nem no resumo
  const hojeK = dkey(), visiveis = useMemo(() => photos.filter((p) => !p.abre || p.abre <= hojeK), [photos, hojeK]);
  const [toastMsg, setToastMsg] = useState('');
  const [upd, setUpd] = useState(null);
  const [updOpen, setUpdOpen] = useState(false);
  const [updProg, setUpdProg] = useState(-1);
  const [updErr, setUpdErr] = useState('');
  const [celebrated, setCelebrated] = useState(false);
  const toastT = useRef();
  const toast = (m) => { setToastMsg(m); clearTimeout(toastT.current); toastT.current = setTimeout(() => setToastMsg(''), 3200); };

  // atualização pelo ar
  const later = useRef(''); // versão que a pessoa deixou pra depois: não insiste até abrir o app de novo
  const checkNow = async (manual) => {
    const u = await checkUpdate();
    if (u) { setUpd(u); if (manual || later.current !== u.version) setUpdOpen(true); } else if (manual) toast('você já está na versão mais nova');
  };
  useEffect(() => {
    appReady();
    checkNow();
    if (!isNative) return;
    const onVis = () => { if (!document.hidden) checkNow(); };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const logged = useRef(false);
  useEffect(() => D.onAuth((u) => { setAuthUser(u); if (u) logged.current = true; else { limpaWidget(); if (logged.current) clearScheduled(); logged.current = false; setMe(null); setCouple(undefined); setPartner(null); } }), []);
  useEffect(() => {
    if (!authUser) return;
    setMe(undefined);
    return D.watchUser(authUser.uid, (u) => setMe(u));
  }, [authUser && authUser.uid]);
  useEffect(() => { if (me && me.palette) applyPalette(me.palette); }, [me && me.palette]);
  // "ele" no rosa de fábrica passa pro azul uma vez só; quem já escolheu uma cor fica com ela
  useEffect(() => { if (me && me.pronoun === 'ele' && me.palette === 'rosa' && !me.corEscolhida) D.updateMe({ palette: 'ceu', corEscolhida: true }); }, [me && me.pronoun, me && me.palette]);
  // avisos com o app fechado: guarda o endereço deste celular pro servidor saber pra onde mandar
  useEffect(() => { if (!me || !me.coupleId) return; return startPush((token) => { if (token !== me.push || me.avisoV !== NATIVE_VERSION) D.updateMe({ push: token, avisoV: NATIVE_VERSION }); }, (n) => { if (!JA_AVISA.includes((n.data || {}).tipo || 'love')) toast([(n.data || {}).titulo || n.title, (n.data || {}).corpo || n.body].filter(Boolean).join(': ')); }); }, [me && me.id, me && me.coupleId]);

  const cid = me && me.coupleId;
  useEffect(() => {
    if (!cid) { setCouple(null); return; }
    setCouple(undefined);
    D.setCouple(cid);
    // se o servidor recusar (cantinho acabou de nascer, conexão ruim), tenta de novo antes de desistir
    let u1, t, tries = 0;
    const watch = () => { u1 = D.watchCouple(cid, (c) => { tries = 0; setCouple(c); }, () => { if (++tries > 4) setCouple(null); else t = setTimeout(watch, 700 * tries); }); };
    watch();
    const u2 = D.watchLove(setLove);
    const u3 = D.watchPhotos(setPhotos), u4 = D.watchTreinos(setTreinos);
    return () => { clearTimeout(t); u1(); u2(); u3(); u4(); };
  }, [cid]);

  // voltou pro app depois de um tempo fora: refaz a conexão com o servidor
  useEffect(() => {
    let hiddenAt = 0;
    const onVis = () => {
      if (document.hidden) { hiddenAt = Date.now(); return; }
      if (hiddenAt && Date.now() - hiddenAt > 5000) D.reconnect();
      hiddenAt = 0;
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // esperando o outro digitar o código: além do aviso em tempo real, confere a cada 3 segundos
  const alone = !!(cid && couple && (couple.members || []).length < 2);
  useEffect(() => {
    if (!alone) return;
    let live = true, t;
    const check = async () => {
      if (!document.hidden) {
        try {
          const c = await Promise.race([D.fetchCouple(cid), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 6000))]);
          if (live && c && (c.members || []).length > 1) { setCouple(c); return; }
        } catch (e) { if (live) await D.reconnect(); }
      }
      if (live) t = setTimeout(check, 3000);
    };
    t = setTimeout(check, 3000);
    return () => { live = false; clearTimeout(t); };
  }, [alone, cid]);

  const pId = couple && couple.members ? couple.members.find((m) => m !== (me && me.id)) : null;
  useEffect(() => {
    if (!pId) { setPartner(null); return; }
    return D.watchUser(pId, setPartner);
  }, [pId]);

  // avisos: recados, cutucões, vales, cartas e lembretes que chegam do outro
  const seen = useRef(null);
  const pNick = me && partner ? (nickOf(me) || firstName(partner.name)) : 'seu amor';
  useEffect(() => {
    if (!me || !couple || !pId) return;
    const key = 'ganka-seen-' + me.id;
    const stored = seen.current || JSON.parse(localStorage.getItem(key) || 'null');
    const firstRun = !stored; // primeira vez neste celular: só marca tudo como visto, sem avisar
    const prev = stored || { love: Date.now(), poke: Date.now(), vales: {}, letters: {}, rems: {} };
    const next = { ...prev };
    const alert = (title, body, k) => { if (firstRun) return; if (document.hidden) { if (!pushActive()) notifyNow(title, body, k); } else toast(title + (body ? ': ' + body : '')); };
    const newLove = love.filter((l) => l.from === pId && l.at > prev.love);
    if (newLove.length) { const l = newLove[0]; alert(pNick + ' pensou em ti', l.text || 'lembrou de você agora', 'love' + l.at); next.love = Math.max(...newLove.map((x) => x.at)); }
    const pk = couple.poke;
    if (pk && pk.from === pId && pk.at > prev.poke) { next.poke = pk.at; if (Date.now() - pk.at < 120000) { heartbeat(); alert('tum-tum', pNick + ' te deu um cutucão', 'poke' + pk.at); } }
    Object.entries(couple.vales || {}).forEach(([id, v]) => {
      if (v.from === me.id && v.redeemedAt && !prev.vales[id]) { next.vales = { ...next.vales, [id]: 1 }; if (Date.now() - v.redeemedAt < 86400000) alert(pNick + ' resgatou um vale', v.title, 'vale' + id); }
      if (v.to === me.id && !prev.vales['n' + id]) { next.vales = { ...next.vales, ['n' + id]: 1 }; if (Date.now() - v.at < 86400000) alert('vale novo de ' + pNick, v.title, 'valen' + id); }
    });
    Object.entries(couple.letters || {}).forEach(([id, l]) => {
      if (l.to === me.id && !prev.letters[id]) { next.letters = { ...next.letters, [id]: 1 }; if (Date.now() - l.at < 86400000) alert(pNick + ' te escreveu uma carta', l.title, 'letter' + id); }
    });
    Object.entries(couple.letters || {}).forEach(([id, l]) => {
      const q = l.from === me.id && lidaEm(l);
      if (q && (prev.lidas || {})[id] !== q) { next.lidas = { ...next.lidas, [id]: q }; if (Date.now() - q < 7 * 86400000) alert(pNick + ' leu a sua carta até o fim', l.title, 'lida' + id); }
    });
    Object.entries(couple.rems || {}).forEach(([id, r]) => {
      if (r.auto === 'treino') return; // o próprio treino avisa, logo abaixo
      if (r.to === me.id && r.from !== me.id && !prev.rems[id]) { next.rems = { ...next.rems, [id]: 1 }; if (Date.now() - (r.at || 0) < 86400000) alert('lembrete de ' + pNick, r.text, 'remn' + id); }
    });
    treinos.forEach((t) => {
      if (t.by === pId && !t.troca && !(prev.treinos || {})[t.id]) { next.treinos = { ...next.treinos, [t.id]: 1 }; if (Date.now() - t.at < 86400000) alert(pNick + ' treinou', resumoTreino(t), 'treino' + t.id); }
    });
    // reações do outro às minhas fotos e respostas
    [...visiveis.filter((p) => p.by === me.id).map((p) => ['f' + p.id, p.reacoes, 'à sua lembrança', p.cap]), ...treinos.filter((t) => t.by === me.id).map((t) => ['t' + t.id, t.reacoes, 'ao seu treino', resumoTreino(t)]), ...Object.entries(couple.reacoes || {}).map(([k, r]) => ['p' + k, r, 'à sua resposta', ''])].forEach(([id, r, oque, txt]) => {
      const q = ((r || {})[pId] || {}).at;
      if (q && (prev.reac || {})[id] !== q) { next.reac = { ...next.reac, [id]: q }; if (Date.now() - q < 7 * 86400000) alert(pNick + ' reagiu ' + oque, txt, 'reac' + id); }
    });
    seen.current = next;
    localStorage.setItem(key, JSON.stringify(next));
  }, [love, couple, visiveis, treinos, pId, me && me.id]);

  // widget da tela inicial: com o app aberto, é ele quem conta a novidade
  useEffect(() => { contaProWidget(me, partner, couple); }, [me, partner, couple, hojeK]);

  // agenda notificações locais: lembretes pra mim e as do dia. Todas com o bichinho do par
  const par = partner ? bichoDe(partner) : null, cara = par ? par.b + par.c : '';
  setBicho(par);
  const [again, setAgain] = useState(0); // mudou a permissão: agenda tudo de novo
  useEffect(() => {
    if (!isNative || !me || !couple || !pId) return;
    const rems = Object.entries(couple.rems || {}).filter(([, r]) => r.to === me.id && !r.done).map(([id, r]) => {
      const [y, m, d] = r.date.split('-').map(Number), [hh, mm] = (r.time || '09:00').split(':').map(Number);
      return { key: id, title: 'lembrete' + (r.from === me.id ? '' : ' de ' + pNick), body: r.text, at: new Date(y, m - 1, d, hh, mm).getTime(), tela: 'lembretes' };
    });
    replaceScheduled('rems', rems);
  }, [couple && couple.rems, pId, pNick, cara, again]);
  // remédios, datas e cartas: só mexe na agenda do celular quando ela muda de verdade
  const plano = isNative && me && couple && partner ? JSON.stringify(agenda({ couple, me, partner, pId, pNick })) : '';
  useEffect(() => { if (plano) replaceScheduled('agenda', JSON.parse(plano)); }, [plano, cara, again]);
  useEffect(() => {
    if (!isNative || !me || !pId) return;
    const texts = {
      manha: ['bom dia!', 'tem pergunta nova no Ganka hoje'], almoco: ['hora do almoço', pNick + ' quer saber se você já comeu'],
      tarde: ['pausa da tarde', 'que tal mandar um “lembrei de você” pra ' + pNick + '?'], janta: ['resumo do dia', 'veja quantas vezes ' + pNick + ' lembrou de você hoje'],
      madrugada: ['segredinho', pNick + ' é muito sortudo(a) de ter você']
    };
    const list = SLOTS.filter((s) => ((me.notif || {})[s.id] || {}).on).map((s) => {
      const [hh, mm] = (((me.notif || {})[s.id] || {}).time || '08:00').split(':').map(Number);
      return { key: s.id, title: texts[s.id][0], body: texts[s.id][1], repeats: true, hour: hh, minute: mm, silent: s.id === 'madrugada', tela: { manha: 'pergunta', tarde: 'interagir', janta: 'lembrei' }[s.id] || 'home' };
    });
    askNotifPermission().then(() => replaceScheduled('daily', list));
  }, [me && JSON.stringify(me.notif), pId, pNick, cara, again]);

  const startUpdate = async () => {
    if (!upd) return;
    // link externo: o Capacitor abre no navegador do celular
    if (upd.needsApk) { window.location.href = upd.apkUrl || 'https://github.com/gabriellesote/app-mozao/releases/latest'; return; }
    setUpdProg(0); setUpdErr('');
    try { await applyUpdate(upd, setUpdProg); }
    catch (e) { setUpdProg(-1); setUpdErr(String((e && e.message) || e).slice(0, 200)); toast('não consegui baixar a atualização agora. Tenta de novo mais tarde'); }
  };

  // ------- qual tela -------
  let body;
  if (!D.configured) body = <NotConfigured />;
  else if (authUser === undefined || (authUser && me === undefined)) body = <Loading />;
  else if (!authUser) body = <Auth />;
  else if (!me) body = <Loading text="preparando sua conta…" />;
  else if (!me.coupleId) body = <Connect me={me} />;
  else if (couple === undefined) body = <Loading />;
  else if (!couple) body = <Connect me={me} />;
  else if ((couple.members || []).length < 2) body = <Waiting me={me} couple={couple} />;
  else if (!partner) body = <Loading />;
  else if (!celebrated && !localStorage.getItem('ganka-welcomed-' + me.id)) body = <Celebrate me={me} partner={partner} onDone={() => { localStorage.setItem('ganka-welcomed-' + me.id, '1'); setCelebrated(true); }} />;
  else body = <Main me={me} partner={partner} couple={couple} love={love} photos={visiveis} guardadas={photos} treinos={treinos} toast={toast}
    update={upd ? { version: upd.version, open: () => setUpdOpen(true) } : null} checkNow={() => checkNow(true)} reschedule={() => setAgain((n) => n + 1)} />;

  return (
    <>
      <Sky />
      <div class="screen scroll" style={{ zIndex: 1, display: 'flex', flexDirection: 'column' }}>{body}</div>
      <Teclado />
      {toastMsg && <div class="toast" role="status">{toastMsg}</div>}
      {upd && updOpen && (
        <Sheet title="versão nova do Ganka" onClose={() => { if (updProg < 0) { later.current = upd.version; setUpdOpen(false); } }}>
          <span style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.45 }}>
            {upd.needsApk ? 'essa versão (' + upd.version + ') muda uma parte do app que só dá pra trocar instalando o APK novo. Os seus dados continuam todos lá.'
              : 'tem a versão ' + upd.version + ' prontinha. Atualiza em poucos segundos, sem reinstalar, e nada se perde.'}
          </span>
          {upd.notes && <span class="card-flat" style={{ padding: 12, fontSize: 13, fontWeight: 500, lineHeight: 1.45, whiteSpace: 'pre-wrap' }}>{upd.notes}</span>}
          {updProg >= 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>baixando… {updProg}%</span>
              <div style={{ height: 10, borderRadius: 99, background: 'var(--soft)', overflow: 'hidden' }}><div style={{ height: '100%', width: updProg + '%', background: 'var(--strong)', transition: 'width .3s' }} /></div>
            </div>
          ) : (
            <>
              <button class="btn" onClick={startUpdate}>{upd.needsApk ? 'baixar o APK novo' : 'atualizar agora'}</button>
              <button class="link" onClick={() => { later.current = upd.version; setUpdOpen(false); }}>depois</button>
              {updErr && <span class="hint" style={{ textAlign: 'center', opacity: 0.7, userSelect: 'text' }}>detalhe do erro: {updErr}</span>}
            </>
          )}
        </Sheet>
      )}
    </>
  );
}

function Loading({ text }) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, minHeight: '100vh' }}>
      <span class="beat"><Svg n="heart" w={56} color="var(--strong)" /></span>
      <span style={{ fontSize: 14, fontWeight: 600 }}>{text || 'abrindo o cantinho…'}</span>
    </div>
  );
}

function NotConfigured() {
  return (
    <div class="wrap" style={{ flex: 1, minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: '0 28px', textAlign: 'center' }}>
      <span class="float"><Svg n="heart" w={80} color="var(--deep)" /></span>
      <h1 class="h" style={{ margin: 0, fontSize: 30 }}>Ganka</h1>
      <p style={{ margin: 0, fontSize: 15, fontWeight: 600, lineHeight: 1.5 }}>o app está instalado certinho! Falta só ligar o servidor que guarda os dados de vocês dois.</p>
      <p style={{ margin: 0, fontSize: 13, fontWeight: 500, lineHeight: 1.5 }}>quando ele estiver pronto, o app se atualiza sozinho: é só abrir de novo e tocar em “atualizar”.</p>
      <span style={{ fontSize: 12, fontWeight: 600 }}>versão {APP_VERSION}</span>
    </div>
  );
}
