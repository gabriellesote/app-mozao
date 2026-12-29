// android/app/src/main/java/com/gabriellesote/ganka/MidiaPlugin.java
// Escolhe foto, GIF ou vídeo na galeria e já entrega no formato que o app sabe mostrar:
//   foto (HEIC, RAW do celular, PNG, WebP…) vira JPEG de até 1600 px
//   GIF e figurinha animada vão como estão
//   vídeo vira MP4 H.264 de até 1 minuto e uns 10 MB, com uma capa
// Usa o seletor de fotos do Android, que não precisa de permissão.
package com.gabriellesote.ganka;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.ImageDecoder;
import android.graphics.drawable.AnimatedImageDrawable;
import android.graphics.drawable.Drawable;
import android.media.MediaMetadataRetriever;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import androidx.activity.result.ActivityResult;
import androidx.activity.result.PickVisualMediaRequest;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.OptIn;
import androidx.media3.common.MediaItem;
import androidx.media3.common.MimeTypes;
import androidx.media3.common.util.UnstableApi;
import androidx.media3.effect.Presentation;
import androidx.media3.transformer.Composition;
import androidx.media3.transformer.DefaultEncoderFactory;
import androidx.media3.transformer.EditedMediaItem;
import androidx.media3.transformer.EditedMediaItemSequence;
import androidx.media3.transformer.Effects;
import androidx.media3.transformer.ExportException;
import androidx.media3.transformer.ExportResult;
import androidx.media3.transformer.ProgressHolder;
import androidx.media3.transformer.Transformer;
import androidx.media3.transformer.VideoEncoderSettings;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.common.collect.ImmutableList;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@CapacitorPlugin(name = "Midia")
@OptIn(markerClass = UnstableApi.class)
public class MidiaPlugin extends Plugin {

    private static final int[] HDR = {
        Composition.HDR_MODE_TONE_MAP_HDR_TO_SDR_USING_OPEN_GL,
        Composition.HDR_MODE_TONE_MAP_HDR_TO_SDR_USING_MEDIACODEC,
        Composition.HDR_MODE_EXPERIMENTAL_FORCE_INTERPRET_HDR_AS_SDR,
    };
    private static final int LADO_FOTO = 1600;
    private static final int LADO_VIDEO = 720;
    private static final long MAX_MS = 60_000;
    private static final long MAX_BITS = 9L * 1024 * 1024 * 8;
    private static final long MAX_GIF = 8L * 1024 * 1024;

    private final ExecutorService fila = Executors.newSingleThreadExecutor();
    private final Handler tela = new Handler(Looper.getMainLooper());
    private Transformer conversor;
    private PluginCall convertendo;

    @PluginMethod
    public void escolher(PluginCall call) {
        PickVisualMediaRequest pedido = new PickVisualMediaRequest.Builder()
            .setMediaType(ActivityResultContracts.PickVisualMedia.ImageAndVideo.INSTANCE)
            .build();
        Intent abrir = new ActivityResultContracts.PickVisualMedia().createIntent(getContext(), pedido);
        startActivityForResult(call, abrir, "escolhida");
    }

    @ActivityCallback
    private void escolhida(PluginCall call, ActivityResult r) {
        if (call == null) return;
        Uri uri = r.getResultCode() == Activity.RESULT_OK && r.getData() != null ? r.getData().getData() : null;
        if (uri == null && r.getData() != null && r.getData().getClipData() != null && r.getData().getClipData().getItemCount() > 0) {
            uri = r.getData().getClipData().getItemAt(0).getUri();
        }
        if (uri == null) {
            call.resolve(new JSObject().put("cancelou", true));
            return;
        }
        final Uri u = uri;
        avisar(0);
        fila.execute(() -> preparar(call, u));
    }

    @PluginMethod
    public void cancelar(PluginCall call) {
        tela.post(() -> {
            if (conversor != null) conversor.cancel();
            conversor = null;
            if (convertendo != null) convertendo.resolve(new JSObject().put("cancelou", true));
            convertendo = null;
            call.resolve();
        });
    }

    private void preparar(PluginCall call, Uri uri) {
        try {
            limpar();
            ContentResolver cr = getContext().getContentResolver();
            String mime = cr.getType(uri);
            if (mime == null) mime = "";
            if (mime.startsWith("video/")) video(call, uri);
            else if (mime.equals("image/gif")) animada(call, uri, mime);
            else foto(call, uri, mime);
        } catch (Throwable e) {
            call.reject("não consegui abrir esse arquivo", "ABRIR", e instanceof Exception ? (Exception) e : new Exception(e));
        }
    }

