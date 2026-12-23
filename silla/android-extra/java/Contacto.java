package com.yonghokvlee.sillallena;

import android.app.Activity;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.provider.ContactsContract.CommonDataKinds.Phone;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Abre la libreta del teléfono para elegir un contacto. La app solo puede leer el elegido; por eso no pide READ_CONTACTS. */
@CapacitorPlugin(name = "Contacto")
public class Contacto extends Plugin {
    @PluginMethod
    public void elegir(PluginCall call) {
        Intent i = new Intent(Intent.ACTION_PICK, Phone.CONTENT_URI);
        try { startActivityForResult(call, i, "elegido"); } catch (Exception e) { call.reject("sin libreta"); }
    }

    @ActivityCallback
    private void elegido(PluginCall call, ActivityResult r) {
        if (call == null) return;
        Uri u = r.getData() == null ? null : r.getData().getData();
        if (r.getResultCode() != Activity.RESULT_OK || u == null) { call.resolve(new JSObject()); return; }
        JSObject o = new JSObject();
        try (Cursor c = getContext().getContentResolver().query(u, new String[] { Phone.DISPLAY_NAME, Phone.NUMBER }, null, null, null)) {
            if (c != null && c.moveToFirst()) { o.put("nombre", c.getString(0) == null ? "" : c.getString(0)); o.put("tel", c.getString(1) == null ? "" : c.getString(1)); }
            call.resolve(o);
        } catch (Exception e) { call.reject("no se pudo leer"); }
    }
}
