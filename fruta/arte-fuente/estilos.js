// Tres maneras de pintar la misma forma. Cada estilo recibe polilineas y colores planos.
import { TAU, lerp, clamp, mix, rgba, rng, trace, box, oval } from './base.js';

const wobble = (p, amp, R, freq = 3) => {
  const ph = [R() * TAU, R() * TAU, R() * TAU], n = p.length;
  return p.map(([x, y], i) => { const a = i / n * TAU, k = Math.sin(a * freq + ph[0]) + .6 * Math.sin(a * freq * 2 + ph[1]) + .4 * Math.sin(a * freq * 5 + ph[2]);
    return [x + Math.cos(a * 2 + ph[1]) * k * amp * .5, y + Math.sin(a * 3 + ph[2]) * k * amp * .5]; });
};
let seed = 7;

/* ---------- 1. Acuarela opaca (gouache) ---------- */
function dab(g, x, y, len, wid, ang, color, a, R) {
  const c = Math.cos(ang), s = Math.sin(ang), n = Math.max(3, Math.round(wid / 1.6));
  g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const o = (i / (n - 1) - .5) * wid, t0 = (R() - .5) * len * .35, l = len * (.6 + R() * .5);
    g.strokeStyle = rgba(color, a * (.45 + R() * .75)); g.lineWidth = wid / n * (1 + R() * .7);
    const x0 = x - s * o + c * (t0 - l / 2), y0 = y + c * o + s * (t0 - l / 2), b = (R() - .5) * wid * .3;
    g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + c * l / 2 - s * b, y0 + s * l / 2 + c * b, x0 + c * l, y0 + s * l); g.stroke();
  }
}
export const gouache = {
  id: 'gouache', head: .98, body: 1.06, fps: 0, ink: '#2b1d2b', shadeTo: '#2c2458', lightTo: '#ffe2a0',
  shape(g, p, color, o = {}) {
    const R = rng(o.seed || seed++), b = box(p), size = Math.sqrt(b.w * b.h) || 1, q = wobble(p, o.crisp ? .4 : Math.min(3, size * .012), R);
    const dir = o.dir ?? -.6, k = o.k ?? clamp(size / 9, 5, 60), sh = o.shade ?? .42, li = o.light ?? .4;
    if (o.fur) for (let i = 0; i < q.length; i += 1) for (let j = 0; j < 2; j++) {
      const a = q[i], c = q[(i + 1) % q.length], t = R(), x = lerp(a[0], c[0], t), y = lerp(a[1], c[1], t);
      let nx = c[1] - a[1], ny = a[0] - c[0]; const d = Math.hypot(nx, ny) || 1; nx /= d; ny /= d;
      if ((x - b.x - b.w / 2) * nx + (y - b.y - b.h / 2) * ny < 0) { nx = -nx; ny = -ny; }
      const lit = clamp(.5 - (nx * .5 + ny * .8) * .6), l = o.fur * (.5 + R());
      g.strokeStyle = mix(mix(color, this.shadeTo, sh * .7), mix(color, this.lightTo, li * .6), lit); g.lineWidth = 1.3 + R() * 1.4;
      g.beginPath(); g.moveTo(x - nx * 3, y - ny * 3); g.quadraticCurveTo(x + nx * l * .5, y + ny * l * .5 + 1, x + nx * l + ny * l * .3, y + ny * l * .7 + l * .55); g.stroke();
    }
    g.save(); trace(g, q); g.fillStyle = color; g.fill(); g.clip();
    const n = Math.min(900, Math.round(b.w * b.h / (k * k) * 3.2));
    for (let i = 0; i < n; i++) {
      const u = R(), v = R(), x = b.x + u * b.w, y = b.y + v * b.h, lit = (u * .45 + v * .75) - .58 + (R() - .5) * .22;
      const c = lit > 0 ? mix(color, this.shadeTo, clamp(lit * 1.9) * sh) : mix(color, this.lightTo, clamp(-lit * 1.7) * li);
      dab(g, x, y, k * (1.3 + R()), k * (.45 + R() * .35), dir + (R() - .5) * .6, c, .5, R);
    }
    g.restore();
  },
  tail(g, p, color) { trace(g, p); g.fillStyle = color; g.fill(); g.save(); g.clip(); g.translate(5, 8); trace(g, p); g.lineWidth = 9; g.strokeStyle = rgba(mix(color, this.shadeTo, .5), .4); g.stroke(); g.translate(-9, -13); trace(g, p); g.lineWidth = 5; g.strokeStyle = rgba(mix(color, this.lightTo, .6), .45); g.stroke(); g.restore(); },
  line(g, p, w = 4, color = this.ink) { g.strokeStyle = color; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; trace(g, p, false); g.stroke(); },
  fill(g, p, color) { trace(g, p); g.fillStyle = color; g.fill(); },
  eye(g, x, y, r, lx, ly, iris) {
    r *= .84; g.fillStyle = iris ? iris : '#1d1420'; g.beginPath(); g.ellipse(x, y, r * .92, r * 1.08, 0, 0, TAU); g.fill();
    if (iris) { g.fillStyle = '#1d1420'; g.beginPath(); g.ellipse(x + lx * 3, y + ly * 3, r * .6, r * .82, 0, 0, TAU); g.fill(); }
    else { g.fillStyle = 'rgba(150,84,60,.6)'; g.beginPath(); g.ellipse(x + lx * 2, y + r * .45, r * .55, r * .4, 0, 0, TAU); g.fill(); }
    g.fillStyle = '#fff6e2'; g.beginPath(); g.ellipse(x - r * .28 + lx * 2, y - r * .42 + ly * 2, r * .3, r * .34, -.4, 0, TAU); g.fill();
  },
};

