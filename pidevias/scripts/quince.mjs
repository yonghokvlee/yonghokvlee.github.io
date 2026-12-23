// Quince minutos seguidos en la app de verdad, a paso de persona y con el reloj adelantado: qué hace, a cuántas paradas llega, qué se repite y si algo falla.
// Uso: node --no-warnings scripts/quince.mjs [parte] [de cuántas] [archivo]   (necesita dist/)
import { appendFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { azar, item } from '../src/motor.ts';
import { PERSONAS } from './personas.mjs';
import { servir } from './servidor.mjs';
const [parte = 0, de = 1] = process.argv.slice(2, 4).map(Number), salida = process.argv[4], { chromium } = createRequire(import.meta.url)('playwright'), srv = await servir('dist'), nav = await chromium.launch(), decir = (x) => (salida ? appendFileSync(salida, `${x}\n`) : console.log(x)), SEG = { texto: 19, senal: 9, cruce: 17, velo: 13, calle: 13 }, INICIO = new Date(2027, 0, 4, 15, 0).getTime(), TOPE = 15 * 60e3;
async function una(p, k) {
  const r = azar(k * 17 + 3), malo = [], c = await nav.newContext({ viewport: { width: p.pantalla[0], height: p.pantalla[1] - 24 }, locale: { es: 'es-GT', en: 'en-US', ko: 'ko-KR' }[p.idioma], timezoneId: 'America/Guatemala' }), g = await c.newPage(), t = (id) => g.locator(`[data-testid="${id}"]`), hay = async (id) => (await t(id).count()) > 0, pasa = (ms) => g.clock.runFor(ms);
  g.setDefaultTimeout(9000); g.on('pageerror', (e) => malo.push(e.message)); g.on('console', (m) => m.type() === 'error' && malo.push(m.text().slice(0, 140)));
  await g.clock.install({ time: INICIO }); await g.goto(srv.url); await t('empezar').waitFor(); const min = async () => (await g.evaluate(() => Date.now())) - INICIO;
  const cual = () => g.evaluate(() => { for (const e of document.querySelectorAll('[data-testid^=op-],[data-testid^=auto-],[data-testid^=lugar-],[data-testid=velocimetro]')) { let x = e[Object.keys(e).find((q) => q.startsWith('__reactFiber'))]; for (; x; x = x.return) if (x.memoizedProps?.it?.id) return x.memoizedProps.it.id; } return null; });
  const vistas = [], llego = [], visito = [], turnos = []; let vueltas = 0;
  const postal = async () => { if (await hay('llegada')) { llego.push(`${((await min()) / 60e3).toFixed(0)}'`); await pasa(3500); await t(r() < 0.6 ? 'usar-auto' : 'seguir-igual').click(); await pasa(300); } };
  const vuelta = async () => {
    await postal(); await pasa(700); visito.push('v');
    for (let n = 0; n < 24 && !(await hay('fin')); n++) {
      if (!(await hay('seguir'))) { const id = await cual(); if (!id) throw new Error('no hay pregunta'); const it = item(id); vistas.push(id); await pasa(SEG[it.f] * 650);
        if (it.f === 'velo') { const b = await t('velocimetro').boundingBox(); await g.mouse.click(b.x + b.width * (0.3 + 0.4 * r()), b.y + b.height * 0.3); await t('poner').click(); }
        else if (it.f === 'cruce') { const x = r() < 0.6 ? it.c.orden[0] : it.c.escena.autos[0].id, b = await t(`auto-${x}`).boundingBox(); await g.mouse.click(b.x + b.width / 2, b.y + b.height / 2); }
        else await t(`${it.f === 'calle' ? 'lugar-' : 'op-'}${it.f === 'calle' ? it.k.lugares.indexOf('libre') : Math.floor(r() * 3)}`).click(); }
      await pasa(1200 + SEG.texto * 200); await t('seguir').click(); await pasa(300);
    }
    await t('fin').waitFor(); await pasa(5000); vueltas++;
  };
  const juego = async () => {
    await postal(); await t('dirigir').waitFor(); await pasa(3000); visito.push('j'); await t('dirigir').click(); const mira = 500 + 700 * r();
    for (let otra = 0; otra < 3; otra++) {
      for (let n = 0; n < 300 && !(await hay('turno-fin')); n++) {
        await pasa(mira); const cambia = await g.evaluate(() => { const e = document.querySelector('[data-testid=cruce]'); let x = e?.[Object.keys(e).find((q) => q.startsWith('__reactFiber'))]; for (; x; x = x.return) for (let h = x.memoizedState; h && typeof h === 'object' && 'next' in h; h = h.next) { const j = h.memoizedState?.current; if (j?.autos) { const eje = (d) => (d === 'N' || d === 'S' ? 'NS' : 'EO'), o = j.autos.filter((v) => eje(v.de) !== j.verde && !v.entro), m = j.autos.filter((v) => eje(v.de) === j.verde && !v.entro && v.y < 420); return !j.fin && o.length > 0 && (Math.max(...o.map((v) => v.espera)) > 6 || o.length > m.length + 1); } } return null; });
        if (cambia === null) throw new Error('no se halló el juego'); if (cambia && !(await hay('turno-fin'))) { const b = await t('cruce').boundingBox(); await g.mouse.click(b.x + b.width / 2, b.y + b.height * 0.3); }
      }
      turnos.push((await g.evaluate(() => JSON.parse(localStorage.getItem('pidevias:v1')).turnos))); await pasa(3500); if (otra === 2 || r() < 0.5 || (await min()) > TOPE) break; await t('turno-otro').click(); visito.push('j');
    }
  };
  await pasa(4000); await t('empezar').click(); await pasa(5000); await t('siguiente').click(); await pasa(2500); await t(`lic-${p.lic}`).click(); await vuelta();
  while ((await min()) < TOPE) {
    if (await hay('fin')) { const x = r(); if (x < 0.4) { await t('a-agente').click(); await pasa(300); await juego(); } else if (x < 0.75) { await t('otra').click(); await pasa(300); await vuelta(); } else { await t('listo').click(); await pasa(600); await postal(); await t('ir-viaje').click(); await pasa(6000); visito.push('m'); await t('seguir-viaje').click().catch(() => t('atras').click()); await pasa(300); if (await hay('arrancar')) await t('arrancar').click(); await pasa(300); await vuelta(); } }
    else { await t('a-practicar').click(); await pasa(300); await vuelta(); }
  }
  const x = await g.evaluate(() => JSON.parse(localStorage.getItem('pidevias:v1'))), rep = vistas.length - new Set(vistas).size;
  decir(`${malo.length ? 'MAL' : 'bien'} | ${p.nombre} | ${((await min()) / 60e3).toFixed(1)} min | ${visito.join('')} | ${vistas.length} preguntas, ${rep} vistas otra vez | ${x.km} km, llegó en ${llego.join(' ') || 'ninguna'} | turnos ${JSON.stringify(x.turnos)}${[...new Set(malo)].map((m) => `\n   ${m}`).join('')}`); await c.close();
}
for (const [p, k] of PERSONAS.map((p, k) => [p, k]).filter(([, k]) => k % de === parte)) await una(p, k).catch((e) => decir(`MAL | ${p.nombre} | ${e.message.split('\n').slice(0, 8).join(' ')}`));
await nav.close(); srv.cerrar();
