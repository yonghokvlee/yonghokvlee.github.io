// Organizadores inventados que usan la app de verdad en un navegador, un cuchubal completo cada uno.
// Uso: node tests/sim.mjs [minutos] [semilla] [salida.json]   (0 minutos = una vuelta con los 20)
import { createRequire } from "module"; import http from "http"; import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
import { AD, turnDate } from "../www/logic.js";
let pw; try { pw = await import("playwright"); } catch { pw = createRequire("/")("playwright"); } const chromium = pw.chromium ?? pw.default.chromium;
const W = path.join(path.dirname(fileURLToPath(import.meta.url)), "../www"), M = { js: "text/javascript", css: "text/css", html: "text/html", svg: "image/svg+xml", webmanifest: "application/json" };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split("?")[0]); if (u === "/") u = "/index.html"; try { const b = fs.readFileSync(path.join(W, path.normalize(u))); r.setHeader("content-type", M[u.split(".").pop()] || "text/plain"); r.end(b); } catch { r.statusCode = 404; r.end(); } }); await new Promise(r => srv.listen(0, r));
const url = `http://localhost:${srv.address().port}/`, mins = Number(process.argv[2] || 0), seed0 = Number(process.argv[3] || 1), out = process.argv[4];
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const N = ["Ana", "Luis", "Marta", "Don Beto", "Sofía", "Carlos", "Lupita", "Óscar", "María del Rosario Xicará de León", "Seño Tere", "José Ángel", "Wendy", "Byron", "Ixchel", "Kimberly", "O'Neil <b>", "이영호", "Chepe & Hijos", "Mynor", "Dulce"];
// n personas, frecuencia, ancho de pantalla, idioma, quien recibe pone, visitas por turno, olvido, cancela compartir
const P = [["oficina", 10, "q", 380, "es", 1, 3, .1, 0], ["mercado", 20, "s", 360, "es", 1, 3, .1, 0], ["iglesia", 12, "m", 360, "es", 1, 3, .2, .1], ["familia", 5, "m", 412, "es", 0, 2, 0, 0], ["maquila", 25, "q", 360, "es", 1, 3, .15, .1],
  ["vecinas", 8, "q", 320, "es", 1, 2, .1, 0], ["maestras", 12, "m", 380, "es", 1, 2, 0, 0], ["pareja", 2, "s", 360, "es", 0, 1, 0, 0], ["grupo grande", 40, "s", 360, "es", 1, 2, .1, 0], ["máximo", 60, "s", 412, "es", 1, 1, .1, 0],
  ["migrantes", 10, "m", 412, "en", 1, 2, 0, 0], ["fábrica coreana", 15, "q", 412, "ko", 1, 2, .1, 0], ["olvidadizo", 10, "q", 360, "es", 1, 1, .5, .3], ["desconfiado", 10, "m", 360, "es", 1, 4, 0, 0], ["mayor", 6, "m", 320, "es", 1, 2, .2, .2],
  ["universitarios", 7, "s", 380, "es", 0, 2, .3, 0], ["gimnasio", 12, "s", 380, "es", 1, 1, .1, 0], ["taxistas", 15, "s", 320, "es", 1, 3, .2, 0], ["salón", 9, "q", 360, "es", 0, 3, 0, .1], ["apurada", 11, "q", 380, "es", 1, 1, 0, 0]];
