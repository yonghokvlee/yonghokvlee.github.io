// Ajusta el proyecto Android recién creado: copia de Google solo de respaldo/ (la llena la app si la persona enciende la copia automática), iconos.
import fs from 'fs'; import sharp from 'sharp';
const m = 'android/app/src/main/AndroidManifest.xml'; let s = fs.readFileSync(m, 'utf8');
// Todo lo demás (Preferences incluido) queda fuera de la copia
const solo = '<include domain="file" path="respaldo/"/>'; fs.mkdirSync('android/app/src/main/res/xml', { recursive: true });
fs.writeFileSync('android/app/src/main/res/xml/copia.xml', `<?xml version="1.0" encoding="utf-8"?>\n<full-backup-content>${solo}</full-backup-content>\n`);
fs.writeFileSync('android/app/src/main/res/xml/copia12.xml', `<?xml version="1.0" encoding="utf-8"?>\n<data-extraction-rules><cloud-backup>${solo}</cloud-backup><device-transfer>${solo}</device-transfer></data-extraction-rules>\n`);
if (!s.includes('fullBackupContent')) s = s.replace(/android:allowBackup="true"/, 'android:allowBackup="true" android:fullBackupContent="@xml/copia" android:dataExtractionRules="@xml/copia12"');
if (!s.includes('RECOGNIZE_SPEECH')) s = s.replace('</manifest>', '    <queries><intent><action android:name="android.speech.action.RECOGNIZE_SPEECH"/></intent></queries>\n</manifest>');
// Los avisos no necesitan hora exacta
if (!s.includes('xmlns:tools')) s = s.replace('<manifest ', '<manifest xmlns:tools="http://schemas.android.com/tools" ');
if (!s.includes('EXACT_ALARM')) s = s.replace('</manifest>', '    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" tools:node="remove"/>\n</manifest>');
// La app dibuja todo en WebView: no hace falta que androidx pida fuentes de emoji a Google Play Services al abrir.
if (!s.includes('EmojiCompatInitializer')) s = s.replace('</application>', '    <provider android:name="androidx.startup.InitializationProvider" android:authorities="${applicationId}.androidx-startup" android:exported="false" tools:node="merge"><meta-data android:name="androidx.emoji2.text.EmojiCompatInitializer" tools:node="remove"/></provider>\n    </application>');
if (!s.includes('dataExtractionRules')) throw new Error('copia'); fs.writeFileSync(m, s);
// El lector de fotos trae cinco alfabetos; la app solo lee el latino, así que los otros no entran al APK
const g = 'android/app/build.gradle'; let gs = fs.readFileSync(g, 'utf8');
if (!gs.includes('text-recognition-chinese')) fs.writeFileSync(g, gs + `
android { defaultConfig { ndk { abiFilters 'arm64-v8a', 'armeabi-v7a', 'x86_64' } } } // x86_64 solo para el emulador
configurations.configureEach {
${['chinese', 'devanagari', 'japanese', 'korean'].map(a => `    exclude group: 'com.google.mlkit', module: 'text-recognition-${a}'`).join('\n')}
}
`);
// Icono de aviso: silueta blanca
fs.mkdirSync('android/app/src/main/res/drawable', { recursive: true });
fs.writeFileSync('android/app/src/main/res/drawable/ic_aviso.xml', '<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24"><path android:fillColor="#FFFFFFFF" android:pathData="M5,3h14v18H5z M8,7h8v1.5H8z M8,11h8v1.5H8z M8,15h5v1.5H8z" android:fillType="evenOdd"/></vector>');
const svg = fs.readFileSync('www/icono.svg', 'utf8'), R = 'android/app/src/main/res/';
for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) {
  const p = `${R}mipmap-${d}/`; const png = n => sharp(Buffer.from(svg), { density: 400 }).resize(n, n).png();
  await png(48 * k).toFile(p + 'ic_launcher.png'); await png(48 * k).toFile(p + 'ic_launcher_round.png'); await png(108 * k).toFile(p + 'ic_launcher_foreground.png');
}
