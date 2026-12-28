// src/Shell.jsx
// casca do app: menu de baixo, navegação e telas
import { useState, useEffect, useRef } from 'preact/hooks';
import { Svg, Avatar } from './ui.jsx';
import { Px } from './regicons.jsx';
import { useBack, leaveApp } from './native.js';
import { firstName } from './util.js';
import { Home, Nos, Interagir } from './screens/Home.jsx';
import { Conquistas, Juntos, Cartas, Vales } from './screens/Story.jsx';
import { Calendario, Registro, Lembretes, Pergunta } from './screens/Days.jsx';
import { Roleta, Album, Lembrei } from './screens/Fun.jsx';
import { Perfil, Avisos } from './screens/Config.jsx';

const TABS = ['home', 'nos', 'interagir', 'calendario', 'perfil'];
const SCREENS = { home: Home, nos: Nos, interagir: Interagir, conquistas: Conquistas, juntos: Juntos, cartas: Cartas, vales: Vales, calendario: Calendario,
  registro: Registro, lembretes: Lembretes, pergunta: Pergunta, roleta: Roleta, album: Album, lembrei: Lembrei, perfil: Perfil, avisos: Avisos };

function rot(list, i, fallback) {
  const l = (list || []).filter(Boolean);
  return l.length ? l[i % l.length] : fallback;
}

