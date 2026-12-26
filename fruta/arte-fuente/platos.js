// Los platos de la merienda: catorce formas que se pintan con el color de cada fruta y llevan la fruta encima.
// 4 px = 1 unidad. El origen es el centro de la base; todo crece hacia arriba (y negativa).
import { blob, oval, curve, ribbon, rng, TAU, mix, move } from './base.js';
import { pinta, brush, TINTA } from './tinta.js';
import { FRUTAS as A } from './frutas.js';
import * as F2 from './frutas2.js';

const FR = { ...A, ...(F2.FRUTAS2 || F2.FRUTAS || {}) };
export const COLOR = { banana: '#ffd84a', coco: '#fff1dc', limon: '#b4e648', mango: '#ff9a3a', pina: '#ffc93a', maracuya: '#b65ad0', sandia: '#ff5a68', pitaya: '#ff5cae', papaya: '#ff7f45', guayaba: '#ff93a6', carambola: '#f6e04a', guanabana: '#dff0b8' };
const CREMA = '#fff3dc', LOZA = ['#5cc4c0', '#f2b63d', '#e8705a', '#8f7fd8', '#6fbf6a', '#e98ab8', '#f08a3c', '#fff0d2'];
const fr = (g, f, x, y, s, a = 0) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); FR[f](g); g.restore(); };
const brillo = (k, x, y, rx, ry, a = 0) => { k.fillStyle = 'rgba(255,255,255,.75)'; k.beginPath(); k.ellipse(x, y, rx, ry, a, 0, TAU); k.fill(); };
const rect = (x0, y0, x1, y1, r = 14) => blob([[x0 + r, y0], [(x0 + x1) / 2, y0], [x1 - r, y0], [x1, y0 + r], [x1, (y0 + y1) / 2], [x1, y1 - r], [x1 - r, y1], [(x0 + x1) / 2, y1], [x0 + r, y1], [x0, y1 - r], [x0, (y0 + y1) / 2], [x0, y0 + r]], 5);
const plato = (g, w, c) => { pinta(g, blob([[-w * .4, -16], [w * .4, -16], [w * .3, 0], [-w * .3, 0]]), mix(c, '#4a2618', .25), { size: 26, line: 6 }); pinta(g, oval(0, -22, w, 17), c, { size: 40, line: 7, detail: k => { k.strokeStyle = 'rgba(255,255,255,.55)'; k.lineWidth = 5; k.beginPath(); k.ellipse(0, -25, w * .84, 10, 0, 0, TAU); k.stroke(); } }); };
const nube = (g, x, y, w, h, c = CREMA) => pinta(g, blob([[x - w, y], [x - w * .86, y - h * .55], [x - w * .45, y - h * .7], [x - w * .2, y - h], [x + w * .24, y - h * .92], [x + w * .52, y - h * .62], [x + w * .9, y - h * .5], [x + w, y], [x + w * .4, y + h * .16], [x - w * .4, y + h * .16]]), c, { size: h * 1.3, line: 6 });
const goteo = (x0, x1, y, l, seed) => { const R = rng(seed), p = [[x0, y - 26], [(x0 + x1) / 2, y - 34], [x1, y - 26], [x1, y + 8]], n = 5; for (let i = n; i >= 0; i--) { const x = x0 + (x1 - x0) * i / n; p.push([x, y + (i % 2 ? l * (.6 + R() * .5) : 4)]); } return blob(p); };
const puntos = (k, seed, x0, y0, x1, y1, n, cs) => { const R = rng(seed); for (let i = 0; i < n; i++) { k.fillStyle = cs[i % cs.length]; k.save(); k.translate(x0 + R() * (x1 - x0), y0 + R() * (y1 - y0)); k.rotate(R() * 3); k.beginPath(); k.ellipse(0, 0, 9, 3.6, 0, 0, TAU); k.fill(); k.restore(); } };
const CHISPAS = ['#ff5cae', '#5cc4c0', '#fff', '#8f7fd8', '#ffd84a'];

