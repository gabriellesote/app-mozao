// src/Entrada.jsx
// boas-vindas, login, cadastro, conexão por código e apelidinhos
import { useState, useEffect, useRef } from 'preact/hooks';
import { App as CapApp } from '@capacitor/app';
import { Svg, Pix, Avatar, DateInput, shrinkImage } from './ui.jsx';
import { IC } from './assets.js';
import * as D from './data.js';
import { share, copy, isNative } from './native.js';
import { firstName, parseDateBR, birthdayError } from './util.js';

function Top({ onBack, label }) {
  return (
    <div style={{ padding: 'calc(18px + var(--safe-top)) 22px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', minHeight: 62 }}>
      {onBack ? (
        <button onClick={onBack} aria-label="Voltar" class="btn-ghost sm" style={{ borderRadius: 99, padding: '0 16px 0 10px', gap: 4 }}>
          <Svg n="back" w={18} /> voltar
        </button>
      ) : <span />}
      <span style={{ fontSize: 12, fontWeight: 600 }}>{label || ''}</span>
    </div>
  );
}

const Page = ({ children, center }) => (
  <div class="in wrap" style={{ padding: '24px 22px calc(40px + var(--safe-bottom))', display: 'flex', flexDirection: 'column', gap: 16,
    ...(center ? { flex: 1, justifyContent: 'center', alignItems: 'center', textAlign: 'center' } : {}) }}>{children}</div>
);
const Title = ({ children }) => <h1 class="h" style={{ margin: 0, fontSize: 30, fontWeight: 700, lineHeight: 1.1 }}>{children}</h1>;
const Lead = ({ children }) => <p style={{ margin: '-4px 0 4px', fontSize: 14, fontWeight: 600, lineHeight: 1.45 }}>{children}</p>;
const HeartBig = ({ color = '#4A2C3A', w = 92 }) => <Svg n="heart" w={w} color={color} />;

// ---------- sem conta ----------
export function Auth() {
  const [step, setStep] = useState('welcome');
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const go = (s) => { setErr(''); setInfo(''); setStep(s); };

  const run = async (fn) => {
    setErr(''); setBusy(true);
    try { await fn(); } catch (e) { setErr(D.errMsg(e)); } finally { setBusy(false); }
  };

  if (step === 'welcome') return (
    <>
      <Top />
      <Page center>
        <div class="float" style={{ width: 150, height: 150, borderRadius: '50%', background: 'rgba(255,255,255,.7)', border: '1px solid #fff',
          boxShadow: '0 0 0 10px rgba(255,255,255,.45), 0 20px 40px -20px rgba(74,44,58,.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <HeartBig />
        </div>
        <h1 class="h" style={{ margin: '6px 0 0', fontSize: 36, fontWeight: 700 }}>Ganka</h1>
        <p style={{ margin: 0, fontSize: 15, fontWeight: 600, lineHeight: 1.45 }}>o cantinho de vocês dois, pra guardar a história e lembrar um do outro todo dia</p>
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 12, marginTop: 14 }}>
          <button class="btn" onClick={() => go('cadastro')}>criar minha conta</button>
          <button class="btn-ghost" onClick={() => go('login')}>já tenho conta</button>
        </div>
      </Page>
    </>
  );

  if (step === 'login') return (
    <>
      <Top onBack={() => go('welcome')} />
      <form class="in wrap" style={{ padding: '24px 22px 40px', display: 'flex', flexDirection: 'column', gap: 16 }}
        onSubmit={(e) => { e.preventDefault(); run(() => D.logIn(f.email, f.password)); }}>
        <Title>que bom te ver de novo</Title>
        <Lead>entra pra ver o que te espera hoje</Lead>
        <label class="field">e-mail<input class="input" type="email" autocomplete="email" value={f.email} onInput={set('email')} placeholder="seu@email.com" required /></label>
        <label class="field">senha<input class="input" type="password" autocomplete="current-password" value={f.password} onInput={set('password')} placeholder="••••••••" required /></label>
        <button type="button" class="link" style={{ alignSelf: 'flex-end' }} onClick={() => go('reset')}>esqueci a senha</button>
        {err && <div class="err" role="alert">{err}</div>}
        <button class="btn" disabled={busy}>{busy ? 'entrando…' : 'entrar'}</button>
      </form>
    </>
  );

  if (step === 'reset') return (
    <>
      <Top onBack={() => go('login')} />
      <form class="in wrap" style={{ padding: '24px 22px 40px', display: 'flex', flexDirection: 'column', gap: 16 }}
        onSubmit={(e) => { e.preventDefault(); run(async () => { await D.resetPassword(f.email); setInfo('pronto! Olha seu e-mail (e o spam) pra criar uma senha nova.'); }); }}>
        <Title>esqueceu a senha?</Title>
        <Lead>a gente manda um link pro seu e-mail pra você criar outra</Lead>
        <label class="field">e-mail<input class="input" type="email" value={f.email} onInput={set('email')} placeholder="seu@email.com" required /></label>
        {err && <div class="err" role="alert">{err}</div>}
        {info && <div class="ok" role="status">{info}</div>}
        <button class="btn" disabled={busy}>mandar link</button>
      </form>
    </>
  );

  return <SignUp onExit={() => go('welcome')} />;
}

