package com.yonghokvlee.hojafirmada;

import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import androidx.activity.result.ActivityResult;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;

/** Abre WhatsApp con el documento ya puesto; la persona elige a quién y lo manda. Nada se envía solo. */
@CapacitorPlugin(name = "WhatsApp")
public class WhatsAppPlugin extends Plugin {

    private static final String[] PAQUETES = { "com.whatsapp", "com.whatsapp.w4b" };

    @PluginMethod
    public void cuales(PluginCall call) {
        JSArray hay = new JSArray();
        for (String p : PAQUETES) {
            try {
                getContext().getPackageManager().getPackageInfo(p, 0);
                hay.put(p);
            } catch (PackageManager.NameNotFoundException e) {
                // no está instalada
            }
        }
        call.resolve(new JSObject().put("paquetes", hay));
    }

    @PluginMethod
    public void enviar(PluginCall call) {
        String paquete = call.getString("paquete", "");
        String archivo = call.getString("archivo", "");
        boolean conocido = false;
        for (String p : PAQUETES) conocido |= p.equals(paquete);
        if (!conocido || archivo.isEmpty()) {
            call.reject("datos");
            return;
        }
        try {
            Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", new File(Uri.parse(archivo).getPath()));
            Intent i = new Intent(Intent.ACTION_SEND).setPackage(paquete).setType("application/pdf");
            i.putExtra(Intent.EXTRA_STREAM, uri).putExtra(Intent.EXTRA_TEXT, call.getString("texto", ""));
            i.setClipData(ClipData.newRawUri("", uri));
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivityForResult(call, i, "volvio");
        } catch (ActivityNotFoundException | IllegalArgumentException e) {
            call.reject("abrir");
        }
    }

    @ActivityCallback
    private void volvio(PluginCall call, ActivityResult r) {
        if (call != null) call.resolve();
    }
}
