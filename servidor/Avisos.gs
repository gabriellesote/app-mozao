// servidor/Avisos.gs
// Manda a notificação pro celular do outro, mesmo com o app fechado. Roda de graça no Google Apps Script.
//
// O app chama este endereço depois de gravar algo que o outro gostaria de saber, e manda só o tipo,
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
  if (p.tipo === 'humor') return avisarWidget(p);
  var regra = TIPOS.hasOwnProperty(p.tipo) && TIPOS[p.tipo], uid = quem(p.t);
  if (!regra || !/^\w{1,40}$/.test(uid) || !/^[\w-]{1,40}$/.test(String(p.id))) return 'pedido estranho';
  var cache = CacheService.getScriptCache(), item = 'i' + uid + p.tipo + p.id, minuto = 'm' + uid + Math.floor(Date.now() / 60000);
  if (cache.get(item)) return 'já avisei';
  var n = Number(cache.get(minuto) || 0);
  if (n >= POR_MINUTO) return 'calma';
  cache.put(minuto, String(n + 1), 120);

  // só funciona se o login for de verdade: quem confere é o Firestore
  var eu = ler('users/' + uid, ['name', 'coupleId', 'avatar', 'pronoun'], p.t);
  if (!eu || !eu.coupleId) return 'sem cantinho';
  var id = String(p.id), canto = 'couples/' + eu.coupleId, foto = p.tipo === 'foto';
  var c = ler(canto, foto ? ['members'] : ['members', regra.um ? regra.campo : regra.campo + '.`' + id + '`'], p.t);
  if (c && foto) { c.photos = {}; c.photos[id] = ler(canto + '/photos/' + id, ['by', 'cap'], p.t); }
  var a = c && montar(p.tipo, id, uid, c);
  if (!a) return 'nada pra avisar';
  var par = ler('users/' + a.to, ['nicks', 'push', 'avisos', 'avisoV'], p.t);
  if (!par || !par.push) return 'o outro celular ainda não está ligado';
  if (regra.grupo && (par.avisos || {})[regra.grupo] === false) return 'o outro desligou este aviso';
  cache.put(item, '1', 21600);
  var t = a.title(apelido(par, eu)), b = bicho(eu), m = { token: par.push, data: { tela: a.tela, tipo: p.tipo }, android: { priority: 'HIGH', ttl: p.tipo === 'poke' ? '3600s' : '604800s' } };
  if (par.avisoV >= 5) { // o app do outro já sabe montar o aviso com o bichinho de quem mandou
    m.data.titulo = t; m.data.corpo = a.body; m.data.bicho = b.b; m.data.cor = b.c;
  } else {
    m.notification = { title: t, body: a.body };
    m.android.notification = { channel_id: 'carinho', icon: 'ic_stat_heart', color: '#9E3A63' };
  }
  var s = enviar(m, false);
  if (s.codigo !== 200) { cache.remove(item); console.error('aviso não saiu: ' + s.codigo + ' ' + s.texto.slice(0, 300)); return 'não saiu'; }
  return 'ok';
}

// O humor mudou: acorda o widget do outro, sem notificação e sem dizer qual é. O celular dele lê do banco com o login dele.
function avisarWidget(p) {
  var uid = quem(p.t);
  if (!/^\w{1,40}$/.test(uid)) return 'pedido estranho';
  var cache = CacheService.getScriptCache(), minuto = 'w' + uid + Math.floor(Date.now() / 60000), n = Number(cache.get(minuto) || 0);
  if (n >= 10) return 'calma';
  cache.put(minuto, String(n + 1), 120);
  var eu = ler('users/' + uid, ['coupleId'], p.t);
  if (!eu || !eu.coupleId) return 'sem cantinho';
  var c = ler('couples/' + eu.coupleId, ['members'], p.t), m = (c && c.members) || [];
  var outro = m.filter(function (x) { return x !== uid; })[0];
  if (m.indexOf(uid) < 0 || !outro) return 'nada pra avisar';
  var par = ler('users/' + outro, ['push', 'avisoV'], p.t);
  if (!par || !par.push || !(par.avisoV >= 7)) return 'o outro celular ainda não tem o widget';
  var s = enviar({ token: par.push, data: { tipo: 'humor' }, android: { priority: 'NORMAL', collapse_key: 'humor', ttl: '43200s' } }, false);
  if (s.codigo !== 200) { console.error('widget não avisado: ' + s.codigo + ' ' + s.texto.slice(0, 300)); return 'não saiu'; }
  return 'ok';
}

