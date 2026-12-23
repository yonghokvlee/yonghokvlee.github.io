// Calificador de 100 puntos. Los criterios están en docs/평가기준.md y se fijaron antes de programar la app.
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { promisify } from 'node:util';
import sharp from 'sharp';
import { CATEGORIAS } from '../src/data/palabras.ts';
import { PREGUNTAS } from '../src/data/trivia.ts';
const env = { ...process.env, EXPO_OFFLINE: '1', CI: '1', NODE_NO_WARNINGS: '1' };
const correr = (c, a) => promisify(execFile)(c, a, { env, timeout: 170000, maxBuffer: 1e8 }).then((r) => ({ ok: true, s: r.stdout + r.stderr }), (e) => ({ ok: false, s: `${e.stdout ?? ''}${e.stderr ?? ''}${e.message}` }));
mkdirSync('.cache', { recursive: true });
const filas = [];
const nota = (id, pts, ok, detalle = '') => filas.push({ id, pts, ok: !!ok, detalle: String(detalle).slice(0, 400) });

const leer = (d) => readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? leer(`${d}/${f.name}`) : [`${d}/${f.name}`]));
const [web, ios, tipos, config, logica] = await Promise.all([
  correr('npx', ['expo', 'export', '-p', 'web', '--output-dir', 'dist']),
  correr('npx', ['expo', 'export', '-p', 'android', '--output-dir', 'dist-android']),
  correr('npx', ['tsc', '--noEmit']),
  correr('npx', ['expo', 'config', '--type', 'introspect', '--json']),
  correr('node', ['--test', '--test-reporter=tap', 'tests/logic.test.ts']),
]);
if (!web.ok) console.error(web.s.slice(-1500));
const TAM = ['375x667', '393x852', '440x956'];
const e2e = await Promise.all(TAM.map(async (t) => {
  const r = await correr('node', ['tests/e2e.mjs', t]);
  return r.ok ? JSON.parse(readFileSync(`.cache/e2e-${t}.json`, 'utf8')) : { roto: r.s.slice(-300) };
}));
const [g5, mom] = await Promise.all([correr('node', ['--no-warnings', 'scripts/retencion.mjs', '4000']), correr('node', ['--no-warnings', 'scripts/momentos.mjs', '20'])]);
const cap = await correr('node', ['scripts/capturas.mjs']);

