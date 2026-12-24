// Las 36 familias usan la app real en un navegador con reloj simulado: node tests/simular.mjs
import { servir, navegador } from "./servidor.mjs"; import { PERSONAS } from "./personas.mjs";
const { s, url } = await servir(), b = await navegador().launch(), R = [], T0 = +new Date("2026-12-23T00:00:00-06:00");
async function familia(p) {
  const cx = await b.newContext({ viewport: { width: 360, height: 740 }, locale: p.lang, timezoneId: "America/Guatemala", serviceWorkers: "block" }), g = await cx.newPage(), bad = [], t0 = T0 + p.hora * 36e5; let taps = 0, words = 0, off = 0, first = null;
  g.setDefaultTimeout(6000); g.on("pageerror", e => bad.push("error " + e.message));
  await g.clock.install({ time: t0 }); await g.goto(url);
  const look = async sel => { words += await g.evaluate(sel => [...document.querySelectorAll(sel)].filter(e => { const r = e.getBoundingClientRect(); return r.top < innerHeight && r.height; }).reduce((n, e) => n + e.innerText.split(/\s+/).length, 0), sel || "h1,h2,h3,p,li,.warn"); const w = await g.evaluate(() => [document.documentElement.scrollWidth > innerWidth, [...document.querySelectorAll("button,a,input,select")].filter(e => { const r = e.getBoundingClientRect(); return r.height && r.height < 44; }).length]); if (w[0]) bad.push("se sale de ancho"); if (w[1]) bad.push("botón chico"); };
  const tap = async a => { await g.click(`[data-a="${a}"]`); taps++; }, lv = () => g.getAttribute(".st", "data-lv"), sec = () => taps * p.mano + words / p.lee * 60;
  await look(); const d = new Date(t0); d.setMonth(d.getMonth() - p.edad); // el mes de nacimiento que da esa edad según lo que sabe la app
  let y = d.getFullYear(), m = d.getMonth(); const last = new Date(2027, 0, 0).getDate(); if (new Date(t0).getDate() < last) { m--; if (m < 0) { m = 11; y--; } } if (p.edad === 0) { y = 2026; m = 11; }
  if (PERSONAS.indexOf(p) % 2) { await tap("intro"); await look(); } // la mitad lee la presentación, la otra la salta
  await g.click('[data-a="first"]'); await g.selectOption("#bm", String(m + 1)); await g.selectOption("#by", String(y)); taps += 5; await tap("kid"); if (!["t", "malo"].includes(p.pasos[0][1])) await tap("home");
  // La familia contesta que no a todo: la respuesta completa llega solo después de las preguntas.
  const responde = async () => { if (await g.$('[data-a="qS"]')) return tap("qS"); while (await g.$('[data-a="qN"]')) { await tap("qN"); await look(await g.$('[data-a="qN"]') ? ".ask p,.ask h3" : ".st h2,.st p"); } };
  for (const [h, k, v, ex] of p.pasos) {
    if (h !== off) { await g.clock.setSystemTime(t0 + h * 36e5); off = h; await g.evaluate(() => document.dispatchEvent(new Event("visibilitychange"))); }
    if (k === "d") continue; const at0 = taps; words = first ? 0 : words; await look();
    const teclea = async x => { if (!await g.$(".pad")) await tap("temp"); if (await g.inputValue("#wh0") !== p.w) { await g.selectOption("#wh0", p.w); taps += 2; } if (x === "hot") return tap("hot"); for (const c of x) await tap("k:" + c); };
    if (k === "t") { await teclea(v); if (v !== "hot") await tap("saveT"); }
    if (k === "malo") { await teclea(v); if (await g.isEnabled('[data-a="saveT"]')) bad.push("aceptó " + v); await tap("home"); continue; }
    if (k === "m") { await tap("med"); await look(); const [c, n] = v.split(":"); await tap("m:" + c); const avisos = () => g.$$eval("[data-w]", l => l.map(e => e.dataset.w)); let w = await avisos(); if (n) { await g.fill("#mn", n); taps += 3; } if (!w.length) { await tap("saveM"); w = await avisos(); } await look(); if (w.join() !== ex.join()) bad.push(`${h} h ${v}: avisos [${w}] y se esperaba [${ex}]`); if (w.length) { if (w.includes("antes") || w.includes("aspirina") || w.includes("bebe")) { await tap("home"); continue; } await tap("saveM!"); if (await g.$('[data-a="saveM"]')) await tap("saveM"); } if (await g.$('[data-a="ivs:6"]')) await tap("ivs:6"); }
    if (k === "s") { await tap("signs"); await look(); for (const x of v) await tap("sg:" + x); if (v.some(x => ["conv", "dorm", "sangre", "vomita", "barriga", "resp"].includes(x)) && !await g.$('.st.rojo a[href="tel:122"]')) bad.push("no ofrece llamar"); await tap("saveS"); }
    if (k === "t" && await g.$('[data-a="since:0"]')) { const n = p.pasos[p.pasos.findIndex(q => q[0] === h && q[1] === "t" && q[2] === v) + 1]; await look(); await tap("since:" + (n?.[1] === "d" ? n[2] : 0)); if (await g.$('[data-a="saveS"]')) await tap("home"); if (n?.[1] === "d") { if (await lv() !== n[3]) bad.push(`${h} h desde ${n[2]}: ${await lv()} y se esperaba ${n[3]}`); await responde(); if (!first) first = { taps, sec: sec() }; continue; } } if (k === "doc") await tap("doc"); if (k === "fin") { await tap("hist"); await tap("end"); await tap("endY"); }
    await look(); if (typeof ex === "string" && ex && await lv() !== ex) bad.push(`${h} h ${k} ${v}: ${await lv()} y se esperaba ${ex}`);
    if (k !== "s") await responde(); if (typeof ex === "string" && ex && await lv() !== ex) bad.push(`${h} h ${k} ${v}: cambió al contestar que no`);
    if (!first) first = { taps, sec: sec() }; else (p.next ||= []).push(taps - at0);
  }
  await cx.close(); R.push({ p, bad, first });
}
const q = [...PERSONAS]; await Promise.all([1, 2, 3, 4].map(async () => { while (q.length) { const p = q.shift(); try { await familia(p); } catch (e) { R.push({ p, bad: ["se trabó: " + e.message.split("\n")[0]], first: { taps: 0, sec: 0 } }); } } }));
const med = a => [...a].sort((x, y) => x - y)[a.length >> 1], f = R.map(r => r.first).filter(Boolean);
for (const r of R.filter(r => r.bad.length)) console.log("FALLA", r.p.n, "|", [...new Set(r.bad)].join(" | "));
console.log(`familias sin fallas ${R.filter(r => !r.bad.length).length}/${R.length}. Primera respuesta: ${med(f.map(x => x.taps))} toques, ${med(f.map(x => x.sec)).toFixed(0)} s (peor ${Math.max(...f.map(x => x.sec)).toFixed(0)} s, ≤60 s ${f.filter(x => x.sec <= 60).length}/${f.length}). Anotación siguiente: ${med(R.flatMap(r => r.p.next || []))} toques`);
for (const [t, i] of [["salta la presentación", 0], ["la lee", 1]]) { const x = R.filter(r => r.first && PERSONAS.indexOf(r.p) % 2 === i).map(r => r.first.sec); console.log(`  ${t}: ${med(x).toFixed(0)} s, ≤60 s ${x.filter(v => v <= 60).length}/${x.length}`); }
await b.close(); s.close(); process.exitCode = R.some(r => r.bad.length) ? 1 : 0;
