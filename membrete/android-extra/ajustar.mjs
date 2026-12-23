import fs from 'fs'; import sharp from 'sharp';
const R = 'android/app/src/main/', m = R + 'AndroidManifest.xml'; let s = fs.readFileSync(m, 'utf8');
if (!s.includes('xmlns:tools')) s = s.replace('<manifest ', '<manifest xmlns:tools="http://schemas.android.com/tools" ');
// La app no usa internet: así nadie tiene que creernos que las hojas no salen del teléfono
s = s.replace(/\s*<uses-permission android:name="android.permission.INTERNET"\s*\/>/, '').replace('</manifest>', '    <uses-permission android:name="android.permission.INTERNET" tools:node="remove"/>\n</manifest>');
// Al cambiar de teléfono, la copia de Google del propio usuario devuelve las hojas
s = s.replace('<application', '<application android:dataExtractionRules="@xml/copia" android:fullBackupContent="@xml/copia_vieja"');
if (!s.includes('allowBackup="true"')) throw new Error('allowBackup'); fs.writeFileSync(m, s);
const inc = '<include domain="sharedpref" path="CapacitorStorage.xml"/><include domain="file" path="fotos/"/>'; fs.mkdirSync(R + 'res/xml', { recursive: true });
fs.writeFileSync(R + 'res/xml/copia.xml', `<?xml version="1.0" encoding="utf-8"?>\n<data-extraction-rules><cloud-backup>${inc}</cloud-backup><device-transfer>${inc}</device-transfer></data-extraction-rules>\n`);
fs.writeFileSync(R + 'res/xml/copia_vieja.xml', `<?xml version="1.0" encoding="utf-8"?>\n<full-backup-content>${inc}</full-backup-content>\n`);
const svg = fs.readFileSync('www/icono.svg');
for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) for (const [n, z] of [['ic_launcher', 48], ['ic_launcher_round', 48], ['ic_launcher_foreground', 108]]) await sharp(svg, { density: 400 }).resize(z * k, z * k).png().toFile(`${R}res/mipmap-${d}/${n}.png`);
