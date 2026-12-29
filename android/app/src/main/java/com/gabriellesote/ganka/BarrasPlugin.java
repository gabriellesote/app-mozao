// android/app/src/main/java/com/gabriellesote/ganka/BarrasPlugin.java
// Pinta a faixa do relógio e a dos botões do Android com a cor do tema.
// Do Android 15 em diante as barras são transparentes e mostram o fundo da janela,
// então a cor vai no fundo; nos mais antigos, vai nas próprias barras.
package com.gabriellesote.ganka;

import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.ColorFilter;
import android.graphics.Paint;
import android.graphics.PixelFormat;
import android.graphics.Rect;
import android.graphics.drawable.Drawable;
import android.os.Build;
import android.view.View;
import android.view.Window;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "Barras")
public class BarrasPlugin extends Plugin {

    private static final String PREFS = "ganka-barras";

    @PluginMethod
    public void pintar(PluginCall call) {
        final int cima;
        final int baixo;
        try {
            cima = Color.parseColor(call.getString("cima", "#F6C3D2"));
            baixo = Color.parseColor(call.getString("baixo", "#FFF7FA"));
        } catch (IllegalArgumentException e) {
            call.reject("cor inválida");
            return;
        }
        getActivity().runOnUiThread(() -> {
            prefs(getActivity()).edit().putInt("cima", cima).putInt("baixo", baixo).apply();
            aplicar(getActivity(), cima, baixo);
            call.resolve();
        });
    }

    // O teclado do celular está aberto? Alguns aparelhos cobrem a tela com ele sem avisar o app.
    // sobra = quanto da tela do app ficou embaixo dele, na medida do CSS (src/keyboard.js)
    @PluginMethod
    public void teclado(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            View raiz = getActivity().getWindow().getDecorView(), web = getBridge().getWebView();
            WindowInsetsCompat i = ViewCompat.getRootWindowInsets(raiz);
            boolean aberto = i != null && i.isVisible(WindowInsetsCompat.Type.ime());
            int sobra = 0;
            if (aberto) {
                int[] p = new int[2];
                web.getLocationInWindow(p);
                int topo = raiz.getHeight() - i.getInsets(WindowInsetsCompat.Type.ime()).bottom;
                sobra = Math.max(0, Math.round((p[1] + web.getHeight() - topo) / getContext().getResources().getDisplayMetrics().density));
            }
            call.resolve(new JSObject().put("aberto", aberto).put("sobra", sobra));
        });
    }

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    // ao abrir o app: usa a última cor, antes mesmo da tela carregar
    static void aplicarSalva(Activity a) {
        SharedPreferences p = prefs(a);
        aplicar(a, p.getInt("cima", Color.parseColor("#F6C3D2")), p.getInt("baixo", Color.parseColor("#FFF7FA")));
    }

    @SuppressWarnings("deprecation")
    private static void aplicar(Activity a, int cima, int baixo) {
        Window w = a.getWindow();
        w.setBackgroundDrawable(new Fundo(cima, baixo));
        w.setStatusBarColor(cima);
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(w, w.getDecorView());
        c.setAppearanceLightStatusBars(true); // relógio e bateria escuros, pra ler no fundo claro
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            w.setNavigationBarColor(baixo);
            c.setAppearanceLightNavigationBars(true);
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            w.setStatusBarContrastEnforced(false);
            w.setNavigationBarContrastEnforced(false);
        }
    }

    // metade de cima de uma cor, metade de baixo de outra (o meio fica atrás do app)
    private static class Fundo extends Drawable {

        private final Paint cima = new Paint();
        private final Paint baixo = new Paint();

        Fundo(int corCima, int corBaixo) {
            cima.setColor(corCima);
            baixo.setColor(corBaixo);
        }

        @Override
        public void draw(Canvas canvas) {
            Rect b = getBounds();
            canvas.drawRect(b.left, b.top, b.right, b.centerY(), cima);
            canvas.drawRect(b.left, b.centerY(), b.right, b.bottom, baixo);
        }

        @Override
        public void setAlpha(int alpha) {}

        @Override
        public void setColorFilter(ColorFilter filter) {}

        @Override
        public int getOpacity() {
            return PixelFormat.OPAQUE;
        }
    }
}
