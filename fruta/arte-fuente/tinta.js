// Estilo elegido para el juego: masas de color pintadas, contorno castano de grosor variable
// y luz calida de tarde por detras. Se usa sin conexion, asi que puede permitirse desenfoques.
import { TAU, lerp, clamp, mix, rgba, rng, trace, box } from './base.js';

export const TINTA = '#3b1a1c', SOMBRA = '#3a1c5c', LUZ = '#ffd873';

// Capa del tamano justo de la pieza (en pixeles reales), no del lienzo entero.
const zona = (g, p, m) => { const t = g.getTransform(), q = box(p.map(([x, y]) => [t.a * x + t.c * y + t.e, t.b * x + t.d * y + t.f])), k = Math.hypot(t.a, t.b) * m, W = g.canvas.width, H = g.canvas.height;
  const x = clamp(Math.floor(q.x - k), 0, W - 1), y = clamp(Math.floor(q.y - k), 0, H - 1); return { x, y, w: Math.max(1, clamp(Math.ceil(q.x + q.w + k), 0, W) - x), h: Math.max(1, clamp(Math.ceil(q.y + q.h + k), 0, H) - y), t }; };
const layer = z => { const c = document.createElement('canvas'); c.width = z.w; c.height = z.h;
  const k = c.getContext('2d'); k.setTransform(z.t.a, z.t.b, z.t.c, z.t.d, z.t.e - z.x, z.t.f - z.y); k.lineCap = k.lineJoin = 'round'; return k; };
const hash = p => Math.abs(Math.round(p[0][0] * 31 + p[0][1] * 17 + p.length * 7 + p[p.length >> 1][0] * 5)) + 1;

// Normales hacia afuera de un contorno cerrado.
export function normals(p) {
  let A = 0; const n = p.length;
  for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; }
  const s = A > 0 ? 1 : -1;
  return p.map((_, i) => { const a = p[(i - 1 + n) % n], b = p[(i + 1) % n], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [s * (b[1] - a[1]) / d, -s * (b[0] - a[0]) / d]; });
}
// Contorno que respira: fino donde pega la luz, grueso abajo.
export function contour(g, p, w, color = TINTA, seed = 1) {
  const N = normals(p), n = p.length, R = rng(seed), f = [R() * TAU, R() * TAU];
  g.strokeStyle = g.fillStyle = color; g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = p[i], b = p[(i + 1) % n], [x, y] = N[i], u = i / n * TAU;
    const k = clamp(.62 + .5 * (x * .25 + y * .85) + .1 * Math.sin(u * 3 + f[0]) + .08 * Math.sin(u * 7 + f[1]), .3, 1.25);
    g.lineWidth = w * k; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke();
  }
}
// Trazo con punta afinada, para bocas, cejas y pelos.
export function brush(g, p, w, color = TINTA, ends = .25) {
  const n = p.length, A = [], B = []; let r = 0;
  for (let i = 0; i < n; i++) {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = i / (n - 1 || 1);
    r = w / 2 * lerp(ends, 1, Math.pow(Math.sin(clamp(t, .001, .999) * Math.PI), .6)); const nx = -(b[1] - a[1]) / d * r, ny = (b[0] - a[0]) / d * r;
    A.push([p[i][0] + nx, p[i][1] + ny]); B.push([p[i][0] - nx, p[i][1] - ny]);
  }
  g.fillStyle = color; g.beginPath(); [...A, ...B.reverse()].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath();
  g.fill();
  if (color[0] === '#') { const e = w / 2 * ends; for (const [x, y] of [p[0], p[n - 1]]) { g.beginPath(); g.arc(x, y, e, 0, TAU); g.fill(); } }
}
// Pelitos hacia afuera en el borde de una mancha.
export function fur(g, p, color, len, R, every = 2) {
  const N = normals(p);
  for (let i = 0; i < p.length; i += every) {
    const [x, y] = p[i], [nx, ny] = N[i], l = len * (.5 + R() * .8), lean = .5;
    g.fillStyle = color; g.beginPath(); const tx = -ny, ty = nx, w = len * .32;
    g.moveTo(x + tx * w - nx * 2, y + ty * w - ny * 2); g.quadraticCurveTo(x + nx * l * .5, y + ny * l * .5, x + nx * l + tx * l * lean * (R() - .3), y + ny * l + l * .35);
    g.quadraticCurveTo(x + nx * l * .3, y + ny * l * .3, x - tx * w - nx * 2, y - ty * w - ny * 2); g.fill();
  }
}

