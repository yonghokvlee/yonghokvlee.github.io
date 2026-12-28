package com.whatsapp;

import android.app.Activity;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.os.Bundle;
import android.widget.TextView;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;

public class Recibe extends Activity {
    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        TextView v = new TextView(this);
        v.setTextSize(18);
        v.setPadding(40, 160, 40, 40);
        try {
            Uri u = getIntent().getParcelableExtra(Intent.EXTRA_STREAM);
            String nombre = "";
            try (Cursor c = getContentResolver().query(u, null, null, null, null)) {
                if (c != null && c.moveToFirst()) nombre = c.getString(c.getColumnIndexOrThrow("_display_name"));
            }
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            try (InputStream in = getContentResolver().openInputStream(u)) {
                byte[] t = new byte[8192];
                int n;
                while ((n = in.read(t)) > 0) o.write(t, 0, n);
            }
            byte[] d = o.toByteArray();
            boolean pdf = d.length > 1000 && new String(d, 0, 5, "ISO-8859-1").equals("%PDF-") && new String(d, d.length - 32, 32, "ISO-8859-1").contains("%%EOF");
            try (FileOutputStream f = new FileOutputStream(new File(getFilesDir(), "recibido.pdf"))) {
                f.write(d);
            }
            v.setText((pdf ? "PDF completo" : "PDF dañado") + "\n" + nombre + "\n" + getIntent().getStringExtra(Intent.EXTRA_TEXT));
        } catch (Exception e) {
            v.setText("No se pudo leer: " + e);
        }
        setContentView(v);
    }
}
