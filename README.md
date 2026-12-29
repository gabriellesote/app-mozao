<!-- README.md -->
# Ganka

O cantinho de um casal: um app Android só, que cada um instala no próprio celular. Cada pessoa cria a sua conta, um cria o cantinho e manda um código, o outro digita, e a partir daí tudo que um faz aparece no celular do outro.

## Como funciona

- **App:** Preact + Vite (a interface) dentro do Capacitor 7 (o APK Android).
- **Servidor:** Firebase, no plano grátis. Login com e-mail e senha (Firebase Auth) e os dados do casal no Firestore. As regras em `firestore.rules` garantem que só as duas pessoas do cantinho leem e escrevem os dados dele.
- **Atualização sozinha:** o app usa o `@capgo/capacitor-updater`. Toda vez que abre, ele consulta `releases/latest/download/update.json` deste repositório. Se tiver versão nova, pergunta se pode atualizar, baixa o pacote e reinicia já na versão nova, sem reinstalar o APK. Só precisa de APK novo quando muda algo nativo (um plugin novo, por exemplo); nesse caso o próprio app avisa e abre o link do APK.
- **APK:** gerado pelo GitHub Actions (`.github/workflows/release.yml`) a cada push na `main` com versão nova no `package.json`.

## Instalar

Baixe o APK da última Release: https://github.com/gabriellesote/app-mozao/releases/latest/download/ganka.apk

No Android, permita "instalar apps desta fonte" quando ele pedir.

## Ligar o servidor (uma vez só)

1. Entre em https://console.firebase.google.com e crie um projeto (pode chamar de `ganka`; o Google Analytics pode ficar desligado).
2. **Authentication → Começar → E-mail/senha → Ativar.**
3. **Firestore Database → Criar banco de dados →** local `southamerica-east1 (São Paulo)` **→ modo de produção.**
4. **Firestore → Regras:** apague o que estiver lá, cole o conteúdo de `firestore.rules` e toque em **Publicar**.
5. **Configurações do projeto (engrenagem) → Seus apps → Web (`</>`)**: registre um app web e copie o objeto `firebaseConfig`.
6. Cole os valores em `src/firebase-config.js`, suba a versão no `package.json` e faça push. O app instalado se atualiza sozinho.

Os valores do `firebaseConfig` não são senha: o que protege os dados são as regras do passo 4.

## Publicar uma versão nova

1. Mude o código.
2. Suba a versão em `package.json` (ex.: `1.0.0` → `1.0.1`) e escreva na primeira linha de `NOVIDADES.txt` o que mudou (é o texto que aparece no aviso de atualização).
3. Se mexeu em algo nativo (plugin, permissão, ícone), suba também `NATIVE_VERSION` em `src/version.js`.
4. Push na `main`. O GitHub gera a Release e os celulares recebem o aviso de atualização na próxima vez que abrirem o app.

## Desenvolver

```bash
npm install
npm run dev            # abre no navegador
```

Pra testar sem o Firebase de verdade, use os emuladores:

```bash
npx firebase-tools emulators:start --project demo-mozao --only auth,firestore
VITE_EMU=127.0.0.1 npm run dev
node scripts/test-pair.mjs ela /tmp/par.json &   # teste do pareamento entre duas contas
node scripts/test-pair.mjs ele /tmp/par.json
node scripts/test-pair.mjs intruso /tmp/par.json
```

## Sobre a chave de assinatura

A chave que assina o APK não fica no repositório. O GitHub Actions lê dois *Secrets* do repositório (Settings → Secrets and variables → Actions):

- `GANKA_KEYSTORE_B64`: o arquivo `.jks` em base64
- `GANKA_STORE_PASSWORD`: a senha dele

Com eles, todo APK sai com a mesma chave e instala por cima do anterior. Sem eles, cada build usa uma chave temporária: o app continua se atualizando sozinho pelo ar, mas um APK novo só instala depois de desinstalar o antigo (os dados ficam no servidor, nada se perde).

## Widget do humor

Mostra o bichinho do par com a cara do humor de hoje. Com o app aberto, quem conta a novidade é `src/widget.js`; com ele fechado, o celular lê o Firestore sozinho quando chega um aviso silencioso (`humor`, em `servidor/Avisos.gs`) e também a cada 15 minutos. O widget só lê, nunca grava.

Os desenhos vêm do app: mudou bichinho, cor, tema ou humor, rode `node scripts/gera-widget.mjs`. A expressão de cada humor fica em `MascoteHumor.java`.

## Avisos com o app fechado

Quem avisa é o Firebase Cloud Messaging (grátis). Como o plano sem cartão do Firebase não roda código, quem manda o aviso é um script do Google Apps Script, em `servidor/`. O app chama o script depois de gravar algo novo; o script lê o item com o login de quem mandou e avisa o outro celular. Nenhuma chave fica no repositório.

1. No console do Firebase, registre um app **Android** com o pacote `com.gabriellesote.ganka` e salve o `google-services.json` em `android/app/`.
2. Em https://script.google.com, com a conta dona do Firebase, crie um projeto e cole `servidor/Avisos.gs` e `servidor/appsscript.json`.
3. Rode a função `testar`, autorize e veja se aparece "TUDO CERTO".
4. **Implantar → Nova implantação → App da Web** (executar como você, acesso de qualquer pessoa) e copie o endereço.
5. Cole em `AVISOS_URL`, em `src/version.js`, e publique uma versão nova.
