// El instructivo de Ajustes: los dibujos con las mismas piezas del juego. Caja de 120 x 88.
import { hebra, encima, boton, carrete, gata, alfiler, tono, lazo, tijeras, corteAqui, ovillo } from './pintura.js';
import { dibujo } from './lana.js';

const W = 12, N = 40;
/** Un hilo suave entre dos puntos, con panza `c`. */
const hilo = (x0, y0, x1, y1, c = 5) => Array.from({ length: N + 1 }, (_, i) => { const u = i / N, l = Math.hypot(x1 - x0, y1 - y0), d = Math.sin(u * Math.PI * 2) * c; return [x0 + (x1 - x0) * u - ((y1 - y0) / l) * d, y0 + (y1 - y0) * u + ((x1 - x0) / l) * d]; });
const pinta = (g, p, c, a = 0) => { hebra(g, p, a, N, tono(c), W, { sombra: [1, 2.5] }); boton(g, ...p[N], 6, c); };
/** Dónde queda tapado `b` por `a`: la muestra de `a` más cercana a `b`. */
const cruce = (a, b) => { let m = 1e9, k = 0; a.forEach((p, i) => b.forEach((q) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < m) { m = d; k = i; } })); return k; };
const sobre = (g, a, b, c) => { pinta(g, a, c); encima(g, a, cruce(a, b), 4, 0, tono(c), W); };
function dedo(g, x, y) {
  g.save(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 11, 0, 7); g.stroke(); g.translate(x, y); g.rotate(-0.35); g.lineJoin = 'round'; g.fillStyle = '#fff'; g.strokeStyle = '#4b2f5c'; g.lineWidth = 2;
  g.beginPath(); g.roundRect(-4, 0, 8, 20, 4); g.stroke(); g.fill(); g.beginPath(); g.roundRect(-5, 14, 19, 17, 6); g.stroke(); g.fill(); g.beginPath(); g.roundRect(-3, 8, 6, 14, 3); g.fill(); g.restore();
}
function aguja(g, x, y, rota) {
  g.save(); g.translate(x, y); g.fillStyle = '#8a5cc0'; const mitad = (a, b) => { g.save(); g.beginPath(); g.rect(-20, a, 40, b); g.clip(); g.beginPath(); g.moveTo(-4, -26); g.quadraticCurveTo(0, -36, 4, -26); g.lineTo(0.8, 30); g.lineTo(-0.8, 30); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, -23, 1.2, 4.5, 0, 0, 7); g.fill(); g.restore(); };
  if (rota) { g.globalAlpha = 0.6; g.save(); g.translate(-3, -3); g.rotate(-0.3); mitad(-40, 40); g.restore(); g.translate(3, 5); g.rotate(0.25); mitad(0, 40); } else mitad(-40, 80); g.restore();
}
export const GUIA = [
  (g) => { pinta(g, hilo(10, 30, 66, 24), 1); carrete(g, 94, 46, 56, 1, 0.8); dedo(g, 34, 34); },
  (g) => { const a = hilo(12, 48, 108, 42), b = hilo(56, 8, 64, 78, 4); pinta(g, a, 5); sobre(g, b, a, 0); },
  (g) => { carrete(g, 22, 45, 44, 0, 1); carrete(g, 60, 45, 44, 5, 0.6); carrete(g, 98, 45, 44, null, 0); },
  (g) => { const v = hilo(60, 8, 60, 72, 4), l = [[12, 22, 108, 20, 1], [12, 42, 108, 42, 3], [12, 62, 108, 60, 5]].map(([a, b, c, d, k]) => [hilo(a, b, c, d, 3), k]); l.forEach(([p, k]) => pinta(g, p, k)); pinta(g, v, 4); l.forEach(([p]) => encima(g, v, cruce(v, p), 4, 0, tono(4), W)); g.save(); g.lineJoin = 'round'; g.font = '700 27px Bola'; g.textAlign = 'center'; g.lineWidth = 7; g.strokeStyle = '#4b2f5c'; g.fillStyle = '#ffe27a'; g.strokeText('4', 98, 84); g.fillText('4', 98, 84); g.restore(); },
  (g) => { aguja(g, 34, 46); aguja(g, 60, 46); aguja(g, 88, 46, true); },
  (g) => { pinta(g, hilo(8, 30, 74, 26, 3), 4); gata(g, 40, 24, { e: 0.62 }); const p = hilo(44, 70, 110, 62, 3); pinta(g, p, 3); alfiler(g, p[18][0], p[18][1], 0, 7); },
  (g) => { const p = hilo(10, 52, 110, 40, 8); pinta(g, p, 8); g.fillStyle = '#4C586D'; g.beginPath(); g.arc(p[20][0], p[20][1], 15, 0, 7); g.fill(); g.strokeStyle = '#F3EEE2'; g.lineWidth = 1.6; g.setLineDash([3, 2.4]); g.beginPath(); g.arc(p[20][0], p[20][1], 12, 0, 7); g.stroke(); g.setLineDash([]); g.fillStyle = '#fff'; g.font = '700 20px Bola'; g.textAlign = 'center'; g.fillText('?', p[20][0], p[20][1] + 7); },
  (g) => { pinta(g, hilo(30, 44, 108, 70), 10); const d = dibujo('d-globo'); if (d) g.drawImage(d, 2, -3, 54, 54); },
  (g) => { pinta(g, hilo(12, 26, 92, 54), 3); g.save(); g.translate(94, 52); g.rotate(-0.2); carrete(g, 0, 0, 42, null, 0); g.restore(); },
  (g) => { pinta(g, hilo(34, 24, 110, 16, 3), 5); pinta(g, hilo(34, 66, 110, 72, 3), 0); lazo(g, [34, 24], [34, 66], 0.9); },
  (g) => { pinta(g, hilo(12, 30, 108, 58, 8), 9); },
  (g) => { const b = hilo(12, 66, 110, 58, 4); pinta(g, b, 3); corteAqui(g, b[16], b); pinta(g, hilo(8, 18, 88, 28, 3), 5); tijeras(g, 92, 30, 42, 0.5); },
  (g) => { pinta(g, hilo(26, 16, 110, 22, 3), 4); pinta(g, hilo(30, 44, 108, 46, 3), 4); pinta(g, hilo(14, 74, 112, 72, 3), 4); ovillo(g, 26, 44, 16, tono(4)); },
];
export function dibujarGuia(hoja, dpr) { hoja.querySelectorAll('canvas[data-g]').forEach((c) => { c.width = 120 * dpr; c.height = 88 * dpr; const g = c.getContext('2d'); g.scale(dpr, dpr); g.imageSmoothingQuality = 'high'; GUIA[c.dataset.g](g); }); }
