// Prueba todo antes de publicar: node tests/probar.mjs   (usa Playwright; no necesita internet)
import { createRequire } from "module"; import http from "http"; import fs from "fs";
import { JUEGOS, POR } from "../www/juegos.js"; import { ESCENAS } from "../www/escenas.js"; import { orden, seguros, PRIMERO, AREAS } from "../www/motor.js"; import { MAT, CLAVES } from "../www/textos.js"; import { INDICE } from "../www/voz/indice.js";
const { chromium } = createRequire("/")("playwright"), WWW = new URL("../www", import.meta.url).pathname; let mal = 0; const ve = (ok, m) => { if (!ok) { mal++; console.log("MAL", m); } };

/* datos */
for (const j of JUEGOS) for (const l of ["es", "en", "ko"]) { ve(j[l].length === 11 && j[l].every((x, i) => x || i === 9), `texto ${l} ${j.id}`); ve(INDICE[l][j.id]?.length === 7 && fs.existsSync(`${WWW}/voz/${l}-${j.id}.mp3`), `voz ${l} ${j.id}`); ve(ESCENAS[j.id]?.length === 3, "escena " + j.id); ve(j.mats.every(m => MAT[m]), "material " + j.id); }
for (const k in CLAVES) ve(CLAVES[k].length === 3 && CLAVES[k].every(Boolean), "frase " + k);
{ const a = fs.readFileSync(`${WWW}/app.js`, "utf8"), us = new Set([...a.matchAll(/\bt\("(\w+)"[,)]/g)].map(m => m[1])); for (const k of us) ve(CLAVES[k], "falta la frase " + k); for (const k in CLAVES) ve(a.includes(`"${k}"`) || /^(q_|p_|f_|r\d|s\d|f\d|hab\d|gusta\d|ios_|and_|t_|porque)/.test(k), "frase sin uso " + k); }
/* seguridad y variedad: toda combinación de cuidados y formas de comunicarse, 60 días seguidos */
const F = ["nowalk", "nohands", "nohear", "nosee", "choke", "seizure"], TAG = { nowalk: /walk|jump/, nohands: /hands/, nohear: /hear/, nosee: /see/, choke: /food/, seizure: /breath/ }; let min = 99, casos = 0;
for (let c = 0; c < 64; c++) for (const habla of [1, 2, 3]) {
  const flags = Object.fromEntries(F.map((f, i) => [f, !!(c >> i & 1)])), h = { habla, prio: AREAS[c % 6], flags }, log = []; min = Math.min(min, seguros(h).length);
  for (let d = 0; d < 60; d++) { const j = orden(h, log, d, d % 2 ? 20 : 10)[0]; casos++; for (const f of F) ve(!flags[f] || !j.tags.some(t => TAG[f].test(t)), `inseguro ${j.id} con ${f}`); ve(log.length < 1 || log[log.length - 1].id !== j.id, "repetido al día siguiente " + j.id); log.push({ d, id: j.id, r: (c + d * 7) % 4 }); }
}
for (const j of seguros(null)) ve(j.id === PRIMERO || !j.tags.some(t => t !== "face"), "sin preguntas sale " + j.id);
console.log(`elección: ${casos} días, el niño con más cuidados tiene ${min} juegos`);

