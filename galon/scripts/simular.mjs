// Cada persona simulada usa la app de verdad: configura, marca un precio y vuelve otro día. Uso: npm run build:web && npm run simular
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { entrar, servir } from './servidor.mjs';
import { PERFILES as TITULARES, control } from './perfiles.mjs';
const PERFILES = process.argv[2] === 'control' ? control(JSON.parse(readFileSync('datos/precios.json', 'utf8'))) : TITULARES;
const { chromium } = createRequire(import.meta.url)('playwright');
mkdirSync('pruebas', { recursive: true });
const datos = JSON.parse(readFileSync('datos/precios.json', 'utf8'));
for (const x of PERFILES) if (!datos.referencia.municipios[x.dep]?.some((m) => m[0] === x.mun)) throw Error(`no existe ${x.mun}, ${x.dep}`);
const srv = await servir('dist'), nav = await chromium.launch(), filas = [];
const AHORA = new Date('2026-12-23T11:00:00-06:00');
const agranda = (k) => { if (k === 1) return; const f = () => document.querySelectorAll('[dir=auto]').forEach((x) => { if (x.dataset.k || x.ariaHidden || x.closest('[data-testid=visor],[data-testid=semana-cambio],[data-testid=respuesta],[data-testid^="t-"],[data-testid^="idioma-"]') || x.textContent === 'Galón Justo') return; x.dataset.k = 1; const s = getComputedStyle(x); x.style.fontSize = parseFloat(s.fontSize) * k + 'px'; x.style.lineHeight = parseFloat(s.lineHeight) * k + 'px'; }); f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true }); };
const uno = async (x, n) => {
  const c = await nav.newContext({ reducedMotion: 'reduce', locale: { es: 'es-GT', en: 'en-US', ko: 'ko-KR' }[x.idioma], viewport: { width: x.an, height: x.al } }); await c.route((u) => u.hostname !== '127.0.0.1', (r) => r.abort());
  const p = await c.newPage(), errores = []; let toques = 0; p.on('pageerror', (e) => errores.push(e.message));
  const abrir = async () => { await p.clock.setFixedTime(AHORA); await p.goto(srv.url); await entrar(p); await p.evaluate(agranda, x.letra); await p.waitForTimeout(60); };
  const id = (s) => p.locator(`[data-testid="${s}"]`), tocar = async (s) => { await id(s).click({ timeout: 4000 }); toques++; };
  const entera = async (s) => { const b = await id(s).boundingBox(); return !!b && b.y >= 0 && b.y + b.height <= x.al + 1; };
  const cortados = () => p.evaluate(() => [...document.querySelectorAll('[dir=auto]')].filter((t) => t.getBoundingClientRect().width && (t.scrollWidth > t.clientWidth + 1 || t.scrollHeight > t.clientHeight + 3) && getComputedStyle(t).overflowX !== 'visible').map((t) => t.textContent));
  const marcar = async () => { for (const k of x.precio.toFixed(2).replace('.', '')) await tocar(`t-${k}`); };
  // Primera vez: lugar, combustible y servicio
  await p.clock.setFixedTime(AHORA); await p.goto(srv.url); await id('intro').waitFor(); await p.evaluate(agranda, x.letra); await p.waitForTimeout(60);
  const laminas = await cortados(); for (let i = 0; i < 2; i++) { if (!(await entera('intro-sigue'))) laminas.push(`lámina ${i + 1}: botón fuera`); if (PERFILES === TITULARES) await p.screenshot({ path: `pruebas/${String(n + 1).padStart(2, '0')}-lamina${i + 1}.png` }); await id('intro-sigue').click(); await p.waitForTimeout(40); if (!i) laminas.push(...await cortados()); }
  await abrir(); const corta = [...laminas, ...await cortados()];
  const pregunta = !!(await id('donde').count()) && await entera('donde') && await entera('semana-cambio');
  if (x.dep !== 'Guatemala' || x.mun !== 'Guatemala') { await tocar('abrir-lugar'); await id('buscar').fill(x.busca ?? x.mun.slice(0, 5).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()); toques += 1; await tocar(`mun-${x.dep}-${x.mun}`); }
  if (x.comb) await tocar(`comb-${x.comb}`); await marcar(); await tocar(`primera-${x.servicio}`); const primera = toques;
  // Vuelve otro día: ya no configura nada
  await p.evaluate((g) => { const k = 'galon:prefs', v = JSON.parse(localStorage.getItem(k) ?? '{}'); localStorage.setItem(k, JSON.stringify({ ...v, tanque: g })); }, x.tanque);
  await abrir(); corta.push(...await cortados());
  const sobra = await p.evaluate(() => { const b = document.querySelector("[data-testid=t-0]").getBoundingClientRect(); return Math.round(b.bottom - innerHeight); }); const teclado = await entera('t-0'), cambio = await entera('semana-cambio') && await entera('semana-tanque');
  if (PERFILES === TITULARES) await p.screenshot({ path: `pruebas/${String(n + 1).padStart(2, '0')}-inicio.png` });
  toques = 0; await marcar(); const vuelta = toques; await p.waitForTimeout(50);
  const nivel = await p.evaluate(() => document.querySelector('[data-testid^="nivel-"],[data-testid=raro]')?.dataset.testid.replace('nivel-', ''));
  const respuesta = await entera('respuesta') && await entera('tanque'), justo = await entera('justo'), otro = await entera('otro'); corta.push(...await cortados());
  if (PERFILES === TITULARES) await p.screenshot({ path: `pruebas/${String(n + 1).padStart(2, '0')}-respuesta.png` });
  // La frase no puede contradecir al veredicto, ni llamar oficial a un número estimado
  const frase = await p.evaluate(() => document.querySelector('[data-testid=tanque]')?.textContent ?? ''), cuerpo = await p.evaluate(() => document.body.innerText);
  const contradice = (nivel === 'bueno' && /de más|extra|더 내요/.test(frase)) || (/caro|algo/.test(nivel ?? '') && !/de más|extra|더 내요/.test(frase)) || /Precio oficial de referencia|Official reference|공식 기준 가격/.test(cuerpo);
  const ancho = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  await c.close();
  // 100 puntos: acierto 30 (15 el veredicto, 15 que no se contradiga), rapidez 25 (10 de ellos por preguntar dónde carga la primera vez), sin deslizar 25, se lee completo 20
  const nota = { acierto: (x.espera.includes(nivel) ? 15 : 0) + (contradice ? 0 : 15), rapidez: (vuelta <= 4 ? 10 : 0) + (primera <= 10 ? 5 : 0) + (pregunta ? 10 : 0), aLaVista: (teclado ? 8 : 0) + (cambio ? 7 : 0) + (respuesta ? 6 : 0) + (justo ? 2 : 0) + (otro ? 2 : 0), legible: corta.length || ancho || errores.length ? 0 : 20 };
  filas.push({ n, ...x, nivel, primera, vuelta, sobra, contradice, pregunta, teclado, cambio, respuesta, justo, otro, corta: [...new Set(corta)], ancho, errores, nota, total: Object.values(nota).reduce((a, b) => a + b) });
};
let i = 0; await Promise.all(Array.from({ length: 4 }, async () => { while (i < PERFILES.length) { const k = i++; await uno(PERFILES[k], k).catch((e) => filas.push({ n: k, ...PERFILES[k], total: 0, fallo: e.message.split('\n')[0] })); } }));
await nav.close(); srv.cerrar(); filas.sort((a, b) => a.n - b.n);
const m = (k) => (filas.reduce((a, f) => a + (f.nota?.[k] ?? 0), 0) / filas.length).toFixed(1);
console.log(`NOTA ${(filas.reduce((a, f) => a + f.total, 0) / filas.length).toFixed(1)} / 100 | acierto ${m('acierto')}/30, rapidez ${m('rapidez')}/25, a la vista ${m('aLaVista')}/25, legible ${m('legible')}/20`);
for (const f of filas.filter((f) => f.total < 100)) console.log(`${f.n + 1}. ${f.quien} (${f.idioma}, ${f.an}x${f.al} x${f.letra}) ${f.total}:`, f.fallo ?? [!f.espera.includes(f.nivel) && `dijo ${f.nivel}, esperaba ${f.espera}`, f.contradice && 'se contradice', !f.pregunta && 'no pregunta dónde carga', f.primera > 10 && `primera vez ${f.primera} toques`, !f.teclado && `teclado cortado ${f.sobra}px`, !f.cambio && 'cambio no visible', !f.respuesta && 'respuesta fuera', !f.justo && 'referencia fuera', !f.otro && 'otro precio fuera', f.corta.length && `cortado: ${f.corta.join(' | ')}`, f.ancho && 'desborda', ...f.errores].filter(Boolean).join('; '));
