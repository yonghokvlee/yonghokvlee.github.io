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
  { base: '#C77DFF', claro: '#FFFFFF', oscuro: '#5B2A86', paso: 3, franjas: [0, 6, 1, 3, 5, 7] }, // arcoíris
  { base: '#35CFC6', claro: '#D9FFFB', oscuro: '#0B6E70', paso: 5, franjas: [10, 2] }, // el del globo
];
export const tono = (c) => TONOS[c];
/** El mismo color lavado, para el hilo que ya se jaló y espera. */
const lavado = (h) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * 0.55 + 255 * 0.45).toString(16).padStart(2, '0')).join('');
const PALIDOS = TONOS.map((t) => t.franjas ? t : { base: lavado(t.base), claro: lavado(t.claro), oscuro: lavado(t.oscuro) });
export const palido = (c) => PALIDOS[c];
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
  if (t.franjas) { // rayado: cada `paso` muestras cambia de color
    const z = t.paso;
    if (sombra) { g.save(); g.lineCap = tope; g.lineJoin = 'round'; g.translate(...sombra); camino(g, pts, a, b); g.strokeStyle = `rgba(75,40,95,${alfa * 0.8})`; g.lineWidth = w + 1; g.stroke(); g.restore(); }
    for (let k = Math.floor(a / z); k * z < b; k++) { const c = TONOS[t.franjas[k % t.franjas.length]]; hebra(g, pts, Math.max(a, k * z), Math.min(b, k * z + z + 0.2), { ...c, franjas: null }, w, { sombra: null, brillo, tope: k * z <= a || k * z + z >= b ? tope : 'butt' }); } return;
  }
  g.lineJoin = 'round'; g.lineCap = tope;
  if (sombra) { g.save(); g.translate(...sombra); camino(g, pts, a, b); g.strokeStyle = `rgba(75,40,95,${alfa * 0.8})`; g.lineWidth = w + 1; g.stroke(); g.restore(); }
  camino(g, pts, a, b);
  g.strokeStyle = t.oscuro; g.lineWidth = w; g.stroke(); g.strokeStyle = t.base; g.globalAlpha = 0.45; g.lineWidth = w - 2; g.stroke(); g.globalAlpha = 1;
  puntos(g, pts, a, b, w); g.lineCap = 'round'; g.strokeStyle = t.base; g.lineWidth = w * 0.31; g.stroke(); g.save(); g.translate(-w * 0.035, -w * 0.055); g.strokeStyle = t.claro; g.globalAlpha = 0.6; g.lineWidth = w * 0.13; g.stroke(); g.restore();
  if (brillo > 0) { camino(g, pts, a, b); g.globalAlpha = brillo; g.strokeStyle = '#fff'; g.lineWidth = w + 1; g.stroke(); g.globalAlpha = 1; }
}

