// Frutas y verduras. Mismas medidas que los animales (4 px = 1 unidad). El rabito nace en (0,0) y la fruta cuelga hacia abajo.
import { blob, oval, curve, ribbon, rng, TAU, mix, trace } from './base.js';
import { pinta, brush, TINTA, contour } from './tinta.js';

const rabo = (g, p, w = 13, c = '#7a5a2a') => pinta(g, ribbon(curve(p), t => w / 2 * (1.25 - .35 * t)), c, { size: 20, line: 4.5 });
export const hoja = (g, x, y, l, a, c = '#3fae49') => { g.save(); g.translate(x, y); g.rotate(a); pinta(g, blob([[0, 0], [l * .3, -l * .22], [l * .7, -l * .2], [l, 0], [l * .7, l * .19], [l * .3, l * .2]]), c, { size: l * .45, line: 5, detail: k => brush(k, curve([[l * .06, 0], [l * .5, -l * .03], [l * .92, 0]]), 5, '#1f7a3f', .3) }); g.restore(); };
const brillo = (k, x, y, rx, ry, a = -.6) => { k.fillStyle = 'rgba(255,255,255,.8)'; k.beginPath(); k.ellipse(x, y, rx, ry, a, 0, TAU); k.fill(); };

const fibras = (k, cx, cy, r, n = 34) => { const R = rng(4); for (let i = 0; i < n; i++) { const a = R() * TAU, d = Math.sqrt(R()) * r * .9, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d; brush(k, curve([[x - 12, y - 5 + R() * 8], [x, y], [x + 12, y + 3 + R() * 6]], 4), 4, R() < .5 ? 'rgba(255,205,140,.4)' : 'rgba(70,25,20,.4)', .3); } };
const cascara = (g, p, o = {}) => pinta(g, p, '#c4793f', { size: 150, line: 7, ...o, detail: k => { fibras(k, 0, 122, 100); o.detail?.(k); } });

const arbolito = (g, s, dy) => { // Copa del brocoli.
  const c = [[-66, 12, 40], [66, 10, 40], [-38, -30, 44], [40, -32, 44], [0, -50, 46], [0, 8, 50], [-30, 30, 34], [34, 30, 34]];
  for (const [x, y, r] of c) { const q = r * s, p = blob(Array.from({ length: 22 }, (_, i) => { const a = i / 22 * TAU + r, k = q * (i % 2 ? .94 : 1.07); return [x * s + Math.cos(a) * k, dy + y * s + Math.sin(a) * k]; }));
    pinta(g, p, '#3f9e3f', { size: q * 1.7, line: 5.5, detail: k => { const R = rng(r + x); for (let i = 0; i < 22; i++) { const a = R() * TAU, d = Math.sqrt(R()) * q * .85; k.fillStyle = R() < .6 ? 'rgba(190,240,110,.55)' : 'rgba(20,80,50,.45)'; k.beginPath(); k.arc(x * s + Math.cos(a) * d, dy + y * s + Math.sin(a) * d, 3 + R() * 3, 0, TAU); k.fill(); } } }); }
};
const PEPINO = blob([[-30, 26], [0, 14], [30, 26], [39, 70], [40, 120], [36, 168], [20, 194], [-6, 198], [-28, 184], [-38, 142], [-40, 88]]);
const verrugas = k => { for (const [x, y] of [[-20, 50], [14, 62], [-8, 160], [20, 150], [-26, 118], [24, 104], [2, 180]]) { k.fillStyle = 'rgba(20,80,40,.5)'; k.beginPath(); k.ellipse(x, y, 5, 4, 0, 0, TAU); k.fill(); k.fillStyle = 'rgba(220,255,160,.7)'; k.beginPath(); k.arc(x - 1.5, y - 1.5, 2, 0, TAU); k.fill(); } };

