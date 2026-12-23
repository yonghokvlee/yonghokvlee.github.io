// Voz grabada (mp3 dentro de la app) y sonidos cortos. Cambiar una voz = cambiar su mp3 en voz/.
import { clave } from "./datos.js";
let turno = 0, actual = null, ctx = null; export const registro = []; // registro: para las pruebas
const ruta = k => { const f = (k[0] === "s" ? "s-" : k[0] === "w" ? "w-" : "f-") + clave(k.slice(2)); return globalThis.LEO_VOZ ? "data:audio/mpeg;base64," + globalThis.LEO_VOZ[f] : `voz/${f}.mp3`; };
export function calla() { turno++; if (actual) { actual.pause(); actual = null; } }
// Dice una lista seguida; devuelve true si terminó sin que otra voz la cortara.
export async function di(...ks) {
  calla(); const t = turno;
  for (const k of ks) { if (typeof k === "number") { await new Promise(r => setTimeout(r, k)); if (t !== turno) return false; continue; }
    registro.push(k); const a = actual = new Audio(ruta(k));
    await new Promise(r => { a.onended = a.onerror = r; a.onpause = () => r(); a.play().catch(r); setTimeout(r, 7000); });
    if (t !== turno) return false; }
  return true;
}
export function tono(bien) {
  try { ctx ||= new (globalThis.AudioContext || globalThis.webkitAudioContext)(); ctx.resume?.(); const t = ctx.currentTime;
    (bien ? [523, 784] : [220]).forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "triangle"; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + i * .09); g.gain.exponentialRampToValueAtTime(.16, t + i * .09 + .02); g.gain.exponentialRampToValueAtTime(.0001, t + i * .09 + .22); o.connect(g).connect(ctx.destination); o.start(t + i * .09); o.stop(t + i * .09 + .24); });
  } catch { /* sin sonido */ }
}
