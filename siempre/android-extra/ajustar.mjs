// Ajusta el proyecto de Android recién creado: vertical, sin internet, íconos, pantalla de inicio y nombres.
import fs from 'node:fs';
import sharp from 'sharp';
const R = 'android/app/src/main/',
  m = R + 'AndroidManifest.xml';
let s = fs.readFileSync(m, 'utf8');
s = s
  .replace('<activity', '<activity android:screenOrientation="portrait"')
  .replace(/\s*<uses-permission android:name="android.permission.INTERNET" \/>/, ''); // todo viene adentro
if (!s.includes('portrait') || s.includes('permission.INTERNET')) throw new Error('manifiesto');
fs.writeFileSync(m, s);

for (const [d, k] of Object.entries({ mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 })) {
  const p = R + `res/mipmap-${d}/`,
    n = 48 * k,
    g = 108 * k,
    chico = await sharp('android-extra/icono.png').resize(n, n).png().toBuffer();
  const recorte = r => ({ input: Buffer.from(`<svg width="${n}" height="${n}"><rect width="${n}" height="${n}" rx="${r}"/></svg>`), blend: 'dest-in' });
  await sharp(chico).ensureAlpha().composite([recorte(n * 0.2)]).png().toFile(p + 'ic_launcher.png');
  await sharp(chico).ensureAlpha().composite([recorte(n / 2)]).png().toFile(p + 'ic_launcher_round.png');
  await sharp('android-extra/icono-ancho.png').resize(g, g).png().toFile(p + 'ic_launcher_foreground.png');
}
fs.writeFileSync(
  R + 'res/values/ic_launcher_background.xml',
  '<?xml version="1.0" encoding="utf-8"?>\n<resources><color name="ic_launcher_background">#FFB52E</color></resources>\n',
);
for (const d of fs.readdirSync(R + 'res')) {
  const x = `${R}res/${d}/splash.png`;
  if (!fs.existsSync(x)) continue;
  const { width, height } = await sharp(x).metadata();
  fs.writeFileSync(x, await sharp({ create: { width, height, channels: 3, background: '#2a1c3a' } }).png().toBuffer());
}
// El nombre de la app en cada idioma.
for (const [d, n] of [
  ['values-en', 'I Bet It Fits!'],
  ['values-ko', '어떻게든 들어가요!'],
]) {
  fs.mkdirSync(`${R}res/${d}`, { recursive: true });
  fs.writeFileSync(
    `${R}res/${d}/strings.xml`,
    `<?xml version="1.0" encoding="utf-8"?>\n<resources><string name="app_name">${n}</string><string name="title_activity_main">${n}</string></resources>\n`,
  );
}
