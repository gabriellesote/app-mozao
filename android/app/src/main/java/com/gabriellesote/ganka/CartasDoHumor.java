// android/app/src/main/java/com/gabriellesote/ganka/CartasDoHumor.java
// Qual carta combina com o humor. É a mesma regra de cartasPara, em src/humores.js: mudou lá, muda aqui.
package com.gabriellesote.ganka;

import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;
import org.json.JSONArray;
import org.json.JSONObject;

final class CartasDoHumor {

    private CartasDoHumor() {}

    // "ansiosa" e "ansioso" são o mesmo humor
    private static String raiz(String h) {
        return h.toLowerCase(Locale.ROOT).replaceAll("[ao]$", "");
    }

    static boolean mesmoHumor(String a, String b) {
        return raiz(a).equals(raiz(b));
    }

    // o nome que os desenhos usam, ou null se for um humor que este APK ainda não conhece
    static String noFeminino(String humor) {
        for (String h : DesenhosWidget.HUMOR_F) if (mesmoHumor(h, humor)) return h;
        return null;
    }

    // carta antiga não tem humor marcado: vale o que o título diz
    private static List<String> humoresDaCarta(JSONObject carta) {
        List<String> l = new ArrayList<>();
        JSONArray marcados = carta.optJSONArray("humor");
        if (marcados != null) {
            for (int i = 0; i < marcados.length(); i++) l.add(marcados.optString(i));
            return l;
        }
        String titulo = carta.optString("title");
        for (String h : DesenhosWidget.HUMOR_F) {
            String[] pista = DesenhosWidget.PISTAS.get(h);
            String p = pista != null ? pista[0] : Pattern.quote(raiz(h)) + "[ao]?s?";
            if (Pattern.compile("(^|[^\\p{L}])(" + p + ")($|[^\\p{L}])", Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE).matcher(titulo).find()) l.add(h);
        }
        return l;
    }

    // a mais nova que já pode ser aberta: { id, titulo }, ou null
    static JSONObject para(JSONObject cartas, String quem, String humor, String hoje) {
        if (cartas == null || humor == null) return null;
        String id = null;
        JSONObject melhor = null;
        for (Iterator<String> i = cartas.keys(); i.hasNext(); ) {
            String k = i.next();
            JSONObject c = cartas.optJSONObject(k);
            if (c == null || !quem.equals(c.optString("to")) || c.optString("unlockAt").compareTo(hoje) > 0) continue;
            boolean combina = false;
            for (String h : humoresDaCarta(c)) combina |= mesmoHumor(h, humor);
            if (combina && (melhor == null || c.optLong("at") > melhor.optLong("at"))) {
                id = k;
                melhor = c;
            }
        }
        if (melhor == null) return null;
        try {
            return new JSONObject().put("id", id).put("titulo", melhor.optString("title"));
        } catch (org.json.JSONException e) {
            return null;
        }
    }
}
