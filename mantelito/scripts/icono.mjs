// Genera los íconos a partir del bordado (el gato Canelo). Uso, con www servido: node scripts/icono.mjs http://localhost:8123
import fs from 'fs'; import { chromium } from 'playwright';
const b = await chromium.launch(), p = await b.newPage(); await p.goto(process.argv[2] + '/app.css');
const [dentro, fondo] = await p.evaluate(async () => {
  const { hebras, medidas } = await import('/js/bordado.js'), { HILOS, TELAS } = await import('/js/cuadra.js'), [x0, y0, x1, y1] = medidas('gato'), r = v => v.toFixed(1), por = {};
  const claro = (h, k) => '#' + [1, 3, 5].map(i => Math.round(Math.min(255, parseInt(h.slice(i, i + 2), 16) * (1 + k))).toString(16).padStart(2, '0')).join('');
  const g = []; for (const [a, b, c, d, col, w, t] of hebras('gato')) { const s = claro(HILOS[col], Math.round(t * 8) / 8), l = g.at(-1); const m = `M${r(a)} ${r(b)}L${r(c)} ${r(d)}`; if (l && l[0] === s && l[1] === w) l[2] += m; else g.push([s, w, m]); }
  return [`<g transform="translate(${r(-(x0 + x1) / 2)} ${r(-(y0 + y1) / 2)})" fill="none" stroke-linecap="round">${g.map(([s, w, m]) => `<path stroke="${s}" stroke-width="${w}" d="${m}"/>`).join('')}</g>`, TELAS[0].fondo];
});
await b.close();
const svg = (e, cuadro) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108">${cuadro ? `<rect width="108" height="108" rx="20" fill="${fondo}"/>` : ''}<g transform="translate(54 54) scale(${e})">${dentro}</g></svg>`;
fs.writeFileSync('www/icono.svg', svg(1.65, true)); fs.writeFileSync('scripts/icono-frente.svg', svg(1.15, false));
