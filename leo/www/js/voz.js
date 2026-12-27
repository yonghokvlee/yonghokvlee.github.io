// Voz grabada (mp3 dentro de la app) y sonidos cortos. Cambiar una voz = cambiar su mp3 en voz/.
import { clave } from "./datos.js";
// Con la voz apagada todo dura lo mismo, pero no suena: así el juego no se adelanta.
let sorda = false; try { sorda = localStorage["leo.mudo"] === "1"; } catch { /* sin memoria */ }
// una sola vez, aunque esté apagada: lo pide quien toca lo escrito; lo demás sigue callado
export const unaVez = f => { if (!sorda) return f(); sorda = false; try { return f(); } finally { sorda = true; } };
export const muda = () => sorda, enmudece = x => { sorda = x; try { localStorage["leo.mudo"] = x ? "1" : ""; } catch { /* sin memoria */ } };
let turno = 0, actual = null, ctx = null; export const registro = []; // registro: para las pruebas
const ruta = k => { const f = (k[0] === "s" ? "s-" : k[0] === "w" ? "w-" : "f-") + clave(k.slice(2)); return globalThis.LEO_VOZ ? "data:audio/mpeg;base64," + globalThis.LEO_VOZ[f] : `voz/${f}.mp3`; };
export function calla() { turno++; if (actual) { actual.pause(); actual = null; } }
// Dice una lista seguida; devuelve true si terminó sin que otra voz la cortara.
export async function di(...ks) {
  calla(); const t = turno; if (globalThis.LEO_ESPERA) { await globalThis.LEO_ESPERA; if (t !== turno) return false; } // solo en la demostración: los audios llegan juntos después de la portada
  for (const k of ks) { if (typeof k === "number") { await new Promise(r => setTimeout(r, k)); if (t !== turno) return false; continue; }
    registro.push(k); const a = actual = new Audio(ruta(k)); a.muted = sorda;
    await new Promise(r => { a.onended = a.onerror = r; a.onpause = () => r(); a.play().catch(r); setTimeout(r, 7000); });
    if (t !== turno) return false; }
  return true;
}
// Ruidos cómicos para las escenas, hechos al vuelo.
export function ruido(m) {
  if (sorda) return;
  try { ctx ||= new (globalThis.AudioContext || globalThis.webkitAudioContext)(); ctx.resume?.(); const t = ctx.currentTime, toca = (tipo, a, b, ini, dur, v = .14) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(a, t + ini); o.frequency.exponentialRampToValueAtTime(b, t + ini + dur); g.gain.setValueAtTime(v, t + ini); g.gain.exponentialRampToValueAtTime(.0001, t + ini + dur); o.connect(g).connect(ctx.destination); o.start(t + ini); o.stop(t + ini + dur); };
    if (m === "pop") toca("sine", 320, 760, 0, .09); else if (m === "brinca") [0, .38, .7].forEach((x, i) => toca("sine", 180, 520 - i * 90, x, .26)); else if (m === "rueda") for (let i = 0; i < 9; i++) toca("sawtooth", 95 + i * 9, 70, i * .12, .1, .05); else if (m === "moja") { toca("sine", 900, 160, .3, .3); for (let i = 0; i < 5; i++) toca("sine", 500 + i * 130, 900 + i * 120, .55 + i * .09, .07, .08); } else if (m === "come") [.1, .4, .7].forEach(x => toca("square", 160, 60, x, .12, .07));
  } catch { /* sin sonido */ }
}
export function tono(bien) {
  if (sorda) return;
  try { ctx ||= new (globalThis.AudioContext || globalThis.webkitAudioContext)(); ctx.resume?.(); const t = ctx.currentTime;
    (bien ? [523, 784] : [220]).forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "triangle"; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + i * .09); g.gain.exponentialRampToValueAtTime(.16, t + i * .09 + .02); g.gain.exponentialRampToValueAtTime(.0001, t + i * .09 + .22); o.connect(g).connect(ctx.destination); o.start(t + i * .09); o.stop(t + i * .09 + .24); });
  } catch { /* sin sonido */ }
}
