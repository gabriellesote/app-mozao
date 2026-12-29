package com.gabriellesote.ganka;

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
        registerPlugin(BarrasPlugin.class);
        registerPlugin(MidiaPlugin.class);
        super.onCreate(savedInstanceState);
        BarrasPlugin.aplicarSalva(this);
    }
}
