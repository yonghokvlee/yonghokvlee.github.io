// Lo común de los prototipos: lienzo, dibujos, partículas, temblor y toques.
import * as S from './sonido.js';
export { S };
export const W = 390,
  H = 780,
  cv = document.querySelector('canvas'),
  x = cv.getContext('2d', { alpha: false }),
  I = {};
export const borde = { x: 0, y: 0 }; // lo que sobra de pantalla a cada lado
let nitidez = 2; // baja sola en teléfonos lentos
const esc = () => {
  const d = Math.min(nitidez, devicePixelRatio || 1),
    k = Math.min(innerWidth / W, innerHeight / H);
  borde.x = Math.min(60, (innerWidth / k - W) / 2);
  borde.y = Math.min(90, (innerHeight / k - H) / 2);
  const w = (W + 2 * borde.x) * k,
    h = (H + 2 * borde.y) * k;
  cv.width = w * d;
  cv.height = h * d;
  cv.style.width = w + 'px';
  cv.style.height = h + 'px';
  K = k * d;
};
let K = 1;
addEventListener('resize', esc);
esc();
export const cargar = () =>
  Promise.all([
    document.fonts.load('40px Poetsen'),
    document.fonts.load('40px DoHyeon', '가'),
    ...Object.entries(window.ARTE).map(
      ([n, u]) =>
        new Promise(ya => {
          const i = new Image();
          i.onload = () => {
            I[n] = i;
            ya();
          };
          i.onerror = ya;
          i.src = u;
        }),
    ),
  ]);
export const az = (a, b) => a + Math.random() * (b - a),
  de = l => l[(Math.random() * l.length) | 0],
  lim = (v, a, b) => Math.max(a, Math.min(b, v)),
  mez = (a, b, t) => a + (b - a) * t;
export const rebote = t => (t >= 1 ? 1 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2);
export function dib(n, px, py, w, { r = 0, sx = 1, sy = 1, a = 1, ay = 0.5, M = null } = {}) {
  const i = I[n];
  if (!i) return;
  const h = (w * i.height) / i.width;
  x.save();
  x.globalAlpha *= a;
  x.translate(px, py);
  x.rotate(r);
  x.scale(sx, sy);
  if (M) x.transform(M[0], M[2], M[1], M[3], 0, 0);
  x.drawImage(i, -w / 2, -h * ay, w, h);
  x.restore();
}
export function txt(s, px, py, t, c = '#fff', { b = '#2a1c3a', g = t / 5, al = 'center', r = 0, e = 1, a = 1 } = {}) {
  x.save();
  x.globalAlpha *= a;
  x.translate(px, py);
  x.rotate(r);
  x.scale(e, e);
  x.font = `${t}px Poetsen, DoHyeon`;
  x.textAlign = al;
  x.textBaseline = 'middle';
  x.lineJoin = 'round';
  if (al === 'center') {
    const m = x.measureText(s).width;
    if (m > 356) x.scale(356 / m, 356 / m);
  }
  if (g) {
    x.lineWidth = g;
    x.strokeStyle = b;
    x.strokeText(s, 0, 0);
  }
  x.fillStyle = c;
  x.fillText(s, 0, 0);
  x.restore();
}
export function caja(px, py, w, h, r, c) {
  x.fillStyle = c;
  x.beginPath();
  x.roundRect(px, py, w, h, r);
  x.fill();
}
export function boton(px, py, w, h, c, som, hund = 0) {
  caja(px, py + 6, w, h, 22, som);
  caja(px, py + hund, w, h, 22, c);
}
let ps = [],
  fl = [],
  tem = 0;
export const temblar = n => {
  tem = Math.max(tem, n);
};
export function chispas(px, py, n, o = {}) {
  for (let i = 0; i < n; i++) {
    const a = az(0, 7),
      v = az(0.3, 1) * (o.v || 320);
    ps.push({
      x: px,
      y: py,
      vx: Math.cos(a) * v + (o.vx || 0),
      vy: Math.sin(a) * v - (o.sube || 90),
      g: o.g ?? 900,
      t: 0,
      d: az(0.4, 0.9) * (o.d || 1),
      s: az(3, 8) * (o.s || 1),
      c: de(o.c || ['#ffd23f', '#fff6e4', '#ff7a3d', '#ff4f8b', '#2ec4a6']),
      img: o.img,
      gota: o.gota,
      r: az(0, 7),
    });
  }
}
export const flota = (s, px, py, t = 30, c = '#ffd23f') => fl.push({ s, x: px, y: py, t: 0, n: t, c, r: az(-0.1, 0.1) });
export function efectos(dt) {
  ps = ps.filter(p => (p.t += dt) < p.d);
  for (const p of ps) {
    p.vy += p.g * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.r += dt * 5;
    const a = 1 - (p.t / p.d) ** 3;
    if (p.img) dib(p.img, p.x, p.y, p.s * 5, { r: p.r, a });
    else if (p.gota) {
      x.globalAlpha = a;
      x.fillStyle = p.c;
      x.beginPath();
      x.arc(p.x, p.y, p.s * 0.62, 0, 7);
      x.fill();
      x.globalAlpha = 1;
    } else {
      x.globalAlpha = a;
      x.save();
      x.translate(p.x, p.y);
      x.rotate(p.r);
      x.fillStyle = p.c;
      x.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66);
      x.restore();
      x.globalAlpha = 1;
    }
  }
}
export function letreros(dt) {
  fl = fl.filter(p => (p.t += dt) < 0.95);
  for (const p of fl)
    txt(p.s, p.x, p.y - 46 * (1 - (1 - Math.min(1, p.t / 0.8)) ** 2), p.n, p.c, {
      r: p.r,
      e: rebote(Math.min(1, p.t / 0.22)),
      a: 1 - lim((p.t - 0.7) / 0.25, 0, 1),
    });
}
export function correr(f) {
  let u = 0,
    len = 0,
    cu = 0;
  const c = t => {
    const ms = t - (u || t);
    if (ms > 0 && ms < 400) {
      cu++;
      if (ms > 26) len++;
      if (cu >= 45) {
        if (len > 26 && nitidez > 1) {
          nitidez = Math.min(nitidez, devicePixelRatio || 1) > 1.5 ? 1.5 : 1;
          esc();
        }
        cu = len = 0;
      }
    }
    let d = Math.min(0.05, (t - (u || t)) / 1000);
    u = t;
    x.setTransform(K, 0, 0, K, borde.x * K, borde.y * K);
    x.save();
    tem *= Math.exp(-9 * d);
    if (tem > 0.3) x.translate(az(-tem, tem), az(-tem, tem));
    f(d);
    x.restore();
    requestAnimationFrame(c);
  };
  requestAnimationFrame(c);
}
export function dedo({ baja, mueve, sube }) {
  const p = e => {
    const r = cv.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * (W + 2 * borde.x) - borde.x, ((e.clientY - r.top) / r.height) * (H + 2 * borde.y) - borde.y];
  };
  cv.addEventListener('pointerdown', e => {
    S.despertar();
    baja?.(...p(e));
  });
  addEventListener('pointermove', e => mueve?.(...p(e)));
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => sube?.(...p(e)));
}
export const QUIEN = [
  'meches',
  'chejo',
  'nina',
  'kevin',
  'gladis',
  'beto',
  'iris',
  'nacho',
  'pili',
  'tono',
  'lupita',
  'dj',
  'walter',
  'mirna',
  'chente',
  'yoli',
  'rolo',
  'seno',
  'paco',
  'chusita',
  'tere',
  'lic',
  'profe',
  'abuelo',
].filter(k => window.ARTE['g-' + k + '-boca']);
