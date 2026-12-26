// Cada persona simulada usa la app de verdad: configura, marca un precio y vuelve otro día. Uso: npm run build:web && npm run simular
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { servir } from './servidor.mjs';
import { PERFILES as TITULARES, control } from './perfiles.mjs';
const PERFILES = process.argv[2] === 'control' ? control(JSON.parse(readFileSync('datos/precios.json', 'utf8'))) : TITULARES;
const { chromium } = createRequire(import.meta.url)('playwright');
mkdirSync('pruebas', { recursive: true });
const datos = JSON.parse(readFileSync('datos/precios.json', 'utf8'));
for (const x of PERFILES) if (!datos.referencia.municipios[x.dep]?.some((m) => m[0] === x.mun)) throw Error(`no existe ${x.mun}, ${x.dep}`);
const srv = await servir('dist'), nav = await chromium.launch(), filas = [];
const AHORA = new Date('2026-12-23T11:00:00-06:00');
const agranda = (k) => { if (k === 1) return; const f = () => document.querySelectorAll('[dir=auto]').forEach((x) => { if (x.dataset.k || x.ariaHidden || x.closest('[data-testid=visor],[data-testid=limite],[data-testid=mapa],[data-testid=respuesta],[data-testid^="t-"],[data-testid^="ir-"],[data-testid^="idioma-"]')) return; x.dataset.k = 1; const s = getComputedStyle(x); x.style.fontSize = parseFloat(s.fontSize) * k + 'px'; x.style.lineHeight = parseFloat(s.lineHeight) * k + 'px'; }); f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true }); };
const uno = async (x, n) => {
  const c = await nav.newContext({ reducedMotion: 'reduce', locale: { es: 'es-GT', en: 'en-US', ko: 'ko-KR' }[x.idioma], viewport: { width: x.an, height: x.al } }); await c.route((u) => u.hostname !== '127.0.0.1', (r) => r.abort());
  const p = await c.newPage(), errores = [], corta = []; let toques = 0; p.on('pageerror', (e) => errores.push(e.message));
  const abrir = async () => { await p.clock.setFixedTime(AHORA); await p.goto(srv.url); await p.locator('[data-testid=listo],[data-testid=intro]').first().waitFor(); await p.evaluate(agranda, x.letra); await p.waitForTimeout(60); };
  const id = (s) => p.locator(`[data-testid="${s}"]`), tocar = async (s) => { await id(s).click({ timeout: 4000 }); toques++; };
  const entera = async (s) => { const b = await id(s).boundingBox({ timeout: 2000 }).catch(() => null); return !!b && b.y >= 0 && b.y + b.height <= x.al - 56; };
  const foto = async (k) => { if (PERFILES === TITULARES) await p.screenshot({ path: `pruebas/${String(n + 1).padStart(2, '0')}-${k}.png` }); };
  const cortados = () => p.evaluate(() => [...document.querySelectorAll('[dir=auto]')].filter((t) => t.dataset.testid !== 'direccion' && t.getBoundingClientRect().width && (t.scrollWidth > t.clientWidth + 1 || t.scrollHeight > t.clientHeight + 3) && getComputedStyle(t).overflowX !== 'visible').map((t) => t.textContent));
  // Primera vez: las dos láminas, contestando lo que no viene ya elegido
  await abrir(); corta.push(...await cortados()); await foto('lamina1'); await tocar('intro-sigue'); await p.waitForTimeout(40); corta.push(...await cortados()); await foto('lamina2');
  if (x.dep !== 'Guatemala' || x.mun !== 'Guatemala') { await tocar('sitio-otro'); await id('buscar').fill(x.busca ?? x.mun.slice(0, 5).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()); toques++; await tocar(`mun-${x.dep}-${x.mun}`); }
  if (x.tanque <= 5) await tocar('auto-moto'); else if (x.tanque >= 17) await tocar('auto-pickup'); if (x.comb) await tocar(`comb-${x.comb}`); if (x.servicio === 'c') await tocar('serv-c');
  await tocar('intro-sigue'); await id('hoy').waitFor(); const primera = toques; await p.waitForTimeout(50); corta.push(...await cortados()); await foto('hoy');
  // Lo que se quiere saber de un vistazo: el límite, cómo viene el precio y cuánto se ahorra
  const limite = await entera('limite'), semana = await entera('semana'), dinero = await entera('ahorro') || await entera('atienden') || await entera('vecino-0') || await id('rango').evaluate((e) => e.getBoundingClientRect().top < innerHeight - 100).catch(() => false);
  await tocar('ir-revisar'); toques = 0; for (const k of x.precio.toFixed(2).replace('.', '')) await tocar(`t-${k}`); const vuelta = toques; await p.waitForTimeout(50); corta.push(...await cortados()); await foto('respuesta');
  const nivel = await p.evaluate(() => document.querySelector('[data-testid^="nivel-"],[data-testid=raro]')?.dataset.testid.replace('nivel-', '')), respuesta = await entera('respuesta') && await entera('tanque'), otro = await entera('otro');
  const frase = await p.evaluate(() => document.querySelector('[data-testid=tanque]')?.textContent ?? ''), contradice = (/bueno|normal/.test(nivel) && /más que|above|더 내요/.test(frase)) || (/caro|algo/.test(nivel ?? '') && !/más que|above|더 내요/.test(frase));
  for (const k of ['precios', 'calcular', 'cargas']) { await tocar(`ir-${k}`); await p.waitForTimeout(30); corta.push(...await cortados()); }
  const ancho = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth); await c.close();
  // 100 puntos: acierto 30 (15 el veredicto, 15 que no se contradiga), rapidez 20, a la vista sin deslizar 30, se lee completo 20
  const nota = { acierto: (x.espera.includes(nivel) ? 15 : 0) + (contradice ? 0 : 15), rapidez: (vuelta <= 4 ? 10 : 0) + (primera <= 8 ? 10 : 0), aLaVista: (limite ? 12 : 0) + (dinero ? 8 : 0) + (semana ? 2 : 0) + (respuesta ? 6 : 0) + (otro ? 2 : 0), legible: corta.length || ancho || errores.length ? 0 : 20 };
  filas.push({ n, ...x, nivel, primera, vuelta, limite, semana, dinero, contradice, respuesta, otro, corta: [...new Set(corta)], ancho, errores, nota, total: Object.values(nota).reduce((a, b) => a + b) });
};
let i = 0; await Promise.all(Array.from({ length: 4 }, async () => { while (i < PERFILES.length) { const k = i++; await uno(PERFILES[k], k).catch((e) => filas.push({ n: k, ...PERFILES[k], total: 0, fallo: e.message.split('\n')[0] })); } }));
await nav.close(); srv.cerrar(); filas.sort((a, b) => a.n - b.n);
const m = (k) => (filas.reduce((a, f) => a + (f.nota?.[k] ?? 0), 0) / filas.length).toFixed(1);
console.log(`NOTA ${(filas.reduce((a, f) => a + f.total, 0) / filas.length).toFixed(1)} / 100 | acierto ${m('acierto')}/30, rapidez ${m('rapidez')}/20, a la vista ${m('aLaVista')}/30, legible ${m('legible')}/20`);
for (const f of filas.filter((f) => f.total < 100)) console.log(`${f.n + 1}. ${f.quien} (${f.idioma}, ${f.an}x${f.al} x${f.letra}) ${f.total}:`, f.fallo ?? [!f.espera.includes(f.nivel) && `dijo ${f.nivel}, esperaba ${f.espera}`, f.contradice && 'se contradice', f.primera > 8 && `primera vez ${f.primera} toques`, !f.limite && 'límite fuera', !f.semana && 'cambio fuera', !f.dinero && 'ahorro fuera', !f.respuesta && 'respuesta fuera', !f.otro && 'otro precio fuera', f.corta.length && `cortado: ${f.corta.join(' | ')}`, f.ancho && 'desborda', ...f.errores].filter(Boolean).join('; '));