const HOYOS = [[[-1, -1], [1, -1], [1, 1], [-1, 1]], [[-1, 0], [1, 0]], [[0, -1.15], [1, 0.7], [-1, 0.7]], [[0, 0]], [[0, -1.2], [1.2, 0], [0, 1.2], [-1.2, 0], [0, 0]], [[0, -1], [0, 1]], [[-1.2, 0], [0, 0], [1.2, 0]], [[-1, -1], [1, 1]], [[-1, 0], [1, 0]], [[0, 0]], [[0, 0]]];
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
/** Cinta con moño que amarra dos puntas. */
export function lazo(g, p, q, e = 1) {
  const r = Math.atan2(q[1] - p[1], q[0] - p[0]), giro = Math.abs(r) > Math.PI / 2 ? r + Math.PI : r;
  g.save(); g.lineCap = g.lineJoin = 'round'; for (const [c, w, d] of [['rgba(75,40,95,.25)', 7, 3], ['#b3306a', 7, 0], ['#ff8fb4', 4.4, 0]]) { g.strokeStyle = c; g.lineWidth = w * e; g.beginPath(); g.moveTo(p[0], p[1] + d); g.lineTo(q[0], q[1] + d); g.stroke(); }
  g.translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); g.rotate(giro); g.scale(e, e); g.lineWidth = 2; g.strokeStyle = '#b3306a'; g.fillStyle = '#ff8fb4';
  for (const l of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * 6, -15, l * 20, -14, l * 19, 0); g.bezierCurveTo(l * 20, 13, l * 6, 13, 0, 0); g.fill(); g.stroke(); } g.beginPath(); g.arc(0, 0, 5.5, 0, 7); g.fill(); g.stroke(); g.restore();
}
/** Tijeras de coser con ojos rosados; `a` es qué tan abiertas están (radianes). */
export function tijeras(g, x, y, t, a = 0.4) {
  g.save(); g.translate(x, y); g.rotate(-0.5); g.scale(t / 44, t / 44); g.lineCap = g.lineJoin = 'round';
  for (const paso of [0, 1]) for (const l of [-1, 1]) {
    g.save(); g.rotate(l * a / 2); if (!paso) { g.translate(1.5, 3.5); g.strokeStyle = g.fillStyle = 'rgba(75,40,95,.28)'; } else { g.strokeStyle = '#4b2f5c'; g.fillStyle = '#eef2f8'; }
    g.lineWidth = 2; g.beginPath(); g.moveTo(-l * 3.4, 3); g.quadraticCurveTo(-l * 4, -14, l * 0.6, -25); g.quadraticCurveTo(l * 3.6, -12, l * 3, 3); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(l * 7.5, 14, 6.6, 8.6, l * -0.35, 0, 7); g.lineWidth = 7; g.stroke(); if (paso) { g.lineWidth = 3.8; g.strokeStyle = '#ff6f91'; g.stroke(); } g.restore();
  }
  g.fillStyle = '#ffc93c'; g.strokeStyle = '#4b2f5c'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 1, 3, 0, 7); g.fill(); g.stroke(); g.restore();
}
/** Donde van a cortar: una cinta blanca con rayitas rosadas que abraza el hilo en `p`. */
export function corteAqui(g, p, pts, t = 0) {
  let k = 0, m = 1e9; pts.forEach((q, i) => { const d = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2; if (d < m) { m = d; k = i; } }); const a = pts[Math.max(0, k - 2)], b = pts[Math.min(pts.length - 1, k + 2)];
  g.save(); g.translate(p[0], p[1]); g.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); const e = 1 + 0.06 * Math.sin(t * 4); g.scale(e, e); g.fillStyle = 'rgba(75,40,95,.25)'; g.beginPath(); g.roundRect(-9, -10, 21, 25, 5); g.fill();
  g.fillStyle = '#fff'; g.strokeStyle = '#4b2f5c'; g.lineWidth = 2; g.beginPath(); g.roundRect(-10.5, -12.5, 21, 25, 5); g.fill(); g.stroke(); g.strokeStyle = '#ff4f7b'; g.lineWidth = 3.2; g.setLineDash([4.2, 3.2]); g.beginPath(); g.moveTo(0, -11); g.lineTo(0, 12); g.stroke(); g.restore();
}
/** Bola de lana del color del hilo. */
export function ovillo(g, x, y, r, t) {
  g.save(); g.translate(x, y); g.fillStyle = 'rgba(75,40,95,.28)'; g.beginPath(); g.arc(2, 4, r, 0, 7); g.fill(); g.fillStyle = t.base; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.save(); g.clip(); g.lineCap = 'round';
  for (const [giro, d] of [[-0.6, 0], [0.75, 0.5]]) { g.save(); g.rotate(giro); for (let i = -3; i <= 3; i++) { const q = (i + d) * r * 0.32; g.beginPath(); g.moveTo(-r, q); g.quadraticCurveTo(0, q - r * 0.42, r, q); g.strokeStyle = t.oscuro; g.lineWidth = r * 0.1; g.stroke(); g.beginPath(); g.moveTo(-r, q - r * 0.1); g.quadraticCurveTo(0, q - r * 0.52, r, q - r * 0.1); g.strokeStyle = t.claro; g.lineWidth = r * 0.09; g.stroke(); } g.restore(); }
  g.restore(); g.strokeStyle = t.oscuro; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.restore();
}
/** Pinza de madera que muerde el hilo en `p`, atravesada a su dirección `a`. */
export function pinza(g, p, a, e = 1) {
  g.save(); g.translate(p[0], p[1]); g.rotate(a); g.scale(e, e); g.lineJoin = 'round'; g.lineWidth = 1.6; g.strokeStyle = '#7a4a1e';
  for (const x of [-3.6, 3.6]) { g.fillStyle = 'rgba(75,40,95,.25)'; g.beginPath(); g.roundRect(x - 2.4, -14, 6.8, 34, 3); g.fill(); g.fillStyle = x < 0 ? '#f3c98b' : '#e5b06a'; g.beginPath(); g.roundRect(x - 3.4, -17, 6.8, 34, 3); g.fill(); g.stroke(); }
  g.strokeStyle = '#8b93a3'; g.lineWidth = 3; g.beginPath(); g.moveTo(-7, -5); g.lineTo(7, -5); g.stroke(); g.restore();
}
/** Orilla de encaje: ondas blancas con su ojal, que asoman `alto` por encima de `y` (o por debajo si es negativo). */
export function encaje(g, x0, x1, y, alto = 11) {
  const n = Math.max(1, Math.round((x1 - x0) / 23)), p = (x1 - x0) / n, r = p / 2, s = Math.sign(alto), a = Math.abs(alto), onda = (d) => { g.beginPath(); for (let i = 0; i < n; i++) { const c = x0 + p * (i + 0.5); g.moveTo(c - r, y + d); g.ellipse(c, y + d, r + 0.6, a, 0, Math.PI, 2 * Math.PI, s < 0); g.closePath(); } g.fill(); };
  g.save(); g.fillStyle = 'rgba(75,40,95,.16)'; onda(s > 0 ? -2 : 3); g.fillStyle = '#fffaf2'; onda(0);
  g.fillStyle = '#ffc2d2'; g.beginPath(); for (let i = 0; i < n; i++) { const c = x0 + p * (i + 0.5); g.moveTo(c + 2.4, y - s * a * 0.45); g.arc(c, y - s * a * 0.45, 2.4, 0, 7); } g.fill(); g.restore();
}
/** Motivos sueltos en el mismo tono de la tela: ovillo, corazón, huella y botón. */
const MOTIVOS = ['M12 3a9 9 0 1 0 .01 0zM5 8c5-1 10 2 13 9M9 4c4 2 8 6 9 11M4 13c3 0 7 2 9 7', 'M12 20C4 14 3 10 4.500 7.200 6.500 4 10.500 4.500 12 8 13.500 4.500 17.500 4 19.500 7.200 21 10 20 14 12 20z', 'M12 12c3 0 5.500 3 5.500 5.200S15 20 12 19.200 6.500 19.500 6.500 17.200 9 12 12 12zM5.500 10.500a1.700 2.100 0 1 0 .01 0zM9.500 5.500a1.700 2.100 0 1 0 .01 0zM14.500 5.500a1.700 2.100 0 1 0 .01 0zM18.500 10.500a1.700 2.100 0 1 0 .01 0z', 'M12 4a8 8 0 1 0 .01 0zM9.500 9a1.100 1.100 0 1 0 .01 0zM14.500 9a1.100 1.100 0 1 0 .01 0zM9.500 13.500a1.100 1.100 0 1 0 .01 0zM14.500 13.500a1.100 1.100 0 1 0 .01 0z'];
export function motivos(g, W, H, col = 'rgba(255,255,255,.42)', paso = 78) {
  g.save(); g.strokeStyle = col; g.lineWidth = 1.7; g.lineJoin = g.lineCap = 'round'; const L = MOTIVOS.map((d) => new Path2D(d));
  for (let j = 0, y = paso * 0.4; y < H + paso; j++, y += paso * 0.72) for (let i = 0, x = j % 2 ? 0 : paso / 2; x < W + paso; i++, x += paso) { g.save(); g.translate(x, y); g.rotate(((i * 5 + j * 3) % 7 - 3) * 0.13); g.scale(1.15, 1.15); g.translate(-12, -12); g.stroke(L[(i + j * 2) % 4]); g.restore(); }
  g.restore();
}
export function remache(g, x, y, r = 6) {
  const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r); gr.addColorStop(0, '#F9CFA4'); gr.addColorStop(0.55, '#C47B45'); gr.addColorStop(1, '#6E3A18');
  g.fillStyle = 'rgba(75,40,95,.5)'; g.beginPath(); g.arc(x + 0.8, y + 1.8, r + 0.6, 0, 7); g.fill();
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.fillStyle = 'rgba(60,28,8,.6)'; g.beginPath(); g.arc(x, y, r * 0.28, 0, 7); g.fill();
}

