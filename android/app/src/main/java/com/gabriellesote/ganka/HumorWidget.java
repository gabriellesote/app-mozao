// android/app/src/main/java/com/gabriellesote/ganka/HumorWidget.java
// Widget da tela inicial: o bichinho do par com a cara do humor de hoje, o nome do humor e, se tiver carta
// que combina, o botão que abre ela. O texto vai como imagem porque widget não aceita a letra do app.
package com.gabriellesote.ganka;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Typeface;
import android.os.Bundle;
import android.view.View;
import android.widget.RemoteViews;
import androidx.core.content.res.ResourcesCompat;
import org.json.JSONObject;

public class HumorWidget extends AppWidgetProvider {

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) desenhar(c, m, id);
        WidgetJob.ligar(c);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle tamanho) {
        desenhar(c, m, id);
    }

    @Override
    public void onDisabled(Context c) {
        WidgetJob.desligar(c);
    }

    private static int[] naTela(Context c) {
        return AppWidgetManager.getInstance(c).getAppWidgetIds(new ComponentName(c, HumorWidget.class));
    }

    static void desenharTodos(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        for (int id : naTela(c)) desenhar(c, m, id);
    }

    // usa a internet: nunca chamar na linha principal
    static void buscarEDesenhar(Context c) {
        if (naTela(c).length == 0) return;
        DadosWidget.buscar(c);
        desenharTodos(c); // mesmo sem internet: o dia pode ter virado
    }

    private static void desenhar(Context c, AppWidgetManager m, int id) {
        JSONObject dados = DadosWidget.ler(c), e = dados.optJSONObject("estado");
        boolean ligado = e != null;
        if (!ligado) e = new JSONObject();
        // o humor é o de hoje: o de ontem não vale mais
        boolean deHoje = DadosWidget.hoje().equals(e.optString("dia"));
        String humor = deHoje && e.has("humor") ? e.optString("humor") : null;
        JSONObject carta = humor == null ? null : e.optJSONObject("carta");
        String desenho = humor == null ? null : CartasDoHumor.noFeminino(humor), paleta = e.optString("paleta", "rosa");
        String texto = !ligado ? "abre o Ganka" : humor == null ? "sem humor hoje" : humor;

        Bundle o = m.getAppWidgetOptions(id);
        int w = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0), h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0);
        if (w <= 0) w = 160;
        if (h <= 0) h = 160;
        boolean deitado = w >= 220 && w > h * 1.35; // baixinho e largo: bichinho de um lado, texto do outro

        String[] tema = MascoteHumor.tema(paleta);
        RemoteViews v = new RemoteViews(c.getPackageName(), deitado ? R.layout.widget_humor_deitado : R.layout.widget_humor);
        v.setInt(R.id.widget_borda, "setColorFilter", MascoteHumor.cor(tema[3]));
        v.setInt(R.id.widget_fundo, "setColorFilter", MascoteHumor.cor(tema[5]));
        v.setImageViewBitmap(R.id.widget_bicho, imagem(MascoteHumor.desenhar(e.optString("bicho"), e.optString("cor"), desenho, paleta), 14));

        float dp = c.getResources().getDisplayMetrics().density;
        int cabe = Math.round((deitado ? w / 2f - 16 : w - 28) * dp);
        String[] icone = desenho == null ? null : DesenhosWidget.ICONES.get(desenho);
        v.setImageViewBitmap(R.id.widget_nome, linha(c, texto, humor == null ? 21 : 27, MascoteHumor.cor(tema[humor == null ? 6 : 0]), icone, paleta, cabe));

        v.setViewVisibility(R.id.widget_carta, carta == null ? View.GONE : View.VISIBLE);
        if (carta != null) {
            v.setInt(R.id.widget_carta_fundo, "setColorFilter", MascoteHumor.cor(tema[1]));
            v.setImageViewBitmap(R.id.widget_carta_texto, linha(c, "abrir a carta", 21, 0xFFFFFFFF, DesenhosWidget.ENVELOPE, paleta, cabe - Math.round(16 * dp)));
            v.setContentDescription(R.id.widget_carta, "abrir a carta: " + carta.optString("titulo"));
            v.setOnClickPendingIntent(R.id.widget_carta, abrir(c, carta.optString("id")));
        }
        v.setContentDescription(android.R.id.background, humor == null ? texto : "humor do seu amor: " + humor);
        v.setOnClickPendingIntent(android.R.id.background, abrir(c, null));
        m.updateAppWidget(id, v);
    }

    // carta: o mesmo formato de um aviso tocado, que o app já entende (AvisosService). null = só abre o app
    private static PendingIntent abrir(Context c, String carta) {
        Intent i = new Intent(c, MainActivity.class);
        if (carta == null) i.setAction(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        else {
            i.setAction("com.gabriellesote.ganka.CARTA").setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            i.putExtra("google.message_id", "widget").putExtra("tela", "cartas").putExtra("item", carta);
        }
        return PendingIntent.getActivity(c, carta == null ? 0 : 1, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    // ---------- imagens ----------
    // cada ponto do desenho vira um quadradinho de k x k, sem borrar
    private static Bitmap imagem(MascoteHumor.Desenho d, int k) {
        Bitmap b = Bitmap.createBitmap(d.w * k, d.h * k, Bitmap.Config.ARGB_8888);
        pintar(new Canvas(b), d, 0, 0, k);
        return b;
    }

    private static void pintar(Canvas t, MascoteHumor.Desenho d, float x0, float y0, int k) {
        Paint p = new Paint();
        for (int y = 0; y < d.h; y++) for (int x = 0; x < d.w; x++) if (d.px[y * d.w + x] != 0) {
            p.setColor(d.px[y * d.w + x]);
            t.drawRect(x0 + x * k, y0 + y * k, x0 + (x + 1) * k, y0 + (y + 1) * k, p);
        }
    }

    // ícone e texto lado a lado, com a letra do app. Se não couber, diminui
    private static Bitmap linha(Context c, String texto, float tamanho, int cor, String[] icone, String paleta, int cabe) {
        float dp = c.getResources().getDisplayMetrics().density;
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        Typeface letra = null;
        try {
            letra = ResourcesCompat.getFont(c, R.font.jersey10);
        } catch (RuntimeException e) {
            // sem a letra do app, vai a do celular
        }
        p.setTypeface(letra != null ? letra : Typeface.MONOSPACE);
        p.setColor(cor);
        p.setTextSize(tamanho * dp);
        MascoteHumor.Desenho d = icone == null ? null : MascoteHumor.icone(icone, paleta);
        int k = d == null ? 0 : Math.max(1, Math.round(tamanho * dp * 0.8f / Math.max(d.h, 9)));
        float vao = d == null ? 0 : d.w * k + 7 * dp;
        if (vao + p.measureText(texto) > cabe) p.setTextSize(Math.max(10 * dp, p.getTextSize() * (cabe - vao) / p.measureText(texto)));
        Paint.FontMetrics f = p.getFontMetrics();
        int alto = (int) Math.ceil(Math.max(f.descent - f.ascent, d == null ? 0 : d.h * k)), largo = (int) Math.ceil(vao + p.measureText(texto));
        Bitmap b = Bitmap.createBitmap(Math.max(1, largo), Math.max(1, alto), Bitmap.Config.ARGB_8888);
        Canvas t = new Canvas(b);
        if (d != null) pintar(t, d, 0, Math.round((alto - d.h * k) / 2f), k);
        t.drawText(texto, vao, (alto - f.ascent - f.descent) / 2f, p);
        return b;
    }
}
