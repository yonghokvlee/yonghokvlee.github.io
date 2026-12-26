// Pinta la tela y borda en un canvas: punto satín, cordoncillo y nudos, hebra por hebra.
import { DIBUJOS, LUGARES, HILOS, TELAS, ANCHO, ALTO } from './cuadra.js';
import { ESTAMPAS as BORDES } from './estampas.js';
export { ANCHO, ALTO };
export const POR_MANTEL = LUGARES.length, ORILLA = 12;
const azar = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
const tono = (hex, k) => { const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); return `rgb(${v.map(c => Math.round(k > 0 ? c + (255 - c) * k : c * (1 + k))).join()})`; };
const PASO = 1.55; // distancia entre hebras

const trazo = document.createElementNS('http://www.w3.org/2000/svg', 'path');
function puntos(d, cada) { // un tramo por cada "M"
  return d.split(/(?=M)/).map(s => { trazo.setAttribute('d', s); const L = trazo.getTotalLength(), n = Math.max(2, Math.ceil(L / cada)); return Array.from({ length: n + 1 }, (_, i) => { const p = trazo.getPointAtLength(L * i / n); return [p.x, p.y]; }); });
}
function relleno({ c, d, ang, largo }) {
  const a = ang * Math.PI / 180, co = Math.cos(a), se = Math.sin(a), p = puntos(d, 2)[0].map(([x, y]) => [x * co + y * se, y * co - x * se]);
  const ys = p.map(q => q[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), h = [];
  for (let y = y0 + PASO * .4, f = 0; y < y1; y += PASO, f++) {
    const xs = []; for (let i = 1; i < p.length; i++) { const [ax, ay] = p[i - 1], [bx, by] = p[i]; if ((ay <= y) !== (by <= y)) xs.push(ax + (y - ay) / (by - ay) * (bx - ax)); }
    xs.sort((m, n) => m - n);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const u = xs[i] - azar(f, i) * .5, w = xs[i + 1] + azar(i, f) * .5; if (w - u < .6) continue;
      const cortes = [u]; if (largo && w - u > largo * 1.3) for (let x = u + largo * (.45 + (f % 3) * .3); x < w - largo * .3; x += largo) cortes.push(x + azar(f, x) * 1.6); cortes.push(w);
      for (let j = 0; j + 1 < cortes.length; j++) h.push([cortes[j] * co - y * se, cortes[j] * se + y * co, cortes[j + 1] * co - y * se, cortes[j + 1] * se + y * co, c, 1.75, (azar(f * 3 + j, i + 7) - .5) * .22]);
    }
  }
  return h;
}
function cordon({ c, d, w }) { return puntos(d, w * 1.5).flatMap(s => s.slice(1).map(([x, y], i) => { const [a, b] = s[i], dx = (x - a) * .25, dy = (y - b) * .25, g = Math.hypot(x - a, y - b) || 1, nx = -(y - b) / g * w * .16, ny = (x - a) / g * w * .16; return [a - dx + nx, b - dy + ny, x + dx - nx, y + dy - ny, c, w, (i % 2) * .1 - .02]; })); }
function nudos({ c, r, p }) { const h = []; for (let i = 0; i < p.length; i += 2) h.push([p[i] - .1, p[i + 1], p[i] + .1, p[i + 1], c, r * 2, .02]); return h; }
const hechos = {};
const cosido = q => q.t === 'f' ? relleno(q) : q.t === 'l' ? cordon(q) : nudos(q);
export const hebras = k => hechos[k] ||= DIBUJOS[k].flatMap(cosido);
export async function prepara(k) { if (hechos[k]) return; const h = []; for (const q of DIBUJOS[k]) { h.push(...cosido(q)); await new Promise(z => setTimeout(z)); } hechos[k] = h; } // de a poquito, para que la pantalla siempre responda

