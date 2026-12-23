// Organizadores inventados que usan la app de verdad en un navegador, un cuchubal completo cada uno.
// Uso: node tests/sim.mjs [minutos] [semilla] [salida.json] [parte/total]   (0 minutos = una vuelta con los 50)
import { createRequire } from "module"; import http from "http"; import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
import { AD, turnDate } from "../www/logic.js"; import { PERSONAS, GUSTOS } from "./personas.mjs"; import { partes, atractivo, adictivo, segundos, aha, estancia, lista, RIQUEZA } from "./puntaje.mjs";
let pw; try { pw = await import("playwright"); } catch { pw = createRequire("/")("playwright"); } const chromium = pw.chromium ?? pw.default.chromium;
const W = path.resolve(process.env.WWW || path.join(path.dirname(fileURLToPath(import.meta.url)), "../www")), M = { js: "text/javascript", css: "text/css", html: "text/html", svg: "image/svg+xml", webmanifest: "application/json" };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split("?")[0]); if (u === "/") u = "/index.html"; try { const b = fs.readFileSync(path.join(W, path.normalize(u))); r.setHeader("content-type", M[u.split(".").pop()] || "text/plain"); r.end(b); } catch { r.statusCode = 404; r.end(); } }); await new Promise(r => srv.listen(0, r));
const url = `http://localhost:${srv.address().port}/`, mins = Number(process.argv[2] || 0), seed0 = Number(process.argv[3] || 1), out = process.argv[4];
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const N = ["Ana", "Luis", "Marta", "Don Beto", "Sofía", "Carlos", "Lupita", "Óscar", "María del Rosario Xicará de León", "Seño Tere", "José Ángel", "Wendy", "Byron", "Ixchel", "Kimberly", "O'Neil <b>", "이영호", "Chepe & Hijos", "Mynor", "Dulce"];
const [part, parts] = (process.argv[5] || "0/1").split("/").map(Number), P = PERSONAS.filter((_, i) => i % parts === part);
const br = await chromium.launch(process.env.CI ? { channel: "chrome" } : {}), res = [], fails = [];
let SIN = false; // versiones viejas de la app, sin celebración: no esperar
async function run(p, seed) {
  const { who, n, freq, width, lang, self, visits, forget, cancel } = p, R = rng(seed), R2 = rng(seed ^ 7919), pick = a => a[Math.floor(R() * a.length)], bad = m => { fails.push({ who, seed, m }); };
  const ctx = await br.newContext({ viewport: { width, height: 740 }, locale: lang, timezoneId: "America/Guatemala", serviceWorkers: "block" }), pg = await ctx.newPage(); pg.setDefaultTimeout(5000);
  pg.on("pageerror", e => bad("error: " + e.message)); pg.on("console", m => m.type() === "error" && bad("consola: " + m.text()));
  let now = +new Date(2027, Math.floor(R() * 12), 1 + Math.floor(R() * 28), 9), taps = 0, first = 0, ads = 0, shares = 0, days = new Set(), perVisit = [];
  await pg.clock.install({ time: now - 6e4 }); await pg.clock.pauseAt(now);
  await pg.addInitScript(() => { window.__sh = []; window.__wa = []; window.__cancel = false; const C = { "Share.share": async d => { if (window.__cancel) { window.__cancel = false; throw new Error("Share canceled"); } window.__sh.push({ size: window.__f, text: d.text }); }, "Filesystem.writeFile": async d => { window.__f = d.data.length; window.__busy = !!document.querySelector("[aria-busy=true]"); return { uri: "file:///x.png" }; }, "LocalNotifications.requestPermissions": async () => ({ display: "granted" }), "LocalNotifications.getPending": async () => ({ notifications: window.__no || [] }), "LocalNotifications.cancel": async () => {}, "LocalNotifications.schedule": async d => { window.__no = d.notifications; } };
    window.Capacitor = { isNativePlatform: () => true }; window.capacitorExports = { registerPlugin: n => new Proxy({}, { get: (_, k) => C[n + "." + k] }) }; window.open = u => { window.__wa.push(u); return null; }; });
  await pg.goto(url); const tap = async s => { taps++; await pg.click(s); }, a = x => tap(`[data-a="${x}"]`), has = s => pg.locator(s).count();
  const check = async where => { const o = await pg.evaluate(() => ({ w: document.documentElement.scrollWidth - innerWidth, small: [...document.querySelectorAll("button")].filter(b => { const r = b.getBoundingClientRect(); return r.width && r.height < 44; }).length, ad: !!document.querySelector(".fakead") })); if (o.w > 0) bad(`${where}: se sale ${o.w}px`); if (o.small) bad(`${where}: ${o.small} botones chicos`); if (o.ad) bad(`${where}: anuncio fuera de lugar`); };
  const st = () => pg.evaluate(() => JSON.parse(localStorage["cuchubal.v1"])), later = async ms => { now += ms; await pg.clock.pauseAt(now); };
  const lastAds = []; const finish = async () => { if (!AD.ON) { if (!await has(".now, .ok")) bad("no volvió al grupo"); return; } await pg.waitForSelector(".tick"); await check("listo"); const before = await st(); await a("done"); const c = await has(".fakead"); if (c) { if (!AD.ON) bad("anuncio con los anuncios apagados"); ads++; if (before.ads.last && now - before.ads.last < AD.GAP) bad("anuncio muy seguido"); if ((before.ads.done || 0) < AD.FREE_SHARES) bad("anuncio en la primera vez"); lastAds.push(new Date(now).toDateString()); if (lastAds.filter(d => d === lastAds.at(-1)).length > AD.PER_DAY) bad("demasiados en el día"); await tap(".fakead button"); } if (!await has(".now, .ok")) bad("no volvió al grupo"); };
  const share = async () => { if (R() < cancel) { await pg.evaluate(() => { window.__cancel = true; }); await a("share"); await pg.waitForFunction(() => !window.__cancel && !document.querySelector("[aria-busy=true]")); if (await has(".tick, .toast:not(:has(button))")) bad("cancelar compartir contó como enviado"); } const k = await pg.evaluate(() => window.__sh.length); await a("share"); await pg.waitForFunction(k => window.__sh.length > k, k); pul.avisaQueTrabaja ||= await pg.evaluate(() => window.__busy); const s = await pg.evaluate(() => window.__sh); if (s.length !== k + 1 || s.at(-1).size < 8000) bad("imagen no compartida"); shares++; const cap = s.at(-1).text, cur = (await st()).groups[0]; if (/undefined|NaN|null/.test(cap)) bad("texto de la imagen roto"); if (/\d+ (de|of) \d+|\d+명/.test(cap)) o.dicePagos = 1; if (cur.members.every((m, i) => cap.includes(`${i + 1}. ${m.name}`))) o.diceTurnos = 1; if (/^(Ya pagaron todos|Everyone has paid|모두 냈어요)|ya recibió|has received|님이 받았어요|seguidos|in a row|번 연속/m.test(cap)) logro.add(cur.round); if (cur.round < n && Object.keys(cur.paid[cur.round] || {}).length >= (self ? n : n - 1)) completo.add(cur.round);
    if (/faltan? [A-ZÁÉÍÓÚÑ]/.test(cap)) o.noSenala = 0; if (!first) first = taps; await finish(); };
  // Lo que se mide para 매력지수 y 중독성
  // Lo que ve antes de empezar a escribir: la presentación y la portada. Los impacientes la saltan.
  let antes = await pg.innerText("#app"), veImagen = await has("#cv") > 0; const aLaVista = () => pg.evaluate(() => { const r = document.querySelector(".langs")?.getBoundingClientRect(); return r && r.bottom <= innerHeight; }), idioma = await aLaVista();
  if (await has('[data-a="saltar"]')) {
    await check("presentación 1"); await a(p.pac < 15 ? "saltar" : "hola2"); await check("presentación 2"); antes += " " + await pg.innerText("#app"); veImagen ||= await has("#cv") > 0;
    if (p.pac < 15) { await pg.reload(); if (await has('[data-a="saltar"]')) bad("la presentación sale otra vez"); }
  } else bad("no hay presentación la primera vez");
  const o = { vePrimero: +veImagen, palabrasInicio: antes.trim().split(/\s+/).length, noTocaDinero: +/nunca recibe|never receives|받거나 맡거나/i.test(antes), ofreceAviso: 0, dicePagos: 0, diceTurnos: 0, noSenala: 1, imagenesConLogro: 0, turnos: n }, logro = new Set(), completo = new Set(); let letras = 0, leidas = o.palabrasInicio, leeVisita = 0;
  let usoTodos = false; const div = { sorteoConEscena: 0, respondeAlMarcar: 0, celebraAlCompletar: 0, rachaALaVista: 0 }, pul = { idiomaALaVista: 0, vaAlError: 0, pantallasConMovimiento: 0, deshacerMarcarTodos: 0, avisaQueTrabaja: 0, iconosDeUnaFamilia: 1 };
  const mueve = () => pg.evaluate(() => document.getAnimations().filter(a => a.playState === "running" || a.playState === "finished").length > 0), glifos = async () => { if (await pg.evaluate(() => [...document.querySelectorAll("button")].some(b => /^[‹›↑↓✓←→]$/.test(b.textContent.trim())))) pul.iconosDeUnaFamilia = 0; };
  const rico = Object.fromEntries(RIQUEZA.map(x => [x, 0])), tipos = new Set();
  try {
    pul.idiomaALaVista = idioma;
    await check("inicio"); await a("new"); pul.pantallasConMovimiento = await mueve(); await pg.evaluate(() => document.querySelector("form").requestSubmit()); pul.vaAlError = await pg.evaluate(() => /INPUT|TEXTAREA/.test(document.activeElement?.tagName)); const names = Array.from({ length: n }, (_, i) => R() < .1 ? "Ana" : N[i % N.length] + (i >= N.length ? " " + (i + 1) : ""));
    if (R() < .3) { await tap("form .go"); if (!(await pg.textContent(".err"))) bad("no avisa del error"); }
    await pg.fill("[name=name]", who); await pg.fill("[name=amount]", pick(["100", "Q500", "1,000", "250.50"])); await a("freq:" + freq); if (!self) { await tap("summary"); await tap("[name=self]"); }
    await pg.fill("[name=who]", names.map((x, i) => (R() < .5 ? `${i + 1}. ` : "") + x + (R() < .5 ? " 5555 12" + String(i).padStart(2, "0") : "")).join("\n")); taps += 3; letras = who.length + 4 + names.join(" ").length; leidas += (await pg.innerText("#app")).trim().split(/\s+/).length; await check("formulario"); await tap("form .go"); await check("orden"); await glifos(); if (R() < .6) { await a("raffle"); if (await has("dialog.scene")) { div.sorteoConEscena = 1; await pg.click("dialog.scene"); if (await has("dialog")) bad("el sorteo no se salta"); } } else div.sorteoConEscena = await pg.evaluate(async () => (await (await fetch("app.js")).text()).includes("scene")); if (R() < .3) await a("dn:0"); await a("create");
    o.ofreceAviso = await has("[data-aviso]"); if (o.ofreceAviso) { await tap(R() < .6 ? "[data-aviso] .go" : "[data-aviso] .link"); if (await has("[data-aviso]")) bad("el aviso no se cierra"); }
    let s = await st(), g = s.groups[0]; if (g.members.length !== n) bad(`entraron ${g.members.length} de ${n}`);
    await check("grupo"); leeVisita = (await pg.innerText("#app")).trim().split(/\s+/).length;
    for (let r = 0; r < n; r++) {
      const due = +turnDate(g, r); let first = true;
      if (r === 0 && await has("[data-inicio]")) await share(); // manda el orden de los turnos
      for (let v = 0; v < visits; v++) {
        const at = due - (visits - 1 - v) * 864e5 + 3600e3 * Math.floor(R() * 5); await later(Math.max(6e4, at - now)); days.add(new Date(now).toDateString()); const t0 = taps;
        if (R() < .15) { await pg.reload(); if (!await has(".now")) bad("al abrir no sale el cuchubal"); }
        const pend = await pg.locator('.pay[aria-pressed="false"]').evaluateAll(x => x.map(b => b.dataset.a)), lastv = v === visits - 1;
        const pay = pend.filter(() => lastv ? R() >= forget : R() < 1 / (visits - v)), rest = pend.filter(x => !pay.includes(x)); if (pend.length > 2 && rest.length + 1 < pay.length) { usoTodos = true; await a("payall"); if (await has(".toast button")) { pul.deshacerMarcarTodos = 1; if (R() < .1) { await pg.click(".toast button"); if (await pg.locator('.pay[aria-pressed="false"]').count() !== pend.length) bad("deshacer no devuelve las marcas"); await pg.click('[data-a="payall"]'); } } for (const id of rest) await a(id); } else for (const id of pay) await a(id);
        if (await pg.locator('.pay[aria-pressed="false"]').count() !== rest.length) bad("marcas no cuadran");
        if (!div.respondeAlMarcar && pay.length) { const id = pay[0]; await pg.click(`[data-a="${id}"]`); await pg.click(`[data-a="${id}"]`); div.respondeAlMarcar = await mueve(); }
        if (!rest.length) { div.celebraAlCompletar ||= await pg.evaluate(() => !!document.querySelector(".hero.full")); } if (/seguidos|in a row|번 연속/.test(await pg.innerText("#app"))) div.rachaALaVista = 1;
        if (r === 0 && v === 0 && await has(`[data-a^="rem:"]`)) { await tap(`[data-a^="rem:"]`); const u = await pg.evaluate(() => window.__wa.at(-1)); if (!/^https:\/\/wa\.me\/(502\d{8})?\?text=.+/.test(u || "")) bad("recordatorio mal: " + u); if (/undefined|null|NaN/.test(decodeURIComponent(u || ""))) bad("texto roto"); }
        if (first || lastv || R() < .5) await share(); first = false;
        if (lastv) { await a("close"); await tap(`dialog button[value="1"]`);
          if (await pg.waitForSelector("[data-entrega]", { timeout: SIN ? 1 : 2000 }).catch(() => null)) { // la celebración: felicita en el grupo la mitad de las veces
            rico.entregaCelebrada = 1; await check("entrega"); const fel = R2() < .5, k = await pg.evaluate(() => window.__sh.length); await tap(fel ? '[data-entrega] [value="1"]' : "[data-entrega] .link");
            if (fel) { await pg.waitForFunction(k => window.__sh.length > k, k); const s = await pg.evaluate(() => window.__sh.at(-1)); if (/undefined|NaN|null/.test(s.text) || s.size < 8000) bad("felicitación rota"); rico.felicitacionAlGrupo = 1; tipos.add("felicitación"); shares++; }
          } else SIN = true;
          await later(3e4); await finish(); }
        perVisit.push(taps - t0);
      }
      if (r === 0) await pg.emulateMedia({ reducedMotion: "reduce" }); // el movimiento ya se midió en el primer turno; después solo hace esperar a la prueba
      if (r === 0) { rico.caminoALaVista = await has(".path li"); // los pacientes anotan su turno y su meta, una sola vez
        if (p.pac >= 15 && await has('[data-a="mio"]')) { await pg.click('[data-a="mio"]'); await check("su turno"); await pg.selectOption("[data-c=me]", "m" + (n - 1)); if (R2() < .5) await pg.click('[data-a="meta:0"]'); await pg.click('main [data-a="group"]'); rico.cuentaRegresiva = await has("[data-falta]"); rico.meta = await has("[data-meta]"); if (/undefined|NaN/.test(await pg.innerText(".mio"))) bad("su turno roto"); } }
      s = await st(); if (s.groups[0].round !== r + 1) bad(`turno ${s.groups[0].round}, debía ser ${r + 1}`);
      if (r === 1) { await a("turns"); await check("turnos");
        { // corregir un nombre, cambiar un turno y mandar la cuenta: no suma toques, para comparar con versiones anteriores
          const c = x => pg.click(`[data-a="${x}"]`), g0 = (await st()).groups[0], z = g0.members.at(-1), y = g0.members.at(-2); await c("who:" + z.id); await check("persona"); await pg.fill("[data-c=mname]", "Nueva <i> Persona"); await pg.fill("[data-c=mphone]", "5555 9999"); await c("acct");
          const u = decodeURIComponent(await pg.evaluate(() => window.__wa.at(-1))); if (!u.startsWith("https://wa.me/50255559999?text=Nueva <i> Persona") || /undefined|NaN|null|Invalid/.test(u)) bad("cuenta mal: " + u);
          const can = n - 2 >= g0.round; if (can) await c("swap:-1"); const g1 = (await st()).groups[0], w = can ? g1.members.at(-2) : g1.members.at(-1); if (w.id !== z.id || w.name !== "Nueva <i> Persona" || (can && g1.members.at(-1).id !== y.id) || JSON.stringify(g1.paid) !== JSON.stringify(g0.paid)) bad("cambio de turno mal"); await pg.goBack(); if (!await has(".turns")) bad("atrás no vuelve a turnos");
        }
        await pg.goBack(); if (!await has(".now, .ok")) bad("atrás no vuelve al grupo"); if (!await has('.ok [data-a="again"]')) { await a("opts"); await check("opciones"); await a("group"); } }
    }
    if (!await has('[data-a="again"]')) bad("no llegó al final"); await check("final");
    rico.recuerdoFinal = await has("[data-recuerdo]"); { const k = await pg.evaluate(() => window.__sh.length); await pg.click('[data-a="share"]'); await pg.waitForFunction(k => window.__sh.length > k, k); if (/undefined|NaN|null/.test(await pg.evaluate(() => window.__sh.at(-1).text))) bad("recuerdo roto"); tipos.add("final"); }
    if (logro.size) tipos.add("logro"); if (o.diceTurnos) tipos.add("turnos"); if (o.dicePagos) tipos.add("avance"); rico.imagenesDistintas = +(tipos.size >= 5);
    const months = Math.max(1 / 30, (now - +turnDate(g, 0)) / (30.4 * 864e5)); res.push({ who, first, visit: perVisit.reduce((x, y) => x + y, 0) / perVisit.length, ads, shares, months, days: days.size });
    Object.assign(o, { toquesPrimera: first, toquesVisita: res.at(-1).visit, imagenesConLogro: logro.size }); Object.assign(o, { segAha: segundos(first, letras, leidas), segVisita: segundos(o.toquesVisita, 0, leeVisita) }); const atr = atractivo(p, o, GUSTOS); Object.assign(res.at(-1), { atr, adi: adictivo(p, o, atr, R), div: lista(div), rico: lista(rico), pul: lista({ ...pul, deshacerMarcarTodos: pul.deshacerMarcarTodos || !usoTodos }), partes: partes(p, o), aha: aha(p, o), est: estancia(o), segAha: o.segAha, segVisita: o.segVisita, completo: 100 * completo.size / n, aviso: o.ofreceAviso });
  } catch (e) { bad("se trabó: " + e.message.split("\n")[0]); await pg.screenshot({ path: `/tmp/fallo-${who}.png` }).catch(() => {}); }
  await ctx.close();
}
function report(mid) {
  const by = {}; for (const r of res) (by[r.who] ??= []).push(r); const avg = (a, f) => a.reduce((x, y) => x + f(y), 0) / a.length;
const table = Object.entries(by).map(([w, a]) => ({ quien: w, vueltas: a.length, 매력: +avg(a, x => x.atr).toFixed(1), 중독: +avg(a, x => x.adi).toFixed(1), toquesPrimeraImagen: +avg(a, x => x.first).toFixed(1), toquesPorVisita: +avg(a, x => x.visit).toFixed(1), imagenesPorMes: +(avg(a, x => x.shares) / avg(a, x => x.months)).toFixed(1), visitasPorMes: +(avg(a, x => x.days) / avg(a, x => x.months)).toFixed(1) }));
const kinds = {}; for (const f of fails) kinds[f.m] = (kinds[f.m] || 0) + 1;
const each = f => Object.values(by).reduce((s, a) => s + avg(a, f), 0) / Object.keys(by).length, total = res.length && { 매력지수: +each(x => x.atr).toFixed(1), 중독성: +each(x => x.adi).toFixed(1), 아하: +each(x => x.aha).toFixed(1), 체류: +each(x => x.est).toFixed(1), 풍부함: +each(x => x.rico).toFixed(1), 재미: +each(x => x.div).toFixed(1), 완성도: +each(x => x.pul).toFixed(1), segAha: +each(x => x.segAha).toFixed(0), segVisita: +each(x => x.segVisita).toFixed(0), todosPagaron: +each(x => x.completo).toFixed(0), ...Object.fromEntries(Object.keys(res[0].partes).map(q => [q, +(100 * each(x => x.partes[q])).toFixed(0)])) };
  if (mid) { console.log(`… ${k} usos, ${fails.length} problemas, ${((Date.now() - t0) / 6e4).toFixed(0)} min`, JSON.stringify(total), JSON.stringify(kinds)); return; }
  console.table(table); console.log("TOTAL", JSON.stringify(total)); console.log(`${k} usos, ${res.length} completos, ${fails.length} problemas, ${((Date.now() - t0) / 6e4).toFixed(1)} min`); console.log(kinds); if (fails.length) console.log(fails.slice(0, 5));
if (out) fs.writeFileSync(out, JSON.stringify({ usos: k, completos: res.length, minutos: (Date.now() - t0) / 6e4, total, table, kinds, fails: fails.slice(0, 50) }, null, 1));
}
const t0 = Date.now(); let k = 0; const more = () => mins ? Date.now() - t0 < mins * 6e4 : k < P.length;
await Promise.all([0, 1, 2, 3].map(async () => { while (more()) { const i = k++; await run(P[i % P.length], seed0 * 1e5 + i).catch(e => fails.push({ who: P[i % P.length].who, seed: seed0 * 1e5 + i, m: "la prueba falló: " + e.message.split("\n")[0] })); if (mins && k % 50 === 0) report(true); } }));
report();
await br.close(); srv.close(); process.exit(fails.length ? 1 : 0);
