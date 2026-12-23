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

/** La lectura de hoy en la pantalla de inicio: número, constelación y frase. */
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
            v.setImageViewBitmap(R.id.w_animal, cielo(d.getJSONArray("animales").getJSONObject(x.getInt("animal")), Color.parseColor(x.getString("linea")), Color.parseColor(x.getString("brillo"))));
        } catch (Exception e) {
            Log.e("OndaWidget", "no se pudo dibujar", e);
        }
        return v;
    }

    /** Las mismas líneas y estrellas que dibuja la app, en un cuadro de 0 a 100. */
    private static Bitmap cielo(JSONObject f, int linea, int brillo) throws Exception {
        float k = 2.4f, m = 6f;
        Bitmap b = Bitmap.createBitmap(252, 252, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(b);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(4f);
        p.setColor(linea);
        JSONArray l = f.getJSONArray("l");
        for (int i = 0; i < l.length(); i++) {
            JSONArray q = l.getJSONArray(i);
            for (int j = 1; j < q.length(); j++) {
                JSONArray a = q.getJSONArray(j - 1), z = q.getJSONArray(j);
                c.drawLine(m + k * (float) a.getDouble(0), m + k * (float) a.getDouble(1), m + k * (float) z.getDouble(0), m + k * (float) z.getDouble(1), p);
            }
        }
        p.setStyle(Paint.Style.FILL);
        JSONArray s = f.getJSONArray("s");
        for (int i = 0; i < s.length(); i++) {
            JSONArray e = s.getJSONArray(i);
            p.setColor(e.getInt(3) == 1 ? brillo : linea);
            c.drawCircle(m + k * (float) e.getDouble(0), m + k * (float) e.getDouble(1), 1.3f * k * (float) e.getDouble(2), p);
        }
        return b;
    }
}