function cose(g, [x0, y0, x1, y1, c, w, t]) {
  const col = HILOS[c]; g.lineWidth = w; g.strokeStyle = tono(col, t - .1); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  const dx = (x1 - x0) * .2, dy = (y1 - y0) * .2; g.lineWidth = w * .55; g.strokeStyle = tono(col, Math.max(-.05, t) + .13); g.beginPath(); g.moveTo(x0 + dx, y0 + dy); g.lineTo(x1 - dx, y1 - dy); g.stroke(); // brillo del hilo
}
export function dibujo(g, k, x, y, e, hasta = 1) {
  const h = hebras(k), n = Math.ceil(h.length * hasta); g.save(); g.translate(x, y); g.scale(e, e); g.lineCap = 'round';
  g.save(); g.translate(.9, 1.5); g.strokeStyle = 'rgba(70,30,20,.2)'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < n; i++) { g.moveTo(h[i][0], h[i][1]); g.lineTo(h[i][2], h[i][3]); } g.stroke(); g.restore();
  for (let i = 0; i < n; i++) cose(g, h[i]); g.restore();
  const u = h[Math.max(0, n - 1)]; return [x + u[2] * e, y + u[3] * e];
}
function lapiz(g, k, x, y, e, fuerte) { // el dibujo todavía a lápiz sobre la tela
  g.save(); g.translate(x, y); g.scale(e, e); g.strokeStyle = fuerte ? 'rgba(66,30,28,.85)' : 'rgba(92,48,44,.42)'; g.lineWidth = (fuerte ? 1.7 : 1) / e; g.setLineDash([3, 2.4]); for (const q of DIBUJOS[k]) if (q.t !== 'n') g.stroke(new Path2D(q.d)); g.restore();
}
export function aguja(g, x, y, desde) { // la hebra sale de la tela y la aguja va adelante
  g.save(); g.lineCap = 'round'; g.strokeStyle = desde; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y + 26, x + 25, y + 5); g.stroke();
  g.translate(x + 25, y + 5); g.rotate(-.72); g.shadowColor = 'rgba(70,30,20,.35)'; g.shadowBlur = 3; g.shadowOffsetY = 3; g.fillStyle = '#8E969E'; g.beginPath(); g.moveTo(-5, -1.5); g.quadraticCurveTo(-5, 1.5, -2, 1.900); g.lineTo(40, .3); g.lineTo(40, -.3); g.lineTo(-2, -1.900); g.closePath(); g.fill();
  g.shadowColor = 'transparent'; g.strokeStyle = '#F4F6F8'; g.lineWidth = .8; g.beginPath(); g.moveTo(3, -.5); g.lineTo(34, -.1); g.stroke(); g.strokeStyle = '#4B5157'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-3, 0); g.lineTo(1, 0); g.stroke(); g.restore();
}
export function tela(g, w, h, t, e = 1) {
  g.fillStyle = t.fondo; g.fillRect(0, 0, w, h); g.strokeStyle = t.trama; g.globalAlpha = .38; g.lineWidth = .5 * e; g.beginPath();
  for (let y = e; y < h; y += 2.4 * e) { g.moveTo(0, y); g.lineTo(w, y); } for (let x = e; x < w; x += 2.4 * e) { g.moveTo(x, 0); g.lineTo(x, h); } g.stroke(); g.globalAlpha = 1;
}
const LADOS = [[9, 9, 1, 0, 0, 1, 19, ANCHO - 18], [ANCHO - 9, 9, 0, 1, -1, 0, 23, ALTO - 18], [ANCHO - 9, ALTO - 9, -1, 0, 0, -1, 19, ANCHO - 18], [9, ALTO - 9, 0, -1, 1, 0, 23, ALTO - 18]];
const ONDAS = LADOS.flatMap(([x, y, dx, dy, nx, ny, n, L]) => Array.from({ length: n }, (_, i) => { const r = L / n, a = [x + dx * r * i, y + dy * r * i], en = u => [a[0] + dx * r * u + nx * 7 * Math.sin(u * Math.PI), a[1] + dy * r * u + ny * 7 * Math.sin(u * Math.PI)]; return [...Array.from({ length: 7 }, (_, j) => [...en(j / 7), ...en((j + 1) / 7), 'V', 2.6, j % 2 * .1]), [a[0], a[1], a[0] + .1, a[1], i % 2 ? 'a' : 'r', 5.2, .02]]; }));
const pedazo = i => ONDAS.slice(i * 7, i * 7 + 7).flat(); // la orilla son 84 ondas en doce tramos
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
// Los dibujos ya terminados vienen bordados de antemano (scripts/estampas.mjs): calcular cada hebra al abrir tardaba segundos en teléfonos lentos.
const fotos = {};
const foto = k => { if (!fotos[k]) { const i = fotos[k] = new Image(); i.src = globalThis.MANTELITO_FOTOS?.[k] || `estampas/${k}.webp`; i.lista = i.decode().then(() => { i.ya = true; }, () => { delete fotos[k]; }); } return fotos[k]; };
export const listas = l => l.every(k => foto(k).ya), espera = l => Promise.all(l.map(k => foto(k).lista));
const ORDEN = LUGARES.map((q, i) => i).sort((a, b) => LUGARES[a].z - LUGARES[b].z || a - b);
// m: { tela, puestos: ['gato', ...], orilla }. Un lugar vacío queda a lápiz.
// cual y progreso (0 a 1) dicen qué dibujo se está bordando; progOrilla anima el último tramo de la orilla.
export function mantel(cv, m, ancho, { cual = -1, progreso = 1, progOrilla = 1, siguiente = false } = {}) {
  const dpr = Math.min(2, globalThis.devicePixelRatio || 1), e = ancho * dpr / ANCHO, w = Math.round(ANCHO * e), h = Math.round(ALTO * e), g = cv.getContext('2d');
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.width = w / dpr + 'px'; cv.style.height = h / dpr + 'px'; }
  const clave = JSON.stringify([m, w, cual, m.puestos.filter(k => k && !foto(k).ya)]), donde = ORDEN.indexOf(cual), q = LUGARES[cual], k = m.puestos[cual], nueva = cv.clave !== clave;
  const capa = (g, lista) => { for (const i of lista) { const q = LUGARES[i], k = m.puestos[i]; if (k) { const [a, b, an, al] = BORDES[k]; if (foto(k).ya) g.drawImage(foto(k), (q.x + a * q.e) * e, (q.y + b * q.e) * e, an * q.e * e, al * q.e * e); } else { g.save(); g.scale(e, e); lapiz(g, q.op[0], q.x, q.y, q.e); g.restore(); } } };
  if (nueva) { // lo que no se mueve se pinta una vez: atrás y adelante de lo que se borda
    cv.clave = clave; const [f, k] = lienzo(w, h); tela(k, w, h, TELAS[m.tela % TELAS.length], e); k.save(); k.scale(e, e); k.lineCap = 'round'; for (let i = 0; i < m.orilla - (progOrilla < 1 ? 1 : 0); i++) for (const s of pedazo(i)) cose(k, s); k.restore();
    capa(k, donde < 0 ? ORDEN : ORDEN.slice(0, donde)); cv.fondo = f; cv.frente = cv.obra = null; if (donde >= 0) { const [d, r] = lienzo(w, h); capa(r, ORDEN.slice(donde + 1)); cv.frente = d; }
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (donde < 0) g.drawImage(cv.fondo, 0, 0);
  else { // solo se repinta el pedazo donde anda la aguja, y cada hebra se cose una vez
    const [a, b, an, al] = BORDES[k], E = q.e * e, x = Math.floor((q.x + a * q.e) * e), y = Math.floor((q.y + b * q.e) * e), hs = hebras(k), n = Math.ceil(hs.length * progreso);
    if (!cv.obra || cv.obra.n > n) cv.obra = { n: 0, capas: [0, 1].map(i => { const [c, r] = lienzo(Math.ceil(an * E) + 1, Math.ceil(al * E) + 1); r.setTransform(E, 0, 0, E, q.x * e - x, q.y * e - y); r.lineCap = 'round'; if (!i) { r.translate(.9, 1.5); r.strokeStyle = 'rgb(70,30,20)'; r.lineWidth = 2; } return [c, r]; }) };
    const [[sombra, gs], [hilo, gh]] = cv.obra.capas; if (cv.obra.n < n) { gs.beginPath(); for (let i = cv.obra.n; i < n; i++) { gs.moveTo(hs[i][0], hs[i][1]); gs.lineTo(hs[i][2], hs[i][3]); cose(gh, hs[i]); } gs.stroke(); cv.obra.n = n; }
    const M = 70 * e, X = nueva ? 0 : Math.max(0, Math.floor(x - M)), Y = nueva ? 0 : Math.max(0, Math.floor(y - M)), W = nueva ? w : Math.min(w - X, Math.ceil(an * E + 2 * M)), H = nueva ? h : Math.min(h - Y, Math.ceil(al * E + 2 * M));
    g.drawImage(cv.fondo, X, Y, W, H, X, Y, W, H); g.globalAlpha = .2; g.drawImage(sombra, x, y); g.globalAlpha = 1; g.drawImage(hilo, x, y); g.drawImage(cv.frente, X, Y, W, H, X, Y, W, H);
    if (progreso < 1) { const u = hs[Math.max(0, n - 1)]; g.scale(e, e); aguja(g, q.x + u[2] * q.e, q.y + u[3] * q.e, HILOS[u[4]]); g.setTransform(1, 0, 0, 1, 0, 0); }
  }
  g.scale(e, e); g.lineCap = 'round';
  if (progOrilla < 1 && m.orilla) { const p = pedazo(m.orilla - 1); p.slice(0, Math.ceil(p.length * progOrilla)).forEach(s => cose(g, s)); }
  const falta = m.puestos.length; if (siguiente && falta < POR_MANTEL) { const q = LUGARES[falta], s = hebras(q.op[0])[0]; g.setLineDash([]); lapiz(g, q.op[0], q.x, q.y, q.e, 1); aguja(g, q.x + s[0] * q.e, q.y + s[1] * q.e, HILOS[s[4]]); }
}
export function medidas(k) { const h = hebras(k); let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const s of h) { a = Math.min(a, s[0], s[2]); c = Math.max(c, s[0], s[2]); b = Math.min(b, s[1], s[3]); d = Math.max(d, s[1], s[3]); } return [a, b, c, d]; }
// Un dibujo solo, centrado en su canvas. Sin fondo si t es null.
export function muestra(cv, k, w, h, t) {
  const d = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.width = w + 'px'; cv.style.height = h + 'px'; const g = cv.getContext('2d'), [a, b, c, e] = medidas(k), m = Math.min(w, h) * .09 + 3, s = Math.min((w - 2 * m) / (c - a), (h - 2 * m) / (e - b), 2.6);
  if (t) tela(g, cv.width, cv.height, t, d); g.scale(d, d); dibujo(g, k, w / 2 - (a + c) / 2 * s, h / 2 - (b + e) / 2 * s, s);
}

