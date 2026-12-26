package com.yonghokvlee.doceanimales;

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
import android.graphics.Path;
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
            v.setImageViewBitmap(R.id.w_animal, silueta(d.getJSONArray("animales").getJSONObject(x.getInt("animal")), Color.parseColor(x.getString("linea")), Color.parseColor(x.getString("brillo")), Color.parseColor(x.getString("fondo"))));
        } catch (Exception e) {
            Log.e("OndaWidget", "no se pudo dibujar", e);
        }
        return v;
    }

    /** La misma silueta que dibuja la app, en un cuadro de 0 a 100. */
    private static Bitmap silueta(JSONObject f, int tinta, int brillo, int fondo) throws Exception {
        Bitmap b = Bitmap.createBitmap(252, 252, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(b);
        c.translate(6f, 6f);
        c.scale(2.4f, 2.4f);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setStrokeJoin(Paint.Join.ROUND);
        p.setStrokeCap(Paint.Cap.ROUND);
        p.setColor(tinta);
        p.setStrokeWidth(4f);
        JSONArray l = f.getJSONArray("l");
        for (int i = 0; i < l.length(); i++) {
            p.setStyle(i < f.getInt("n") ? Paint.Style.FILL_AND_STROKE : Paint.Style.STROKE);
            c.drawPath(trazo(l.getJSONArray(i)), p);
        }
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(1.8f);
        p.setColor(fondo);
        JSONArray q = f.getJSONArray("p");
        for (int i = 0; i < q.length(); i++) c.drawPath(trazo(q.getJSONArray(i)), p);
        p.setStyle(Paint.Style.FILL);
        p.setColor(brillo);
        JSONArray o = f.getJSONArray("o");
        for (int i = 0; i < o.length(); i++) c.drawCircle((float) o.getJSONArray(i).getDouble(0), (float) o.getJSONArray(i).getDouble(1), 3.2f, p);
        return b;
    }

    private static Path trazo(JSONArray q) throws Exception {
        Path t = new Path();
        for (int j = 0; j < q.length(); j++) {
            float x = (float) q.getJSONArray(j).getDouble(0), y = (float) q.getJSONArray(j).getDouble(1);
            if (j == 0) t.moveTo(x, y); else t.lineTo(x, y);
        }
        return t;
    }
}
