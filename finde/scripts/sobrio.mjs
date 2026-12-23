// ¿Se ve cuidada o hecha con plantilla? Mide lo que se puede contar en cinco pantallas: emojis, tonos, radios, tamaños de letra, cajas y exclamaciones. El gusto lo decide una persona.
import { createRequire } from 'node:module';
import { servir } from './servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const srv = await servir(process.argv[2] ?? 'dist'), nav = await chromium.launch(), suma = { emojis: 0, exclamaciones: 0, palabras: 0, cajas: 0 }, tonos = new Set(), radios = new Set(), letras = new Set();
const D = { idioma: 'es', edad: 3, zona: 'Zona 10', paso: 3, guardados: [], hechos: ['2026-12-27'] };
const escenas = { primera: [null], hoy: [D], casa: [D, 'ver-casa'], guardados: [D, 'guardados'], ajustes: [D, 'perfil'] };
for (const [n, [d, toque]] of Object.entries(escenas)) {
  const c = await nav.newContext({ reducedMotion: 'reduce', viewport: { width: 360, height: 740 } }); await c.route((u) => u.hostname !== '127.0.0.1', (r) => r.abort());
  if (d) await c.addInitScript((x) => localStorage.setItem('finde:prefs', JSON.stringify(x)), d);
  const p = await c.newPage(); await p.clock.setFixedTime(new Date('2026-12-28T09:00:00-06:00')); await p.goto(srv.url); await p.getByTestId('listo').waitFor(); await p.waitForTimeout(300);
  if (toque && await p.getByTestId(toque).count()) await p.getByTestId(toque).first().click(); await p.waitForTimeout(400);
  const r = await p.evaluate(() => {
    const ve = (e) => { const q = e.getBoundingClientRect(); return q.width && q.top < innerHeight && q.bottom > 0; }, num = (s) => (s.match(/[\d.]+/g) ?? []).map(Number);
    const tono = (s) => { const [r, g, b, a = 1] = num(s), M = Math.max(r, g, b), m = Math.min(r, g, b); if (!a || M - m < 40) return null; const h = M === r ? ((g - b) / (M - m) + 6) % 6 : M === g ? (b - r) / (M - m) + 2 : (r - g) / (M - m) + 4; return Math.round(h * 60 / 40) % 9; };
    const o = { tonos: [], radios: [], letras: [], cajas: 0, texto: '' };
    for (const e of document.querySelectorAll('body *')) { if (!ve(e)) continue; const s = getComputedStyle(e), t = tono(s.backgroundColor); if (t !== null) o.tonos.push(t); const f = s.fill !== 'none' && e.tagName === 'path' ? tono(s.fill) : null; if (f !== null) o.tonos.push(f);
      if (parseFloat(s.borderTopLeftRadius) > 0) { o.radios.push(s.borderTopLeftRadius); if (e.getBoundingClientRect().height > 30) o.cajas++; }
      if ([...e.childNodes].some((k) => k.nodeType === 3 && k.textContent.trim())) { o.letras.push(s.fontSize); o.texto += ` ${[...e.childNodes].filter((k) => k.nodeType === 3).map((k) => k.textContent).join('')}`; } }
    return o;
  });
  r.tonos.forEach((x) => tonos.add(x)); r.radios.forEach((x) => radios.add(x)); r.letras.forEach((x) => letras.add(x));
  const v = { emojis: (r.texto.match(/\p{Extended_Pictographic}/gu) ?? []).length, exclamaciones: (r.texto.match(/!/g) ?? []).length, palabras: r.texto.trim().split(/\s+/).length, cajas: r.cajas };
  for (const k in v) suma[k] += v[k]; console.log(n.padEnd(10), JSON.stringify(v)); await c.close();
}
await nav.close(); srv.cerrar(); console.log('SOBRIO', JSON.stringify({ ...suma, tonos: tonos.size, radios: radios.size, letras: letras.size }));
