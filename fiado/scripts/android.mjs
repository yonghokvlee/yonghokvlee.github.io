// Ajusta el proyecto Android recién creado: anuncios de prueba, sin copia en la nube, iconos.
import fs from 'fs'; import sharp from 'sharp';
const m = 'android/app/src/main/AndroidManifest.xml'; let s = fs.readFileSync(m, 'utf8');
s = s.replace(/android:allowBackup="true"/, 'android:allowBackup="false"');
// Identificador de prueba de Google; cambiar por el de la cuenta de AdMob antes de publicar.
if (!s.includes('ads.APPLICATION_ID')) s = s.replace('</application>', '    <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="ca-app-pub-3940256099942544~3347511713"/>\n    </application>');
if (!s.includes('RECOGNIZE_SPEECH')) s = s.replace('</manifest>', '    <queries><intent><action android:name="android.speech.action.RECOGNIZE_SPEECH"/></intent></queries>\n</manifest>');
if (!s.includes('allowBackup="false"')) throw new Error('allowBackup'); fs.writeFileSync(m, s);
const svg = fs.readFileSync('www/icono.svg', 'utf8'), R = 'android/app/src/main/res/';
for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) {
  const p = `${R}mipmap-${d}/`; const png = n => sharp(Buffer.from(svg), { density: 400 }).resize(n, n).png();
  await png(48 * k).toFile(p + 'ic_launcher.png'); await png(48 * k).toFile(p + 'ic_launcher_round.png'); await png(108 * k).toFile(p + 'ic_launcher_foreground.png');
}
