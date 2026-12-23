// Aguante: horas de canto de corrido en tiempo real, con estorbos al azar. Uso: node aguante.mjs [minutos] [archivo]
import { writeFile } from "fs/promises"; import { servidor, abrir, oido } from "./util.mjs";
const MIN = +process.argv[2] || 120, SALIDA = process.argv[3], S = await servidor(), B = await abrir(), dormir = ms => new Promise(r => setTimeout(r, ms)), ini = Date.now(), fin = ini + MIN * 6e4;
const TIPOS = [{ n: "lotería normal", a: "cantar", r: "normal" }, { n: "lotería rápida", a: "cantar", r: "rapido" }, { n: "bingo 75 rápido", a: "bingo", r: "rapido" }, { n: "bingo 90 normal", a: "bingo", r: "normal", b: "b90" }];
const ESTORBOS = {
  "se duerme el audio": p => p.evaluate(() => { for (const c of __oido.vivos.keys()) if (c.state === "running") c.suspend(); }),
  "se pierde el audio": p => p.evaluate(() => { for (const c of __oido.vivos.keys()) if (c.state !== "closed") c.close(); }),
  "llamada": async p => { await p.evaluate(() => __salir(true)); await dormir(8000); await p.evaluate(() => __salir(false)); },
  "repetir": p => p.locator('[data-a="repetir"]').click({ timeout: 2000 }),
  "pausa y seguir": async p => { await p.locator('[data-a="pausa"]').click({ timeout: 2000 }); await dormir(3000); await p.locator('[data-a="empezar"]').click({ timeout: 2000 }); },
};
const T = TIPOS.map(t => ({ ...t, partidas: 0, cartas: 0, sordas: [], paros: 0, estorbos: 0, atorado: 0, errores: [], ram: [] }));
async function una(t) {
  const c = await B.newContext({ viewport: { width: 360, height: 740 }, locale: "es-GT" }), p = await c.newPage(); p.on("pageerror", e => t.errores.push(e.message)); await p.addInitScript(oido); await p.goto(S.url); await p.click('[data-a="saltar"]');
  while (Date.now() < fin) {
    await p.click(`[data-a="${t.a}"]`); if (t.b) await p.click(`[data-v="${t.b}"]`); await p.click(`[data-v="${t.r}"]`); await p.evaluate(() => { __oido.cartas.length = 0; }); await p.click('[data-a="empezar"]');
    let ult = -1, desde = Date.now(), sig = Date.now() + 25e3;
    for (;;) {
      await dormir(1000); const e = await p.evaluate(() => ({ i: maicito.K.i, e: maicito.K.estado })); if (e.i !== ult) { ult = e.i; desde = Date.now(); } if (e.e === "fin") break;
      if (e.e === "sinsonido") { t.paros++; await p.click('[data-a="empezar"]'); desde = Date.now(); }
      if (Date.now() - desde > 45e3) { t.atorado++; await p.evaluate(() => maicito.K.repetir()); desde = Date.now(); }
      if (Date.now() > sig && e.e === "cantando") { sig = Date.now() + 25e3 + Math.random() * 7e4; const k = Object.keys(ESTORBOS)[Math.floor(Math.random() * 5)]; t.estorbos++; await ESTORBOS[k](p).catch(() => {}); }
      if (Date.now() > fin + 3e4) break;
    }
    const o = await p.evaluate(() => ({ c: __oido.cartas.map(c => [c.id, c.ms | 0]), m: performance.memory.usedJSHeapSize / 1e6 })); t.cartas += o.c.length; t.sordas.push(...o.c.filter(x => x[1] < 380)); t.ram.push(o.m.toFixed(1)); t.partidas++;
    await p.click('[data-a="loteria"]'); await p.click('[data-a="gano"]'); await p.click('[data-a="terminar"]'); await informe();
  }
  await c.close();
}
const informe = async () => { const x = `Aguante: ${((Date.now() - ini) / 6e4).toFixed(0)} min de reloj, ${T.length} teléfonos a la vez\n` + T.map(t => `${t.n}: ${t.partidas} partidas, ${t.cartas} cantos, no oídos ${t.sordas.length} ${JSON.stringify(t.sordas.slice(0, 5))}, estorbos ${t.estorbos}, avisos de sonido ${t.paros}, atorado ${t.atorado}, errores ${t.errores.length} ${t.errores[0] ?? ""}, memoria ${t.ram[0]} → ${t.ram.at(-1)} MB`).join("\n") + "\n"; if (SALIDA) await writeFile(SALIDA, x); return x; };
await Promise.all(T.map(una)); console.log(await informe()); await B.close(); S.cerrar();
