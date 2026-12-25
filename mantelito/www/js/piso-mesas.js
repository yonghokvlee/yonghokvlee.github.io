// Cada mesa cambia una sola cosa. La primera está puesta para que el primer empujón ya bote una piedra.
import { R, rrect, circulo, perfil, polar } from './piso-fisica.js';
const larga = rrect(4.1, 6.3, 1.5), T = (x, y, r = .95) => ({ x, y, r });
export const MESAS = [
  { id: 'primera', orilla: larga, yo: [[0, -2.4], [-2, -4], [2, -4]], el: [[0, 5.2], [-2.6, 4.4]], piedra: 'marfil', tino: 0.2, madera: 0 },
  { id: 'larga', orilla: larga, yo: [[-1.3, -2.6], [1.3, -2.6], [-2.6, -4.2], [2.6, -4.2]], el: [[-1.3, 3.2], [1.3, 3.2], [-2.6, 4.7], [2.6, 4.7]], piedra: 'marfil', tino: 0.19, madera: 0 },
  { id: 'redonda', orilla: circulo(4.3, 0, 0, 72), yo: [[0, -1.7], [-1.9, -2.4], [1.9, -2.4], [0, -3.5]], el: [[0, 1.7], [-1.9, 2.4], [1.9, 2.4], [0, 3.5]], piedra: 'coral', tino: 0.18, madera: 1 },
  { id: 'taza', orilla: larga, tazas: [T(0, 0, 1.15)], yo: [[-2.4, -2.6], [2.4, -2.6], [0, -3.1], [0, -4.9]], el: [[-2.4, 2.6], [2.4, 2.6], [0, 3.1], [0, 4.9]], piedra: 'noche', tino: 0.18, madera: 0 },
  { id: 'hoyo', orilla: rrect(4.3, 5.9, 2.6), hoyos: [circulo(1.45)], yo: [[-2.7, -1.6], [2.7, -1.6], [0, -2.9], [-1.7, -4], [1.7, -4]], el: [[-2.7, 1.6], [2.7, 1.6], [0, 2.9], [-1.7, 4], [1.7, 4]], piedra: 'coral', tino: 0.17, madera: 1 },
  { id: 'grande', orilla: larga, yo: [[0, -2.2], [-2.2, -3], [2.2, -3], [-1.1, -4.7], [1.1, -4.7]], el: [[0, 2.4, 1.1], [-2.5, 4], [2.5, 4]], piedra: 'miel', tino: 0.18, madera: 0 },
  { id: 'giratoria', orilla: circulo(4.45, 0, 0, 72), gira: { x: 0, y: 0, r: 2.7 }, yo: [[-1.2, -1.3], [1.2, -1.3], [-2.2, -3.1], [2.2, -3.1], [0, -3.6]], el: [[-1.2, 1.3], [1.2, 1.3], [-2.2, 3.1], [2.2, 3.1], [0, 3.6]], piedra: 'lapis', tino: 0.16, madera: 1 },
  { id: 'puente', orilla: perfil(y => { const a = Math.sqrt(Math.max(0, 3.5 ** 2 - (Math.abs(y) - 3.1) ** 2)), t = Math.max(0, 1 - Math.abs(y) / 1.6); return Math.max(a, t > 0 ? 1.35 : 0); }, 6.6, 90), yo: [[0, -1.7], [-1.8, -2.6], [1.8, -2.6], [-1, -4.6], [1, -4.6]], el: [[0, 1.7], [-1.8, 2.6], [1.8, 2.6], [-1, 4.6], [1, 4.6]], piedra: 'noche', tino: 0.15, madera: 0 },
  { id: 'vidrio', orilla: rrect(4.2, 6.2, .9), freno: .45, vidrio: true, yo: [[-1.4, -2.4], [1.4, -2.4], [0, -3.9], [-2.7, -4.4], [2.7, -4.4]], el: [[-1.4, 2.4], [1.4, 2.4], [0, 3.9], [-2.7, 4.4], [2.7, 4.4]], piedra: 'coral', tino: 0.17, madera: 0 },
  { id: 'flor', orilla: polar(t => 4.02 + .62 * Math.abs(Math.cos(4 * t)) ** .7, 160), hoyos: [], tazas: [T(0, 0, .8)], yo: [[-1.6, -1.4], [1.6, -1.4], [0, -2.2], [-1.3, -3.2], [1.3, -3.2]], el: [[-1.6, 1.4], [1.6, 1.4], [0, 2.2], [-1.3, 3.2], [1.3, 3.2]], piedra: 'miel', tino: 0.16, madera: 1 },
  { id: 'dosHoyos', orilla: larga, hoyos: [circulo(1.05, -1.9, 0), circulo(1.05, 1.9, 0)], yo: [[0, -1.9], [-2.4, -2.5], [2.4, -2.5], [-1.2, -4.2], [1.2, -4.2]], el: [[0, 1.9], [-2.4, 2.5], [2.4, 2.5], [-1.2, 4.2], [1.2, 4.2]], piedra: 'lapis', tino: 0.14, madera: 0 },
  { id: 'final', orilla: rrect(4.3, 6.1, 2.2), hoyos: [circulo(1.1)], tazas: [T(-2.9, 0, .7), T(2.9, 0, .7)], yo: [[0, -2.2, 1.05], [-2.2, -2.7], [2.2, -2.7], [-1.2, -4.4], [1.2, -4.4]], el: [[0, 2.2, 1.05], [-2.2, 2.7], [2.2, 2.7], [-1.2, 4.4], [1.2, 4.4]], piedra: 'noche', tino: 0.13, madera: 1 },
];