/* ---------- 2. Mochi brillante ---------- */
export const mochi = {
  id: 'mochi', head: 1.14, body: .92, fps: 0, ink: '#4a1d3a', shadeTo: '#b0267a', lightTo: '#fff3b8',
  edge: c => mix(mix(c, '#5a1048', .5), '#2a0b34', .22),
  shape(g, p, color, o = {}) {
    const b = box(p), size = Math.min(b.w, b.h), lw = o.line ?? clamp(size * .07, 3, 6);
    if (lw) { trace(g, p); g.lineJoin = 'round'; g.lineWidth = lw * 2; g.strokeStyle = this.edge(color); g.stroke(); }
    g.save(); trace(g, p);
    const G = g.createLinearGradient(b.x, b.y, b.x + b.w * .25, b.y + b.h);
    G.addColorStop(0, mix(color, '#ffffff', .22 * (o.light ?? 1))); G.addColorStop(.5, color); G.addColorStop(1, mix(color, this.shadeTo, .2 * (o.shade ?? 1)));
    g.fillStyle = G; g.fill(); g.clip();
    const s = g.getTransform().a;
    // Sombra interior abajo a la derecha y luz arriba a la izquierda.
    const inner = (dx, dy, blur, c) => { g.save(); g.shadowColor = c; g.shadowBlur = blur * s; g.shadowOffsetX = dx * s; g.shadowOffsetY = dy * s;
      g.beginPath(); g.rect(b.x - 200, b.y - 200, b.w + 400, b.h + 400); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = '#000'; g.fill('evenodd'); g.restore(); };
    if (!o.flat) { inner(-size * .06, -size * .1, size * .16, rgba(mix(color, this.shadeTo, .55), .55)); inner(size * .04, size * .05, size * .07, 'rgba(255,255,255,.7)'); }
    g.restore();
    if (o.gloss !== 0 && !o.flat) { g.fillStyle = 'rgba(255,255,255,.75)'; const r = size * .07 * (o.gloss ?? 1);
      g.beginPath(); g.ellipse(b.x + b.w * .25, b.y + b.h * .2, r * 1.8, r, -.6, 0, TAU); g.fill(); }
  },
  tail(g, p, color) { trace(g, p); g.lineJoin = 'round'; g.lineWidth = 11; g.strokeStyle = this.edge(color); g.stroke(); g.fillStyle = color; g.fill(); g.save(); g.clip(); g.translate(-3, -4); trace(g, p); g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,.4)'; g.stroke(); g.restore(); },
  line(g, p, w = 5, color = this.ink) { gouache.line(g, p, w * 1.15, color); },
  fill: gouache.fill,
  eye(g, x, y, r, lx, ly, iris) {
    r *= 1.18; const G = g.createLinearGradient(0, y - r, 0, y + r); G.addColorStop(0, '#2a0f2c'); G.addColorStop(.5, iris ? '#7c1220' : '#4a1c3c'); G.addColorStop(1, iris || '#a8506a');
    g.fillStyle = '#2a0f2c'; g.beginPath(); g.ellipse(x, y, r, r * 1.14, 0, 0, TAU); g.fill();
    g.fillStyle = G; g.beginPath(); g.ellipse(x, y + 1, r * .86, r, 0, 0, TAU); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - r * .3 + lx * 3, y - r * .42 + ly * 3, r * .36, r * .4, 0, 0, TAU); g.fill();
    g.beginPath(); g.arc(x + r * .34 + lx * 2, y + r * .4 + ly * 2, r * .17, 0, TAU); g.fill();
  },
};

