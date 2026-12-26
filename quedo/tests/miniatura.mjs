// Junta las capturas del emulador en una imagen pequeña y la imprime en base64
import fs from 'fs'; import sharp from 'sharp';
const L = fs.existsSync('pruebas') ? fs.readdirSync('pruebas').filter(f => f.endsWith('.png') && fs.statSync('pruebas/' + f).size).sort() : [];
if (L.length) {
  const W = 300, H = 667, x = await Promise.all(L.map(f => sharp('pruebas/' + f).resize(W, H, { fit: 'contain', background: '#fff' }).toBuffer()));
  const j = await sharp({ create: { width: W * L.length, height: H, channels: 3, background: '#fff' } }).composite(x.map((input, i) => ({ input, left: i * W, top: 0 }))).webp({ quality: 60 }).toBuffer();
  console.log(L.join(' ')); j.toString('base64').match(/.{1,4000}/g).forEach(l => console.log('MINI ' + l));
}
