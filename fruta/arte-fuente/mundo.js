// Zona 1, Bahia Banana: arbol, suelo y fondos. Las piezas que se repiten se dibujan con envoltura para que no se note la union.
import { blob, oval, curve, ribbon, rng, TAU, mix, rgba, trace, lerp, clamp, move } from './base.js';
import { pinta, brush, TINTA, contour, fur } from './tinta.js';
import { gouache } from './estilos.js';
export const vuelta = (n, W, f, eje = 0) => { for (const d of [-W, 0, W]) f(d); };

/* ---------- Colores del arbol y el suelo segun la zona ---------- */
const PALETAS = {
  1: { rama: '#a8653a', tronco: '#9c5b38', tierra: '#8f4a35', pasto: '#58b93c', brizna: '#6fce3e', musgo: 'rgba(124,190,60,.8)', musgos: ['#4f9c3a', '#74bb42', '#96d34d'], hojas: ['#17774a', '#258f49', '#3dac45', '#5fc142', '#8ad645'], fondo: '#116043' },
  2: { rama: '#b98a68', tronco: '#ae7d5c', tierra: '#c4713f', pasto: '#4fb86a', brizna: '#6fd07a', musgos: ['#3f9c62', '#62bb74', '#8ad38d'], hojas: ['#1a7a68', '#2a9574', '#43b07a', '#6cc884', '#a0dc8a'], fondo: '#125a58' },
  3: { rama: '#8f5a3a', tronco: '#855036', tierra: '#7a4a30', pasto: '#7fbf34', brizna: '#a0d640', musgos: ['#6f9c2a', '#94bb36', '#b8d348'], hojas: ['#2f7a34', '#4a9434', '#6cae34', '#97c43c', '#d0d64a'], fondo: '#1f5a34' },
  4: { rama: '#7a5490', tronco: '#6c4a86', tierra: '#4c3a78', pasto: '#4a6ac8', brizna: '#6a8ae8', musgos: ['#3f5cb8', '#5a7ed8', '#80a4f0'], hojas: ['#2a3a88', '#3a4ea6', '#4e68c4', '#6e8ade', '#a0b0f6'], fondo: '#1e2868' },
  5: { rama: '#7f8c78', tronco: '#748470', tierra: '#6a7a68', pasto: '#6cc49a', brizna: '#8cd8ac', musgos: ['#4fa880', '#74c496', '#a0dcb0'], hojas: ['#2f8474', '#469c82', '#62b490', '#88cca2', '#b8e2ba'], fondo: '#246660' },
  6: { rama: '#8a4a58', tronco: '#7c4256', tierra: '#5a3064', pasto: '#b0568c', brizna: '#d070a0', musgos: ['#a04a84', '#c0649a', '#e08ab0'], hojas: ['#5a2a78', '#7a3888', '#a04a90', '#c8629a', '#f08aa8'], fondo: '#44205e' },
  7: { rama: '#6a3444', tronco: '#5e2e40', tierra: '#46203a', pasto: '#e8902a', brizna: '#ffb43a', musgos: ['#c8602a', '#e88a30', '#ffb84a'], hojas: ['#8a2a3a', '#b03e34', '#d25a30', '#ee8430', '#ffb840'], fondo: '#641e38' },
  8: { rama: '#c08a48', tronco: '#b27c42', tierra: '#94663a', pasto: '#94c43a', brizna: '#b8dc4a', musgos: ['#88a834', '#b0c844', '#d8e060'], hojas: ['#4a8a3a', '#6ea23a', '#98bc3e', '#c8d048', '#f4e060'], fondo: '#346a36' },
};
const P = {};
export const usaZona = z => { Object.assign(P, PALETAS[z]); P.musgo = PALETAS[z].musgo || rgba(P.musgos[1], .8); };
usaZona(1);