export const FRUTAS = {
  banana: g => { pinta(g, blob([[-10, 14], [10, 12], [20, 32], [50, 62], [62, 104], [48, 150], [12, 180], [-30, 190], [-60, 182], [-62, 166], [-40, 150], [-22, 122], [-18, 90], [-18, 52]]), '#ffd02e', { size: 70, line: 7, on: [{ p: oval(-64, 176, 22, 18), color: '#6b3a1e', soft: 1.5 }, { p: oval(0, 12, 20, 15), color: '#a8c23a', soft: 5 }], detail: k => { brush(k, curve([[3, 24], [18, 66], [18, 112], [-10, 152], [-44, 173]]), 6, 'rgba(190,110,10,.55)'); brillo(k, 44, 90, 6, 18, -.1); } }); rabo(g, [[0, -4], [1, 10], [2, 24]], 16, '#8a9a30'); },
  coco: g => { rabo(g, [[0, -2], [0, 22]], 16); cascara(g, blob([[0, 18], [58, 32], [96, 76], [103, 128], [80, 188], [36, 218], [-22, 221], [-76, 192], [-103, 132], [-95, 74], [-54, 30]]), { detail: k => { for (const [x, y] of [[-8, 52], [30, 58], [14, 80]]) { k.fillStyle = '#4a2018'; k.beginPath(); k.ellipse(x, y, 10, 9, 0, 0, TAU); k.fill(); k.fillStyle = 'rgba(255,210,160,.35)'; k.beginPath(); k.ellipse(x + 1, y + 6, 6, 2.5, 0, 0, TAU); k.fill(); } brillo(k, -62, 88, 9, 19, .5); } }); },
  limon: g => { rabo(g, [[0, -2], [0, 20]], 13); pinta(g, blob([[0, 14], [38, 22], [70, 54], [78, 92], [62, 134], [28, 156], [10, 168], [-8, 168], [-24, 156], [-62, 134], [-78, 92], [-70, 52], [-36, 22]]), '#8edb2f', { size: 120, line: 7, detail: k => { const R = rng(9); for (let i = 0; i < 40; i++) { const a = R() * TAU, d = Math.sqrt(R()) * 66; k.fillStyle = 'rgba(40,120,20,.35)'; k.beginPath(); k.arc(Math.cos(a) * d, 92 + Math.sin(a) * d, 2.6, 0, TAU); k.fill(); } brillo(k, -36, 58, 12, 20, .7); } }); hoja(g, 2, 14, 76, -.35); },
  mango: g => { rabo(g, [[0, -2], [2, 22]], 14); pinta(g, blob([[2, 16], [42, 24], [74, 60], [80, 108], [58, 152], [18, 180], [-26, 184], [-60, 160], [-74, 116], [-64, 66], [-36, 28]]), '#ff9a26', { size: 125, line: 7, on: [{ p: oval(56, 60, 62, 70, .4), color: '#f2413f', soft: 20 }, { p: oval(-46, 140, 44, 50), color: '#ffd23a', soft: 18, a: .9 }], detail: k => { brillo(k, -34, 66, 11, 24, .45); brillo(k, -48, 100, 5, 8, .3); } }); hoja(g, 2, 14, 84, -.2); hoja(g, 0, 12, 60, -2.7, '#5bbf4c'); },
  pepino_disfraz: g => { pinta(g, PEPINO, '#4fae3e', { size: 74, line: 7, on: [
      { p: blob([[-60, 0], [60, 0], [60, 128], [44, 150], [32, 138], [26, 118], [16, 132], [12, 164], [2, 166], [-4, 128], [-14, 120], [-22, 148], [-32, 146], [-42, 116], [-60, 120]]), color: '#ffd02e' }],
      detail: k => { for (const p of [[[-22, 150], [-25, 120]], [[7, 164], [12, 132]], [[44, 146], [38, 120]]]) brush(k, p, 5, 'rgba(255,255,255,.55)'); brillo(k, -24, 62, 5, 17, .1); k.fillStyle = 'rgba(20,80,40,.55)'; for (const [x, y] of [[-6, 182], [18, 176], [-26, 168]]) { k.beginPath(); k.arc(x, y, 4, 0, TAU); k.fill(); } brush(k, curve([[-34, 34], [0, 28], [34, 36]]), 8, 'rgba(255,240,150,.7)'); } }); rabo(g, [[0, -4], [0, 20]], 16, '#8a9a30'); },
  pepino: g => { pinta(g, PEPINO, '#4fae3e', { size: 74, line: 7, on: [{ p: blob([[-60, 170], [-20, 160], [10, 176], [40, 164], [60, 210], [-60, 210]]), color: '#ffd02e', a: .9 }, { p: blob([[20, 40], [50, 34], [50, 70], [30, 74]]), color: '#ffd02e', a: .9 }], detail: k => { for (const x of [-16, 8]) brush(k, curve([[x, 32], [x - 3, 100], [x, 176]]), 7, 'rgba(190,240,120,.45)'); verrugas(k); brillo(k, -25, 66, 5, 17, .1); } }); rabo(g, [[0, -4], [0, 20]], 16, '#6a9a30'); },
  brocoli_disfraz: g => { rabo(g, [[0, -6], [0, 26]], 16, '#6a9a30'); arbolito(g, .82, 62); cascara(g, blob([[-92, 88], [-70, 72], [-50, 90], [-26, 70], [-4, 88], [20, 68], [44, 88], [68, 72], [94, 90], [102, 130], [80, 188], [36, 218], [-22, 221], [-76, 192], [-103, 132]]), { detail: k => brillo(k, -70, 122, 7, 14, .3) }); },
  brocoli: g => { pinta(g, blob([[-36, 96], [36, 96], [38, 140], [46, 188], [30, 208], [-30, 208], [-46, 188], [-38, 140]]), '#a9d66a', { size: 74, line: 7, detail: k => { for (const x of [-20, 18]) brush(k, curve([[x, 190], [x * .8, 200]]), 5, 'rgba(60,110,40,.6)'); } }); rabo(g, [[0, -6], [0, 20]], 14, '#6a9a30'); arbolito(g, 1, 72); },
};
// Donde el codigo pone ojos y boca de cada verdura, en px de este dibujo.
export const ROSTRO = { pepino_disfraz: { ojos: [[-15, 74], [17, 74]], boca: [2, 104], escala: .82 }, pepino: { ojos: [[-15, 82], [17, 82]], boca: [2, 114], escala: .82 }, brocoli_disfraz: { ojos: [[-26, 132], [26, 132]], boca: [0, 170], escala: 1.1 }, brocoli: { ojos: [[-19, 134], [19, 134]], boca: [0, 168], escala: .85 } };
export const GESTOS = {
  ojo: g => { const p = oval(0, 0, 17, 20); trace(g, p); g.fillStyle = '#fffaf0'; g.fill(); contour(g, p, 6.5, TINTA, 2); },
  pupila: g => { g.fillStyle = '#2a1226'; g.beginPath(); g.ellipse(0, 0, 7.5, 9, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-2.5, -3.5, 2.8, 0, TAU); g.fill(); },
  ceja: g => brush(g, curve([[-17, 5], [0, 0], [16, -6]]), 8, TINTA, .5),
  boca_disimula: g => { const p = oval(0, 0, 7, 8); trace(g, p); g.fillStyle = '#6b1230'; g.fill(); contour(g, p, 6, TINTA, 2); brush(g, curve([[-15, -7], [-11, 0], [-13, 8]]), 4.5); brush(g, curve([[15, -7], [11, 0], [13, 8]]), 4.5); },
  boca_nervios: g => { const p = blob([[-24, -7], [0, -9], [24, -8], [23, 8], [0, 11], [-23, 9]]); trace(g, p); g.fillStyle = '#fffaf0'; g.fill(); for (const x of [-12, 0, 12]) brush(g, [[x, -8], [x, 0], [x, 9]], 4, '#b98b86', 1); brush(g, [[-22, 1], [0, 2], [22, 1]], 4, '#b98b86', 1); contour(g, p, 6.5, TINTA, 2); },
  boca_grita: g => { const p = blob([[-22, -8], [0, -13], [22, -9], [20, 14], [0, 24], [-20, 15]]); trace(g, p); g.fillStyle = '#6b1230'; g.fill(); g.save(); g.clip(); trace(g, oval(0, 20, 14, 10)); g.fillStyle = '#ff7d86'; g.fill(); g.restore(); contour(g, p, 6.5, TINTA, 2); },
  boca_contenta: g => { const p = blob([[-22, -7], [0, -3], [22, -8], [14, 13], [0, 18], [-14, 13]]); trace(g, p); g.fillStyle = '#6b1230'; g.fill(); contour(g, p, 6.5, TINTA, 2); },
  sudor: g => { const p = blob([[0, -17], [9, 1], [7, 11], [0, 14], [-7, 11], [-9, 1]]); trace(g, p); g.fillStyle = '#8ee2f7'; g.fill(); contour(g, p, 5, '#2a7fa8', 2); brillo(g, -2, 4, 2.5, 4, 0); },
  permanente: g => arbolito(g, 1.55, 0),
};
