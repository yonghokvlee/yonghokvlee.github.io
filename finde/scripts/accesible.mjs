// ¿La puede usar alguien con poca vista o con lector de pantalla? Contraste, nombres de los botones y tamaño para tocar, en tres idiomas y ocho pantallas.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { servir } from './servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const agenda = JSON.parse(readFileSync('datos/eventos.json', 'utf8')), x = { es: 'Fiestas', en: 'Parties', ko: '파티' };
const remoto = { ...agenda, anuncios: [{ id: 'x', negocio: 'Prueba', titulo: x, texto: x, url: 'https://ejemplo.com/', desde: '2026-01-01', hasta: '2027-12-31' }] };
const srv = await servir('dist'), nav = await chromium.launch(), fallas = new Map(); let total = 0;
const pantallas = { inicio: async () => {}, portada: async () => {}, zonas: (p) => p.getByTestId('elegir-zona').click(), ajustes: (p) => p.getByTestId('perfil').click(), guardados: (p) => p.getByTestId('guardados').click(), semana: (p) => p.getByTestId('ver-semana').click(), mas: (p) => p.getByTestId('ver-mas').click(), eventos: (p) => p.getByTestId('ver-eventos').click(), centros: async (p) => { await p.getByTestId('ver-eventos').click(); await p.getByTestId('por-lugar').click(); await p.getByTestId('abrir-centro-Interplaza Villalobos').click(); }, abierta: (p) => p.locator('[data-testid^="abrir-"]').first().click() };
const uno = async (i, n) => {
  const c = await nav.newContext({ reducedMotion: 'reduce', viewport: { width: 360, height: 740 } });
  await c.route((u) => u.hostname !== '127.0.0.1', (r) => (r.request().url().endsWith('eventos.json') ? r.fulfill({ json: remoto, headers: { 'access-control-allow-origin': '*' } }) : r.abort()));
  await c.addInitScript(([idioma, paso]) => localStorage.setItem('finde:prefs', JSON.stringify({ idioma, paso, guardados: ['museo-ninos'] })), [i, ['portada', 'zonas'].includes(n) ? 0 : 3]);
  const p = await c.newPage(); await p.clock.setFixedTime(new Date('2026-12-26T09:00:00-06:00')); await p.goto(srv.url); await p.getByTestId(['portada', 'zonas'].includes(n) ? 'portada' : 'anuncio-tres').waitFor(); await pantallas[n](p); await p.waitForTimeout(400);
  const r = await p.evaluate(() => {
    const num = (s) => (s.match(/[\d.]+/g) ?? []).map(Number), lum = ([r, g, b]) => [r, g, b].map((v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((a, v, k) => a + v * [0.2126, 0.7152, 0.0722][k], 0);
    const fondo = (e) => { for (; e; e = e.parentElement) { const c = num(getComputedStyle(e).backgroundColor); if (c.length === 3 || c[3] > 0.9) return c; } return [255, 255, 255]; };
    const mal = []; let total = 0;
    for (const t of document.querySelectorAll('[dir=auto]')) { if (t.closest('[aria-hidden=true]')) continue; 
      if (![...t.childNodes].some((k) => k.nodeType === 3 && k.textContent.trim())) continue;
      const s = getComputedStyle(t), a = lum(num(s.color)), b = lum(fondo(t)), k = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), f = parseFloat(s.fontSize), grande = f >= 24 || (f >= 18.66 && +s.fontWeight >= 700);
      total++; if (k < (grande ? 3 : 4.5)) mal.push(`contraste ${k.toFixed(1)}: ${t.textContent.slice(0, 24)}`);
    }
    for (const e of document.querySelectorAll('[role=button],[role=tab],[role=link],a')) {
      const q = e.getBoundingClientRect(); if (!q.width) continue; total++;
      if (!(e.getAttribute('aria-label') || e.textContent.trim())) mal.push(`botón sin nombre: ${e.dataset.testid}`);
      if (q.width < 43.5 || q.height < 43.5) mal.push(`botón chico ${q.width | 0}x${q.height | 0}: ${e.dataset.testid ?? e.textContent.slice(0, 20)}`);
    }
    return { mal, total };
  });
  total += r.total; for (const m of r.mal) { const k = m.replace(/-[a-z0-9-]+$/, ''); fallas.set(k, (fallas.get(k) ?? 0) + 1); } await c.close();
};
await Promise.all(['es', 'en', 'ko'].flatMap((i) => Object.keys(pantallas).map((n) => uno(i, n))));
await nav.close(); srv.cerrar(); const m = [...fallas.values()].reduce((a, b) => a + b, 0);
console.log(`ACCESIBLE ${(100 * (1 - m / total)).toFixed(1)}% de ${total} revisiones`); for (const [k, n] of [...fallas].sort((a, b) => b[1] - a[1]).slice(0, 25)) console.log(n, k);