// Cada forma: (g, fruta, color, loza)
export const FORMAS = {
  batido(g, f, c) {
    pinta(g, ribbon(curve([[34, -200], [70, -372], [118, -384]]), () => 9), '#ff7fb0', { size: 24, line: 5 });
    pinta(g, blob([[-84, -262], [84, -262], [78, -150], [58, -16], [0, -4], [-58, -16], [-78, -150]]), c, { size: 150, line: 8, on: [{ p: blob([[-90, -262], [90, -262], [86, -214], [40, -200], [0, -216], [-44, -198], [-88, -212]]), color: mix(c, '#ffffff', .55) }], detail: k => { brillo(k, -52, -150, 9, 58, .1); brillo(k, -44, -66, 7, 14, .1); } });
    nube(g, 0, -256, 92, 66); fr(g, f, -34, -374, .56, -.25);
  },
  helado(g, f, c, l) {
    pinta(g, blob([[-26, -40], [26, -40], [16, -14], [58, 0], [-58, 0], [-16, -14]]), l, { size: 50, line: 6 });
    for (const [x, y, q] of [[-48, -172, mix(c, '#ffffff', .4)], [50, -172, c], [0, -238, mix(c, '#ffffff', .15)]]) pinta(g, blob(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU, r = 66 * (i % 2 ? .97 : 1.03); return [x + Math.cos(a) * r, y + Math.sin(a) * r]; })), q, { size: 110, line: 7, detail: k => brillo(k, x - 24, y - 28, 12, 18, .7) });
    pinta(g, goteo(-44, 44, -278, 40, 3), '#7a3a22', { size: 50, line: 5 });
    pinta(g, blob([[-118, -150], [0, -138], [118, -150], [92, -78], [40, -34], [-40, -34], [-92, -78]]), l, { size: 110, line: 8, detail: k => brillo(k, -72, -104, 9, 24, -.5) });
    fr(g, f, 0, -384, .52, .12);
  },
  pastel(g, f, c, l) {
    plato(g, 150, l); const capa = (y, w, h, q, r) => { pinta(g, rect(-w, y - h, w, y, 16), q, { size: 90, line: 8, on: [{ p: rect(-w - 8, y - h * .56, w + 8, y - h * .34, 5), color: r }] }); };
    capa(-30, 122, 92, '#f7c983', c); pinta(g, goteo(-122, 122, -112, 42, 5), c, { size: 60, line: 6 }); capa(-128, 84, 78, '#f7c983', c); pinta(g, goteo(-84, 84, -196, 36, 8), mix(c, '#ffffff', .45), { size: 50, line: 6, detail: k => puntos(k, 4, -70, -226, 70, -196, 12, CHISPAS) });
    for (const x of [-96, 96]) nube(g, x, -118, 26, 26); fr(g, f, 0, -330, .66, .06);
  },
  ensalada(g, f, c, l) {
    const R = rng(7); for (let i = 0; i < 9; i++) { const x = -92 + (i % 5) * 46 + (i > 4 ? 22 : 0), y = i > 4 ? -196 : -150; if (i % 3 === 2) nube(g, x, y + 26, 34, 40, mix(c, '#ffffff', .3)); else if (i % 3) pinta(g, move(rect(-26, -26, 26, 26, 10), x, y, 1, R()), i % 2 ? c : mix(c, '#ff7040', .35), { size: 46, line: 6 }); else pinta(g, blob([[x - 34, y + 20], [x, y - 40], [x + 34, y + 20]]), '#5fc458', { size: 40, line: 5 }); }
    fr(g, f, 10, -286, .62, -.2); fr(g, f, -66, -232, .42, .5);
    pinta(g, blob([[-138, -132], [0, -118], [138, -132], [112, -48], [56, 0], [-56, 0], [-112, -48]]), l, { size: 130, line: 8, detail: k => { for (let i = -3; i <= 3; i++) { k.fillStyle = 'rgba(255,255,255,.5)'; k.beginPath(); k.arc(i * 34, -68 + Math.abs(i) * -4, 9, 0, TAU); k.fill(); } brillo(k, -96, -88, 8, 22, -.5); } });
  },
  paletas(g, f, c, l) {
    for (const [x, a, q] of [[-62, -.2, mix(c, '#ffffff', .4)], [62, .2, mix(c, '#ff5a5a', .25)], [0, 0, c]]) { g.save(); g.translate(x, -60); g.rotate(a); pinta(g, rect(-11, -80, 11, 40, 8), '#e8bd84', { size: 24, line: 5 }); pinta(g, blob([[-46, -86], [-48, -190], [-34, -246], [0, -262], [34, -246], [48, -190], [46, -86], [0, -78]]), q, { size: 90, line: 7, on: [{ p: blob([[-60, -270], [60, -270], [60, -196], [20, -182], [-14, -200], [-60, -184]]), color: mix(q, '#7a3a22', x ? 0 : .75) }], detail: k => { brillo(k, -26, -170, 7, 30, .05); if (!x) puntos(k, 6, -34, -246, 34, -200, 9, CHISPAS); } }); g.restore(); }
    fr(g, f, -4, -262, .4, .1); pinta(g, blob([[-104, -84], [0, -74], [104, -84], [88, 0], [0, 4], [-88, 0]]), l, { size: 90, line: 8, detail: k => brillo(k, -74, -46, 7, 18, -.1) });
  },
  pay(g, f, c, l) {
    plato(g, 158, l); pinta(g, blob([[-136, -84], [136, -84], [106, -30], [0, -22], [-106, -30]]), '#e0a050', { size: 60, line: 7, detail: k => { for (let i = -5; i <= 5; i++) brush(k, [[i * 25, -80], [i * 21, -30]], 5, 'rgba(120,60,20,.35)'); } });
    pinta(g, blob([[-124, -88], [-90, -138], [0, -164], [90, -138], [124, -88], [0, -76]]), c, { size: 90, line: 7 });
    for (const q of [[[-104, -100], [-40, -132], [40, -168]], [[-50, -84], [10, -116], [86, -142]], [[104, -100], [40, -132], [-40, -168]], [[50, -84], [-10, -116], [-86, -142]]]) pinta(g, ribbon(curve(q), () => 11), '#f3c06c', { size: 24, line: 5 });
    pinta(g, blob(Array.from({ length: 22 }, (_, i) => { const u = i / 21, x = -146 + 292 * u; return [x, -92 + (i % 2 ? -13 : 0)]; }).concat([[146, -72], [0, -62], [-146, -72]]), 4), '#e9ad58', { size: 34, line: 6 }); fr(g, f, 0, -262, .6, .1);
  },
  gelatina(g, f, c, l) {
    plato(g, 146, l); pinta(g, blob([[-108, -34], [-104, -96], [-88, -110], [-80, -168], [-62, -182], [-46, -218], [46, -218], [62, -182], [80, -168], [88, -110], [104, -96], [108, -34], [0, -24]]), c, { size: 150, line: 8, on: [{ p: blob([[-120, -98], [0, -84], [120, -98], [120, -20], [-120, -20]]), color: mix(c, '#c02a6e', .22), soft: 4 }], detail: k => { brillo(k, -62, -148, 9, 22, .15); brillo(k, -78, -66, 9, 18, .05); brillo(k, 20, -200, 20, 6); for (const x of [-46, 0, 46]) brush(k, curve([[x * .7, -210], [x, -160], [x * 1.3, -40]]), 7, 'rgba(255,255,255,.28)'); } });
    nube(g, 0, -212, 44, 36); fr(g, f, 0, -324, .5, -.1);
  },
  brochetas(g, f, c, l) {
    pinta(g, blob([[-130, -62], [130, -62], [112, 0], [-112, 0]]), l, { size: 60, line: 8, detail: k => { for (let i = 0; i < 5; i++) { k.fillStyle = 'rgba(255,255,255,.45)'; k.beginPath(); k.moveTo(-104 + i * 44, -16); k.lineTo(-82 + i * 44, -46); k.lineTo(-60 + i * 44, -16); k.fill(); } } });
    for (const [x, a] of [[-74, -.22], [0, 0], [74, .22]]) { g.save(); g.translate(x, -54); g.rotate(a); brush(g, [[0, 0], [0, -120], [0, -268]], 11, '#8a5a34', 1); const q = [c, mix(c, '#ffffff', .5), '#8edb5a', mix(c, '#ff5a4a', .4)]; for (let i = 0; i < 4; i++) { const y = -42 - i * 52; pinta(g, (i + (x > 0 ? 1 : 0)) % 2 ? oval(0, y, 30, 25) : rect(-27, y - 23, 27, y + 23, 9), q[(i + (x < 0 ? 1 : 0)) % 4], { size: 46, line: 6 }); } g.restore(); }
    fr(g, f, 0, -352, .5, .15);
  },
  donas(g, f, c, l) {
    plato(g, 150, l); const dona = (x, y, r, q) => { pinta(g, oval(x, y, r, r * .62), '#dc9a50', { size: r, line: 7 }); pinta(g, blob(Array.from({ length: 18 }, (_, i) => { const a = i / 18 * TAU, k = i % 3 ? .93 : .8; return [x + Math.cos(a) * r * k, y - r * .1 + Math.sin(a) * r * .54 * k]; })), q, { size: r, line: 5, detail: k => { puntos(k, x + 90, x - r * .8, y - r * .5, x + r * .8, y + r * .3, 26, CHISPAS); brillo(k, x - r * .5, y - r * .32, 12, 5, -.4); } }); pinta(g, oval(x, y - r * .1, r * .26, r * .14), '#8a4a2a', { size: 20, line: 5, rim: 0 }); };
    dona(-66, -72, 78, mix(c, '#ffffff', .4)); dona(68, -72, 78, mix(c, '#7a3a22', .7)); dona(0, -142, 86, c); fr(g, f, 0, -280, .52, -.12);
  },
  ponche(g, f, c, l) {
    pinta(g, blob([[-30, -40], [30, -40], [58, 0], [-58, 0]]), l, { size: 50, line: 7 });
    pinta(g, blob([[-142, -196], [142, -196], [128, -96], [70, -34], [-70, -34], [-128, -96]]), mix(c, '#e8fbff', .55), { size: 150, line: 8, on: [{ p: blob([[-150, -160], [-60, -168], [30, -156], [150, -166], [150, -20], [-150, -20]]), color: c }], detail: k => { const R = rng(3); for (let i = 0; i < 16; i++) { k.fillStyle = 'rgba(255,255,255,.55)'; k.beginPath(); k.arc(-100 + R() * 200, -142 + R() * 90, 4 + R() * 6, 0, TAU); k.fill(); } brillo(k, -112, -118, 9, 34, -.3); } });
    fr(g, f, -44, -258, .5, -.3); fr(g, f, 48, -244, .42, .5); pinta(g, ribbon(curve([[92, -150], [118, -260], [156, -300]]), () => 9), l, { size: 24, line: 5 });
  },
  mermelada(g, f, c, l) {
    pinta(g, blob([[-92, -188], [92, -188], [108, -150], [108, -34], [84, 0], [-84, 0], [-108, -34], [-108, -150]]), c, { size: 160, line: 8, detail: k => { const R = rng(9); for (let i = 0; i < 12; i++) { k.fillStyle = 'rgba(255,255,255,.3)'; k.beginPath(); k.ellipse(-84 + R() * 168, -170 + R() * 150, 12 + R() * 10, 8 + R() * 6, R() * 3, 0, TAU); k.fill(); } brillo(k, -84, -104, 8, 46, .02); } });
    pinta(g, rect(-66, -140, 66, -36, 14), CREMA, { size: 90, line: 6 }); fr(g, f, 0, -132, .46);
    pinta(g, blob([[-118, -186], [-104, -250], [0, -270], [104, -250], [118, -186], [84, -198], [56, -182], [24, -198], [0, -184], [-26, -198], [-56, -182], [-88, -198]]), l, { size: 80, line: 7, detail: k => { for (let i = 0; i < 14; i++) { k.fillStyle = 'rgba(255,255,255,.6)'; k.beginPath(); k.arc(-92 + (i % 7) * 31 + (i > 6 ? 14 : 0), i > 6 ? -212 : -236, 7, 0, TAU); k.fill(); } } });
    pinta(g, ribbon(curve([[-94, -192], [0, -178], [94, -192]]), () => 8), '#d6483e', { size: 20, line: 5 });
  },
  panqueques(g, f, c, l) {
    plato(g, 158, l); for (let i = 0; i < 4; i++) pinta(g, rect(-122 + (i % 2) * 9, -66 - i * 34, 116 + (i % 2) * 9, -28 - i * 34, 18), i % 2 ? '#f0b45c' : '#e8a04a', { size: 44, line: 7, on: [{ p: rect(-130, -46 - i * 34, 130, -38 - i * 34, 4), color: '#ffe3a4' }] });
    pinta(g, goteo(-104, 104, -164, 92, 12), c, { size: 70, line: 6, detail: k => brillo(k, -60, -178, 20, 6) }); nube(g, -20, -186, 40, 32); fr(g, f, 16, -300, .58, .15);
  },
  flan(g, f, c, l) {
    plato(g, 150, l); pinta(g, blob([[-112, -34], [-78, -166], [0, -178], [78, -166], [112, -34], [0, -22]]), mix(c, '#ffe6a8', .55), { size: 130, line: 8, on: [{ p: goteo(-90, 90, -146, 66, 21), color: '#a8501c', soft: 2 }], detail: k => { brillo(k, -20, -164, 26, 6); brillo(k, -74, -92, 7, 26, .25); } });
    nube(g, -58, -176, 28, 26); nube(g, 58, -176, 28, 26); fr(g, f, 0, -280, .52);
  },
  torre(g, f, c, l) {
    plato(g, 142, l); const q = [c, mix(c, '#ffffff', .5), mix(c, '#ff70a0', .4), '#8fd6b0']; let n = 0; for (const [y, k] of [[-58, 4], [-112, 3], [-166, 2]]) for (let i = 0; i < k; i++) { const x = (i - (k - 1) / 2) * 66, h = q[n++ % 4]; pinta(g, rect(x - 34, y - 26, x + 34, y + 24, 14), h, { size: 40, line: 6, on: [{ p: rect(x - 40, y - 6, x + 40, y + 8, 4), color: CREMA }], detail: z => brillo(z, x - 16, y - 16, 8, 4) }); }
    fr(g, f, 0, -296, .58, -.1);
  },
};
export const loza = (z) => LOZA[z - 1];
