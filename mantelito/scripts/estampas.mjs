// Borda de antemano cada dibujo y lo guarda como imagen. Repetir si cambia cuadra.js o bordado.js. Uso, con www servido: node scripts/estampas.mjs http://localhost:8123
import fs from 'fs'; import { chromium } from 'playwright';
if (!fs.existsSync('www/js/estampas.js')) fs.writeFileSync('www/js/estampas.js', 'export const ESTAMPAS = {};\n');
const b = await chromium.launch(), p = await b.newPage(); await p.goto(process.argv[2] + '/app.css');
const todo = await p.evaluate(async () => {
  const { dibujo, medidas } = await import('/js/bordado.js'), { DIBUJOS, LUGARES } = await import('/js/cuadra.js'), r = {};
  for (const k of LUGARES.flatMap(q => q.op)) {
    const e = 2.3 * LUGARES.find(q => q.op.includes(k)).e, [x0, y0, x1, y1] = medidas(k), a = Math.floor(x0 - 5), b = Math.floor(y0 - 5), an = Math.ceil(x1 + 5) - a, al = Math.ceil(y1 + 6) - b, c = document.createElement('canvas');
    c.width = Math.round(an * e); c.height = Math.round(al * e); const g = c.getContext('2d'); g.scale(c.width / an, c.height / al); dibujo(g, k, -a, -b, 1); r[k] = [[a, b, an, al], c.toDataURL('image/webp', .8).split(',')[1]];
  }
  return r;
});
await b.close(); fs.rmSync('www/estampas', { recursive: true, force: true }); fs.mkdirSync('www/estampas');
for (const [k, [, d]] of Object.entries(todo)) fs.writeFileSync(`www/estampas/${k}.webp`, Buffer.from(d, 'base64'));
fs.writeFileSync('www/js/estampas.js', `// Lo escribe scripts/estampas.mjs: esquina, ancho y alto de cada imagen, en medidas del dibujo.\nexport const ESTAMPAS = ${JSON.stringify(Object.fromEntries(Object.entries(todo).map(([k, [m]]) => [k, m])))};\n`);
