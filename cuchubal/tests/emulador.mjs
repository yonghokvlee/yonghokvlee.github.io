// Controla la app instalada por el puerto de depuración del WebView (sin librerías).
import { execSync } from "child_process";
const l = await (await fetch("http://localhost:9333/json")).json(), ws = new WebSocket(l.find(x => x.type === "page").webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; });
let id = 0, bad = false; const wait = ms => new Promise(r => setTimeout(r, ms));
const ev = x => new Promise((res, rej) => { const i = ++id, h = m => { const d = JSON.parse(m.data); if (d.id !== i) return; ws.removeEventListener("message", h); d.result?.exceptionDetails ? rej(new Error(JSON.stringify(d.result.exceptionDetails))) : res(d.result.result.value); }; ws.addEventListener("message", h); ws.send(JSON.stringify({ id: i, method: "Runtime.evaluate", params: { expression: x, awaitPromise: true, returnByValue: true } })); });
const tap = async s => { if (!await ev(`(()=>{const e=document.querySelector(${JSON.stringify(s)});e?.click();return !!e})()`)) throw new Error("no está " + s); await wait(400); }, a = x => tap(`[data-a="${x}"]`);
const ok = (c, m) => { console.log(c ? "✓" : "✗", m); bad ||= !c; };
ok(await ev("Capacitor.isNativePlatform()"), "nativo");
if (await ev("!!document.querySelector('[data-a=\"lang:es\"]')")) await a("lang:es");
await a("new"); await ev(`(()=>{const e=document.querySelector("#who");e.value="Cuchubal oficina Q500 quincenal\\n1. Ana 5555 1234\\n2. Luis\\n3. Marta\\n4. Don Beto";e.dispatchEvent(new Event("input",{bubbles:true}))})()`);
await tap("form .go"); ok(await ev("document.querySelector('[data-d=amount]').value") === "500", "leyó la cuota"); await a("draw"); await wait(4000); ok(await ev("document.querySelectorAll('.turns li:not(.tapado)').length") === 4, "sorteo");
await a("create"); await wait(1500); ok(await ev("!!document.querySelector('dialog')"), "ofrece avisos una vez"); await tap("dialog .go"); await wait(2500);
const n = await ev("capacitorExports.registerPlugin('LocalNotifications').getPending().then(r=>r.notifications.length)"); ok(n >= 7 && n <= 8, "avisos solo en días de cobro: " + n);
await a("group"); ok(await ev("document.querySelectorAll('.mem li').length") === 4, "cuatro personas sin internet"); for (const i of [0, 1, 2]) await a("pay:p" + i);
await a("close"); await tap("dialog .yes"); ok(await ev("(({ out, pays, round }) => round === 1 && out[0].a === 1500 && pays.length === 3)(JSON.parse(localStorage['cuchubal.v2']).groups[0])"), "la entrega queda anotada con el dinero que había");
await wait(500); ok(await ev("!!document.querySelector('#cv')"), "la imagen queda lista para el grupo"); await a("share"); await wait(4000); console.log(bad ? "FALLÓ" : "TODO BIEN"); process.exit(bad ? 1 : 0);
