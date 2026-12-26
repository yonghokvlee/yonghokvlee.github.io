import fs from 'fs'; import sharp from 'sharp';
const R = 'android/app/src/main/', m = R + 'AndroidManifest.xml'; let s = fs.readFileSync(m, 'utf8');
if (!s.includes('xmlns:tools')) s = s.replace('<manifest ', '<manifest xmlns:tools="http://schemas.android.com/tools" ');
// La app no usa internet: así nadie tiene que creernos que las hojas no salen del teléfono
s = s.replace(/\s*<uses-permission android:name="android.permission.INTERNET"\s*\/>/, '').replace('</manifest>', '    <uses-permission android:name="android.permission.INTERNET" tools:node="remove"/>\n</manifest>');
// Al cambiar de teléfono, la copia de Google del propio usuario devuelve las hojas
s = s.replace('<application', '<application android:dataExtractionRules="@xml/copia" android:fullBackupContent="@xml/copia_vieja"');
// WhatsApp directo: Android solo deja ver si está instalada la app que se nombra aquí
s = s.replace('</manifest>', '    <queries><package android:name="com.whatsapp"/><package android:name="com.whatsapp.w4b"/></queries>\n</manifest>');
const J = R + 'java/com/yonghokvlee/hojafirmada/', M = J + 'MainActivity.java'; let a = fs.readFileSync(M, 'utf8'); fs.copyFileSync('android-extra/WhatsAppPlugin.java', J + 'WhatsAppPlugin.java');
if (!a.includes('extends BridgeActivity {}')) throw new Error('MainActivity'); fs.writeFileSync(M, a.replace('extends BridgeActivity {}', 'extends BridgeActivity {\n    @Override\n    public void onCreate(android.os.Bundle b) {\n        registerPlugin(WhatsAppPlugin.class);\n        super.onCreate(b);\n    }\n}'));
if (!s.includes('allowBackup="true"')) throw new Error('allowBackup'); fs.writeFileSync(m, s);
const inc = '<include domain="sharedpref" path="CapacitorStorage.xml"/><include domain="file" path="fotos/"/>'; fs.mkdirSync(R + 'res/xml', { recursive: true });
fs.writeFileSync(R + 'res/xml/copia.xml', `<?xml version="1.0" encoding="utf-8"?>\n<data-extraction-rules><cloud-backup>${inc}</cloud-backup><device-transfer>${inc}</device-transfer></data-extraction-rules>\n`);
fs.writeFileSync(R + 'res/xml/copia_vieja.xml', `<?xml version="1.0" encoding="utf-8"?>\n<full-backup-content>${inc}</full-backup-content>\n`);
const svg = fs.readFileSync('www/icono.svg');
for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) for (const [n, z] of [['ic_launcher', 48], ['ic_launcher_round', 48], ['ic_launcher_foreground', 108]]) await sharp(svg, { density: 400 }).resize(z * k, z * k).png().toFile(`${R}res/mipmap-${d}/${n}.png`);
