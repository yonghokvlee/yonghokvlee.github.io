// Junta capturas en una sola imagen para revisarlas. Uso: node scripts/hoja.mjs carpeta salida.png a b c
import sharp from 'sharp';
const [dir, out, ...n] = process.argv.slice(2), im = await Promise.all(n.map(async (x) => sharp(`${dir}/${x}.png`).resize({ height: 800 }).toBuffer({ resolveWithObject: true })));
let x = 0; const c = im.map((i) => { const r = { input: i.data, left: x, top: 0 }; x += i.info.width + 12; return r; });
await sharp({ create: { width: x, height: 800, channels: 3, background: '#888' } }).composite(c).png().toFile(out);
