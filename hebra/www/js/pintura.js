// Todo lo que se dibuja en el lienzo: mezclilla, hilos torcidos, botones y carretes.
export const TONOS = [
  { base: '#E8372C', claro: '#FF8A78', oscuro: '#8E130F' }, // rojo
  { base: '#FFC52B', claro: '#FFE999', oscuro: '#A66A00' }, // amarillo
  { base: '#F3EEE2', claro: '#FFFFFF', oscuro: '#9A8F7C' }, // crudo
  { base: '#22B573', claro: '#86EBBB', oscuro: '#07603A' }, // verde
  { base: '#FF86B3', claro: '#FFC9DD', oscuro: '#A8396B' }, // rosado
  { base: '#46BDF0', claro: '#AEE6FF', oscuro: '#0D6690' }, // celeste
  { base: '#FF7A17', claro: '#FFBE85', oscuro: '#963C00' }, // naranja
  { base: '#9C6BE6', claro: '#D2B6FF', oscuro: '#4E2894' }, // morado
];
export const tono = (c) => TONOS[c];
export const GROSOR = 13;

/** Telas: cambia cada perchero. liso = sarga de mezclilla, pana = canales verticales. */
export const TELAS = [
  { base: [31, 52, 88] }, { base: [42, 44, 51] }, { base: [84, 30, 42], pana: 1 }, { base: [47, 60, 44] }, { base: [26, 68, 78] }, { base: [80, 54, 38], pana: 1 }, { base: [52, 42, 78] },
];
export function mezclilla(lado = 256, { base, pana } = TELAS[0]) {
  const c = document.createElement('canvas'); c.width = c.height = lado;
  const g = c.getContext('2d'), im = g.createImageData(lado, lado), d = im.data;
  let a = 7; const az = () => (a = (a * 16807) % 2147483647) / 2147483647;
  const col = Array.from({ length: lado }, () => (az() - 0.5) * 9), fil = Array.from({ length: lado }, () => (az() - 0.5) * 6);
  for (let y = 0; y < lado; y++) for (let x = 0; x < lado; x++) {
    const k = (x + y * 2) & 7, sarga = pana ? Math.sin((x & 15) / 16 * Math.PI) * 24 - 15 : k < 3 ? 13 : k === 3 ? 4 : -5;
    const v = sarga + (pana ? 0 : col[x]) + fil[y] + (az() - 0.5) * 12, i = (y * lado + x) * 4;
    d[i] = base[0] + v * 0.9; d[i + 1] = base[1] + v; d[i + 2] = base[2] + v * 1.1; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); return c;
}

function camino(g, pts, a, b) {
  g.beginPath();
  const n = pts.length - 1; a = Math.max(0, a); b = Math.min(n, b);
  const en = (f) => { const i = Math.min(n - 1, Math.floor(f)), t = f - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t]; };
  g.moveTo(...en(a)); for (let i = Math.floor(a) + 1; i < b; i++) g.lineTo(pts[i][0], pts[i][1]); g.lineTo(...en(b));
}

function torcido(g, pts, a, b, w) {
  g.beginPath();
  const m = w / 2 - 1.1, k = w * 0.2;
  for (let i = Math.max(1, Math.ceil(a)); i < Math.min(pts.length - 1, b); i++) {
    const tx = pts[i + 1][0] - pts[i - 1][0], ty = pts[i + 1][1] - pts[i - 1][1], l = Math.sqrt(tx * tx + ty * ty) || 1, ux = tx / l, uy = ty / l;
    g.moveTo(pts[i][0] - uy * m - ux * k, pts[i][1] + ux * m - uy * k);
    g.quadraticCurveTo(pts[i][0] + ux * 1.2, pts[i][1] + uy * 1.2, pts[i][0] + uy * m + ux * k, pts[i][1] - ux * m + uy * k);
  }
}