    // ---------- foto e GIF ----------
    private void foto(PluginCall call, Uri uri, String mime) throws IOException {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P) { // Android antigo: a própria tela converte
            File f = novo("foto");
            copiar(uri, f, Long.MAX_VALUE);
            call.resolve(new JSObject().put("tipo", "foto").put("caminho", f.getAbsolutePath()).put("mime", mime).put("crua", true));
            return;
        }
        ImageDecoder.Source fonte = ImageDecoder.createSource(getContext().getContentResolver(), uri);
        if (mime.equals("image/webp") || mime.equals("image/heif-sequence") || mime.equals("image/avif")) {
            Drawable d = ImageDecoder.decodeDrawable(fonte, (dec, info, s) -> dec.setTargetSampleSize(8));
            if (d instanceof AnimatedImageDrawable && mime.equals("image/webp")) {
                animada(call, uri, mime);
                return;
            }
        }
        Bitmap b = ImageDecoder.decodeBitmap(fonte, (dec, info, s) -> {
            int w = info.getSize().getWidth(), h = info.getSize().getHeight();
            float k = Math.min(1f, (float) LADO_FOTO / Math.max(w, h));
            dec.setTargetSize(Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)));
            dec.setAllocator(ImageDecoder.ALLOCATOR_SOFTWARE);
        });
        File f = novo("foto.jpg");
        gravar(b, f, 82);
        call.resolve(new JSObject().put("tipo", "foto").put("caminho", f.getAbsolutePath()).put("mime", "image/jpeg").put("w", b.getWidth()).put("h", b.getHeight()));
        b.recycle();
    }

    private void animada(PluginCall call, Uri uri, String mime) throws IOException {
        File f = novo(mime.equals("image/webp") ? "anima.webp" : "anima.gif");
        if (!copiar(uri, f, MAX_GIF)) {
            call.reject("esse GIF é grande demais. O limite é 8 MB", "GRANDE");
            return;
        }
        call.resolve(new JSObject().put("tipo", "gif").put("caminho", f.getAbsolutePath()).put("mime", mime));
    }

    // ---------- vídeo ----------
    private void video(PluginCall call, Uri uri) throws IOException {
        int w, h, giro;
        long dur;
        MediaMetadataRetriever m = new MediaMetadataRetriever();
        try {
            m.setDataSource(getContext(), uri);
            w = numero(m, MediaMetadataRetriever.METADATA_KEY_VIDEO_WIDTH);
            h = numero(m, MediaMetadataRetriever.METADATA_KEY_VIDEO_HEIGHT);
            giro = numero(m, MediaMetadataRetriever.METADATA_KEY_VIDEO_ROTATION);
            dur = numero(m, MediaMetadataRetriever.METADATA_KEY_DURATION);
        } finally {
            m.release();
        }
        if (w <= 0 || h <= 0) throw new IOException("vídeo sem imagem");
        if (giro == 90 || giro == 270) {
            int t = w;
            w = h;
            h = t;
        }
        final boolean cortado = dur > MAX_MS + 500;
        final long fim = dur > 0 ? Math.min(dur, MAX_MS) : MAX_MS;
        // quanto mais comprido, mais apertado: o arquivo todo fica perto de 9 MB no máximo (96 kbps são do som)
        final int taxa = (int) Math.max(600_000, Math.min(2_500_000, MAX_BITS * 1000 / Math.max(1000, fim) - 96_000));
        // do Android 12 em diante o sistema não aceita menos que ~2,25 bits por ponto da imagem:
        // vídeo comprido precisa ser um pouco menor, senão o arquivo passa do planejado
        double k = Math.min(1, Math.min((double) LADO_VIDEO / Math.min(w, h), Math.sqrt(taxa / 2.25 / ((double) w * h))));
        final int fw = par((float) (w * k)), fh = par((float) (h * k));
        final File sai = novo("video.mp4");
        tela.post(() -> converter(call, uri, sai, fw, fh, fim, cortado, taxa, 0));
    }

    private void converter(PluginCall call, Uri uri, File sai, int w, int h, long fim, boolean cortado, int taxa, int vez) {
        try {
            MediaItem.Builder item = new MediaItem.Builder().setUri(uri);
            if (cortado) item.setClippingConfiguration(new MediaItem.ClippingConfiguration.Builder().setEndPositionMs(fim).build());
            EditedMediaItem editado = new EditedMediaItem.Builder(item.build())
                .setEffects(new Effects(ImmutableList.of(), ImmutableList.of(Presentation.createForWidthAndHeight(w, h, Presentation.LAYOUT_SCALE_TO_FIT))))
                .build();
            // vídeo HDR vira cor comum, senão fica lavado em outro celular. Nem todo aparelho sabe fazer: tenta de outro jeito
            Composition tudo = new Composition.Builder(ImmutableList.of(new EditedMediaItemSequence(ImmutableList.of(editado))))
                .setHdrMode(HDR[vez])
                .build();
            Context c = getContext();
            conversor = new Transformer.Builder(c)
                .setVideoMimeType(MimeTypes.VIDEO_H264)
                .setAudioMimeType(MimeTypes.AUDIO_AAC)
                .setEncoderFactory(new DefaultEncoderFactory.Builder(c).setRequestedVideoEncoderSettings(new VideoEncoderSettings.Builder().setBitrate(taxa).build()).build())
                .addListener(new Transformer.Listener() {
                    @Override
                    public void onCompleted(Composition comp, ExportResult r) {
                        conversor = null;
                        convertendo = null;
                        fila.execute(() -> pronto(call, sai, cortado));
                    }

                    @Override
                    public void onError(Composition comp, ExportResult r, ExportException e) {
                        conversor = null;
                        convertendo = null;
                        if (vez + 1 < HDR.length) converter(call, uri, sai, w, h, fim, cortado, taxa, vez + 1);
                        else call.reject("não consegui preparar esse vídeo", "VIDEO", e);
                    }
                })
                .build();
            convertendo = call;
            conversor.start(tudo, sai.getAbsolutePath());
            acompanhar();
        } catch (RuntimeException e) {
            conversor = null;
            convertendo = null;
            call.reject("não consegui preparar esse vídeo", "VIDEO", e);
        }
    }

    private void acompanhar() {
        tela.postDelayed(() -> {
            if (conversor == null) return;
            ProgressHolder p = new ProgressHolder();
            if (conversor.getProgress(p) == Transformer.PROGRESS_STATE_AVAILABLE) avisar(p.progress);
            acompanhar();
        }, 400);
    }

    private void pronto(PluginCall call, File sai, boolean cortado) {
        MediaMetadataRetriever m = new MediaMetadataRetriever();
        try {
            m.setDataSource(sai.getAbsolutePath());
            long dur = numero(m, MediaMetadataRetriever.METADATA_KEY_DURATION);
            Bitmap b = m.getFrameAtTime(Math.min(dur / 3, 1000) * 1000);
            if (b == null) throw new IOException("sem capa");
            File capa = novo("capa.jpg");
            gravar(b, capa, 85);
            call.resolve(
                new JSObject().put("tipo", "video").put("caminho", sai.getAbsolutePath()).put("mime", "video/mp4").put("capa", capa.getAbsolutePath())
                    .put("w", b.getWidth()).put("h", b.getHeight()).put("dur", dur / 1000.0).put("cortado", cortado)
            );
        } catch (Exception e) {
            call.reject("não consegui preparar esse vídeo", "VIDEO", e);
        } finally {
            try {
                m.release();
            } catch (IOException e) {
                // já foi fechado
            }
        }
    }

    // ---------- ajudantes ----------
    private void avisar(int pct) {
        notifyListeners("progresso", new JSObject().put("pct", pct));
    }

    private static int par(float n) {
        return Math.max(2, Math.round(n / 2) * 2);
    }

    private static int numero(MediaMetadataRetriever m, int qual) {
        try {
            return Integer.parseInt(m.extractMetadata(qual));
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    private File pasta() {
        File d = new File(getContext().getCacheDir(), "midia");
        d.mkdirs();
        return d;
    }

    private File novo(String nome) {
        return new File(pasta(), System.currentTimeMillis() + "-" + nome);
    }

    // o que sobrou da escolha anterior
    private void limpar() {
        File[] velhos = pasta().listFiles();
        if (velhos != null) for (File f : velhos) f.delete();
    }

    private static void gravar(Bitmap b, File f, int q) throws IOException {
        try (OutputStream o = new FileOutputStream(f)) {
            b.compress(Bitmap.CompressFormat.JPEG, q, o);
        }
    }

    private boolean copiar(Uri uri, File f, long max) throws IOException {
        try (InputStream i = getContext().getContentResolver().openInputStream(uri); OutputStream o = new FileOutputStream(f)) {
            if (i == null) throw new IOException("arquivo sumiu");
            byte[] b = new byte[65536];
            long total = 0;
            for (int n; (n = i.read(b)) > 0; ) {
                total += n;
                if (total > max) return false;
                o.write(b, 0, n);
            }
        }
        return true;
    }
}
