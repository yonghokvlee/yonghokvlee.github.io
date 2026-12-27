package com.yonghokvlee.doceanimales;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Le pasa al widget las lecturas ya hechas. La fecha de nacimiento nunca sale de la app. */
@CapacitorPlugin(name = "Onda")
public class OndaPlugin extends Plugin {
    @PluginMethod
    public void widget(PluginCall call) {
        getContext().getSharedPreferences("widget", Context.MODE_PRIVATE).edit().putString("datos", call.getString("datos", "{}")).apply();
        HoyWidget.actualizar(getContext());
        call.resolve();
    }

    @PluginMethod
    public void fijar(PluginCall call) {
        AppWidgetManager m = AppWidgetManager.getInstance(getContext());
        boolean ok = m.isRequestPinAppWidgetSupported() && m.requestPinAppWidget(new ComponentName(getContext(), HoyWidget.class), null, null);
        JSObject r = new JSObject();
        r.put("ok", ok);
        call.resolve(r);
    }
}