/* o.on: manchas [{p,color,soft,fur}] pintadas dentro antes de la sombra
   o.line: grosor del contorno (0 = ninguno)   o.depth: fuerza de la sombra
   o.rim: fuerza de la luz del borde           o.tex: textura del pincel   o.detail(g): trazos finales */
export function pinta(g, p, color, o = {}) {
  const b = box(p), S = o.size ?? Math.min(b.w, b.h), T0 = g.getTransform(), k = Math.hypot(T0.a, T0.b), R = rng(o.seed ?? hash(p));
  const Z = zona(g, p, 14), L = layer(Z), depth = o.depth ?? 1, rim = o.rim ?? 1;
  trace(L, p); L.fillStyle = color; L.fill(); L.globalCompositeOperation = 'source-atop';
  // Variacion de tono, de arriba calido a abajo profundo.
  const G = L.createLinearGradient(b.x, b.y, b.x + b.w * .2, b.y + b.h);
  G.addColorStop(0, rgba(mix(color, LUZ, .5), .5 * rim)); G.addColorStop(.45, rgba(color, 0)); G.addColorStop(1, rgba(mix(color, '#c02a4e', .5), .4 * depth));
  if (o.grad !== 0) L.fillStyle = G, L.fillRect(b.x - 9, b.y - 9, b.w + 18, b.h + 18);
  for (const m of o.on || []) {
    L.save(); if (m.soft) L.filter = `blur(${m.soft * k}px)`; L.globalAlpha = m.a ?? 1;
    trace(L, m.p); L.fillStyle = m.color; L.fill(); if (m.fur) fur(L, m.p, m.color, m.fur, R, m.every); L.restore();
  }
  // Pinceladas: siguen la forma, casi transparentes.
  const tex = o.tex ?? 1;
  if (tex) { const n = Math.round(clamp(b.w * b.h / (S * S) * 90, 40, 700)), q = clamp(S * .13, 5, 46);
    for (let i = 0; i < n; i++) { const x = b.x + R() * b.w, y = b.y + R() * b.h, a = (o.dir ?? -.7) + (R() - .5) * .8, l = q * (1 + R() * 1.6);
      const c = R() < .5 ? '#fff2c4' : '#5b1450'; for (let j = -2; j <= 2; j++) { L.strokeStyle = rgba(c, .03 * tex * R() * 1.6); L.lineWidth = q * .13 * (1 + R()); const ox = -Math.sin(a) * j * q * .13, oy = Math.cos(a) * j * q * .13;
        L.beginPath(); L.moveTo(x + ox, y + oy); L.quadraticCurveTo(x + ox + Math.cos(a) * l / 2 + (R() - .5) * q * .3, y + oy + Math.sin(a) * l / 2, x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l); L.stroke(); } } }
  // Medialunas: todo menos la forma desplazada.
  const moon = (dx, dy, blur, c, a, op) => { const m = layer(Z); m.fillStyle = c; m.fillRect(b.x - S, b.y - S, b.w + 2 * S, b.h + 2 * S);
    m.globalCompositeOperation = 'destination-out'; m.filter = `blur(${blur * k}px)`; trace(m, p.map(([x, y]) => [x + dx, y + dy])); m.fillStyle = '#000'; m.fill(); m.filter = 'none'; m.globalCompositeOperation = 'destination-in'; trace(m, p); m.fill(); L.save(); L.setTransform(1, 0, 0, 1, 0, 0); L.globalCompositeOperation = op || 'source-atop'; L.globalAlpha = a; L.drawImage(m.canvas, 0, 0); L.restore(); };
  // La sombra multiplica hacia rosa calido para que los colores claros no se ensucien.
  if (depth) { moon(-S * .1, -S * .17, S * .1, '#d9809a', .6 * depth, 'multiply'); moon(-S * .05, -S * .09, S * .012, '#c0709c', .6 * depth, 'multiply'); }
  if (rim) { moon(S * .05, S * .07, S * .045, LUZ, .55 * rim); moon(S * .018, S * .028, S * .006, '#fff3bf', .85 * rim); }
  o.detail?.(L);
  // Grano muy leve de papel.
  if (o.grain !== 0) for (let i = 0, n = Math.min(5000, b.w * b.h / 14); i < n; i++) { L.fillStyle = R() < .5 ? 'rgba(255,240,200,.07)' : 'rgba(60,10,60,.04)'; L.fillRect(b.x + R() * b.w, b.y + R() * b.h, 1 + R(), 1 + R()); }
  if (o.line !== 0) contour(g, p, (o.line ?? clamp(S * .06, 4, 9)) * 2, o.ink || TINTA, hash(p));
  o.encima?.(L);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(L.canvas, Z.x, Z.y); g.restore();
}
