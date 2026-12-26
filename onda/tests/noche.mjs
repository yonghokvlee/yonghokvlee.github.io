// Juega la noche y la mañana siguiente, un caso tras otro, en los tres idiomas y con el reloj adelantado un día cada vez.
// Uso: node tests/noche.mjs [carpeta de fotos] [noches]. Necesita `python3 -m http.server 8123` corriendo en onda/.
import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const [fotos, noches = 5] = process.argv.slice(2); if (fotos) fs.mkdirSync(fotos, { recursive: true });
const b = await chromium.launch(), hoy = d => new Date(Date.now() + 864e5 * d).toLocaleDateString("sv"); let mal = 0;
for (const [l, w, h] of [["es", 390, 800], ["ko", 360, 640], ["en", 320, 568]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true }), foto = n => fotos && p.screenshot({ path: `${fotos}/${l}-${n}.png` }), abre = d => p.goto(`http://localhost:8123/prototipos/doce.html?l=${l}&prueba&dia=${d}`);
  p.on("pageerror", e => { mal++; console.log(l, "ERROR", e.message); });
  const cabe = async n => { const r = await p.evaluate(() => { const a = document.getElementById("a"), v = innerHeight; return [...a.querySelectorAll("button,p,.boca")].filter(x => { const q = x.getBoundingClientRect(); return q.width && (q.bottom > v + 1 || q.right > innerWidth + 1 || q.left < -1 || q.top < -1); }).map(x => x.className || x.textContent.slice(0, 20)); }); if (r.length && !n.startsWith("casa")) { mal++; console.log(l, n, "se sale:", r.join(" | ")); } };
  const ladrones = []; await abre(0); await p.evaluate(d => localStorage.setItem("doce", JSON.stringify({ gan: [1, 0, 2, 8, 4, 5], vistos: [1, 0, 2, 8, 4, 5], dias: [d], yo: [] })), hoy(0)); await abre(0);
  for (let n = 0; n < +noches; n++) {
    await p.waitForSelector("[data-noche]"); await foto(`${n}a-casa`); await p.click("[data-noche]"); await cabe("guardias"); await foto(`${n}b-guardias`); await p.click(".guardias button >> nth=1");
    await p.waitForSelector(".reposa"); await p.waitForTimeout(700); await foto(`${n}b2-trato`); await p.waitForSelector(".ojosn > .cara"); await p.waitForTimeout(900); await foto(`${n}c-ojos`); await p.waitForSelector(".fila"); await cabe("fila"); await foto(`${n}d-quien`); await p.click(".fila button >> nth=0"); await foto(`${n}e-anota`); await p.click(".ojosn .seg"); await p.waitForSelector(".vela"); await cabe("casa"); await foto(`${n}f-vela`);
    await abre(n + 1); await p.waitForSelector(".reposa.vacia"); await p.waitForTimeout(600); await foto(`${n}g-falta`); await p.waitForSelector(".ab .go"); await cabe("excusa"); await foto(`${n}h-excusa`); const caso = await p.evaluate(() => window.__caso); await p.click(".ab .go"); await p.waitForSelector(".linea"); await p.waitForTimeout(700); await cabe("fila2");
    const bt = p.locator(`.linea [data-g="${caso.l}"]`), q = await bt.boundingBox(); await foto(`${n}i-caso${caso.tipo}`);
    if (caso.tipo === 2) { await p.evaluate(() => { document.querySelector(".linterna").style.opacity = .35; }); await foto(`${n}i2-camino`); await p.evaluate(() => { document.querySelector(".linterna").style.opacity = ""; }); await p.mouse.move(w / 2, h * .7); await p.mouse.move(q.x + q.width / 2, q.y + q.height + 20, { steps: 12 }); await foto(`${n}j-luz`); } if (caso.tipo === 0) { await p.waitForSelector(".asoma"); await p.waitForTimeout(250); await foto(`${n}j-asoma`); } if (caso.tipo === 3) { await p.waitForSelector(".linea .duerme"); await foto(`${n}j-duerme`); } if (caso.tipo === 1) for (let k = 0; k < 20 && !await bt.evaluate(x => x.classList.contains("dice")); k++) await p.waitForTimeout(400); if (caso.tipo === 1) await foto(`${n}j-delata`);
    if (n === 1) await p.click(`.linea button:not([data-g="${caso.l}"])`, { force: true }); await bt.click({ force: true }); await p.waitForSelector(".papel.dicho", { timeout: 15e3 }); await p.waitForTimeout(500); await foto(`${n}k-porque`); await p.waitForSelector(".ropero"); await cabe("ropero"); await foto(`${n}l-ropero`); await p.click(".ropero button >> nth=1"); await p.waitForSelector(".ab .go"); await foto(`${n}m-puesto`); await p.click(".ab .go");
    const g = await p.evaluate(() => window.__G); ladrones.push(caso.l); if (n && ladrones[n - 1] === caso.l && caso.l !== caso.g) { mal++; console.log(l, "robó dos veces seguidas", caso.l); } if (g.casos !== n + 1 || g.puesto?.i !== caso.l || g.noche) { mal++; console.log(l, "caso mal guardado", JSON.stringify([g.casos, g.puesto, g.noche])); }
  }
  console.log(l, "listo"); await p.close();
}
await b.close(); console.log(mal ? `${mal} fallas` : "todo bien"); process.exit(mal ? 1 : 0);
