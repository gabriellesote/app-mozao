// android/app/src/main/java/com/gabriellesote/ganka/MainActivity.java
package com.gabriellesote.ganka;

import android.content.Intent;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    // o app está aberto na frente da pessoa? (AvisosService.java)
    static volatile boolean naTela = false;

    @Override
    public void onResume() {
        super.onResume();
        naTela = true;
    }

    @Override
    public void onPause() {
        naTela = false;
        super.onPause();
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // o Android fechou o app e está trazendo de volta: o aviso ou a carta do widget que abriu ele antes já foi visto
        boolean voltando = savedInstanceState != null || (getIntent().getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0;
        if (voltando) getIntent().removeExtra("google.message_id");
        registerPlugin(BarrasPlugin.class);
        registerPlugin(MidiaPlugin.class);
        registerPlugin(WidgetPlugin.class);
        super.onCreate(savedInstanceState);
        BarrasPlugin.aplicarSalva(this);
    }
}
