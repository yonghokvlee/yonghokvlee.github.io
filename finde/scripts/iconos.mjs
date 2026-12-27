// Dibuja el icono, la portada y el favicon: el mosaico de la app, con una pieza chiquita y redonda. Uso: node scripts/iconos.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const VERDE = '#20382C', BLANCO = '#FFFFFF';
const mosaico = (claro, medio, punto) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect x="8" y="4" width="39" height="54" rx="9" fill="${claro}"/><rect x="8" y="65" width="39" height="31" rx="9" fill="${medio}"/><rect x="54" y="4" width="39" height="31" rx="9" fill="${medio}"/><circle cx="73.5" cy="61.5" r="19.5" fill="${punto}"/></svg>`;
const deVerde = mosaico(BLANCO, '#9DB3A2', '#F2C6A0');
const nav = await chromium.launch(), p = await nav.newPage();
for (const [f, w, k, bg, dibujo] of [['icon', 1024, 0.62, VERDE, deVerde], ['icon-adaptable', 1024, 0.42, null, deVerde], ['splash', 1024, 0.62, null, mosaico(VERDE, '#8FA695', '#F2C6A0')], ['favicon', 64, 0.76, VERDE, deVerde]]) {
  await p.setViewportSize({ width: w, height: w });
  await p.setContent(`<body style="margin:0;height:100vh;display:grid;place-items:center;background:${bg ?? 'transparent'}"><div style="width:${k * w}px;height:${k * w}px">${dibujo}</div>`);
  await p.screenshot({ path: `assets/${f}.png`, omitBackground: !bg });
}
await nav.close();