/** Un tramo de hilo entre las muestras a y b. */
export function hebra(g, pts, a, b, t, w = GROSOR, { sombra = [1.5, 3], tope = 'round', brillo = 0, alfa = 0.4 } = {}) {
  if (b - a < 0.05) return;
  g.lineJoin = 'round'; g.lineCap = tope;
  if (sombra) { g.save(); g.translate(...sombra); camino(g, pts, a, b); g.strokeStyle = `rgba(5,11,26,${alfa})`; g.lineWidth = w + 1; g.stroke(); g.restore(); }
  camino(g, pts, a, b);
  g.strokeStyle = t.oscuro; g.lineWidth = w; g.stroke();
  g.strokeStyle = t.base; g.lineWidth = w - 2.2; g.stroke();
  g.save(); g.translate(-w * 0.1, -w * 0.15); g.strokeStyle = t.claro; g.globalAlpha = 0.55; g.lineWidth = w * 0.26; g.stroke(); g.restore();
  torcido(g, pts, a, b, w); g.lineCap = 'round'; g.strokeStyle = t.oscuro; g.globalAlpha = 0.5; g.lineWidth = w * 0.1; g.stroke(); g.globalAlpha = 1;
  if (brillo > 0) { camino(g, pts, a, b); g.globalAlpha = brillo; g.strokeStyle = '#fff'; g.lineWidth = w + 1; g.stroke(); g.globalAlpha = 1; }
}

const HOYOS = [[[-1, -1], [1, -1], [1, 1], [-1, 1]], [[-1, 0], [1, 0]], [[0, -1.15], [1, 0.7], [-1, 0.7]], [[0, 0]], [[0, -1.2], [1.2, 0], [0, 1.2], [-1.2, 0], [0, 0]], [[0, -1], [0, 1]], [[-1.2, 0], [0, 0], [1.2, 0]], [[-1, -1], [1, 1]]];
/** Botón: cada color tiene su propio patrón de hoyos, para no depender solo del color. */
export function boton(g, x, y, r, c) {
  const t = tono(c);
  g.fillStyle = 'rgba(5,11,26,.45)'; g.beginPath(); g.arc(x + 1.5, y + 3, r, 0, 7); g.fill();
  g.fillStyle = t.oscuro; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.fillStyle = t.base; g.beginPath(); g.arc(x, y - 0.8, r - 0.8, 0, 7); g.fill();
  g.strokeStyle = t.claro; g.globalAlpha = 0.8; g.lineWidth = r * 0.1; g.beginPath(); g.arc(x, y - 0.8, r * 0.72, 0, 7); g.stroke(); g.globalAlpha = 1;
  g.fillStyle = t.oscuro; for (const [hx, hy] of HOYOS[c]) { g.beginPath(); g.arc(x + hx * r * 0.27, y - 0.8 + hy * r * 0.27, r * 0.14, 0, 7); g.fill(); }
}

export function alfiler(g, x, y, c, r = 8.5) {
  const t = tono(c); g.lineCap = 'round';
  g.strokeStyle = 'rgba(5,11,26,.4)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x - 12, y + 16); g.lineTo(x + 14, y - 12); g.stroke();
  g.strokeStyle = '#E4E9F0'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 13, y + 13); g.lineTo(x + 13, y - 15); g.stroke();
  g.lineWidth = 3; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(x - 13, y + 13); g.lineTo(x - 8, y + 7.5); g.stroke();
  boton(g, x + 14, y - 16, r + 1.5, c);
}

