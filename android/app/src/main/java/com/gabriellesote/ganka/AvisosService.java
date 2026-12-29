// android/app/src/main/java/com/gabriellesote/ganka/AvisosService.java
// Monta a notificação que chega do outro com o bichinho dele. O servidor manda só os dados (servidor/Avisos.gs).
package com.gabriellesote.ganka;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Intent;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.os.Build;
import androidx.annotation.NonNull;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import com.capacitorjs.plugins.pushnotifications.MessagingService;
import com.google.firebase.messaging.RemoteMessage;
import java.util.Map;

public class AvisosService extends MessagingService {

    private static final String CANAL = "carinho";

    @Override
    public void onMessageReceived(@NonNull RemoteMessage msg) {
        Map<String, String> d = msg.getData();
        // o par mudou o humor: não vira notificação, só acerta o widget
        if ("humor".equals(d.get("tipo"))) {
            HumorWidget.buscarEDesenhar(this);
            return;
        }
        // com o app aberto na tela, quem mostra é ele
        if (MainActivity.naTela || !d.containsKey("titulo")) {
            super.onMessageReceived(msg);
            return;
        }
        mostrar(msg.getMessageId(), d);
        HumorWidget.buscarEDesenhar(this); // aproveita a visita: pode ser o registro do dia ou uma carta
    }

    private void mostrar(String id, Map<String, String> d) {
        NotificationManagerCompat nm = NotificationManagerCompat.from(this);
        if (!nm.areNotificationsEnabled()) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && nm.getNotificationChannel(CANAL) == null) {
            nm.createNotificationChannel(new NotificationChannel(CANAL, "recadinhos do seu amor", NotificationManager.IMPORTANCE_HIGH));
        }
        String mid = id != null ? id : String.valueOf(System.currentTimeMillis());

        // o mesmo formato que o plugin de push entende: tocar abre a tela certa
        Intent abrir = new Intent(this, MainActivity.class);
        abrir.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        abrir.putExtra("google.message_id", mid);
        abrir.putExtra("tela", d.get("tela"));
        PendingIntent toque = PendingIntent.getActivity(this, mid.hashCode(), abrir, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        int silhueta = desenho("ic_bicho_" + d.get("bicho"));
        int colorido = desenho("bicho_" + d.get("bicho") + "_" + d.get("cor"));
        String corpo = d.get("corpo");
        NotificationCompat.Builder n = new NotificationCompat.Builder(this, CANAL)
            .setSmallIcon(silhueta != 0 ? silhueta : R.drawable.ic_stat_heart)
            .setColor(Color.parseColor("#9E3A63"))
            .setContentTitle(d.get("titulo"))
            .setContentText(corpo)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(corpo))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setDefaults(NotificationCompat.DEFAULT_ALL)
            .setAutoCancel(true)
            .setContentIntent(toque);
        if (colorido != 0) n.setLargeIcon(BitmapFactory.decodeResource(getResources(), colorido));
        try {
            nm.notify(mid.hashCode(), n.build());
        } catch (SecurityException e) {
            // a permissão foi tirada nesse meio-tempo
        }
    }

    private int desenho(String nome) {
        return getResources().getIdentifier(nome, "drawable", getPackageName());
    }
}