// ---------- cadastro: uma coisa de cada vez ----------
const STEPS = ['nome', 'email', 'senha', 'sobre', 'foto'];

function SignUp({ onExit }) {
  const [i, setI] = useState(0);
  const [f, setF] = useState({ name: '', pronoun: '', email: '', password: '', confirm: '', birthday: '', cycles: null, photo: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const step = STEPS[i];
  const put = (k, v) => { setErr(''); setF((o) => ({ ...o, [k]: v })); };
  const set = (k) => (e) => put(k, e.target.value);
  const goTo = (n) => { setErr(''); setI(n); };
  const back = () => { if (busy) return; if (i > 0) goTo(i - 1); else onExit(); };

  // botão voltar do Android volta um passo em vez de sair do app
  const backRef = useRef(back);
  backRef.current = back;
  useEffect(() => {
    if (!isNative) return;
    const h = CapApp.addListener('backButton', () => backRef.current());
    return () => { h.then((x) => x.remove()); };
  }, []);

  const pickPhoto = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try { put('photo', await shrinkImage(file, 240, 0.8)); } catch (x) { setErr('não consegui abrir essa foto. Tenta outra'); }
  };

  const problem = () => {
    if (step === 'nome') return !f.name.trim() ? 'qual é o seu nome?' : !f.pronoun ? 'conta pra gente: “ela” ou “ele”?' : '';
    if (step === 'email') return /^\S+@\S+\.\S+$/.test(f.email.trim()) ? '' : 'esse e-mail não parece certo';
    if (step === 'senha') return f.password.length < 8 ? 'a senha precisa ter pelo menos 8 caracteres' : f.password !== f.confirm ? 'as duas senhas estão diferentes' : '';
    if (step === 'sobre') return birthdayError(f.birthday) || (f.cycles === null ? 'responde se você tem ciclos menstruais (dá pra mudar depois)' : '');
    return '';
  };
  const next = async (e) => {
    e.preventDefault();
    if (busy) return;
    const p = problem();
    if (p) return setErr(p);
    if (i < STEPS.length - 1) return goTo(i + 1);
    setErr(''); setBusy(true);
    try { await D.signUp({ ...f, birthday: parseDateBR(f.birthday) || '' }); }
    catch (x) {
      if (/email/.test((x && x.code) || '')) setI(STEPS.indexOf('email')); // problema no e-mail: volta pro passo dele
      setErr(D.errMsg(x));
    } finally { setBusy(false); }
  };

  const choice = (on) => ({ height: 50, borderRadius: 10, fontSize: 15, fontWeight: 600, border: on ? '2px solid var(--deep)' : '2px solid var(--alt)',
    background: on ? 'var(--strong)' : '#fff', color: on ? '#fff' : 'var(--deep)' });
  const pair = (k, opts) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 8 }}>
      {opts.map(([v, l]) => <button key={l} type="button" style={choice(f[k] === v)} aria-pressed={f[k] === v} onClick={() => put(k, v)}>{l}</button>)}
    </div>
  );

  return (
    <>
      <Top onBack={back} label={'passo ' + (i + 1) + ' de ' + STEPS.length} />
      <div class="wrap" aria-hidden="true" style={{ padding: '14px 22px 0', display: 'flex', gap: 6 }}>
        {STEPS.map((s, n) => <span key={s} style={{ flex: 1, height: 8, borderRadius: 2, background: n <= i ? 'var(--strong)' : '#fff', transition: 'background .3s' }} />)}
      </div>
      <form key={step} class="in wrap" noValidate style={{ padding: '22px 22px 40px', display: 'flex', flexDirection: 'column', gap: 16 }} onSubmit={next}>
        {step === 'nome' && (
          <>
            <Title>vamos te conhecer</Title>
            <Lead>cada um tem a sua conta, depois a gente conecta as duas</Lead>
            <label class="field">seu nome<input class="input" value={f.name} onInput={set('name')} placeholder="ex: Gabrielle" autocomplete="name" /></label>
            <div class="field">como prefere ser chamado(a) no app?{pair('pronoun', [['ela', 'ela'], ['ele', 'ele']])}</div>
          </>
        )}
        {step === 'email' && (
          <>
            <Title>qual é o seu e-mail?</Title>
            <Lead>é com ele que você entra no app</Lead>
            <label class="field">e-mail<input class="input" type="email" value={f.email} onInput={set('email')} placeholder="seu@email.com" autocomplete="email" autocapitalize="none" /></label>
          </>
        )}
        {step === 'senha' && (
          <>
            <Title>cria uma senha</Title>
            <label class="field">senha<input class="input" type="password" value={f.password} onInput={set('password')} placeholder="mínimo 8 caracteres" autocomplete="new-password" /></label>
            <label class="field">repete a senha<input class="input" type="password" value={f.confirm} onInput={set('confirm')} placeholder="igualzinha à de cima" autocomplete="new-password" /></label>
          </>
        )}
        {step === 'sobre' && (
          <>
            <Title>um pouquinho sobre você</Title>
            <label class="field">seu aniversário (opcional)
              <DateInput value={f.birthday} onValue={(v) => put('birthday', v)} />
              <span class="hint">fica marcado no calendário de vocês dois</span>
            </label>
            <div class="field">você tem ciclos menstruais?{pair('cycles', [[true, 'sim'], [false, 'não']])}
              <span class="hint">se sim, o registro de menstruação aparece no seu calendário. Dá pra mudar depois.</span>
            </div>
          </>
        )}
        {step === 'foto' && (
          <>
            <Title>quer colocar uma foto?</Title>
            <Lead>ela aparece pro outro no cutucão, nos recados e no calendário. Dá pra deixar pra depois.</Lead>
            <label aria-label="Escolher foto de perfil" style={{ width: 150, height: 150, alignSelf: 'center', margin: '8px 0', borderRadius: '50%', border: '3px solid var(--alt)', background: 'var(--soft)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', cursor: 'pointer' }}>
              {f.photo ? <img src={f.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Pix src={IC.camera} w={60} />}
              <input type="file" accept="image/*" onChange={pickPhoto} style={{ display: 'none' }} />
            </label>
          </>
        )}
        {err && <div class="err" role="alert">{err}</div>}
        <button class="btn" disabled={busy}>{busy ? 'criando…' : step === 'foto' ? (f.photo ? 'criar conta' : 'criar conta sem foto') : 'continuar'}</button>
      </form>
    </>
  );
}