const br = await chromium.launch(process.env.CI ? { channel: "chrome" } : {}), res = [], fails = [];
async function run(p, seed) {
  const [who, n, freq, width, lang, self, visits, forget, cancel] = p, R = rng(seed), pick = a => a[Math.floor(R() * a.length)], bad = m => { fails.push({ who, seed, m }); };
  const ctx = await br.newContext({ viewport: { width, height: 740 }, locale: lang, timezoneId: "America/Guatemala", serviceWorkers: "block" }), pg = await ctx.newPage(); pg.setDefaultTimeout(5000);
  pg.on("pageerror", e => bad("error: " + e.message)); pg.on("console", m => m.type() === "error" && bad("consola: " + m.text()));
  let now = +new Date(2027, Math.floor(R() * 12), 1 + Math.floor(R() * 28), 9), taps = 0, first = 0, ads = 0, shares = 0, days = new Set(), perVisit = [];
  await pg.clock.install({ time: now }); await pg.clock.pauseAt(now);
  await pg.addInitScript(() => { window.__sh = []; window.__wa = []; window.__cancel = false; navigator.canShare = () => true; navigator.share = async d => { if (window.__cancel) { window.__cancel = false; throw new DOMException("x", "AbortError"); } window.__sh.push({ size: d.files[0].size, text: d.text }); }; window.open = u => { window.__wa.push(u); return null; }; });
  await pg.goto(url); const tap = async s => { taps++; await pg.click(s); }, a = x => tap(`[data-a="${x}"]`), has = s => pg.locator(s).count();
  const check = async where => { const o = await pg.evaluate(() => ({ w: document.documentElement.scrollWidth - innerWidth, small: [...document.querySelectorAll("button")].filter(b => { const r = b.getBoundingClientRect(); return r.width && r.height < 44; }).length, ad: !!document.querySelector(".fakead") })); if (o.w > 0) bad(`${where}: se sale ${o.w}px`); if (o.small) bad(`${where}: ${o.small} botones chicos`); if (o.ad) bad(`${where}: anuncio fuera de lugar`); };
  const st = () => pg.evaluate(() => JSON.parse(localStorage["cuchubal.v1"])), later = async ms => { now += ms; await pg.clock.pauseAt(now); };
  const lastAds = []; const finish = async () => { if (!AD.ON) { if (!await has(".now, .ok")) bad("no volvió al grupo"); return; } await pg.waitForSelector(".tick"); await check("listo"); const before = await st(); await a("done"); const c = await has(".fakead"); if (c) { if (!AD.ON) bad("anuncio con los anuncios apagados"); ads++; if (before.ads.last && now - before.ads.last < AD.GAP) bad("anuncio muy seguido"); if ((before.ads.done || 0) < AD.FREE_SHARES) bad("anuncio en la primera vez"); lastAds.push(new Date(now).toDateString()); if (lastAds.filter(d => d === lastAds.at(-1)).length > AD.PER_DAY) bad("demasiados en el día"); await tap(".fakead button"); } if (!await has(".now, .ok")) bad("no volvió al grupo"); };
  const share = async () => { if (R() < cancel) { await pg.evaluate(() => { window.__cancel = true; }); await a("share"); if (await has(".tick, .toast")) bad("cancelar compartir contó como enviado"); } const k = await pg.evaluate(() => window.__sh.length); await a("share"); await pg.waitForFunction(k => window.__sh.length > k, k); const s = await pg.evaluate(() => window.__sh); if (s.length !== k + 1 || s.at(-1).size < 8000) bad("imagen no compartida"); shares++; if (!first) first = taps; await finish(); };
  try {
    await check("inicio"); await a("new"); const names = Array.from({ length: n }, (_, i) => R() < .1 ? "Ana" : N[i % N.length] + (i >= N.length ? " " + (i + 1) : ""));
    if (R() < .3) { await tap("form .go"); if (!(await pg.textContent(".err"))) bad("no avisa del error"); }
    await pg.fill("[name=name]", who); await pg.fill("[name=amount]", pick(["100", "Q500", "1,000", "250.50"])); await a("freq:" + freq); if (!self) { await tap("summary"); await tap("[name=self]"); }
    await pg.fill("[name=who]", names.map((x, i) => (R() < .5 ? `${i + 1}. ` : "") + x + (R() < .5 ? " 5555 12" + String(i).padStart(2, "0") : "")).join("\n")); taps += 3; await check("formulario"); await tap("form .go"); await check("orden"); if (R() < .6) await a("raffle"); if (R() < .3) await a("dn:0"); await a("create");
    let s = await st(), g = s.groups[0]; if (g.members.length !== n) bad(`entraron ${g.members.length} de ${n}`);
    await check("grupo");
    for (let r = 0; r < n; r++) {
      const due = +turnDate(g, r); let first = true;
      for (let v = 0; v < visits; v++) {
        const at = due - (visits - 1 - v) * 864e5 + 3600e3 * Math.floor(R() * 5); await later(Math.max(6e4, at - now)); days.add(new Date(now).toDateString()); const t0 = taps;
        if (R() < .15) { await pg.reload(); if (!await has(".now")) bad("al abrir no sale el cuchubal"); }
        const pend = await pg.locator('.pay[aria-pressed="false"]').evaluateAll(x => x.map(b => b.dataset.a)), lastv = v === visits - 1;
        const pay = pend.filter(() => lastv ? R() >= forget : R() < 1 / (visits - v)), rest = pend.filter(x => !pay.includes(x)); if (pend.length > 2 && rest.length + 1 < pay.length) { await a("payall"); for (const id of rest) await a(id); } else for (const id of pay) await a(id);
        if (await pg.locator('.pay[aria-pressed="false"]').count() !== rest.length) bad("marcas no cuadran");
        if (r === 0 && v === 0 && await has(`[data-a^="rem:"]`)) { await tap(`[data-a^="rem:"]`); const u = await pg.evaluate(() => window.__wa.at(-1)); if (!/^https:\/\/wa\.me\/(502\d{8})?\?text=.+/.test(u || "")) bad("recordatorio mal: " + u); if (/undefined|null|NaN/.test(decodeURIComponent(u || ""))) bad("texto roto"); }
        if (first || lastv || R() < .5) await share(); first = false;
        if (lastv) { await a("close"); await tap(`dialog button[value="1"]`); await later(3e4); await finish(); }
        perVisit.push(taps - t0);
      }
      s = await st(); if (s.groups[0].round !== r + 1) bad(`turno ${s.groups[0].round}, debía ser ${r + 1}`);
      if (r === 1) { await a("turns"); await check("turnos"); await pg.goBack(); if (!await has(".now, .ok")) bad("atrás no vuelve al grupo"); if (!await has('.ok [data-a="again"]')) { await a("opts"); await check("opciones"); await a("group"); } }
    }
    if (!await has('[data-a="again"]')) bad("no llegó al final"); await check("final");
    const months = Math.max(1 / 30, (now - +turnDate(g, 0)) / (30.4 * 864e5)); res.push({ who, first, visit: perVisit.reduce((x, y) => x + y, 0) / perVisit.length, ads, shares, months, days: days.size });
  } catch (e) { bad("se trabó: " + e.message.split("\n")[0]); await pg.screenshot({ path: `/tmp/fallo-${who}.png` }).catch(() => {}); }
  await ctx.close();
}
const t0 = Date.now(); let k = 0; const more = () => mins ? Date.now() - t0 < mins * 6e4 : k < P.length;
await Promise.all([0, 1, 2, 3].map(async () => { while (more()) { const i = k++; await run(P[i % P.length], seed0 * 1e5 + i); } }));
const by = {}; for (const r of res) (by[r.who] ??= []).push(r); const avg = (a, f) => a.reduce((x, y) => x + f(y), 0) / a.length;
const table = Object.entries(by).map(([w, a]) => ({ quien: w, vueltas: a.length, toquesPrimeraImagen: +avg(a, x => x.first).toFixed(1), toquesPorVisita: +avg(a, x => x.visit).toFixed(1), imagenesPorMes: +(avg(a, x => x.shares) / avg(a, x => x.months)).toFixed(1), visitasPorMes: +(avg(a, x => x.days) / avg(a, x => x.months)).toFixed(1) }));
const kinds = {}; for (const f of fails) kinds[f.m] = (kinds[f.m] || 0) + 1;
console.table(table); console.log(`${k} usos, ${res.length} completos, ${fails.length} problemas, ${((Date.now() - t0) / 6e4).toFixed(1)} min`); console.log(kinds); if (fails.length) console.log(fails.slice(0, 5));
if (out) fs.writeFileSync(out, JSON.stringify({ usos: k, completos: res.length, minutos: (Date.now() - t0) / 6e4, table, kinds, fails: fails.slice(0, 50) }, null, 1));
await br.close(); srv.close(); process.exit(fails.length ? 1 : 0);
