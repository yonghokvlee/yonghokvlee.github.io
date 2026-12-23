// Manifiesto, copia de Google, icono de aviso e iconos de la app.
import fs from 'node:fs'; import sharp from 'sharp';
const R = 'android/app/src/main/', m = R + 'AndroidManifest.xml'; let s = fs.readFileSync(m, 'utf8');
if (!s.includes('xmlns:tools')) s = s.replace('<manifest ', '<manifest xmlns:tools="http://schemas.android.com/tools" ');
// La copia de Google del teléfono sí se usa: perder la agenda es la queja principal. Solo viaja la carpeta agenda/.
s = s.replace(/android:allowBackup="[^"]*"/, 'android:allowBackup="true"\n        android:fullBackupContent="@xml/copia_vieja"\n        android:dataExtractionRules="@xml/copia"');
s = s.replace('</application>', '    <provider android:name="androidx.startup.InitializationProvider" android:authorities="${applicationId}.androidx-startup" android:exported="false" tools:node="merge"><meta-data android:name="androidx.emoji2.text.EmojiCompatInitializer" tools:node="remove"/></provider>\n    </application>');
s = s.replace('</manifest>', `    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="29"/>
    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="29"/>
    <queries><intent><action android:name="android.intent.action.PICK"/><data android:mimeType="vnd.android.cursor.dir/phone_v2"/></intent></queries>
</manifest>`);
for (const x of ['allowBackup="true"', 'dataExtractionRules', 'EmojiCompat', 'vnd.android.cursor.dir/phone_v2']) if (!s.includes(x)) throw new Error('manifiesto: falta ' + x);
fs.writeFileSync(m, s);
fs.mkdirSync(R + 'res/xml', { recursive: true }); fs.mkdirSync(R + 'res/drawable', { recursive: true });
const inc = '<include domain="file" path="agenda/"/>';
fs.writeFileSync(R + 'res/xml/copia_vieja.xml', `<?xml version="1.0" encoding="utf-8"?>\n<full-backup-content>${inc}</full-backup-content>\n`);
fs.writeFileSync(R + 'res/xml/copia.xml', `<?xml version="1.0" encoding="utf-8"?>\n<data-extraction-rules><cloud-backup>${inc}</cloud-backup><device-transfer>${inc}</device-transfer></data-extraction-rules>\n`);
fs.writeFileSync(R + 'res/drawable/ic_aviso.xml', '<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24"><path android:fillColor="#FFFFFFFF" android:pathData="M6,3h12v5H6z M6,9.500h12v3H6z M6,17h12v4H6z"/></vector>');
const svg = fs.readFileSync('www/icono.svg', 'utf8'), frente = svg.replace(/<rect[^>]*\/>/, '');
for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) {
  const p = `${R}res/mipmap-${d}/`, png = (x, n) => sharp(Buffer.from(x), { density: 400 }).resize(n, n).png();
  await png(svg, 48 * k).toFile(p + 'ic_launcher.png'); await png(svg, 48 * k).toFile(p + 'ic_launcher_round.png'); await png(frente, 108 * k).toFile(p + 'ic_launcher_foreground.png');
}
