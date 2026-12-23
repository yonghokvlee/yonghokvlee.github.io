// Controla la app instalada por el puerto de depuración del WebView (sin librerías).
import { execSync } from "node:child_process";
const l = await (await fetch("http://localhost:9333/json")).json(), ws = new WebSocket(l.find(x => x.type === "page").webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0, mal = false; const wait = ms => new Promise(r => setTimeout(r, ms));
const ev = x => new Promise((res, rej) => { const i = ++id, h = m => { const d = JSON.parse(m.data); if (d.id !== i) return; ws.removeEventListener("message", h); d.result?.exceptionDetails ? rej(new Error(JSON.stringify(d.result.exceptionDetails.exception))) : res(d.result.result.value); }; ws.addEventListener("message", h); ws.send(JSON.stringify({ id: i, method: "Runtime.evaluate", params: { expression: x, awaitPromise: true, returnByValue: true } })); });
const tap = async a => { if (!await ev(`(()=>{const e=document.querySelector('[data-a^="${a}"]');e?.click();return !!e})()`)) throw new Error("no está " + a); await wait(350); };
const ok = (c, m) => { console.log(c ? "✓" : "✗", m); mal ||= !c; }, foto = n => execSync(`adb exec-out screencap -p > pruebas/${n}.png`), st = "JSON.parse(localStorage['letra.v1'])";
ok(await ev("Capacitor.isNativePlatform()"), "app nativa"); ok(!(await ev("Capacitor.isPluginAvailable('AdMob')")), "sin anuncios en el primer lanzamiento");
for (const [lang, n] of [["en", 241], ["ko", 150], ["es", 244]]) { await tap("ajustes"); await tap("pon:lang:" + lang); await wait(1200); await tap("inicio"); ok(await ev(`document.documentElement.lang`) === lang, "idioma " + lang); await tap("cuaderno"); ok((await ev("document.querySelector('.total').textContent")).includes(n), `cuaderno ${lang}: ${n} casillas`); await tap("inicio"); }
await tap("jugar"); await wait(800); execSync("adb shell input tap 540 700"); await wait(2500); foto("2-ronda");
ok(await ev("innerHeight < screen.height * .75"), "el teclado encoge la pantalla: " + await ev("innerHeight + ' de ' + screen.height")); ok(await ev("document.querySelector('[data-a=basta]').getBoundingClientRect().bottom <= innerHeight + 1"), "¡Basta! queda a la vista con el teclado");
const t0 = Date.now(); for (let i = 0; i < 3; i++) {
  await ev(`(async()=>{const R=await import('./reglas.js'),j=R.dia(),l=R.letrasDe(j)[${i}];R.catsDe(j,l).forEach((c,k)=>document.getElementById('f'+k).value=R.ejemplos(c,l,[],Math.random,1)[0])})()`); await tap("basta"); await wait(500); if (!i) foto("3-resultado");
  ok(await ev("document.querySelector('.total .n').textContent") === "60", `letra ${i + 1}: página llena, 60 puntos`); await tap("sig"); }
ok(await ev(st + ".racha.n") === 1, "racha empieza"); foto("4-dia");
await tap("avisar"); await wait(1500); const n = await ev("capacitorExports.registerPlugin('LocalNotifications').getPending().then(r=>r.notifications.map(n=>n.title+' / '+n.body))"); ok(n.length >= 13, "avisos programados: " + n.length + " · " + n[0]);
ok(await ev("Capacitor.isPluginAvailable('Share')"), "menú de compartir");
await tap("rel"); await wait(1500); foto("5-relampago"); await tap("salir"); await wait(300);
await ev("location.reload()"); await wait(4000); ok(await ev(st + ".racha.n") === 1 && await ev("document.querySelectorAll('.letra.hecha').length") === 3, "el progreso queda guardado al reabrir");
console.log(mal ? "FALLÓ" : "TODO BIEN"); process.exit();