/* ---------- Piezas del arbol (4 px = 1 unidad) ---------- */
export function rama(g) { // 512 x 48 unidades: x 0..2048, eje en y=0
  const p = []; const R = rng(3), N = 90;
  for (let i = 0; i <= N; i++) { const t = i / N; p.push([t * 1990, -(74 - 40 * t) * (1 + .05 * Math.sin(t * 23) + .04 * Math.sin(t * 51))]); }
  for (let k = 1; k < 8; k++) { const a = -Math.PI / 2 + k / 8 * Math.PI; p.push([1990 + Math.cos(a) * 34, Math.sin(a) * 34]); }
  for (let i = N; i >= 0; i--) { const t = i / N; p.push([t * 1990, (74 - 40 * t) * (1 + .05 * Math.sin(t * 19 + 1) + .04 * Math.sin(t * 43))]); }
  pinta(g, p, P.rama, { size: 130, line: 7, tex: .7, detail: k => {
    for (let i = 0; i < 80; i++) { const x = R() * 1950, t = x / 1990, h = 60 - 34 * t, y = (R() - .5) * 2 * h, l = 50 + R() * 150; brush(k, curve([[x, y], [x + l / 2, y + (R() - .5) * 10], [x + l, y + (R() - .5) * 8]], 6), 5 + R() * 4, R() < .6 ? 'rgba(84,34,28,.42)' : 'rgba(255,200,120,.34)', .2); }
    for (const [x, r] of [[330, 24], [900, 19], [1420, 15]]) { k.strokeStyle = 'rgba(84,34,28,.6)'; for (const q of [1, .55]) { k.lineWidth = 6; k.beginPath(); k.ellipse(x, 4, r * q * 1.6, r * q, 0, 0, TAU); k.stroke(); } }
    // Musgo por arriba.
    for (let i = 0; i < 26; i++) { const x = 40 + R() * 1500, t = x / 1990; const m = oval(x, -(74 - 40 * t) - 4, 40 + R() * 80, 15 + R() * 9); trace(k, m); k.fillStyle = P.musgo; k.fill(); }
  } });
}
export function tronco(g) { // 160 x 512 unidades, repite en vertical: x -320..320, y 0..2048
  const H = 2048, R = rng(11), ancho = (y, s) => 268 + 12 * Math.sin(y / H * TAU * 3 + s) + 8 * Math.sin(y / H * TAU * 7 + s * 2), p = [];
  for (let y = -200; y <= H + 200; y += 20) p.push([-ancho(y, 1), y]); for (let y = H + 200; y >= -200; y -= 20) p.push([ancho(y, 4), y]);
  const L = Array.from({ length: 150 }, () => [(R() - .5) * 500, R() * H, 90 + R() * 240, R(), 6 + R() * 8, (R() - .5) * 26]);
  pinta(g, p, P.tronco, { size: 420, line: 8, tex: 0, grad: 0, detail: k => vuelta(3, H, d => {
    for (const [x, y, l, q, w, b] of L) brush(k, curve([[x, y + d], [x + b, y + l / 2 + d], [x + b * .2, y + l + d]], 8), w, q < .6 ? 'rgba(78,30,30,.36)' : 'rgba(255,196,120,.28)', .15);
    for (const [x, y, r] of [[-90, 420, 58], [110, 1350, 46]]) { k.fillStyle = 'rgba(66,26,28,.55)'; k.beginPath(); k.ellipse(x, y + d, r * .55, r, .1, 0, TAU); k.fill(); k.strokeStyle = 'rgba(66,26,28,.5)'; k.lineWidth = 8; for (const q of [1.35, 1.75]) { k.beginPath(); k.ellipse(x, y + d, r * .55 * q, r * q, .1, 0, TAU); k.stroke(); } }
    const Q = rng(31); for (const [x, y, a, b] of [[-262, 260, 44, 120], [-268, 940, 38, 150], [266, 1720, 34, 110], [-258, 1650, 40, 80]]) for (let i = 0; i < 46; i++) { const u = Q() * TAU, r = Math.sqrt(Q()); k.fillStyle = P.musgos[i / 16 | 0]; k.beginPath(); k.ellipse(x + Math.cos(u) * a * r, y + d + Math.sin(u) * b * r, 11 + Q() * 9, 8 + Q() * 6, 0, 0, TAU); k.fill(); }
  }) });
}
export function hojaG(g, x, y, l, a, c, w = .3, o = {}) { // Hoja ancha con nervio y algun corte.
  g.save(); g.translate(x, y); g.rotate(a); const p = blob([[0, 0], [l * .12, -l * w * .55], [l * .4, -l * w], [l * .75, -l * w * .68], [l, l * .02], [l * .74, l * w * .62], [l * .4, l * w * .86], [l * .12, l * w * .5]]);
  pinta(g, p, c, { size: l * w * 1.3, line: 6, tex: .8, ...o, detail: k => { const n = mix(c, '#ffffa0', .45), q = mix(c, '#0c4a3a', .4); for (let i = 1; i < 7; i++) { const t = i / 7.5, e = w * Math.sin(Math.pow(t, .8) * Math.PI) * l; for (const s of [-1, 1]) brush(k, curve([[l * t * .92, 0], [l * (t * .92 + .07), s * e * .5], [l * (t * .92 + .1), s * e * .86]], 5), 4.5, rgba(q, .5), .2); } brush(k, curve([[0, 0], [l * .5, -l * .012], [l * .96, l * .015]]), 9, n, .3); } }); g.restore();
}
export const COPAS = [[150, 95], [210, 120], [285, 150], [170, 165], [330, 120], [380, 190]];
export function copa(g, i) { // Seis montones de hojas, centrados en (0,0): fondo oscuro, hojas en anillos y remate claro
  const R = rng(40 + i * 7), [rx, ry] = COPAS[i], C = P.hojas;
  pinta(g, blob(Array.from({ length: 16 }, (_, k) => { const a = k / 16 * TAU, q = k % 2 ? .68 : .86; return [Math.cos(a) * rx * q, Math.sin(a) * ry * q]; })), P.fondo, { size: 120, line: 6 });
  for (const [d, n, tono] of [[.66, 1, 0], [.44, .85, 1], [.2, .6, 1.8], [.02, .3, 2.5]]) { const N = Math.max(4, Math.round((rx + ry) / 26 * n)), S = [];
    for (let k = 0; k < N; k++) { const a = (k + R() * .8) / N * TAU, q = R(), l = 100 + q * 60, x = Math.cos(a) * rx * d + (R() - .5) * 34, y = Math.sin(a) * ry * d + (R() - .5) * 26 - (tono > 1 ? ry * .1 : 0);
      const v = Math.atan2(Math.sin(a) + .55, Math.cos(a) * 1.25) + (R() - .5) * .7, atras = tono > 1.5 ? .45 : .15; S.push([x - Math.cos(v) * l * atras, y - Math.sin(v) * l * atras, v, q, l]); }
    S.sort((p, q) => (tono > 1.5 ? p[1] - q[1] : q[1] - p[1])).forEach(([x, y, v, q, l]) => hojaG(g, x, y, l, v, C[clamp(Math.floor(tono + q * 1.5 + (y < 0 ? .6 : 0)), 0, 4)], .27 + q * .08)); }
}
export function flor(g) { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .2; pinta(g, move(blob([[0, 0], [36, -30], [84, -28], [104, 0], [84, 28], [36, 30]]), 0, 0, 1, a), '#ff5f8a', { size: 60, line: 6 }); } pinta(g, oval(0, 0, 32, 30), '#ffd23a', { line: 6 }); }

