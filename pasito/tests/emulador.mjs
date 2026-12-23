// Controla la app instalada por el puerto de depuración del WebView (sin librerías).
import { execSync } from "child_process";
const l = await (await fetch("http://localhost:9333/json")).json(), ws = new WebSocket(l.find(x => x.type === "page").webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const wait = ms => new Promise(r => setTimeout(r, ms));
const ev = x => new Promise((res, rej) => { const i = ++id, h = m => { const d = JSON.parse(m.data); if (d.id !== i) return; ws.removeEventListener("message", h); d.result?.exceptionDetails ? rej(new Error(JSON.stringify(d.result.exceptionDetails.exception))) : res(d.result.result.value); }; ws.addEventListener("message", h); ws.send(JSON.stringify({ id: i, method: "Runtime.evaluate", params: { expression: x, awaitPromise: true, returnByValue: true } })); });
const tap = async a => { if (!await ev(`(()=>{const e=document.querySelector('[data-a="${a}"]');e?.click();return !!e})()`)) throw new Error("no está " + a); await wait(350); };
const ok = (c, m) => { console.log(c ? "✓" : "✗", m); if (!c) process.exitCode = 1; bad ||= !c; }; let bad = false;
// Botón atrás del teléfono: el emulador es lento, así que se espera hasta 10 s.
const atras = async x => { await ev("window.__b=0;capacitorExports.registerPlugin('App').addListener('backButton',()=>{window.__b++}).then(()=>1)"); execSync("adb shell input keyevent 4"); for (let i = 0; i < 20 && !await ev(x); i++) await wait(500); console.log("  atrás recibido:", await ev("window.__b"), execSync("adb shell dumpsys window | grep mCurrentFocus || true").toString().trim()); return ev(x); };
ok(await ev("Capacitor.isNativePlatform()"), "nativo");
if (process.argv[2] === "anuncio") {
  // Dos días de uso previos y el teléfono con internet: al terminar debe salir el anuncio de prueba.
  await ev("(()=>{const S=JSON.parse(localStorage['pasito.v1']),d=S.log[0].d;S.log=[{...S.log[0],d:d-2},{...S.log[0],d:d-1}];S.plans={};localStorage['pasito.v1']=JSON.stringify(S);location.reload()})()"); await wait(3000);
  await ev("(()=>{window.__ad=[];const A=capacitorExports.registerPlugin('AdMob');for(const n of ['Loaded','FailedToLoad','Showed','FailedToShow','Dismissed'])A.addListener('interstitialAd'+n,x=>__ad.push(n+' '+JSON.stringify(x||'')))})()");
  await ev("document.querySelector('.hero .go').click()"); await wait(400); await tap("rate");
  ok(await ev("__ad.length") === 0, "nada de anuncios durante la actividad");
  await tap("res:2"); for (let i = 0; i < 40 && !(await ev("__ad.length")); i++) await wait(1000);
  console.log("  eventos:", await ev("__ad.join(' | ')")); await tap("tejer"); await tap("fin"); await wait(4000);
  console.log("  eventos:", await ev("__ad.join(' | ')")); ok(await ev("__ad.some(x=>x.startsWith('Showed'))"), "anuncio de prueba al terminar"); ok(await ev("JSON.parse(localStorage['pasito.v1']).adDay>0"), "cuenta como el único del día");
  console.log(bad ? "FALLÓ" : "TODO BIEN"); process.exit();
}
await tap("como"); await tap("flow"); await tap("age:36"); await tap("prio:len"); await tap("fnext");
ok(await ev("!!document.querySelector('.hero h1')"), "plan de hoy sin internet");
await ev("document.querySelector('.hero .go').click()"); await wait(300); ok(await ev("document.querySelectorAll('.steps li').length") === 3, "tres pasos");
ok(await atras("!!document.querySelector('.hero')"), "botón atrás del teléfono: vuelve a hoy sin cerrar la app");
await ev("document.querySelector('.hero .go').click()"); await wait(300); await tap("inicio"); ok(await atras("!document.querySelector('dialog')&&document.querySelectorAll('.steps li').length===3"), "atrás cierra solo la pregunta"); await tap("speak"); await wait(800); console.log("  voz:", await ev("Capacitor.isPluginAvailable('TextToSpeech')"));
await tap("rate"); await tap("res:2"); await tap("sign:look"); if (process.argv[2] !== "anuncio") ok(await ev("JSON.parse(localStorage['pasito.v1']).log.length") === 1, "actividad guardada"); await tap("tejer"); await tap("fin");
await tap("q:easy:5"); await tap("q:use:5"); await tap("when:night"); await wait(1500); const pend = () => ev("capacitorExports.registerPlugin('LocalNotifications').getPending().then(r=>r.notifications.map(n=>n.id))"); const n1 = await pend(); ok(n1.filter(i => i < 100).length >= 6, "recordatorios diarios: " + n1.length);
await tap("tab:mas"); await tap("vac"); await ev("(()=>{const e=document.getElementById('bd');const d=new Date();d.setFullYear(d.getFullYear()-1);d.setMonth(d.getMonth()-1);e.value=d.toISOString().slice(0,10);e.dispatchEvent(new Event('change',{bubbles:true}))})()"); await wait(400); await tap("vacrem"); await wait(1500);
const n2 = await pend(); ok(n2.filter(i => i >= 100).length >= 6, "avisos de vacunas: " + n2.filter(i => i >= 100).length); ok(n2.filter(i => i < 100).length >= 6, "los diarios siguen");
console.log(bad ? "FALLÓ" : "TODO BIEN"); process.exit();
