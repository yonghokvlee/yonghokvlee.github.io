// Controla la app instalada por el puerto de depuración del WebView (sin librerías): una lección entera, voz, avisos y botón atrás.
import { execSync } from "child_process"; import fs from "fs";
const l = await (await fetch("http://localhost:9333/json")).json(), ws = new WebSocket(l.find(x => x.type === "page").webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; });
let id = 0, mal = false; const espera = ms => new Promise(r => setTimeout(r, ms));
const ev = x => new Promise((res, rej) => { const i = ++id, h = m => { const d = JSON.parse(m.data); if (d.id !== i) return; ws.removeEventListener("message", h); d.result?.exceptionDetails ? rej(new Error(JSON.stringify(d.result.exceptionDetails.exception))) : res(d.result.result.value); }; ws.addEventListener("message", h); ws.send(JSON.stringify({ id: i, method: "Runtime.evaluate", params: { expression: x, awaitPromise: true, returnByValue: true } })); });
const ok = (c, m) => { console.log(c ? "✓" : "✗", m); if (!c) mal = true; }, toca = async a => { if (!await ev(`(()=>{const e=document.querySelector('[data-a="${a}"]');e?.click();return !!e})()`)) throw new Error("no está " + a); await espera(350); };
const foto = n => fs.writeFileSync(`pruebas/${n}.png`, execSync("adb exec-out screencap -p", { maxBuffer: 5e7 })), adb = c => execSync("adb shell " + c);
ok(await ev("Capacitor.isNativePlatform()"), "nativa");
ok(await ev("Capacitor.isPluginAvailable('Haptics')&&(globalThis.capacitorExports||Capacitor).registerPlugin('Haptics').impact({style:'LIGHT'}).then(()=>true)"), "vibración");
for (let i = 0; i < 20 && !await ev("document.querySelectorAll('.actor img').length>1 && [...document.querySelectorAll('.actor img')].every(i=>i.naturalWidth)"); i++) await espera(300); // el dibujo cambia cada 2,4 s
ok(await ev("[...document.querySelectorAll('.actor img')].length>1 && [...document.querySelectorAll('.actor img')].every(i=>i.naturalWidth)"), "portada con dibujos");
console.log("  WebView:", await ev("navigator.userAgent.match(/Chrome\\/\\S+/)[0]"));
const clic = async (q, ms = 350) => { if (!await ev(`(()=>{const e=document.querySelector(${JSON.stringify(q)});e?.click();return !!e})()`)) throw new Error("no está " + q); await espera(ms); };
await clic(".cubierta .gran", 900); foto("fiesta"); for (let n = 0, z; n < 60 && (z = await ev("document.querySelector('.final')?null:LEO.J.estado")); n++) { // una fiesta entera, con la voz y los tiempos de verdad
  if (await ev("!!document.querySelector('.festejo:not(.final)')")) { await espera(1000); await clic(".otra", 700); continue; }
  if (["carta", "reparte", "parejas"].includes(z.tipo)) { if (z.fase === "libre" && z.par === "traza") await ev("(()=>{const s=document.querySelector('.trazo'),T=s.puntos();s.setPointerCapture=()=>{};for(const q of T){const d=(t,[x,y])=>s.dispatchEvent(new PointerEvent(t,{clientX:x,clientY:y,pointerId:1,bubbles:true}));d('pointerdown',q[0]);q.forEach(p=>d('pointermove',p));d('pointerup',q.at(-1));}})()"); else if (z.fase === "libre" && z.par) { if (z.tipo === "reparte") { await clic(`[data-c="${z.par[0]}"]`); await clic(`[data-q="${z.par[1]}"]`); } else for (const k of z.par) await clic(`[data-k="${k}"]`, 400); } else if (z.fase === "libre" && z.va >= 0) await clic(`[data-i="${z.va}"]`); await espera(400); continue; }
  if (["lee", "nombra", "lista", "frase", "regalo", "regalo2"].includes(z.tipo) && z.honor) { await espera(600); for (let i = 0; i < 60 && await ev(`!document.querySelector('.final')&&LEO.J.estado.hallados===${z.hallados}?1:0`); i++) { await ev("LEO.J.estado.fase==='libre'&&LEO.J.estado.va>=0&&document.querySelector(`[data-i=\"${LEO.J.estado.va}\"]`)?.click()"); await espera(500); } for (let i = 0; i < 80 && !await ev("!!document.querySelector('.final')||LEO.J.estado.fase==='libre'"); i++) await espera(250); continue; }
  if (z.tipo === "libre") { await clic("[data-s=c]", 300); await clic("[data-s=d]", 400); await clic(".vano"); for (let i = 0; i < 80 && !await ev("!!document.querySelector('.final')||LEO.J.estado.fase==='libre'"); i++) await espera(250); await espera(300); continue; }
  const m = z.honor || { c: z.vivos.length ? "pa" : z.g.c, d: z.vivos.length ? "to" : z.g.d }; for (const k of ["c", "d", "c", "d"]) for (let i = 0; i < 12 && await ev(`LEO.J.estado.g.${k}`) !== m[k]; i++) await clic(`[data-s=${k}]`, 120); await clic(".vano"); for (let i = 0; i < 80 && !await ev("!!document.querySelector('.final')||LEO.J.estado.fase==='libre'"); i++) await espera(250); await espera(300); }
