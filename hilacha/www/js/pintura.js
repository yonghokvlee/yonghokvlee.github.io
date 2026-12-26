// Todo lo que se dibuja en el lienzo: mezclilla, hilos torcidos, botones y carretes.
import { dibujo, bobina } from './lana.js';
export const TONOS = [
  { base: '#E8372C', claro: '#FF8A78', oscuro: '#8E130F' }, // rojo
  { base: '#FFC52B', claro: '#FFE999', oscuro: '#A66A00' }, // amarillo
  { base: '#F3EEE2', claro: '#FFFFFF', oscuro: '#9A8F7C' }, // crudo
  { base: '#22B573', claro: '#86EBBB', oscuro: '#07603A' }, // verde
  { base: '#FF86B3', claro: '#FFC9DD', oscuro: '#A8396B' }, // rosado
  { base: '#46BDF0', claro: '#AEE6FF', oscuro: '#0D6690' }, // celeste
  { base: '#FF7A17', claro: '#FFBE85', oscuro: '#963C00' }, // naranja
  { base: '#9C6BE6', claro: '#D2B6FF', oscuro: '#4E2894' }, // morado
  { base: '#93A0B5', claro: '#D5DCE8', oscuro: '#4C586D' }, // color escondido
];
export const tono = (c) => TONOS[c];
export const GROSOR = 19;

export function mezclilla(lado = 256, { base, pana } = { base: [31, 52, 88] }) {
  const c = document.createElement('canvas'); c.width = c.height = lado;
  const g = c.getContext('2d'), im = g.createImageData(lado, lado), d = im.data;
  let a = 7; const az = () => (a = (a * 16807) % 2147483647) / 2147483647;
  const col = Array.from({ length: lado }, () => (az() - 0.5) * 9), fil = Array.from({ length: lado }, () => (az() - 0.5) * 6);
  for (let y = 0; y < lado; y++) for (let x = 0; x < lado; x++) {
    const k = (x + y * 2) & 7, sarga = pana ? Math.sin((x & 15) / 16 * Math.PI) * 24 - 15 : k < 3 ? 13 : k === 3 ? 4 : -5;
    const v = sarga + (pana ? 0 : col[x]) + fil[y] + (az() - 0.5) * 12, i = (y * lado + x) * 4;
    d[i] = base[0] + v * 0.6; d[i + 1] = base[1] + v * 0.6; d[i + 2] = base[2] + v * 0.6; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); return c;
}

function camino(g, pts, a, b) {
  g.beginPath();
  const n = pts.length - 1; a = Math.max(0, a); b = Math.min(n, b);
  const en = (f) => { const i = Math.min(n - 1, Math.floor(f)), t = f - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t]; };
  g.moveTo(...en(a)); for (let i = Math.floor(a) + 1; i < b; i++) g.lineTo(pts[i][0], pts[i][1]); g.lineTo(...en(b));
}

/** Puntos en V a lo largo del cordón, como los de los peluches. */
function puntos(g, pts, a, b, w) {
  const m = w * 0.33, k = w * 0.19, j = pts.length >> 1, s = Math.max(1, Math.round((w * 0.44) / (Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]) || 1)));
  g.beginPath(); for (let i = Math.max(1, Math.ceil(a / s) * s); i < Math.min(pts.length - 1, b); i += s) {
    const tx = pts[i + 1][0] - pts[i - 1][0], ty = pts[i + 1][1] - pts[i - 1][1], l = Math.sqrt(tx * tx + ty * ty) || 1, ux = tx / l, uy = ty / l, [x, y] = pts[i];
    for (const d of [1, -1]) { g.moveTo(x - uy * m * d - ux * k, y + ux * m * d - uy * k); g.lineTo(x - uy * w * 0.13 * d + ux * k, y + ux * w * 0.13 * d + uy * k); }
  }
}

/** Un tramo de hilo entre las muestras a y b. */
export function hebra(g, pts, a, b, t, w = GROSOR, { sombra = [1.5, 3], tope = 'round', brillo = 0, alfa = 0.4 } = {}) {
  if (b - a < 0.05) return;
  g.lineJoin = 'round'; g.lineCap = tope;
  if (sombra) { g.save(); g.translate(...sombra); camino(g, pts, a, b); g.strokeStyle = `rgba(75,40,95,${alfa * 0.8})`; g.lineWidth = w + 1; g.stroke(); g.restore(); }
  camino(g, pts, a, b);
  g.strokeStyle = t.oscuro; g.lineWidth = w; g.stroke(); g.strokeStyle = t.base; g.globalAlpha = 0.45; g.lineWidth = w - 2; g.stroke(); g.globalAlpha = 1;
  puntos(g, pts, a, b, w); g.lineCap = 'round'; g.strokeStyle = t.base; g.lineWidth = w * 0.31; g.stroke(); g.save(); g.translate(-w * 0.035, -w * 0.055); g.strokeStyle = t.claro; g.globalAlpha = 0.6; g.lineWidth = w * 0.13; g.stroke(); g.restore();
  if (brillo > 0) { camino(g, pts, a, b); g.globalAlpha = brillo; g.strokeStyle = '#fff'; g.lineWidth = w + 1; g.stroke(); g.globalAlpha = 1; }
}

