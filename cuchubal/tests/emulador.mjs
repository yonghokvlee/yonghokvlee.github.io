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
await tap("form .go"); ok(await ev("document.querySelector('[data-d=amount]').value") === "500", "leyó la cuota"); const boton = "document.querySelector('[data-a=draw]').textContent", antes = await ev(boton); await a("draw"); if (await ev("!!document.querySelector('dialog .go')")) await tap("dialog .go"); await wait(4000); ok(await ev(boton) !== antes, "el sorteo se hizo"); ok(await ev("document.querySelectorAll('.turns li:not(.tapado)').length") === 4, "sorteo");
await a("create"); await wait(1500); ok(await ev("!!document.querySelector('dialog')"), "ofrece avisos una vez"); await tap("dialog .go"); await wait(2500);
const n = await ev("capacitorExports.registerPlugin('LocalNotifications').getPending().then(r=>r.notifications.length)"); ok(n >= 7 && n <= 8, "avisos solo en días de cobro: " + n);
await a("group"); ok(await ev("document.querySelectorAll('.mem li').length") === 4, "cuatro personas sin internet"); for (const i of [0, 1, 2]) await a("pay:p" + i);
await a("close"); await tap("dialog .yes"); ok(await ev("(({ out, pays, round }) => round === 1 && out[0].a === 1500 && pays.length === 3)((() => { const l = ['a', 'b'].map(k => localStorage['cuchubal.' + k]).filter(Boolean).sort((x, y) => y.split('|')[1] - x.split('|')[1]); return JSON.parse(l[0].slice(l[0].indexOf('{'))); })().groups[0])"), "la entrega queda anotada con el dinero que había");
await wait(500); ok(await ev("!!document.querySelector('#cv')"), "la imagen queda lista para el grupo"); // El guardado: si se daña lo del WebView, vuelven los archivos; si se daña todo, lo dice y aparta el original.
const cuantos = "capacitorExports.registerPlugin('Filesystem').readdir({path:'datos',directory:'DATA'}).then(r=>r.files.map(f=>f.name).sort().join())";
const recarga = async () => { await ev("setTimeout(()=>location.reload(),50),1"); await wait(6000); };
ok(await ev(cuantos) === "0.json,1.json", "dos archivos en el teléfono: " + await ev(cuantos));
await ev("for(const k of ['cuchubal.a','cuchubal.b'])localStorage[k]=localStorage[k].slice(0,90);1"); await recarga();
ok(await ev("!document.querySelector('[data-a=rotoya]')&&document.querySelectorAll('.mem li').length>=4"), "con el WebView dañado, la cuenta vuelve de los archivos");
await a("send"); await a("group"); await a("pay:p3"); await wait(800);
await ev("(async()=>{for(const k of ['cuchubal.a','cuchubal.b'])localStorage[k]=localStorage[k].slice(0,Math.floor(localStorage[k].length*.97));const f=capacitorExports.registerPlugin('Filesystem');for(const i of [0,1]){const o={path:'datos/'+i+'.json',directory:'DATA',encoding:'utf8'};const d=(await f.readFile(o)).data;await f.writeFile({...o,data:d.slice(0,60)})}return 1})()"); await recarga();
ok(await ev("!!document.querySelector('[data-a=rotoya]')&&Object.keys(localStorage).some(k=>k.startsWith('cuchubal.roto.'))"), "con todo dañado avisa y aparta el original"); await a("rotoya");
ok(await ev("!!document.querySelector('[data-a=revisado]')"), "lo rescatado queda marcado"); await a("send"); await wait(500);
await a("share"); await wait(4000); console.log(bad ? "FALLÓ" : "TODO BIEN"); process.exit(bad ? 1 : 0);
