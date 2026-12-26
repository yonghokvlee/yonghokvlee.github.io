import fs from 'node:fs'; import sharp from 'sharp';
const R = 'android/app/src/main/', m = R + 'AndroidManifest.xml'; let s = fs.readFileSync(m, 'utf8');
s = s.replace('<activity', '<activity android:screenOrientation="portrait"').replace(/\s*<uses-permission android:name="android.permission.INTERNET" \/>/, ''); // todo viene adentro
if (!s.includes('portrait') || s.includes('permission.INTERNET')) throw new Error('manifiesto'); fs.writeFileSync(m, s);
const cara = fs.readFileSync('android-extra/icono.png'), azul = { r: 61, g: 99, b: 232, alpha: 1 }, nada = { r: 0, g: 0, b: 0, alpha: 0 };
const lienzo = async (n, k, fondo, y) => sharp({ create: { width: n, height: n, channels: 4, background: fondo } }).composite([{ input: await sharp(cara).resize(k, k).extract({ left: 0, top: 0, width: k, height: Math.min(k, n - y) }).png().toBuffer(), left: Math.round((n - k) / 2), top: y }]).png();
for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) { const p = R + `res/mipmap-${d}/`, n = 48 * k, g = 108 * k, c = Math.round(n * 0.98), q = Math.round(g * 0.74);
  const l = await (await lienzo(n, c, azul, Math.round(n * 0.05))).toBuffer(), masc = r => Buffer.from(`<svg width="${n}" height="${n}"><rect width="${n}" height="${n}" rx="${r}"/></svg>`);
  await sharp(l).composite([{ input: masc(n * 0.2), blend: 'dest-in' }]).toFile(p + 'ic_launcher.png'); await sharp(l).composite([{ input: masc(n / 2), blend: 'dest-in' }]).toFile(p + 'ic_launcher_round.png'); await (await lienzo(g, q, nada, Math.round(g * 0.24))).toFile(p + 'ic_launcher_foreground.png'); }
const f = R + 'res/values/ic_launcher_background.xml'; fs.writeFileSync(f, '<?xml version="1.0" encoding="utf-8"?>\n<resources><color name="ic_launcher_background">#3D63E8</color></resources>\n');
for (const d of fs.readdirSync(R + 'res')) { const x = `${R}res/${d}/splash.png`; if (fs.existsSync(x)) { const { width, height } = await sharp(x).metadata(); const b = await sharp({ create: { width, height, channels: 3, background: azul } }).png().toBuffer(); fs.writeFileSync(x, b); } }
// El nombre de la app en cada idioma.
for (const [d, n] of [['values-en', 'I Bet It Fits!'], ['values-ko', '어떻게든 들어가요!']]) { fs.mkdirSync(`${R}res/${d}`, { recursive: true }); fs.writeFileSync(`${R}res/${d}/strings.xml`, `<?xml version="1.0" encoding="utf-8"?>\n<resources><string name="app_name">${n}</string><string name="title_activity_main">${n}</string></resources>\n`); }
