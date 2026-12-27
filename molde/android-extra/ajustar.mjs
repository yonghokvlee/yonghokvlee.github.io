import fs from 'fs'; import sharp from 'sharp';
const M = 'android/app/src/main/AndroidManifest.xml'; let s = fs.readFileSync(M, 'utf8');
// La app trabaja sin conexión: no pide Internet
s = s.replace(/\s*<uses-permission android:name="android.permission.INTERNET" ?\/>/, '');
// Las medidas no salen del teléfono: tampoco en la copia de Google
s = s.replace(/android:allowBackup="true"/, 'android:allowBackup="false"'); if (!s.includes('android:allowBackup="false"')) throw new Error('allowBackup');
// Sin esto, androidx pide fuentes de emoji a Google Play Services y la app puede cerrarse cuando ese servicio se reinicia
if (!s.includes('xmlns:tools')) s = s.replace('<manifest ', '<manifest xmlns:tools="http://schemas.android.com/tools" ');
s = s.replace('</application>', '    <provider android:name="androidx.startup.InitializationProvider" android:authorities="${applicationId}.androidx-startup" android:exported="false" tools:node="merge"><meta-data android:name="androidx.emoji2.text.EmojiCompatInitializer" tools:node="remove"/></provider>\n    </application>');
if (s.includes('permission.INTERNET')) throw new Error('INTERNET'); fs.writeFileSync(M, s);
const svg = fs.readFileSync('www/icono.svg'), R = 'android/app/src/main/res/', png = n => sharp(svg, { density: 500 }).resize(n, n).png();
for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) for (const [n, t] of [['ic_launcher', 48], ['ic_launcher_round', 48], ['ic_launcher_foreground', 108]]) await png(t * k).toFile(`${R}mipmap-${d}/${n}.png`);
