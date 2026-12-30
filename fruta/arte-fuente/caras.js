// Las diez caras, comunes a todos los animales. Cada animal solo dice donde van ojos, boca y mejillas.
import { TAU, curve, blob, oval, trace, mix, clamp } from './base.js';
import { brush, TINTA, contour } from './tinta.js';
export const CARAS = ['normal', 'parpadeo', 'feliz', 'esfuerzo', 'acido', 'puaj', 'guau', 'amor', 'mareo', 'dormido'];
const O = '#2a1226';

function ojo(g, x, y, rx, ry, iris, o = {}) {
  const { lx = .12, ly = 0, lid = 0, tilt = 0 } = o;
  g.save();
  if (lid) { const h = y - ry + ry * 2 * lid, k = tilt * rx; g.beginPath(); g.moveTo(x - rx - 9, h - k + 2); g.quadraticCurveTo(x, h - 6, x + rx + 9, h + k + 2); g.lineTo(x + rx + 9, y + ry + 9); g.lineTo(x - rx - 9, y + ry + 9); g.clip(); }
  g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU);
  if (o.blanco) { // Ojo muy abierto: se ve el blanco y la pupila encoge.
    g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = 6; g.strokeStyle = TINTA; g.stroke();
    g.fillStyle = iris; g.beginPath(); g.ellipse(x + 4, y + 2, rx * .5, ry * .46, 0, 0, TAU); g.fill();
    g.fillStyle = O; g.beginPath(); g.ellipse(x + 4, y + 2, rx * .32, ry * .32, 0, 0, TAU); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 3, y - 6, rx * .17, 0, TAU); g.fill(); g.restore(); return;
  }
  g.fillStyle = O; g.fill(); g.clip();
  const G = g.createLinearGradient(0, y - ry, 0, y + ry); G.addColorStop(.35, mix(iris, O, .9)); G.addColorStop(1, iris);
  g.fillStyle = G; g.beginPath(); g.ellipse(x + rx * lx * .4, y + ry * .06, rx * .84, ry * .86, 0, 0, TAU); g.fill();
  g.fillStyle = O; g.beginPath(); g.ellipse(x + rx * lx, y + ry * ly, rx * .5, ry * .56, 0, 0, TAU); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - rx * .22 + rx * lx, y - ry * .38 + ry * ly + (lid ? ry * .42 : 0), rx * .34, ry * .3, -.3, 0, TAU); g.fill();
  g.globalAlpha = .85; g.beginPath(); g.arc(x + rx * .38, y + ry * .42, rx * .15, 0, TAU); g.fill(); g.globalAlpha = 1;
  g.restore();
  if (lid) { const h = y - ry + ry * 2 * lid, k = tilt * rx; brush(g, curve([[x - rx * 1.02, h - k + 3], [x, h - 3], [x + rx * 1.06, h + k + 3]]), 9, TINTA, .5); }
}
const arco = (g, x, y, rx, h, w = 11) => brush(g, curve([[x - rx, y], [x - rx * .55, y - h * .8], [x, y - h], [x + rx * .55, y - h * .8], [x + rx, y]]), w, TINTA, .45);
const lagrima = (g, x, y, s) => { const p = blob([[x, y - 15 * s], [x + 8 * s, y], [x + 6 * s, y + 9 * s], [x, y + 12 * s], [x - 6 * s, y + 9 * s], [x - 8 * s, y]]); trace(g, p); g.fillStyle = '#7fdcf5'; g.fill(); g.lineWidth = 3.5; g.strokeStyle = '#2a7fa8'; g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 2 * s, y + 2 * s, 2.6 * s, 0, TAU); g.fill(); };