/* ---------- Suelo ---------- */
const suelo = (x, W) => 40 + 9 * Math.sin(x / W * TAU * 2) + 6 * Math.sin(x / W * TAU * 5 + 1);
function piedras(k, W, y0, y1, n, seed) { const R = rng(seed); const L = Array.from({ length: n }, () => [R() * W, y0 + R() * (y1 - y0), 12 + R() * 26, R() * 3, R()]);
  vuelta(3, W, d => { for (const [x, y, r, a, q] of L) { const p = blob(Array.from({ length: 7 }, (_, i) => { const t = i / 7 * TAU; const e = r * (.8 + .25 * Math.sin(i * 3 + a)); return [x + d + Math.cos(t) * e * 1.3, y + Math.sin(t) * e]; })); trace(k, p); k.fillStyle = q < .5 ? 'rgba(74,30,44,.3)' : 'rgba(255,196,140,.26)'; k.fill(); } }); }
export function pasto(g) { // 512 x 64 unidades, repite en horizontal: x 0..2048, y 0..256; el pie pisa en y=40
  const W = 2048, p = [], R = rng(21); for (let x = -300; x <= W + 300; x += 16) p.push([x, suelo(x, W)]); p.push([W + 300, 700], [-300, 700]);
  pinta(g, p, P.tierra, { size: 300, line: 0, tex: 0, grad: 0, depth: 0, rim: 0, detail: k => { piedras(k, W, 150, 205, 11, 5);
    k.save(); k.filter = 'blur(12px)'; k.fillStyle = 'rgba(60,20,50,.45)'; k.beginPath(); k.moveTo(-300, 0); for (let x = -300; x <= W + 300; x += 16) k.lineTo(x, suelo(x, W) + 82); k.lineTo(W + 300, 0); k.fill(); k.restore(); } });
  // Alfombra de hierba con flecos por debajo.
  const q = []; for (let x = -300; x <= W + 300; x += 8) q.push([x, suelo(x, W)]); for (let x = W + 300; x >= -300; x -= 8) { const f = Math.abs(((x / 64) % 1 + 1) % 1 - .5) * 2, h = 34 + 20 * Math.sin(Math.floor(x / 64 + 1000) % 32 * 2.4); q.push([x, suelo(x, W) + 42 + (1 - f * f) * h]); }
  pinta(g, q, P.pasto, { size: 90, line: 6.5, tex: 0, grad: 0, detail: k => { const Q = rng(8), L = Array.from({ length: 220 }, () => [Q() * W, 8 + Q() * 60, 14 + Q() * 22, Q()]); vuelta(3, W, d => { for (const [x, y, l, c] of L) brush(k, curve([[x + d, suelo(x, W) + y + l], [x + d + 3, suelo(x, W) + y + l * .4], [x + d + 9 * (c - .4), suelo(x, W) + y]], 4), 6, c < .5 ? 'rgba(24,110,60,.45)' : 'rgba(210,245,110,.5)', .2); }); } });
  const T = Array.from({ length: 16 }, (_, i) => [(i + R() * .7) * W / 16, .7 + R() * .6]);
  vuelta(3, W, d => { for (const [x, s] of T) for (const a of [-.55, -.1, .4]) { const l = 44 * s * (a === -.1 ? 1.25 : 1), X = x + d, Y = suelo(x, W) + 10; pinta(g, blob([[X - 8, Y], [X - 5 + Math.sin(a) * l * .5, Y - l * .5], [X + Math.sin(a) * l * 1.1, Y - l], [X + 6 + Math.sin(a) * l * .45, Y - l * .4], [X + 8, Y]], 6), P.brizna, { size: 22, line: 4, tex: 0 }); } });
}
export function tierra(g) { const W = 1024; g.fillStyle = P.tierra; g.fillRect(0, 0, W, W); vuelta(3, W, d => { g.save(); g.translate(0, d); piedras(g, W, 50, W - 50, 32, 5); g.restore(); }); }

