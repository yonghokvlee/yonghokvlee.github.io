// Vecinos: muñecos de madera torneada y pintada.
import { THREE, pintura, G, malla, grupo } from './taller.js';
const P = Math.PI;
const PIEL = { a: '#f3c6a0', b: '#dea676', c: '#bf8152', d: '#93603c' };
const TINTA = '#2a1c1a';

// punto sobre la cabeza y giro para que la pieza quede pegada a ella
const en = (x, y, d = 0) => { const r = 0.582, z = Math.sqrt(r * r - (x * 0.97) ** 2 - y * y), n = [x / r, y / r, z / r]; return [[x + n[0] * d, y + n[1] * d, z + n[2] * d], [-Math.asin(n[1]) , Math.atan2(n[0], n[2]), 0]]; };
const sobre = (geo, mat, x, y, d = 0, giro = 0, esc = 1) => { const [p, r] = en(x, y, d); const m = malla(geo, mat, [0, 0, 0], [0, 0, giro], esc); const g = grupo(m); g.position.set(...p); g.rotation.set(r[0], r[1], 0, 'YXZ'); return g; };
function cara(piel, e, o = {}) {
  const h = [], T = pintura(TINTA, { liso: 1, r: 0.25, c: 1 });
  for (const s of [-1, 1]) {
    const x = s * 0.205;
    if (e === 'feliz' || e === 'lleno') h.push(sobre(G.toro(0.078, 0.024, P), T, x, 0.0, 0.0));
    else if (e === 'boca') h.push(sobre(G.esfera(0.125, 28), pintura('#ffffff', { liso: 1, c: 1 }), x, 0.09, 0.0, 0, [1, 1.1, 0.35]), sobre(G.esfera(0.062, 20), T, x * 0.93, 0.07, 0.045, 0, [1, 1, 0.3]));
    else h.push(sobre(G.esfera(0.08, 28), T, x, 0.03, 0.0, 0, [0.88, e === 'apuro' ? 0.86 : 1.12, 0.35]), sobre(G.esfera(0.024, 12), pintura('#ffffff', { liso: 1 }), x - 0.024, 0.066, 0.024));
    const inc = e === 'apuro' ? 0.4 : 0.1, dy = e === 'boca' ? 0.29 : e === 'feliz' || e === 'lleno' ? 0.215 : e === 'apuro' ? 0.17 : 0.2;
    if (!o.sinCejas) h.push(sobre(G.capsula(0.021, 0.1), pintura(o.cejas ?? TINTA, { liso: 1 }), s * 0.215, dy, 0.0, P / 2 - s * inc));
    h.push(sobre(G.esfera(0.1, 24), pintura(o.cachete ?? '#e8604c', { liso: 1, a: 0.5 }), s * 0.36, -0.125, -0.006, 0, [1, 0.82, 0.1]));
    if (e === 'lleno') h.push(sobre(G.esfera(0.2, 28), pintura(piel), s * 0.36, -0.2, -0.03, 0, [1, 0.95, 0.9]));
  }
  h.push(sobre(G.esfera(0.07, 24), pintura(new THREE.Color(piel).multiplyScalar(0.86).getStyle()), 0, -0.055, 0.02));
  if (e === 'boca') return h.concat(sobre(G.esfera(0.235, 36), pintura(new THREE.Color(piel).multiplyScalar(0.72).getStyle(), { liso: 1 }), 0, -0.25, -0.03, 0, [1.06, 1.06, 0.3]), sobre(G.esfera(0.215, 36), pintura('#5e151c', { liso: 1, r: 0.8 }), 0, -0.25, 0.0, 0, [1, 1, 0.28]), sobre(G.esfera(0.13, 24), pintura('#ef6a72', { liso: 1 }), 0, -0.36, 0.045, 0, [1, 0.62, 0.3]));
  if (e === 'lleno') return h.concat(sobre(G.toro(0.05, 0.022), T, 0, -0.24, 0.02, 0, [1.3, 0.8, 1]));
  if (!o.barba) {
    if (e === 'feliz') {
      const b = new THREE.Shape(); b.absarc(0, 0, 0.125, P, 0, false); b.closePath();
      const g = new THREE.ExtrudeGeometry(b, { depth: 0.03, bevelEnabled: false, curveSegments: 28 });
      const y = o.bigote ? -0.24 : -0.185;
      h.push(sobre(g, pintura('#7a2226', { liso: 1 }), 0, y, 0.0), sobre(G.caja(0.18, 0.04, 0.03, 0.01), pintura('#fffaf0', { liso: 1 }), 0, y - 0.022, 0.022));
    } else if (e === 'apuro') h.push(sobre(G.toro(0.075, 0.019, P * 0.8), T, 0, -0.3, 0.0, P * 0.1));
    else h.push(sobre(G.toro(0.09, 0.019, P * 0.8), T, 0, -0.17, 0.0, P * 1.1));
  }
  return h;
}
const cuerpo = (color, o = {}) => {
  const g = [malla(G.torno([[0, 0.62], [0.2, 0.61], [0.36, 0.52], [0.5, 0.28], [0.6, -0.1], [0.66, -0.6], [0.66, -1.1]]), color)];
  const radio = y => { const t = [[0.62, 0], [0.61, .2], [0.52, .36], [0.28, .5], [-0.1, .6], [-0.6, .66], [-1.1, .66]]; for (let i = 1; i < t.length; i++) if (y >= t[i][0]) { const [y0, r0] = t[i - 1], [y1, r1] = t[i]; return r0 + (r1 - r0) * (y0 - y) / (y0 - y1); } return .66; };
  (o.rayas || []).forEach(([y, c, w = 0.035]) => g.push(malla(new THREE.CylinderGeometry(radio(y + w) + 0.012, radio(y - w) + 0.012, w * 2, 56), c, [0, y, 0])));
  // brazos cortos torneados
  const pose = { boca: [[0.75, 0.4, 0.05], -0.62, [0.99, 0.74, 0.08]], apuro: [[0.7, 0.24, 0.2], -0.1, [0.62, 0.7, 0.4]] }[o.pose] || [[0.63, -0.12, 0.08], 0.3, [0.74, -0.52, 0.12]];
  for (const s of [-1, 1]) g.push(malla(G.capsula(0.15, 0.5), o.manga ?? color, [s * pose[0][0], pose[0][1], pose[0][2]], [0.12, 0, s * pose[1]]), malla(G.esfera(0.135, 28), o.piel, [s * pose[2][0], pose[2][1], pose[2][2]]));
  if (o.cuello) g.push(malla(G.toro(0.27, 0.075), o.cuello, [0, 0.56, 0], [P / 2, 0, 0]));
  if (o.delantal) {
    g.push(malla(G.casco(0.69, P, P * 0.22, P * 0.56), pintura(o.delantal, { doble: 1 }), [0, -0.5, 0.01], [0, 0, 0], [1, 1.18, 1.0]));
    for (const s of [-1, 1]) g.push(malla(G.tubo([[s * 0.3, 0.15, 0.55], [s * 0.3, 0.42, 0.38], [s * 0.24, 0.58, 0.12]], 0.035), o.delantal));
  }
  if (o.botones) for (let i = 0; i < 3; i++) g.push(malla(G.esfera(0.042, 20), o.botones, [0, 0.26 - i * 0.24, radio(0.26 - i * 0.24) + 0.005], [0, 0, 0], [1, 1, 0.5]));
  if (o.corbata) g.push(malla(G.extruir([[0, 0.1], [0.07, 0.04], [0.1, -0.42], [0, -0.55], [-0.1, -0.42], [-0.07, 0.04]], 0.03, 0.015), o.corbata, [0, 0.34, 0.55], [-0.25, 0, 0]));
  if (o.tirantes) for (const s of [-1, 1]) g.push(malla(G.tubo([[s * 0.33, -0.7, 0.6], [s * 0.31, -0.1, 0.56], [s * 0.26, 0.35, 0.42], [s * 0.2, 0.58, 0.15]], 0.045), o.tirantes));
  if (o.overol) g.push(malla(G.tornoRecto([[0.69, -1.1], [0.69, -0.6], [0.635, -0.15], [0.62, -0.13]]), pintura(o.overol, { doble: 1 })), malla(G.caja(0.62, 0.42, 0.07, 0.04), o.overol, [0, 0.03, 0.57], [-0.17, 0, 0]), malla(G.caja(0.26, 0.17, 0.04, 0.03), o.overol, [0, 0.04, 0.625], [-0.17, 0, 0]));
  if (o.mochila) for (const s of [-1, 1]) g.push(malla(G.tubo([[s * 0.42, -0.45, 0.48], [s * 0.4, 0.1, 0.44], [s * 0.34, 0.45, 0.2], [s * 0.34, 0.45, -0.2]], 0.06), o.mochila));
  return g;
};
const PELO = {
  corto: c => [malla(G.casco(0.62, P * 0.5), c, [0, 0.05, -0.05], [-0.42, 0, 0])],
  copete: c => [malla(G.casco(0.62, P * 0.5), c, [0, 0.05, -0.05], [-0.42, 0, 0]), malla(G.esfera(0.22), c, [0.12, 0.55, 0.3], [0, 0, -0.35], [1.7, 0.75, 1])],
  raya: c => [malla(G.casco(0.625, P * 0.47), c, [0, 0.04, -0.04], [-0.34, 0, 0.16]), malla(G.esfera(0.2), c, [-0.24, 0.42, 0.33], [0, 0, 0.6], [1.35, 0.6, 0.8])],
  chongo: c => [malla(G.casco(0.62, P * 0.52), c, [0, 0.04, -0.05], [-0.4, 0, 0]), malla(G.esfera(0.25), c, [0, 0.72, -0.08], [0, 0, 0], [1, 0.85, 1])],
  trenzas: c => [malla(G.casco(0.62, P * 0.52), c, [0, 0.04, -0.05], [-0.4, 0, 0]), [-1, 1].map(s => [0, 1, 2, 3].map(i => malla(G.esfera(0.135 - i * 0.012), c, [s * (0.56 + i * 0.02), -0.2 - i * 0.17, 0.12]))), [-1, 1].map(s => malla(G.esfera(0.075), '#f6c445', [s * 0.62, -0.86, 0.14]))],
  largo: c => [malla(G.casco(0.63, P * 0.52), c, [0, 0.04, -0.05], [-0.4, 0, 0]), malla(G.casco(0.68, P * 0.86, P * 0.98, P * 1.04), pintura(c, { doble: 1 }), [0, -0.05, -0.04], [0, 0, 0], [1, 1.25, 0.95])],
  colochos: c => { const h = []; for (let i = 0; i < 46; i++) { const y = 1 - i / 45 * 1.35, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996; const p = [Math.cos(a) * r * 0.58, y * 0.58 + 0.09, Math.sin(a) * r * 0.58 - 0.08]; if (p[2] > 0.26 && p[1] < 0.42) continue; h.push(malla(G.esfera(0.17, 20), c, p)); } return h; },
  colitas: c => [malla(G.casco(0.62, P * 0.5), c, [0, 0.05, -0.05], [-0.42, 0, 0]), [-1, 1].map(s => [malla(G.esfera(0.2), c, [s * 0.66, 0.34, -0.05]), malla(G.toro(0.09, 0.035), '#ef4f3c', [s * 0.53, 0.3, -0.03], [0, P / 2, 0])])],
  calvo: c => [malla(G.casco(0.6, P * 0.36), c, [0, -0.02, -0.07], [-1.75, 0, 0], [1.03, 1, 1.0]), [-1, 1].map(s => malla(G.esfera(0.13), c, [s * 0.545, 0.0, 0], [0, 0, 0], [0.5, 1.35, 1]))],
};
const EXTRA = {
  lentes: c => [[-1, 1].map(s => sobre(G.toro(0.15, 0.022), pintura(c, { liso: 1 }), s * 0.205, 0.03, 0.05)), malla(G.capsula(0.02, 0.06), pintura(c, { liso: 1 }), [0, 0.05, 0.625], [0, 0, P / 2])],
  bigote: c => [-1, 1].map(s => sobre(G.esfera(0.12), c, s * 0.1, -0.155, 0.01, -s * 0.28, [1.35, 0.52, 0.4])),
  barba: c => [malla(G.casco(0.625, P * 0.37), c, [0, -0.045, 0.0], [P * 0.88, 0, 0]), [-1, 1].map(s => sobre(G.esfera(0.12), c, s * 0.1, -0.15, 0.03, -s * 0.2, [1.3, 0.55, 0.45])), sobre(G.capsula(0.03, 0.09), '#8d3430', 0, -0.245, 0.045, P / 2)],
  sombrero: (c, c2) => [malla(G.torno([[0, 0.36], [0.24, 0.35], [0.36, 0.3], [0.42, 0.06], [0.5, 0.0], [0.86, 0.03], [0.93, 0.09], [0.86, 0.0], [0.5, -0.05]]), pintura(c, { doble: 1, b: 1.4 }), [0, 0.45, -0.04], [-0.1, 0, 0]), malla(G.cil(0.425, 0.445, 0.09), c2, [0, 0.51, -0.045], [-0.1, 0, 0])],
  gorra: (c, c2) => [malla(G.casco(0.64, P * 0.42), c, [0, 0.12, -0.05], [-0.26, 0, 0]), malla(G.cil(0.36, 0.36, 0.05), c2 ?? c, [0, 0.36, 0.46], [0.05, 0, 0], [1.05, 1, 0.9]), malla(G.esfera(0.05), c2 ?? c, [0, 0.74, -0.2])],
  casco: c => [malla(G.casco(0.73, P * 0.56), pintura(c, { c: 1, r: 0.3, doble: 1 }), [0, 0.06, -0.1], [-0.62, 0, 0]), malla(G.casco(0.738, P * 0.5, P * 0.42, P * 0.16), pintura('#ffffff', { doble: 1 }), [0, 0.06, -0.1], [-0.62, 0, 0])],
  constructor: c => [malla(G.casco(0.62, P * 0.5), c, [0, 0.27, -0.07], [-0.14, 0, 0]), malla(G.cil(0.7, 0.72, 0.05), c, [0, 0.29, -0.02], [-0.14, 0, 0]), malla(G.toro(0.615, 0.05, P), c, [0, 0.27, -0.07], [0, P / 2, 0.0])],
  aretes: c => [-1, 1].map(s => malla(G.toro(0.075, 0.02), pintura(c, { liso: 1, m: 0.6, r: 0.3 }), [s * 0.57, -0.2, 0.08], [0, 0.4, 0])),
  flor: c => [[0, 1, 2, 3, 4].map(i => malla(G.esfera(0.075), c, [0.42 + Math.cos(i * 1.257) * 0.09, 0.4 + Math.sin(i * 1.257) * 0.09, 0.37])), malla(G.esfera(0.055), '#f6c445', [0.43, 0.4, 0.43])],
  audifonos: c => [malla(G.toro(0.66, 0.045, P), c, [0, 0.05, 0]), [-1, 1].map(s => malla(G.cil(0.17, 0.17, 0.12), c, [s * 0.62, 0.0, 0.02], [0, 0, P / 2]))],
  panuelo: c => [malla(G.casco(0.64, P * 0.5), c, [0, 0.06, -0.05], [-0.36, 0, 0]), malla(G.esfera(0.11), c, [0.0, -0.05, -0.65])],
  diadema: c => malla(G.toro(0.635, 0.045, P), c, [0, 0.08, 0.06], [-0.25, 0, 0]),
  visera: c => [malla(G.toro(0.545, 0.065), c, [0, 0.33, -0.03], [P / 2 - 0.16, 0, 0]), malla(G.cil(0.34, 0.34, 0.04), c, [0, 0.38, 0.44], [0.0, 0, 0])],
};
export const VECINOS = {
  mirna: { p: 'b', c: ['#e9506e', { delantal: '#fff4e0' }], pelo: ['chongo', '#7d7873'], ex: [['aretes', '#f2c14e'], ['lentes', '#4a2c2a']] },
  chente: { p: 'c', c: ['#f5efe2', { tirantes: '#7a4a2c' }], pelo: ['calvo', '#e8e4dc'], ex: [['sombrero', '#ecd49b', '#7a3b2a'], ['bigote', '#f3efe8']] },
  kevin: { p: 'b', c: ['#3f8fe0', { mochila: '#f3b62f', rayas: [[-0.05, '#ffffff'], [-0.2, '#ffffff']] }], pelo: ['copete', '#2c1d18'], ex: [] },
  lupita: { p: 'a', c: ['#ffcf3f', { cuello: '#ffffff' }], pelo: ['colitas', '#3a221a'], ex: [] },
  beto: { p: 'c', c: ['#f0632f', { overol: '#2f4f86' }], pelo: ['corto', '#1f1613'], ex: [['gorra', '#2f4f86', '#f3b62f'], ['bigote', '#1f1613']] },
  seno: { p: 'a', c: ['#3aa88f', { botones: '#fff4e0', cuello: '#fff4e0' }], pelo: ['largo', '#6b3a22'], ex: [['lentes', '#c23b3b']] },
  chejo: { p: 'c', c: ['#8f9aa8', { rayas: [[-0.1, '#f7d23c', 0.05], [-0.45, '#f7d23c', 0.05]], manga: '#f0632f' }], pelo: ['corto', '#231815'], ex: [['constructor', '#ffc62b']] },
  tono: { p: 'b', c: ['#d8352f', { rayas: [[0.1, '#2b2b33', 0.04]] }], pelo: ['corto', '#1f1613'], ex: [['casco', '#d8352f']] },
  lic: { p: 'a', c: ['#39405a', { cuello: '#ffffff', corbata: '#d8352f' }], pelo: ['raya', '#2a1d18'], ex: [['lentes', '#22222a']] },
  yoli: { p: 'c', c: ['#8a56c9', { delantal: '#f7a8bd' }], pelo: ['colochos', '#2b1a14'], ex: [['aretes', '#f2c14e'], ['flor', '#ff6f61']] },
  meches: { p: 'd', c: ['#2f7d5b', { rayas: [[-0.3, '#ffd75e'], [-0.42, '#ef4f3c']] }], pelo: ['trenzas', '#5d5652'], ex: [['aretes', '#f2c14e']] },
  dj: { p: 'b', c: ['#22242e', { rayas: [[0, '#ff5fa2', 0.05]] }], pelo: ['corto', '#33d1c1'], ex: [['audifonos', '#ff5fa2']] },
  tere: { p: 'b', c: ['#f48fb1', { cuello: '#ffffff', botones: '#ffffff' }], pelo: ['chongo', '#241712'], ex: [['visera', '#ffffff']] },
  abuelo: { p: 'a', c: ['#a9763f', { cuello: '#7b5129', botones: '#f5e5c8' }], pelo: ['calvo', '#f3efe8'], ex: [['lentes', '#4a4036'], ['barba', '#f3efe8']] },
  nina: { p: 'd', c: ['#49b9e6', { rayas: [[-0.2, '#ffffff'], [0.05, '#ffffff']] }], pelo: ['colochos', '#1c1311'], ex: [['diadema', '#ffcf3f']] },
  profe: { p: 'c', c: ['#ffffff', { rayas: [[-0.1, '#2aa36b', 0.06]], cuello: '#2aa36b' }], pelo: ['corto', '#3b2b25'], ex: [['visera', '#2aa36b'], ['barba', '#3b2b25']] },
  paco: { p: 'a', c: ['#ffffff', { delantal: '#7fb7e6' }], pelo: ['corto', '#8a8178'], ex: [['panuelo', '#ffffff'], ['bigote', '#8a8178']] },
  chusita: { p: 'c', c: ['#5b7fe8', { cuello: '#fff4e0', botones: '#fff4e0' }], pelo: ['chongo', '#f3efe8'], ex: [['lentes', '#c23b6b'], ['flor', '#ffd23f']] },
  rolo: { p: 'd', c: ['#ffd23f', { cuello: '#2b2b33', botones: '#2b2b33' }], pelo: ['corto', '#1c1311'], ex: [['gorra', '#2b2b33', '#ffd23f']] },
  walter: { p: 'b', c: ['#2c3a57', { rayas: [[-0.1, '#f7d23c', 0.05], [-0.35, '#e8ecee', 0.03]] }], pelo: ['corto', '#231815'], ex: [['constructor', '#e8392c'], ['bigote', '#231815']] },
  pili: { p: 'c', c: ['#7bc043', { rayas: [[-0.05, '#ffffff', 0.05]], cuello: '#ffffff' }], pelo: ['trenzas', '#2b1a14'], ex: [] },
  iris: { p: 'b', c: ['#f2884b', { overol: '#3aa6a0' }], pelo: ['largo', '#d2452d'], ex: [['aretes', '#3aa6a0']] },
  gladis: { p: 'd', c: ['#58c1c9', { cuello: '#ffffff' }], pelo: ['raya', '#1c1311'], ex: [['diadema', '#ffffff'], ['aretes', '#ffffff']] },
  nacho: { p: 'a', c: ['#a33b52', { botones: '#f2c14e', cuello: '#2b2b33' }], pelo: ['largo', '#2a1d18'], ex: [['sombrero', '#2b2b33', '#f2c14e'], ['barba', '#2a1d18']] },
};
export function vecino(id, expr = 'normal') {
  const d = VECINOS[id], piel = PIEL[d.p];
  const barba = d.ex.some(x => x[0] === 'barba'), blanco = ['calvo'].includes(d.pelo[0]);
  const conGorro = d.ex.some(x => ['sombrero', 'gorra', 'casco', 'constructor'].includes(x[0]));
  const cab = grupo(malla(G.esfera(0.6, 64), piel, [0, 0, 0], [0, 0, 0], [1, 0.97, 0.97]),
    [-1, 1].map(s => malla(G.esfera(0.11), piel, [s * 0.585, -0.02, 0], [0, 0, 0], [0.6, 1, 1])),
    cara(piel, expr, { barba, bigote: d.ex.some(x => x[0] === 'bigote'), sinCejas: d.ex.some(x => ['casco'].includes(x[0])), cejas: blanco ? '#efe9de' : TINTA }),
    conGorro && d.pelo[0] === 'calvo' ? PELO.calvo(d.pelo[1]) : (conGorro && d.pelo[0] !== 'largo' ? malla(G.casco(0.612, P * 0.5), d.pelo[1], [0, 0.0, -0.06], [-0.55, 0, 0]) : PELO[d.pelo[0]](d.pelo[1])),
    d.ex.map(([k, ...a]) => EXTRA[k](...a)));
  cab.position.y = 1.0; if (expr === 'feliz') cab.rotation.z = 0.07; if (expr === 'apuro') cab.rotation.z = -0.05;
  const c = grupo(cuerpo(d.c[0], { ...(d.c[1] || {}), piel, pose: expr }));
  const g = grupo(c, cab); g.rotation.y = -0.12; return g;
}
