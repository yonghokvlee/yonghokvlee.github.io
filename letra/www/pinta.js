// Dibujos de las cosas (Fluent Emoji recortado con borde de tinta) y utilería del lienzo.
import DIB from "./dibujos.js"; import { TINTA, diente } from "./caras.js";
const M = Math, TAU = M.PI * 2, lim = (v, a, b) => M.max(a, M.min(b, v));
export const VERDE = "#0b8f6a", CACHE = {};
export const url = k => "data:image/svg+xml," + encodeURIComponent(DIB[k]);
const S = 176;
export const prepara = (k, sombra) => {
  const id = k + (sombra ? "s" : ""), p = CACHE[id]; if (p) return p.c; const o = CACHE[id] = { c: null }, im = new Image();
  im.onload = () => { const c = document.createElement("canvas"), b = document.createElement("canvas"); c.width = c.height = b.width = b.height = S; const y = b.getContext("2d"), z = c.getContext("2d"); y.drawImage(im, 20, 20, 136, 136); y.globalCompositeOperation = "source-in"; y.fillStyle = sombra ? "#8f7fd0" : TINTA; y.fillRect(0, 0, S, S); for (let a = 0; a < 24; a++) z.drawImage(b, M.cos(a * M.PI / 12) * 6.5, M.sin(a * M.PI / 12) * 6.5); if (sombra) { y.fillStyle = "#120a2b"; y.fillRect(0, 0, S, S); z.drawImage(b, 0, 0); } else z.drawImage(im, 20, 20, 136, 136); o.c = c; };
  im.src = url(k); return null;
};
export const cosa = (x, k, X, Y, t, g = 0, sombra) => { const c = prepara(k, sombra) || (sombra && prepara(k)); if (!c) return; x.save(); x.translate(X, Y); x.rotate(g); x.drawImage(c, -t * .647, -t * .647, t * 1.294, t * 1.294); x.restore(); };
export const fuente = () => document.documentElement.lang === "ko" ? "Jua" : "Alfa, Jua";
export const texto = (x, s, X, Y, tam, col = "#fff", mx = 1e9, borde, clara) => { const fam = clara ? "700" : "", fu = clara ? "Atk, Jua" : fuente(); x.font = `${fam} ${tam}px ${fu}`; const w = x.measureText(s).width; if (w > mx) { tam *= mx / w; x.font = `${fam} ${tam}px ${fu}`; } x.textAlign = "center"; x.textBaseline = "middle"; if (borde) { x.lineJoin = "round"; x.lineWidth = tam * .28; x.strokeStyle = borde; x.strokeText(s, X, Y); } x.fillStyle = col; x.fillText(s, X, Y); return tam; };
export const rayos = (x, X, Y, r, a, t) => { x.fillStyle = `rgba(255,255,255,${a})`; for (let i = 0; i < 12; i++) { const q = i * M.PI / 6 + t * .1; x.beginPath(); x.moveTo(X, Y); x.arc(X, Y, r, q, q + M.PI / 12); x.fill(); } };
export const lengua = (x, x0, y0, X, Y, s, v) => { x.strokeStyle = x.fillStyle = "#e8486b"; x.lineCap = "round"; x.lineWidth = 24 * s; x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(x0 + (X - x0) * .3 + M.sin(v * 9) * 20 * s, y0 + (Y - y0) * .6, X, Y); x.stroke(); x.beginPath(); x.arc(X, Y, 19 * s, 0, TAU); x.fill(); };
/** Tragón de cuerpo grande, visto desde abajo de la pantalla. b = línea del piso. */
export const tragon = (x, bx, b, s, e, t) => {
  const o = e.o, asc = lim(e.asco * 2, 0, 1), mw = 182 * s * (1 + e.brinco * .04), top = b - 212 * s - e.brinco * 12 * s + M.sin(t * 2.2) * 3 * s, by = b - 100 * s - e.brinco * 14 * s, fur = e.pica;
  const piel = asc ? "#8fae2c" : fur ? "#e0452b" : VERDE, som = asc ? "#6f8a1d" : fur ? "#b32d18" : "#077053", luz = asc ? "#a9c74a" : fur ? "#ff7a4d" : "#2bb58b"; x.save();
  e.atras?.(bx, top, s);
  if (!e.sinCuernos) for (const d of [-1, 1]) { x.fillStyle = "#ffe9b8"; x.beginPath(); x.moveTo(bx + d * 104 * s, top + 34 * s); x.quadraticCurveTo(bx + d * 158 * s, top + 6 * s, bx + d * 148 * s, top - 44 * s); x.quadraticCurveTo(bx + d * 178 * s, top + 20 * s, bx + d * 142 * s, top + 62 * s); x.fill(); }
  const pelo = (k, col) => { x.fillStyle = col; x.beginPath(); const N = 46, y0 = b + 30 * s; x.moveTo(bx - mw * k * 1.16, y0 + 320 * s); for (let i = 0; i <= N; i++) { const a = M.PI + i / N * M.PI, c = M.cos(a), q = M.sin(a), rx = mw * k, ry = (y0 - top) * k, X = bx + M.sign(c) * M.abs(c) ** .72 * rx, Y = y0 + q * ry, m = i % 2 ? 11 * s : -2 * s, px = X + c * m + (i % 2 ? M.sin(t * 3 + i) * 1.5 * s + 3 * s * M.sign(c) : 0), py = Y + q * m + (i % 2 ? 7 * s * M.abs(c) : 0); if (i % 2) x.quadraticCurveTo(X + c * 9 * s, Y + q * 9 * s, px, py); else x.lineTo(px, py); } x.lineTo(bx + mw * k * 1.16, y0 + 320 * s); x.fill(); }; pelo(1, som); x.save(); x.translate(0, 9 * s); pelo(.965, piel); x.restore();
  x.fillStyle = luz; for (const [a, q, r] of [[-128, 92, 9], [-142, 122, 6], [130, 100, 8], [146, 128, 5], [-110, 66, 5], [112, 70, 5]]) { x.beginPath(); x.arc(bx + a * s, top + q * s, r * s, 0, TAU); x.fill(); }
  const w = (104 + o * 12) * s, h = (10 + o * 92) * s, y0 = by - 34 * s - o * 10 * s, B = new Path2D(); B.moveTo(bx - w, y0); B.quadraticCurveTo(bx, y0 - 16 * s * o + (e.triste ? -30 * s * (1 - o) : 0), bx + w, y0); B.bezierCurveTo(bx + w, y0 + h * 1.25, bx - w, y0 + h * 1.25, bx - w, y0);
  x.fillStyle = "#4a0f2a"; x.fill(B); x.save(); x.clip(B); x.fillStyle = "#e8486b"; if (o > .2) { x.beginPath(); x.ellipse(bx, y0 + h * 1.02, 66 * s, 34 * s, 0, 0, TAU); x.fill(); } x.fillStyle = "#c22f56"; x.fillRect(bx - w, y0 - 20 * s, w * 2, 17 * s);
  for (let i = 0; i < 3; i++) if (i < e.dientes) { x.save(); x.translate(bx + (i - 1) * 46 * s, y0 - 2 * s); x.scale(s, s); diente(x, 0, 0, 38, 40 * M.min(1, .3 + o)); x.restore(); } else { x.fillStyle = "#c22f56"; x.beginPath(); x.ellipse(bx + (i - 1) * 46 * s, y0 - 2 * s, 17 * s, 9 * s, 0, 0, TAU); x.fill(); } x.restore(); x.strokeStyle = som; x.lineWidth = 6 * s; x.stroke(B);
  const ey = top + 26 * s; for (const [d, r] of [[-1, 41], [1, 34]]) { const X = bx + d * 46 * s, Y = ey - (d < 0 ? 4 : -2) * s, sq = asc ? .55 : e.parp ? .08 : e.triste ? .8 : 1; x.fillStyle = som; x.beginPath(); x.arc(X, Y, (r + 7) * s, 0, TAU); x.fill(); x.fillStyle = e.parp && !asc ? luz : "#fff"; x.beginPath(); if (e.parp && !asc) x.arc(X, Y, r * s, 0, TAU); else x.ellipse(X, Y, r * s, r * s * sq, 0, 0, TAU); x.fill(); if (e.parp && !asc) { x.strokeStyle = som; x.lineWidth = 6 * s; x.beginPath(); x.arc(X, Y - r * .2 * s, r * .8 * s, .4, 2.74); x.stroke(); }
    if (sq > .3) { x.save(); x.clip(); const pr = (asc || e.susto ? 8 : 15 + e.feliz * 6) * s, a = X + e.mira[0] * r * .5 * s, c = Y + e.mira[1] * r * .5 * s; x.fillStyle = TINTA; x.beginPath(); x.arc(a, c, pr, 0, TAU); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.arc(a - pr * .35, c - pr * .4, pr * .3, 0, TAU); x.fill(); x.restore(); }
    const en = asc ? -.5 : e.triste ? -.75 : e.enojo ?? -.15; x.strokeStyle = TINTA; x.lineWidth = 9 * s; x.lineCap = "round"; x.beginPath(); const cy = Y - (r + 12) * s; x.moveTo(X - d * 22 * s, cy + en * 24 * s); x.lineTo(X + d * 22 * s, cy - en * 24 * s); x.stroke(); }
  e.delante?.(bx, top, s); x.restore(); return [bx, by, top];
};
/** Lonchera: abierta 0..1, llena o vacía */
export const lonchera = (x, X, Y, s, ab, llena, cosas = ["1f96a", "1f34c", "1f36a"]) => {
  x.save(); x.translate(X, Y); x.scale(s, s); x.fillStyle = "#b8283a"; x.beginPath(); x.roundRect(-88, -24 - 74 * ab, 176, 24 + 60 * ab, [22, 22, 4, 4]); x.fill(); x.fillStyle = "#7d1626"; if (ab > .1) { x.beginPath(); x.roundRect(-76, -14 - 66 * ab, 152, 60 * ab, [14, 14, 0, 0]); x.fill(); }
  if (llena && ab > .3) cosas.forEach((k, i) => cosa(x, k, (i - 1) * 46, -14, 62, (i - 1) * .2)); x.fillStyle = "#e5394d"; x.beginPath(); x.roundRect(-92, -6, 184, 86, [6, 6, 22, 22]); x.fill(); x.fillStyle = "#ffd84d"; x.beginPath(); x.roundRect(-18, 2, 36, 20, 7); x.fill(); x.fillStyle = "#fff3"; x.beginPath(); x.roundRect(-80, 60, 160, 9, 4); x.fill(); x.restore();
};
