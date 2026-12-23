// Usa la app de verdad (navegador, audios y tiempos reales) con los lectores inventados, varios a la vez.
// node tests/pantalla.mjs minutos paralelos salida.jsonl   LEO_VEL=1 es tiempo real.
import { createRequire } from "module"; import fs from "fs"; import { sirve } from "./servidor.mjs"; import { Lector } from "./lector.mjs"; import { PERSONAS } from "./personas.mjs"; import * as M from "../www/js/motor.js";
const { chromium } = createRequire(import.meta.url)("playwright"), MIN = +(process.argv[2] || 10), PAR = +(process.argv[3] || 8), SAL = process.argv[4] || "/tmp/pantalla.jsonl", VEL = +(process.env.LEO_VEL || 1);
const w = await sirve(), b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required", "--mute-audio"] }), fin = Date.now() + MIN * 6e4, r = M.azar(Date.now() % 1e6), T = [[360, 640], [390, 844], [412, 915], [320, 568], [768, 1024]];
const apunta = o => fs.appendFileSync(SAL, JSON.stringify({ t: new Date().toISOString(), ...o }) + "\n"), dorm = ms => new Promise(x => setTimeout(x, ms / VEL)); let turno = Math.floor(r() * 32), ses = 0, fallas = 0;
const falla = (P, m) => { fallas++; apunta({ falla: m, n: P.n }); console.log("✗", P.n, m); };
async function juega(P, idioma) {
  const [ancho, alto] = T[Math.floor(r() * T.length)], ctx = await b.newContext({ viewport: { width: ancho, height: alto }, locale: { es: "es-GT", en: "en-US", ko: "ko-KR" }[idioma], serviceWorkers: "block" }), p = await ctx.newPage(), N = new Lector(P, Date.now() % 1e9), H0 = Date.now(); let dia = 0;
  p.setDefaultTimeout(15000); p.on("pageerror", e => falla(P, "error: " + e.message)); p.on("response", x => x.status() >= 400 && falla(P, "falta " + decodeURIComponent(x.url())));
  await p.addInitScript(() => { globalThis.LEO_DIA = +(sessionStorage.dia || 0); globalThis.LEO_AHORA = () => Date.now() + globalThis.LEO_DIA * 864e5; });
  const toca = a => p.click(`[data-a="${a}"]`), ej = () => p.evaluate(() => LEO.P.v === "leccion" ? { ...LEO.L.ej[LEO.L.i], i: LEO.L.i, otraVez: !!LEO.L.ej[LEO.L.i].otra } : null);
  const mide = async n => { const m = await p.evaluate(() => { const a = document.documentElement, ch = [...document.querySelectorAll("button")].filter(x => { const q = x.getBoundingClientRect(); return q.width && (q.width < 40 || q.height < 40); }).map(x => x.dataset.a), corta = [...document.querySelectorAll(".palabra,.oracion,.fichas,.fotos,.huecos,.hoyleyo button,.gran,.chip")].filter(x => x.scrollWidth > x.clientWidth + 2).map(x => x.className + ":" + x.textContent.slice(0, 30)); return { x: a.scrollWidth - innerWidth, y: a.scrollHeight - innerHeight, ch, corta }; }); if (m.x > 0) falla(P, `${n} se sale ${m.x}px (${ancho})`); if (m.y > 0 && /oye|arma|lee|frase|conoce|traza|haz|cuento/.test(n)) falla(P, `${n} hay que bajar ${m.y}px (${ancho}x${alto})`); if (m.corta.length) falla(P, `${n} cortado ${m.corta} (${ancho})`); if (m.ch.length) falla(P, `${n} botón chico ${m.ch}`); };
  try {
    await p.goto(w.url); await mide("inicio"); if (N.r() < .3) { await toca("portada"); await dorm(2500); } const t00 = Date.now(); let aha = null;
    if (P.sabe >= 2) { await toca("sondeo"); let e, n = 0; while ((e = await ej())) { const q = e.p.s.reduce((a, s) => a * (.1 + .9 * N.k(s)), 1), bien = N.r() < q + (1 - q) / e.op.length; await dorm(1500); await toca("foto:" + e.op.findIndex(o => (o === e.r) === bien)); await dorm(200); if (++n > 12) break; } apunta({ n: P.n, nivel: await p.evaluate(() => LEO.S?.u ?? LEO.D.ninos[0].s.u), sabe: P.sabe }); await mide("casa"); await toca("leer"); }
    else { await toca("empieza"); for (let n = 0; n < 3; n++) { await mide("intro"); if (N.r() < .2) { await toca("salta"); break; } await dorm(2500); await toca("lamina"); } }
    for (dia = 0; dia < 4 && Date.now() < fin; dia++) {
      if (dia) { N.noche(); await p.evaluate(d => { sessionStorage.dia = d; }, dia); await p.reload(); await mide("casa"); await toca("leer"); }
      const t0 = Date.now(); let e, bien = 0, tot = 0, errores = 0, porTipo = {}, ult = null, seg = 0, malSeg = 0, salio = false;
      while ((e = await ej())) {
        const ti = Date.now(), a = N.responde(e); if (ult !== e.tipo) await mide(e.tipo); ult = e.tipo;
        if (e.tipo === "conoce") { await dorm(1500); for (const s of e.sil) { await toca("sil:" + s); await dorm(900 + 500 * N.lento); } await toca("sigue"); }
        else if (e.tipo === "cuento") { while ((await ej())?.i === e.i) { await dorm(a.seg * 1000 / 4); if (N.r() < .3) { await toca("ayudaf"); await dorm(1500); } await mide("cuento"); await toca("sigue"); } }
        else if (e.tipo === "haz") { await dorm(300 + a.seg * 1000); if (a.ayuda) { await toca("ayudaf"); await dorm(1500); } if (!a.bien) { const o = e.op.findIndex(x => !e.r.includes(x)); if (o >= 0) { await toca("mete:" + o); await dorm(1800); } } await toca("mete:" + e.op.indexOf(e.r[0])); await dorm(900); await toca("mete:" + e.op.indexOf(e.r[1])); tot++; bien += a.bien; errores += !a.bien; }
        else if (e.tipo === "traza") { await dorm(1500); const T = await p.evaluate(() => document.querySelector(".trazo").puntos()), z = P.torpeza * 40;
          if (N.r() < .25 && T[0].length > 4) { for (let v = 0; v < 2; v++) { const q = [...T[0]].reverse(); await p.mouse.move(...q[0]); await p.mouse.down(); await p.mouse.move(...q[Math.floor(q.length / 3)], { steps: 4 }); await p.mouse.up(); await dorm(300); } if (Math.hypot(T[0][0][0] - T[0].at(-1)[0], T[0][0][1] - T[0].at(-1)[1]) > 60 && !await p.evaluate(() => document.querySelector(".trazo").dataset.pistas)) falla(P, "al revés dos veces y sin pista: " + e.r); await dorm(1200); }
          for (const q of T) for (let v = 0; v < 6; v++) { const hecho = await p.evaluate(() => !document.querySelector(".punto") || document.querySelector(".num").textContent); await p.mouse.move(...q[0]); await p.mouse.down(); for (const [x, y] of q) { await p.mouse.move(x + (N.r() - .5) * z, y + (N.r() - .5) * z, { steps: 3 }); await dorm(60 * N.lento); } await p.mouse.up(); await dorm(300); if (await p.evaluate(h => !document.querySelector(".punto") || document.querySelector(".num").textContent !== h, hecho)) break; if (v === 5) falla(P, "no pudo trazar " + e.r); } }
        else {
          await dorm((e.tipo === "oye" ? 900 : 300) + a.seg * 1000);
          if (a.ayuda) { if (e.tipo === "lee") for (const s of new Set(e.p.s)) { await toca("sil:" + s); await dorm(700); } else { await toca("ayudaf"); await dorm(2200); } }
          if (e.tipo === "arma") { let mal = !a.bien; for (const s of e.p.s) { if (mal) { const j = await p.evaluate(x => { const L = LEO.L, e = L.ej[L.i]; return e.op.findIndex((o, i) => !L.usadas.has(i) && o.normalize("NFD")[0] + o.length !== "" && o.normalize("NFD").replace(/\u0301/g, "") !== x); }, M.sinTilde(s)); mal = false; if (j >= 0) { await toca("pon:" + j); await dorm(1500); } } const j = await p.evaluate(x => { const L = LEO.L, e = L.ej[L.i]; return e.op.findIndex((o, i) => !L.usadas.has(i) && o.normalize("NFD").replace(/\u0301/g, "") === x); }, M.sinTilde(s)); await toca("pon:" + j); await dorm(500); } }
          else { const pre = e.tipo === "oye" ? "op:" : "foto:", nom = o => e.tipo === "oye" ? o : e.op.indexOf(o); if (!a.bien) { await toca(pre + nom(e.op.find(o => o !== e.r))); await dorm(1500 + 700 * N.lento); } await toca(pre + nom(e.r)); }
          if (!e.otraVez) { tot++; bien += a.bien; } errores += !a.bien; malSeg = a.bien ? 0 : malSeg + 1;
        }
        await p.waitForFunction(i => LEO.P.v !== "leccion" || LEO.L.i !== i, e.i, { timeout: 15000 });
        const dt = (Date.now() - ti) / 1000; (porTipo[e.tipo] ||= []).push(+(dt - a.seg / VEL).toFixed(2)); if (aha === null && e.tipo === "lee" && a.bien && !a.ayuda) aha = (Date.now() - t00) / 1000;
        if (N.r() < .004) { await toca("cerrar"); salio = true; await mide("casa"); break; }
      }
      const g = await p.evaluate(() => { const s = LEO.D.ninos[0].s; return { u: s.u, l: s.l, tam: s.tam, leidas: s.leidas.length }; }); ses++; apunta({ n: P.n, dia, min: +((Date.now() - t0) / 6e4).toFixed(2), aha: dia ? undefined : aha && +aha.toFixed(1), bien, tot, errores, salio, ...g, porTipo });
      if (!salio) { await mide("fin"); if (N.r() < .3) { await toca("otra"); await mide((await ej()).tipo); await toca("cerrar"); } else await toca("casa"); }
      await toca("libro"); await mide("libro"); await toca("casa"); await toca("adulto"); await mide("adulto"); await toca("casa"); await mide("casa");
      if (N.r() < .3) { const k = Math.floor(N.r() * 26); await toca("ver:" + k); await mide("letra"); await toca("letra:" + k); await dorm(300); await mide(await p.evaluate(() => LEO.L.ej[0].tipo)); await toca("cerrar"); }
    }
  } catch (x) { if (Date.now() > fin + 3e4) return ctx.close(); falla(P, "se atoró: " + x.message.split("\n").slice(0, 3).join(" ") + " " + await p.evaluate(() => JSON.stringify([LEO.P, LEO.L?.i, LEO.L?.ej?.[LEO.L.i]])).catch(() => "")); }
  await ctx.close();
}
await Promise.all(Array.from({ length: PAR }, async () => { while (Date.now() < fin) { const i = turno++; await juega(PERSONAS[i % PERSONAS.length], ["es", "es", "en", "ko"][i % 4]); } }));
console.log(`${ses} días de lectura jugados, ${fallas} fallas`); await b.close(); w.fin();
