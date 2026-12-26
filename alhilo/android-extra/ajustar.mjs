import fs from 'fs'; import sharp from 'sharp';
const M = 'android/app/src/main/AndroidManifest.xml'; let s = fs.readFileSync(M, 'utf8');
// La app trabaja sin conexión: no pide Internet
s = s.replace(/\s*<uses-permission android:name="android.permission.INTERNET" ?\/>/, '');
// Sin esto, androidx pide fuentes de emoji a Google Play Services y la app puede cerrarse cuando ese servicio se reinicia
if (!s.includes('xmlns:tools')) s = s.replace('<manifest ', '<manifest xmlns:tools="http://schemas.android.com/tools" ');
s = s.replace('</application>', '    <provider android:name="androidx.startup.InitializationProvider" android:authorities="${applicationId}.androidx-startup" android:exported="false" tools:node="merge"><meta-data android:name="androidx.emoji2.text.EmojiCompatInitializer" tools:node="remove"/></provider>\n    </application>');
if (s.includes('permission.INTERNET')) throw new Error('INTERNET'); fs.writeFileSync(M, s);
const R = 'android/app/src/main/res/', png = (n, f) => sharp(`android-extra/icono-${f ? 'frente' : '1024'}.png`).resize(n, n).png();
for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) for (const [n, t] of [['ic_launcher', 48], ['ic_launcher_round', 48], ['ic_launcher_foreground', 108]]) await png(t * k, n.endsWith('foreground')).toFile(`${R}mipmap-${d}/${n}.png`);
// El dibujo ya trae su margen: ocupa todo el icono, sin el reborde que pone la plantilla
const icono = '<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@color/ic_launcher_background"/><foreground android:drawable="@mipmap/ic_launcher_foreground"/></adaptive-icon>\n';
for (const n of ['ic_launcher', 'ic_launcher_round']) fs.writeFileSync(`${R}mipmap-anydpi-v26/${n}.xml`, icono);
fs.writeFileSync(`${R}values/ic_launcher_background.xml`, '<?xml version="1.0" encoding="utf-8"?>\n<resources><color name="ic_launcher_background">#E9EBE6</color></resources>\n');
// Sin esto, el botón Atrás cierra la app en vez de volver a la pantalla anterior
fs.copyFileSync('android-extra/MainActivity.java', 'android/app/src/main/java/com/yonghokvlee/alhilo/MainActivity.java');
