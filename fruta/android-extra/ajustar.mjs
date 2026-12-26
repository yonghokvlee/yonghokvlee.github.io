// Ajusta el proyecto de Android recién creado: vertical, sin internet, pantalla completa, íconos y pantalla de inicio.
import fs from 'node:fs';
import sharp from 'sharp';

const R = 'android/app/src/main/', M = R + 'AndroidManifest.xml', FONDO = '#35c0bd';
let s = fs.readFileSync(M, 'utf8');
s = s.replace('<application', '<uses-permission android:name="android.permission.VIBRATE" />\n    <application').replace('<activity', '<activity android:screenOrientation="userPortrait"')
  .replace(/\s*<uses-permission android:name="android.permission.INTERNET" \/>/, ''); // todo viene adentro
if (!s.includes('userPortrait') || s.includes('permission.INTERNET')) throw new Error('El manifiesto cambió: revisar ajustar.mjs');
fs.writeFileSync(M, s);

// Pantalla completa: las barras del sistema se esconden y vuelven al deslizar desde el borde.
const A = R + 'java/com/yonghokvlee/plucoco/MainActivity.java';
if (!fs.existsSync(A)) throw new Error('No está MainActivity.java');
fs.writeFileSync(A, `package com.yonghokvlee.plucoco;

import android.os.Build;
import android.os.Bundle;
import android.view.WindowManager;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle estado) {
        super.onCreate(estado);
        // La imagen llega hasta el borde, también junto a la cámara.
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(p);
        }
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
    }

    @Override
    public void onWindowFocusChanged(boolean conFoco) {
        super.onWindowFocusChanged(conFoco);
        if (!conFoco) return;
        WindowInsetsControllerCompat barras = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        barras.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        barras.hide(WindowInsetsCompat.Type.systemBars());
    }
}
`);

for (const [d, k] of Object.entries({ mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 })) {
  const p = R + `res/mipmap-${d}/`, n = 48 * k, g = 108 * k;
  const chico = await sharp('android-extra/icono.png').resize(n, n).png().toBuffer();
  const recorte = (r) => ({ input: Buffer.from(`<svg width="${n}" height="${n}"><rect width="${n}" height="${n}" rx="${r}"/></svg>`), blend: 'dest-in' });
  await sharp(chico).ensureAlpha().composite([recorte(n * 0.2)]).png().toFile(p + 'ic_launcher.png');
  await sharp(chico).ensureAlpha().composite([recorte(n / 2)]).png().toFile(p + 'ic_launcher_round.png');
  await sharp('android-extra/icono-frente.png').resize(g, g).png().toFile(p + 'ic_launcher_foreground.png');
}
fs.writeFileSync(R + 'res/values/ic_launcher_background.xml', `<?xml version="1.0" encoding="utf-8"?>\n<resources><color name="ic_launcher_background">${FONDO}</color></resources>\n`);
for (const d of fs.readdirSync(R + 'res')) {
  const x = `${R}res/${d}/splash.png`; if (!fs.existsSync(x)) continue;
  const { width, height } = await sharp(x).metadata();
  fs.writeFileSync(x, await sharp({ create: { width, height, channels: 3, background: FONDO } }).png().toBuffer());
}