function boca(g, tipo, a) {
  const w = a.boca.w / 2; g.save(); g.translate(a.boca.x, a.boca.y); g.rotate(a.boca.r || 0);
  const abierta = (p, len) => { trace(g, p); g.fillStyle = '#6b1230'; g.fill(); g.save(); g.clip(); if (len) { trace(g, len); g.fillStyle = '#ff7d86'; g.fill(); } g.restore(); contour(g, p, 9, TINTA, 3); };
  if (tipo === 'sonrisa') { brush(g, curve([[-w, -6], [-w * .5, 8], [0, 12], [w * .5, 7], [w, -8]]), 9, TINTA, .4); brush(g, curve([[-w - 6, -9], [-w, -5], [-w + 3, 1]]), 7); }
  if (tipo === 'grande') { const p = blob([[-w, -8], [-w * .4, -1], [w * .4, -1], [w, -10], [w * .75, 26], [0, 46], [-w * .72, 28]]); abierta(p, oval(0, 42, w * .6, 20)); }
  if (tipo === 'dientes') { const p = blob([[-w * .85, -8], [0, -11], [w * .85, -10], [w * .82, 15], [0, 20], [-w * .82, 17]]); trace(g, p); g.fillStyle = '#fffaf0'; g.fill(); g.save(); g.clip(); for (const x of [-.5, 0, .5]) brush(g, [[x * w, -14], [x * w + 1, 0], [x * w, 24]], 5, '#b98b86', .9); brush(g, [[-w, 4], [0, 6], [w, 4]], 5, '#b98b86', .9); g.restore(); contour(g, p, 9, TINTA, 3); }
  if (tipo === 'fruncida') { g.scale(1.45, 1.45); // Labios apretados, chupados hacia dentro.
    const p = blob([[-24, 0], [-15, -15], [-4, -9], [2, -11], [15, -15], [25, 0], [16, 16], [1, 19], [-15, 15]]); trace(g, p); g.fillStyle = '#ff7f8a'; g.fill();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-9, -6, 6, 3, -.4, 0, TAU); g.fill(); contour(g, p, 6.5, TINTA, 2);
    brush(g, curve([[-15, 2], [-5, -2], [1, 4], [7, -2], [17, 2]]), 5); }
  if (tipo === 'lengua') { brush(g, curve([[-w, 4], [-w * .6, -8], [-w * .15, 4], [w * .35, -6], [w * .9, 4]]), 9, TINTA, .4);
    const p = blob([[-w * .25, 1], [w * .42, -4], [w * .5, 28], [w * .3, 50], [w * .02, 52], [-w * .2, 32]]); trace(g, p); g.fillStyle = '#ff7d86'; g.fill(); contour(g, p, 8, TINTA, 2); brush(g, curve([[w * .12, 6], [w * .15, 20], [w * .15, 34]]), 5, '#c9435f'); }
  if (tipo === 'o') abierta(blob([[0, -18], [19, -6], [19, 22], [0, 38], [-19, 22], [-19, -6]]), oval(0, 34, 15, 13));
  if (tipo === 'ondas') brush(g, curve([[-w, 0], [-w * .66, -10], [-w * .33, 6], [0, -8], [w * .33, 6], [w * .66, -8], [w, 2]]), 9, TINTA, .5);
  if (tipo === 'oh') abierta(blob([[0, -7], [10, 1], [8, 12], [0, 15], [-9, 11], [-10, 1]]));
  g.restore();
}

