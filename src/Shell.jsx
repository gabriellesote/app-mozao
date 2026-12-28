// src/Shell.jsx
// casca do app: cabeçalho, menu de baixo, navegação e telas
import { useState, useEffect, useRef } from 'preact/hooks';
import { App as CapApp } from '@capacitor/app';
import { Svg, Pix } from './ui.jsx';
import { IC } from './assets.js';
import { isNative } from './native.js';
import { firstName } from './util.js';
import { Home, Interagir, Mais } from './screens/Home.jsx';
import { Conquistas, Juntos, Cartas, Vales } from './screens/Story.jsx';
import { Calendario, Registro, Lembretes, Pergunta } from './screens/Days.jsx';
import { Roleta, Album, Lembrei } from './screens/Fun.jsx';
import { Config } from './screens/Config.jsx';

const TABS = ['home', 'conquistas', 'interagir', 'calendario', 'mais'];

function rot(list, i, fallback) {
  const l = (list || []).filter(Boolean);
  return l.length ? l[i % l.length] : fallback;
}

export default function Main({ me, partner, couple, love, photos, toast, update, checkNow }) {
  const [stack, setStack] = useState(['home']);
  const [tick, setTick] = useState(0);
  const scrollRef = useRef();
  const screen = stack[stack.length - 1];

  useEffect(() => { const t = setInterval(() => setTick((x) => x + 1), 2600); return () => clearInterval(t); }, []);
  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = 0; }, [screen]);

  const nav = (s) => setStack((st) => (TABS.includes(s) ? (s === 'home' ? ['home'] : ['home', s]) : [...st, s]));
  const back = () => setStack((st) => (st.length > 1 ? st.slice(0, -1) : st));

  // botão voltar do Android
  const stackRef = useRef(stack);
  stackRef.current = stack;
  useEffect(() => {
    if (!isNative) return;
    const h = CapApp.addListener('backButton', () => {
      if (document.querySelector('.sheet-bg')) { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); return; }
      if (stackRef.current.length > 1) back(); else CapApp.minimizeApp();
    });
    return () => { h.then((x) => x.remove()); };
  }, []);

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
  const nameOf = (id) => (id === me.id ? 'você' : pName);
  ctx.nameOf = nameOf;

  const titles = {
    home: 'oi, ' + ctx.meNick + '!', interagir: 'pra ' + ctx.pNick, conquistas: 'conquistas', juntos: 'coisas pra fazer juntos',
    mais: 'mais carinhos', album: 'nosso álbum', lembrei: 'lembrei de você', config: 'configurações', cartas: 'abra quando…',
    pergunta: 'pergunta do dia', vales: 'vale-presentes', roleta: 'roleta do date', calendario: 'nosso calendário',
    lembretes: 'lembretes', registro: 'registrar o dia'
  };
  const subs = {
    home: '', interagir: 'tudo que você manda chega no celular de ' + ctx.pNick, conquistas: 'a nossa história, troféu por troféu',
    juntos: 'cada uma vira uma mini conquista', mais: 'tudo que é nosso, num lugar só', album: 'as fotos favoritas',
    lembrei: 'quantas vezes ' + ctx.pNick + ' pensou em ti', config: 'deixa o app com a sua cara', cartas: 'cartas pra hora certa',
    pergunta: 'cada um responde, depois vê a do outro', vales: 'dê e resgate vales um com o outro', roleta: 'não sabem aonde ir? gira!',
    calendario: 'datas especiais, dos dois, sempre juntas', lembretes: 'um cuidando do outro', registro: 'humor, corpo, remédios e vocês dois'
  };
  const SCREENS = { home: Home, interagir: Interagir, mais: Mais, conquistas: Conquistas, juntos: Juntos, cartas: Cartas, vales: Vales,
    calendario: Calendario, registro: Registro, lembretes: Lembretes, pergunta: Pergunta, roleta: Roleta, album: Album, lembrei: Lembrei, config: Config };
  const Screen = SCREENS[screen] || Home;
  const showBack = stack.length > 1 && !TABS.includes(screen);
  const tabOn = (t) => (t === 'mais' ? ['mais', 'cartas', 'vales', 'roleta', 'album', 'lembrei', 'juntos', 'lembretes', 'pergunta', 'config'].includes(screen) && stack[1] !== 'interagir' : t === 'calendario' ? ['calendario', 'registro'].includes(screen) : screen === t);
  const navBtn = (t, icon, label) => (
    <button key={t} onClick={() => nav(t)} aria-label={label} aria-current={tabOn(t) ? 'page' : undefined}
      style={{ width: 48, height: 48, border: 'none', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: tabOn(t) ? 'var(--soft)' : 'transparent', color: tabOn(t) ? 'var(--strong)' : 'var(--deep)' }}>
      <Svg n={icon} w={20} />
    </button>
  );

  return (
    <div class="screen" style={{ zIndex: 1 }}>
      <div class="scroll" ref={scrollRef}>
        <div class="wrap">
          <header style={{ position: 'relative', padding: 'calc(22px + var(--safe-top)) 22px 14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', minHeight: 44 }}>
              {showBack ? (
                <button onClick={back} aria-label="Voltar" class="btn-ghost sm" style={{ borderRadius: 99, padding: '0 16px 0 10px', gap: 4, background: 'var(--card)', color: 'var(--strong)' }}>
                  <Svg n="back" w={18} /> voltar
                </button>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Svg n="heart" w={26} color="var(--strong)" />
                  <span class="h" style={{ fontSize: 15, fontWeight: 600, letterSpacing: '.5px' }}>Ganka</span>
                </div>
              )}
              {!showBack && (
                <button aria-label="Configurações" onClick={() => nav('config')} style={{ width: 44, height: 44, borderRadius: '50%', border: '2px solid var(--alt)', background: 'var(--card)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                  <Pix src={IC.gear} w={23} />
                  {update && <span aria-label="atualização disponível" style={{ position: 'absolute', top: 2, right: 2, width: 10, height: 10, borderRadius: '50%', background: '#E0245E', border: '2px solid #fff' }} />}
                </button>
              )}
            </div>
            <h1 class="h" style={{ margin: '18px 0 4px', fontSize: 30, fontWeight: 600, lineHeight: 1.1, paddingRight: 86, overflowWrap: 'anywhere' }}>{titles[screen]}</h1>
            {subs[screen] && <p style={{ margin: 0, fontSize: 14, fontWeight: 600, paddingRight: 70 }}>{subs[screen]}</p>}
            <Cloud />
          </header>
          <main style={{ padding: '6px 20px 120px', display: 'flex', flexDirection: 'column', gap: screen === 'home' ? 14 : 18 }}>
            <Screen ctx={ctx} />
          </main>
        </div>
      </div>
      <nav aria-label="Menu" style={{ position: 'fixed', left: 12, right: 12, bottom: 'calc(14px + var(--safe-bottom))', maxWidth: 456, margin: '0 auto', height: 68, zIndex: 5,
        background: 'var(--card)', borderRadius: 10, border: '2px solid var(--alt)', display: 'flex', alignItems: 'center', justifyContent: 'space-around',
        boxShadow: 'inset 0 0 0 3px rgba(255,255,255,.8), 4px 4px 0 var(--alt)' }}>
        {navBtn('home', 'home', 'Início')}
        {navBtn('conquistas', 'cup', 'Conquistas')}
        <button onClick={() => nav('interagir')} aria-label="Interagir" style={{ width: 62, height: 62, marginTop: -30, border: '4px solid #fff', borderRadius: '50%', background: 'var(--strong)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '4px 4px 0 var(--deep)' }}>
          <Svg n="heart" w={28} color="#fff" />
        </button>
        {navBtn('calendario', 'cal', 'Calendário')}
        {navBtn('mais', 'grid', 'Mais')}
      </nav>
    </div>
  );
}

function Cloud() {
  const R = [[4,0,5,'E79AB3'],[3,1,1,'E79AB3'],[4,1,5,'FFFFFF'],[9,1,1,'E79AB3'],[11,1,4,'E79AB3'],[2,2,1,'E79AB3'],[3,2,7,'FFFFFF'],[10,2,1,'E79AB3'],[11,2,4,'FFFFFF'],[15,2,1,'E79AB3'],[1,3,2,'E79AB3'],[3,3,13,'FFFFFF'],[16,3,1,'E79AB3'],[0,4,1,'E79AB3'],[1,4,16,'FFFFFF'],[17,4,1,'E79AB3'],[0,5,1,'E79AB3'],[1,5,4,'FFFFFF'],[5,5,1,'4A2C3A'],[6,5,6,'FFFFFF'],[12,5,1,'4A2C3A'],[13,5,4,'FFFFFF'],[17,5,1,'E79AB3'],[0,6,1,'E79AB3'],[1,6,4,'FFFFFF'],[5,6,1,'4A2C3A'],[6,6,6,'FFFFFF'],[12,6,1,'4A2C3A'],[13,6,4,'FFFFFF'],[17,6,1,'E79AB3'],[0,7,1,'E79AB3'],[1,7,2,'FFFFFF'],[3,7,2,'F7A8BF'],[5,7,4,'FFFFFF'],[9,7,1,'D9577F'],[10,7,3,'FFFFFF'],[13,7,2,'F7A8BF'],[15,7,2,'FFFFFF'],[17,7,1,'E79AB3'],[0,8,1,'E79AB3'],[1,8,7,'FFFFFF'],[8,8,3,'D9577F'],[11,8,6,'FFFFFF'],[17,8,1,'E79AB3'],[1,9,1,'E79AB3'],[2,9,14,'FFFFFF'],[16,9,1,'E79AB3'],[2,10,14,'E79AB3'],[4,11,4,'E9DFF7'],[10,11,4,'E9DFF7']];
  return (
    <svg class="float" style={{ position: 'absolute', right: 22, top: 'calc(80px + var(--safe-top))', filter: 'drop-shadow(0 6px 0 rgba(231,154,179,.35))' }} width="72" height="48" viewBox="0 0 18 12" shape-rendering="crispEdges" aria-hidden="true">
      {R.map(([x, y, w, c], i) => <rect key={i} x={x} y={y} width={w} height="1" fill={'#' + c} />)}
    </svg>
  );
}