// Servilleta: un dibujo que avanza con cada juego. Se cose encima solo lo nuevo, sin volver a pintar lo demás.
export function servilleta(cv, k, lado, t, desde, hasta, dura) {
  const d = Math.min(2, devicePixelRatio || 1); cv.width = cv.height = Math.round(lado * d); cv.style.width = cv.style.height = lado + 'px';
  const g = cv.getContext('2d'), [a, b, c, e] = medidas(k), m = lado * .17, s = Math.min((lado - 2 * m) / (c - a), (lado - 2 * m) / (e - b), 3.4), x = lado / 2 - (a + c) / 2 * s, y = lado / 2 - (b + e) / 2 * s, hs = hebras(k);
  tela(g, cv.width, cv.height, t, d); g.scale(d, d); g.lineCap = 'round'; const L = lado - 16, n = Math.round(L / 13), r = L / n;
  for (const [ox, oy, dx, dy] of [[8, 8, 1, 0], [8 + L, 8, 0, 1], [8 + L, 8 + L, -1, 0], [8, 8 + L, 0, -1]]) for (let i = 0; i < n; i++) cose(g, [ox + dx * r * (i + .2), oy + dy * r * (i + .2), ox + dx * r * (i + .8), oy + dy * r * (i + .8), i % 2 ? 'b' : 'r', 3, 0]);
  if (hasta < 1) lapiz(g, k, x, y, s, 0); let van = Math.ceil(hs.length * desde); if (van) dibujo(g, k, x, y, s, desde);
  g.translate(x, y); g.scale(s, s); const t0 = performance.now();
  return function paso(ahora) { const f = dura ? Math.min(1, Math.max(0, (ahora - t0) / dura)) : 1, n = Math.ceil(hs.length * (desde + (hasta - desde) * f)); for (; van < n; van++) cose(g, hs[van]); return f < 1; };
}
