// Dibuja los íconos de Android a partir de www/icono.svg.
import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs';
const { chromium } = createRequire('/opt/')('playwright'); const R = new URL('../android-extra/res/', import.meta.url).pathname;
const svg = readFileSync(new URL('../www/icono.svg', import.meta.url), 'utf8'), b = await chromium.launch();
for (const [d, k] of Object.entries({ mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 })) for (const [n, t] of [['ic', 48], ['fg', 108]]) {
  const px = t * k, p = await b.newPage({ viewport: { width: px, height: px } });
  const s = n === 'fg' ? svg.replace(/<rect[^>]*>/, '').replace('viewBox="0 0 100 100"', 'viewBox="-50 -50 200 200"') : svg;
  await p.setContent(`<style>*{margin:0}svg{width:${px}px;height:${px}px;display:block}</style>${s}`); await p.screenshot({ path: `${R}${n}-${d}.png`, omitBackground: true }); await p.close();
}
await b.close();
