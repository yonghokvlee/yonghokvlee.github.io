// Dibuja el icono con el mismo juego: node scripts/icono.mjs -> android-extra/icono.png y icono-ancho.png (con aire alrededor, para el recorte de Android)
import { createRequire } from 'node:module';
import sharp from 'sharp';
const { chromium } = createRequire(import.meta.url)('playwright');
const D = new URL('../', import.meta.url).pathname;
const b = await chromium.launch(),
  p = await b.newPage({ viewport: { width: 780, height: 780 }, deviceScaleFactor: 2 });
await p.goto('file://' + D + 'dist-uno/index.html');
await p.waitForTimeout(2500);
await p.addStyleTag({ content: '#i,#so{display:none!important}' });
await p.evaluate(() => (window.ICONO = 1));
await p.waitForTimeout(400);
const toma = (lado, y) => p.screenshot({ clip: { x: 390 - lado / 2, y, width: lado, height: lado } });
await sharp(await toma(420, 128))
  .resize(1024, 1024)
  .png()
  .toFile(D + 'android-extra/icono.png');
await sharp(await toma(512, 84))
  .resize(1024, 1024)
  .png()
  .toFile(D + 'android-extra/icono-ancho.png');
await b.close();
