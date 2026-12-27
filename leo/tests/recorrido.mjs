// Un niño nuevo, desde la portada y con toques de verdad: siete viajes seguidos hasta el final, equivocándose a ratos. Nada se prepara por dentro.
import { createRequire } from "module"; import { sirve } from "./servidor.mjs";
const { chromium } = createRequire(import.meta.url)("playwright"), w = await sirve(), b = await chromium.launch(); let malas = 0, lugares = 0; const ok = (c, t) => { if (!c) { malas++; console.log("✗", t); } };
await Promise.all([[390, 844], [360, 640], [320, 568], [390, 844]].map(async ([width, height], n) => {
  const x = await b.newContext({ viewport: { width, height }, hasTouch: true }), p = await x.newPage(); p.setDefaultTimeout(9000); p.on("pageerror", e => ok(false, `niño ${n}: ${e.message}`)); p.on("response", r => ok(r.status() < 400, `niño ${n}: ${r.status()} ${r.url()}`));
  await x.addInitScript(() => { const st = setTimeout, an = Element.prototype.animate; globalThis.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / 12, ...a); Element.prototype.animate = function (k, o) { return an.call(this, k, typeof o === "number" ? o / 12 : { ...o, duration: o.duration / 12, delay: 0 }); }; HTMLMediaElement.prototype.play = function () { st(() => this.onended?.(), 4); return Promise.resolve(); }; });
  const paradas = new Set(); let saleP = false; try {
    const abre = async () => { await p.waitForTimeout(500); await p.click(".cubierta .gran"); await p.waitForTimeout(500); }; // los toques pegados a un cambio de pantalla no cuentan
    await p.goto(w.url); await abre();
    for (let v = 0; v < 7; v++) {
      const largo = await p.locator(".camino i").count(); ok(largo === (v ? 5 : 4), `niño ${n}: viaje ${v} de ${largo}`);
      const tipos = []; const vistos = new Set(); let veces = 0, salio = false; const est = () => p.evaluate(() => document.querySelector(".verbos") ? null : LEO.J.estado), libre = () => p.waitForFunction(() => document.querySelector(".verbos") || (LEO.J && !LEO.J.estado.ocupado));
      const pon = async l => { for (const s of l) await p.click(`.silabas [data-s="${s}"]`); await p.click(".pal .ya:not(.no)"); };
      for (let e; await libre(), (e = await est()) && veces < 40; veces++) {
        if (e.parada) { // otra regla: a veces se toca primero lo que no es
          const mal = await p.evaluate(m => { const b = [...document.querySelectorAll(".panel-p [data-k], .hueco-p, .globo-w")].find(x => !x.dataset.ya && !x.matches(m)); return b?.dataset.k; }, e.meta), toca = q => p.locator(q).first().click(); paradas.add(e.parada);
          if (veces % 2 && mal) { await toca(`.panel-p [data-k="${mal}"], .hueco-p[data-k="${mal}"], .globo-w[data-k="${mal}"]`); await p.waitForTimeout(30); await libre(); const y = await est(); if (y?.parada !== e.parada) continue; }
          const y = await est(); await toca(y.meta); await p.waitForTimeout(30); if (n === 2 && !saleP) { saleP = true; await libre(); await p.click(".sale-v"); await abre(); } continue; }
        lugares++; if (!vistos.has(e.i)) { vistos.add(e.i); tipos.push(e.tipo); } const sil = await p.locator(".silabas button").allTextContents(), igual = x => x && x.i === e.i;
        if ((veces + n + v) % 2) { const mal = sil.slice(0, 2).join("") === e.salida.join("") ? sil.slice(1, 3) : sil.slice(0, 2); await pon(mal); await libre(); if (!igual(await est())) continue; }
        if (n === 3 && e.i === 2 && !salio) { salio = true; await p.click(".sale-v"); await abre(); await libre(); } // salir y volver
        if (n === 0 && v) { await pon((await est()).salida); await p.waitForTimeout(40); await p.click(".mundo", { position: { x: 200, y: 60 } }); } // tocar el mundo apura la escena
        else await pon((await est()).salida);
      }
      ok(veces < 40, `niño ${n}: el viaje ${v} no termina`); ok(new Set(tipos).size === tipos.length, `niño ${n}: estorbos repetidos en el viaje ${v}: ${tipos}`);
      await p.click(".verbos button"); await p.click(".sigue-v"); await p.waitForTimeout(300); if (await p.locator(".quienes:not([hidden]) [data-w]").count()) await p.click(".quienes [data-w]"); await p.click(".rumbos [data-f]"); if (v < 6) { await p.waitForSelector(".silabas button"); await p.waitForTimeout(500); }
    }
    ok(paradas.size === 6, `niño ${n}: solo vio ${[...paradas]}`);
    // Del cuaderno: tocar una sombra lleva a un lugar donde esa palabra sí se puede armar.
    const todas = await p.evaluate(async () => { const V = await import("/js/viajes.js"); return V.ESCENAS.map(e => [e.id, V.maneras(e)]); });
    for (let k = 0; k < 4; k++) { await p.waitForTimeout(500); await p.click(".sale-v"); await p.waitForTimeout(500); await p.click("[data-v=album]"); await p.waitForTimeout(500); const S = p.locator(".sombra[data-pide]:not([hidden])"), s = S.nth((n * 4 + k) * 3 % await S.count()), w = await s.getAttribute("data-pide"); await s.click(); await p.waitForFunction(() => LEO.J && !LEO.J.estado.ocupado); const id = await p.evaluate(() => LEO.J.estado.id); ok(todas.find(x => x[0] === id)[1].includes(w), `niño ${n}: la sombra de ${w} llevó a ${id}`); }
    // Quien prueba y prueba sin acertar recibe la primera sílaba ya puesta.
    if (n < 2) { let puesta = 0; for (let k = 0; k < 13 && !puesta; k++) { const no = await p.evaluate(async () => { const V = await import("/js/viajes.js"), e = V.ESCENAS.find(x => x.id === LEO.J.estado.id), h = document.querySelectorAll(".hueco span").length; if (h) return null; return e.s.flatMap(a => e.s.filter(b => b !== a).map(b => [a, b])).find(x => !V.arma(e).includes(x.join("")) && !V.LETRERO.has(x.join(""))); }); if (!no) { puesta = 1; break; } await p.evaluate(l => { for (const s of l) document.querySelector(`.silabas [data-s="${s}"]`).click(); document.querySelector(".pal .ya").click(); }, no); await p.waitForTimeout(40); await p.waitForFunction(() => !LEO.J.estado.ocupado); } ok(puesta, `niño ${n}: trece intentos sin ayuda`); }
  } catch (e) { ok(false, `niño ${n} (${width}): se quedó trabado: ${String(e.message).slice(0, 260)}`); await p.screenshot({ path: `/tmp/trabado-${n}.png` }).catch(() => {}); }
}));
console.log(lugares, "lugares recorridos por 4 niños;", malas ? malas + " fallas" : "sin errores"); await b.close(); process.exit(malas ? 1 : 0);
