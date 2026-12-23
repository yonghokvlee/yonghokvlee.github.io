// Dibuja el icono, la portada y el favicon: un barrilete de papel de china sobre jade. Uso: node scripts/iconos.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const FONDO = '#0B6B5E', P = (r, a) => `${(r * Math.sin(a)).toFixed(2)} ${(-r * Math.cos(a)).toFixed(2)}`, V = 2 * Math.PI;
const anillo = (n, pieza, colores) => Array.from({ length: n }, (_, k) => `<path d="${pieza((k * V) / n, ((k + 1) * V) / n)}" fill="${colores[k % colores.length]}"/>`).join('');
const gajo = (r1, r2) => (a, b) => `M${P(r1, a)}L${P(r2, a)}A${r2} ${r2} 0 0 1 ${P(r2, b)}L${P(r1, b)}A${r1} ${r1} 0 0 0 ${P(r1, a)}Z`;
const cinta = (x, lado) => `M${x} 78C${x + lado * 22} 100 ${x - lado * 10} 118 ${x + lado * 12} 142L${x + lado * 24} 138C${x + lado * 4} 116 ${x + lado * 34} 98 ${x + lado * 12} 74Z`;
const barrilete = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-124 -104 248 248"><path d="${cinta(-26, -1)}" fill="#FFC12E"/><path d="${cinta(26, 1)}" fill="#FFFFFF"/>`
  + anillo(24, (a, b) => gajo(86, 99)(a + 0.02, b - 0.02), ['#FFFFFF', '#FFC12E']) + anillo(8, gajo(20, 84), ['#B8245F', '#1D5799'])
  + anillo(8, (a, b) => `M${P(22, a)}L${P(52, a + (b - a) * 0.08)}L${P(82, (a + b) / 2)}L${P(52, b - (b - a) * 0.08)}L${P(22, b)}Z`, ['#FFC12E', '#FFFFFF']) + '<circle r="27" fill="#BD4317"/><circle r="13" fill="#FFFFFF"/></svg>';
const nav = await chromium.launch(), p = await nav.newPage();
for (const [f, w, k, bg] of [['icon', 1024, 0.8, FONDO], ['icon-adaptable', 1024, 0.58, null], ['splash', 1024, 0.8, null], ['favicon', 64, 0.96, FONDO]]) {
  await p.setViewportSize({ width: w, height: w });
  await p.setContent(`<body style="margin:0;height:100vh;display:grid;place-items:center;background:${bg ?? 'transparent'}"><div style="width:${k * w}px;height:${k * w}px">${barrilete}</div>`);
  await p.screenshot({ path: `assets/${f}.png`, omitBackground: !bg });
}
await nav.close();
