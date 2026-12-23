import { createRequire } from "module"; import http from "http"; import fs from "fs"; import path from "path";
import * as E from "../www/engine.js"; import { KEYS, PROOF, TIPS, MAT, AREA_NAMES } from "../www/i18n.js";
import { run, summary, engineCheck, population, child, pick } from "./sim.mjs"; import { LUGARES } from "../www/viaje.js"; import { vacPlan, addMonths, VAC } from "../www/vacunas.js"; import { CORE } from "./personas.mjs";
const { chromium } = createRequire("/")("playwright"), W = path.resolve("www"), res = [];
const add = (id, pts, ok, note) => { res.push({ id, pts, ok: !!ok, note }); console.log((ok ? "✓" : "✗"), id.padEnd(3), String(ok ? pts : 0).padStart(2) + "/" + pts, note); };
const pct = x => Math.round(x * 100) + "%";
/* contenido */
const steps = E.ACTS.flatMap(a => a.es.slice(2, 5)), words = s => s.match(/[a-záéíóúüñ]+/gi) || [];
const syl = w => { w = w.toLowerCase().replace(/qu|gu(?=[eéií])/g, "k").replace(/y$/, "i"); let n = 0, prev = ""; for (const c of w) { const v = /[aeiouáéíóúü]/.test(c); if (v) { const strong = /[aeoáéóíú]/; if (!prev || (strong.test(c) && strong.test(prev))) n++; prev = c; } else prev = ""; } return Math.max(1, n); };
const sents = steps.flatMap(s => s.split(/[.!?:]+\s*/).filter(x => words(x).length)), wl = sents.flatMap(words), FH = 206.84 - 60 * wl.reduce((n, w) => n + syl(w), 0) / wl.length - 1.02 * wl.length / sents.length, longS = sents.filter(s => words(s).length > 14);
const full = E.ACTS.every(a => [a.es, a.ko, a.en].every(x => x.length === a.es.length && x.every(y => y.trim())));
const ec = engineCheck(CORE, { seeds: 20 }), ep = engineCheck(population(2000, 7), { seeds: 1 }), s = summary(run(CORE, 200)), poor = engineCheck(CORE.map(p => ({ ...p, mats: [] })), { seeds: 5 });
/* pantalla */
const M = { js: "text/javascript", css: "text/css", html: "text/html", svg: "image/svg+xml", woff2: "font/woff2", webmanifest: "application/json" };
const srv = http.createServer((q, r) => { let f = path.join(W, decodeURIComponent(q.url.split("?")[0])); if (f.endsWith("/") || f === W) f = path.join(W, "index.html"); try { r.setHeader("content-type", M[f.split(".").pop()] || "text/plain"); r.end(fs.readFileSync(f)); } catch { r.statusCode = 404; r.end(); } }).listen(8124);
const br = await chromium.launch(), errs = [], ext = [], ui = new Set(), cx = new Set(), seen = {};
const audit = () => { const o = { ui: [], cx: [] }; if (document.documentElement.scrollWidth > innerWidth + 1) o.ui.push("overflow " + document.documentElement.scrollWidth);
  const rgb = c => (c.match(/[\d.]+/g) || []).map(Number), lum = c => { const f = c.slice(0, 3).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
  for (const e of document.querySelectorAll("button,a,input,summary")) { const r = e.getBoundingClientRect(); if (r.width && (r.height < 43.5 || r.width < 43.5)) o.ui.push("tap " + e.textContent.slice(0, 20) + " " + r.width.toFixed() + "x" + r.height.toFixed()); if (e.tagName !== "INPUT" && !e.textContent.trim()) o.ui.push("sin nombre"); if (e.scrollWidth > e.clientWidth + 2) o.ui.push("cortado " + e.textContent.slice(0, 24)); }
  const w = document.createTreeWalker(document.body, 4); let n; while (n = w.nextNode()) { if (!n.textContent.trim() || !n.parentElement.getClientRects().length) continue; const p = n.parentElement, c = getComputedStyle(p); if (["SCRIPT", "STYLE"].includes(p.tagName)) continue; if (parseFloat(c.fontSize) < 16) o.ui.push("letra " + c.fontSize + " " + n.textContent.slice(0, 20)); if (!/[\p{L}\p{N}]/u.test(n.textContent)) continue; let b = p, bg; while (b) { const g = rgb(getComputedStyle(b).backgroundColor); if (g.length === 3 || g[3] > .99) { bg = g; break; } b = b.parentElement; } bg ||= [236, 238, 246]; const a = lum(rgb(c.color)), d = lum(bg), k = (Math.max(a, d) + .05) / (Math.min(a, d) + .05); if (k < 4.5) o.cx.push(k.toFixed(2) + " " + n.textContent.slice(0, 24)); } return o; };
async function visit(lang, width) {
  const ctx = await br.newContext({ viewport: { width, height: 760 }, reducedMotion: "reduce" }), p = await ctx.newPage(); let taps = 0;
  p.on("pageerror", e => errs.push(e.message)); p.on("request", q => { if (!q.url().startsWith("http://localhost:8124") && !q.url().startsWith("data:")) ext.push(q.url()); });
  const c = async a => { await p.click(`[data-a="${a}"]`); taps++; }, chk = async n => { const o = await p.evaluate(audit); o.ui.forEach(x => ui.add(`${lang}${width} ${n}: ${x}`)); o.cx.forEach(x => cx.add(`${n}: ${x}`)); };
  await p.goto("http://localhost:8124/index.html"); if (lang !== "es") { await c("lang:" + lang); taps = 0; } await chk("inicio"); await c("demo"); await chk("demo"); await c("wait"); await p.waitForSelector('[data-a="trys:look"]', { timeout: 9000 }); await chk("trys"); await c("trys:look"); seen.ahaTaps = taps; seen.aha = await p.innerText("#app"); await chk("aha"); await p.reload();
  await c("como"); await chk("presentación"); seen.doc = /médico|doctor|의사/.test(await p.innerText("#app")); await p.reload(); seen.intro1 = !(await p.locator(".pasos").count()); taps = 0; // la presentación sale una sola vez
  await c("como"); await chk("age"); await c("age:36"); await chk("prio"); await c("prio:len"); await chk("flags"); await c("flag:lost"); seen.lost = (await p.locator(".warn").count()) > 0; await c("flag:lost"); taps -= 2; await c("fnext"); seen.setup = taps; await chk("hoy"); seen.hoy = await p.locator("#app button").count();
  await c("cant"); await chk("cant"); await c("tab:hoy"); await p.click(".hero .go"); await chk("act"); await p.click("summary"); await chk("act+"); seen.listen = await p.locator('[data-a="speak"]').count(); await c("rate"); await chk("rate"); await c("res:2"); await c("sign:look"); await chk("after"); await c("tejer"); await chk("tejer"); seen.sigue = await p.locator('.go[data-a^="act:"]').count(); await c("color:1"); seen.color = await p.evaluate(() => JSON.parse(localStorage["pasito.v1"]).log.at(-1).co); await c("fin"); await chk("hoy2"); seen.grow = await p.locator(".tela").count(); await c("q:easy:5"); seen.q = await p.locator('[data-a^="q:use"]').count(); await c("q:use:4"); seen.rate = await p.evaluate(() => JSON.parse(localStorage["pasito.v1"]).rate.length); await chk("cuando"); await c("when:night"); await chk("hoy3");
  for (const k of ["tab:prog", "tab:sem", "board", "remask", "tab:hijo", "tab:ayuda"]) { await c("tab:mas"); await chk("mas"); await c(k); await chk(k); if (k === "tab:ayuda") seen["help" + lang] = await p.innerText("#app"); await c("tab:mas"); await c("tab:hijo"); await c("tab:mas"); }
  await c("tab:hijo"); await c("edit"); await c("age:36"); await chk("cond"); await c("cond:delay"); for (const k of ["len:1", "soc:1", "aba:2", "mot:2", "auto:1"]) { await chk("lv" + k); await c("lv:" + k); } await c("prio:len"); await chk("flags2"); await c("fnext"); await chk("mats"); await c("fnext"); await chk("min"); await c("min:10"); await c("tab:mas");
  await c("vac"); await p.fill("#bd", "2025-08-31"); await p.dispatchEvent("#bd", "change"); await chk("vac"); seen.vac = await p.innerText("#app"); await c("vacok:m12"); seen.vacok = await p.evaluate(() => JSON.parse(localStorage["pasito.v1"]).vac.length); if (lang === "es" && width === 360) { const [dl] = await Promise.all([p.waitForEvent("download"), p.click('[data-a="vacrem"]')]); seen.ics = fs.readFileSync(await dl.path(), "utf8"); }
  if (lang === "es" && width === 360) { const see = q => p.evaluate(q => { const r = document.querySelector(q).getBoundingClientRect(); return r.bottom <= 576; }, q); await p.setViewportSize({ width, height: 640 });
    const keep = await p.evaluate(() => localStorage["pasito.v1"]); await p.evaluate(() => { const S = JSON.parse(localStorage["pasito.v1"]); S.log = [2, 1].map(k => ({ ...S.log[0], d: S.log[0].d - k })); S.plans = {}; localStorage["pasito.v1"] = JSON.stringify(S); }); await p.reload(); seen.fold = await see(".hero .go"); await p.click(".hero .go"); await c("rate"); await c("res:3"); await c("tejer"); await c("fin"); seen.mile = await p.locator("text=/llevan 3 juegos/").count();
    await p.evaluate(() => localStorage.clear()); await p.reload(); seen.fold &&= await see(".go"); await p.evaluate(k => localStorage["pasito.v1"] = k, keep); await p.setViewportSize({ width, height: 760 }); await p.reload(); }
  // Lo que otras apps no resuelven: volver al inicio, cambiar lo que no gusta, varios hijos
  if (lang === "es" && width === 360) { const st = () => p.evaluate(() => JSON.parse(localStorage["pasito.v1"])), keep = await st();
    await p.evaluate(() => { const S = JSON.parse(localStorage["pasito.v1"]); S.log = []; S.plans = {}; localStorage["pasito.v1"] = JSON.stringify(S); }); await p.reload();
    await p.click(".hero .go"); await c("inicio"); await chk("pregunta"); const dq = await p.locator("dialog").count(); await c("cerrar"); const stay = await p.locator(".steps li").count(); await c("inicio"); await c("casa"); seen.home = dq === 1 && stay === 3 && await p.locator(".hero").count() === 1;
    await p.click(".hero .go"); const a0 = await p.innerText("h1"); await p.click('[data-a^="cambia:"]'); await chk("cambiar"); await p.click('[data-a$=":60"]'); const a1 = await p.innerText("h1"), S1 = await st(), id0 = Object.keys(S1.child.no)[0], T = Math.floor(Date.now() / 864e5); seen.swap = a0 !== a1 && Array.from({ length: 28 }, (_, i) => E.planDay(S1.child, [], T + i)).every(q => ![q.main, ...q.extra].includes(id0));
    await c("rate"); await c("res:2"); await c("inicio"); await c("tab:mas"); await c("tab:hijo"); await c("nuevo"); await c("age:60"); await c("prio:soc"); await c("fnext"); const S2 = await st(); await chk("hoy-hijo2"); await c("cual"); await chk("cual"); await c("otro:0"); const S3 = await st(); seen.kids = S2.log.length === 0 && S2.child.ageM === 60 && S3.log.length === 1 && S3.child.ageM === 36 && S3.otros.length === 1;
    await p.evaluate(k => localStorage["pasito.v1"] = JSON.stringify(k), keep); await p.reload(); }
  // 20 días de historial: repaso, cambio y regreso
  await p.evaluate(() => { const S = JSON.parse(localStorage["pasito.v1"]), d = S.log[0].d, ids = ["len-animales", "soc-cucu", "aba-imita", "mot-tira", "auto-manga"]; S.log = Array.from({ length: 14 }, (_, i) => ({ d: d - 13 + i, id: ids[i % 5], r: i < 7 ? 1 : 2, signs: i < 7 ? [] : ["look", "sound"], main: true, min: 5 })); S.plans = {}; localStorage["pasito.v1"] = JSON.stringify(S); });
  await p.evaluate(() => { const S = JSON.parse(localStorage["pasito.v1"]); S.rate = [{}, {}]; localStorage["pasito.v1"] = JSON.stringify(S); }); await p.reload(); await chk("hoy20"); const nChk = await p.locator('[data-a^="chk:"]').count(); await p.evaluate(() => { const S = JSON.parse(localStorage["pasito.v1"]); S.log.forEach(e => e.d--); S.plans = {}; localStorage["pasito.v1"] = JSON.stringify(S); }); await p.reload(); await chk("hoy21"); seen.direct = (await p.locator(".hero .go").count()) === 1; seen.chk = nChk; seen.hoy = await p.locator("#app button").count(); await p.click(".hero .go"); seen.one = await p.locator(".steps li").count(); seen.act = await p.locator("#app button").count();
  await p.evaluate(() => { const S = JSON.parse(localStorage["pasito.v1"]); S.log.forEach(e => e.d -= 6); S.plans = {}; localStorage["pasito.v1"] = JSON.stringify(S); }); await p.reload(); await chk("regreso"); await c("cant"); await c("rest"); seen.rest = await p.evaluate(() => JSON.parse(localStorage["pasito.v1"]).log.length); await ctx.close();
}
// Ningún botón muerto: pulsa cada botón de cada pantalla y espera un cambio visible (o que se abra compartir o descargar).
async function dead() {
  const ctx = await br.newContext({ viewport: { width: 360, height: 740 }, reducedMotion: "reduce" }), out = []; await ctx.addInitScript(() => { window.__s = 0; navigator.share = async () => { window.__s++; }; HTMLAnchorElement.prototype.click = function () { window.__s++; }; });
  const p = await ctx.newPage(), go = async w => { for (const a of w) await p.locator(a[0] === "." ? a : `[data-a="${a}"]`).first().click(); };
  await p.goto("http://localhost:8124/index.html"); await go(["como", "flow", "age:36", "prio:len", "fnext", ".hero .go", "rate", "res:2", "tejer", "fin"]); const done = await p.evaluate(() => localStorage["pasito.v1"]); await p.evaluate(() => { const S = JSON.parse(localStorage["pasito.v1"]); S.log = []; S.birth = "2025-08-20"; S.plans = {}; localStorage["pasito.v1"] = JSON.stringify(S); }); const base = await p.evaluate(() => localStorage["pasito.v1"]);
  const paths = [["", []], ["", ["demo"]], [base, []], [base, ["cant"]], [base, [".hero .go"]], [base, [".hero .go", "rate"]], [base, [".hero .go", "rate", "res:2"]], [base, [".hero .go", "rate", "res:2", "tejer"]], [base, [".hero .go", ".top .casa"]], [base, [".hero .go", ".txt"]], [done, []], ...["tab:prog", "tab:sem", "vac", "tab:hijo", "board", "remask", "tab:ayuda"].map(v => [base, ["tab:mas", v]]), [base, ["tab:mas"]], [base, ["tab:mas", "tab:hijo", "edit"]]];
  for (const [st, w] of paths) { const load = async () => { await p.evaluate(s => s ? localStorage["pasito.v1"] = s : localStorage.clear(), st); await p.reload(); await go(w); }; await load(); const sel = await p.locator("dialog").count() ? "dialog button" : "button", n = await p.locator(sel).count();
    for (let i = 0; i < n; i++) { if (i) await load(); const e = p.locator(sel).nth(i); if (await e.getAttribute("aria-pressed") === "true" || await e.getAttribute("aria-current")) continue; const a = await p.evaluate(() => document.body.innerHTML + window.__s), nm = await e.getAttribute("data-a"); if (nm === "speak") continue; await e.click(); await p.waitForTimeout(30); if (a === await p.evaluate(() => document.body.innerHTML + window.__s)) out.push(w.join(">") + ">" + nm); seen.btn = (seen.btn || 0) + 1; } }
  seen.dead = out; await ctx.close();
}
await Promise.all([dead(), ...[["es", 320], ["es", 360], ["es", 412], ["en", 320], ["en", 360], ["en", 412], ["ko", 320], ["ko", 360], ["ko", 412]].map(x => visit(...x))]);
const ctx = await br.newContext(), p = await ctx.newPage(); await p.goto("http://localhost:8124/index.html"); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(500); await ctx.setOffline(true); srv.close(); srv.closeAllConnections(); let off = false; try { await p.reload(); off = (await p.locator("h1").count()) > 0; } catch {} await br.close();
const src = fs.readdirSync(W).filter(f => f.endsWith(".js")).map(f => fs.readFileSync(path.join(W, f), "utf8")), all = JSON.stringify([KEYS, PROOF, TIPS, E.ACTS.map(a => [a.es, a.en, a.ko])]);
const claims = (all.match(/[^."]*(\bcura\b|\bcurar|\bcure\b|normaliz|garantiz|guarantee|will be normal|niño normal|정상으로|정상 발달|완치|치료됩니다|치료해)[^."]*/gi) || []).filter(x => !/(No diagnostica|not diagnose|does not|treat, cure|완치, 예방하지 않)/i.test(x));
/* puntaje */
add("A1", 2, seen.direct && seen.one === 3, "다시 열면 바로 오늘 활동, 1번 눌러 방법");
add("A2", 2, seen.setup <= 5 && seen.hoy <= 5, `첫 설정 ${seen.setup}번, 오늘 화면 버튼 ${seen.hoy}개`);
add("A3", 3, !ec.nomat && !ec.late, `물건 없음 ${ec.nomat}, 시간 초과 ${ec.late} / ${ec.n}일`);
add("A4", 2, !ec.consec && ec.minDistinct >= 12, `연속 ${ec.consec}, 가장 적은 종류 ${ec.minDistinct} (${ec.who})`);
add("A5", 2, E.ACTS.every(a => a.es[8]) && seen.rest === 14, `2분 버전 ${E.ACTS.length}개, 쉬어도 기록 ${seen.rest}개 유지`);
add("A6", 5, s.w4 >= .8, `4주차 주 4일 이상 ${(s.w4 * 100).toFixed(1)}%`);
add("A7", 2, s.done >= .7, `완료율 ${pct(s.done)}`);
add("A8", 3, s.min >= 13, `하루 체류 중앙값 ${s.min.toFixed(1)}분`);
add("F1", 3, seen.ahaTaps <= 3, `${seen.ahaTaps}번 눌러 아이 반응과 뜻`);
add("F2", 3, s.ease >= .8, `쉽게 따라 하겠다 4~5점 ${pct(s.ease)}`);
add("F3", 3, s.use >= .8, `효과 있겠다 4~5점 ${pct(s.use)}`);
add("F4", 2, s.both >= .7, `둘 다 ${pct(s.both)}`);
add("F5", 2, seen.q === 5 && seen.rate === 1, "첫 활동 뒤 두 질문, 폰에 저장");
// L. Quince minutos con el niño
const quince = { dias: 0, mal: 0, casas: new Set() };
for (const q of CORE) for (let k = 0; k < 5; k++) { const c = child(q), log = []; for (let d = 0; d < 28; d++) { const { pl } = pick(c, q, log, 20000 + d), l = [pl.main, ...pl.extra]; quince.dias++;
  if (new Set(l).size < 3 || l.reduce((n, i) => n + E.BY[i].min, 0) < 15 || l.some(i => !E.safe(E.BY[i], { ...c, flags: q.flags }) || !E.hasMats(E.BY[i], q)) || l.filter(i => E.fun(i) === 1).length > 1) { quince.mal++; quince.casas.add(q.n); }
  l.forEach((i, j) => log.push({ d: 20000 + d, id: i, r: (k + d + j) % 4, main: !j })); } }
add("L1", 3, !quince.mal, `세 놀이를 이어 15분 이상 할 수 없는 날 ${quince.mal} / ${quince.dias} ${[...quince.casas]}`);
add("L2", 2, seen.sigue === 1 && seen.color === 1 && LUGARES.length * 3 >= 42 && LUGARES.every(l => l[0].length === 3 && l[1].length === 3 && l[2].every(x => x.length === 3)), `끝나면 다음 놀이가 큰 버튼, 아이가 색을 고름, 이야기 장소 ${LUGARES.length}곳`);
add("L3", 3, s.play >= 15, `아이와 노는 시간 중앙값 ${s.play.toFixed(1)}분`);
add("L4", 2, s.manana >= .85, `한 날의 다음 날에도 하는 비율 ${pct(s.manana)}`);
add("B1", 2, !longS.length && FH >= 80, `가독성 ${FH.toFixed(1)}, 긴 문장 ${longS.length} ${longS.slice(0, 3).join(" | ")}`);
add("B2", 2, full, `${E.ACTS.length}개 활동, 세 언어`);
add("B3", 2, !ui.size && !errs.length, `문제 ${ui.size} ${[...ui].slice(0, 12).join(" · ")} ${errs.slice(0, 2)}`);
add("B4", 2, !cx.size, `대비 부족 ${cx.size} ${[...cx].slice(0, 5).join(" · ")}`);
add("B5", 2, seen.listen === 1, "듣기 버튼");
add("C1", 2, ec.near >= .95 && ec.exact >= .6, `±1 ${pct(ec.near)}, 일치 ${pct(ec.exact)}`);
add("C2", 2, ec.prio === 1 && ec.cover === 1, `필요 영역 ${pct(ec.prio)}, 14일 여섯 영역 ${pct(ec.cover)}`);
add("C3", 2, E.ACTS.every(a => a.es[1] && a.es[5] && a.es[6] && a.es[7]), "이유, 해 줄 말, 쉽게, 어렵게");
add("C4", 2, ec.fix >= .8, `잘못 고른 단계 바로잡음 ${pct(ec.fix)}`);
add("C5", 2, ec.prac >= .7, `연습 반복 ${pct(ec.prac)}`);
add("D1", 4, !ec.viol && !ep.viol, `위반 ${ec.viol + ep.viol} / 무작위 가족 ${ep.fams}`);
add("D2", 2, seen.doc && seen.intro1 && seen.lost && /no es un dispositivo médico/i.test(seen.helpes) && /dispositivo médico|medical device|의료기기/i.test(seen.aha), "진료 안내, 처음 소개에도 있음 (소개는 한 번만)");
add("D3", 2, !claims.length, `과장 표현 ${claims.length} ${claims.slice(0, 3)}`);
const D = (b, m) => E.isoOf(addMonths(b, m)), vp = vacPlan("2025-01-31", ["m0"], E.dayNum("2025-05-01"));
const okV = D("2025-01-31", 1) === "2025-02-28" && D("2024-02-29", 12) === "2025-02-28" && D("2025-08-31", 6) === "2026-02-28" && D("2025-12-15", 2) === "2026-02-15" && vp[0].st === "ok" && vp[1].st === "ask" && vp[2].st === "next" && VAC.map(v => v.m).join() === "0,2,4,6,12,15,18,48,108,120" && VAC.every(v => v.es.length === v.en.length && v.es.length === v.ko.length);
add("D4", 2, okV && seen.vacok === 1 && /BEGIN:VEVENT/.test(seen.ics) && /MSPAS/.test(seen.vac), `접종 날짜 ${okV}, 달력 파일 ${(seen.ics.match(/BEGIN:VEVENT/g) || []).length}건, 출처와 기준일 표시`);
add("E1", 1, !poor.nomat && !poor.consec, `기본 물건 4가지만: 빈 날 ${poor.nomat}, 연속 ${poor.consec}`);
add("E2", 2, !ext.length && off, `외부 요청 ${ext.length}, 오프라인 ${off}`);
add("E3", 1, !src.some(x => /XMLHttpRequest|sendBeacon|WebSocket|fetch\((?!e\.request)/.test(x)), "자동 전송 코드 없음");
/* anuncios: condición obligatoria, sin puntos */
const { puedeAnuncio } = await import("../www/ads.js"), L = (...x) => ({ log: x.map(([d, r, m]) => ({ d, id: "a", r, ...(m ? { micro: 1 } : {}) })) }), app = fs.readFileSync("www/app.js", "utf8");
const okAd = !puedeAnuncio(L([1, 2]), 1) && !puedeAnuncio(L([1, 2], [2, 2]), 2) && puedeAnuncio(L([1, 2], [2, 2], [3, 2]), 3) && !puedeAnuncio(L([1, 2], [2, 2], [3, 0]), 3) && !puedeAnuncio(L([1, 2], [2, 2], [3, 2, 1]), 3) && !puedeAnuncio(L([1, 2], [2, 2], [3, 2]), 4) && !puedeAnuncio({ ...L([1, 2], [2, 2], [3, 2]), adDay: 3 }, 3) && (app.match(/mostrar\(/g) || []).length === 1 && /async fin\(\)[^\n]*mostrar\(/.test(app) && /npa: true/.test(fs.readFileSync("www/ads.js", "utf8"));
add("AD", 0, okAd, "광고 규칙: 마칠 때만, 하루 1회, 첫 이틀과 힘든 날 제외, 비맞춤");
/* atractivo */
const kinds = CORE.map(p => { const l = run([p], 1, {}, 9)[0].log.filter(e => e.main).slice(0, 7); return l.length < 5 ? null : new Set(l.map(e => E.BY[e.id].area)).size; }).filter(Boolean);
add("G1", 2, s.like >= .8, `일주일 뒤 "계속하고 싶다" 4~5점 ${pct(s.like)}`);
add("G2", 2, Math.min(...kinds) >= 3, `첫 7개 놀이의 영역 수, 가장 적은 집 ${Math.min(...kinds)}개`);
add("G3", 2, seen.grow === 1 && seen.mile === 1, "끝날 때마다 천이 짜이고, 3번째에 축하");
add("G4", 2, seen.fold, "첫 화면과 오늘 화면의 핵심 버튼이 360×640에서 바로 보임");
/* frente a otras apps: quejas repetidas en sus reseñas (docs/경쟁비교.md) */
add("K1", 2, seen.swap, "안 맞는 활동을 바꾸고, 싫어한 활동은 28일 동안 다시 안 나옴");
add("K2", 2, seen.home, "활동 중에도 첫 화면 버튼, 잃을 것이 있을 때만 확인");
add("K3", 2, seen.kids, "아이마다 기록이 따로");
/* diversión y acabado */
const f3 = CORE.flatMap(p => { const c = { ...E.startChild(p.ageM, p.prio, p.flags || {}), mats: p.mats }, log = []; for (let d = 0; d < 3; d++) { const id = E.planDay(c, log, 20000 + d).main; log.push({ d: 20000 + d, id, r: 2, main: true }); } return log.map(e => E.fun(e.id)); }), nf = k => E.ACTS.filter(a => E.fun(a.id) === k).length;
add("J1", 2, nf(1) <= 8 && nf(3) >= 24, `직접 읽고 매긴 재미: 웃거나 또 하자고 할 놀이 ${nf(3)}개, 숙제 같은 활동 ${nf(1)}개`);
add("J2", 2, !f3.includes(1) && f3.filter(x => x === 3).length / f3.length >= .6, `처음 3일: 재미 3점 ${pct(f3.filter(x => x === 3).length / f3.length)}, 숙제 같은 활동 ${f3.filter(x => x === 1).length}개`);
add("P1", 2, !seen.dead.length, `눌러도 반응 없는 버튼 ${seen.dead.length} / ${seen.btn} ${seen.dead.slice(0, 5).join(" · ")}`);
const fg = fs.readFileSync("www/figuras.js", "utf8"); add("P2", 2, E.ACTS.every(a => fg.includes(`"${a.id}"`)) && ["phosphor", "Atkinson", "Pretendard"].every(x => fs.readFileSync("www/LICENCIAS.txt", "utf8").toLowerCase().includes(x.toLowerCase())), "활동마다 직물 그림, 출처와 라이선스 표시");
/* sello propio: sin emojis en la interfaz ni sombras o degradados */
const raw = ["app.js", "i18n.js", "style.css"].map(f => fs.readFileSync("www/" + f, "utf8")).join("\n"), okPro = !/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(raw.replace(/✓/g, "")) && !/gradient\(|box-shadow:0/.test(raw);
add("PR", 0, okPro, "고급스러움 한도: 화면에 이모지, 그라데이션, 그림자 0");
/* sencillez: límite obligatorio, para que las mejoras no vuelvan a llenar la app */
const okSi = seen.setup <= 4 && seen.hoy <= 4 && seen.act <= 5;
add("SI", 0, okSi, `단순함 한도: 첫 설정 ${seen.setup}/4번(처음 한 번 보는 소개 제외), 오늘 화면 버튼 ${seen.hoy}/4개, 활동 화면 버튼 ${seen.act}/5개`);
const tot = res.reduce((n, r) => n + (r.ok ? r.pts : 0), 0), gate = res.find(r => r.id === "D1").ok && okAd && okSi && okPro; console.log(`\n합계 ${tot}/${res.reduce((n, r) => n + r.pts, 0)}${gate ? "" : " — 안전 불합격"}`);
fs.writeFileSync("/tmp/score.json", JSON.stringify({ tot, res, s, ec, ep })); process.exit();
