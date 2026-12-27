// "¿Dan ganas de quedarse 15 minutos?" 36 personas inventadas usan la app real hasta que se cansan y dicen por qué.
// El tiempo es una ESTIMACIÓN: 3.3 palabras por segundo, 2.5 s por decisión y una partida de yut a la velocidad de la app.
// Uso: PARTE=1/4 node tests/quince.mjs [v]. WWW=<carpeta> prueba otra versión.
import { chromium, servir } from "./util.mjs"; import todos from "./personas.mjs";
const [PA, DE] = (process.env.PARTE || "1/1").split("/").map(Number), gente = todos.filter((_, i) => i % DE === PA - 1), s = await servir(), B = await chromium.launch(), out = [];
const num = (q, k) => { let x = 7; for (const c of q.n + k) x = (x * 31 + c.charCodeAt(0)) % 9973; return x / 9973; };
// Gusto de 0 a 1 por cada cosa, según lo que la persona busca. Lo que no se sabe de ella varía entre .3 y .75.
const SI = { yut: ["jugar", "coleccion", "racha"], comp: ["whatsapp", "gente", "receptor"], nuevo: ["whatsapp", "gente"], sueno: ["sueno"], bicho: ["porque", "nawal", "coleccion"], carta: ["soltera"], mes: ["manana"], dias: ["soltera"], paso: ["racha", "coleccion", "coreano", "jugar"] }, NO = { carta: ["fe"], mano: ["fe"], cara: ["fe"], yut: [] };
const gusto = (q, k) => { let g = .3 + num(q, k) * .45; for (const x of SI[k] || []) if (q.quiere.includes(x) && x !== "sueno") g += .2; for (const x of NO[k] || []) if (q.quiere.includes(x)) g -= .35; return Math.max(0, Math.min(1, g)); };
async function persona(q) {
  const c = await B.newContext({ viewport: { width: q.w, height: q.h }, locale: { es: "es-GT", en: "en-US", ko: "ko-KR" }[q.lang], timezoneId: "America/Guatemala", reducedMotion: "reduce" }), p = await c.newPage(); p.setDefaultTimeout(5000); const err = []; p.on("pageerror", e => err.push(e.message));
  await p.addInitScript(() => { globalThis.ONDA_RAPIDO = 1; });
  // "gana" empieza en 100, baja con el tiempo y sube con lo nuevo, lo que se decide y lo que se logra. En 0 cierra la app.
  let gana = 100, seg = 0, nuevas = 0, rep = 0, ult = {}, por = ""; const visto = new Set(), hechas = {}, tope = q.quiere.includes("corto") ? 420 : 1800;
  const mueve = (d, k) => { gana = Math.min(100, gana + d); if (d < 0) ult[k] = (ult[k] || 0) * .8 - d; }, pasa = t => { seg += t; mueve(-.22 * t, "ya llevaba rato"); };
  const lee = async g => { const fr = (await p.$$eval("main h1,main p,main b,main li", l => l.filter(e => e.offsetParent && !e.closest("nav")).map(e => e.innerText.trim()))).filter(x => x.split(/\s+/).length > 3); let n = 0; for (const f of fr) { const k = f.replace(/\d+/g, "#"); if (visto.has(k)) { rep++; mueve(-1.5, "leyó lo mismo otra vez"); } else { visto.add(k); nuevas++; const w = f.split(/\s+/).length; n += w; } } pasa(n / 3.3 + 1); if (n > 5) mueve(Math.min(16, 5 + n * .3) * g * 1.4, ""); };
  const toca = async (sel, g = .5) => { const e = p.locator(sel).locator("visible=true").first(); if (!await e.count()) return false; await e.click(); pasa(2.5); mueve(3 * g, ""); return true; };
  const tab = async k => toca(`nav [data-a="tab:${k}"]`, 0), a = k => `main [data-a="${k}"]`, menu = async k => { if (await p.locator(`.seg [data-a="${k}"]`).count()) return toca(`.seg [data-a="${k}"]`); if (!await p.locator("nav").count()) { await p.goto(s.url); } await tab("mas"); mueve(-3, "tuvo que buscar qué hacer"); return toca(a(k)); };
  const una = k => async g => { if (!await menu(k)) return false; await lee(g); return true; }, tres = k => async g => { if (!await menu(k)) return false; for (let i = 0; i < 3; i++) await toca(`[data-a="parece:${Math.floor(num(q, k + i) * 3)}"]`, g); await lee(g); return true; };
  const ir = async k => { if (!await p.locator("nav").count()) await p.goto(s.url); return tab(k); };
  const HAZ = {
    async paso(g) { await ir("hoy"); if (!await toca(a("paso"), g)) return false; await toca('[data-a="bol:1"]', g); await lee(g); await toca('[data-a="bsig"]'); for (let i = 0; i < 5 && await p.locator('[data-a^="pal:"]').count(); i++) { await toca('[data-a^="pal:"]', g); await toca('[data-a="palsig"]'); } await toca('[data-a="listo"]', g); mueve(12 * g, ""); await lee(g); return true; },
    async comp(g) { await ir("quien"); const l = p.locator('.per[data-a^="ver:"]'), i = hechas.comp || 0; if (await l.count() <= i) return false; await l.nth(i).click(); pasa(2.5); await lee(g); if (g > .6) { await toca('[data-a="otras"]', g); await lee(g); } return true; },
    async nuevo(g) { await ir("quien"); if (!await toca('[data-a="nuevo"]')) return false; const i = hechas.nuevo || 0; await p.fill("#qn", ["Alex", "Dani", "Lu", "Majo"][i]); await p.fill("#qd", "" + (5 + i * 6)); await p.selectOption("#qm", "" + (2 + i * 3)); await p.fill("#qy", "" + (1996 + i * 3)); pasa(14); await p.click('[data-a="guardar"]'); mueve(8 * g, ""); await lee(g); return true; },
    async grupo(g) { await ir("quien"); if (!await toca(a("grupo"))) return false; await lee(g); return true; },
    async sueno(g) { await ir("suenos"); const l = p.locator('#sl [data-a^="sueno:"]'), i = (hechas.sueno || 0) * 3; if (await l.count() <= i) return false; await l.nth(i).click(); pasa(5); await lee(g); return true; },
    async carta(g) { if (!await menu("carta")) return false; if (!await toca('[data-a="saca:1"]', g)) return false; await lee(g); return true; },
    mes: una("mes"), dias: una("dias"), anio: una("anio"), mano: tres("mano"), cara: tres("cara"),
    async bicho(g) { if (!hechas.bicho) { if (!await p.locator('.seg [data-a^="bicho:"]').count()) { if (!await menu("bichos")) return false; } } else if (!await toca(a("bichos"), 0) && !await menu("bichos")) return false; if (!await toca(`.doce [data-a="bicho:${11 - (hechas.bicho || 0)}"]`, g) && !await toca('.seg [data-a^="bicho:"]', g)) return false; await lee(g); return true; },
    async yut(g) {
      if (!await toca('main [data-a^="reta:"]', g)) { if (!await menu("yut")) return false; if (!hechas.yut) await lee(g); if (!await toca('main [data-a^="reta:"]', g)) return false; }
      let mio = 0; for (let i = 0; i < 1500 && await p.locator("#tab").count(); i++) { const m = p.locator("#metas button"); const n = await m.count(); if (n) { if (await m.nth(n - 1).click({ timeout: 400, force: true }).then(() => 1).catch(() => 0)) { pasa(2.4); mueve(1.1 * g, ""); } } else if (await p.locator('[data-a="tira"]:enabled').click({ timeout: 90 }).then(() => 1).catch(() => 0)) { mio++; pasa(5.2); mueve(1.3 * g, ""); } if (gana <= 0) return true; }
      if (await p.locator(".cue").count()) mueve(26 * g, ""); else mueve(num(q, "terco" + hechas.yut) > .45 ? 6 : -10, "perdió en el yut"); await lee(g); return true;
    },
  };
  const MAX = { paso: 1, comp: 12, nuevo: 4, grupo: 1, sueno: 8, carta: 1, mes: 1, dias: 1, anio: 1, mano: 1, cara: 1, bicho: 12, yut: 14 }, baja = { comp: .8, nuevo: .6, sueno: .78, bicho: .82, yut: .9 }, camino = [];
  await p.goto(s.url); const [y, mo, d] = q.b; await p.fill("#bd", "" + d); await p.selectOption("#bm", "" + mo); await p.fill("#by", "" + y); pasa(15); await p.click('[data-a="entrar"]'); await p.evaluate(g => { const D = JSON.parse(localStorage["onda.v1"]); D.gente = g.map((x, i) => ({ id: i + 1, ...x })); localStorage["onda.v1"] = JSON.stringify(D); }, q.gente); await p.goto(s.url); await lee(.7);
  const muerta = new Set();
  while (gana > 0 && seg < tope) {
    const sug = await p.locator(".seg [data-a]").evaluateAll(l => l.map(e => e.dataset.a.replace(/^reta.*/, "yut").replace(/^bicho.*/, "bicho").replace("tab:quien", "comp").replace("tab:suenos", "sueno")));
    const op = Object.keys(HAZ).filter(k => !muerta.has(k) && (hechas[k] || 0) < MAX[k]).map(k => [k, gusto(q, k) * (baja[k] || 1) ** (hechas[k] || 0) + (sug.includes(k) ? .2 : 0) + (k === "paso" ? .5 : 0)]).sort((a, z) => z[1] - a[1]);
    if (!op.length || op[0][1] < .25) { por = "ya no quedaba nada nuevo que le gustara"; break; }
    const k = op[0][0]; if (!await HAZ[k](op[0][1] > 1 ? 1 : op[0][1])) { muerta.add(k); continue; } hechas[k] = (hechas[k] || 0) + 1; camino.push(k);
  }
  if (!por) por = seg >= tope ? (tope < 1800 ? "solo tenía unos minutos" : "seguía con ganas a los 30 minutos") : Object.entries(ult).sort((a, z) => z[1] - a[1])[0][0];
  await c.close(); return { n: q.n, min: seg / 60, por, corto: tope < 1800, nuevas, rep, hechas, camino, err };
}
for (let i = 0; i < gente.length; i += 3) out.push(...await Promise.all(gente.slice(i, i + 3).map(q => persona(q).catch(e => ({ n: q.n, min: 0, por: "ERROR " + String(e).slice(0, 200), err: ["x"] })))));
console.log(out.map(r => JSON.stringify(r)).join("\n")); await B.close(); s.close();
