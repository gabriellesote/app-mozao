// servidor/Avisos.gs
// Manda a notificação pro celular do outro, mesmo com o app fechado. Roda de graça no Google Apps Script.
//
// O app chama este endereço depois de gravar um recado, cutucão, carta, vale ou lembrete, e manda só o tipo,
// o número do item e o login de quem mandou. O texto do aviso sai do banco, lido com o login dessa pessoa:
// as regras do Firestore garantem que ninguém avisa (nem lê) um cantinho que não é o seu.
var PROJETO = 'ganka-baf2c';
var BANCO = 'https://firestore.googleapis.com/v1/projects/' + PROJETO + '/databases/(default)/documents/';
var ENVIO = 'https://fcm.googleapis.com/v1/projects/' + PROJETO + '/messages:send';
var POR_MINUTO = 40; // por pessoa

function doPost(e) {
  var r;
  try { r = avisar(JSON.parse(e.postData.contents)); } catch (x) { console.error(x && x.message); r = 'erro'; }
  return ContentService.createTextOutput(r);
}
function doGet() { return ContentService.createTextOutput('os avisos do Ganka estão ligados'); }

function avisar(p) {
  var campo = CAMPOS.hasOwnProperty(p.tipo) && CAMPOS[p.tipo], uid = quem(p.t);
  if (!campo || !/^\w{1,40}$/.test(uid) || !/^[\w-]{1,40}$/.test(String(p.id))) return 'pedido estranho';
  var cache = CacheService.getScriptCache(), item = 'i' + uid + p.tipo + p.id, minuto = 'm' + uid + Math.floor(Date.now() / 60000);
  if (cache.get(item)) return 'já avisei';
  var n = Number(cache.get(minuto) || 0);
  if (n >= POR_MINUTO) return 'calma';
  cache.put(minuto, String(n + 1), 120);

  // só funciona se o login for de verdade: quem confere é o Firestore
  var eu = ler('users/' + uid, ['name', 'coupleId'], p.t);
  if (!eu || !eu.coupleId) return 'sem cantinho';
  var c = ler('couples/' + eu.coupleId, ['members', campo === 'lastLove' || campo === 'poke' ? campo : campo + '.`' + p.id + '`'], p.t);
  var a = c && montar(p.tipo, String(p.id), uid, c);
  if (!a) return 'nada pra avisar';
  var par = ler('users/' + a.to, ['nicks', 'push'], p.t);
  if (!par || !par.push) return 'o outro celular ainda não está ligado';
  cache.put(item, '1', 21600);
  var s = enviar({
    token: par.push, data: { tela: a.tela },
    notification: { title: a.title(apelido(par, eu)), body: a.body },
    android: { priority: 'HIGH', ttl: p.tipo === 'poke' ? '3600s' : '604800s', notification: { channel_id: 'carinho', icon: 'ic_stat_heart', color: '#9E3A63' } }
  }, false);
  if (s.codigo !== 200) { cache.remove(item); console.error('aviso não saiu: ' + s.codigo + ' ' + s.texto.slice(0, 300)); return 'não saiu'; }
  return 'ok';
}

// ---------- o que cada aviso diz ----------
var CAMPOS = { love: 'lastLove', poke: 'poke', letters: 'letters', vales: 'vales', resgate: 'vales', rems: 'rems' };
function montar(tipo, id, uid, c) {
  var m = c.members || [], outro = m.filter(function (x) { return x !== uid; })[0], campo = CAMPOS[tipo];
  if (m.indexOf(uid) < 0 || !outro) return null;
  var v = campo === 'lastLove' || campo === 'poke' ? c[campo] : (c[campo] || {})[id];
  if (!v) return null;
  var de = tipo === 'resgate' ? v.to : v.from;
  if (de !== uid) return null;
  if ((tipo === 'love' || tipo === 'poke') && String(v.at) !== id) return null; // já veio um mais novo, que avisa por ele
  if (tipo === 'resgate' ? v.from !== outro || !v.redeemedAt : v.to && v.to !== outro) return null;
  var T = {
    love: [function (n) { return n + ' pensou em ti'; }, v.text || 'lembrou de você agora', 'lembrei'],
    poke: [function (n) { return 'tum-tum: ' + n; }, 'te deu um cutucão', 'interagir'],
    letters: [function (n) { return n + ' te escreveu uma carta'; }, v.title, 'cartas'],
    vales: [function (n) { return 'vale novo de ' + n; }, v.title, 'vales'],
    resgate: [function (n) { return n + ' resgatou um vale'; }, v.title, 'vales'],
    rems: [function (n) { return 'lembrete de ' + n; }, v.text, 'lembretes']
  }[tipo];
  return { to: outro, title: T[0], body: cortar(T[1]), tela: T[2] };
}
// como quem recebe chama quem mandou
function apelido(par, eu) { return (par.nicks || []).filter(String)[0] || String(eu.name || '').trim().split(/\s+/)[0] || 'seu amor'; }
function cortar(s) { s = String(s || '').trim(); return s.length > 140 ? s.slice(0, 139) + '…' : s; }