export function cara(g, id, a) {
  const E = [a.ojoN, a.ojoL], dos = f => E.forEach((e, i) => f(e, i ? 1 : -1, i));
  const rubor = (c0, k = 1, c = c0[1] === 'f' ? a.rubor || c0 : c0) => a.mejillas.forEach(([x, y, r]) => { g.save(); g.filter = 'blur(5px)'; g.globalAlpha = .62; g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r * k, r * .66 * k, 0, 0, TAU); g.fill(); g.restore(); });
  const ceja = (e, dy, k, w = 10) => brush(g, curve([[e.x - e.rx * .8, e.y - e.ry - dy - k * 10], [e.x, e.y - e.ry - dy - 7], [e.x + e.rx * .8, e.y - e.ry - dy + k * 10]]), w, TINTA, .4);
  const abre = (o = {}) => dos(e => ojo(g, e.x, e.y, e.rx, e.ry, a.iris, o));
  const B = t => boca(g, t, a);
  switch (id) {
    case 'normal': rubor('#ff6f6a'); a.sueno ? dos((e, s) => ojo(g, e.x, e.y, e.rx, e.ry, a.iris, { lid: a.sueno, tilt: s * .13 })) : abre(); B(a.serio ? 'seria' : 'sonrisa'); if (a.serio) { g.save(); g.translate(a.boca.x, a.boca.y); g.rotate(a.boca.r || 0); brush(g, curve([[-a.boca.w * .4, 2], [0, 5], [a.boca.w * .4, 0]]), 9, TINTA, .4); g.restore(); } break;
    case 'parpadeo': rubor('#ff6f6a'); dos(e => arco(g, e.x, e.y + 4, e.rx, -13)); B('sonrisa'); break;
    case 'feliz': rubor('#ff5f66', 1.15); dos(e => arco(g, e.x, e.y + 9, e.rx * 1.05, 27, 13)); B('grande'); break;
    case 'esfuerzo': rubor('#ff4f4a', 1.2); dos((e, s) => { ojo(g, e.x, e.y + 4, e.rx * .96, e.ry * .88, a.iris, { lid: .24, tilt: s * .16, ly: -.16 }); ceja(e, -4, s * 1.2, 12); }); B('dientes'); break;
    case 'acido': rubor('#ff3f56', 1.5);
      dos((e, s) => { const q = e.rx * 1.05; brush(g, [[e.x + s * q, e.y - 25], [e.x + s * q * .1, e.y - 11], [e.x - s * q * .8, e.y + 3], [e.x + s * q * .1, e.y + 13], [e.x + s * q, e.y + 25]], 14, TINTA, .55); ceja(e, -10, -s * 1.3, 11); });
      lagrima(g, a.ojoN.x - a.ojoN.rx - 13, a.ojoN.y + 22, 1.35); lagrima(g, a.ojoL.x + a.ojoL.rx + 10, a.ojoL.y + 14, 1.1); B('fruncida'); break;
    case 'puaj': rubor('#7fc24a', 1.5); dos((e, s, i) => { ojo(g, e.x, e.y + 3, e.rx * .95, e.ry * .88, a.iris, { lid: i ? .34 : .5, tilt: s * .16, lx: .3, ly: .16 }); ceja(e, i ? 10 : -4, s * 1.1, 11); }); B('lengua'); break;
    case 'guau': rubor('#ff6f6a'); dos((e, s) => { ojo(g, e.x, e.y - 3, e.rx * 1.12, e.ry * 1.1, a.iris, { blanco: 1 }); ceja(e, 17, s * .5, 9); }); B('o'); break;
    case 'amor': rubor('#ff4f7a', 1.4); dos(e => { const k = e.rx / 29, p = blob([[0, -17], [15, -34], [36, -26], [36, 0], [18, 22], [0, 36], [-18, 22], [-36, 0], [-36, -26], [-15, -34]].map(([x, y]) => [e.x + x * k, e.y + y * 1.05])); trace(g, p); g.fillStyle = '#ff3860'; g.fill(); contour(g, p, 8, '#7a1230', 2); g.fillStyle = '#ffd0d8'; g.beginPath(); g.ellipse(e.x - 16 * k, e.y - 15, 8 * k, 6, -.6, 0, TAU); g.fill(); }); B('grande'); break;
    case 'mareo': rubor('#a9c24a', 1.2); dos((e, s) => { trace(g, oval(e.x, e.y, e.rx, e.ry)); g.fillStyle = '#fffaf0'; g.fill(); const p = []; for (let i = 0; i <= 60; i++) { const t = i / 60, r = t * .92, b = t * TAU * 2.3 * s; p.push([e.x + Math.cos(b) * r * e.rx, e.y + Math.sin(b) * r * e.ry]); } brush(g, p, 7, TINTA, .9); }); B('ondas'); break;
    case 'dormido': rubor('#ff6f6a'); dos(e => arco(g, e.x, e.y + 8, e.rx, -15)); B('oh'); { const [x, y] = a.burbuja; g.fillStyle = 'rgba(190,236,255,.75)'; g.beginPath(); g.arc(x, y, 25, 0, TAU); g.fill(); g.lineWidth = 4; g.strokeStyle = '#4a93b5'; g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - 9, y - 10, 7, 5, -.6, 0, TAU); g.fill(); } break;
  }
}
