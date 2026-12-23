import fs from 'fs'; import sharp from 'sharp';
const M = 'android/app/src/main/AndroidManifest.xml', R = 'android/app/src/main/res/'; let s = fs.readFileSync(M, 'utf8');
if (!s.includes('xmlns:tools')) s = s.replace('<manifest ', '<manifest xmlns:tools="http://schemas.android.com/tools" ');
s = s.replace('</manifest>', '    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" tools:node="remove"/>\n</manifest>'); // el aviso no necesita hora exacta
// Sin esto, androidx pide fuentes de emoji a Google Play Services y la app puede cerrarse cuando ese servicio se reinicia
s = s.replace('</application>', '    <provider android:name="androidx.startup.InitializationProvider" android:authorities="${applicationId}.androidx-startup" android:exported="false" tools:node="merge"><meta-data android:name="androidx.emoji2.text.EmojiCompatInitializer" tools:node="remove"/></provider>\n    </application>');
fs.writeFileSync(M, s);
const g = 'android/app/build.gradle'; fs.writeFileSync(g, fs.readFileSync(g, 'utf8').replace(/versionName "[^"]*"/, 'versionName "0.1.0"'));
const svg = fs.readFileSync('www/icono.svg'), png = n => sharp(svg, { density: 500 }).resize(n, n).png();
for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) for (const [n, t] of [['ic_launcher', 48], ['ic_launcher_round', 48], ['ic_launcher_foreground', 108]]) await png(t * k).toFile(`${R}mipmap-${d}/${n}.png`);
