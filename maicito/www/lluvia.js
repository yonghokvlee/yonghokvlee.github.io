// Lluvia de maíz al ganar. Usa canvas-confetti (ISC, github.com/catdad/canvas-confetti) con granos dibujados aquí.
import confetti from "./terceros/confetti.js";
let grano = null;
export function lluvia() {
  grano ??= confetti.shapeFromPath({ path: "M5 0C8.2 0 10 3 9.6 6C9.2 9.4 7 11 5 11C3 11 .8 9.4 .4 6C0 3 1.8 0 5 0Z" });
  const o = { shapes: [grano], colors: ["#EDBB45", "#F6D57E", "#D2922A", "#A9601F"], scalar: 1.5, gravity: 1.25, ticks: 170, spread: 62, startVelocity: 46, disableForReducedMotion: true, zIndex: 10 };
  confetti({ ...o, particleCount: 38, angle: 62, origin: { x: 0, y: .75 } }); confetti({ ...o, particleCount: 38, angle: 118, origin: { x: 1, y: .75 } });
}
export const escampa = () => confetti.reset();