ok(await ev("!!document.querySelector('.final')"), "la fiesta llega al final"); foto("festejo"); await clic(".sale-f"); await clic("[data-v=letras]", 500); await clic(`[data-a="abre:${await ev("LEO.P.n")}"]`, 500); foto("adulto"); await toca("casa"); await espera(300); await toca("leer");
ok(await ev("new Promise(r=>{const a=new Audio('voz/w-mam_e1.mp3');a.onended=()=>r(true);a.onerror=()=>r(false);a.play().catch(()=>r(false));setTimeout(()=>r(false),6000)})"), "la voz suena sin internet");
const vistos = new Set();
for (let n = 0; n < 60; n++) {
  const e = await ev("LEO.P.v==='leccion'?{...LEO.L.ej[LEO.L.i],i:LEO.L.i}:null"); if (!e) break; if (!vistos.has(e.tipo)) { vistos.add(e.tipo); foto("ej-" + e.tipo); }
  if (e.tipo === "conoce") { for (const s of e.sil) await toca("sil:" + s); await toca("sigue"); }
  else if (e.tipo === "oye") await toca("op:" + e.r);
  else if (e.tipo === "arma") for (const s of e.p.s) await toca("pon:" + await ev(`LEO.L.ej[LEO.L.i].op.findIndex((o,i)=>!LEO.L.usadas.has(i)&&o===${JSON.stringify(s)})`));
  else if (e.tipo === "haz") for (const r of e.r) await toca("mete:" + e.op.indexOf(r));
  else if (e.tipo === "cuento") { while (await ev(`LEO.L?.i===${e.i}&&LEO.P.v==='leccion'`)) await toca("sigue"); }
  else if (e.tipo === "traza") {
    const T = JSON.parse(await ev("JSON.stringify(document.querySelector('.trazo').puntos())"));
    await ev(`(()=>{const s=document.querySelector('.trazo'),T=${JSON.stringify(T)};s.setPointerCapture=()=>{};for(const q of T){const d=(t,[x,y])=>s.dispatchEvent(new PointerEvent(t,{clientX:x,clientY:y,pointerId:1,bubbles:true}));d('pointerdown',q[0]);q.forEach(p=>d('pointermove',p));d('pointerup',q.at(-1));}})()`); }
  else await toca("foto:" + e.op.indexOf(e.r));
  for (let k = 0; k < 40 && await ev(`LEO.P.v==='leccion'&&LEO.L.i===${e.i}`); k++) await espera(250);
}
ok(await ev("LEO.P.v") === "fin", "lección completa: " + [...vistos].join(", ")); foto("fin");
await toca("aviso:18"); await espera(1500); const pend = await ev("(globalThis.capacitorExports||Capacitor).registerPlugin('LocalNotifications').getPending().then(r=>r.notifications.length)").catch(e => e.message); ok(pend >= 6, "avisos programados: " + pend);
await toca("casa"); foto("casa"); await toca("libro"); await espera(700); adb("input keyevent 4"); for (let i = 0; i < 24 && await ev("LEO.P.v") !== "casa"; i++) await espera(250); if (await ev("LEO.P.v") !== "casa") { console.log("  quedó en:", await ev("LEO.P.v"), "| foco:", execSync("adb shell dumpsys window | grep mCurrentFocus || true").toString().trim()); foto("atras"); }
ok(await ev("LEO.P.v") === "casa", "el botón atrás vuelve a la casa");
ok(await ev("JSON.parse(localStorage['leo.v1']).ninos[0].s.leidas.length>0"), "avance guardado");
console.log(mal ? "FALLÓ" : "TODO BIEN"); process.exit();
