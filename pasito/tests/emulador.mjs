// Controla la app instalada por el puerto de depuración del WebView (sin librerías).
const l = await (await fetch("http://localhost:9333/json")).json(), ws = new WebSocket(l.find(x => x.type === "page").webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const wait = ms => new Promise(r => setTimeout(r, ms));
const ev = x => new Promise((res, rej) => { const i = ++id, h = m => { const d = JSON.parse(m.data); if (d.id !== i) return; ws.removeEventListener("message", h); d.result?.exceptionDetails ? rej(new Error(JSON.stringify(d.result.exceptionDetails.exception))) : res(d.result.result.value); }; ws.addEventListener("message", h); ws.send(JSON.stringify({ id: i, method: "Runtime.evaluate", params: { expression: x, awaitPromise: true, returnByValue: true } })); });
const tap = async a => { if (!await ev(`(()=>{const e=document.querySelector('[data-a="${a}"]');e?.click();return !!e})()`)) throw new Error("no está " + a); await wait(350); };
const ok = (c, m) => { console.log(c ? "✓" : "✗", m); if (!c) process.exitCode = 1; bad ||= !c; }; let bad = false;
ok(await ev("Capacitor.isNativePlatform()"), "nativo");
await tap("wait"); await wait(6500); await tap("trys:look"); await tap("flow"); await tap("age:36"); await tap("cond:delay"); for (const k of ["len:1", "soc:1", "aba:2", "mot:2", "auto:1"]) await tap("lv:" + k); await tap("prio:len"); await tap("fnext"); await tap("fnext"); await tap("when:bath"); await tap("finish");
ok(await ev("!!document.querySelector('.hero h1')"), "plan de hoy sin internet");
await ev("document.querySelector('.hero .go').click()"); await wait(300); ok(await ev("document.querySelectorAll('.steps li').length") === 3, "tres pasos"); await tap("speak"); await wait(800); console.log("  voz:", await ev("Capacitor.isPluginAvailable('TextToSpeech')"));
await tap("play"); await tap("rate"); await tap("res:2"); await tap("sign:look"); await tap("save"); ok(await ev("JSON.parse(localStorage['pasito.v1']).log.length") === 1, "actividad guardada"); await tap("tab:hoy");
await tap("tab:hijo"); await tap("remind"); await wait(1500); const pend = () => ev("capacitorExports.registerPlugin('LocalNotifications').getPending().then(r=>r.notifications.map(n=>n.id))"); const n1 = await pend(); ok(n1.filter(i => i < 100).length >= 6, "recordatorios diarios: " + n1.length);
await tap("vac"); await ev("(()=>{const e=document.getElementById('bd');const d=new Date();d.setFullYear(d.getFullYear()-1);d.setMonth(d.getMonth()-1);e.value=d.toISOString().slice(0,10);e.dispatchEvent(new Event('change',{bubbles:true}))})()"); await wait(400); await tap("vacrem"); await wait(1500);
const n2 = await pend(); ok(n2.filter(i => i >= 100).length >= 6, "avisos de vacunas: " + n2.filter(i => i >= 100).length); ok(n2.filter(i => i < 100).length >= 6, "los diarios siguen");
console.log(bad ? "FALLÓ" : "TODO BIEN"); process.exit();