// ---------- o que cada aviso diz ----------
// campo: onde fica no banco. um: só existe um por vez, e o id é o horário. grupo: chave que o outro pode desligar.
// de: quem precisa ter feito (o servidor confere). vale: se o item está mesmo no estado avisado.
var TIPOS = {
  love: { campo: 'lastLove', um: true, grupo: 'recados', tela: 'lembrei', titulo: function (n) { return n + ' pensou em ti'; }, corpo: function (v) { return v.text || 'lembrou de você agora'; } },
  poke: { campo: 'poke', um: true, grupo: 'recados', tela: 'interagir', titulo: function (n) { return 'tum-tum: ' + n; }, corpo: function () { return 'te deu um cutucão'; } },
  letters: { campo: 'letters', grupo: 'mimos', tela: 'cartas', titulo: function (n) { return n + ' te escreveu uma carta'; }, corpo: titulo },
  vales: { campo: 'vales', grupo: 'mimos', tela: 'vales', titulo: function (n) { return 'vale novo de ' + n; }, corpo: titulo },
  resgate: { campo: 'vales', grupo: 'mimos', tela: 'vales', de: function (v) { return v.to; }, vale: function (v) { return v.redeemedAt; }, titulo: function (n) { return n + ' resgatou um vale'; }, corpo: titulo },
  rems: { campo: 'rems', tela: 'lembretes', titulo: function (n) { return 'lembrete de ' + n; }, corpo: function (v) { return v.text; } },
  // a resposta não aparece: só dá pra ver depois de responder também
  pergunta: { campo: 'answers', grupo: 'pergunta', tela: 'pergunta', de: function (v, uid) { return v[uid] ? uid : ''; }, titulo: function (n) { return n + ' respondeu a pergunta do dia'; }, corpo: function (v, outro) { return v[outro] ? 'agora dá pra ver as duas respostas' : 'responde a sua pra ver'; } },
  foto: { campo: 'photos', grupo: 'album', tela: 'album', de: por, titulo: function (n) { return n + ' guardou uma foto no álbum'; }, corpo: function (v) { return v.cap || 'vem ver'; } },
  conquista: { campo: 'ach', grupo: 'conquistas', tela: 'conquistas', de: por, vale: function (v) { return !v.locked; }, titulo: function () { return 'conquista desbloqueada!'; }, corpo: titulo },
  data: { campo: 'events', grupo: 'datas', tela: 'calendario', de: por, titulo: function (n) { return n + ' marcou uma data importante'; }, corpo: function (v) { return v.t; } },
  juntos: { campo: 'bucket', grupo: 'planos', tela: 'juntos', de: por, titulo: function (n) { return n + ' quer fazer isso com você'; }, corpo: titulo },
  feito: { campo: 'bucket', grupo: 'planos', tela: 'juntos', de: function (v, uid) { return uid; }, vale: function (v) { return v.done; }, titulo: function () { return 'mais uma que vocês fizeram juntos'; }, corpo: titulo },
  lugar: { campo: 'places', grupo: 'planos', tela: 'roleta', de: por, titulo: function (n) { return n + ' colocou um lugar na roleta'; }, corpo: function (v) { return v.name; } },
  // humor, corpo e ciclo são íntimos: o aviso não conta o que foi registrado
  dia: { campo: 'logs', grupo: 'dia', tela: 'calendario', de: function (v, uid) { return v[uid] || v.casal ? uid : ''; }, titulo: function (n) { return n + ' registrou o dia'; }, corpo: function () { return 'toca pra ver no calendário'; } }
};
function titulo(v) { return v.title; }
function por(v) { return v.by; }
function montar(tipo, id, uid, c) {
  var m = c.members || [], outro = m.filter(function (x) { return x !== uid; })[0], r = TIPOS[tipo];
  if (m.indexOf(uid) < 0 || !outro) return null;
  var v = r.um ? c[r.campo] : (c[r.campo] || {})[id];
  if (!v || (r.de ? r.de(v, uid) : v.from) !== uid) return null;
  if (r.um && String(v.at) !== id) return null; // já veio um mais novo, que avisa por ele
  if (tipo === 'resgate' ? v.from !== outro : !r.de && v.to && v.to !== outro) return null;
  if (r.vale && !r.vale(v)) return null;
  return { to: outro, title: r.titulo, body: cortar(r.corpo(v, outro)), tela: r.tela };
}
// como quem recebe chama quem mandou
function apelido(par, eu) { return (par.nicks || []).filter(String)[0] || String(eu.name || '').trim().split(/\s+/)[0] || 'seu amor'; }
// quem ainda não escolheu fica com o de sempre (igual a src/bichos.jsx)
function bicho(eu) { var a = eu.avatar; return a && a.b && a.c ? { b: String(a.b), c: String(a.c) } : eu.pronoun === 'ele' ? { b: 'urso', c: 'caramelo' } : { b: 'coelho', c: 'branco' }; }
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
