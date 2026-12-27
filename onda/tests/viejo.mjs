// Abre la app y el juego nuevo en Chrome 83, el WebView de fábrica de Android 11, y falla si no abren, dan error o la pantalla no cambia.
// Uso: CHROME=/ruta/chrome node tests/viejo.mjs [carpeta de fotos]
// Chrome 83: https://storage.googleapis.com/chromium-browser-snapshots/Linux_x64/756066/chrome-linux.zip
import { spawn } from "node:child_process"; import { createServer } from "node:http"; import { readFile, writeFile, mkdir } from "node:fs/promises"; import assert from "node:assert";
const TIPO = { html: "text/html", js: "text/javascript", css: "text/css", svg: "image/svg+xml", woff2: "font/woff2" }, raiz = new URL("../", import.meta.url), fotos = process.argv[2] || "/tmp/viejo-fotos", D = ms => new Promise(r => setTimeout(r, ms));
const srv = createServer(async (q, r) => { try { const f = q.url.split("?")[0].slice(1), b = await readFile(new URL(f, raiz)); r.writeHead(200, { "content-type": TIPO[f.split(".").pop()] || "application/octet-stream" }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise(r => srv.listen(0, r)); await mkdir(fotos, { recursive: true }); const url = `http://127.0.0.1:${srv.address().port}/`, P = 9383;
const nav = spawn(process.env.CHROME, ["--headless", "--no-sandbox", "--disable-gpu", "--lang=es-GT", `--remote-debugging-port=${P}`, `--user-data-dir=/tmp/viejo-${process.pid}`, "about:blank"], { stdio: "ignore" });
let pag; for (let k = 0; k < 40 && !pag; k++) { await D(250); pag = await fetch(`http://127.0.0.1:${P}/json`).then(r => r.json()).then(l => l.find(p => p.type === "page")).catch(() => null); }
const ws = new WebSocket(pag.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0, n = 0; const esp = new Map(), errores = [];
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.method === "Runtime.exceptionThrown") errores.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); esp.get(d.id)?.(d.result); };
const pide = (method, params = {}) => new Promise(r => { const i = ++id; esp.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const js = async e => { const r = await pide("Runtime.evaluate", { expression: e, returnByValue: true }); if (r.exceptionDetails) throw new Error(e + ": " + r.exceptionDetails.exception?.description); return r.result.value; };
let antes = ""; const cambia = async que => { const b = (await pide("Page.captureScreenshot")).data; await writeFile(`${fotos}/${String(n++).padStart(2, "0")}-${que}.png`, Buffer.from(b, "base64")); assert.notEqual(b, antes, "PANTALLA QUIETA: " + que); antes = b; };
const toca = a => js(`document.querySelector('[data-a^="${a}"]').click()`);
let mal; try {
  await pide("Runtime.enable"); await pide("Page.enable"); await pide("Emulation.setDeviceMetricsOverride", { width: 390, height: 780, deviceScaleFactor: 1, mobile: true });
  await pide("Page.navigate", { url: url + "www/index.html" }); await D(3000); assert.ok(await js("!!window.bd"), "la app no abrió: " + errores[0]); await cambia("inicio");
  await js("bd.value=17;bm.value=5;by.value=1998"); for (const a of ["entrar", "tab:quien", "tab:suenos", "tab:mas", "yut", "tab:yo"]) { await toca(a); await D(1500); await cambia(a.replace(":", "-")); }
  await pide("Page.navigate", { url: url + "prototipos/doce.html?prueba&todos&l=es" }); await D(3000); assert.ok(await js("!!window.__juega"), "el juego no abrió: " + errores[0]); await cambia("juego");
  for (let i = 0; i < 12; i++) { await js(`void __juega(${i})`); await D(3500); await cambia("animal-" + i); }
  for (const casos of [0, 1, 2, 3]) { // La noche y las cuatro mañanas.
    const pon = extra => js(`localStorage.setItem("doce", JSON.stringify(${JSON.stringify({ gan: [1, 0, 2, 8, 4, 5], vistos: [1], dias: ["2020-01-01"], yo: [], casos, puesto: { i: 0, c: 2 }, ...extra })}))`);
    await pon({ noche: { dia: "2020-01-01", g: 4, l: 0, sos: casos ? [2, 0, 5, 8] : [2, 0, 5], su: 2 } }); await pide("Page.navigate", { url: url + "prototipos/doce.html?prueba&l=es&c=" + casos }); await D(7000); await cambia("falta-" + casos); await js(`document.querySelector(".ab .go").click()`); await D(1800); await cambia("caso-" + casos); await js(`document.querySelector('.linea [data-g="0"]').click()`); for (let k = 0; k < 24 && !await js(`!!document.querySelector(".sello")`); k++) await D(500); await cambia("apuesta-" + casos); await js(`document.querySelector(".ab .go").click()`); await D(900); await cambia("ropero-" + casos); await js(`document.querySelector(".ropero button").click()`); await D(1500); await cambia("puesto-" + casos);
  }
  await js("void __noche.noche()"); await D(800); await cambia("guardias"); await js(`document.querySelector(".guardias button").click()`); await D(6000); await cambia("ojos"); await D(3400); await cambia("de-quien");
  await js(`localStorage.setItem("doce", JSON.stringify({ gan: [0,1,2,3,4,5,6,7,8,9,10,11], vistos: [1], dias: ["2020-01-01"], yo: [], robo: new Date().toLocaleDateString("sv"), presos: { 1: 1, 4: 4 }, foto: { l: 4 } }))`); await pide("Page.navigate", { url: url + "prototipos/doce.html?prueba&l=es&f=1" }); await D(2500); await cambia("casa-final");
  await js("void __foto.final()"); await D(900); await cambia("foto-pide"); await js(`document.querySelector(".ab .go").click()`); await D(1200); await cambia("foto-tira"); await js("__foto.album()"); await D(500); await cambia("foto-album"); await js("void __foto.manda()"); await D(3000); await cambia("foto-imagen"); await js(`document.querySelector("[data-cierra]").click(); __casa(); document.querySelector("[data-presos]").click()`); await D(500); await cambia("atrapados");
} catch (e) { mal = e; } finally { nav.kill(); srv.close(); }
if (mal || errores.length) { console.error(mal?.message, errores.slice(0, 5)); process.exit(1); } console.log("TODO BIEN en el navegador viejo"); process.exit(0);
