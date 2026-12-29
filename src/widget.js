// src/widget.js
// conta pro widget da tela inicial como o par está (WidgetPlugin.java). Só lê o que o app já tem, não grava nada no banco
import { registerPlugin } from '@capacitor/core';
import { isNative } from './native.js';
import { loginDoWidget } from './data.js';
import { bichoDe } from './bichos.jsx';
import { cartasPara } from './humores.js';
import { dkey } from './util.js';

const Widget = registerPlugin('Widget');

// o mesmo formato que DadosWidget.montar faz quando o app está fechado
export function estadoDoWidget(me, partner, couple, hoje) {
  const humor = ((((couple.logs || {})[hoje] || {})[partner.id] || {}).humor || []).slice(-1)[0]; // o último marcado, como no calendário
  const b = bichoDe(partner), carta = humor && cartasPara(couple, partner.id, [humor], hoje)[0];
  return { dia: hoje, paleta: me.palette || 'rosa', bicho: b.b, cor: b.c, ...(humor ? { humor } : {}), ...(carta ? { carta: { id: carta.id, titulo: carta.title } } : {}) };
}

let ultimo = '';
export function contaProWidget(me, partner, couple) {
  if (!isNative || !me || !partner || !couple) return;
  const d = { login: loginDoWidget(partner.id, couple.id), estado: estadoDoWidget(me, partner, couple, dkey()) }, s = JSON.stringify(d);
  if (s === ultimo) return;
  ultimo = s;
  Widget.guardar(d).catch(() => { ultimo = ''; });
}
export function limpaWidget() {
  ultimo = '';
  if (isNative) Widget.limpar().catch(() => {});
}