// ---------- conta criada, falta conectar ----------
export function Connect({ me }) {
  const [step, setStep] = useState('choose');
  const [code, setCode] = useState('');
  const [inv, setInv] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const c = D.normCode(code);
    if (c.length !== 6) { setInv(null); return; }
    let live = true;
    D.peekInvite(c).then((i) => live && setInv(i || { missing: true })).catch(() => live && setInv(null));
    return () => { live = false; };
  }, [code]);

  const create = async () => {
    setBusy(true); setErr('');
    try { await D.createCouple(me.name); } catch (e) { setErr(D.errMsg(e)); }
    setBusy(false);
  };
  const join = async (e) => {
    e && e.preventDefault();
    setBusy(true); setErr('');
    try { await D.joinCouple(code); } catch (x) { setErr(D.errMsg(x)); }
    setBusy(false);
  };

  if (step === 'digitar') return (
    <>
      <Top onBack={() => setStep('choose')} label="falta só conectar" />
      <form class="in wrap" style={{ padding: '24px 22px 40px', display: 'flex', flexDirection: 'column', gap: 16 }} onSubmit={join}>
        <Title>digita o código que você recebeu</Title>
        <label class="field">código de convite
          <input class="input h" value={D.showCode(D.normCode(code)) || code} onInput={(e) => setCode(D.normCode(e.target.value))} placeholder="ABC·123"
            autocapitalize="characters" autocomplete="off" spellcheck={false}
            style={{ height: 76, textAlign: 'center', fontSize: 34, fontWeight: 700, letterSpacing: 6, textTransform: 'uppercase' }} />
        </label>
        {inv && !inv.missing && inv.valid && (
          <div class="soft" style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ width: 44, height: 44, flex: 'none', borderRadius: '50%', background: 'var(--strong)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span class="h" style={{ fontSize: 18, fontWeight: 700 }}>{(inv.creatorName || '?').charAt(0).toUpperCase()}</span>
            </span>
            <span style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.4 }}>convite de <strong>{firstName(inv.creatorName) || 'seu amor'}</strong> pra entrar no cantinho de vocês</span>
          </div>
        )}
        {inv && (inv.missing || !inv.valid) && <div class="err">esse código não está valendo. Confere as letras ou pede um novo.</div>}
        {err && <div class="err" role="alert">{err}</div>}
        <button class="btn" disabled={busy || D.normCode(code).length !== 6}>{busy ? 'conectando…' : 'conectar'}</button>
      </form>
    </>
  );

  return (
    <>
      <Top label="falta só conectar" />
      <Page>
        <Title>agora, conecta com o seu amor</Title>
        <Lead>um de vocês cria o cantinho e manda o código. O outro só digita.</Lead>
        <button onClick={create} disabled={busy} class="card" style={{ textAlign: 'left', padding: 18, display: 'flex', gap: 14, alignItems: 'center', color: 'var(--deep)' }}>
          <span style={{ width: 56, height: 56, flex: 'none', borderRadius: 10, background: 'var(--strong)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Svg n="heart" w={28} color="#fff" /></span>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <span class="h" style={{ fontSize: 18, fontWeight: 600 }}>{busy ? 'criando…' : 'criar o cantinho Ganka'}</span>
            <span style={{ fontSize: 13, fontWeight: 600 }}>gera um código pra mandar pro seu amor</span>
          </span>
        </button>
        <button onClick={() => setStep('digitar')} style={{ textAlign: 'left', borderRadius: 10, padding: 18, border: '2px solid var(--alt)', background: 'var(--soft)', display: 'flex', gap: 14, alignItems: 'center', color: 'var(--deep)' }}>
          <span style={{ width: 56, height: 56, flex: 'none', borderRadius: 10, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Pix src={IC.envHeart} w={32} /></span>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <span class="h" style={{ fontSize: 18, fontWeight: 600 }}>tenho um código</span>
            <span style={{ fontSize: 13, fontWeight: 600 }}>recebi o convite e quero entrar</span>
          </span>
        </button>
        {err && <div class="err" role="alert">{err}</div>}
        <button class="link" onClick={() => D.logOut()}>sair desta conta</button>
      </Page>
    </>
  );
}

// ---------- criou o cantinho e espera o outro ----------
export function Waiting({ me, couple }) {
  const [code, setCode] = useState(couple.inviteCode);
  const [inv, setInv] = useState(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => { setCode(couple.inviteCode); }, [couple.inviteCode]);
  useEffect(() => { if (code) D.peekInvite(code).then(setInv).catch(() => {}); }, [code]);
  const expired = inv && inv.expiresAt && inv.expiresAt.toMillis() < Date.now();
  const msg = 'Vem pro nosso cantinho no Ganka! Abre o app, toca em “tenho um código” e digita: ' + D.showCode(code);
  return (
    <>
      <Top label="falta só conectar" />
      <Page>
        <Title>seu código do cantinho</Title>
        <Lead>manda pro seu amor. Vale por 24 horas e só funciona uma vez.</Lead>
        <div style={{ background: 'var(--strong)', color: '#fff', borderRadius: 10, padding: '26px 18px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '.8px', textTransform: 'uppercase', color: 'rgba(255,255,255,.85)' }}>código de convite</span>
          <span class="h" style={{ fontSize: 44, fontWeight: 700, letterSpacing: 6, opacity: expired ? 0.4 : 1 }}>{D.showCode(code)}</span>
          {expired && <span style={{ fontSize: 13, fontWeight: 600 }}>esse venceu, gera outro aqui embaixo</span>}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 10 }}>
          <button class="btn sm" onClick={() => share(msg)}>mandar pro amor</button>
          <button class="btn-ghost sm" onClick={async () => { await copy(D.showCode(code)); setCopied(true); setTimeout(() => setCopied(false), 1800); }}>{copied ? 'copiado!' : 'copiar'}</button>
        </div>
        <div class="card-flat" style={{ padding: 18, display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ display: 'flex', gap: 5 }}>
            {['d1', 'd2', 'd3'].map((c) => <span key={c} class={c} style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--deep)' }} />)}
          </span>
          <span style={{ fontSize: 14, fontWeight: 600 }}>esperando seu amor digitar o código…</span>
        </div>
        <button class="btn-ghost sm" onClick={async () => setCode(await D.newInvite(couple.id, me.name))}>gerar um código novo</button>
        <button class="link" onClick={() => D.logOut()}>sair desta conta</button>
      </Page>
    </>
  );
}

// ---------- acabaram de conectar: festa + apelidinhos ----------
export function Celebrate({ me, partner, onDone }) {
  const [step, setStep] = useState('yay');
  const [nicks, setNicks] = useState(me.nicks || []);
  const [inp, setInp] = useState('');
  const pn = firstName(partner && partner.name) || 'seu amor';
  const add = () => { const v = inp.trim(); if (v && !nicks.includes(v)) setNicks([...nicks, v]); setInp(''); };
  const finish = async () => {
    const list = inp.trim() && !nicks.includes(inp.trim()) ? [...nicks, inp.trim()] : nicks;
    await D.updateMe({ nicks: list });
    onDone();
  };
  if (step === 'yay') return (
    <Page center>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <span class="mL"><Avatar person={me} size={96} ring /></span>
        <span class="pH" style={{ width: 58, height: 58, margin: '0 -14px', zIndex: 1, borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 10px rgba(0,0,0,.1)' }}><Svg n="heart" w={32} color="var(--deep)" /></span>
        <span class="mR"><Avatar person={partner} size={96} ring /></span>
      </div>
      <h1 class="h in" style={{ margin: 0, fontSize: 32, fontWeight: 700, lineHeight: 1.1, animationDelay: '.9s' }}>vocês estão conectados!</h1>
      <p class="in" style={{ margin: 0, fontSize: 15, fontWeight: 600, lineHeight: 1.45, animationDelay: '1s' }}>a partir de agora, cada recado, cutucão e conquista chega direitinho no celular de {pn}</p>
      <button class="btn in" style={{ width: '100%', marginTop: 8, animationDelay: '1.1s' }} onClick={() => setStep('nick')}>continuar</button>
    </Page>
  );
  return (
    <Page>
      <Title>como você chama {pn}?</Title>
      <p style={{ margin: '-4px 0 4px', fontSize: 14, fontWeight: 500, lineHeight: 1.45 }}>é assim que {pn} vai aparecer pra você no app: no início, nos recados e nas notificações. Pode ter mais de um, eles vão se revezando.</p>
      <form style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }} onSubmit={(e) => { e.preventDefault(); add(); }}>
        <label class="field" style={{ flex: 1 }}>apelidinho<input class="input" value={inp} onInput={(e) => setInp(e.target.value)} placeholder="ex: Nene" /></label>
        <button class="btn sm">adicionar</button>
      </form>
      <div class="chips">
        {nicks.map((n) => (
          <button key={n} class="chip" style={{ background: 'var(--card)' }} aria-label={'Remover ' + n} onClick={() => setNicks(nicks.filter((x) => x !== n))}>{n}<Svg n="x" w={10} /></button>
        ))}
      </div>
      <div class="card" style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase' }}>prévia da notificação</span>
        <span class="h" style={{ fontSize: 16, fontWeight: 700 }}>{(nicks[0] || inp.trim() || pn) + ' pensou em ti'}</span>
        <span style={{ fontSize: 13, fontWeight: 500 }}>“vi um gatinho e lembrei de você”</span>
      </div>
      <button class="btn" onClick={finish}>entrar no Ganka</button>
      <span style={{ fontSize: 12, fontWeight: 500, textAlign: 'center' }}>dá pra mudar depois nas configurações</span>
    </Page>
  );
}
