// Las 36 personas usan la app cada semana durante dos meses, con precios reales de 2026. Mide atractivo, acabado y si hay algo nuevo cada vez que vuelven. Uso: node scripts/semanas.mjs [semilla]; DIST=otra-carpeta para comparar versiones
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { entrar, servir } from './servidor.mjs';
import { PERFILES } from './perfiles.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
let s = Number(process.argv[2] ?? 1) * 7919 + 5; const az = () => (s = (s * 48271) % 2147483647) / 2147483647;
const datos = JSON.parse(readFileSync('datos/precios.json', 'utf8')), dia = (f, n) => new Date(Date.parse(f) + n * 864e5).toISOString().slice(0, 10);
const VISITAS = 8, srv = await servir(process.env.DIST ?? 'dist'), nav = await chromium.launch(), filas = [], fallas = {};
const hasta = (f, n) => { const c = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => k <= f)); const d = { ...datos, actualizado: `2098-01-${String(n + 10)}`, capital: c(datos.capital), departamentos: c(datos.departamentos) }; d.referencia = { ...datos.referencia, fecha: Object.keys(d.capital).at(-1) }; return d; };
const uno = async (x, i, semilla) => {
  // Mitad de las personas en meses movidos (octubre a diciembre) y mitad en meses más tranquilos (mayo a julio)
  let r = semilla; const suerte = () => (r = (r * 48271) % 2147483647) / 2147483647, inicio = i % 2 ? '2026-10-27' : '2026-05-20';
  const c = await nav.newContext({ reducedMotion: 'reduce', locale: { es: 'es-GT', en: 'en-US', ko: 'ko-KR' }[x.idioma], viewport: { width: x.an, height: x.al } }); await c.route((u) => u.hostname !== '127.0.0.1', (q) => q.abort());
  const p = await c.newPage(); p.setDefaultTimeout(4000); const mal = new Set(); p.on('pageerror', (e) => mal.add('error ' + e.message.slice(0, 60)));
  const id = (k) => p.getByTestId(k), hay = async (k) => (await id(k).count()) > 0, txt = async (k) => ((await hay(k)) ? id(k).first().textContent() : ''), monto = (t) => Number(t.replace(/,/g, '').match(/Q([\d.]+)/)?.[1] ?? 0);
  let toques = 0, palabras = 0; const tocar = async (k) => { await id(k).first().click(); toques++; };
  const revisar = async () => { const q = await p.evaluate(() => ({ corta: [...document.querySelectorAll('[dir=auto]')].filter((t) => t.getBoundingClientRect().width && (t.scrollWidth > t.clientWidth + 1 || t.scrollHeight > t.clientHeight + 3) && getComputedStyle(t).overflowX !== 'visible').map((t) => t.textContent.slice(0, 30)), ancho: document.documentElement.scrollWidth > innerWidth, chico: [...document.querySelectorAll('[role=button],[role=tab],[role=link]')].filter((b) => { const z = b.getBoundingClientRect(); return z.width && (z.width < 43.5 || z.height < 43.5); }).map((b) => b.dataset.testid), roto: /NaN|undefined|null|Infinity/.test(document.body.innerText), n: document.body.innerText.trim().split(/\s+/).length }));
    palabras += q.n; q.corta.forEach((k) => mal.add('cortado ' + k)); q.chico.forEach((k) => mal.add('botón chico ' + k)); if (q.ancho) mal.add('desborda'); if (q.roto) mal.add('texto roto'); };
  let antes = null; const v = [];
  for (let n = 0; n < VISITAS; n++) {
    toques = palabras = 0; const hoy = dia(inicio, n * 7), d = hasta(hoy, n);
    await p.clock.setFixedTime(new Date(`${hoy}T18:00:00-06:00`)); await p.goto(srv.url); await p.evaluate((t) => localStorage.setItem('galon:datos', t), JSON.stringify(d)); await p.reload(); await entrar(p);
    if (!n) await p.evaluate(([dep, mun, comb, tanque, servicio]) => { const k = 'galon:prefs'; localStorage.setItem(k, JSON.stringify({ ...JSON.parse(localStorage.getItem(k) ?? '{}'), dep, mun, comb, tanque, servicio, elegido: true })); }, [x.dep, x.mun, x.comb, x.tanque, x.servicio]).then(() => p.reload()).then(() => entrar(p));
    await p.waitForTimeout(40); const cifra = await txt('semana-cambio'), espera = await hay('hay-nuevo'); await revisar();
    const base = Number((await txt('semana-precio')).replace(/[^\d.]/g, '')) + (suerte() - 0.4) * 1.5; for (const k of base.toFixed(2).replace('.', '')) await tocar(`t-${k}`);
    if (await hay('corregir')) { await tocar('corregir'); } else { await revisar(); if (await hay('anotar')) await tocar('anotar'); }
    await tocar('ir-precios'); await p.waitForTimeout(30); await revisar(); const pista = await txt('pista'), juego = await hay('adivina-sube'), res = await hay('resultado');
    if (juego) { const a = await p.evaluate(() => /10/.test(document.querySelector('[data-testid=pista]').textContent)); await tocar(`adivina-${a && suerte() < 0.6 ? (await id('pista').textContent()).match(/subió|rose|올랐/) ? 'sube' : 'baja' : ['sube', 'igual', 'baja'][Math.floor(suerte() * 3)]}`); }
    await tocar('ir-cargas'); await p.waitForTimeout(20); await revisar(); const total = await txt('mes-total'), barras = await hay('meses');
    const cosas = [await hay('mes-total'), barras, juego, res, true /* gráfica */].filter(Boolean).length;
    v.push({ atr: (monto(cifra) >= 5 ? 10 : 0) + cosas * 2 + (juego || res ? 10 : 0), volver: antes ? (cifra !== antes.cifra ? 10 : 0) + (espera ? 10 : 0) + (pista && pista !== antes.pista ? 10 : 0) + (total && total !== antes.total ? 10 : 0) : null, nada: antes ? cifra === antes.cifra && !espera && !(pista && pista !== antes.pista) : null, seg: palabras / 4 + toques * 1.3 });
    antes = { cifra, pista, total };
  }
  await c.close(); for (const k of mal) (fallas[k] ??= []).push(`${x.quien} ${x.an}x${x.al} ${x.idioma}`);
  const prom = (k) => { const l = v.map((z) => z[k]).filter((z) => z !== null); return l.reduce((a, b) => a + Number(b), 0) / l.length; };
  filas.push({ x, atr: prom('atr'), acab: Math.max(0, 30 - mal.size * 6), volver: prom('volver'), nada: prom('nada'), seg: prom('seg'), primera: v[0].seg });
};
let i = 0; await Promise.all(Array.from({ length: 4 }, async () => { while (i < PERFILES.length) { const k = i++; await uno(PERFILES[k], k, Math.floor(az() * 2e9) + 1).catch((e) => { filas.push({ x: PERFILES[k], atr: 0, acab: 0, volver: 0, nada: 1, seg: 0, primera: 0 }); (fallas[e.message.split('\n')[0]] ??= []).push(PERFILES[k].quien); }); } }));
await nav.close(); srv.cerrar(); const m = (k) => filas.reduce((a, f) => a + f[k], 0) / filas.length;
console.log(`SEMANAS ${(m('atr') + m('acab') + m('volver')).toFixed(1)} / 100 | atractivo ${m('atr').toFixed(1)}/30, acabado ${m('acab').toFixed(1)}/30, volver ${m('volver').toFixed(1)}/40 | vuelve y no hay nada nuevo ${(100 * m('nada')).toFixed(0)}% | por visita ${m('seg').toFixed(0)} s si lo lee todo, primera ${m('primera').toFixed(0)} s`);
for (const [k, l] of Object.entries(fallas)) console.log(' ', k, l.length, l.slice(0, 2));
