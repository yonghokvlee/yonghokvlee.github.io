// Organizadores inventados que usan la app de verdad en un navegador, un cuchubal completo cada uno.
// La prueba lleva su propia cuenta aparte y la compara con lo que dice la pantalla y con lo que se manda.
// Uso: node tests/sim.mjs [minutos] [semilla] [salida.json] [parte/total]   (0 minutos = una vuelta con los 50)
import { createRequire } from "module"; import http from "http"; import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
import { PERSONAS } from "./personas.mjs"; import { turnDate, isoDate } from "../www/logic.js"; import { readList } from "../www/read.js";
let pw; try { pw = await import("playwright"); } catch { pw = createRequire("/")("playwright"); } const chromium = pw.chromium ?? pw.default.chromium;
const W = path.resolve(process.env.WWW || path.join(path.dirname(fileURLToPath(import.meta.url)), "../www")), M = { js: "text/javascript", css: "text/css", html: "text/html", svg: "image/svg+xml", webmanifest: "application/json", woff2: "font/woff2" };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split("?")[0]); if (u === "/") u = "/index.html"; try { const b = fs.readFileSync(path.join(W, path.normalize(u))); r.setHeader("content-type", M[u.split(".").pop()] || "text/plain"); r.end(b); } catch { r.statusCode = 404; r.end(); } }); await new Promise(r => srv.listen(0, r));
const url = `http://localhost:${srv.address().port}/`, mins = Number(process.argv[2] || 0), seed0 = Number(process.argv[3] || 1), out = process.argv[4];
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const N = ["Ana", "Luis", "Marta", "Don Beto", "Sofía", "Carlos", "Lupita", "Óscar", "María del Rosario Xicará de León", "Seño Tere", "José Ángel", "Wendy", "Byron", "Ixchel", "Kimberly", "O'Neil <b>", "이영호", "Chepe & Hijos", "Mynor", "Dulce"];
const [part, parts] = (process.argv[5] || "0/1").split("/").map(Number), P = PERSONAS.filter((_, i) => i % parts === part);
const br = await chromium.launch(process.env.CI ? { channel: "chrome" } : {}), res = [], fails = [];
const Q = n => "Q" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0 }), num = s => Number((s.match(/Q([\d,]+(?:\.\d+)?)/) || [])[1]?.replace(/,/g, "") || 0);

