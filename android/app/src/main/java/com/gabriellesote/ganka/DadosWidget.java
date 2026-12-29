// android/app/src/main/java/com/gabriellesote/ganka/DadosWidget.java
// O que o widget sabe: { login, estado }. O app entrega os dois quando está aberto (src/widget.js); com o app fechado,
// o estado novo vem direto do Firestore, com o login da própria pessoa. Aqui só se lê do banco, nunca se grava.
// O arquivo fica na pasta do app que não entra no backup do Google.
package com.gabriellesote.ganka;

import android.content.Context;
import android.util.AtomicFile;
import android.util.Log;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Iterator;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

final class DadosWidget {

    private DadosWidget() {}

    private static AtomicFile arquivo(Context c) {
        return new AtomicFile(new File(c.getNoBackupFilesDir(), "widget.json"));
    }

    static synchronized JSONObject ler(Context c) {
        try {
            return new JSONObject(new String(arquivo(c).readFully(), StandardCharsets.UTF_8));
        } catch (IOException | JSONException e) {
            return new JSONObject(); // ainda não tem nada
        }
    }

    static synchronized void gravar(Context c, JSONObject d) throws IOException {
        AtomicFile a = arquivo(c);
        FileOutputStream o = a.startWrite();
        try {
            o.write(d.toString().getBytes(StandardCharsets.UTF_8));
            a.finishWrite(o);
        } catch (IOException e) {
            a.failWrite(o);
            throw e;
        }
    }

    static synchronized void limpar(Context c) {
        arquivo(c).delete();
    }

    static String hoje() {
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
    }

    // ---------- banco ----------
    // pergunta pro servidor como o par está. Demora: nunca chamar na linha principal
    static boolean buscar(Context c) {
        try {
            JSONObject login = ler(c).optJSONObject("login");
            if (login == null) return false;
            String dia = hoje(), par = login.getString("par"), eu = login.getString("eu");
            String token = new JSONObject(
                pedir(login.getString("urlLogin"), "application/x-www-form-urlencoded", null, "grant_type=refresh_token&refresh_token=" + URLEncoder.encode(login.getString("token"), "UTF-8"))
            ).getString("id_token");

            String banco = login.getString("urlBanco"), nome = banco.substring(banco.indexOf("/projects/") + 1);
            String casal = nome + "/couples/" + login.getString("canto");
            JSONObject pedido = new JSONObject()
                .put("documents", new JSONArray().put(nome + "/users/" + eu).put(nome + "/users/" + par).put(casal))
                .put("mask", new JSONObject().put("fieldPaths", new JSONArray().put("palette").put("avatar").put("pronoun").put("letters").put("logs.`" + dia + "`.`" + par + "`.humor")));
            JSONArray r = new JSONArray(pedir(banco + ":batchGet", "application/json", token, pedido.toString()));

            JSONObject mim = null, outro = null, canto = null;
            for (int i = 0; i < r.length(); i++) {
                JSONObject doc = r.getJSONObject(i).optJSONObject("found");
                if (doc == null) continue;
                String quem = doc.getString("name");
                JSONObject v = campos(doc.optJSONObject("fields"));
                if (quem.equals(casal)) canto = v;
                else if (quem.endsWith("/" + eu)) mim = v;
                else outro = v;
            }
            if (mim == null || outro == null || canto == null) return false;
            JSONObject estado = montar(mim, outro, canto, par, dia);

            synchronized (DadosWidget.class) {
                // saiu da conta ou trocou de login enquanto a resposta não vinha: joga fora
                JSONObject agora = ler(c), l = agora.optJSONObject("login");
                if (l == null || !l.toString().equals(login.toString())) return false;
                gravar(c, agora.put("estado", estado));
            }
            return true;
        } catch (IOException | JSONException e) {
            Log.w("GankaWidget", "não consegui buscar o humor: " + e.getClass().getSimpleName());
            return false;
        }
    }

    // o mesmo formato que src/widget.js entrega
    static JSONObject montar(JSONObject mim, JSONObject outro, JSONObject canto, String par, String dia) throws JSONException {
        JSONObject logs = canto.optJSONObject("logs"), doDia = logs == null ? null : logs.optJSONObject(dia), dele = doDia == null ? null : doDia.optJSONObject(par);
        JSONArray marcados = dele == null ? null : dele.optJSONArray("humor");
        // vale o último que a pessoa marcou, como a carinha do calendário
        String humor = marcados == null || marcados.length() == 0 ? null : marcados.getString(marcados.length() - 1);
        JSONObject a = outro.optJSONObject("avatar");
        boolean ele = "ele".equals(outro.optString("pronoun"));
        // quem ainda não escolheu fica com o bichinho de sempre (src/bichos.jsx)
        boolean vale = a != null && DesenhosWidget.BICHOS.containsKey(a.optString("b")) && DesenhosWidget.CORES.containsKey(a.optString("c"));
        JSONObject e = new JSONObject()
            .put("dia", dia)
            .put("paleta", mim.optString("palette", "rosa"))
            .put("bicho", vale ? a.getString("b") : ele ? "urso" : "coelho")
            .put("cor", vale ? a.getString("c") : ele ? "caramelo" : "branco");
        if (humor != null) e.put("humor", humor);
        JSONObject carta = CartasDoHumor.para(canto.optJSONObject("letters"), par, humor, dia);
        if (carta != null) e.put("carta", carta);
        return e;
    }

    // o jeito do Firestore de escrever um valor vira JSON comum
    private static JSONObject campos(JSONObject f) throws JSONException {
        JSONObject o = new JSONObject();
        if (f != null) for (Iterator<String> i = f.keys(); i.hasNext(); ) {
            String k = i.next();
            Object v = valor(f.getJSONObject(k));
            if (v != null) o.put(k, v);
        }
        return o;
    }

    private static Object valor(JSONObject v) throws JSONException {
        if (v.has("mapValue")) return campos(v.getJSONObject("mapValue").optJSONObject("fields"));
        if (v.has("arrayValue")) {
            JSONArray l = v.getJSONObject("arrayValue").optJSONArray("values"), s = new JSONArray();
            for (int i = 0; l != null && i < l.length(); i++) s.put(valor(l.getJSONObject(i)));
            return s;
        }
        if (v.has("integerValue")) return v.getLong("integerValue");
        if (v.has("doubleValue")) return v.getDouble("doubleValue");
        if (v.has("booleanValue")) return v.getBoolean("booleanValue");
        return v.has("stringValue") ? v.getString("stringValue") : null;
    }

    private static String pedir(String url, String tipo, String token, String corpo) throws IOException {
        HttpURLConnection h = (HttpURLConnection) new URL(url).openConnection();
        try {
            h.setConnectTimeout(7000);
            h.setReadTimeout(8000);
            h.setDoOutput(true);
            h.setRequestProperty("Content-Type", tipo);
            if (token != null) h.setRequestProperty("Authorization", "Bearer " + token);
            try (OutputStream o = h.getOutputStream()) {
                o.write(corpo.getBytes(StandardCharsets.UTF_8));
            }
            if (h.getResponseCode() != 200) throw new IOException("resposta " + h.getResponseCode());
            try (InputStream i = h.getInputStream()) {
                ByteArrayOutputStream b = new ByteArrayOutputStream();
                byte[] p = new byte[16384];
                for (int n; (n = i.read(p)) > 0; ) b.write(p, 0, n);
                return b.toString("UTF-8");
            }
        } finally {
            h.disconnect();
        }
    }
}
