package com.yonghokvlee.onda;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.util.Log;
import android.widget.RemoteViews;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

/** La lectura de hoy en la pantalla de inicio: número, animal tejido y frase. */
public class HoyWidget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) m.updateAppWidget(id, vista(c));
    }

    static void actualizar(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        m.updateAppWidget(new ComponentName(c, HoyWidget.class), vista(c));
    }

    static RemoteViews vista(Context c) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_hoy);
        v.setOnClickPendingIntent(R.id.w_todo, PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        try {
            JSONObject d = new JSONObject(c.getSharedPreferences("widget", Context.MODE_PRIVATE).getString("datos", "{}"));
            JSONObject x = d.optJSONObject(new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date()));
            // Sin lectura para hoy (app recién instalada o sin abrir en un mes) queda el nombre de la app.
            if (x == null) return v;
            int tinta = Color.parseColor(x.getString("tinta"));
            v.setInt(R.id.w_todo, "setBackgroundColor", Color.parseColor(x.getString("fondo")));
            v.setTextViewText(R.id.w_num, x.getString("num"));
            v.setTextViewText(R.id.w_frase, x.getString("frase"));
            v.setTextColor(R.id.w_num, tinta);
            v.setTextColor(R.id.w_frase, tinta);
            v.setImageViewBitmap(R.id.w_animal, tejer(d.getJSONArray("animales").getJSONArray(x.getInt("animal")), Color.parseColor(x.getString("hilo1")), Color.parseColor(x.getString("hilo2"))));
        } catch (Exception e) {
            Log.e("OndaWidget", "no se pudo dibujar", e);
        }
        return v;
    }

    private static Bitmap tejer(JSONArray filas, int hilo1, int hilo2) throws Exception {
        int k = 12;
        Bitmap b = Bitmap.createBitmap(17 * k, 17 * k, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(b);
        Paint p = new Paint();
        for (int y = 0; y < filas.length(); y++) {
            String f = filas.getString(y);
            for (int x = 0; x < f.length(); x++) {
                if (f.charAt(x) == '.') continue;
                p.setColor(f.charAt(x) == '#' ? hilo1 : hilo2);
                c.drawRect(x * k, y * k, (x + 1) * k, y * k + k * .78f, p);
            }
        }
        return b;
    }
}