/* pantallas */
const TIPO = { js: "text/javascript", html: "text/html", css: "text/css", mp3: "audio/mpeg", woff2: "font/woff2", svg: "image/svg+xml", png: "image/png" };
const sv = http.createServer((q, r) => { let f = q.url.split("?")[0]; if (f === "/") f = "/index.html"; try { const d = fs.readFileSync(WWW + f); r.setHeader("content-type", TIPO[f.split(".").pop()] || "text/plain"); r.end(d); } catch { r.statusCode = 404; r.end(); } }).listen(0), url = `http://localhost:${sv.address().port}/`;
const nav = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
async function recorre(l, w, h) {
  const cx = await nav.newContext({ viewport: { width: w, height: h }, locale: { es: "es-GT", en: "en-US", ko: "ko-KR" }[l], serviceWorkers: "block" }), p = await cx.newPage(); const tapados = []; let n = 0, largo = 0, donde = "";
  p.on("pageerror", e => ve(0, `${l} ${w} ${e.message}`)); await p.goto(url);
  const mira = async k => { n++; const o = await p.evaluate(() => { const g = document.querySelector(".rojo .go"), r = g?.getBoundingClientRect(); const chico = [...document.querySelectorAll("button")].filter(b => { const q = b.getBoundingClientRect(); return q.width && (q.height < 44 || q.width < 44); }).length; const pie = document.querySelector(".rojo footer")?.getBoundingClientRect().top, tx = [...document.querySelectorAll(".rojo section > *")].pop()?.getBoundingClientRect().bottom || 0; const c = document.querySelector(".escena:not([data-q])"); return { tapa: pie ? tx - pie : 0, ancho: document.documentElement.scrollWidth - innerWidth, baja: r ? r.bottom - innerHeight : 0, chico, llaves: /undefined|NaN|\{\w\}/.test(document.body.innerText), vacia: c ? !c.getContext("2d").getImageData(0, 0, c.width, c.height).data.some(Boolean) : false }; });
    ve(o.ancho <= 0, `${l} ${w} ${k} se sale ${o.ancho}px`); ve(!o.chico, `${l} ${w} ${k} ${o.chico} botones chicos`); ve(!o.llaves, `${l} ${w} ${k} texto roto`); ve(!o.vacia, `${l} ${w} ${k} escena vacía`); if (o.tapa > 2) tapados.push(`${k} ${Math.round(o.tapa)}`); if (o.baja > largo && !k.endsWith("fin")) largo = o.baja, donde = k; };
  const K = async a => { await p.waitForTimeout(360); await p.click(`[data-a^="${a}"]`); }, Q = () => p.waitForTimeout(40);
  await Q(); await mira("portada");
  // Los 28 juegos completos, repartiendo las cuatro respuestas.
  for (const [i, j] of JUEGOS.entries()) {
    await p.evaluate(j => { localStorage.setItem("pasito.2", JSON.stringify({ lang: document.documentElement.lang, h: { habla: 2, prio: "len", flags: {} }, log: [], mudo: true })); }, j); await p.reload(); await K("todos"); await K("juega:" + j.id);
    for (const s of [1, 2, 3]) { await Q(); await mira(`${j.id} ${s}`); if (s === 2 && i % 7 === 0) { await K("llama"); await Q(); await mira("llama"); await K("volvio"); await Q(); } await K("sigue"); } await Q(); await mira(j.id + " q"); const r = [3, 1, 2, 0][i % 4]; await K("dice:" + r); await Q(); await mira(`${j.id} r${r}`);
    if (r === 1) { await K("sigue"); await K("dice:2"); } if (r === 3) await K("fin"); if (r === 0) { await K("copia"); await Q(); await mira("copia"); await K("fin"); } await Q(); await mira(j.id + " fin"); const g = await p.evaluate(() => JSON.parse(localStorage.getItem("pasito.2")).log); ve(g.length === 1 && g[0].r === { 3: 3, 1: 2, 2: 2, 0: 0 }[r], `${l} ${j.id} registro`);
  }
  await K("casa"); await Q(); await mira("hoy"); await K("hijo"); await mira("hijo"); await K("vac"); await p.fill("#nace", "2024-05-10"); await Q(); await mira("vac"); for (const v of ["avisos", "ninos", "ayuda", "instalar"]) { await K("hijo"); await K(v); await mira(v); }
  // Fecha imposible, respuesta corregida con atrás, doble toque y juego que empieza donde quedó.
  await K("hijo"); await K("vac"); await p.fill("#nace", "2099-01-01"); await Q(); ve(await p.locator("[role=alert]").count() === 1 && await p.locator(".chk").count() === 0, `${l} fecha imposible`);
  const lee = () => p.evaluate(() => JSON.parse(localStorage.getItem("pasito.2"))); await p.evaluate(() => { const s = JSON.parse(localStorage.getItem("pasito.2")); s.log = [{ d: Math.floor(Date.now() / 864e5) - 3, id: "aba-tambor", r: 1 }]; localStorage.setItem("pasito.2", JSON.stringify(s)); }); await p.reload(); await K("todos"); await K("juega:aba-tambor"); await Q(); await mira("empieza fácil"); await K("sigue"); await K("sigue"); await Q(); ve(await p.locator(".asi").count() === 1, `${l} hoy así`);
  await p.locator('[data-a="sigue"]').dblclick({ delay: 0 }).catch(() => {}); await K("sigue").catch(() => {}); if (await p.locator('[data-a="dice:0"]').count() === 0) await K("sigue"); await K("dice:0"); ve((await lee()).log.length === 2, `${l} guarda`); await p.goBack(); await Q(); ve((await lee()).log.length === 1 && await p.locator('[data-a="dice:3"]').count() === 1, `${l} atrás corrige`); await K("dice:3"); await K("fin"); await K("casa");
  await K("hijo"); await K("datos"); await mira("habla"); await K("habla:1"); await mira("meta"); await K("meta:mot"); await K("marca:lost"); await mira("cuida"); await K("lista"); await Q(); await mira("hoy lost"); await K("todos"); await mira("todos");
  // atrás del teléfono, segundo hijo y borrar
  await p.goBack().catch(() => {}); await Q(); ve(await p.locator(".casa1").count() === 1, `${l} atrás`); await K("hijo"); await K("ninos"); await p.fill("#nombre", "Ana"); await K("agrega"); await K("habla:3"); await K("meta:soc"); await K("lista"); await K("cual"); await K("otro:0"); ve((await p.innerText(".marca")).includes("Ana"), `${l} cambia de hijo`); await K("hijo"); await K("ninos"); await K("borra"); await K("borraya"); await Q(); ve(await p.locator(".v-portada").count() === 1, `${l} borrar`);
  console.log(`${l} ${w}x${h}: ${n} pantallas, botón principal hasta ${Math.round(largo)}px bajo el borde (${donde}), texto que pide deslizar: ${tapados.length} ${tapados.join(", ")}`); await cx.close();
}
if (!process.argv.includes("rapido")) await Promise.all([recorre("es", 320, 568), recorre("en", 360, 640), recorre("ko", 320, 568)]), await Promise.all([recorre("es", 390, 844), recorre("ko", 360, 640)]);
/* sin internet, con voz */
{ const cx = await nav.newContext({ locale: "es-GT", viewport: { width: 360, height: 640 } }), p = await cx.newPage(); await p.goto(url); await p.waitForTimeout(1500); await p.reload(); let q = 0; for (let i = 0; i < 40 && q < 29; i++) { await p.waitForTimeout(500); q = await p.evaluate(async () => (await (await caches.open("pasito-voz-1")).keys()).length); } ve(q === 29, `voz guardada ${q}/29`); await cx.setOffline(true); await p.reload(); await p.waitForTimeout(400); await p.click('[data-a^="juega"]'); await p.waitForTimeout(300); ve((await p.innerText(".paso")).length > 5, "sin internet"); ve(await p.evaluate(() => fetch("voz/es-aba-tambor.mp3").then(r => r.ok, () => false)), "voz sin internet"); await cx.close(); }
await nav.close(); sv.close(); console.log(mal ? `${mal} fallas` : "todo bien"); process.exit(mal ? 1 : 0);
