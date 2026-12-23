// Imprime los dibujos de la app a dos tintas (añil y maíz, con el registro corrido, como una cartilla).
// Base: Fluent Emoji de Microsoft (MIT), paquetes @lobehub/fluent-emoji-mono y -flat. Uso: node tools/dibujos.mjs <assets mono> <assets flat>
import fs from "fs"; import { createRequire } from "module"; import { UNIDADES } from "../www/js/datos.js"; const { chromium } = createRequire(import.meta.url)("playwright");
const [, , MO, FL] = process.argv, OUT = new URL("../www/img/", import.meta.url), cp = e => [...e].map(c => c.codePointAt(0).toString(16)).join("-");
const es = [...new Set(["🐥", "🐱", "🦊", "🐰", "🐸", "🦁", ...UNIDADES.flatMap(u => [...u.palabras.map(p => p.e), ...u.frases.flatMap(f => [f.e, ...f.d])])])];
const uri = (D, e) => { const n = cp(e), f = [n, n.replace(/-fe0f/g, ""), n + "-fe0f"].map(x => `${D}/${x}.svg`).find(x => fs.existsSync(x)); return f && "data:image/svg+xml;base64," + fs.readFileSync(f).toString("base64"); };
// Dibujos hechos con dos o tres: [emoji, x, y, tamaño]
const JUNTOS = { "👪": [["👨", 0, 6, 146], ["👩", 108, 6, 146], ["👶", 66, 122, 128]], "👭": [["👦", 0, 50, 142], ["👧", 112, 50, 142]] };
// Portada: los mismos dibujos, más grandes y con papel en vez de maíz, para imprimirlos sobre fondo maíz.
const PORTADA = ["🐸", "🏍️", "🐻", "🍲", "🦆", "🛏️"];
const b = await chromium.launch(), p = await b.newPage(), falta = [], usa = new Set();
for (const e of es) {
  const num = /^(\d)\ufe0f\u20e3$/.exec(e)?.[1], js = (JUNTOS[e] || [[e, 0, 0, 252]]).map(([q, x, y, t]) => ({ m: uri(MO, q), f: uri(FL, q), x, y, t })); if (!num && js.some(j => !j.m || !j.f)) { falta.push(e); continue; }
  const d = await p.evaluate(async ({ js, num }) => {
    const N = 264, c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d"), T = async (u, col) => { const i = new Image(); i.src = u; await i.decode(); const k = document.createElement("canvas"); k.width = k.height = N; const h = k.getContext("2d"); h.drawImage(i, 6, 6, N - 24, N - 24); h.globalCompositeOperation = "source-in"; h.fillStyle = col; h.fillRect(0, 0, N, N); return k; };
    if (num) { g.fillStyle = "#F4B71E"; g.fillRect(48, 36, 188, 204); g.strokeStyle = "#22317A"; g.lineWidth = 12; g.strokeRect(36, 24, 188, 204); g.fillStyle = "#22317A"; g.font = "800 170px Arial"; g.textAlign = "center"; g.fillText(num, 130, 187); }
    else for (const j of js) { const k = j.t / 252; if (js.length > 1) { g.globalCompositeOperation = "destination-out"; g.drawImage(await T(j.f, "#000"), j.x, j.y, N * k, N * k); g.globalCompositeOperation = "source-over"; } g.drawImage(await T(j.f, "#F4B71E"), j.x + 12 * k, j.y + 12 * k, N * k, N * k); g.drawImage(await T(j.m, "#22317A"), j.x, j.y, N * k, N * k); }
    return c.toDataURL("image/webp", .86).split(",")[1]; }, { js, num });
  usa.add(cp(e) + ".webp"); fs.writeFileSync(new URL(cp(e) + ".webp", OUT), Buffer.from(d, "base64"));
}
for (const e of PORTADA) {
  const m = uri(MO, e), f = uri(FL, e); if (!m || !f) { falta.push("portada " + e); continue; }
  const d = await p.evaluate(async ({ m, f }) => { const N = 480, c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d"); for (const [u, col, o] of [[f, "#F7F8F3", 18], [m, "#22317A", 0]]) { const i = new Image(); i.src = u; await i.decode(); const k = document.createElement("canvas"); k.width = k.height = N; const h = k.getContext("2d"); h.drawImage(i, 10, 10, N - 40, N - 40); h.globalCompositeOperation = "source-in"; h.fillStyle = col; h.fillRect(0, 0, N, N); g.drawImage(k, o, o); } return c.toDataURL("image/webp", .86).split(",")[1]; }, { m, f });
  usa.add("p-" + cp(e) + ".webp"); fs.writeFileSync(new URL("p-" + cp(e) + ".webp", OUT), Buffer.from(d, "base64"));
}
await b.close(); console.log(usa.size, "dibujos. Faltan:", falta.join(" ") || "ninguno", "| Sobran:", fs.readdirSync(OUT).filter(x => !usa.has(x)).join(" ") || "ninguno");
