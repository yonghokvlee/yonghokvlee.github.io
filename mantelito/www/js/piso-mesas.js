// Cada mesa cambia una sola cosa. La primera está puesta para que el primer empujón ya bote una piedra.
import { R, nueva, borde, rrect, circulo, perfil, polar } from './piso-fisica.js';
const larga = rrect(3.9, 6.6, 1.3), T = (x, y, r = .95) => ({ x, y, r });
const BASE = [
  { id: 'primera', freno: .55, orilla: larga, yo: [[0, -2.4], [-2, -4], [2, -4]], el: [[0, 5.2], [-2.6, 4.4]], piedra: 'concha', tino: 0.2, madera: 0 },
  { id: 'larga', freno: .8, orilla: larga, yo: [[-1.3, -2.6], [1.3, -2.6], [-2.6, -4.2], [2.6, -4.2]], el: [[-1.3, 3.7], [.4, 4.3], [-1.3, 5.4], [2.6, 3.4], [2.2, 5.3]], piedra: 'concha', tino: 0.3, madera: 0 },
  { id: 'redonda', mas: 1, orilla: circulo(4.3, 0, 0, 72), yo: [[0, -1.7], [-1.9, -2.4], [1.9, -2.4], [0, -3.5]], el: [[0, 1.7], [-2.7, 1.5], [2.7, 1.5], [0, 3.5]], piedra: 'concha', tino: 0.36, madera: 1 },
  { id: 'taza', mas: 0, pasea: [2.1, 0, -2.1, 0], orilla: larga, tazas: [T(2.1, 0, 1.05)], yo: [[-2.4, -2.6], [2.4, -2.6], [0, -3.1], [0, -4.9]], el: [[-2.4, 2.6], [2.4, 2.6], [0, 3.1], [0, 4.9]], piedra: 'rosa', tino: 0.4, madera: 0 },
  { id: 'hoyo', mas: 0, orilla: rrect(4.3, 5.9, 2.6), hoyos: [circulo(1.45)], yo: [[-2.7, -1.6], [2.7, -1.6], [0, -2.9], [-1.7, -4], [1.7, -4]], el: [[-2.7, 1.6], [2.7, 1.6], [0, 2.9], [-1.7, 4], [1.7, 4]], piedra: 'rosa', tino: 0.18, madera: 1 },
  { id: 'grande', mas: 1, orilla: larga, yo: [[0, -2.2], [-2.2, -3], [2.2, -3], [-1.1, -4.7], [1.1, -4.7]], el: [[0, 2.4, 1.1], [-2.5, 4], [2.5, 4]], piedra: 'rosa', tino: 0.18, madera: 0 },
  { id: 'giratoria', mas: 1, orilla: circulo(4.45, 0, 0, 72), gira: { x: 0, y: 0, r: 2.7 }, yo: [[-1.2, -1.3], [1.2, -1.3], [-2.2, -3.1], [2.2, -3.1], [0, -3.6]], el: [[-1.2, 1.3], [1.2, 1.3], [-2.2, 3.1], [2.2, 3.1], [0, 3.6]], piedra: 'granito', tino: 0.09, madera: 1 },
  { id: 'puente', mas: 1, orilla: perfil(y => { const a = Math.sqrt(Math.max(0, 3.5 ** 2 - (Math.abs(y) - 3.1) ** 2)), t = Math.max(0, 1 - Math.abs(y) / 1.6); return Math.max(a, t > 0 ? 1.35 : 0); }, 6.6, 90), yo: [[0, -1.7], [-1.8, -2.6], [1.8, -2.6], [-1, -4.6], [1, -4.6]], el: [[0, 1.7], [-1.8, 2.6], [1.8, 2.6], [-1, 4.6], [1, 4.6]], piedra: 'granito', tino: 0.15, madera: 0 },
  { id: 'vidrio', mas: 1, orilla: rrect(4.2, 6.2, .9), freno: .45, vidrio: true, yo: [[-1.4, -2.4], [1.4, -2.4], [0, -3.9], [-2.7, -4.4], [2.7, -4.4]], el: [[-1.4, 2.4], [1.4, 2.4], [0, 3.9], [-2.7, 4.4], [2.7, 4.4]], piedra: 'granito', tino: 0.24, madera: 0 },
  { id: 'flor', mas: 2, orilla: polar(t => 4.02 + .62 * Math.abs(Math.cos(4 * t)) ** .7, 160), gira: { x: 0, y: 0, r: 3.1 }, yo: [[-1.6, -1.4], [1.6, -1.4], [0, -2.2], [-1.3, -3.2], [1.3, -3.2]], el: [[-1.6, 1.4], [1.6, 1.4], [0, 2.2], [-1.3, 3.2], [1.3, 3.2]], piedra: 'bruma', tino: 0.16, madera: 1 },
  { id: 'dosHoyos', mas: 1, orilla: larga, hoyos: [circulo(1.05, -1.9, 0), circulo(1.05, 1.9, 0)], yo: [[0, -1.9], [-2.4, -2.5], [2.4, -2.5], [-1.2, -4.2], [1.2, -4.2]], el: [[0, 1.9], [-2.4, 2.5], [2.4, 2.5], [-1.2, 4.2], [1.2, 4.2]], piedra: 'bruma', tino: 0.3, madera: 0 },
  { id: 'final', mas: 0, orilla: rrect(4.3, 6.1, 2.2), hoyos: [circulo(1.1)], tazas: [T(-2.9, 0, .7), T(2.9, 0, .7)], yo: [[0, -2.2, 1.05], [-2.2, -2.7], [2.2, -2.7], [-1.2, -4.4], [1.2, -4.4]], el: [[0, 2.2, 1.05], [-2.2, 2.7], [2.2, 2.7], [-1.2, 4.4], [1.2, 4.4]], piedra: 'bruma', tino: 0.36, madera: 1 },
];
// Del otro lado se sientan más piedras. Después de la doce, las mesas vuelven volteadas y con más gente.
const azar = n => { let s = n * 7919 + 13; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
export const TOTAL = BASE.length;
// Cada vecino presta tres mesas seguidas
export const vecinoDe = n => (n % TOTAL) / 3 | 0;
// Al ganar la mesa 1, la 6 y la 9, el vecino le regala su piedra con don, y desde ahí entra a jugar
export const DONES = ['rayo', 'pesada', 'ancla'], donesDe = n => (n > 0) + (n > 5) + (n > 8);
export const piedras = (M, dones = 0, suyo = '') => [...M.yo.map((p, i) => nueva(p[0], p[1], 0, p[2], i < dones ? DONES[i] : '')), ...M.el.map((p, i) => nueva(p[0], p[1], 1, p[2], i === 1 ? suyo : ''))];
// La visita del día: una mesa ya ganada, volteada y con las mismas piedras de cada lado
export function mesaDelDia(d, ganadas) { const M = mesa(1 + (d * 5 + 2) % Math.max(1, Math.min(ganadas, TOTAL) - 1)); M.el.length = Math.min(M.el.length, M.yo.length); for (const l of [M.el, M.yo]) for (const p of l) p[0] = -p[0]; M.luz = d % 4; M.suelo = d % 3; return M; }
export function mesa(n) {
  const b = BASE[n % TOTAL], v = n / TOTAL | 0, a = azar(n + 1), M = { ...b, el: b.el.map(p => [...p]), yo: b.yo.map(p => [...p]), tazas: (b.tazas || []).map(t => ({ ...t })), tino: b.tino * .82 ** v, tope: b.tope ?? (n < 9 ? 1 : 2), luz: n % 4, suelo: (n / 3 | 0) % 3 };
  if (v % 2) for (const l of [M.el, M.yo]) for (const p of l) { p[0] = -p[0]; if (v > 1) p[1] *= .92; }
  for (let k = (b.mas || 0) + v, i = 0; k > 0 && i < 400; i++) { const x = (a() - .5) * 8, y = .9 + a() * 5, r = R; if (borde(M, x, y).d > r * .9 && M.el.every(q => Math.hypot(q[0] - x, q[1] - y) > r + (q[2] || R) + .12) && M.yo.every(q => Math.hypot(q[0] - x, q[1] - y) > r + (q[2] || R) + .5) && M.tazas.every(t => Math.hypot(t.x - x, t.y - y) > r + t.r + .1)) { M.el.push([x, y]); k--; } }
  return M;
}
