// Controla la app instalada por el puerto de depuración del WebView (sin librerías).
const l = await (await fetch("http://localhost:9333/json")).json(), ws = new WebSocket(l.find(x => x.type === "page").webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; });
let id = 0, bad = false; const wait = ms => new Promise(r => setTimeout(r, ms));
const ev = x => new Promise((res, rej) => { const i = ++id, h = m => { const d = JSON.parse(m.data); if (d.id !== i) return; ws.removeEventListener("message", h); d.result?.exceptionDetails ? rej(new Error(JSON.stringify(d.result.exceptionDetails))) : res(d.result.result.value); }; ws.addEventListener("message", h); ws.send(JSON.stringify({ id: i, method: "Runtime.evaluate", params: { expression: x, awaitPromise: true, returnByValue: true } })); });
const tap = async s => { if (!await ev(`(()=>{const e=document.querySelector(${JSON.stringify(s)});e?.click();return !!e})()`)) throw new Error("no está " + s); await wait(400); }, a = x => tap(`[data-a="${x}"]`);
const ok = (c, m) => { console.log(c ? "✓" : "✗", m); bad ||= !c; };
ok(await ev("Capacitor.isNativePlatform()"), "nativo");
if (await ev("!!document.querySelector('[data-a=\"lang:es\"]')")) await a("lang:es");
if (await ev("!!document.querySelector('[data-a=hola2]')")) { ok(true, "presentación la primera vez"); await a("hola2"); }
await a("new"); await ev(`(()=>{const f=document.querySelector("form");f.name.value;f.elements.name.value="Oficina";f.elements.amount.value="500";f.elements.who.value="Ana 5555 1234\\nLuis\\nMarta\\nDon Beto"})()`);
await tap("form .go"); await a("raffle"); await a("create"); ok(await ev("!!document.querySelector('[data-aviso]')"), "ofrece avisos una vez"); await tap("[data-aviso] .go"); await wait(2500); ok(await ev("document.querySelectorAll('.mem li').length") === 4, "cuatro personas sin internet");
const n = await ev("capacitorExports.registerPlugin('LocalNotifications').getPending().then(r=>r.notifications.length)"); ok(n >= 7 && n <= 8, "avisos solo en días de cobro: " + n);
await a("payall"); await a("close"); await tap('dialog button[value="1"]'); await wait(600); ok(await ev("!!document.querySelector('[data-entrega]')"), "celebra la entrega"); await tap("[data-entrega] .link"); await wait(400);
await a("mio"); await ev(`(()=>{const s=document.querySelector("[data-c=me]");s.value="m3";s.dispatchEvent(new Event("change",{bubbles:true}))})()`); await tap('main [data-a="group"]'); ok(await ev("!!document.querySelector('[data-falta]')"), "cuenta los días para su turno");
await a("pay:m0"); await a("share"); await wait(4000); console.log(bad ? "FALLÓ" : "TODO BIEN"); process.exit(bad ? 1 : 0);
