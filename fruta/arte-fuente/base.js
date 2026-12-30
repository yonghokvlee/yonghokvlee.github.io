// Utilidades de dibujo compartidas por los tres estilos.
export const TAU = Math.PI * 2;
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };

export function rng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

const parse = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const hex = a => '#' + a.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
export const mix = (a, b, t) => { const A = parse(a), B = parse(b); return hex(A.map((v, i) => lerp(v, B[i], t))); };
export const rgba = (c, a) => { const [r, g, b] = parse(c); return `rgba(${r},${g},${b},${a})`; };

// Curva cerrada suave por los puntos dados, devuelta como polilinea densa.
export function blob(p, n = 10) {
  const out = [], L = p.length;
  for (let i = 0; i < L; i++) {
    const a = p[(i - 1 + L) % L], b = p[i], c = p[(i + 1) % L], d = p[(i + 2) % L];
    for (let k = 0; k < n; k++) out.push(cr(a, b, c, d, k / n));
  }
  return out;
}
export function curve(p, n = 10) {
  const out = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
    for (let k = 0; k < n; k++) out.push(cr(a, b, c, d, k / n));
  }
  out.push(p[p.length - 1]);
  return out;
}
const cr = (a, b, c, d, t) => [0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t
  + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t));

export function oval(x, y, rx, ry, rot = 0, n = 40) {
  const c = Math.cos(rot), s = Math.sin(rot);
  return Array.from({ length: n }, (_, i) => { const a = i / n * TAU, u = Math.cos(a) * rx, v = Math.sin(a) * ry;
    return [x + u * c - v * s, y + u * s + v * c]; });
}
// Cinta de ancho variable alrededor de una linea.
export function ribbon(line, w) {
  const A = [], B = [], n = line.length;
  for (let i = 0; i < n; i++) {
    const p = line[Math.max(0, i - 1)], q = line[Math.min(n - 1, i + 1)];
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / d, ny = (q[0] - p[0]) / d, r = w(i / (n - 1));
    A.push([line[i][0] + nx * r, line[i][1] + ny * r]); B.push([line[i][0] - nx * r, line[i][1] - ny * r]);
  }
  const e = line[n - 1], f = line[n - 2], a0 = Math.atan2(e[1] - f[1], e[0] - f[0]), r = w(1), cap = [];
  for (let k = 1; k < 8; k++) { const a = a0 + Math.PI / 2 - k / 8 * Math.PI; cap.push([e[0] + Math.cos(a) * r, e[1] + Math.sin(a) * r]); }
  return [...A, ...cap, ...B.reverse()];
}
export const move = (p, dx, dy, s = 1, rot = 0) => { const c = Math.cos(rot) * s, k = Math.sin(rot) * s;
  return p.map(([x, y]) => [x * c - y * k + dx, x * k + y * c + dy]); };

export function trace(ctx, p, close = true) {
  ctx.beginPath(); p.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); if (close) ctx.closePath();
}
export function box(p) {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  for (const [x, y] of p) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); }
  return { x: a, y: b, w: c - a, h: d - b };
}
// Dibuja una vez en un lienzo aparte y lo reutiliza en cada cuadro.
export function bake(x, y, w, h, s, draw) {
  const c = document.createElement('canvas'); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s);
  const g = c.getContext('2d'); g.scale(s, s); g.translate(-x, -y); g.lineCap = g.lineJoin = 'round'; draw(g);
  return { c, x, y, w: c.width / s, h: c.height / s };
}
export const put = (ctx, b) => ctx.drawImage(b.c, b.x, b.y, b.w, b.h);