/* ---------- Adornos ---------- */
export const ADORNOS = {
  raices: g => { const p = [...curve([[-268, -330], [-276, -170], [-330, -70], [-430, -16], [-420, 14], [-300, 6], [-230, 22], [-120, 4], [-40, 24], [60, 6], [150, 24], [250, 6], [330, 18], [436, 12], [440, -16], [340, -70], [284, -170], [270, -330]], 8)];
    pinta(g, p, P.tronco, { size: 420, line: 8, tex: 0, grad: 0, detail: k => { const R = rng(4); for (let i = 0; i < 46; i++) { const x = (R() - .5) * 480, y = -330 + R() * 220, s = x / 260; brush(k, curve([[x, y], [x * 1.04, y + 80], [x + s * (50 + R() * 60), y + 150 + R() * 90]], 8), 6 + R() * 7, R() < .6 ? 'rgba(78,30,30,.36)' : 'rgba(255,196,120,.28)', .15); } } });
    // Se funde con el tronco por arriba.
    g.save(); g.globalCompositeOperation = 'destination-out'; const q = g.createLinearGradient(0, -332, 0, -230); q.addColorStop(0, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(-600, -400, 1200, 170); g.restore(); },
  arbusto: g => { const C = P.hojas.slice(1); [[-2.7, 170], [-.45, 175], [-2.3, 200], [-.85, 200], [-1.9, 215], [-1.25, 220], [-1.57, 170]].forEach(([a, l], i) => hojaG(g, 0, 8, l, a, C[i % 4], .27)); },
  piedra: g => pinta(g, blob([[-90, 0], [-98, -46], [-60, -92], [6, -104], [70, -84], [104, -36], [96, 0], [0, 6]]), '#9d8fa8', { line: 7, on: [{ p: oval(-20, -100, 80, 26), color: '#7cc04a', soft: 1 }] }),
  hongo: g => { pinta(g, blob([[-18, -60], [18, -60], [22, -20], [28, 0], [-28, 0], [-22, -20]]), '#ffe9c4', { line: 6 }); pinta(g, blob([[-66, -54], [-52, -100], [0, -124], [52, -100], [66, -54], [0, -44]]), '#f2503f', { line: 7, on: [[-28, -90, 14], [18, -100, 12], [40, -68, 9], [-4, -64, 9]].map(([x, y, r]) => ({ p: oval(x, y, r * 1.2, r), color: '#fff3d8' })) }); },
  letrero: g => { pinta(g, blob([[-14, -150], [14, -150], [16, -70], [18, 4], [-18, 4], [-16, -70]]), '#a8653a', { line: 6 }); pinta(g, [...curve([[-104, -238], [0, -246], [92, -240]]), ...curve([[92, -240], [140, -196], [94, -150]], 4), ...curve([[94, -150], [0, -144], [-108, -152]]), ...curve([[-108, -152], [-100, -196], [-104, -238]], 4)], '#d99a52', { line: 7, detail: k => { for (const y of [-218, -176]) brush(k, curve([[-90, y], [0, y + 5], [84, y - 2]]), 5, 'rgba(110,50,30,.35)', .2); } }); },
  canasta: g => { pinta(g, ribbon(curve([[-88, -96], [-70, -190], [0, -222], [70, -190], [88, -96]]), () => 11), '#b87638', { size: 24, line: 6 }); pinta(g, blob([[-108, -110], [0, -118], [108, -110], [98, -50], [74, 0], [0, 8], [-74, 0], [-98, -50]]), '#d99a48', { line: 7, detail: k => { for (let j = 0; j < 4; j++) for (let i = -4; i <= 4; i++) { const x = i * 25 + (j % 2) * 12, y = -92 + j * 26; brush(k, curve([[x - 12, y], [x, y - 5], [x + 12, y]], 4), 9, j % 2 ? 'rgba(130,70,30,.5)' : 'rgba(255,225,150,.55)', .5); } } }); pinta(g, ribbon(curve([[-112, -112], [0, -118], [112, -112]]), () => 13), '#b87638', { size: 26, line: 6 }); },
  hoja_premio: g => hojaG(g, -70, 40, 190, -.5, '#ffc52e', .3),
};

/* ---------- Fondos: 1536 px de ancho = 1024 unidades, repiten en horizontal, sin contorno ---------- */
export const G = (g, p, c, o = {}) => Object.assign(Object.create(gouache), { shadeTo: o.sombra || '#2c5a78', lightTo: o.luz || '#fff0a8' }).shape(g, p, c, { crisp: 1, ...o });
export const frond = (x, y, a, l, caida) => { // Hoja de palma: borde superior liso, inferior en flecos.
  const L = curve([[x, y], [x + Math.cos(a) * l * .5, y + Math.sin(a) * l * .5], [x + Math.cos(a) * l * .95, y + Math.sin(a) * l * .8 + caida]], 9), n = L.length, up = [], dn = [];
  L.forEach(([X, Y], i) => { const t = i / (n - 1), w = l * .16 * Math.sin(Math.PI * Math.pow(t, .7)); up.push([X, Y - w * .35]); dn.push([X + (i % 2 ? 4 : -2), Y + (i % 2 ? w * 1.35 : w * .5)]); }); return [...up, ...dn.reverse()]; };
export function palma(g, x, y, h, inc, c, tr, seed, o = {}) { const R = rng(seed); G(g, ribbon(curve([[x, y], [x + inc * .3, y - h * .5], [x + inc, y - h]]), t => h * (.045 - .018 * t)), tr, { seed, k: h * .05, ...o });
  for (const a of [-1.95, -1.2, -2.95, -.2, -2.6, -.55, -2.25, -.9]) G(g, frond(x + inc, y - h, a, h * (.42 + R() * .1), h * (.16 + R() * .08)), mix(c, '#ffffff', R() * .08), { seed: seed + 1, k: h * .05, dir: a, ...o }); }
export function platanera(g, x, y, h, c, seed, o = {}) { const R = rng(seed); G(g, ribbon([[x, y], [x + 2, y - h * .3], [x, y - h * .55]], t => h * (.06 - .015 * t)), mix(c, '#c9b050', .35), { seed, k: h * .06, ...o });
  for (const [a, l] of [[-2.75, .55], [-.4, .55], [-2.3, .66], [-.85, .66], [-1.85, .72], [-1.3, .72]]) { const w = h * .1; const L = curve([[x, y - h * .5], [x + Math.cos(a) * h * l * .55, y - h * .5 + Math.sin(a) * h * l * .75], [x + Math.cos(a) * h * l * 1.05, y - h * .5 + Math.sin(a) * h * l * .72]], 12); const n = L.length;
    const p = ribbon(L, t => w * Math.pow(Math.sin(Math.PI * clamp(t * .94 + .03)), .6)); G(g, p, mix(c, R() < .5 ? '#d8f060' : '#0c5a50', R() * .18), { seed: seed + n, k: h * .06, dir: a, ...o }); g.strokeStyle = 'rgba(240,250,160,.55)'; g.lineWidth = h * .012; trace(g, L, false); g.stroke(); } }
export const nube = (x, y, w, h, seed) => { // Union de bolas sobre una base plana y suave.
  const R = rng(seed), n = 7, B = Array.from({ length: n }, (_, i) => { const t = (i + .5) / n, H = Math.sin(t * Math.PI), r = w * (.07 + .075 * H) * (.85 + R() * .3); const o = i % (n - 1) ? .7 : .12; return [x - w / 2 + w * .08 + t * w * .84, y - r * o - h * .38 * H * R(), r]; }), p = []; // Las bolas de los extremos se apoyan en la base: puntas redondas.
  const A = B[0][0] - B[0][2], Z = B[n - 1][0] + B[n - 1][2];
  for (let i = 0; i <= 150; i++) { const X = A + i / 150 * (Z - A); let Y = y; for (const [bx, by, r] of B) { const d = r * r - (X - bx) ** 2; if (d > 0) Y = Math.min(Y, by - Math.sqrt(d)); } p.push([X, Y]); }
  for (let i = 150; i >= 0; i -= 5) { const t = i / 150; p.push([A + t * (Z - A), y + Math.pow(Math.sin(t * Math.PI), .5) * h * .17 + 3 * Math.sin(t * 21)]); } return p; };
export const FONDOS = {
  cielo: { h: 1536, op: 1, f: g => { const W = 1536; const q = g.createLinearGradient(0, 0, 0, 1536); [['0', '#1fa3c4'], ['.35', '#5cc9cf'], ['.6', '#ffe2a0'], ['.8', '#ffb87a'], ['1', '#ff9a78']].forEach(([a, c]) => q.addColorStop(+a, c)); g.fillStyle = q; g.fillRect(0, 0, W * 2, 1536);
    const s = g.createRadialGradient(1010, 1000, 10, 1010, 1000, 520); s.addColorStop(0, 'rgba(255,250,210,1)'); s.addColorStop(.13, 'rgba(255,244,180,.95)'); s.addColorStop(.16, 'rgba(255,232,150,.55)'); s.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = s; g.fillRect(480, 470, 1050, 1066);
    const R = rng(2); for (let i = 0; i < 260; i++) { const x = R() * W, y = R() * 1536, l = 120 + R() * 260; g.lineCap = 'round'; const c = R() < .6 ? 'rgba(255,255,255,.035)' : 'rgba(20,110,160,.03)'; for (const d of [-W, 0, W]) { g.strokeStyle = c; g.lineWidth = 12 + 24 * ((i * 7 % 10) / 10); g.beginPath(); g.moveTo(x + d, y); g.quadraticCurveTo(x + d + l / 2, y - 14, x + d + l, y); g.stroke(); } }
    for (const [x, y, w, h, c] of [[250, 330, 460, 150, '#fff8e6'], [1180, 210, 340, 100, '#fdf6e4'], [760, 560, 380, 100, '#fff0cf'], [1420, 720, 420, 120, '#ffe6bf'], [240, 860, 360, 90, '#ffd9ae']]) vuelta(3, W, d => G(g, nube(x + d, y, w, h, 3 + x), c, { seed: 9 + x, k: 26, sombra: '#e58a86', shade: .5, light: .5, dir: -.2 })); } },
  mar: { h: 760, f: g => { const W = 1536, isla = (x, y, w, h, c, s) => vuelta(3, W, d => G(g, blob([[x - w / 2 + d, y + 20], [x - w * .36 + d, y - h * .45], [x - w * .12 + d, y - h], [x + w * .1 + d, y - h * .82], [x + w * .34 + d, y - h * .4], [x + w / 2 + d, y + 20]]), c, { seed: s, k: 24, sombra: '#3a7aa0' }));
    isla(1230, 300, 420, 130, '#8fc7c4', 3); isla(250, 300, 560, 190, '#79bdb4', 4);
    // El gran arbol de la canasta, a lo lejos.
    vuelta(3, W, d => { g.save(); g.translate(d, 0); G(g, ribbon(curve([[236, 170], [246, 90], [240, 20]]), t => 20 - 8 * t), '#8a8f8a', { seed: 2, k: 10 }); for (const [x, y, r, s] of [[180, 40, 60, 1], [300, 40, 62, 2], [240, -5, 74, 3], [215, 45, 50, 4], [275, 55, 46, 5]]) G(g, blob(Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU, k = r * (i % 2 ? .92 : 1.08); return [x + Math.cos(a) * k * 1.15, y + 40 + Math.sin(a) * k * .8]; })), '#74bd9a', { seed: s, k: 16, sombra: '#2f7f94' }); g.restore(); });
    for (const [x, h, i, s] of [[430, 120, 26, 5], [90, 100, -20, 6], [1130, 90, -16, 7], [1330, 110, 22, 8]]) vuelta(3, W, d => palma(g, x + d, 262, h, i, '#5fae9c', '#8a8f8a', s, { sombra: '#2f7f94' }));
    const q = g.createLinearGradient(0, 290, 0, 760); q.addColorStop(0, '#7fdccb'); q.addColorStop(.3, '#2fb8bd'); q.addColorStop(1, '#12809c'); g.fillStyle = q; g.fillRect(0, 290, W * 2, 470);
    const R = rng(5); for (let i = 0; i < 330; i++) { const t = Math.pow(R(), 1.4), y = 296 + t * 450, l = 18 + t * 130, x = R() * W, near = Math.exp(-(((x - 1010) / 190) ** 2)); g.lineCap = 'round'; g.lineWidth = 2 + t * 7; const c = R() < .35 + near * .5 ? `rgba(255,244,190,${.35 + near * .5})` : 'rgba(10,100,140,.28)'; for (const d of [-W, 0, W]) { g.strokeStyle = c; g.beginPath(); g.moveTo(x + d, y); g.quadraticCurveTo(x + d + l / 2, y - 4 - t * 5, x + d + l, y); g.stroke(); } } } },
  selva: { h: 1000, f: g => { const W = 1536, loma = (y0, a, f, c, s) => { const p = []; for (let x = -200; x <= W + 400; x += 20) p.push([x, y0 + a * Math.sin(x / W * TAU * f + s) + a * .4 * Math.sin(x / W * TAU * 3 + s * 2)]); p.push([W + 400, 1100], [-200, 1100]); G(g, p, c, { seed: s, k: 44, sombra: '#0f5f6a' }); };
    for (const [x, h, i, s] of [[180, 330, 50, 11], [860, 380, -60, 12], [1300, 300, 40, 13]]) vuelta(3, W, d => palma(g, x + d, 470, h, i, '#4fae86', '#9a8a70', s, { sombra: '#17707a' })); loma(430, 34, 2, '#55b487', 2);
    for (const [x, h, s] of [[60, 270, 21], [520, 330, 22], [1080, 300, 23], [1420, 250, 24]]) vuelta(3, W, d => platanera(g, x + d, 610, h, '#3fa468', s, { sombra: '#0f5f6a' })); loma(580, 30, 1, '#3f9f68', 4);
    for (const [x, h, s] of [[300, 330, 31], [780, 280, 32], [1240, 350, 33]]) vuelta(3, W, d => platanera(g, x + d, 800, h, '#2c8c58', s, { sombra: '#0b4a5c' })); loma(770, 26, 2, '#2b8557', 5); } },
  cerca_abajo: { h: 420, f: g => { const W = 1536, R = rng(6), L = Array.from({ length: 26 }, (_, i) => [(i + R() * .8) * W / 26, 440, 190 + R() * 170, -Math.PI / 2 + (R() - .5) * 1.5, R()]); g.filter = 'blur(1.6px)'; for (const [x, y, l, a, q] of L) vuelta(3, W, d => { const c = mix('#0f5a4c', '#1d7a4a', q), w = l * .17, e = curve([[x + d, y], [x + d + Math.cos(a) * l * .6, y + Math.sin(a) * l * .7], [x + d + Math.cos(a) * l * 1.15, y + Math.sin(a) * l * .85]], 10); G(g, ribbon(e, t => w * Math.pow(Math.sin(Math.PI * clamp(t * .95 + .03)), .7)), c, { seed: 60 + (q * 99 | 0), k: 20, sombra: '#0a2a44', luz: '#bfe060', light: .5 }); g.strokeStyle = 'rgba(190,230,110,.35)'; g.lineWidth = 3.5; trace(g, e, false); g.stroke(); }); } },
  cerca_arriba: { h: 330, f: g => { const W = 1536, R = rng(16), L = Array.from({ length: 15 }, (_, i) => [(i + R() * .8) * W / 15, -30, 150 + R() * 170, Math.PI / 2 + (R() - .5) * 1.7, R()]); g.filter = 'blur(1.6px)'; for (const [x, y, l, a, q] of L) vuelta(3, W, d => { const e = curve([[x + d, y], [x + d + Math.cos(a) * l * .6, y + Math.sin(a) * l * .5], [x + d + Math.cos(a) * l * .95, y + Math.sin(a) * l]], 10); G(g, ribbon(e, t => l * .16 * Math.pow(Math.sin(Math.PI * clamp(t * .95 + .03)), .7)), mix('#0f5a4c', '#1d7a4a', q), { seed: 80 + (q * 99 | 0), k: 20, sombra: '#0a2a44', luz: '#d6e860', light: .6 }); g.strokeStyle = 'rgba(190,230,110,.35)'; g.lineWidth = 3.5; trace(g, e, false); g.stroke(); }); } },
};
// Pinta un poco mas de W y funde el sobrante con el principio: la textura tampoco muestra union.
export function mosaico(n, F = FONDOS[n]) {
  const W = 1536, M = 180, oy = F.oy ?? ({ mar: 90, selva: 90 }[n] || 0), mk = w => { const c = document.createElement('canvas'); c.width = w; c.height = F.h + oy; return c; };
  const a = mk(W + M), g = a.getContext('2d'); g.lineCap = g.lineJoin = 'round'; g.translate(0, oy); F.f(g);
  const o = mk(W), k = o.getContext('2d'); k.drawImage(a, 0, 0);
  const s = mk(M), q = s.getContext('2d'); q.drawImage(a, -W, 0); // sobrante, que se desvanece hacia la derecha
  const h = mk(M), e = h.getContext('2d'); e.drawImage(a, 0, 0);
  const grad = (c, x, y) => { const r = c.createLinearGradient(0, 0, M, 0); r.addColorStop(0, `rgba(0,0,0,${x})`); r.addColorStop(1, `rgba(0,0,0,${y})`); c.globalCompositeOperation = 'destination-in'; c.fillStyle = r; c.fillRect(0, 0, M, 9999); };
  grad(q, 1, 0); grad(e, 0, 1); k.clearRect(0, 0, M, 9999); k.globalCompositeOperation = 'lighter'; k.drawImage(s, 0, 0); k.drawImage(h, 0, 0);
  return o;
}