async function run(p, seed) {
  const { who, n, freq, width, lang, self, forget } = p, R = rng(seed), pick = a => a[Math.floor(R() * a.length)], bad = m => fails.push({ who, seed, m });
  const height = pick([568, 640, 740]), ctx = await br.newContext({ viewport: { width, height }, locale: lang, timezoneId: "America/Guatemala", serviceWorkers: "block", hasTouch: true, reducedMotion: R() < .5 ? "reduce" : "no-preference" }), pg = await ctx.newPage(); pg.setDefaultTimeout(6000);
  pg.on("pageerror", e => bad("error: " + e.message)); pg.on("console", m => m.type() === "error" && bad("consola: " + m.text()));
  let now = +new Date(2027, Math.floor(R() * 12), 1 + Math.floor(R() * 28), 9), taps = 0, sends = 0; await pg.clock.install({ time: now - 6e4 }); await pg.clock.pauseAt(now);
  await pg.addInitScript(() => { window.__sh = []; window.__wa = []; Object.defineProperty(navigator, "canShare", { value: () => true }); Object.defineProperty(navigator, "share", { value: async d => { if (window.__cancel) { window.__cancel = 0; throw Object.assign(new Error(), { name: "AbortError" }); } window.__sh.push({ size: d.files[0].size, text: d.text }); } }); window.open = u => { window.__wa.push(decodeURIComponent(u.split("text=")[1] || "")); return null; }; });
  const tap = async s => { const l = pg.locator(s).first(); await l.click(); taps++; await pg.clock.runFor(450); }, a = x => tap(`[data-a="${x}"]`), txt = s => pg.locator(s).first().innerText();
  const page = async donde => { await new Promise(r => setTimeout(r, 230)); const w = await pg.evaluate(() => { const vw = document.documentElement.clientWidth, o = [...document.querySelectorAll("#app *")].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > vw + 1 && !e.closest(".demo"); }).map(e => e.className || e.tagName); const f = document.querySelector(".foot")?.getBoundingClientRect(); return { o: o.slice(0, 3), f: !f || f.bottom <= innerHeight + 1, bracket: /undefined|NaN|\[object|\[ ?\]/.test(document.body.innerText) }; }); if (w.o.length) bad(`${donde}: se sale de la pantalla ${w.o}`); if (!w.f) bad(donde + ": botón fuera de la vista"); if (w.bracket) bad(donde + ": texto roto"); };
  try {
    await pg.goto(url); await page("portada"); if (R() < .3) { await a("example"); await page("ejemplo"); await a("send"); await a("group"); await a("home"); }
    const cuota = pick([50, 100, 250, 333.33, 1500]), nums = Math.min(n, 40), names = Array.from({ length: nums }, (_, i) => (i < N.length ? N[i] : N[i % N.length] + " " + "abc"[Math.floor(i / N.length)].toUpperCase()));
    if (nums > 5 && R() < .3) names[nums - 1] = names[0]; // la misma persona con dos números
    const k0 = R() < .35 ? Math.floor(R() * (nums - 1)) : 0, start0 = new Date(now), conLista = R() < .5, trae = R() < .6;
    await a("new"); await page("lista"); await pg.fill("#who", (trae ? `Cuchubal ${who} Q${cuota.toLocaleString("en-US")} ${{ s: "semanal", q: "quincenal", m: "mensual" }[freq]}\n` : "") + names.map((x, i) => conLista ? `${i + 1}. ${x}` : x).join("\n")); await tap("form .go"); await page("confirmar");
    if (!await pg.locator("[data-a=create]").count()) return bad("no reconoció la lista"); let orden = await pg.locator(".turns .nm input").evaluateAll(l => l.map(e => e.value)); if (orden.join() !== names.join()) bad(`nombres mal leídos: ${orden}`);
    if (!trae) { await a("create"); if (!await pg.locator(".err").first().innerText()) bad("no avisa que falta la cuota"); await pg.fill("[data-d=amount]", String(cuota)); await a("freq:" + freq); }
    if (!!self !== await pg.isChecked("[data-d=self]")) await tap("[data-d=self]");
    if (k0) { await pg.selectOption("[data-d=k]", String(k0)); await pg.clock.runFor(300); }
    const old = new Map(), ids = [...new Set(names)]; if (k0 && R() < .6) { const i = Math.floor(R() * nums); await a("late:" + names.indexOf(names[i])); old.set(names[i], 1); }
    if (!k0 && nums > 2 && R() < .5) { await a("draw"); await pg.clock.runFor(6000); if (R() < .3) { await a("draw"); await tap("dialog .go"); await pg.clock.runFor(6000); } if (await pg.locator(".tapado").count()) bad("el sorteo dejó nombres tapados"); }
    if (R() < .3) { const v = pg.locator("[data-a^='sw:']"), c = await v.count(); if (c > 1) { await v.nth(0).click(); await v.nth(c - 1).click(); await pg.clock.runFor(200); } }
    orden = await pg.locator(".turns .nm input").evaluateAll(l => l.map(e => e.value)); if ([...orden].sort().join() !== [...names].sort().join()) bad("el orden perdió a alguien");
    const primera = await pg.inputValue("[data-d=first]"); await a("create"); await page("mandar"); const crear = taps;
    // cuenta aparte: puesto[turno][persona]
    const puesto = Array.from({ length: nums }, () => ({})), dado = {}, r2 = x => Math.round(x * 100) / 100, cuotas = (x, r) => orden.filter((o, i) => o === x && (self || i !== r)).length * cuota;
    const debe = (x, r) => Math.max(0, r2((r < k0 ? (r === lastOld(x) && old.has(x) ? orden.filter(o => o === x).length * cuota : 0) : cuotas(x, r)) - (puesto[r][x] || 0))); const lastOld = x => { let r = k0 - 1; while (r > 0 && orden[r] === x) r--; return r; };
    const poner = (x, monto, desde = 0) => { for (let r = desde; r < nums && monto > .001; r++) { const v = Math.min(monto, debe(x, r)); if (v) { puesto[r][x] = r2((puesto[r][x] || 0) + v); monto = r2(monto - v); } } };
    const junto = r => r2(Object.values(puesto[r]).reduce((s, v) => s + v, 0)), atraso = (x, r) => r2(Array.from({ length: r }, (_, i) => debe(x, i)).reduce((s, v) => s + v, 0));
    const mandar = async r => {
      if (R() < p.cancel) { await pg.evaluate(() => { window.__cancel = 1; }); await a("fmt:img"); await a("share"); if (!await pg.locator(".seg").count()) bad("cancelar sacó de la pantalla"); }
      const modo = pick(["img", "txt"]); await a("fmt:" + modo); if (modo === "txt") {
        const t = await txt(".bubble"); await a("share"); const w = await pg.evaluate(() => window.__wa.at(-1)); if (!w) return bad("no abrió WhatsApp"); const l = readList(w, new Date(now)); if (l.rows.map(x => x.name).join() !== orden.map(x => x.replace(/ {2,}/g, " ")).join()) bad(`el mensaje no se puede volver a pegar: ${l.rows.map(x => x.name)}`); if (r < nums && l.turn !== r) bad("turno mal en el mensaje");
        for (const x of ids) { const row = l.rows.find(y => y.name === x), d = r < nums ? atraso(x, r) : atraso(x, nums); if (row && Math.abs((row.late || 0) - d) > .011) bad(`mensaje: ${x} debe ${row.late}, son ${d}`); }
      } else { await a("share"); await pg.waitForSelector(".now", { state: "attached" }).catch(() => {}); const s = await pg.evaluate(() => window.__sh.at(-1)); if (!s || s.size < 9000) bad("imagen vacía"); } sends++; await pg.clock.runFor(200);
      if (!await pg.locator(".now").count()) bad("después de mandar no vuelve a la lista");
    };
    await mandar(k0);
    for (let r = k0; r < nums; r++) {
      const cobro = turnDate({ freq, start: primera, day: new Date(primera + "T12:00").getDate() }, r - k0); if (+cobro > now) { now = +cobro + (R() < .3 ? 2 : 0) * 864e5 - 3 * 36e5; await pg.clock.setSystemTime(now); await pg.reload(); await pg.clock.runFor(300); }
      if (await pg.locator(".now h2").count() && await txt(".now h2") !== orden[r]) bad(`turno ${r}: dice ${await txt(".now h2")}, toca ${orden[r]}`); await page("principal");
      for (const x of ids) {
        const c = debe(x, r); if (!c) continue; const fila = pg.locator(".mem li").filter({ has: pg.locator(`.pay > span`, { hasText: new RegExp("^" + x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?=\\n|Q|$|\\d|[A-Z가-힣])") }) }).first(), z = R();
        if (z < forget) continue; if (z > .93) { // una parte, desde su cuenta
          await fila.locator(".ic").click(); await pg.clock.runFor(300); const v = pick([20, 100, 500]), total = r2(atraso(x, r) + c); await pg.fill("[name=amt]", String(v)); await tap("[data-f=pay] .go"); if (await pg.locator("dialog").count()) await tap("dialog .go"); const antes = total; poner(x, v); await page("persona"); const h = await txt(".state h2"), q = r2(atraso(x, r) + debe(x, r)); if (num(h) !== q) bad(`cuenta de ${x}: dice ${h}, son ${q} (antes ${antes})`); if (R() < .3) { await tap(".foot button"); if (q && !(await pg.evaluate(() => window.__wa.at(-1))).includes(Q(q))) bad("el recordatorio no dice el monto: " + Q(q)); } await a("group"); continue;
        }
        await fila.locator(".pay").click(); taps++; await pg.clock.runFor(120); puesto[r][x] = r2((puesto[r][x] || 0) + c); if (R() < .04) { await fila.locator(".pay").click(); await pg.clock.runFor(120); puesto[r][x] = 0; if (R() < .5) { await tap(".toast button"); puesto[r][x] = cuotas(x, r); } else if (await fila.locator(".pay").getAttribute("aria-pressed") === "true") bad("no se quitó el pago"); }
      }
      const g = await txt(".bar strong"); if (junto(r) && num(g.split(".").slice(1).join(".")) !== junto(r)) bad(`turno ${r}: dice ${g}, van ${junto(r)}`);
      if (R() < .35) { await a("send"); await mandar(r); }
      if (R() < .1 && nums - r > 2) { await a("turns"); await page("turnos"); const v = pg.locator("[data-a^='sw:']"), c = await v.count(); await v.nth(c - 1).click(); await v.nth(c - 2).click(); await pg.clock.runFor(200); if (self) { [orden[nums - 1], orden[nums - 2]] = [orden[nums - 2], orden[nums - 1]]; } else { await tap(".toast button"); } await a("log"); await page("movimientos"); await a("turns"); await a("group"); }
      const x = orden[r]; await a("close"); if (self) puesto[r][x] = cuotas(x, r); const ops = pg.locator("[data-v]"), c = await ops.count(), i = c ? Math.floor(R() * c) : -1; let neto = false; if (i >= 0) { neto = !!await ops.nth(i).getAttribute("data-net"); await ops.nth(i).click(); } const v = Number((await pg.inputValue("dialog input")).replace(/,/g, "")); await tap("dialog .yes"); if (R() < .06) { await tap(".toast button"); if (await txt(".now h2") !== x) bad("deshacer la entrega no regresó"); await a("close"); if (neto) await tap("[data-net='1']"); else await pg.fill("dialog input", String(v)); await tap("dialog .yes"); } await a("group"); dado[r] = v; if (neto) { dado[r] = r2(v + atraso(x, r)); for (let q = 0; q < r; q++) { const d = debe(x, q); if (d) puesto[q][x] = r2((puesto[q][x] || 0) + d); } }
      const quedan = r2(ids.reduce((s, y) => s + atraso(y, r + 1), 0)), estado = await pg.evaluate(() => JSON.parse(localStorage["cuchubal.v2"]).groups[0]); const suma = q => r2(estado.pays.filter(y => y.r === q).reduce((s, y) => s + y.a, 0)); for (let q = 0; q <= r; q++) if (suma(q) !== junto(q)) bad(`turno ${q}: guardado ${suma(q)}, van ${junto(q)}`);
      const vista = await pg.locator(".mem em.due").evaluateAll(l => l.map(e => Number(e.textContent.match(/Q([\d,]+(\.\d+)?)/)[1].replace(/,/g, ""))).reduce((s, x) => s + x, 0)); if (Math.abs(vista - quedan) > .02) bad(`deudas: se ven ${vista}, son ${quedan}`);
      if (await pg.locator("[data-a^='hand:']").count() && R() < .7) { const k = await pg.locator("[data-a^='hand:']").count(); await tap("[data-a^='hand:']"); if (await pg.locator("[data-a^='hand:']").count() !== k - 1) bad("la entrega tardía no se anotó"); }
    }
    if (!await pg.locator(".now.end").count()) bad("no llegó al final"); await page("final"); await a("opts"); await page("opciones"); await a("backup"); await pg.clock.runFor(300); await a("group"); await a("again"); await page("otra ronda"); await a("create"); if ((await pg.evaluate(() => JSON.parse(localStorage["cuchubal.v2"]).groups.length)) !== 2) bad("la otra ronda borró la anterior");
    res.push({ who, seed, nums, width, height, crear, taps, sends });
  } catch (e) { bad("se trabó: " + e.message.split("\n").slice(0, 14).join(" ")); } finally { await ctx.close(); }
}
const t0 = Date.now(); let k = 0; do { for (const p of P) { if (mins && Date.now() - t0 > mins * 6e4) break; await run(p, seed0 * 1000 + k++); } console.log(`${Math.round((Date.now() - t0) / 6e4)} min: ${k} usos, ${res.length} completos, ${fails.length} problemas`); if (out) fs.writeFileSync(out, JSON.stringify({ usos: k, completos: res.length, fails, res })); } while (Date.now() - t0 < mins * 6e4);
const med = f => { const v = res.map(f).sort((a, b) => a - b); return v[v.length >> 1]; }; console.log(`toques hasta mandar al grupo: ${med(r => r.crear)}`); for (const f of fails.slice(0, 40)) console.log(f.who, f.seed, f.m); await br.close(); srv.close(); process.exit(fails.length ? 1 : 0);
