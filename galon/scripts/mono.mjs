// Toques al azar durante un rato, en muchos teléfonos: la app nunca debe caerse, quedar en blanco, mostrar NaN ni contradecirse. Uso: node scripts/mono.mjs [segundos] [semilla]
import { createRequire } from 'node:module';
import { entrar, servir } from './servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
let s = Number(process.argv[3] ?? 1) * 7919 + 3; const az = (n) => (s = (s * 48271) % 2147483647) % n;
const fin = Date.now() + Number(process.argv[2] ?? 40) * 1000, srv = await servir(process.env.DIST ?? 'dist'), nav = await chromium.launch(), malos = {}; let toques = 0, sesiones = 0;
const uno = async () => { while (Date.now() < fin) {
  sesiones++; const vp = [[320, 568], [360, 640], [360, 740], [412, 915], [800, 1280], [740, 360]][az(6)], c = await nav.newContext({ reducedMotion: 'reduce', locale: ['es-GT', 'es-GT', 'en-US', 'ko-KR', 'fr-FR'][az(5)], viewport: { width: vp[0], height: vp[1] } }); await c.route((u) => u.hostname !== '127.0.0.1', (r) => r.abort());
  const p = await c.newPage(), pasos = []; const mal = (m) => { (malos[m] ??= []).length < 3 && malos[m].push(`${vp.join('x')} ${pasos.slice(-8).join(' > ')}`); }; p.on('pageerror', (e) => mal('error ' + e.message.slice(0, 80)));
  await p.clock.setFixedTime(new Date(Date.parse('2026-12-21T12:00:00Z') + az(40) * 864e5 / 2)); await p.goto(srv.url); await entrar(p);
  for (let i = 0; i < 60 && Date.now() < fin; i++) {
    const r = await p.evaluate((n) => { const m = document.querySelector('[data-testid=lugar],[data-testid=ajustes-hoja]'), b = [...(m ?? document).querySelectorAll('[role=button],[role=tab]')]; if (!b.length) return null; const x = b[n % b.length], id = x.dataset.testid; x.click(); return id; }, az(1e6));
    if (!r) { mal('sin botones'); break; } pasos.push(r); toques++; await p.waitForTimeout(8);
    if (az(25) === 0) { await p.waitForTimeout(150); await p.reload(); await entrar(p); pasos.push('reabrir'); }
    const q = await p.evaluate(() => { const t = document.body.innerText, n = document.querySelectorAll('[data-testid^="nivel-"],[data-testid=raro],[data-testid=consulta] [data-testid=sin-datos],[data-testid=t-0],[data-testid=hoy],[data-testid=precios],[data-testid=calcular],[data-testid=cargas]').length, b = [...document.querySelectorAll('[role=button]')].filter((x) => { const r = x.getBoundingClientRect(); return r.width && (r.width < 43.5 || r.height < 43.5); }).map((x) => x.dataset.testid); return { raro: /NaN|undefined|null|Infinity|\[object/.test(t), n, ancho: document.documentElement.scrollWidth > innerWidth + 1, b, nombre: [...document.querySelectorAll('[role=button]')].filter((x) => !(x.ariaLabel || x.innerText.trim())).length }; });
    if (q.raro) mal('texto roto'); if (q.n !== 1) mal(`${q.n} estados a la vez`); if (q.ancho) mal('desborda'); if (q.b.length) mal('botón chico: ' + q.b.join(',')); if (q.nombre) mal('botón sin nombre');
  }
  await c.close();
} };
await Promise.all([uno(), uno(), uno()]); await nav.close(); srv.cerrar(); console.log(`MONO ${sesiones} sesiones, ${toques} toques, problemas:`, malos);
