// Controla la app instalada por el puerto de depuración del WebView (sin librerías). Con "anuncio" prueba la versión con AdMob.
const l = await (await fetch("http://localhost:9333/json")).json(), ws = new WebSocket(l.find(x => x.type === "page").webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0, mal = false; const wait = ms => new Promise(r => setTimeout(r, ms));
const ev = x => new Promise((res, rej) => { const i = ++id, h = m => { const d = JSON.parse(m.data); if (d.id !== i) return; ws.removeEventListener("message", h); d.result?.exceptionDetails ? rej(new Error(JSON.stringify(d.result.exceptionDetails.exception))) : res(d.result.result.value); }; ws.addEventListener("message", h); ws.send(JSON.stringify({ id: i, method: "Runtime.evaluate", params: { expression: x, awaitPromise: true, returnByValue: true } })); });
const hay = a => ev(`!!document.querySelector('[data-a^="${a}"]')`), tap = async a => { if (!await ev(`(()=>{const e=document.querySelector('[data-a^="${a}"]');e?.click();return !!e})()`)) throw new Error("no está " + a); await wait(350); };
const ok = (c, m) => { console.log(c ? "✓" : "✗", m); mal ||= !c; };
const minuto = async () => { await tap("paso"); await tap("bol:1"); await tap("bsig"); while (await hay("pal:")) { await tap("pal:"); await tap("palsig"); } await tap("listo"); };
const llenar = "(()=>{bd.value=17;bm.value=5;by.value=1998;nom.value='Andrea'})()";
ok(await ev("Capacitor.isNativePlatform()"), "app nativa"); await wait(500);
await ev("document.querySelector('[data-a=fecha]').click()"); await wait(300); await ev(llenar); await tap("entrar"); ok(await ev("!!document.querySelector('[data-aha]')"), "primero dice quién soy"); await tap("soyok"); ok(await ev("!!document.querySelector('.num')"), "lectura de hoy tras un toque");
if (process.argv[2] !== "anuncio") {
  ok(!(await ev("Capacitor.isPluginAvailable('AdMob')")), "sin AdMob en el primer lanzamiento");
  await minuto(); ok(await ev("JSON.parse(localStorage['onda.v1']).racha.n") === 1, "racha empieza"); await tap("cerrar");
  await tap("tab:yo"); await tap("avisar"); await wait(1500); ok(await ev("document.visibilityState") === "visible" && await ev("JSON.parse(localStorage['onda.v1']).avisa") === true, "activar avisos no saca de la app");
  const n = await ev("capacitorExports.registerPlugin('LocalNotifications').getPending().then(r=>r.notifications.map(n=>n.title+' / '+n.body))"); ok(n.length >= 13, "avisos programados: " + n.length + " · " + n[0]);
  ok(await ev("capacitorExports.registerPlugin('Onda').fijar().then(r=>typeof r.ok)") === "boolean", "pide poner el widget"); await wait(1500);
} else {
  // El primer día no hay anuncios; se simula que la persona empezó hace dos días.
  await ev("(()=>{const D=JSON.parse(localStorage['onda.v1']);D.primero-=2;localStorage['onda.v1']=JSON.stringify(D);location.reload()})()"); await wait(3000);
  await ev("(()=>{window.__ad=[];const A=capacitorExports.registerPlugin('AdMob');for(const n of ['Loaded','FailedToLoad','Showed','FailedToShow','Dismissed'])A.addListener('interstitialAd'+n,x=>__ad.push(n+' '+JSON.stringify(x||'')))})()");
  await minuto(); for (let i = 0; i < 30; i++) await wait(1000);
  ok(!(await ev("__ad.some(x=>x.startsWith('Showed'))")), "ningún anuncio durante el minuto"); await tap("cerrar"); await wait(5000);
  console.log("  eventos:", await ev("__ad.join(' | ')")); ok(await ev("__ad.some(x=>x.startsWith('Showed'))"), "anuncio de prueba al terminar"); ok(await ev("JSON.parse(localStorage['onda.v1']).ad?.n") === 1, "cuenta uno");
}
console.log(mal ? "FALLÓ" : "TODO BIEN"); process.exit();