// ---------- banco ----------
function quem(t) {
  try { return JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(String(t).split('.')[1])).getDataAsString()).user_id || ''; } catch (e) { return ''; }
}
function ler(caminho, campos, t) {
  var q = campos.map(function (f) { return 'mask.fieldPaths=' + encodeURIComponent(f); }).join('&');
  var r = UrlFetchApp.fetch(BANCO + caminho + '?' + q, { headers: { Authorization: 'Bearer ' + t }, muteHttpExceptions: true });
  return r.getResponseCode() === 200 ? valor({ mapValue: JSON.parse(r.getContentText()) }) : null;
}
function valor(v) {
  if (v.mapValue) { var o = {}, f = v.mapValue.fields || {}; Object.keys(f).forEach(function (k) { o[k] = valor(f[k]); }); return o; }
  if (v.arrayValue) return (v.arrayValue.values || []).map(valor);
  if ('integerValue' in v) return Number(v.integerValue);
  if ('nullValue' in v) return null;
  return v[Object.keys(v)[0]];
}

// ---------- envio ----------
function enviar(msg, ensaio) {
  var chave = PropertiesService.getScriptProperties().getProperty('CHAVE'), h = {};
  if (chave) h.Authorization = 'Bearer ' + tokenDaChave(JSON.parse(chave));
  else { h.Authorization = 'Bearer ' + ScriptApp.getOAuthToken(); h['x-goog-user-project'] = PROJETO; }
  var r = UrlFetchApp.fetch(ENVIO, { method: 'post', contentType: 'application/json', headers: h, payload: JSON.stringify({ message: msg, validate_only: ensaio }), muteHttpExceptions: true });
  return { codigo: r.getResponseCode(), texto: r.getContentText() };
}
// plano B: só usado se existir a propriedade CHAVE (conta de serviço do Firebase)
function tokenDaChave(k) {
  var cache = CacheService.getScriptCache(), t = cache.get('token');
  if (t) return t;
  var agora = Math.floor(Date.now() / 1000), b = function (o) { return Utilities.base64EncodeWebSafe(typeof o === 'object' && !Array.isArray(o) ? JSON.stringify(o) : o).replace(/=+$/, ''); };
  var corpo = b({ alg: 'RS256', typ: 'JWT' }) + '.' + b({ iss: k.client_email, scope: 'https://www.googleapis.com/auth/firebase.messaging', aud: 'https://oauth2.googleapis.com/token', iat: agora, exp: agora + 3600 });
  var jwt = corpo + '.' + b(Utilities.computeRsaSha256Signature(corpo, k.private_key));
  t = JSON.parse(UrlFetchApp.fetch('https://oauth2.googleapis.com/token', { method: 'post', payload: { grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt } }).getContentText()).access_token;
  cache.put('token', t, 3000);
  return t;
}

// Rode esta função uma vez no editor: ela pede a autorização e diz se está tudo certo. Não manda nada pra ninguém.
function testar() {
  var s = enviar({ token: 'teste', notification: { title: 'teste' } }, true);
  // o endereço "teste" não existe: se o Firebase reclama só dele (400), a autorização está valendo
  if (s.codigo === 400 || s.codigo === 404) console.log('TUDO CERTO! Pode implantar.');
  else console.log('AINDA NÃO. Copie esta mensagem e mande pro Claude: ' + s.codigo + ' ' + s.texto);
}
