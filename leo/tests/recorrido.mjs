// Un niño nuevo, desde la portada y con toques de verdad: tres viajes seguidos hasta el final, equivocándose a ratos. Nada se prepara por dentro.
import { createRequire } from "module"; import { sirve } from "./servidor.mjs";
const { chromium } = createRequire(import.meta.url)("playwright"), w = await sirve(), b = await chromium.launch(); let malas = 0, lugares = 0; const ok = (c, t) => { if (!c) { malas++; console.log("✗", t); } };
await Promise.all([[390, 844], [360, 640], [320, 568], [390, 844]].map(async ([width, height], n) => {
  const x = await b.newContext({ viewport: { width, height }, hasTouch: true }), p = await x.newPage(); p.setDefaultTimeout(9000); p.on("pageerror", e => ok(false, `niño ${n}: ${e.message}`)); p.on("response", r => ok(r.status() < 400, `niño ${n}: ${r.status()} ${r.url()}`));
  await x.addInitScript(() => { const st = setTimeout, an = Element.prototype.animate; globalThis.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / 12, ...a); Element.prototype.animate = function (k, o) { return an.call(this, k, typeof o === "number" ? o / 12 : { ...o, duration: o.duration / 12, delay: 0 }); }; HTMLMediaElement.prototype.play = function () { st(() => this.onended?.(), 4); return Promise.resolve(); }; });
  try {
    const abre = async () => { await p.waitForTimeout(500); await p.click(".cubierta .gran"); await p.waitForTimeout(500); }; // los toques pegados a un cambio de pantalla no cuentan
    await p.goto(w.url); await abre();
    for (let v = 0; v < 3; v++) {
      const largo = await p.locator(".camino i").count(); ok(largo === (v ? 5 : 4), `niño ${n}: viaje ${v} de ${largo}`);
      for (let i = 0; i < largo; i++) {
        const libre = () => p.waitForFunction(i => LEO.J && !LEO.J.estado.ocupado && LEO.J.estado.i === i, i); await libre(); lugares++;
        const pon = async l => { for (const s of l) await p.click(`.silabas [data-s="${s}"]`); await p.click(".pal .ya:not(.no)"); }, sil = await p.locator(".silabas button").allTextContents();
        if ((i + n + v) % 2) { const sal = (await p.evaluate(() => LEO.J.estado.salida)).join(""), mal = sil.slice(0, 2).join("") === sal ? sil.slice(1, 3) : sil.slice(0, 2); await pon(mal); await p.waitForFunction(i => document.querySelector(".verbos") || !LEO.J.estado.ocupado, i); await p.waitForTimeout(60); if (await p.evaluate(() => LEO.J.estado.i) !== i) continue; }
        if (n === 3 && i === 2) { await p.click(".sale-v"); await abre(); await libre(); } // salir y volver
        await pon(await p.evaluate(() => LEO.J.estado.salida));
      }
      await p.click(".verbos button"); await p.click(".sigue-v"); await p.click(".rumbos button"); if (v < 2) { await p.waitForSelector(".silabas button"); await p.waitForTimeout(500); }
    }
  } catch (e) { ok(false, `niño ${n} (${width}): se quedó trabado: ${String(e.message).slice(0, 260)}`); await p.screenshot({ path: `/tmp/trabado-${n}.png` }).catch(() => {}); }
}));
console.log(lugares, "lugares recorridos por 4 niños;", malas ? malas + " fallas" : "sin errores"); await b.close(); process.exit(malas ? 1 : 0);