/** Carrete de madera visto de frente. lleno 0..1, giro en radianes. */
export function carrete(g, x, y, h, c, lleno, giro = 0) {
  const w = h * 0.72, al = h * 0.13, cx = x, arriba = y - h / 2;
  g.save();
  g.fillStyle = 'rgba(5,11,26,.4)'; g.beginPath(); g.ellipse(cx + 3, y + h / 2 + 2, w * 0.52, h * 0.09, 0, 0, 7); g.fill();
  const madera = (yy) => {
    g.fillStyle = '#A9713A'; g.beginPath(); g.roundRect(cx - w / 2, yy, w, al, al * 0.4); g.fill();
    g.fillStyle = '#E5B174'; g.beginPath(); g.roundRect(cx - w / 2, yy, w, al * 0.62, al * 0.35); g.fill();
  };
  g.fillStyle = '#C88F54'; g.fillRect(cx - w * 0.17, arriba + al, w * 0.34, h - al * 2);
  g.fillStyle = 'rgba(80,40,10,.35)'; g.fillRect(cx + w * 0.06, arriba + al, w * 0.11, h - al * 2);
  if (c !== null && lleno > 0) {
    const t = tono(c), an = w * (0.36 + 0.5 * Math.min(1, lleno)), y0 = arriba + al, hh = h - al * 2;
    g.save(); g.beginPath(); g.roundRect(cx - an / 2, y0, an, hh, an * 0.12); g.clip();
    g.fillStyle = t.base; g.fillRect(cx - an / 2, y0, an, hh);
    g.fillStyle = t.claro; g.globalAlpha = 0.5; g.fillRect(cx - an * 0.3, y0, an * 0.16, hh);
    g.fillStyle = t.oscuro; g.globalAlpha = 0.35; g.fillRect(cx + an * 0.28, y0, an * 0.24, hh);
    g.globalAlpha = 0.55; g.strokeStyle = t.oscuro; g.lineWidth = Math.max(1, h * 0.022); g.beginPath();
    const p = h * 0.085, f = ((giro * p) / 3) % p;
    for (let q = -p + f; q < hh + p; q += p) { g.moveTo(cx - an / 2, y0 + q); g.lineTo(cx + an / 2, y0 + q + p * 0.55); } g.stroke();
    g.restore();
  }
  madera(arriba); madera(arriba + h - al);
  g.restore();
}

export function pespunte(g, x0, y0, x1, y1, w = 2.4) {
  g.save(); g.lineCap = 'round'; g.setLineDash([8, 6]);
  g.strokeStyle = 'rgba(5,11,26,.5)'; g.lineWidth = w; g.beginPath(); g.moveTo(x0 + 0.5, y0 + 1.6); g.lineTo(x1 + 0.5, y1 + 1.6); g.stroke();
  g.strokeStyle = '#E8933A'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.restore();
}
export function remache(g, x, y, r = 6) {
  const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r); gr.addColorStop(0, '#F9CFA4'); gr.addColorStop(0.55, '#C47B45'); gr.addColorStop(1, '#6E3A18');
  g.fillStyle = 'rgba(5,11,26,.5)'; g.beginPath(); g.arc(x + 0.8, y + 1.8, r + 0.6, 0, 7); g.fill();
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.fillStyle = 'rgba(60,28,8,.6)'; g.beginPath(); g.arc(x, y, r * 0.28, 0, 7); g.fill();
}

/** El hilo de encima en un cruce: sombra corta a los lados y el tramo repintado. */
export function encima(g, pts, centro, medio, desde, t, w = GROSOR, brillo = 0) {
  const a = Math.max(desde, centro - medio), b = Math.min(pts.length - 1, centro + medio), k = medio * 0.62;
  if (b <= a) return;
  if (centro - k > a) { camino(g, pts, centro - k, Math.min(b, centro + k)); g.lineCap = 'butt'; g.strokeStyle = 'rgba(5,11,26,.2)'; g.lineWidth = w * 1.6; g.stroke(); g.lineWidth = w * 1.3; g.stroke(); }
  hebra(g, pts, a, b, t, w, { sombra: null, tope: 'butt', brillo });
}

