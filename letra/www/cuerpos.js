// El cuerpo de cada vecino cuando abre la puerta: ropa, brazos y lo que trae en la mano.
import { mezcla, oscuro } from "./caras.js"; import { cosa } from "./pinta.js";
const M = Math, TAU = M.PI * 2, CREMA = "#fffdf2";
// [prenda, color, segundo color, lo de la mano]
export const ROPA = {
  pelusa: ["bata", "#2f9bb0", "#ffe9b8", "1f37f"], rulos: ["bata", "#6fd3ff", "#fffdf2", "2615"], bebo: ["overol", "#3f7fe0", "#fff3d0", "1f9f8"], tufo: ["camiseta", "#fffdf2", "#6f8a1d", "1f9c5"], silencia: ["lunares", "#ffd84d", "#fffdf2", "1f4da"], chispa: ["overol", "#3a3570", "#ff5a4e", "26a1"],
  cuates: ["rayas", "#ffd84d", "#fffdf2", "1f3b2"], goteras: ["overol", "#ffc24a", "#e8486b", "1faa3"], yeti: ["bufanda", "#ff5a4e", "#fffdf2", "1f9ca"], contreras: ["lunares", "#2b1740", "#ff7eb6", "1f45c"], mareo: ["camiseta", "#7a4df0", "#ffd84d", "1f388"], chef: ["filipina", "#fffdf2", "#e5322d", "1f355"],
  mago: ["traje", "#2b1740", "#ff5fa8", "1f430"], lata: ["panel", "#6b7891", "#ffd84d", "1f9f2"], eco: ["rayas", "#ff5a4e", "#fffdf2", "1f3ba"], ninja: ["kimono", "#1c1436", "#d94a64", "1fab6"], gasolino: ["overol", "#e23b3b", "#fffdf2", "1f525"], bum: ["camiseta", "#2b1740", "#38e0d0", "1f3b9"],
  paleta: ["rayas", "#ff8fb8", "#fffdf2", "1f366"], leona: ["traje", "#8a2f4f", "#ffd84d", "1f339"], trillizas: ["lunares", "#3f7fe0", "#fffdf2", "1f369"], conde: ["traje", "#2b1740", "#d3202a", "1f56f"], candado: ["traje", "#3f5f3a", "#ffd84d", "1f511"], sonambulo: ["bata", "#4f7bf0", "#cfe0ff", "1f9f8"]
};
const TIPOS = ["bata", "overol", "camiseta", "lunares", "rayas", "traje"], TELAS = ["#3f7fe0", "#ff5a4e", "#fffdf2", "#2b1740", "#ffd84d", "#2f9bb0"], MANO = ["2615", "1f381", "1f4da", "1f388", "1f9f9", "1f3b8", "1f6d2", "1f9f8", "1f514", "1f369"];
export const ropaDe = v => { if (!v.dia) return ROPA[v.id]; const n = v.dia * 31, c = TELAS[n % 6] === v.cara.c ? "#fffdf2" : TELAS[n % 6]; return [TIPOS[(n / 6 | 0) % 6], c, c === "#fffdf2" ? "#e8486b" : "#fffdf2", MANO[(v.dia * 7) % 10]]; };