/* ---------- 3. Lapices de color ---------- */
function pencil(g, p, color, w, a, R, close) {
  const n = p.length, m = close ? n + 6 : n;
  for (let i = 0; i < m - 1; i += 2) {
    const A = p[i % n], B = p[(i + 1) % n], C = p[(i + 2) % n]; if (!close && i + 2 >= n) break;
    g.strokeStyle = rgba(color, a * (.65 + R() * .4)); g.lineWidth = w * (.75 + R() * .5);
    g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.lineTo(...C); g.stroke();
  }
}
export const lapiz = {
  id: 'lapiz', head: 1.05, body: .96, fps: 12, boil: 3, ink: '#3a2a3c', paper: '#fbf3e2',
  shape(g, p, color, o = {}) {
    const R = rng(o.seed || seed++), b = box(p), size = Math.sqrt(b.w * b.h) || 1, dark = mix(color, '#3a1f4a', .5);
    g.save(); trace(g, p); g.fillStyle = mix(color, this.paper, .42); g.fill(); g.clip();
    const ang = o.dir ?? -.95, c = Math.cos(ang), s = Math.sin(ang), D = Math.hypot(b.w, b.h) / 2 + 6, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    const step = o.step ?? clamp(size / 34, 2.1, 6), layer = (col, a, from, st, da) => {
      const c2 = Math.cos(ang + da), s2 = Math.sin(ang + da);
      for (let d = lerp(-D, D, from); d < D; d += st * (.7 + R() * .6)) {
        let t = -D + R() * 14;
        while (t < D) { const l = Math.min(D * 2, 26 + R() * size * .7), j = () => (R() - .5) * 2.2;
          g.strokeStyle = rgba(col, a * (.55 + R() * .6)); g.lineWidth = st * (.55 + R() * .45);
          const x0 = cx + c2 * t - s2 * d, y0 = cy + s2 * t + c2 * d; g.beginPath(); g.moveTo(x0 + j(), y0 + j());
          g.quadraticCurveTo(x0 + c2 * l / 2 + j() * 1.6, y0 + s2 * l / 2 + j() * 1.6, x0 + c2 * l + j(), y0 + s2 * l + j()); g.stroke(); t += l * (.9 + R() * .2); }
      }
    };
    layer(color, .8, 0, step, 0); layer(mix(color, '#ffffff', .15), .4, 0, step * 2.2, .5);
    if (o.shade !== 0) layer(mix(color, '#5a2a6a', .42), .5, .66, step * 1.2, .25);
    g.restore();
    if (o.line !== 0) { g.lineCap = 'round'; const w = o.line ?? clamp(size * .022, 1.6, 3.4);
      pencil(g, wobble(p, 1.3, R), dark, w, .85, R, true); pencil(g, wobble(p, 2, R, 2), dark, w * .6, .55, R, true); }
  },
  tail(g, p, color) { trace(g, p); g.fillStyle = mix(color, this.paper, .2); g.fill(); g.save(); g.clip(); const b = box(p), R = rng(5); g.lineWidth = 2; for (let d = -b.h; d < b.w; d += 4.5) { g.strokeStyle = rgba(mix(color, '#5a2a6a', .25), .3 + R() * .35); g.beginPath(); g.moveTo(b.x + d + b.h, b.y); g.lineTo(b.x + d, b.y + b.h); g.stroke(); } g.restore(); g.strokeStyle = mix(color, '#3a1f4a', .5); g.lineWidth = 2.4; g.lineJoin = 'round'; trace(g, p); g.stroke(); },
  line(g, p, w = 4, color = this.ink) { gouache.line(g, p, w * .8, color); },
  fill: gouache.fill,
  eye(g, x, y, r, lx, ly, iris) {
    r *= .7; x += lx * 3; y += ly * 3;
    if (iris) { g.fillStyle = iris; g.beginPath(); g.ellipse(x, y, r * 1.55, r * 1.6, 0, 0, TAU); g.fill(); g.strokeStyle = this.ink; g.lineWidth = 2; g.stroke(); }
    g.fillStyle = this.ink; g.beginPath(); g.ellipse(x, y, r * .86, r, .1, 0, TAU); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x - r * .28, y - r * .36, r * .26, 0, TAU); g.fill();
  },
};
export const ESTILOS = { gouache, mochi, lapiz };