/** Dedal, la gata del taller, dormida (sueno 1) o despierta (sueno 0). Centro x,y; mide unas 60 unidades. */
export function gata(g, x, y, { e = 1, t = 0, sueno = 1, mira = 1 } = {}) {
  const resp = 1 + Math.sin(t * 1.9) * 0.022 * sueno, B = '#F7F1E6', N = '#3A3331', O = '#E58B3C', L = '#2a2422';
  g.save(); g.translate(x, y); g.fillStyle = 'rgba(5,11,26,.38)'; g.beginPath(); g.ellipse(3 * e, 7 * e, 31 * e, 23 * e, 0, 0, 7); g.fill();
  g.scale(e * mira, e); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = L; g.lineWidth = 2;
  // cuerpo enrollado
  g.save(); g.scale(resp, resp); g.fillStyle = B; g.beginPath(); g.ellipse(2, 1, 29, 21.5, 0.06, 0, 7); g.fill(); g.save(); g.clip();
  g.fillStyle = O; g.beginPath(); g.ellipse(19, -11, 17, 14, 0.5, 0, 7); g.fill(); g.fillStyle = N; g.beginPath(); g.ellipse(-3, -19, 13, 9, -0.2, 0, 7); g.fill(); g.beginPath(); g.ellipse(27, 13, 11, 9, 0, 0, 7); g.fill(); g.restore();
  g.beginPath(); g.ellipse(2, 1, 29, 21.5, 0.06, 0, 7); g.stroke(); g.restore();
  // cola
  const c = Math.sin(t * (sueno ? 0.9 : 6)) * (sueno ? 1.5 : 6); const cola = () => { g.beginPath(); g.moveTo(28, 9); g.bezierCurveTo(27, 25 + c, 2, 29 + c, -10, 19 + c); };
  cola(); g.strokeStyle = L; g.lineWidth = 12; g.stroke(); g.strokeStyle = O; g.lineWidth = 8.5; g.stroke(); g.strokeStyle = N; g.lineWidth = 8.5; g.beginPath(); g.moveTo(-6, 21.5 + c); g.lineTo(-10, 19 + c); g.stroke();
  // cabeza
  g.save(); g.translate(-15, 2 - (1 - sueno) * 9); g.rotate(sueno ? 0.16 : 0); g.strokeStyle = L; g.lineWidth = 2;
  for (const [q, col] of [[-1, N], [1, O]]) { g.fillStyle = col; g.beginPath(); g.moveTo(q * 4, -11); g.lineTo(q * 12.5, -20); g.lineTo(q * 14, -4); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = B; g.beginPath(); g.ellipse(0, 0, 15, 12.5, 0, 0, 7); g.fill(); g.save(); g.clip(); g.fillStyle = N; g.beginPath(); g.ellipse(-11, -9, 11, 9, 0.4, 0, 7); g.fill(); g.fillStyle = O; g.beginPath(); g.ellipse(12, -9, 9, 9, 0, 0, 7); g.fill(); g.restore(); g.beginPath(); g.ellipse(0, 0, 15, 12.5, 0, 0, 7); g.stroke();
  if (sueno) { g.lineWidth = 1.8; for (const q of [-1, 1]) { g.strokeStyle = q < 0 ? '#fff' : L; g.beginPath(); g.arc(q * 6.5, -1, 3.2, 0.25, Math.PI - 0.25); g.stroke(); } }
  else for (const q of [-1, 1]) { g.fillStyle = '#BFE36B'; g.beginPath(); g.arc(q * 6, -1, 4, 0, 7); g.fill(); g.lineWidth = 1.2; g.strokeStyle = L; g.stroke(); g.fillStyle = L; g.beginPath(); g.ellipse(q * 6, -1, 1.5, 3.2, 0, 0, 7); g.fill(); }
  g.fillStyle = '#E8798B'; g.beginPath(); g.moveTo(-2, 3.5); g.lineTo(2, 3.5); g.lineTo(0, 5.8); g.fill();
  g.strokeStyle = L; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 5.8); g.quadraticCurveTo(-1.5, 8.5, -4, 7.5); g.moveTo(0, 5.8); g.quadraticCurveTo(1.5, 8.5, 4, 7.5); g.stroke(); g.restore(); g.restore();
}
