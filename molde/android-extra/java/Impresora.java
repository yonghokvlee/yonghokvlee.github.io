package com.yonghokvlee.moldecabal;

import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import android.print.PageRange;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintDocumentInfo;
import android.print.PrintManager;
import android.util.Base64;
import androidx.core.content.FileProvider;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;

/** Manda el PDF del molde al servicio de impresión de Android o a otra app. */
@CapacitorPlugin(name = "Impresora")
public class Impresora extends Plugin {
    private static String tipo(PluginCall call) { String t = call.getString("tipo", "pdf"); return "dxf".equals(t) || "jpg".equals(t) || "json".equals(t) ? t : "pdf"; }

    private File escribir(PluginCall call) throws Exception {
        String nombre = call.getString("nombre", "molde").replaceAll("[\\\\/:*?\"<>|]", "-");
        File carpeta = new File(getContext().getCacheDir(), "moldes");
        File[] viejos = carpeta.listFiles();
        if (viejos != null) for (File f : viejos) if (System.currentTimeMillis() - f.lastModified() > 86400000L) f.delete();
        carpeta.mkdirs();
        File archivo = new File(carpeta, nombre + "." + tipo(call));
        try (OutputStream s = new FileOutputStream(archivo)) { s.write(Base64.decode(call.getString("datos", ""), Base64.DEFAULT)); }
        return archivo;
    }

    /** ¿La última vez la app se cerró por una falla de la gráfica? */
    @PluginMethod
    public void cayo(PluginCall call) {
        boolean si = false;
        try {
            if (android.os.Build.VERSION.SDK_INT >= 30) {
                android.app.ActivityManager am = (android.app.ActivityManager) getContext().getSystemService(Context.ACTIVITY_SERVICE);
                java.util.List<android.app.ApplicationExitInfo> l = am.getHistoricalProcessExitReasons(getContext().getPackageName(), 0, 1);
                si = !l.isEmpty() && l.get(0).getReason() == android.app.ApplicationExitInfo.REASON_CRASH_NATIVE;
            }
        } catch (Exception e) { si = false; }
        call.resolve(new com.getcapacitor.JSObject().put("si", si));
    }

    @PluginMethod
    public void imprimir(PluginCall call) {
        try {
            final File archivo = escribir(call);
            getActivity().runOnUiThread(() -> {
                try {
                    PrintManager pm = (PrintManager) getActivity().getSystemService(Context.PRINT_SERVICE);
                    pm.print(archivo.getName(), new Documento(archivo), new PrintAttributes.Builder().setMinMargins(PrintAttributes.Margins.NO_MARGINS).setMediaSize("a4".equals(call.getString("papel")) ? PrintAttributes.MediaSize.ISO_A4 : PrintAttributes.MediaSize.NA_LETTER).build());
                    call.resolve();
                } catch (Exception e) { call.reject(e.getMessage()); }
            });
        } catch (Exception e) { call.reject(e.getMessage()); }
    }

    @PluginMethod
    public void enviar(PluginCall call) {
        try {
            File archivo = escribir(call);
            Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", archivo);
            Intent i = new Intent(Intent.ACTION_SEND).setType("jpg".equals(tipo(call)) ? "image/jpeg" : "application/" + tipo(call)).putExtra(Intent.EXTRA_STREAM, uri).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            i.setClipData(android.content.ClipData.newRawUri("", uri));
            getActivity().startActivity(Intent.createChooser(i, null));
            call.resolve();
        } catch (Exception e) { call.reject(e.getMessage()); }
    }

    private static class Documento extends PrintDocumentAdapter {
        private final File archivo;
        Documento(File a) { archivo = a; }

        @Override
        public void onLayout(PrintAttributes antes, PrintAttributes ahora, CancellationSignal c, LayoutResultCallback r, Bundle b) {
            if (c.isCanceled()) { r.onLayoutCancelled(); return; }
            r.onLayoutFinished(new PrintDocumentInfo.Builder(archivo.getName()).setContentType(PrintDocumentInfo.CONTENT_TYPE_DOCUMENT).build(), !ahora.equals(antes));
        }

        @Override
        public void onWrite(PageRange[] p, ParcelFileDescriptor destino, CancellationSignal c, WriteResultCallback r) {
            try (InputStream e = new FileInputStream(archivo); OutputStream s = new FileOutputStream(destino.getFileDescriptor())) {
                byte[] b = new byte[16384]; int n;
                while ((n = e.read(b)) > 0) s.write(b, 0, n);
                r.onWriteFinished(new PageRange[] { PageRange.ALL_PAGES });
            } catch (Exception x) { r.onWriteFailed(x.getMessage()); }
        }
    }
}
