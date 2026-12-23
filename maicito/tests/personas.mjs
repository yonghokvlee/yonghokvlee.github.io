// Cada persona usa la app de verdad, con sonido y a velocidad normal. Uso: node personas.mjs [cuántas a la vez] [ronda]
import { writeFile, mkdir } from "fs/promises"; import { GENTE } from "./gente.mjs"; import { servidor, abrir, oido } from "./util.mjs"; import * as J from "../www/juego.js";
const LINEAS = [...[0, 1, 2, 3, 4].flatMap(a => [[0, 1, 2, 3, 4].map(b => a * 5 + b), [0, 1, 2, 3, 4].map(b => b * 5 + a)]), [0, 6, 12, 18, 24], [4, 8, 12, 16, 20]];
const S = await servidor(), B = await abrir(), A = +process.argv[2] || 8, ronda = process.argv[3] || "x", filtro = process.argv[4], VECES = +process.argv[5] || 1, dormir = ms => new Promise(r => setTimeout(r, ms));
const MIN = 380; // ms de voz para dar por oída una carta (el nombre más corto dura ~700)

async function problemas(p) { // cosas que estorban en la pantalla actual
  return p.evaluate(() => { const o = [], W = innerWidth, H = innerHeight, arriba = document.querySelector(".velo") || document.getElementById("app");
    for (const b of arriba.querySelectorAll("button,input")) { const r = b.getBoundingClientRect(); if (!r.width || b.closest(".album,.rev,.hoja .gente,.tira")) continue; if (r.height < 43 || r.width < 43) o.push(`botón chico ${b.dataset.a} ${r.width | 0}×${r.height | 0}`); if (r.right > W + 1 || r.left < -1 || (r.bottom > H + 1 && !b.closest(".casa,.opciones"))) o.push(`fuera de pantalla ${b.dataset.a}`); }
    for (const e of arriba.querySelectorAll("b,span,h1,h2,p,small,.nom,.dic,button")) { if (e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 0 && getComputedStyle(e).display !== "inline" && !e.querySelector("svg")) o.push(`texto cortado «${e.textContent.slice(0, 24)}»`); }
    return o; });
}
async function una(g) {
  const ctx = await B.newContext({ viewport: { width: g.w, height: g.h }, locale: { es: "es-GT", en: "en-US", ko: "ko-KR" }[g.idioma], hasTouch: true }), p = await ctx.newPage(), err = [], prob = new Set(); await p.addInitScript(oido);
  p.on("pageerror", e => err.push(e.message)); let toques = 0; const t0 = Date.now(), seg = () => (Date.now() - t0) / 1000, nota = {};
  const toca = async a => { await dormir(g.ms * .4); await p.locator(/^[a-zA-Z0-9]+$/.test(a) ? `[data-a="${a}"]` : a).first().click({ timeout: 6000 }); toques++; };
  const mira = async () => { await dormir(300); for (const x of await problemas(p)) prob.add(x); };
  await p.goto(S.url); await p.waitForSelector('[data-a="saltar"]'); await mira(); await dormir(Math.min(4000, g.ms * 1.6));
  if (g.ms > 900 || g.usa === "feria") { // casi todos hacen la práctica; los apurados la saltan
    await p.click('[data-a="practica"]'); for (let k = 0; k < 3; k++) { await p.waitForSelector(".aqui", { timeout: 15000 }); await mira(); await dormir(g.ms); await p.click(".aqui"); }
    await p.waitForSelector('[data-a="gritaPrueba"]'); await mira(); await dormir(g.ms); await p.click('[data-a="gritaPrueba"]'); await dormir(600 + g.ms); await mira(); nota.practica = seg();
  } await p.locator('[data-a="saltar"]').last().click(); await p.evaluate(() => { __oido.cartas.length = 0; });
  await p.waitForSelector('[data-a="cantar"]'); await mira(); await dormir(Math.min(4000, g.ms * 1.6)); // lee la pantalla
  const vio = async () => p.evaluate(() => document.body.innerText);
  try {
    if (g.usa === "canta") {
      await toca(g.juego ? "bingo" : "cantar"); if (g.juego === "b90") await toca('[data-v="b90"]'); await mira(); if (g.ritmo) await toca(`.seg [data-v="${g.ritmo}"]`); await toca("empezar"); const tq = Date.now(); nota.toques = toques - (g.ritmo ? 1 : 0) - (g.juego === "b90" ? 1 : 0);
      await p.waitForFunction(() => __oido.cartas[0]?.ms > 300, null, { timeout: 15000 }); nota.primera = (Date.now() - tq) / 1000; await p.waitForFunction(() => maicito.K.oida, null, { timeout: 15000 }); nota.aja = seg() - (nota.practica || 0); await mira();
      const cart = Array.from({ length: g.jugadores }, () => g.juego ? J.cartonBingo(Math.random) : J.carton(g.casillas, Math.random)), falta = (c, s) => g.juego ? Math.min(...LINEAS.map(l => l.filter(k => c[k] && !s.has(c[k])).length)) : c.filter(n => !s.has(n)).length, colores = new Set(); let hecho = false;
      for (;;) {
        await dormir(250); const e = await p.evaluate(() => ({ i: maicito.K.i, c: maicito.K.cantadas, e: maicito.K.estado, col: document.body.style.background, o: maicito.K.oida })); colores.add(e.col);
        if (!hecho && e.i >= 7 && g.pasa) { hecho = true; await pasa(p, g, toca, mira, nota); continue; }
        if (e.e === "sinsonido") { nota.paro = (nota.paro || 0) + 1; await toca("empezar"); continue; }
        const s = new Set(e.c), f1 = cart.map(c => falta(c, s)), g1 = e.o && cart[f1.indexOf(0)]; nota.aUna = Math.max(nota.aUna || 0, f1.filter(x => x === 1).length); if (g1) { await dormir(g.ms); await toca("loteria"); await mira(); const tr = Date.now(); // revisa el cartón, figura por figura
          const tocar = g.juego ? LINEAS.find(l => l.every(k => !g1[k] || s.has(g1[k]))).map(k => g1[k]).filter(Boolean) : g1; nota.nRevisa = tocar.length;
          for (const n of tocar) { const b = g.juego ? p.locator(".rev button", { hasText: new RegExp(`^${n}$`) }) : p.locator(`.rev button`).nth(n - 1); if (await b.count()) { await b.scrollIntoViewIfNeeded(); await b.click(); await dormir(120 + g.ms * .15); } } nota.revisa = (Date.now() - tr) / 1000; await toca("gano"); await mira(); break; }
        if (e.e === "fin") { nota.sinGanador = true; await toca("loteria"); await toca("gano"); break; }
      }
      nota.cartas = await p.evaluate(() => maicito.K.i + 1); await p.fill("input", "Ana"); await toca("form .btn"); await mira(); const txt = await vio(); nota.marcador = txt.includes("Ana"); nota.colores = colores.size; nota.partida = (Date.now() - tq) / 1000; await toca("terminar"); nota.dur = seg();
    } else if (g.usa === "feria") {
      await feria(p, g, toca, mira, nota, seg); nota.toques = 2;
      // ¿juega otra? Regla supuesta: sí, si ganó algo o quedó a una, hasta dos veces.
      for (let k = 0; k < 2 && (nota.gano || nota.casi > 1) && seg() < 420; k++) { nota.gano = 0; nota.casi = 0; const antes = { ...nota }; await toca("otraFeria"); await feria(p, g, toca, mira, nota, seg); nota.aja = antes.aja; nota.primera = antes.primera; nota.extra = k + 1; }
      nota.dur = seg(); const txt = await vio(); nota.razones = [/Mañana|omorrow|내일/.test(txt), await p.locator(".premios > div").count() > 0, /faltan? \d+|falta una|\d+ cards? left|\d+장 남/.test(txt)]; await toca("finFeria"); nota.razones.push(await p.locator(".sello").count() > 0);
    } else {
      await toca("cartones"); if (g.casillas === 16) await toca('[data-v="16"]'); await mira(); nota.primera = seg() - (nota.practica || 0); const des = p.waitForEvent("download", { timeout: 12000 }).then(async d => (await (await import("fs/promises")).stat(await d.path())).size).catch(() => 0); await toca("mandar"); await mira(); await toca("mandar1"); nota.imagen = await des; await dormir(300); const pdf = p.waitForEvent("download", { timeout: 25000 }).then(async d => (await (await import("fs/promises")).readFile(await d.path()))).catch(() => Buffer.alloc(0)); await toca("mandar"); await toca("mandarPdf"); nota.pdf = await pdf; nota.hojas = nota.pdf.toString("latin1").split("/Type /Page\n").length - 1; nota.pdf = nota.pdf.length;
      await dormir(400); await toca("usar"); await mira(); nota.toques = toques; for (let i = 0; i < g.casillas; i++) { await p.locator(".cas").nth(i).click(); if (!i) nota.aja = seg() - (nota.practica || 0); await dormir(g.ms * .4); } nota.lleno = await p.locator(".grano").count(); nota.dur = seg(); await p.locator(".ico").first().click(); await toca(".ico");
    }
  } catch (e) { err.push(String(e.message).split("\n")[0]); await p.screenshot({ path: `/tmp/fallo-${g.nombre.split(" ")[0]}.png` }).catch(() => {}); }
  nota.sordas = await p.evaluate(() => __oido.cartas.filter(c => !c.gano && c.ms < 380).map(c => `${c.id}:${c.ms | 0}`)).catch(() => []); const oy = await p.evaluate(() => __oido.cartas.filter(c => !c.gano).map(c => c.ms | 0)).catch(() => []); nota.oidas = (nota.oidasAntes || []).concat(oy); await ctx.close().catch(() => {}); return calificar(g, nota, err, [...prob]);
}
async function pasa(p, g, toca, mira, nota) {
  if (g.pasa === "repite") { await toca("repetir"); await dormir(1500); }
  if (g.pasa === "falsa") { await toca("loteria"); await dormir(4000); await toca("falsa"); }
  if (g.pasa === "llamada" || g.pasa === "whatsapp") { await p.evaluate(() => __salir(true)); if (g.pasa === "llamada") await p.evaluate(() => { for (const c of __oido.vivos.keys()) c.suspend().catch(() => {}); }); const i = await p.evaluate(() => maicito.K.i); await dormir(g.pasa === "llamada" ? 15000 : 7000); nota.siguioSolo = await p.evaluate(() => maicito.K.i) !== i; await p.evaluate(() => __salir(false)); await dormir(5000); nota.vuelve = await p.evaluate(() => maicito.K?.estado === "cantando" || maicito.F?.fase === "va" || maicito.F?.fase === "fin"); }
  if (g.pasa === "bocina") { await p.evaluate(() => { for (const c of __oido.vivos.keys()) c.suspend().catch(() => {}); }); await dormir(6000); }
  if (g.pasa === "audio") { await p.evaluate(() => { for (const c of __oido.vivos.keys()) c.state !== "closed" && c.close().catch(() => {}); }); await dormir(6000); }
  if (g.pasa === "apaga") { nota.oidasAntes = await p.evaluate(() => __oido.cartas.slice(0, -1).map(c => c.ms | 0)); const i = await p.evaluate(() => maicito.K.i); await p.reload(); await p.waitForSelector('[data-a="cantar"]'); nota.retoma = await p.locator('[data-a="retomar"]').count() > 0; if (nota.retoma) { await mira(); await toca("retomar"); await dormir(400); nota.mismaCarta = await p.evaluate(() => maicito.K.i) === i; } }
}
async function feria(p, g, toca, mira, nota, seg) {
  if (await p.locator('[data-a="feria"]').count()) await toca("feria"); let volada = 0, casi = 0, ganadas = 0, hecho = false;
  for (let k = 0; k < 3; k++) {
    await mira(); await dormir(g.ms); await p.locator('[data-a="escoge"]').nth(Math.floor(Math.random() * 3)).click(); const tq = Date.now(); if (!k) { await p.waitForFunction(() => __oido.cartas[0]?.ms > 300, null, { timeout: 15000 }); nota.primera ??= (Date.now() - tq) / 1000; await mira(); }
    let vista = -1, aqui = false, seco = 0, lider = null; const D = nota.div ??= { hueco: 0, cambios: 0, frases: [], undef: 0 }; const cola = [];
    for (;;) {
      await dormir(120); const e = await p.evaluate(() => { const F = maicito.F; return { fase: F.fase, i: F.i, c: F.carton, m: F.m.mazo, p: F.puestas, libre: F.regalo > 0, va: !!document.querySelector('[data-a="grita"]'), casi: !!document.querySelector(".cas.meta"), sin: !!document.querySelector('[data-a="sigueFeria"]'), v: F.m.vecinos.map(v => v.puestas), mano: F.m.mano, dice: document.querySelector(".dice p")?.textContent }; }); if (e.dice && !D.frases.includes(e.dice)) D.frases.push(e.dice);
      { const l = [e.p, ...e.v].map(x => J.falta(e.mano, x).n), ya = l.indexOf(Math.min(...l)); if (lider != null && ya !== lider) D.cambios++; lider = ya; }
      if (e.sin) { nota.paro = (nota.paro || 0) + 1; await toca("sigueFeria"); continue; } aqui ||= e.casi;
      if (e.fase === "fin") break; if (e.va) { await dormir(g.ms * .45); await p.locator('[data-a="grita"]').click({ timeout: 800 }).catch(() => {}); continue; }
      if (g.pasa && !hecho && k === 1 && e.i >= 3) { hecho = true; if (g.pasa === "apaga") { await p.evaluate(() => { for (const c of __oido.vivos.keys()) if (c.state !== "closed") c.close(); }); } else await pasa(p, g, toca, mira, nota); seco = Date.now(); continue; }
      if (e.libre) { await dormir(g.ms * .7); const k = await p.evaluate(() => { const c = [...document.querySelectorAll('.cas')], m = c.findIndex(x => x.matches('.meta')); return m >= 0 ? m : c.findIndex(x => !x.querySelector('.grano')); }); if (k >= 0) await p.locator('.cas').nth(k).click({ timeout: 800 }).catch(() => {}); nota.gratis = (nota.gratis || 0) + 1; }
      if (e.i !== vista) { vista = e.i; const q = e.c.indexOf(e.m[e.i]); if (q >= 0 || !seco) seco = Date.now(); D.hueco = Math.max(D.hueco, (Date.now() - seco) / 1000); if (q >= 0) cola.push([q, Date.now() + (Math.random() < g.pierde ? g.ms + 3500 : g.ms * (.8 + Math.random() * .4))]); }
      for (const x of [...cola]) if (Date.now() >= x[1]) { cola.splice(cola.indexOf(x), 1); await p.locator(".cas").nth(x[0]).click({ timeout: 800 }).catch(() => {}); if (await p.locator(".cas").nth(x[0]).locator(".grano").count().catch(() => 0)) { nota.aja ??= seg() - (nota.practica || 0); if (/rápido!|fast!|빨라/.test(await p.locator("#aviso").innerText().catch(() => ""))) volada++; } }
    }
    await p.waitForSelector(".velo"); await mira(); D.frases.push(await p.locator(".velo .dice p").innerText()); if (/undefined|NaN|\[object/.test(await p.evaluate(() => document.body.innerText))) D.undef++; if (await p.evaluate(() => maicito.F.manos.at(-1))) ganadas++; else if (aqui) casi++;
    await dormir(g.ms); await toca(k < 2 ? "sigMano" : "premio");
  }
  await dormir(600); await mira(); if (/undefined|NaN|\[object/.test(await p.evaluate(() => document.body.innerText))) nota.div.undef++; Object.assign(nota, { volada: (nota.volada || 0) + volada, casi, gano: ganadas, casiT: (nota.casiT || 0) + casi, ganoT: (nota.ganoT || 0) + ganadas });
}
function calificar(g, n, err, prob) {
  const por = [], q = (tope, ok, x) => { if (!ok) por.push(x); return ok ? tope : 0; }, sordas = n.oidas.filter(x => x < MIN).length, P = {};
  P.sonido = g.usa === "carton" ? 25 : Math.max(0, 25 - 10 * sordas) * (n.siguioSolo ? 0 : 1); if (sordas) por.push(`${sordas} de ${n.oidas.length} cartas no se oyeron (${n.sordas})`); if (n.vuelve === false) { P.sonido = 0; por.push("no siguió al volver"); } if (n.retoma === false) { P.sonido = 0; por.push("no dejó retomar la partida"); } if (!n.oidas.length && g.usa !== "carton") { P.sonido = 0; por.push("no hubo voz"); }
  P.facil = Math.max(0, q(5, n.toques <= (g.usa === "carton" ? 7 : 2), `${n.toques} toques`) + q(5, n.primera <= (g.usa === "carton" ? 15 : 3), `la primera carta tardó ${n.primera?.toFixed(1)} s`) + q(5, !prob.length, prob.slice(0, 3).join(" · ")));
  const tope = g.usa === "feria" ? 25 : g.usa === "canta" ? 12 + g.ms / 500 : 30; P.aja = n.aja == null ? 0 : Math.round(15 * Math.min(1, tope / n.aja)); if (P.aja < 15) por.push(`el momento ajá llegó a los ${n.aja?.toFixed(0)} s (meta ${tope.toFixed(0)})`);
  P.atractivo = g.usa === "feria" ? q(5, n.casiT + n.ganoT > 0, "nunca quedó a una") + q(5, n.ganoT > 0, "no ganó ninguna mano") + q(5, n.volada > 0, "nunca «de volada»") : g.usa === "canta" ? q(15, n.colores >= 4, "pocos cambios de escena") : q(8, n.imagen > 50000, "no salió la imagen del cartón") + q(7, n.hojas === 2 && n.pdf > 2e5, `PDF de ${n.hojas} hojas, ${n.pdf} bytes`);
  P.tiempo = g.usa === "feria" ? Math.round(15 * Math.min(1, (n.dur || 0) / 180)) : g.usa === "canta" ? q(15, n.dur && !n.sinGanador, "la partida no terminó con ganador") : q(15, n.lleno === g.casillas, "no pudo llenar el cartón"); if (g.usa === "feria" && P.tiempo < 15) por.push(`se quedó ${n.dur?.toFixed(0)} s`);
  P.volver = g.usa === "feria" ? Math.round((n.razones || []).filter(Boolean).length / 4 * 15) : g.usa === "canta" ? q(8, n.marcador, "sin marcador") + q(7, (n.revisa ?? 99) < 12 + (n.nRevisa || 16) * g.ms * .25 / 1000 + 6 + g.ms / 1000, `revisar el cartón tardó ${n.revisa?.toFixed(0)} s`) : 15; if (P.volver < 15 && g.usa === "feria") por.push("faltan razones para volver");
  P.sonido *= .8; for (const k of ["facil", "aja", "atractivo", "tiempo", "volver"]) P[k] /= 1.5;
  const d = n.div || {}; P.divertido = g.usa === "feria"
    ? q(5, d.hueco <= g.aguante, `${d.hueco?.toFixed(0)} s sin nada que hacer (aguanta ${g.aguante})`) + q(4, d.cambios >= 4, `quien va ganando cambió solo ${d.cambios} veces`) + q(4, n.ganoT > 0 && n.ganoT < 3 * (1 + (n.extra || 0)), `ganó ${n.ganoT} de ${3 * (1 + (n.extra || 0))}: ${n.ganoT ? "demasiado fácil" : "frustrante"}`) + q(4, new Set(d.frases).size >= 4, `solo oyó ${new Set(d.frases).size} ocurrencias de los vecinos`) + q(3, n.gratis > 0, "nunca decidió dónde poner un maíz gratis")
    : g.usa === "canta" ? q(8, n.aUna >= Math.min(2, g.jugadores / 4), "casi nadie quedó a una: sin emoción") + q(6, n.partida / n.cartas <= ({ lento: 10, rapido: 5 }[g.ritmo] || 7), `${(n.partida / n.cartas).toFixed(1)} s por carta`) + q(6, n.partida >= 60 && n.partida <= 600, `la partida duró ${(n.partida / 60).toFixed(1)} min`) : 14; // hacer cartones no es un juego: tope 14
  P.acabado = q(6, !prob.length, "detalles en pantalla") + q(4, !d.undef, "salió «undefined» en pantalla"); for (const k in P) P[k] = Math.round(P[k] * 10) / 10;
  if (err.length) por.push("ERROR " + err[0].slice(0, 140));
  return { nombre: g.nombre, usa: g.usa, idioma: g.idioma, total: err.length ? 0 : Math.round(Object.values(P).reduce((a, b) => a + b)), P, n, por };
}
const lista = GENTE.filter(g => !filtro || g.usa === filtro || filtro.split(",").some(f => g.nombre.includes(f))).flatMap(g => Array.from({ length: VECES }, () => g)), res = [], ini = Date.now(); const cola = [...lista].sort((a, b) => b.ms - a.ms); // primero los más lentos: son los que más tardan

await Promise.all(Array.from({ length: A }, async (_, k) => { await dormir(k * 350); for (let g; (g = cola.shift());) { const r = await una(g); res.push(r); console.log(`${String(r.total).padStart(3)} ${r.nombre} [${r.usa}${r.n.pasa || ""}] ${r.n.dur?.toFixed(0) ?? "-"} s${r.por.length ? " | " + r.por.join("; ") : ""}`); } }));
await B.close(); S.cerrar(); const tot = res.map(r => r.total), sum = k => (res.reduce((a, r) => a + r.P[k], 0) / res.length).toFixed(1), feriaR = res.filter(r => r.usa === "feria"), cartas = res.reduce((a, r) => a + r.n.oidas.length, 0), sordas = res.reduce((a, r) => a + r.n.oidas.filter(x => x < MIN).length, 0);
const resumen = `Ronda ${ronda}: ${res.length} personas, ${((Date.now() - ini) / 60000).toFixed(0)} min de reloj, ${(res.reduce((a, r) => a + (r.n.dur || 0), 0) / 60).toFixed(0)} min de uso | promedio ${(tot.reduce((a, b) => a + b) / tot.length).toFixed(1)}, mínimo ${Math.min(...tot)}\nsonido ${sum("sonido")}/20, fácil ${sum("facil")}/10, ajá ${sum("aja")}/10, atractivo ${sum("atractivo")}/10, tiempo ${sum("tiempo")}/10, volver ${sum("volver")}/10, divertido ${sum("divertido")}/20, acabado ${sum("acabado")}/10\ncartas ${cartas}, no oídas ${sordas}${feriaR.length ? ` | feria: ${(feriaR.reduce((a, r) => a + (r.n.dur || 0), 0) / feriaR.length).toFixed(0)} s por persona, sin ganar nada ${feriaR.filter(r => !r.n.ganoT).length} de ${feriaR.length}` : ""}`;
console.log(resumen); await mkdir(new URL("../docs/rondas/", import.meta.url), { recursive: true });
if (ronda !== "x") await writeFile(new URL(`../docs/rondas/ronda-${ronda}.txt`, import.meta.url), resumen + "\n\n" + res.sort((a, b) => a.total - b.total).map(r => `${String(r.total).padStart(3)}  ${r.nombre} (${r.usa}, ${r.idioma}) ${r.n.dur?.toFixed(0) ?? "-"} s ${JSON.stringify(r.P)}${r.por.length ? "\n     " + r.por.join("\n     ") : ""}`).join("\n") + "\n");
