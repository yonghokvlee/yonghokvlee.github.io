// Las personas usan la app en un navegador día tras día, con el reloj adelantado, desde el primer día hasta su examen.
// Busca lo que solo aparece con el tiempo: días seguidos mal contados, notas que saltan, preguntas repetidas, pantallas trabadas.
// Uso: node --no-warnings scripts/semanas.mjs [parte] [de cuántas] [archivo]   (necesita dist/)
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { azar, item, nivel, cuantasSabe, notaEstimada, META, numDia } from '../src/motor.ts';
import { PERSONAS } from './personas.mjs';
import { servir } from './servidor.mjs';
const [parte = 0, de = 1] = process.argv.slice(2, 4).map(Number), salida = process.argv[4], { chromium } = createRequire(import.meta.url)('playwright'), srv = await servir('dist'), nav = await chromium.launch();
const decir = (x) => (salida ? appendFileSync(salida, `${x}\n`) : console.log(x)), DIA = 864e5, INICIO = new Date(2027, 0, 4, 18, 30).getTime(), MAX_VUELTAS = 3;
async function vida(p, k) {
  const r = azar(k * 31 + 11), base = {}, f = {}, malo = [], c = await nav.newContext({ viewport: { width: p.pantalla[0], height: p.pantalla[1] - 24 }, locale: { es: 'es-GT', en: 'en-US', ko: 'ko-KR' }[p.idioma], timezoneId: 'America/Guatemala' }), g = await c.newPage(), t = (id) => g.locator(`[data-testid="${id}"]`);
  g.setDefaultTimeout(8000); g.on('pageerror', (e) => malo.push(e.message)); g.on('console', (m) => m.type() === 'error' && malo.push(m.text().slice(0, 140)));
  const sabe = (id, d) => ((base[id] ??= r() < p.sabe) ? 0.95 : f[id] ? f[id].k * 0.5 ** (((d - f[id].d) * p.olvida) / f[id].m) : 0), guardado = () => g.evaluate(() => JSON.parse(localStorage.getItem('pidevias:v1') ?? '{}'));
  // La pregunta que está en pantalla, leída de React: así la persona contesta según lo que sabe de esa pregunta.
  const cual = () => g.evaluate(() => { for (const e of document.querySelectorAll('[data-testid^=op-],[data-testid^=auto-],[data-testid^=lugar-],[data-testid=velocimetro]')) { let x = e[Object.keys(e).find((q) => q.startsWith('__reactFiber'))]; for (; x; x = x.return) if (x.memoizedProps?.it?.id) return { id: x.memoizedProps.it.id, vez: x.memoizedProps.vez }; } return null; });
  const contesta = async (d, examen) => {
    const q = await cual(); if (!q) throw new Error(`día ${d}: no hay pregunta en pantalla`); const it = item(q.id), s = sabe(q.id, d), bien = r() < s + (1 - s) / 3; let toque;
    if (it.f === 'velo') { const b = await t('velocimetro').boundingBox(), v = bien ? it.v.r : it.v.r === 60 ? 90 : 60, a = ((-120 + ((v - 20) / 90) * 240) * Math.PI) / 180, e = b.width / 320; await g.mouse.click(b.x + (160 + 90 * Math.sin(a)) * e, b.y + (150 - 90 * Math.cos(a)) * e); if (!examen) await t('poner').click(); }
    else { const pre = it.f === 'cruce' ? 'auto-' : it.f === 'calle' ? 'lugar-' : 'op-'; await g.clock.runFor(900);
      if (it.f === 'cruce') toque = bien ? it.c.orden[0] : it.c.escena.autos.map((a) => a.id).find((x) => x !== it.c.orden[0]);
      else if (it.f === 'calle') toque = bien ? it.k.lugares.indexOf('libre') : it.k.lugares.findIndex((x) => x !== 'libre');
      else toque = await g.evaluate((b) => [...document.querySelectorAll('[data-testid^=op-]')].findIndex((e) => { let x = e[Object.keys(e).find((q) => q.startsWith('__reactFiber'))]; for (; x; x = x.return) if (x.key != null && !String(x.key).startsWith('.')) break; return b.includes(String(x?.key)); }), [it.f === 'senal' ? it.senal : '0']);
      if (toque === -1) throw new Error(`${q.id}: no se halló la correcta`); if (it.f === 'texto' || it.f === 'senal') toque = bien ? toque : (toque + 1) % 3; if (pre === 'auto-') { const b = await t(`auto-${toque}`).boundingBox(); await g.mouse.click(b.x + b.width / 2, b.y + b.height / 2); } else await t(`${pre}${toque}`).click(); }
    if (!base[q.id]) f[q.id] = { k: Math.min(0.97, 1 - (1 - sabe(q.id, d)) * (1 - p.aprende)), d, m: Math.min(60, f[q.id] ? f[q.id].m * (bien ? 2 : 1.25) : 4) };
    return { id: q.id, bien };
  };
  let racha = 0, ultimo = -9, cruces = 0, notas = [], previa = null, vueltas = 0; const dias = Math.min(p.dias, 30);
  await g.clock.install({ time: INICIO }); await g.goto(srv.url);
  for (let d = 0; d < dias; d++) {
    if (d && r() < 0.12 + 0.2 * (1 - p.aguante)) continue;
    if (d) { await g.clock.pauseAt(INICIO + d * DIA); await g.reload(); await g.clock.resume(); }
    await t(d ? 'arrancar' : 'empezar').waitFor(); await g.clock.runFor(1500); const cuantas = d ? Math.max(1, Math.min(MAX_VUELTAS, Math.floor(p.min / 2.7))) : 1, hoy = new Set();
    for (let v = 0; v < cuantas; v++) {
      const antes = await guardado(); if (d || v) await t(v ? 'otra' : 'arrancar').click(); else { await t('empezar').click(); await g.clock.runFor(700); await t(`lic-${p.lic}`).click(); await g.clock.runFor(700); await t('arrancar').click(); }
      await g.clock.runFor(900); await t('salir').waitFor();
      for (let n = 0; n < 24; n++) {
        await g.clock.runFor(350); if (await t('fin').count()) break;
        if (!(await t('seguir').count())) { const x = await contesta(d); if (hoy.has(x.id) && n < 8) malo.push(`día ${d}: ${x.id} repetida el mismo día aunque ya estaba memorizada`); if (x.bien && nivel((await guardado()).mem, x.id, numDia(new Date(INICIO + d * DIA))) === 'sabida') hoy.add(x.id); }
        await g.clock.runFor(700); await t('seguir').click();
      }
      await t('fin').waitFor(); await g.clock.runFor(1800); vueltas++; if (await t('cruzaste').count()) cruces++;
      const x = await guardado(); if (!v) { racha = ultimo === d - 1 ? racha + 1 : 1; ultimo = d; } if (x.racha.n !== racha) malo.push(`día ${d}: dice ${x.racha.n} días seguidos y son ${racha}`);
      const nota = notaEstimada(x.mem, x.lic, numDia(new Date(INICIO + d * DIA))); if (previa !== null && Math.abs(nota - previa) > 14) malo.push(`día ${d}: la nota saltó de ${previa} a ${nota}`); previa = nota; if (Number(await t('memorizadas').innerText()) !== cuantasSabe(x.mem, x.lic, numDia(new Date(INICIO + d * DIA)))) malo.push(`día ${d}: el marcador no coincide con la memoria`); void antes;
    }
    notas.push(previa); await t('listo').click(); await t('arrancar').waitFor();
  }
  if (cruces > 1) malo.push('celebró más de una vez');
  await g.clock.pauseAt(INICIO + dias * DIA); await g.reload(); await g.clock.resume(); await t('ir-examen').click(); await t('examen-ir').click(); let a = 0;
  for (let n = 0; n < 50; n++) { await g.clock.runFor(200); a += (await contesta(dias, true)).bien; await t('seguir').click(); }
  await t('nota-examen').waitFor(); const x = (await guardado()).notas, sale = Number((await t('nota-examen').innerText()).replace(/\D/g, '')); if (sale !== a * 2) malo.push(`examen: muestra ${sale} y sacó ${a * 2} (${JSON.stringify(x)})`);
  decir(`${malo.length ? 'MAL' : 'bien'} | ${p.nombre} | ${dias} d, ${vueltas} vueltas | nota ${notas.join(' ')} | examen ${sale} de ${META} | celebró ${cruces}${[...new Set(malo)].map((m) => `\n   ${m}`).join('')}`); await c.close();
}
// Si se interrumpe, sigue donde quedó.
const ya = salida && existsSync(salida) ? readFileSync(salida, 'utf8') : '', cola = PERSONAS.map((p, k) => [p, k]).filter(([p, k]) => k % de === parte && !ya.includes(`| ${p.nombre} |`));
for (const x of cola) await vida(...x).catch((e) => decir(`MAL | ${x[0].nombre} | ${e.message.split('\n').slice(0, 6).join(' ')}`));
await nav.close(); srv.cerrar();