const HOYOS = [[[-1, -1], [1, -1], [1, 1], [-1, 1]], [[-1, 0], [1, 0]], [[0, -1.15], [1, 0.7], [-1, 0.7]], [[0, 0]], [[0, -1.2], [1.2, 0], [0, 1.2], [-1.2, 0], [0, 0]], [[0, -1], [0, 1]], [[-1.2, 0], [0, 0], [1.2, 0]], [[-1, -1], [1, 1]], [[-1, 0], [1, 0]]];
/** Botón: cada color tiene su propio patrón de hoyos, para no depender solo del color. */
export function boton(g, x, y, r, c) {
  const t = tono(c);
  g.fillStyle = 'rgba(75,40,95,.45)'; g.beginPath(); g.arc(x + 1.5, y + 3, r, 0, 7); g.fill();
  g.fillStyle = t.oscuro; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.fillStyle = t.base; g.beginPath(); g.arc(x, y - 0.8, r - 0.8, 0, 7); g.fill();
  g.strokeStyle = t.claro; g.globalAlpha = 0.8; g.lineWidth = r * 0.1; g.beginPath(); g.arc(x, y - 0.8, r * 0.72, 0, 7); g.stroke(); g.globalAlpha = 1;
  g.fillStyle = t.oscuro; for (const [hx, hy] of HOYOS[c]) { g.beginPath(); g.arc(x + hx * r * 0.27, y - 0.8 + hy * r * 0.27, r * 0.14, 0, 7); g.fill(); }
}

export function alfiler(g, x, y, c, r = 8.5) {
  const t = tono(c); g.lineCap = 'round';
  g.strokeStyle = 'rgba(75,40,95,.4)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x - 12, y + 16); g.lineTo(x + 14, y - 12); g.stroke();
  g.strokeStyle = '#E4E9F0'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 13, y + 13); g.lineTo(x + 13, y - 15); g.stroke();
  g.lineWidth = 3; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(x - 13, y + 13); g.lineTo(x - 8, y + 7.5); g.stroke();
  boton(g, x + 14, y - 16, r + 1.5, c);
}

/** Carrete de madera visto de frente. lleno 0..1, giro en radianes. */
export function carrete(g, x, y, h, c, lleno, giro = 0) {
  const u = h / 100, d = dibujo('madera');
  g.fillStyle = 'rgba(75,40,95,.4)'; g.beginPath(); g.ellipse(x + 2 * u, y + 52 * u, 38 * u, 7 * u, 0, 0, 7); g.fill();
  g.drawImage(d, x - 40 * u, y - 56 * u, 80 * u, 112 * u);
  if (c === null || lleno <= 0) return;
  // El hilo engorda al llenarse; correr la imagen una vuelta (6 unidades) hace que gire.
  const b = bobina(tono(c)), k = b.width / 80, an = (17 + 14 * Math.min(1, lleno)) * u, corre = 6 + (((giro * 2) % 6) + 6) % 6;
  g.save(); g.beginPath(); g.roundRect(x - an, y - 37.5 * u, an * 2, 75 * u, 5 * u); g.clip(); g.drawImage(b, 9 * k, corre * k, 62 * k, 75 * k, x - an, y - 37.5 * u, an * 2, 75 * u); g.restore();
}

export function pespunte(g, x0, y0, x1, y1, w = 2.4) {
  g.save(); g.lineCap = 'round'; g.setLineDash([8, 6]);
  g.strokeStyle = 'rgba(75,40,95,.5)'; g.lineWidth = w; g.beginPath(); g.moveTo(x0 + 0.5, y0 + 1.6); g.lineTo(x1 + 0.5, y1 + 1.6); g.stroke();
  g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.restore();
}
export function remache(g, x, y, r = 6) {
  const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r); gr.addColorStop(0, '#F9CFA4'); gr.addColorStop(0.55, '#C47B45'); gr.addColorStop(1, '#6E3A18');
  g.fillStyle = 'rgba(75,40,95,.5)'; g.beginPath(); g.arc(x + 0.8, y + 1.8, r + 0.6, 0, 7); g.fill();
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.fillStyle = 'rgba(60,28,8,.6)'; g.beginPath(); g.arc(x, y, r * 0.28, 0, 7); g.fill();
}

/** El hilo de encima en un cruce: sombra corta a los lados y el tramo repintado. */
export function encima(g, pts, centro, medio, desde, t, w = GROSOR, brillo = 0) {
  const a = Math.max(desde, centro - medio), b = Math.min(pts.length - 1, centro + medio), k = medio * 0.62;
  if (b <= a) return;
  if (centro - k > a) { camino(g, pts, centro - k, Math.min(b, centro + k)); g.lineCap = 'butt'; g.strokeStyle = 'rgba(75,40,95,.22)'; g.lineWidth = w * 1.62; g.stroke(); g.lineWidth = w * 1.34; g.stroke(); g.strokeStyle = t.oscuro; g.globalAlpha = 0.45; g.lineWidth = w * 1.1; g.stroke(); g.globalAlpha = 1; }
  hebra(g, pts, a, b, t, w, { sombra: null, tope: 'butt', brillo });
}

/** Dedal, la gata del taller, dormida (sueno 1) o despierta (sueno 0). Centro x,y; mide unas 60 unidades. */
export function gata(g, x, y, { e = 1, t = 0, sueno = 1, mira = 1 } = {}) {
  const r = 1 + Math.sin(t * 1.9) * 0.022 * sueno, k = 0.88 * e;
  g.save(); g.translate(x, y); g.fillStyle = 'rgba(75,40,95,.36)'; g.beginPath(); g.ellipse(3 * e, 6 * e, 32 * e, 24 * e, 0, 0, 7); g.fill();
  g.scale(k * r * mira, k * r); g.drawImage(dibujo(sueno ? 'dormida' : 'despierta'), -46, -39, 92, 75); g.restore();
}
