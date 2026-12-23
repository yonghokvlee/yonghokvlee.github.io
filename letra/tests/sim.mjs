// Cada persona usa la app de verdad (Chromium) durante varios días con el reloj simulado.
// node tests/sim.mjs [días=7] [semilla=1] [--detalle]
import fs from "node:fs"; import { chromium, servir } from "./util.mjs"; import personas from "./personas.mjs";
import { usar, norm, comunes, inicial } from "../www/juez.js"; import { esChapina } from "../www/reglas.js";
const DIAS = +process.argv[2] || 7, SEM = +process.argv[3] || 1, DET = process.argv.includes("--detalle");
const IND = { es: "independiente", en: "independiente-en", ko: "independiente-ko" }; for (const k in IND) IND[k] = JSON.parse(fs.readFileSync(new URL(`fuentes/${IND[k]}.json`, import.meta.url)));
const POOL = {}; for (const i of ["es", "en", "ko"]) { await usar(i); POOL[i] = { com: {}, ind: {} }; const L = i === "ko" ? [..."ㄱㄴㄷㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ"] : [..."abcdefghijklmnoprqstuvw"]; for (const c of ["nombre", "apellido", "animal", "lugar", "comida", "fruta", "cosa", "ropa", "oficio", "cuerpo", "color", "deporte", "verbo", "adjetivo", "planta", "cocina"]) for (const l of L) { POOL[i].com[c + l] = comunes(c, l); POOL[i].ind[c + l] = (IND[i][c] || []).filter(w => inicial(norm(w)) === l); } }
const FUERA = { es: .02, en: .05, ko: .08 }; // más pesimista que lo medido (0.5 %, 3 %, 1.4 %)
await usar("es"); const CH = new Set(Object.values(POOL.es.com).flat().filter(esChapina));
const rng = s => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647; const dec = s => s.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n));
const s = await servir(), b = await chromium.launch(); const T0 = Date.now();

