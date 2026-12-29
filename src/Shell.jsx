// src/Shell.jsx
// casca do app: menu de baixo, navegação e telas
import { useState, useEffect, useRef } from 'preact/hooks';
import { Svg, Avatar, Mascote } from './ui.jsx';
import { Px } from './regicons.jsx';
import { useBack, leaveApp, onOpenScreen } from './native.js';
import { firstName, nickOf } from './util.js';
import { irPara } from './alvo.js';
import { Home, Nos, Interagir } from './screens/Home.jsx';
import { Conquistas, Juntos, Vales } from './screens/Story.jsx';
import { Calendario, Registro, Lembretes, Pergunta } from './screens/Days.jsx';
import { Roleta, Lembrei } from './screens/Fun.jsx';
import { Album } from './screens/Album.jsx';
import { Cartas } from './screens/Cartas.jsx';
import { Treino } from './screens/Treino.jsx';
import { Retro, Capsula } from './screens/Memorias.jsx';
import { Perfil, Aparencia, Avisos } from './screens/Config.jsx';

const TABS = ['home', 'nos', 'interagir', 'calendario', 'perfil'];
const SCREENS = { home: Home, nos: Nos, interagir: Interagir, conquistas: Conquistas, juntos: Juntos, cartas: Cartas, vales: Vales, calendario: Calendario,
  registro: Registro, lembretes: Lembretes, pergunta: Pergunta, roleta: Roleta, album: Album, lembrei: Lembrei, perfil: Perfil, aparencia: Aparencia, avisos: Avisos, retro: Retro, capsula: Capsula, treino: Treino };

export default function Main({ me, partner, couple, love, photos, guardadas, treinos, toast, update, checkNow, reschedule }) {
  const [stack, setStack] = useState(['home']);
  const scrollRef = useRef();
  const pos = useRef({}); // onde cada tela estava rolada, pra voltar no mesmo lugar
  const goingBack = useRef(false);
  const screen = stack[stack.length - 1];
  const isTab = TABS.includes(screen);
  const tab = [...stack].reverse().find((s) => TABS.includes(s));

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
  // tocou numa notificação: abre a tela dela
  // treino e cápsula chegam como lembrete: se o mais novo pra mim é um deles, vai direto pra lá
  const rems = useRef(); rems.current = couple.rems;
  const certa = (s) => { const r = s === 'lembretes' && Object.values(rems.current || {}).filter((x) => x.to === me.id && x.from !== me.id).sort((x, y) => (y.at || 0) - (x.at || 0))[0]; return r && ['treino', 'capsula'].includes(r.auto) ? r.auto : s; };
  const [vez, setVez] = useState(0); // a carta do widget pode chegar com a tela de cartas já aberta: começa a tela de novo
  useEffect(() => onOpenScreen((s, item) => { if (!SCREENS[s]) return; if (item) { irPara(nav, s, item); setVez((n) => n + 1); } else nav(certa(s)); }), []);
  const back = () => { goingBack.current = true; setStack((st) => (st.length > 1 ? st.slice(0, -1) : st)); };

  // botão voltar do Android
  useBack(() => (stack.length > 1 ? back() : leaveApp()));

  const pName = firstName(partner && partner.name) || 'seu amor';
  const myName = firstName(me.name);
  const ctx = {
    me, partner, couple, love, photos, guardadas, treinos, toast, nav, back, update, checkNow, reschedule,
    myId: me.id, pId: partner ? partner.id : null,
    pName, myName,
    pNick: nickOf(me) || pName, // como EU chamo o outro
    meNick: nickOf(partner) || myName, // como o outro me chama
    pPron: partner && partner.pronoun === 'ele' ? 'ele' : 'ela'
  };
  ctx.nameOf = (id) => (id === me.id ? 'você' : pName);

  const titles = {
    home: 'oi, ' + ctx.meNick + '!', nos: 'nós dois', interagir: 'pra ' + ctx.pNick, calendario: 'nosso calendário', perfil: 'perfil',
    conquistas: 'conquistas', juntos: 'fazer juntos', album: 'nosso álbum', lembrei: 'lembrei de você', cartas: 'abra quando…',
    pergunta: 'pergunta do dia', vales: 'vale-presentes', roleta: 'roleta do date', lembretes: 'lembretes', registro: 'registrar o dia', avisos: 'notificações', aparencia: 'aparência', retro: 'resumo do mês', capsula: 'cápsula do tempo', treino: 'treinos'
  };
  const subs = {
    nos: 'o que é só de vocês', interagir: 'chega na hora no celular de ' + ctx.pNick,
    conquistas: 'a nossa história, troféu por troféu', juntos: 'cada uma vira uma mini conquista', album: 'as lembranças de vocês dois',
    lembrei: 'quantas vezes ' + ctx.pNick + ' pensou em ti', cartas: 'cartas pra hora certa',
    pergunta: 'cada um responde, depois vê a do outro', vales: 'dê e resgate vales um com o outro', roleta: 'não sabem aonde ir? gira!',
    lembretes: 'um cuidando do outro', aparencia: 'só muda no seu celular', retro: 'o que vocês viveram juntos', capsula: 'só abre no dia marcado', treino: 'cada um no seu ritmo, os dois juntos'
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
            <header style={{ position: 'relative', padding: 'calc(16px + var(--safe-top)) 20px 10px', minHeight: 'calc(74px + var(--safe-top))' }}>
              <h1 class="h" style={{ margin: 0, fontSize: 'min(30px, 8vw)', fontWeight: 600, lineHeight: 1.1, paddingRight: 84, overflowWrap: 'anywhere' }}>{titles[screen]}</h1>
              {subs[screen] && <p style={{ margin: '4px 0 0', fontSize: 14, paddingRight: 84 }}>{subs[screen]}</p>}
              <Mascote me={me} partner={partner} />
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
          <main style={{ padding: (isTab ? '2px' : '12px') + ' 18px 8px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Screen key={screen + vez} ctx={ctx} />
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
