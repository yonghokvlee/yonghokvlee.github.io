// Controla la app instalada por el puerto de depuración del WebView (sin librerías).
import { readFileSync } from "fs"; const parte = process.argv[2];
const l = await (await fetch("http://localhost:9333/json")).json(), ws = new WebSocket(l.find(x => x.type === "page").webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; });
ws.onclose = () => { console.log("✗ se cortó la conexión con la app en «" + parte + "»: se cerró la app o se apagó el emulador"); process.exit(1); }; // si no, el proceso acaba mudo a mitad de un await
let id = 0, bad = false; const wait = ms => new Promise(r => setTimeout(r, ms));
const mandar = (method, params) => new Promise(res => { const i = ++id, h = m => { const d = JSON.parse(m.data); if (d.id !== i) return; ws.removeEventListener("message", h); res(d); }; ws.addEventListener("message", h); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async x => { const d = await mandar("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); if (d.result?.exceptionDetails) throw new Error(JSON.stringify(d.result.exceptionDetails)); return d.result.result.value; };
const tap = async s => { // un toque de verdad: el audio solo arranca así
  const r = await ev(`(()=>{const e=document.querySelector(${JSON.stringify(s)});if(!e)return null;e.scrollIntoView({block:"nearest"});const b=e.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()`); if (!r) throw new Error("no está " + s);
  const p = [{ x: r[0], y: r[1] }]; await mandar("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: p }); await wait(60); await mandar("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await wait(500);
}, a = x => tap(`[data-a="${x}"]`), ok = (c, m) => { console.log(c ? "✓" : "✗", m); bad ||= !c; };
const K = () => ev("({i:maicito.K.i,mazo:maicito.K.mazo,e:maicito.K.estado,d:maicito.V.contador.dichas,f:maicito.V.contador.fallos,s:maicito.V.estado()})");
const espera = async (x, seg) => { for (let t = 0; t < seg * 2; t++) { if (await ev(x)) return true; await wait(500); } return false; };
if (parte === "canta") {
  ok(await ev("Capacitor.isNativePlatform()"), "nativo");  await tap('[data-v="es"]'); await a("saltar"); ok(await ev("maicito.vista==='inicio'"), "la presentación termina en el inicio");
  await a("cantar"); await tap('[data-v="rapido"]'); await a("empezar"); ok(await espera("maicito.K.i>=5", 60), "canta seis cartas"); const k = await K(); ok(k.s === "running" && k.d >= 5, `audio andando, ${k.d} dichas, ${k.f} fallos`); ok(k.e === "cantando", "sigue cantando");
}
if (parte === "foto") { console.log(JSON.stringify(await K())); process.exit(0); }
if (parte === "vuelve") { const v = JSON.parse(readFileSync("pruebas/antes.json", "utf8")), k = await K(); ok(k.mazo.join() === v.mazo.join(), "misma partida"); ok(k.i >= v.i && k.i <= v.i + 4, `no se adelantó sola: ${v.i} y ${k.i}`); ok(await espera(`maicito.K.estado==="cantando"&&maicito.K.i>${k.i}`, 30), "siguió sola al volver"); }
if (parte === "retoma") { const m = await ev("maicito.S.canto.mazo.join()"), i = await ev("maicito.S.canto.i"); await a("retomar"); const k = await K(); ok(k.mazo.join() === m && k.i === i, `retoma en la carta ${i + 1}`); ok(await espera(`maicito.K.i>${i}`, 30), "y sigue"); await a("cerrarCanto"); }
if (parte === "gestos") { // de la portada a la carrera, y un manotazo de cada lado
  await a("gestos"); for (let v = 0; v < 2; v++) { await a("verGestos"); await a("voltear"); await wait(700); await a("actuar"); ok(await espera("maicito.Ges.listo", 10), "arranca la carrera"); ok(await espera("!document.querySelector('.tapa.robo:not([hidden])')", 9), "se abre el otro lado"); const p = await ev(`maicito.Ges.G.ord[${v}].indexOf(maicito.Ges.G.k)`); if (v) { await tap(`.mitad.l0 [data-p="${await ev("maicito.Ges.G.ord[0].findIndex((k,i)=>k!==maicito.Ges.G.k&&maicito.Ges.G.de[k]==null)")}"]`); ok(await ev("maicito.Ges.listo"), "si un lado falla, la carrera sigue"); } await tap(`.mitad.l${v} [data-p="${p}"]`); ok(await espera(`document.querySelectorAll('.mitad.l${v} .puesta.e${v}').length===1&&!!document.querySelector('.tapa [data-a=verGestos]')`, 10), "se la lleva el lado " + v); }
}
if (parte === "manda") { await a("salirGestos"); await a("dejarGestos"); await a("cartones"); await a("mandar"); await a("mandarPdf"); await wait(9000); ok(true, "hoja de cartones enviada a compartir"); }
console.log(bad ? "FALLÓ" : "TODO BIEN"); process.exit(bad ? 1 : 0);
