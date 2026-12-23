// La calle, la reja, el mostrador y los estantes.
import { THREE, pintura, G, malla, grupo } from './taller.js';
const P = Math.PI;
function casa(x, w, h, c, z, o = {}) {
  const g = [malla(G.caja(w, h, 1.6, 0.05), c, [x, h / 2, z]), malla(G.caja(w + 0.02, h * 0.24, 1.62, 0.04), o.zoc ?? '#ffffff', [x, h * 0.12, z + 0.01])];
  g.push(malla(G.caja(w + 0.16, 0.14, 1.8, 0.05), o.cor ?? '#fff6e6', [x, h, z]));
  if (o.teja) { for (let i = 0; i < Math.round(w / 0.24); i++) g.push(malla(G.cil(0.13, 0.13, 1.15, 16), i % 2 ? '#c9552f' : '#b84725', [x - w / 2 + 0.12 + i * 0.24, h + 0.27, z + 0.42], [P / 2 - 0.5, 0, 0])); }
  const hueco = (px, py, pw, ph, col, marco) => g.push(malla(G.caja(pw + 0.16, ph + 0.16, 0.1, 0.03), marco ?? '#fff6e6', [x + px, py, z + 0.8]), malla(G.caja(pw, ph, 0.1, 0.02), col, [x + px, py, z + 0.84]));
  (o.puertas || []).forEach(([px, col, pw = 0.62]) => { hueco(px, 0.66, pw, 1.24, col, o.marco); g.push(malla(G.esfera(0.045), '#f6c445', [x + px + pw * 0.32, 0.62, z + 0.92])); });
  (o.ventanas || []).forEach(([px, py, col = '#2e4a63', pw = 0.56, ph = 0.72]) => { hueco(px, py, pw, ph, col, o.marco); for (let i = -1; i <= 1; i++) g.push(malla(G.cil(0.018, 0.018, ph, 8), '#fff6e6', [x + px + i * pw / 3.4, py, z + 0.92])); g.push(malla(G.caja(pw + 0.3, 0.09, 0.24, 0.03), o.marco ?? '#fff6e6', [x + px, py - ph / 2 - 0.09, z + 0.9])); });
  return g;
}
const arbusto = (x, y, z, s, c = '#e2467f') => [...Array(26)].map((_, i) => { const a = i * 2.4, r = Math.sqrt(i / 26); return malla(G.esfera(0.17 + (i % 3) * 0.03, 16), i % 5 === 0 ? '#3f8f4e' : (i % 3 ? c : '#f0679a'), [x + Math.cos(a) * r * s, y + Math.sin(a) * r * s * 0.7, z + (1 - r) * 0.25]); });
export function calle() {
  const g = grupo(
    malla(G.cil(0.55, 5.6, 5.2, 64), '#5c86a6', [2.6, 2.3, -11]), malla(G.cil(0.56, 1.62, 1.05, 64), '#8fb0c4', [2.6, 4.4, -10.98]),
    malla(G.cil(0.4, 4.2, 3.6, 64), '#74a0b4', [-4.6, 1.5, -10]),
    [[2.9, 5.35, .38], [3.3, 5.6, .5], [3.9, 5.78, .42]].map(([x, y, r]) => malla(G.esfera(r), pintura('#fffaf0', { liso: 1, r: 1, c: 0 }), [x, y, -11])),
    malla(new THREE.PlaneGeometry(40, 14), '#e9c9a0', [0, 0, 2], [-P / 2, 0, 0]),
    [...Array(90)].map((_, i) => malla(G.caja(0.78, 0.1, 0.42, 0.06), ['#dcb78a', '#d4ab7c', '#e3c297'][i * 7 % 3], [-6 + (i % 15) * 0.84 + ((i / 15 | 0) % 2) * 0.42, 0, 0.1 + (i / 15 | 0) * 0.48])),
    malla(G.caja(20, 0.18, 0.7, 0.05), '#f4dfc0', [0, 0.05, -1.25]),
    casa(-3.55, 2.5, 2.7, '#f7b733', -2.6, { zoc: '#c9472c', teja: 1, puertas: [[0.62, '#2f7d5b']], ventanas: [[-0.5, 1.5]] }),
    casa(-0.95, 2.6, 3.3, '#ef6a4c', -2.6, { zoc: '#fff0d8', cor: '#fff0d8', puertas: [[-0.72, '#26647f']], ventanas: [[0.5, 1.45, '#2e4a63', 0.8, 0.8], [-0.6, 2.62, '#2e4a63', 0.5, 0.55], [0.6, 2.62, '#2e4a63', 0.5, 0.55]] }),
    casa(1.45, 2.1, 2.55, '#7fc6d9', -2.6, { zoc: '#2f6f9f', teja: 1, puertas: [[-0.45, '#a8412a']], ventanas: [[0.52, 1.45]] }),
    casa(3.75, 2.4, 3.0, '#f6d9b8', -2.6, { zoc: '#3b9a80', cor: '#3b9a80', marco: '#3b9a80', puertas: [[0.4, '#f0a02c', 0.8]], ventanas: [[-0.6, 1.5], [0.4, 2.35, '#2e4a63', 0.8, 0.5]] }),
    arbusto(0.45, 2.45, -1.55, 0.62), arbusto(-4.6, 2.5, -1.5, 0.6),
    // banderitas de papel
    [0, 1].map(k => [...Array(15)].map((_, i) => { const t = i / 14, x = -5 + t * 10, y = 4.05 + k * 0.55 - Math.sin(t * P) * 0.75; return malla(G.extruir([[-0.2, 0], [0.2, 0], [0.2, -0.34], [0.1, -0.27], [0, -0.36], [-0.1, -0.27], [-0.2, -0.34]], 0.01, 0.006), ['#ffffff', '#ffd23f', '#ef4f7f', '#36b5a2', '#f5783c'][(i + k * 2) % 5], [x, y, -1 + k * 0.4], [0.1, 0, (0.5 - t) * 0.35]); })),
    [0, 1].map(k => malla(G.tubo([...Array(9)].map((_, i) => { const t = i / 8; return [-5 + t * 10, 4.05 + k * 0.55 - Math.sin(t * P) * 0.75, -1 + k * 0.4]; }), 0.012), '#fff6e6')),
    // poste
    malla(G.cil(0.07, 0.09, 4.6, 16), '#6d5140', [2.6, 2.3, -1.2]), malla(G.caja(0.9, 0.09, 0.09, 0.02), '#6d5140', [2.6, 4.2, -1.2]),
  );
  return g;
}
export function reja() { // hierro pintado: marco con vueltas arriba, ventanita abierta abajo
  const B = pintura('#fdf7ea', { liso: 1, r: 0.35, c: 0.8 }), h = [];
  const W = 4.6, T = 2.2, bajo = 1.42; // 1.42: orilla de la ventanita
  h.push(malla(G.cil(0.035, 0.035, W, 12), B, [0, bajo, 0], [0, 0, P / 2]), malla(G.cil(0.03, 0.03, W, 12), B, [0, T, 0], [0, 0, P / 2]));
  for (let i = -5; i <= 5; i++) h.push(malla(G.cil(0.02, 0.02, T - bajo, 10), B, [i * 0.42, (T + bajo) / 2, 0]));
  const vuelta = (x, y, s, f) => { const p = []; for (let i = 0; i <= 26; i++) { const a = i / 26 * P * 2.6, r = 0.17 * (1 - i / 30); p.push([x + f * (Math.cos(a) * r) * s, y + Math.sin(a) * r * s, 0.02]); } return malla(G.tubo(p, 0.017), B); };
  for (let i = -5; i < 5; i++) h.push(vuelta(i * 0.42 + 0.21, 1.72, 0.85, i % 2 ? 1 : -1), malla(G.esfera(0.035, 16), B, [i * 0.42 + 0.21, 2.02, 0.02]));
  return grupo(h);
}
export function mostrador() {
  return grupo(malla(G.caja(6, 0.5, 1.6, 0.05), pintura('#c98a4b', { b: 2 }), [0, 0, 0]), malla(G.caja(6.2, 0.13, 1.9, 0.05), pintura('#e0a865', { b: 2.4 }), [0, 0.28, 0.06]));
}
export function casilla() { // un hueco del estante; se repite como azulejo
  const c = pintura('#2fa897'), d = pintura('#23897c'), h = [malla(new THREE.BoxGeometry(6, 6, 0.1), d, [0, 0, -0.9])];
  for (let i = -1; i <= 1; i += 2) { h.push(malla(new THREE.BoxGeometry(6, 0.16, 1.7), c, [0, i, 0]), malla(new THREE.BoxGeometry(0.12, 6, 1.6), c, [i, 0, -0.06])); }
  h.forEach(m => { m.receiveShadow = false; }); return grupo(h);
}
export function persiana() { // lámina acanalada, pintada
  const c = pintura('#f4efe2', { liso: 1, r: 0.42, c: 0.5 }), h = [];
  for (let i = -6; i <= 6; i++) h.push(malla(G.cil(0.3, 0.3, 8, 40), c, [0, i * 0.5, 0], [0, 0, P / 2], [1, 1, 0.45]));
  return grupo(h);
}
export function gato() { const c = '#f09a3e', h = [];
  h.push(malla(G.torno([[0, 0.5], [0.25, 0.42], [0.42, 0.05], [0.52, -0.4], [0.4, -0.55], [0, -0.56]]), c), malla(G.esfera(0.42), c, [0, 0.72, 0.12], [0, 0, 0], [1.08, 0.92, 0.95]));
  for (const s of [-1, 1]) h.push(malla(G.cil(0.0, 0.16, 0.26, 24), c, [s * 0.27, 1.1, 0.1], [0, 0, -s * 0.28]), malla(G.toro(0.07, 0.018, P), pintura('#2a1c1a', { liso: 1 }), [s * 0.17, 0.72, 0.5], [0, s * .3, P]), malla(G.esfera(0.13), '#fff1da', [s * 0.18, -0.46, 0.42], [0, 0, 0], [1, 0.7, 1.2]), malla(G.esfera(0.09), '#fff1da', [s * 0.07, 0.6, 0.49]), [0, 1].map(i => malla(G.capsula(0.008, 0.24), '#fff1da', [s * 0.3, 0.62 - i * 0.07, 0.47], [0, -s * 0.5, P / 2 + s * (0.1 - i * 0.2)])));
  h.push(malla(G.esfera(0.045), '#d9566b', [0, 0.65, 0.555]), malla(G.casco(0.3, P * 0.5), '#fff1da', [0, 0.0, 0.29], [P / 2, 0, 0], [0.8, 0.6, 1.1]), malla(G.tubo([[0.4, -0.45, -0.1], [0.75, -0.4, 0.1], [0.78, 0, 0.15], [0.62, 0.2, 0.15]], 0.075), c));
  [0.25, 0, -0.25].forEach(x => h.push(malla(G.capsula(0.03, 0.1), '#c96f1e', [x * 0.6, 1.02 - Math.abs(x) * 0.15, 0.37], [-0.6, 0, 0])));
  const g = grupo(h); g.rotation.y = -0.15; return g; }
