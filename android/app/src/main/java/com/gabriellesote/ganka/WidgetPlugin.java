// android/app/src/main/java/com/gabriellesote/ganka/WidgetPlugin.java
// O app conta pro widget como o par está e com que login perguntar depois (src/widget.js).
package com.gabriellesote.ganka;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.IOException;
import org.json.JSONException;
import org.json.JSONObject;

@CapacitorPlugin(name = "Widget")
public class WidgetPlugin extends Plugin {

    @PluginMethod
    public void guardar(PluginCall call) {
        JSObject login = call.getObject("login"), estado = call.getObject("estado");
        if (login == null || estado == null) {
            call.reject("faltou o login ou o estado");
            return;
        }
        try {
            DadosWidget.gravar(getContext(), new JSONObject().put("login", login).put("estado", estado));
            HumorWidget.desenharTodos(getContext());
            call.resolve();
        } catch (IOException | JSONException e) {
            call.reject("não consegui guardar", e);
        }
    }

    // saiu da conta: o widget esquece tudo
    @PluginMethod
    public void limpar(PluginCall call) {
        DadosWidget.limpar(getContext());
        HumorWidget.desenharTodos(getContext());
        call.resolve();
    }
}
