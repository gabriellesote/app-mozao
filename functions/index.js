// functions/index.js
// roda no Firebase: quando algo novo chega no cantinho, avisa o celular do outro, mesmo com o app fechado
import { initializeApp } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';
import { setGlobalOptions } from 'firebase-functions/v2';
import { onDocumentCreated, onDocumentUpdated } from 'firebase-functions/v2/firestore';
import { avisoLove, avisosCouple, nick } from './avisos.js';

initializeApp();
setGlobalOptions({ region: 'southamerica-east1', maxInstances: 2 }); // no máximo 2 ao mesmo tempo: segura o custo
const db = getFirestore();

async function send(list) {
  for (const a of list) {
    const [to, from] = (await db.getAll(db.doc('users/' + a.to), db.doc('users/' + a.from))).map((d) => d.data());
    if (!to || !to.push) continue; // ainda não abriu a versão nova, ou saiu da conta
    try {
      await getMessaging().send({
        token: to.push, data: { tela: a.tela },
        notification: { title: a.title(nick(to, from)), body: a.body },
        android: { priority: 'high', notification: { channelId: 'carinho', icon: 'ic_stat_heart', color: '#9E3A63' } }
      });
    } catch (e) {
      // celular que desinstalou o app: esquece o endereço dele
      if (e.code === 'messaging/registration-token-not-registered') await db.doc('users/' + a.to).update({ push: FieldValue.delete() });
      else console.error('aviso não saiu', e.code);
    }
  }
}

export const recadinho = onDocumentCreated('couples/{cid}/love/{id}', async (e) => {
  const c = (await db.doc('couples/' + e.params.cid).get()).data();
  if (c) await send(avisoLove(e.data.data(), c.members || []));
});
export const cantinho = onDocumentUpdated('couples/{cid}', (e) => send(avisosCouple(e.data.before.data(), e.data.after.data())));
