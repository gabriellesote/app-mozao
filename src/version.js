// src/version.js
// APP_VERSION vem do package.json (atualizações pelo ar).
// NATIVE_VERSION só sobe quando muda algo nativo (plugin novo, permissão): aí precisa de APK novo.
export const APP_VERSION = __APP_VERSION__;
export const NATIVE_VERSION = 6;
// liga os avisos com o app fechado. Só pode ser true com android/app/google-services.json no repositório:
// sem ele, registrar o celular no Firebase derruba o app.
export const PUSH = true;
// endereço do servidor de avisos (servidor/Avisos.gs). Vazio = avisos só com o app aberto
export const AVISOS_URL = 'https://script.google.com/macros/s/AKfycbyCMH7OIV3woIVEb_bcWltAJbkGhhNviKB9Hi9YL70CT7hOgT3UPX-yX4nxXzumWsehqw/exec';
export const REPO = 'gabriellesote/app-mozao';
