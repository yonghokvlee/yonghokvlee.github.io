// Vibración corta que acompaña a los golpes del juego. Se apaga en la pausa.
import { G } from './guardar.js';
const FUERZA = {
  agarre: 8, vuelo: 14, zas: 30, golpe: 55, puaj: 45, rompe: 28, resorte: 24, frenesi: [18, 40, 18, 40, 30], rayo: 60, collar: [20, 40, 35], pinataGolpe: 32, pinataRota: [45, 35, 25, 35, 60],
  dulce: 7, jefeGolpe: 60, atrapa: 40, hambre: 50, ultimoSalto: 60, completo: [25, 60, 25, 60, 70],
};
let hasta = 0, ultima = 0;
export function toque(tipo, v) {
  const q = FUERZA[tipo] ?? (tipo === 'aterriza' && v.vy > 850 ? 16 : 0); if (!q || !G.op.vibra || !navigator.vibrate) return;
  const f = Array.isArray(q) ? 99 : q, t = performance.now(); if (t < hasta && f <= ultima) return; // lo suave no tapa a lo fuerte
  ultima = f; hasta = t + (Array.isArray(q) ? q.reduce((a, b) => a + b, 0) : q) + 40; try { navigator.vibrate(q); } catch { /* sin motor */ }
}
