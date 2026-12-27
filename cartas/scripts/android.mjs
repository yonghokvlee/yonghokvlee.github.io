// Ajusta el proyecto Android recién creado: permisos mínimos, íconos y nombre por idioma. Sin publicidad en esta versión.
import fs from 'fs'; import sharp from 'sharp';
const m = 'android/app/src/main/AndroidManifest.xml', R = 'android/app/src/main/res/'; let s = fs.readFileSync(m, 'utf8');
if (!s.includes('xmlns:tools')) s = s.replace('<manifest ', '<manifest xmlns:tools="http://schemas.android.com/tools" ');
if (!s.includes('SCHEDULE_EXACT_ALARM')) s = s.replace('</manifest>', '    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" tools:node="remove"/>\n</manifest>'); // el recordatorio no necesita hora exacta
if (!s.includes('screenOrientation')) s = s.replace('<activity', '<activity\n            android:screenOrientation="portrait"'); // la partida de dos parte la pantalla en mitades: acostada no cabe
fs.writeFileSync(m, s);
for (const [l, n] of [['en', 'Caught You!'], ['ko', '딱 걸렸네']]) { fs.mkdirSync(`${R}values-${l}`, { recursive: true }); fs.writeFileSync(`${R}values-${l}/strings.xml`, `<?xml version="1.0" encoding="utf-8"?>\n<resources><string name="app_name">${n}</string><string name="title_activity_main">${n}</string></resources>\n`); }
const g = 'android/app/build.gradle'; let b = fs.readFileSync(g, 'utf8'); b = b.replace(/versionCode \d+/, `versionCode ${process.env.VERSION_CODE || 1}`).replace(/versionName "[^"]*"/, 'versionName "0.1.0"'); fs.writeFileSync(g, b);
const ic = fs.readFileSync('www/icono.svg'), fr = fs.readFileSync('scripts/icono-frente.svg');
for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) { const p = `${R}mipmap-${d}/`, png = (x, n) => sharp(x, { density: 200 }).resize(n, n).png(); await png(ic, 48 * k).toFile(p + 'ic_launcher.png'); await png(ic, 48 * k).toFile(p + 'ic_launcher_round.png'); await png(fr, 108 * k).toFile(p + 'ic_launcher_foreground.png'); }
const f = `${R}values/ic_launcher_background.xml`; fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/#[0-9A-Fa-f]{6}/, '#CDEB45'));