// A
const pal = CATEGORIAS.flatMap((c) => c.palabras), norm = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const cuenta = Object.fromEntries(CATEGORIAS.map((c) => [c.nombre, c.palabras.length]));
nota('A1', 1, pal.length >= 450 && CATEGORIAS.length >= 10 && Object.values(cuenta).every((n) => n >= 40), `${pal.length} palabras, ${CATEGORIAS.length} categorías`);
nota('A2', 2, new Set(pal.map((p) => norm(p.t))).size === pal.length && pal.every((p) => p.t.length <= 30) && CATEGORIAS.find((c) => c.id === 'chapinismos').palabras.every((p) => p.g));
nota('A3', 2, PREGUNTAS.length >= 60 && new Set(PREGUNTAS.map((p) => p.q)).size === PREGUNTAS.length && PREGUNTAS.every((p) => new Set([p.ok, ...p.no].map(norm)).size === 4 && p.x.length >= 20), `${PREGUNTAS.length} preguntas`);
const largas = PREGUNTAS.filter((p) => p.no.every((n) => n.length < p.ok.length)).length / PREGUNTAS.length;
nota('A4', 2, largas <= 0.4, `${(largas * 100).toFixed(0)}% de correctas son la más larga`);
const fuente = [...leer('src'), 'App.tsx'].map((f) => readFileSync(f, 'utf8')).join('\n') + readFileSync('store/ficha.json', 'utf8') + readFileSync('store/privacidad.html', 'utf8');
const tu = fuente.match(/(?<![\p{L}])(tienes|puedes|quieres|eres|juega con|toca el|mantén|ponte|comparte|adivina la|intenta|inclina el|presiona)(?![\p{L}])/giu);
nota('A5', 2, CATEGORIAS.filter((c) => c.local).length / CATEGORIAS.length >= 0.6 && !tu, tu ?? '');
const prohibidas = /\b(gallo beer|cerveza|cusha|aguardiente|ron|tequila|bolo|goma|tortrix|pollo campero|campero|mcdonald|starbucks|coca.?cola|pepsi|tigo|claro|bimbo|disney|marvel|nintendo|pok[eé]mon|walmart|presidente|diputado|arevalo|giammattei|partido politico|irtra|xetulul|hobbitenango)\b/i;
const malas = [...pal.map((p) => `${p.t} ${p.g ?? ''}`), ...PREGUNTAS.flatMap((p) => [p.q, p.ok, ...p.no, p.x])].filter((x) => prohibidas.test(norm(x)));
nota('A6', 2, malas.length === 0, malas);
// B
for (const [id, pts] of [['B1', 1], ['B2', 1], ['B3', 2], ['B4', 2], ['B5', 2], ['F2', 2], ['G1', 2], ['G2', 2], ['H3', 2], ['J3', 2], ['K1', 3]]) nota(id, pts, new RegExp(`^ok \\d+ - ${id} `, 'm').test(logica.s) && !new RegExp(`^not ok \\d+ - ${id} `, 'm').test(logica.s));
// C y D
for (const [id, pts] of [['C1', 3], ['C2', 3], ['C3', 3], ['C4', 1], ['C5', 1], ['D1', 1], ['D2', 1], ['D3', 1], ['D4', 1], ['D5', 2], ['F1', 2], ['F3', 2], ['F4', 2], ['F5', 1], ['G3', 2], ['G4', 2], ['H1', 2], ['H2', 2], ['J2', 2], ['J4', 1]]) {
  const f = e2e.flatMap((r, i) => (r.roto ? [`${TAM[i]}: ${r.roto}`] : r[id].map((x) => `${TAM[i]}: ${x}`)));
  nota(id, pts, f.length === 0, [...new Set(f)].join(' | '));
}
const pasa = g5.s.match(/D7 sobre la mediana: (\d+) de (\d+)/); nota('G5', 2, pasa && pasa[1] / pasa[2] >= 0.9, pasa?.[0] ?? g5.s.slice(-200));
// J: contra otras apps. La tabla se escribe a mano; aquí se revisa que ninguna falta quede sin causa ni respuesta.
const rivales = readFileSync('docs/경쟁비교.md', 'utf8').split('\n').filter((l) => /^\| /.test(l)).slice(2).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
const cojas = rivales.filter((r) => r.length !== 6 || r.some((c) => !c) || !/https:\/\//.test(r[1]) || !/^(고침|안 함|보류|유지): /.test(r[5]));
nota('J1', 2, rivales.length >= 5 && !cojas.length, cojas.map((r) => r[0]).join(', ') || `${rivales.length} apps`);
// K: gracia y acabado. Que dé risa solo lo puede decir una persona: sin registros de gente real, K3 no pasa.
const sueltos = ['src/ui.tsx', 'src/Avance.tsx', 'src/Adornos.tsx', ...leer('src/screens')].filter((f) => /#[0-9a-f]{6}/i.test(readFileSync(f, 'utf8')));
const parejo = !sueltos.length && /pideCalma/.test(readFileSync('src/Adornos.tsx', 'utf8')) && e2e.every((r) => !r.roto && !r.K2.length);
nota('K2', 3, parejo, sueltos.join(', ') || e2e.flatMap((r) => r.K2 ?? []).join(' | '));
const gente = readFileSync('docs/재미확인.md', 'utf8').split('\n').filter((l) => /^\| \d{4}-\d\d-\d\d \|/.test(l)).map((l) => Number(l.split('|')[4])).filter((n) => n >= 1 && n <= 5);
nota('K3', 4, gente.length >= 5 && gente.reduce((a, b) => a + b, 0) / gente.length >= 4, `${gente.length} personas de verdad`);
// I: encanto, tiempo y momento "¡ajá!", con 36 personas inventadas
let m = null; try { m = JSON.parse(mom.s.match(/^\{.*\}$/m)[0]); } catch { /* no corrió */ }
const aja = e2e.every((r) => !r.roto && !r.I1.length) && /^ok \d+ - I1 /m.test(logica.s), n1 = (x) => x.toFixed(1);
nota('I1', 3, m && aja && m.ajaMediana <= 30 && m.ajaPeor <= 60, m ? `primera camioneta: ${n1(m.ajaMediana)} s, la más lenta ${n1(m.ajaPeor)} s` : mom.s.slice(-200));
nota('I2', 3, m && m.primera >= 5 && m.dia >= 5 && !m.corta, m && `primera sesión ${n1(m.primera)} min, un día ${n1(m.dia)} min, con menos de 3 min: ${m.corta}`);
nota('I3', 2, m && m.hueco <= 10 && m.huecoPeor <= 15, m && `entre premios ${n1(m.hueco)} s, el peor ${n1(m.huecoPeor)} s`);
nota('I4', 2, m && m.nuevos >= 0.6, m && `días con algo nuevo: ${(100 * m.nuevos).toFixed(0)} %`);
// E
let cfg = {}; try { cfg = JSON.parse(config.s.slice(config.s.indexOf('{'), config.s.lastIndexOf('}') + 1)); } catch { /* inválida */ }
const permisos = (cfg._internal?.modResults?.android?.manifest?.manifest?.['uses-permission'] ?? []).filter((x) => x.$['tools:node'] !== 'remove').map((x) => x.$['android:name'].split('.').pop());
const sobran = permisos.filter((x) => !['VIBRATE', 'MODIFY_AUDIO_SETTINGS', 'POST_NOTIFICATIONS', 'RECEIVE_BOOT_COMPLETED'].includes(x));
nota('E1', 1, tipos.ok && cfg.android?.package && cfg.android?.versionCode && cfg.version && permisos.length > 0 && !sobran.length, tipos.ok ? `permisos: ${permisos}` : tipos.s);
const hbc = ios.ok ? leer('dist-android').filter((f) => f.endsWith('.hbc')) : [];
const mb = hbc.reduce((a, f) => a + statSync(f).size, 0) / 1048576;
nota('E2', 1, hbc.length === 1 && mb <= 5, ios.ok ? `${mb.toFixed(1)} MB` : ios.s.slice(-300));
const s = JSON.parse(readFileSync('store/ficha.json', 'utf8')), largo = (x) => [...x].length;
nota('E3', 1, largo(s.nombre) <= 30 && largo(s.subtitulo) <= 30 && Buffer.byteLength(s.palabrasClave) <= 100 && largo(s.promocional) <= 170 && largo(s.descripcion) <= 4000 && largo(s.descripcionCorta) <= 80
  && s.descripcion.includes(`${pal.length} palabras`) && s.descripcion.includes(`${PREGUNTAS.length} preguntas`), `nombre ${largo(s.nombre)}, subtítulo ${largo(s.subtitulo)}, claves ${Buffer.byteLength(s.palabrasClave)}`);
const ic = await sharp('assets/icon.png').metadata();
const ip = await sharp('store/play/icono-512.png').metadata(), gp = existsSync('store/play/grafico-1024x500.png') ? await sharp('store/play/grafico-1024x500.png').metadata() : {};
nota('E4', 1, ic.width === 1024 && !ic.hasAlpha && ip.width === 512 && ip.height === 512 && gp.width === 1024 && gp.height === 500 && !gp.hasAlpha);
const cs = cap.ok ? await Promise.all(readdirSync('store/play').filter((f) => f.startsWith('captura')).map((f) => sharp(`store/play/${f}`).metadata())) : [];
nota('E5', 1, cs.length >= 5 && cs.every((m) => m.width === 1080 && m.height === 1920 && !m.hasAlpha), cap.ok ? `${cs.length} capturas` : cap.s.slice(-300));
const deps = Object.keys(JSON.parse(readFileSync('package.json', 'utf8')).dependencies), rastreo = deps.filter((d) => /analytic|firebase|ads|admob|segment|amplitude|mixpanel|facebook|fbsdk|appsflyer|adjust|sentry/i.test(d));
nota('E6', 2, existsSync('store/privacidad.html') && existsSync('store/soporte.html') && !rastreo.length && !/no tiene anuncios|sin anuncios|no trae anuncios|has no ads|광고도 계정도 없/i.test(fuente), rastreo);
// H4: la primera versión sale sin la librería ni los permisos de anuncios, y encenderlos es un solo paso.
const appjson = JSON.parse(readFileSync('app.json', 'utf8')).expo, apagados = !deps.some((d) => /mobile-ads/.test(d)) && appjson.android.blockedPermissions.includes('android.permission.INTERNET') && !readFileSync('src/anuncios/red.ts', 'utf8').includes('mobile-ads');
nota('H4', 2, apagados && ['extras/admob/red.ts', 'extras/admob/ids.ts', 'extras/admob/privacidad.html', 'scripts/anuncios.mjs'].every((f) => existsSync(f)), 'la primera versión lleva anuncios o falta el paso para encenderlos');
// E7: la última corrida exitosa en Android tiene que corresponder al código actual.
const rama = (await correr('git', ['rev-parse', '--abbrev-ref', 'HEAD'])).s.trim();
const api = await correr('gh', ['api', '-X', 'GET', 'repos/yonghokvlee/yonghokvlee.github.io/actions/workflows/puchica-android.yml/runs', '-f', `branch=${rama}`, '-f', 'status=success', '-f', 'per_page=1']);
let e7 = false, d7 = 'sin corrida exitosa en Android';
if (api.ok) {
  const run = JSON.parse(api.s).workflow_runs?.[0];
  if (run) {
    const igual = await correr('git', ['diff', '--quiet', run.head_sha, '--', 'src', 'App.tsx', 'index.ts', 'app.json', 'package.json', 'package-lock.json', 'assets']);
    e7 = igual.ok; d7 = igual.ok ? `corrida ${run.id}` : `la corrida ${run.id} es de otro código`;
  }
} else d7 = api.s.slice(0, 200);
nota('E7', 3, e7, d7);

const total = filas.reduce((a, f) => a + (f.ok ? f.pts : 0), 0), maximo = filas.reduce((a, f) => a + f.pts, 0);
for (const f of filas) console.log(`${f.ok ? 'OK   ' : 'FALLA'} ${f.id}  ${f.ok ? f.pts : 0}/${f.pts}  ${f.detalle}`);
console.log(`\nTOTAL ${total}/${maximo}`);
writeFileSync('.cache/score.json', JSON.stringify({ total, maximo, filas }, null, 1));
process.exit(total === maximo ? 0 : 1);
