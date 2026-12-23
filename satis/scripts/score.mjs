// Calificador de 100 puntos. Los criterios están en docs/평가기준.md y se fijaron antes de programar la app.
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { promisify } from 'node:util';
import sharp from 'sharp';
import { ITEMS } from '../src/data/banco.ts';
import { GENTE } from './simular.mjs';
const env = { ...process.env, EXPO_OFFLINE: '1', CI: '1', NODE_NO_WARNINGS: '1' };
const correr = (c, a, mas = {}) => promisify(execFile)(c, a, { env: { ...env, ...mas }, timeout: 280000, maxBuffer: 1e8 }).then((r) => ({ ok: true, s: r.stdout + r.stderr }), (e) => ({ ok: false, s: `${e.stdout ?? ''}${e.stderr ?? ''}${e.message}` }));
const leer = (d) => readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? leer(`${d}/${f.name}`) : [`${d}/${f.name}`]));
mkdirSync('.cache', { recursive: true });
const filas = [], nota = (id, pts, ok, detalle = '') => filas.push({ id, pts, ok: !!ok, detalle: String(detalle).slice(0, 400) });
const [web, android, tipos, logica, banco, segundo, ciego, sim, textos, config, cabe] = await Promise.all([
  correr('npx', ['expo', 'export', '-p', 'web', '--output-dir', 'dist']), correr('npx', ['expo', 'export', '-p', 'android', '--output-dir', 'dist-android']), correr('npx', ['tsc', '--noEmit']),
  correr('node', ['--test', '--test-reporter=tap', 'tests/logic.test.ts']), correr('node', ['scripts/banco.mjs']), correr('node', ['scripts/recalcular.mjs']), correr('node', ['scripts/ciego.mjs', 'comparar']), correr('node', ['scripts/simular.mjs', '--json']), correr('node', ['scripts/textos.mjs']), correr('npx', ['expo', 'config', '--type', 'introspect', '--json']), correr('node', ['scripts/cabe.mjs']),
]);
if (!web.ok) console.error(web.s.slice(-1500));
// El cuarto imita la letra grande del teléfono (1.3).
const TAM = [['360x640', 'es'], ['393x852', 'ko'], ['440x956', 'en'], ['360x640', 'es', '1.3']];
const [cap, ...e2e] = await Promise.all([correr('node', ['scripts/capturas.mjs']), ...TAM.map(async ([t, i, g]) => { const r = await correr('node', ['tests/e2e.mjs', t, i], g ? { LETRA: g } : {}); return r.ok ? JSON.parse(readFileSync(`.cache/e2e-${t}-${i}${g ? '-grande' : ''}.json`, 'utf8')) : { roto: r.s.slice(-300) }; })]);
const b = JSON.parse(banco.s.slice(banco.s.indexOf('{'), banco.s.lastIndexOf('}') + 1)), f = b.fallos ?? b.f ?? b;
nota('A1', 5, !f.A1.length, f.A1); nota('A2', 4, !f.A2.length, f.A2); nota('A3', 3, !f.A3.length, f.A3);
nota('A4', 6, !f.A4.length && segundo.ok, segundo.s.trim()); nota('A5', 7, ciego.s.trim() === '[]', ciego.s);
const s = JSON.parse(sim.s.slice(sim.s.indexOf('{')));
for (const [id, p] of [['B1', 5], ['B2', 7], ['B3', 6]]) nota(id, p, !s.f[id].length, s.f[id]);
nota('B4', 4, /^ok \d+ - B4 /m.test(logica.s) && logica.ok, logica.ok ? '' : logica.s.slice(0, 300));
const d = (k) => e2e.flatMap((r, i) => (r.roto ? [`${TAM[i]}: ${r.roto}`] : r[k].map((x) => `${TAM[i]}: ${x}`)));
nota('B5', 3, /^ok \d+ - B5 /m.test(logica.s) && !d('D5').length && !d('ADS').length, d('ADS'));
for (const [id, p] of [['C1', 6], ['C2', 5], ['C3', 4]]) nota(id, p, !s.f[id].length, s.f[id]);
for (const [id, p] of [['D1', 4], ['D2', 4], ['D3', 4], ['D4', 2], ['D5', 6]]) nota(id, p, !d(id).length && (id !== 'D3' || (textos.s.trim() === '[]' && cabe.ok)), [...new Set(d(id)), ...(id === 'D3' && !cabe.ok ? [cabe.s] : [])].join(' | '));
// Atractivo, tiempo dentro de la app y «ajá» (pedido el 23/12). Medido con las 34 personas y con la app real.
const lento = Math.min(...GENTE.map((g) => g.ppm)), vis = e2e[0].medidas ?? {}, palabras = (vis['01-bienvenida']?.[0] ?? 999) + (vis['01-juego']?.[0] ?? 999), seg = (palabras / lento) * 60 + 2;
nota('M1', 4, seg <= 30, `${seg.toFixed(0)} s para quien lee ${lento} palabras por minuto`);
for (const [id, p] of [['M2', 3], ['M3', 3], ['T1', 4], ['T2', 3]]) nota(id, p, !s.f[id].length, s.f[id]);
nota('T3', 3, !d('T3').length, d('T3')); for (const [id, p] of [['H1', 4], ['H2', 4]]) nota(id, p, !s.f[id].length, s.f[id]); nota('H3', 2, !d('H3').length, d('H3'));
// Gusto y acabado (pedido el 23/12, ronda 28).
nota('F1', 3, !d('F1').length, d('F1')); for (const [id, p] of [['F2', 4], ['F3', 3]]) nota(id, p, !s.f[id].length, s.f[id]); nota('P1', 2, !d('P1').length, d('P1'));
{ const usados = leer('src').filter((x) => /\.tsx$/.test(x)).map((x) => readFileSync(x, 'utf8')).join('\n'), lic = readFileSync('LICENCIAS.md', 'utf8'), { DIBUJOS } = await import('../src/iconos.ts'), { HALLAZGOS } = await import('../src/data/hallazgos.ts'), sin = Object.values(HALLAZGOS).flat().filter((h) => !DIBUJOS[h.d]).map((h) => h.id); nota('P2', 2, !/<Icono d="/.test(usados) && !sin.length && ['Phosphor', 'd3-contour', 'Barlow'].every((x) => lic.includes(x)), sin); }
nota('P3', 2, !d('P3').length, d('P3'));
let cfg = {}; try { cfg = JSON.parse(config.s.slice(config.s.indexOf('{'), config.s.lastIndexOf('}') + 1)); } catch { /* inválida */ }
const deps = Object.keys(JSON.parse(readFileSync('package.json', 'utf8')).dependencies), rastreo = deps.filter((x) => /analytic|firebase|ads|admob|segment|amplitude|mixpanel|facebook|fbsdk|appsflyer|adjust|sentry/i.test(x));
const permisos = (cfg._internal?.modResults?.android?.manifest?.manifest?.['uses-permission'] ?? []).filter((x) => x.$['tools:node'] !== 'remove').map((x) => x.$['android:name'].split('.').pop());
nota('E1', 3, tipos.ok && permisos.length && !permisos.some((x) => !['VIBRATE', 'MODIFY_AUDIO_SETTINGS', 'POST_NOTIFICATIONS', 'RECEIVE_BOOT_COMPLETED', 'WAKE_LOCK'].includes(x)) && !rastreo.length, tipos.ok ? `permisos: ${permisos}` : tipos.s);
const hbc = android.ok ? leer('dist-android').filter((x) => x.endsWith('.hbc')) : [], mb = hbc.reduce((a, x) => a + statSync(x).size, 0) / 1048576;
nota('E2', 3, hbc.length === 1 && mb <= 5, android.ok ? `${mb.toFixed(1)} MB` : android.s.slice(-300));
const t = JSON.parse(readFileSync('store/ficha.json', 'utf8')), largo = (x) => [...x].length;
nota('E3', 3, largo(t.nombre) <= 30 && largo(t.descripcionCorta) <= 80 && largo(t.descripcion) <= 4000 && t.descripcion.includes(`${ITEMS.length} preguntas`) && /No representa a la Universidad de San Carlos/.test(t.descripcion) && t.descripcion.includes('https://sun.usac.edu.gt'), `nombre ${largo(t.nombre)}, corta ${largo(t.descripcionCorta)}, ${ITEMS.length} preguntas`);
const meta = (x) => (existsSync(x) ? sharp(x).metadata() : {}), ic = await meta('store/play/icono-512.png'), gr = await meta('store/play/grafico-1024x500.png'), cs = cap.ok ? await Promise.all(readdirSync('store/play').filter((x) => x.startsWith('captura')).map((x) => sharp(`store/play/${x}`).metadata())) : [];
nota('E4', 2, ic.width === 512 && ic.height === 512 && gr.width === 1024 && gr.height === 500 && cs.length >= 4 && cs.every((m) => m.width === 1080 && m.height === 1920), cap.ok ? `${cs.length} capturas` : cap.s.slice(-300));
nota('E5', 1, existsSync('store/privacidad.html') && existsSync('store/soporte.html') && !rastreo.length, rastreo);
// E6: la última corrida buena en Android tiene que ser de este mismo código.
const rama = (await correr('git', ['rev-parse', '--abbrev-ref', 'HEAD'])).s.trim(), api = await correr('gh', ['api', '-X', 'GET', 'repos/yonghokvlee/yonghokvlee.github.io/actions/workflows/satis-android.yml/runs', '-f', `branch=${rama}`, '-f', 'status=success', '-f', 'per_page=1']);
const run = api.ok ? JSON.parse(api.s).workflow_runs?.[0] : null, igual = run && (await correr('git', ['diff', '--quiet', run.head_sha, '--', 'src', 'App.tsx', 'index.ts', 'app.json', 'package.json', 'package-lock.json', 'assets'])).ok;
nota('E6', 3, igual, run ? `corrida ${run.id}${igual ? '' : ' es de otro código'}` : 'sin corrida buena en Android');
const total = filas.reduce((a, x) => a + (x.ok ? x.pts : 0), 0), maximo = filas.reduce((a, x) => a + x.pts, 0);
for (const x of filas) console.log(`${x.ok ? 'OK   ' : 'FALLA'} ${x.id}  ${x.ok ? x.pts : 0}/${x.pts}  ${x.detalle}`);
console.log(`\nTOTAL ${total}/${maximo}`); writeFileSync('.cache/score.json', JSON.stringify({ total, maximo, filas }, null, 1)); process.exit(total === maximo ? 0 : 1);
