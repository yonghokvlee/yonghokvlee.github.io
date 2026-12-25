// Familias al azar durante N minutos en la app real: node tests/azar.mjs [minutos] [semilla] [idioma]
// El resultado esperado sale de un juez aparte, escrito sin mirar core.js, que revisa la historia completa.
import { servir, navegador } from "./servidor.mjs";
const [min = 1, seed = 1, lang = "es"] = process.argv.slice(2), { s, url } = await servir(), b = await navegador().launch(), end = Date.now() + min * 6e4, H = 36e5;
let S = +seed * 7919; const R = () => { S = S + 0x6D2B79F5 | 0; let t = Math.imul(S ^ S >>> 15, 1 | S); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, I = n => Math.floor(R() * n), pick = a => a[I(a.length)];
const RED = ["conv", "dorm", "beber", "vomita", "resp", "cuello", "piel", "manchas", "seco", "sangre", "barriga", "irrit", "defensas"], AMB = ["orina", "ronchas", "dolor", "peor", "preocupa"], tally = {}, fails = new Map(); let fam = 0, steps = 0;
const fail = (k, d) => { if (!fails.has(k)) { fails.set(k, { n: 0, d }); console.log("FALLA", k, "|", JSON.stringify(d).slice(0, 900)); } fails.get(k).n++; };
// Historia: [{t,k,...}]. Devuelve el nivel mínimo aceptable.
function juez(h, now, meses) {
  const hot = e => e.k === "t" && (e.v === "hot" || e.v >= (e.w === "axila" ? 37.5 : e.w === "boca" ? 37.8 : 38)), doc = Math.max(-1, ...h.filter(e => e.k === "doc").map(e => e.t)), z = h.filter(e => e.t > doc), hoy = z.filter(e => e.k === "t" && now - e.t <= 24 * H);
  const ult = z.filter(e => e.k === "s").at(-1)?.s || [], sig = new Set([...ult, ...(z.some(e => e.k === "s" && e.s.includes("conv")) ? ["conv"] : [])]);
  const T = h.filter(e => e.k === "t"), fin = T.at(-1), f = h.filter(hot), zt = z.filter(e => e.k === "t").at(-1);
  if ([...sig].some(x => RED.includes(x)) || (meses < 3 && z.some(hot)) || (meses < 60 && zt && zt.v < 36 && now - zt.t <= 24 * H) || (meses >= 3 && meses < 6 && z.some(e => e.v >= 39)) || (meses < 3 && hoy.some(e => e.v < 36)) || (hoy.some(e => e.v >= 40) && h.filter(e => e.k === "t" && e.v >= 40 && now - e.t <= 24 * H).length >= 2)) return "rojo";
  const M = h.filter(e => e.k === "m"), mal = M.some((e, i) => e.t > doc && now - e.t < 72 * H && ((doc < 0 && (meses < 3 || e.m === "asp" || (e.m === "ibu" && meses < 6))) || (e.m !== "asp" && (M.slice(0, i).some(o => o.m === e.m && (e.t - o.t) / H < (e.m === "ace" ? 4 : 6) - 1 / 6) || M.slice(0, i).filter(o => o.m === e.m && e.t - o.t < 24 * H).length >= (e.m === "ace" ? 4 : 3))))); if (mal) return "ambar";
  if ([...sig].some(x => AMB.includes(x)) || hoy.some(e => e.v >= 40) || (meses >= 3 && meses < 6 && z.some(hot))) return "ambar";
  if (f.length) {
    let i = f.length - 1; while (i && (f[i].t - f[i - 1].t <= 24 * H || !T.some(e => !hot(e) && e.t > f[i - 1].t && e.t < f[i].t))) i--;
    const t0 = i ? f[i].t : Math.min(f[0].t, h.filter(e => e.k === "since").at(-1)?.from ?? Infinity), hasta = hot(fin) && now - fin.t <= 24 * H ? now : f.at(-1).t, horas = (hasta - t0) / H;
    if (doc < 0 ? (meses < 24 ? horas >= 24 : horas > 72) : f.at(-1).t > doc + 48 * H) return "ambar";
  }
  // Volvió: la última racha empezó más de un día después de otra calentura de la misma semana, con una medida normal en medio.
  if (hot(fin || {})) { let i = f.length - 1; while (i && (f[i].t - f[i - 1].t <= 24 * H || !T.some(e => !hot(e) && e.t > f[i - 1].t && e.t < f[i].t))) i--; const a = f[i - 1], c = f[i]; if (a && c.t - a.t <= 168 * H && T.some(e => e.t > a.t && e.t < c.t && !hot(e)) && !(doc >= c.t)) return "ambar"; }
  return !fin ? "nada" : hot(fin) ? "verde" : f.length && now - f.at(-1).t <= 72 * H ? "bajo" : "nada";
}
async function familia() {
  const cx = await b.newContext({ viewport: { width: pick([320, 360, 412]), height: pick([600, 740, 900]) }, locale: lang, timezoneId: "America/Guatemala", serviceWorkers: "block" }), g = await cx.newPage(); g.setDefaultTimeout(8000);
  let now = +new Date("2026-06-01T00:00:00-06:00") + I(300 * 24) * H + I(60) * 6e4; const h = [], last = {}, iv = {}, trace = []; let meses = pick([0, 1, 2, 3, 4, 5, 8, 14, 23, 30, 60, 120]);
  g.on("pageerror", e => fail("error de la página: " + e.message, trace));
  const tap = async a => { if (["med", "temp"].includes(a) && await g.$('[data-a="luego"],[data-a="qA"]')) { while (await g.$('[data-a="qA"]')) await g.click('[data-a="qA"]'); await g.click('[data-a="luego"]'); } trace.push(a); await g.click(`[data-a="${a}"]`); };
  try {
    await g.clock.install({ time: now }); await g.goto(url);
    // Día 1 de un mes conocido: la app cuenta los meses desde el último día posible, así que se suma uno.
    const [Y, M] = await g.evaluate(() => [new Date().getFullYear(), new Date().getMonth()]), fin = await g.evaluate(() => { const d = new Date(), n = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); return d.getDate() === n; });
    if (meses === 0 || fin) { /* la edad exacta es la del mes */ } let bm = M - meses - (fin || meses === 0 ? 0 : 1), by = Y; while (bm < 0) { bm += 12; by--; }
    await tap("temp"); await tap("med"); await tap("first"); await g.selectOption("#bm", String(bm + 1)); await g.selectOption("#by", String(by)); await tap("kid"); await tap("home");
    const nace = { by, bm }, edad = async () => g.evaluate(({ by, bm }) => { const d = new Date(), n = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); return Math.max(0, (d.getFullYear() - by) * 12 + d.getMonth() - bm - (d.getDate() < n ? 1 : 0)); }, nace);
    for (let i = 0, n = 6 + I(16); i < n; i++) {
      now += Math.round(pick([.1, .5, 1, 2, 4, 6, 9, 13, 20, 26, 40]) * H * (.6 + R() * .8)); if (h.length && now - h.at(-1).t > 70 * H) now = h.at(-1).t + 60 * H;
      await g.clock.setSystemTime(now); if (R() < .15) { await g.reload(); trace.push("recarga"); } else await g.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
      const w = R(); steps++;
      if (w < .55) {
        if (!await g.$(".pad")) await tap("temp"); const donde = pick(["axila", "axila", "frente", "oido", "boca", "recto"]); await g.selectOption("#wh0", donde); let v;
        if (R() < .08) { v = "hot"; await tap("hot"); } else { const c = 35.4 + R() * 5.2; if (R() < .2) { const f = Math.round((c * 1.8 + 32) * 10) / 10; v = Math.round((f - 32) / 1.8 * 10) / 10; for (const d of f.toFixed(1).replace(".", "")) await tap("k:" + d); } else { v = Math.round(c * 10) / 10; for (const d of v.toFixed(1).replace(".", "")) await tap("k:" + d); } if (await g.$('[data-a="saveT"]:enabled')) await tap("saveT"); }
        if (await g.$('[data-a="rS"]')) await tap("rS");
        h.push({ t: now, k: "t", v, w: donde }); trace.push(`[${v} ${donde}]`);
        if (await g.$('[data-a="since:0"]')) { const q = I(5); await tap("since:" + q); h.push({ t: now, k: "since", from: now - [0, 6, 24, 48, 73][q] * H }); }
        if (await g.$('[data-a="saveS"]')) await tap("home");
      } else if (w < .78) {
        await tap("med"); const [m, name] = pick([["ace"], ["ace"], ["ibu"], ["ace", "Tempra gotas"], ["ibu", "Advil infantil"], ["asp", "Aspirina"]]); await tap("m:" + (name ? "otra" : m)); const avisos = () => g.$$eval("[data-w]", l => l.map(e => e.dataset.w)); let W = await avisos(); const pronto = W.length > 0; if (!name && !pronto && await g.$('[data-a="saveM"]') === null) fail("no se puede anotar", trace); if (name) await g.fill("#mn", name); if (!pronto) { await tap("saveM"); W = await avisos(); }
        const pasó = last[m] ? (now - last[m]) / H : 99;
        if (pasó < (iv[m] || 24) - .02 && !W.includes("antes") && !W.includes("reciente")) fail("dosis repetida sin aviso", { pasó, m, iv, trace }); if (pasó > (iv[m] || 24) + .02 && W.some(x => x === "antes" || x === "reciente")) fail("aviso de repetición de más", { pasó, m, iv, trace });
        if (m === "ibu" && !W.includes("dengue")) fail("ibuprofeno sin aviso de dengue", trace); if (m === "asp" && !W.includes("aspirina")) fail("aspirina sin aviso", trace); if (await edad() < 3 && !W.includes("bebe")) fail("bebé sin aviso", trace);
        if (W.length && R() < .5) await tap("home"); else { if (W.length) await tap("saveM!"); if (pronto) await tap("saveM"); last[m] = now; h.push({ t: now, k: "m", m }); trace.push(`[${m} +${((now - h[0].t) / H).toFixed(1)}h]`); if (await g.$('[data-a="ivs:6"]')) { const x = pick(m === "ibu" ? [0, 6, 8] : [0, 4, 6, 8]); await tap("ivs:" + x); iv[m] = x; } }
      } else if (w < .86) { await tap("signs"); const l = [...new Set(Array.from({ length: I(3) }, () => pick(R() < .5 ? RED : AMB)))]; for (const x of RED.concat(AMB)) if ((await g.getAttribute(`[data-a="sg:${x}"]`, "aria-checked") === "true") !== l.includes(x)) await tap("sg:" + x); await tap("saveS"); h.push({ t: now, k: "s", s: l }); if (R() < .1 && await g.$('[data-a="undo"]')) { await tap("undo"); h.pop(); } }
      else if (await g.$('[data-a="doc"]')) { await tap("doc"); await tap("visto:0"); h.push({ t: now, k: "doc" }); }
      // Preguntas de la pantalla principal: "cuide en casa" no puede salir sin haber revisado las señales de esta medida.
      const T = h.filter(e => e.k === "t").at(-1), rev = h.filter(e => e.k === "s").at(-1), doc = h.filter(e => e.k === "doc").at(-1), calma = await g.$(".st.verde .on"); if (calma && T && now - T.t < 6 * H && !(rev && h.indexOf(rev) > h.indexOf(T)) && !(doc && h.indexOf(doc) > h.indexOf(T))) fail("tranquiliza sin revisar señales", { trace });
      if (R() < .5) { if (await g.$('[data-a="qB"]')) { if (R() < .5) { await tap("qB"); h.push({ t: now, k: "s", s: rev.s }); } else await tap("q0"); } else if (await g.$('[data-a="qS"]')) { await tap("qS"); h.push({ t: now, k: "s", s: [] }); } if (await g.$('[data-a="qN"]')) { while (await g.$('[data-a="qN"]')) await tap("qN"); h.push({ t: now, k: "s", s: [] }); } }
      const lv = await g.evaluate(() => document.querySelector(".st")?.dataset.lv || ""), q = juez(h, now, await edad()); tally[lv] = (tally[lv] || 0) + 1;
      if (h.length && lv !== q) fail(`dice ${lv} y debía decir ${q}`, { meses, trace });
      if (await g.evaluate(() => document.documentElement.scrollWidth > innerWidth)) fail("se sale de ancho", trace);
    }
    // El resumen y el paso a otro teléfono no pierden nada.
    if (h.length && await g.$('[data-a="report"]')) { await tap("report"); const rows = await g.$$eval("table tr", l => l.length), k = h.filter(e => e.k === "t" || e.k === "m").length; if (rows < k) fail("el resumen pierde anotaciones", { rows, k, trace }); await tap("pass"); const m = decodeURIComponent((await g.getAttribute('a[href*="wa.me"]', "href")).split("text=")[1]).split("\n").at(-1); const c2 = await b.newContext({ serviceWorkers: "block", locale: lang }), g2 = await c2.newPage(); g2.setDefaultTimeout(8000); await g2.clock.install({ time: now }); await g2.goto(m); await g2.click('[data-a="impY"]'); const n = await g2.evaluate(() => JSON.parse(localStorage.getItem("calenturita.v1")).kids[0].log.length); if (n !== h.length) fail("al pasar el registro faltan anotaciones", { n, h: h.length, trace }); await c2.close(); }
  } catch (e) { fail("se trabó: " + e.message.split("\n")[0], trace); }
  await cx.close(); fam++;
}
const rep = setInterval(() => console.log(`${((Date.now() - end) / 6e4 + +min).toFixed(0)} min: ${fam} familias, ${steps} pasos, ${fails.size} tipos de falla`), 6e5); rep.unref();
await Promise.all([1, 2, 3].map(async () => { while (Date.now() < end) await familia(); }));
console.log(`FIN ${lang}: ${min} min, ${fam} familias, ${steps} pasos, niveles ${JSON.stringify(tally)}, fallas ${JSON.stringify([...fails].map(([k, v]) => [k, v.n]))}`);
await b.close(); s.close(); process.exitCode = fails.size ? 1 : 0;