const uno = (x, v, r, piel, t, mano, lado) => {
  const [tipo, a, b] = r, an = v.an, y0 = v.al * .3, h = an * .34, c = an * .47, som = oscuro(piel), F = new Path2D();
  F.moveTo(-h * .8, y0); F.bezierCurveTo(-h * 1.25, y0 + 26, -c, y0 + 90, -c, y0 + 190); F.lineTo(-c, y0 + 1400); F.lineTo(c, y0 + 1400); F.lineTo(c, y0 + 190); F.bezierCurveTo(c, y0 + 90, h * 1.25, y0 + 26, h * .8, y0); F.closePath();
  const pinta = (col, f) => { x.fillStyle = col; x.beginPath(); f(); x.fill(); }, raya = (col, w, f) => { x.strokeStyle = col; x.lineWidth = w; x.lineCap = x.lineJoin = "round"; x.beginPath(); f(); x.stroke(); };
  const sinManga = ["overol", "bufanda", "panel"].includes(tipo), tela = tipo === "overol" ? b : a;
  const mezc = (p, q, s) => [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s], brazo = (hombro, codo, muneca) => {
    const curva = s => () => { const c = mezc(hombro, codo, s); x.moveTo(...hombro); x.quadraticCurveTo(...c, ...mezc(c, mezc(codo, muneca, s), s)); }; raya(som, 44, curva(1)); raya(piel, 33, curva(1));
    if (tipo !== "bufanda" && tipo !== "panel") { const m = curva(sinManga || tipo === "camiseta" ? .36 : .74); raya(oscuro(tela), 52, m); raya(tela, 41, m); } };
  const sube = M.sin(t * 2.2) * 5;
  brazo([-h * .95, y0 + 44], [-c - 34, y0 + 92], [-c + 12, y0 + 132]);
  x.fillStyle = tipo === "bufanda" || tipo === "panel" ? som : oscuro(tela); x.fill(F); x.save(); x.clip(F); x.translate(0, 0); x.fillStyle = tipo === "bufanda" || tipo === "panel" ? piel : tela; x.beginPath(); x.rect(-c + 9, y0, c * 2 - 18, 1410); x.fill();
  if (tipo === "rayas") for (let i = 0; i < 30; i++) { x.fillStyle = b; x.fillRect(-c, y0 + 20 + i * 44, c * 2, 20); }
  if (tipo === "lunares") for (let i = 0; i < 30; i++) for (let j = -3; j < 4; j++) pinta(b, () => x.arc((j + (i % 2) * .5) * 42, y0 + 26 + i * 34, 8, 0, TAU));
  if (tipo === "bata" || tipo === "kimono") { raya(b, 18, () => { x.moveTo(-h * .8, y0 - 10); x.lineTo(14, y0 + 130); x.lineTo(14, y0 + 1400); x.moveTo(h * .8, y0 - 10); x.lineTo(14, y0 + 130); }); x.fillStyle = tipo === "kimono" ? b : oscuro(a); x.fillRect(-c, y0 + 128, c * 2, 26); pinta(b, () => x.roundRect(2, y0 + 124, 26, 34, 7)); }
  if (tipo === "overol") { pinta(a, () => x.roundRect(-h * .85, y0 + 64, h * 1.7, 1400, 14)); x.fillStyle = a; x.fillRect(-c, y0 + 150, c * 2, 1300); raya(a, 17, () => { x.moveTo(-h * .8, y0 - 10); x.lineTo(-h * .66, y0 + 80); x.moveTo(h * .8, y0 - 10); x.lineTo(h * .66, y0 + 80); }); pinta(oscuro(a), () => x.roundRect(-26, y0 + 96, 52, 36, 7)); for (const d of [-1, 1]) pinta("#ffd84d", () => x.arc(d * h * .66, y0 + 80, 8, 0, TAU)); }
  if (tipo === "camiseta") { pinta(oscuro(a), () => x.ellipse(0, y0 - 2, h * .72, 30, 0, 0, TAU)); pinta(b, () => { for (let i = 0; i < 10; i++) { const q = i * M.PI / 5 - M.PI / 2, k = i % 2 ? 14 : 31; x.lineTo(M.cos(q) * k, y0 + 98 + M.sin(q) * k); } }); }
  if (tipo === "traje") { pinta(CREMA, () => { x.moveTo(-h * .62, y0 - 6); x.lineTo(h * .62, y0 - 6); x.lineTo(0, y0 + 140); }); raya(oscuro(a), 6, () => { x.moveTo(-h * .64, y0 - 6); x.lineTo(0, y0 + 142); x.lineTo(h * .64, y0 - 6); x.moveTo(0, y0 + 142); x.lineTo(0, y0 + 1400); }); pinta(b, () => { x.moveTo(-10, y0 + 18); x.lineTo(10, y0 + 18); x.lineTo(16, y0 + 92); x.lineTo(0, y0 + 114); x.lineTo(-16, y0 + 92); }); }
  if (tipo === "filipina") { for (const d of [-1, 1]) for (let i = 0; i < 4; i++) pinta(oscuro(a), () => x.arc(d * 24, y0 + 52 + i * 34, 6.5, 0, TAU)); pinta(b, () => { x.moveTo(-h * .8, y0 - 8); x.lineTo(h * .8, y0 - 8); x.lineTo(14, y0 + 34); x.lineTo(-14, y0 + 34); }); }
  if (tipo === "bufanda") { if (v.panza) pinta(v.panza, () => x.ellipse(0, y0 + 180, c * .66, 120, 0, 0, TAU)); }
  if (tipo === "panel") { pinta(a, () => x.roundRect(-c * .62, y0 + 48, c * 1.24, 96, 12)); for (let i = 0; i < 3; i++) pinta([b, "#ff5a4e", "#8ee07a"][i], () => x.arc((i - 1) * 34, y0 + 78, 10, 0, TAU)); x.fillStyle = "#2b1740"; x.fillRect(-c * .45, y0 + 104, c * .9, 22); x.fillStyle = b; x.fillRect(-c * .45, y0 + 104, c * .9 * (.5 + M.sin(t * 3) * .3), 22); }
  x.fillStyle = "#1a083033"; x.beginPath(); x.ellipse(0, v.al * .22, an * .47, v.al * .3, 0, 0, TAU); x.fill(); x.restore();
  if (tipo === "bufanda") { raya(oscuro(a), 40, () => { x.moveTo(-h, y0 + 22); x.quadraticCurveTo(0, y0 + 66, h, y0 + 22); }); raya(a, 32, () => { x.moveTo(-h, y0 + 20); x.quadraticCurveTo(0, y0 + 62, h, y0 + 20); x.moveTo(-34, y0 + 46); x.lineTo(-44, y0 + 128); }); raya(b, 7, () => { x.moveTo(-58, y0 + 104); x.lineTo(-30, y0 + 107); }); }
  const X = M.min(c + 22, 126), Y = y0 + 44 + sube; brazo([h * .95, y0 + 46], [c + 26, y0 + 122], [X, Y + 24]); if (mano) cosa(x, mano, X + 4, Y - 26, 88, .12 + M.sin(t * 2.2) * .07); pinta(som, () => x.arc(X, Y + 20, 23, 0, TAU)); pinta(piel, () => x.arc(X, Y + 18, 18, 0, TAU));
};
/** Se dibuja antes que la cabeza, con el origen en el centro de la cara. */
export const cuerpo = (x, v, t, sinMano) => {
  const r = ropaDe(v), k = v.cara, s = k.cabezas || 1;
  for (let i = 0; i < s; i++) { x.save(); if (s > 1) { x.translate((i - (s - 1) / 2) * 236 / s, 0); x.scale(1.24 / s, 1.24 / s); } uno(x, k, r, k.cs?.[i] || k.c, t + i, i === s - 1 && !sinMano ? r[3] : null); x.restore(); }
};
export const telaDe = v => { const r = ropaDe(v); return ["bufanda", "panel"].includes(r[0]) ? null : r[0] === "overol" ? r[2] : r[1]; };