async function vivir(P, k) {
  const r = rng(SEM * 7919 + k * 104729 + 1); for (let i = 0; i < 9; i++) r(); const uno = a => a[Math.floor(r() * a.length)], D = POOL[P.lang];
  const cx = await b.newContext({ viewport: { width: P.w, height: P.h }, locale: { es: "es-GT", en: "en-US", ko: "ko-KR" }[P.lang], hasTouch: true, isMobile: true, timezoneId: "America/Guatemala" });
  await cx.route(/wa\.me/, x => x.abort()); const g = await cx.newPage(), m = { err: [], buenas: 0, dudas: 0, casi: 0, malas: 0, regaladas: 0, trampas: 0, aha: null, ahas: new Set(), seg: [], sesiones: 0, cats: [], llenas: [], tapar: [], chicos: new Set(), ej: new Map(), repEj: 0, nEj: 0, volvio: 0, motivos: [], escritas: 0, tarde: 0, palPant: {}, vino: [], dejo: 0, otra: 0, nAha: 0, sellos: 0, dv: { r: [], dias: [], act: 0, muerto: 0, caras: new Set(), nuevas: 0 }, ganchos: { pagina: 0, recuperar: 0, relampago: 0 } };
  g.on("pageerror", e => m.err.push(e.message)); g.on("console", c => c.type() === "error" && m.err.push(c.text())); g.on("popup", w => w.close());
  await g.clock.install({ time: new Date("2026-12-28T18:00:00-06:00") }); await g.goto(s.url); await g.waitForSelector(".btn");
  const css = P.letra > 1 ? `html,body{font-size:${17 * P.letra}px!important}` : ""; const ponCss = () => css && g.addStyleTag({ content: css }); await ponCss();
  let seg = 0; const pasa = async x => { seg += x; await g.clock.runFor(Math.round(x * 1000)); };
  const pon = async (sel, x) => { try { await g.fill(sel, x, { timeout: 1500 }); return 1; } catch { return 0; } };
  const hay = x => g.locator(`[data-a="${x}"]`).count(), toca = async x => { await pasa(.8); await g.locator(`[data-a="${x}"]`).first().click({ timeout: 4000 }); };
  const teclado = async on => { await g.setViewportSize({ width: P.w, height: on ? Math.round(P.h * .56) : P.h }); await g.waitForTimeout(20); };
  const revisar = async nom => { // pantalla: desbordes, botones chicos, palabras
    const q = await g.evaluate(() => { const v = [], W = innerWidth; for (const b of document.querySelectorAll("button,input")) { const c = b.getBoundingClientRect(); if (c.width && (c.height < 40 || c.width < 40)) v.push((b.dataset.a || b.id) + " " + Math.round(c.width) + "x" + Math.round(c.height)); if (c.right > W + 1 || c.left < -1) v.push("fuera " + (b.dataset.a || b.id)); } if (document.documentElement.scrollWidth > W + 1) v.push("ancho"); const pr = document.querySelectorAll(".btn").length; if (pr > 1) v.push("acciones principales " + pr); return { v, n: [...document.querySelectorAll('.abc')].reduce((t, x) => t.replace(x.innerText, ''), document.body.innerText).split(/\s+/).filter(Boolean).length }; });
    q.v.forEach(x => m.chicos.add(nom + ": " + x)); m.palPant[nom] = q.n; };
  const falla = w => { // dedo u ortografía
    const x = norm(w); if (P.lang === "ko") { if (x.length < 3 || r() > P.err + P.orto / 2) return [w, 0]; const i = 1 + Math.floor(r() * (x.length - 1)), c = x.charCodeAt(i) - 0xAC00, v = Math.floor(c / 28) % 21, nv = { 1: 5, 5: 1, 3: 7, 7: 3, 10: 11, 11: 10, 15: 11 }[v]; return nv !== undefined ? [x.slice(0, i) + String.fromCharCode(0xAC00 + c + (nv - v) * 28) + x.slice(i + 1), 1] : [w, 0]; }
    if (r() < P.orto) { const y = P.lang === "es" ? x[0] + x.slice(1).replace(uno([/v/, /ll/, /z/, /h/, /c(?=[ei])/]), z => ({ v: "b", ll: "y", z: "s", h: "", c: "s" })[z] ?? z) : x[0] + x.slice(1).replace(/(.)\1/, "$1"); if (y !== x) return [y, 1]; }
    if (r() < P.err && x.length > 4) { const i = 1 + Math.floor(r() * (x.length - 2)); return [r() < .5 ? x.slice(0, i) + x.slice(i + 1) : x.slice(0, i) + x[i + 1] + x[i] + x.slice(i + 2), 1]; } return [w, 0]; };
  const idea = (c, l, ya) => { if (r() > P.voc) return null; const com = D.com[c + l].filter(w => !ya.has(w)), ind = D.ind[c + l].filter(w => !ya.has(w)), ch = com.filter(w => CH.has(w));
    const w = P.chap && ch.length && r() < P.chap * .6 ? uno(ch) : ind.length && r() < .25 ? uno(ind) : com.length ? uno(com) : null; if (!w) return null; ya.add(w);
    if (r() < FUERA[P.lang]) { const y = P.lang === "ko" ? w[0] + uno(["람돌", "두래", "슬찬"]) : l + uno(["alumba", "orindo", "enquero", "irapal"]); return { w: y, x: y, f: 0, fuera: 1 }; }
    const [x, f] = falla(w); return { w, x, f }; };
  const usadas = new Set();
  const ronda = async () => {
    const h = await g.evaluate(() => ({ l: document.querySelector(".letra").getAttribute("aria-label").toLowerCase(), n: document.querySelectorAll(".fila").length, foco: document.activeElement?.id }));
    if (h.foco !== "f0") m.tapar.push("sin foco"); await teclado(1); await revisar("ronda");
    const vis = await g.evaluate(() => { const b = document.querySelector("[data-a=basta]").getBoundingClientRect(), f = [...document.querySelectorAll(".fila")].at(-1).getBoundingClientRect(), z = document.querySelector(".filas").getBoundingClientRect(); return b.bottom <= innerHeight + 1 && f.bottom <= z.bottom + 1; }); if (!vis) m.tapar.push("ronda tapada");
    const cs = await g.evaluate(async () => { const { TX } = await import("./textos.js"); const T = TX[document.documentElement.lang].cats; return [...document.querySelectorAll(".fila label")].map(x => Object.keys(T).find(k => T[k] === x.textContent)); }); m.cats.push(cs.join());
    const ideas = []; for (let i = 0; i < cs.length; i++) { const q = idea(cs[i], h.l, usadas); ideas.push(q); if (!(await g.locator("#f" + i).count())) break; await pasa(P.pensar * (.6 + r() * .8) * (q ? 1 : 1.6)); if (!(await g.locator("#f" + i).count())) { m.tarde++; break; } if (q) { if (!await pon("#f" + i, q.x)) { ideas[i] = null; m.tarde++; break; } await pasa(q.x.length / P.tec); } else if (r() < .08) { if (await pon("#f" + i, h.l + uno(P.lang === "ko" ? ["ㅁㄴㅇ", "ㅋㅋㅋ"] : ["asdf", "zzx", "qwrt", "jkl"]))) ideas[i] = { trampa: 1 }; } }
    const tens = await g.evaluate(() => { const s = document.querySelector(".seno"), q = document.querySelector(".reloj"); return s ? { q: q.textContent === "" ? null : +q.textContent, ya: s.classList.contains("ya"), n: s.querySelectorAll(".si").length } : null; });
    if (await hay("basta")) await toca("basta").catch(() => {}); await teclado(0); if (tens) m.dv.tens = tens; await leer(ideas, cs); };
  const leer = async (ideas, cs) => {
    const fs_ = await g.evaluate(() => [...document.querySelectorAll(".res")].map(x => ({ t: x.querySelector(".pal").textContent, p: x.querySelector(".pto").textContent, nota: x.querySelector(".nota")?.textContent || "", marca: !!x.querySelector(".marca"), sena: x.querySelector(".sena")?.textContent, ig: /misma|Same as|같은/.test(x.querySelector(".sena")?.textContent || ""), si: x.querySelector(".si")?.dataset.a, no: x.querySelector(".pal").classList.contains("no") })));
    let ah = null; const tot = await g.evaluate(() => [document.querySelector(".total .n"), document.querySelector(".total .tinta")].map(x => x && +x.textContent.match(/\d+/)?.[0])); if (tot[1] !== null) { const T = m.dv.tens || {}; m.dv.r.push({ yo: tot[0], ella: tot[1], ya: !!T.ya, q: T.q, n: T.n, ig: fs_.some(f => f.ig), lleno: fs_.filter(f => f.p.startsWith("+")).length, sorp: fs_.some(f => f.ig || f.marca) }); }
    await revisar("res"); await pasa(4 + fs_.reduce((a, f) => a + f.nota.split(" ").length / 3.3, 0));
    for (let i = 0; i < fs_.length; i++) { const f = fs_[i], q = ideas[i]; if (!f) continue;
      const ej = f.nota.match(/(?:Pudo ser|Could be|예를 들면): (.+)$/)?.[1]; if (!q && f.sena && f.sena !== "–") { ah ||= "aprende"; m.ahas.add("aprende"); } if (ej) { m.nEj++; if (m.ej.has(ej)) m.repEj++; m.ej.set(ej, 1); ah ||= "aprende"; m.ahas.add("aprende"); }
      if (!q) continue; if (q.trampa) { m.trampas++; if (f.p.startsWith("+")) m.regaladas++; continue; } m.escritas++;
      if (f.p === "?") { m.dudas++; m.motivos.push(`${cs[i]}: ${q.x}${q.f ? " (" + q.w + ")" : ""}`); await toca(f.si); await pasa(1.5); } else if (f.p.startsWith("+")) { m.buenas++; if (/Se escribe|Spelled|바른 철자/.test(f.nota)) { m.casi++; ah = "perdona"; m.ahas.add("perdona"); } if (f.marca) { ah = "local"; m.ahas.add("local"); } } else if (f.t !== "–") { m.malas++; m.motivos.push(`RECHAZADA ${cs[i]}: ${q.x} (${q.w})`); } }
    if (await g.locator(".suma .marca").count()) { m.ahas.add("llena"); ah ||= "llena"; } if (ah) m.nAha++; if (ah && !m.aha)  m.aha = { q: ah, s: seg }; m.llenas.push(fs_.filter(f => f.p !== "0").length); };
  const rel = async () => {
    await toca("rel"); await teclado(1); await revisar("rel"); const h = await g.evaluate(async () => { const { TX } = await import("./textos.js"); const T = TX[document.documentElement.lang].cats, n = document.querySelector(".q b").textContent; return { l: document.querySelector(".letra").getAttribute("aria-label").toLowerCase(), c: Object.keys(T).find(k => T[k] === n) }; });
    let n = 0; const ya = new Set(); while (await g.locator("#f0").count() && n < 40) { const q = idea(h.c, h.l, ya); await pasa(P.pensar * (.5 + r() * .5) * (1 + n * .12)); if (!(await g.locator("#f0").count())) break; if (q) { if (!await pon("#f0", q.x)) break; await pasa(q.x.length / P.tec); if (!(await g.locator("#f0").count())) break; await g.keyboard.press("Enter"); } n++; }
    await teclado(0); if (!(await g.locator(".fin").count())) await toca("salir"); else { await revisar("relfin"); await pasa(4); const nr = await g.locator(".suma .marca").count(); if (nr) { m.ahas.add("record"); m.nAha++; } const o = (await gancho()).otra || "", f = nr ? 0 : num(o), cerca = /Te falt|short|모자/.test(o); await toca("inicio"); return nr ? le("record", .12) : cerca && f <= 2 ? le("record", .2) : cerca && f <= 4 ? le("record", .1) : .03; } return 0; };
  // Decide como persona: sigue o vuelve según lo que vio en pantalla. Los pesos son supuestos (docs/criterios), iguales antes y después de cada cambio.
  const le = (q, x) => P.quiere.includes(q) ? x * 1.8 : x, num = x => +(x?.match(/\d+/)?.[0] ?? 99);
  const gancho = async () => g.evaluate(() => ({ faltan: document.querySelector('.lineas [data-a^="practica"] span')?.textContent, rec: !!document.querySelector('[data-a^="recuperar"]'), otra: document.querySelector(".suma .total")?.lastChild?.textContent, nuevo: !!document.querySelector(".suma .marca") }));
  let humor = 0, volver = 1, ultimo = .1; const sigue = async x => { const f = seg / 60 / P.min; return r() < .3 + x + humor * .1 - Math.max(0, f - .6) * .5; };
  for (let d = 0; d < DIAS; d++) {
    if (d && r() > volver) { m.vino.push(0); volver = Math.max(.15, volver * .85); await g.clock.fastForward(864e5); continue; }
    seg = 0; humor = 0; m.vino.push(1); m.sesiones++; if (d) { await g.clock.runFor(100); await g.reload(); await g.waitForSelector(".btn"); await ponCss(); }
    await pasa(d ? 2 : 6); await revisar("inicio"); if (!d && P.ritmo) { await toca("ajustes"); await revisar("ajustes"); await toca("pon:ritmo:" + P.ritmo); await toca("inicio"); }
    if (m.sesiones === 2) { await toca("cuaderno"); await revisar("cuaderno"); await g.locator('[data-a^="pag:"]').first().click(); await revisar("pagina"); await toca("cuaderno"); await toca("inicio"); }
    if (d === 0) m.listo = seg; const antes = { a: m.ahas.size, f: m.dudas + m.malas * 3, e: m.escritas, aha: m.nAha }; let completo = true;
    await toca("jugar"); for (let i = 0; i < 3; i++) { await ronda(); const ll = m.llenas.at(-1); if (ll <= 1) humor--; if (ll === 5) humor++; if (i < 2 && r() < .01 + (ll <= 1 ? .1 : 0)) { completo = false; m.dejo++; break; } await toca("sig"); }
    if (completo) { const dd = await g.evaluate(() => { const e = document.querySelector(".fallo .tinta"); return e && [+document.querySelector(".total .n").textContent, +e.textContent]; }); if (dd) { m.dv.dias.push(dd); if (dd[0] > dd[1]) { humor += .5; m.ahas.add("gana"); m.nAha++; } } await revisar("dia"); await pasa(5); if (m.sesiones === 1 && P.quiere.includes("amigos")) { await toca("retar"); await g.fill("#nom", P.n.split(",")[0]); await toca("retar"); m.enlace = await g.evaluate(() => globalThis.__reto); }
      let otra = 0; if (await g.locator('.btn[data-a="rel"]').count() && await sigue(.3)) { otra++; m.ganchos.delDia = (m.ganchos.delDia || 0) + 1; ultimo = await rel(); } while (otra < 12) { const n = num((await gancho()).faltan), rec = g.locator('[data-a^="recuperar"]'), pag = g.locator('.lineas [data-a^="practica"]');
        if (await rec.count() && await sigue(le("meta", .2))) { m.ganchos.recuperar++; otra++; await toca(await rec.first().getAttribute("data-a")); while (await g.locator(".fila").count()) { await ronda(); await toca("sig"); } continue; }
        if (P.quiere.includes("meta") && await pag.count() && await sigue(n <= 4 ? .4 : n <= 7 ? .18 : 0)) { m.ganchos.pagina++; otra++; await toca(await pag.first().getAttribute("data-a")); await ronda(); await toca("cuaderno"); await toca("inicio"); continue; }
        if (!await sigue(ultimo)) break; otra++; m.ganchos.relampago++; ultimo = await rel(); }
      m.otra += otra; }
    const est = await g.evaluate(() => { const S = JSON.parse(localStorage["letra.v1"]); return { r: S.racha?.n, cas: Object.values(S.l)[0].cua, sel: Object.values(S.l)[0].sellos?.length || 0 }; }); m.racha = est.r; m.cas = Object.keys(est.cas).length; m.sellos = est.sel; m.seg.push(seg);
    const mal = (m.dudas + m.malas * 3 - antes.f) / Math.max(1, m.escritas - antes.e);
    volver = Math.min(.97, .4 + (est.r >= 3 ? .18 : est.r ? .12 : 0) + (completo ? .05 : -.1) + (m.nAha > antes.aha ? .12 : 0) + (m.nEj && m.repEj / m.nEj > .25 ? -.05 : .05) + (humor > 0 ? .08 : humor < -1 ? -.08 : 0) + (est.sel ? .04 : 0) - Math.min(.3, mal * 1.5));
    ultimo = .1; await g.clock.fastForward(Math.max(1000, 864e5 - Math.round(seg * 1000) - 100));
  }
  await cx.close(); return m;
}
// Lo que cada quien valora, medido en lo que pasó en su pantalla
const med = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const VAL = {
  justo: (P, m) => (m.dudas + m.malas) / m.escritas <= .06 && !m.malas, simple: (P, m) => m.palPant.inicio <= 60 && m.palPant.ronda <= 22 && m.listo <= 16, leer: (P, m) => !m.tapar.length && ![...m.chicos].length,
  local: (P, m) => m.ahas.has("local"), calma: (P, m) => m.tarde === 0, rapido: (P, m) => m.listo <= 10, record: (P, m) => m.ahas.has("record"), meta: (P, m) => m.cas >= m.sesiones * 9, aprende: (P, m) => m.ahas.has("aprende") && m.repEj / (m.nEj || 1) < .1,
  variedad: (P, m) => new Set(m.cats).size / m.cats.length >= .75, amigos: (P, m) => !!m.enlace && m.enlace.length < 700,
};
const N = 6, out = []; const cola = personas.map((p, i) => [p, i]); await Promise.all(Array.from({ length: N }, async () => { while (cola.length) { const [p, i] = cola.shift(); try { out[i] = await vivir(p, i); } catch (e) { out[i] = { roto: e.message.split("\n").slice(0, 3).join(" ") }; } } }));
await b.close(); s.close();
const ok = out.map((m, i) => [personas[i], m]).filter(([, m]) => !m.roto), rot = out.map((m, i) => [personas[i], m]).filter(([, m]) => m.roto); const pc = x => Math.round(x * 1000) / 10;
const atr = ok.map(([P, m]) => med(P.quiere.map(q => VAL[q](P, m) ? 1 : 0))), porQ = {}; ok.forEach(([P, m]) => P.quiere.forEach(q => { (porQ[q] ||= []).push(VAL[q](P, m) ? 1 : 0); }));
const est = ok.map(([P, m]) => med(m.seg) / 60), sum = k => ok.reduce((a, [, m]) => a + m[k], 0);
const J = 1 - (sum("dudas") + sum("malas") * 3 + sum("regaladas") * 3) / sum("escritas"), aha = ok.filter(([, m]) => m.aha && m.aha.s <= 90).length / ok.length, var_ = med(ok.map(([, m]) => Math.min(1, m.nAha / m.sesiones / 2)));
const dw = med(ok.map(([P], i) => Math.min(1, est[i] / P.min))), ui = ok.filter(([, m]) => !m.chicos.size && !m.tapar.length && !m.err.length).length / personas.length, vino = d => pc(med(ok.map(([, m]) => m.vino[d] || 0))), reg = med(ok.map(([, m]) => med(m.vino.slice(1))));
const RR = ok.flatMap(([, m]) => m.dv.r), DD = ok.flatMap(([, m]) => m.dv.dias), por = (a, f) => a.filter(f).length / (a.length || 1), banda = (x, a, b) => x < a ? x / a : x > b ? Math.max(0, 1 - (x - b) / (1 - b)) : 1;
const DV = { apretada: por(RR, x => x.ya || Math.abs(x.yo - x.ella) <= 15), gana: por(DD, d => d[0] > d[1]), tension: por(RR, x => x.ya || (x.q !== null && x.q <= 25) || x.n >= 4), flujo: por(RR, x => x.lleno >= 2 && x.lleno <= 5) - por(RR, x => x.lleno === 5) * .3, sorpresa: por(RR, x => x.sorp), variedad: med(ok.map(([, m]) => { const t = m.cats.slice(0, 12).flatMap(c => c.split(",")); return Math.min(1, new Set(t).size / Math.min(16, t.length)); })) };
const div = RR.length ? med([banda(DV.apretada, .5, .9), banda(DV.gana, .45, .7), banda(DV.tension, .5, .85), Math.min(1, DV.flujo / .7), banda(DV.sorpresa, .3, .8), DV.variedad]) : med([0, 0, por(ok.flatMap(([, m]) => m.cats), () => 0), .8, .2, DV.variedad]); console.log("DIVERSIÓN", pc(div), JSON.stringify(Object.fromEntries(Object.entries(DV).map(([k, v]) => [k, pc(v)]))));
const nota = { diversion: pc(div), justicia: pc(J), aha: pc(aha * .6 + var_ * .4), atractivo: pc(med(atr)), estancia: pc(dw), regreso: pc(reg), pantalla: pc(ui) }; const total = nota.diversion * .25 + nota.justicia * .2 + nota.aha * .15 + nota.atractivo * .1 + nota.estancia * .1 + nota.regreso * .1 + nota.pantalla * .1;
console.log(`semilla ${SEM} · ${personas.length} personas · ${DIAS} días · ${((Date.now() - T0) / 1000).toFixed(0)} s reales · ${(ok.reduce((a, [, m]) => a + m.seg.reduce((x, y) => x + y, 0), 0) / 3600).toFixed(1)} h de juego simulado`);
console.log("NOTA", total.toFixed(1), JSON.stringify(nota)); console.log("estancia media (min/día):", med(est).toFixed(1), " deseada:", med(ok.map(([P]) => P.min)).toFixed(1), " primer aha (s):", med(ok.map(([, m]) => m.aha?.s ?? 300)).toFixed(0), " sin aha en 2 min:", ok.filter(([, m]) => !m.aha || m.aha.s > 120).map(([P, m]) => P.n.split(",")[0] + " " + Math.round(m.aha?.s || 0)).join(", "));
console.log("vuelven (supuesto): día 2", vino(1), "% · último día", vino(DIAS - 1), "% · dejó a medias", sum("dejo"), "· rondas extra por sesión", (sum("otra") / sum("sesiones")).toFixed(1), "·", JSON.stringify(ok.reduce((a, [, m]) => { for (const k in m.ganchos) a[k] = (a[k] || 0) + m.ganchos[k]; return a; }, {})), "· sellos", sum("sellos"), "· ejemplos repetidos", pc(sum("repEj") / sum("nEj")), "%");
console.log("palabras:", sum("escritas"), "aceptadas", sum("buenas"), "corregidas", sum("casi"), "dudas", sum("dudas"), "rechazadas", sum("malas"), "| teclazos", sum("trampas"), "regalados", sum("regaladas"), "| se acabó el tiempo", sum("tarde"));
console.log("por idioma:", ["es", "en", "ko"].map(l => { const o = ok.filter(([P]) => P.lang === l), e = o.reduce((a, [, m]) => a + m.escritas, 0); return `${l} dudas ${pc(o.reduce((a, [, m]) => a + m.dudas, 0) / e)}% rechazo ${pc(o.reduce((a, [, m]) => a + m.malas, 0) / e)}%`; }).join(" · "));
console.log("valoran:", Object.entries(porQ).map(([q, a]) => `${q} ${a.reduce((x, y) => x + y, 0)}/${a.length}`).join(" · ")); console.log("ahas:", ["perdona", "local", "aprende", "llena", "record"].map(a => `${a} ${ok.filter(([, m]) => m.ahas.has(a)).length}`).join(" · "));
const jun = f => { const c = {}; ok.forEach(([, m]) => f(m).forEach(x => c[x] = (c[x] || 0) + 1)); return Object.entries(c).sort((a, b) => b[1] - a[1]); };
console.log("pantalla:", jun(m => [...m.chicos]).slice(0, 25).map(x => x.join(" ×")).join(" | ") || "bien"); console.log("tapado:", jun(m => [...new Set(m.tapar)]).map(x => x.join(" ×")).join(" | ") || "nada"); console.log("errores:", jun(m => [...new Set(m.err)]).map(x => x.join(" ×")).join(" | ") || "ninguno"); if (rot.length) console.log("ROTAS:", rot.map(([P, m]) => P.n + " → " + m.roto).join("\n"));
console.log("palabras en pantalla:", JSON.stringify(ok[4]?.[1].palPant)); if (DET) console.log("dudas y rechazos:", jun(m => m.motivos).slice(0, 160).map(x => x[0]).join(" | "));