export default function Main({ me, partner, couple, love, photos, toast, update, checkNow }) {
  const [stack, setStack] = useState(['home']);
  const [tick, setTick] = useState(0);
  const scrollRef = useRef();
  const pos = useRef({}); // onde cada tela estava rolada, pra voltar no mesmo lugar
  const goingBack = useRef(false);
  const screen = stack[stack.length - 1];
  const isTab = TABS.includes(screen);
  const tab = [...stack].reverse().find((s) => TABS.includes(s));

  useEffect(() => { const t = setInterval(() => setTick((x) => x + 1), 2600); return () => clearInterval(t); }, []);
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = goingBack.current ? pos.current[screen] || 0 : 0;
    goingBack.current = false;
  }, [screen]);

  const keep = () => { if (scrollRef.current) pos.current[screen] = scrollRef.current.scrollTop; };
  const nav = (s) => {
    keep();
    if (s === screen && scrollRef.current) scrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    setStack((st) => (TABS.includes(s) ? (s === 'home' ? ['home'] : ['home', s]) : st[st.length - 1] === s ? st : [...st, s]));
  };
  const back = () => { goingBack.current = true; setStack((st) => (st.length > 1 ? st.slice(0, -1) : st)); };

  // botão voltar do Android
  useBack(() => (stack.length > 1 ? back() : leaveApp()));

  const pName = firstName(partner && partner.name) || 'seu amor';
  const myName = firstName(me.name);
  const ctx = {
    me, partner, couple, love, photos, toast, nav, back, update, checkNow,
    myId: me.id, pId: partner ? partner.id : null,
    pName, myName,
    pNick: rot(me.nicks, tick, pName), // como EU chamo o outro
    meNick: rot(partner && partner.nicks, tick, myName), // como o outro me chama
    pPron: partner && partner.pronoun === 'ele' ? 'ele' : 'ela'
  };
  ctx.nameOf = (id) => (id === me.id ? 'você' : pName);

  const titles = {
    home: 'oi, ' + ctx.meNick + '!', nos: 'nós dois', interagir: 'pra ' + ctx.pNick, calendario: 'nosso calendário', perfil: 'perfil',
    conquistas: 'conquistas', juntos: 'fazer juntos', album: 'nosso álbum', lembrei: 'lembrei de você', cartas: 'abra quando…',
    pergunta: 'pergunta do dia', vales: 'vale-presentes', roleta: 'roleta do date', lembretes: 'lembretes', registro: 'registrar o dia', avisos: 'notificações'
  };
  const subs = {
    nos: 'o que é só de vocês', interagir: 'chega na hora no celular de ' + ctx.pNick,
    conquistas: 'a nossa história, troféu por troféu', juntos: 'cada uma vira uma mini conquista', album: 'as fotos favoritas',
    lembrei: 'quantas vezes ' + ctx.pNick + ' pensou em ti', cartas: 'cartas pra hora certa',
    pergunta: 'cada um responde, depois vê a do outro', vales: 'dê e resgate vales um com o outro', roleta: 'não sabem aonde ir? gira!',
    lembretes: 'um cuidando do outro'
  };
  const Screen = SCREENS[screen] || Home;
  const tabBtn = (t, icon, label, cls = '') => (
    <button key={t} class={'tab ' + cls + (tab === t ? ' on' : '')} onClick={() => nav(t)} aria-label={label} aria-current={tab === t ? 'page' : undefined}>
      <span class="ic">{icon}</span><span aria-hidden="true">{label}</span>
      {t === 'perfil' && update && <span class="dotnew" style={{ top: 6, right: '24%' }} aria-label="atualização disponível" />}
    </button>
  );

  return (
    <div class="screen" style={{ zIndex: 1 }}>
      <div class="scroll" ref={scrollRef}>
        <div class="wrap">
          {isTab ? (
            <header style={{ position: 'relative', padding: 'calc(20px + var(--safe-top)) 20px 12px', minHeight: 'calc(78px + var(--safe-top))' }}>
              <h1 class="h" style={{ margin: 0, fontSize: 'min(30px, 8vw)', fontWeight: 600, lineHeight: 1.1, paddingRight: 84, overflowWrap: 'anywhere' }}>{titles[screen]}</h1>
              {subs[screen] && <p style={{ margin: '4px 0 0', fontSize: 14, paddingRight: 84 }}>{subs[screen]}</p>}
              <Cloud />
            </header>
          ) : (
            <header class="topbar">
              <button onClick={back} aria-label="Voltar" class="icon-btn" style={{ background: 'var(--card)' }}><Svg n="back" w={13} /></button>
              <span style={{ minWidth: 0 }}>
                <h1 class="h" style={{ margin: 0, fontSize: 21, fontWeight: 600, lineHeight: 1.1 }}>{titles[screen]}</h1>
                {subs[screen] && <span style={{ fontSize: 12.5, lineHeight: 1.2, display: 'block' }}>{subs[screen]}</span>}
              </span>
            </header>
          )}
          <main style={{ padding: (isTab ? '4px' : '16px') + ' 18px 28px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Screen ctx={ctx} />
          </main>
        </div>
      </div>
      <nav class="tabs" aria-label="Menu"><div>
        {tabBtn('home', <Svg n="home" w={21} />, 'Início')}
        {tabBtn('nos', <Px n="duo" w={26} />, 'Nós')}
        {tabBtn('interagir', <Svg n="heart" w={21} />, 'Carinho', 'love')}
        {tabBtn('calendario', <Svg n="cal" w={20} />, 'Calendário')}
        {tabBtn('perfil', <Avatar person={me} size={28} />, 'Perfil')}
      </div></nav>
    </div>
  );
}

function Cloud() {
  const R = [[4,0,5,'E79AB3'],[3,1,1,'E79AB3'],[4,1,5,'FFFFFF'],[9,1,1,'E79AB3'],[11,1,4,'E79AB3'],[2,2,1,'E79AB3'],[3,2,7,'FFFFFF'],[10,2,1,'E79AB3'],[11,2,4,'FFFFFF'],[15,2,1,'E79AB3'],[1,3,2,'E79AB3'],[3,3,13,'FFFFFF'],[16,3,1,'E79AB3'],[0,4,1,'E79AB3'],[1,4,16,'FFFFFF'],[17,4,1,'E79AB3'],[0,5,1,'E79AB3'],[1,5,4,'FFFFFF'],[5,5,1,'4A2C3A'],[6,5,6,'FFFFFF'],[12,5,1,'4A2C3A'],[13,5,4,'FFFFFF'],[17,5,1,'E79AB3'],[0,6,1,'E79AB3'],[1,6,4,'FFFFFF'],[5,6,1,'4A2C3A'],[6,6,6,'FFFFFF'],[12,6,1,'4A2C3A'],[13,6,4,'FFFFFF'],[17,6,1,'E79AB3'],[0,7,1,'E79AB3'],[1,7,2,'FFFFFF'],[3,7,2,'F7A8BF'],[5,7,4,'FFFFFF'],[9,7,1,'D9577F'],[10,7,3,'FFFFFF'],[13,7,2,'F7A8BF'],[15,7,2,'FFFFFF'],[17,7,1,'E79AB3'],[0,8,1,'E79AB3'],[1,8,7,'FFFFFF'],[8,8,3,'D9577F'],[11,8,6,'FFFFFF'],[17,8,1,'E79AB3'],[1,9,1,'E79AB3'],[2,9,14,'FFFFFF'],[16,9,1,'E79AB3'],[2,10,14,'E79AB3'],[4,11,4,'E9DFF7'],[10,11,4,'E9DFF7']];
  return (
    <svg class="float" style={{ position: 'absolute', right: 20, top: 'calc(18px + var(--safe-top))', filter: 'drop-shadow(0 6px 0 rgba(231,154,179,.35))' }} width="72" height="48" viewBox="0 0 18 12" shape-rendering="crispEdges" aria-hidden="true">
      {R.map(([x, y, w, c], i) => <rect key={i} x={x} y={y} width={w} height="1" fill={'#' + c} />)}
    </svg>
  );
}