/** El hilo de encima en un cruce: sombra corta a los lados y el tramo repintado. */
/** `hueco`: en una capa transparente, borra el de abajo a los lados del de encima, como en los dibujos de nudos. */
export function encima(g, pts, centro, medio, desde, t, w = GROSOR, brillo = 0, hueco = false) {
  const a = Math.max(desde, centro - medio), b = Math.min(pts.length - 1, centro + medio), k = medio * 0.62;
  if (b <= a) return;
  if (centro - k > a) {
    const tira = (q, m, c, o) => { camino(g, pts, Math.max(a, centro - k * q), Math.min(b, centro + k * q)); g.strokeStyle = c; g.globalAlpha = o; g.lineWidth = w * m; g.stroke(); g.globalAlpha = 1; }; g.lineCap = 'butt'; g.lineJoin = 'round';
    if (hueco) { g.globalCompositeOperation = 'destination-out'; tira(1.15, 1.52, '#000', 1); g.globalCompositeOperation = 'source-over'; g.save(); g.translate(1.5, 3); tira(1.3, 1.08, '#4b285f', 0.32); g.restore(); tira(1.3, 1.16, t.oscuro, 1); } else { tira(1, 1.62, '#4b285f', 0.22); tira(1, 1.34, '#4b285f', 0.22); tira(1, 1.1, t.oscuro, 0.45); }
  }
  hebra(g, pts, a, b, t, w, { sombra: null, tope: 'butt', brillo });
}

/** Dedal, la gata del taller, dormida (sueno 1) o despierta (sueno 0). Centro x,y; mide unas 60 unidades. */
export function gata(g, x, y, { e = 1, t = 0, sueno = 1, mira = 1 } = {}) {
  const r = 1 + Math.sin(t * 1.9) * 0.022 * sueno, k = 0.88 * e;
  g.save(); g.translate(x, y); g.fillStyle = 'rgba(75,40,95,.36)'; g.beginPath(); g.ellipse(3 * e, 6 * e, 32 * e, 24 * e, 0, 0, 7); g.fill();
  g.scale(k * r * mira, k * r); g.drawImage(dibujo(sueno ? 'dormida' : 'despierta'), -46, -39, 92, 75); g.restore();
}
