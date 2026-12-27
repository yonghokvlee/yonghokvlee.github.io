// Dibuja los monstruos. Todo son formas planas hechas aquí; no hay imágenes de personajes.
export const TINTA = "#2a1330";
const M = Math, TAU = M.PI * 2, lim = (v, a, b) => M.max(a, M.min(b, v));
const mezcla = (c, d, t) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), a = p(c), b = p(d); return "#" + a.map((v, i) => M.round(v + (b[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
const oscuro = c => mezcla(c, "#1a0830", .3), claro = c => mezcla(c, "#ffffff", .32);

// Contorno de la cabeza: superelipse con el borde que pida cada quien.
const formas = new Map();
const contorno = v => {
  const id = [v.borde, v.an, v.al, v.sq].join(); let p = formas.get(id); if (p) return p;
  p = new Path2D(); const rx = v.an / 2, ry = v.al / 2, sq = v.sq || .8, pt = (a, r = 0) => { const c = M.cos(a), s = M.sin(a); return [M.sign(c) * M.abs(c) ** sq * rx + c * r, M.sign(s) * M.abs(s) ** sq * ry + s * r]; };
  const n = { pelo: 44, picos: 18, nube: 13, liso: 72, baba: 72 }[v.borde] || 72;
  for (let i = 0; i <= n; i++) {
    const a = i / n * TAU - M.PI / 2, [x, y] = pt(a); if (!i) { p.moveTo(x, y); continue; }
    if (v.borde === "pelo") { const m = a - TAU / n / 2, [cx, cy] = pt(m + .03, 13); p.quadraticCurveTo(...pt(m, 7), cx, cy); p.lineTo(x, y); }
    else if (v.borde === "picos") { const [cx, cy] = pt(a - TAU / n / 2, 20); p.lineTo(cx, cy); p.lineTo(x, y); }
    else if (v.borde === "nube") { const [cx, cy] = pt(a - TAU / n / 2, 27); p.quadraticCurveTo(cx, cy, x, y); }
    else p.lineTo(x, y);
  }
  p.closePath(); formas.set(id, p); return p;
};
const linea = (x, col, w, f) => { x.strokeStyle = col; x.lineWidth = w; x.lineCap = x.lineJoin = "round"; x.beginPath(); f(); x.stroke(); };
const disco = (x, col, a, b, r, ry = r) => { x.fillStyle = col; x.beginPath(); x.ellipse(a, b, r, ry, 0, 0, TAU); x.fill(); };
export const diente = (x, X, Y, w, h) => { x.fillStyle = "#fffdf2"; x.beginPath(); x.roundRect(X - w / 2, Y - 4, w, h, [2, 2, w * .34, w * .34]); x.fill(); };

const detras = { // va detrás de la cabeza
  toro(x, v, k) { for (const d of [-1, 1]) { x.fillStyle = k.cue; x.beginPath(); x.moveTo(d * v.an * .3, -v.al * .3); x.quadraticCurveTo(d * v.an * .56, -v.al * .42, d * v.an * .5, -v.al * .78); x.quadraticCurveTo(d * v.an * .72, -v.al * .36, d * v.an * .46, -v.al * .1); x.fill(); } },
  diablo(x, v, k) { for (const d of [-1, 1]) { x.fillStyle = k.cue; x.beginPath(); x.moveTo(d * v.an * .12, -v.al * .42); x.quadraticCurveTo(d * v.an * .16, -v.al * .66, d * v.an * .34, -v.al * .76); x.quadraticCurveTo(d * v.an * .32, -v.al * .52, d * v.an * .36, -v.al * .36); x.fill(); } },
  gato(x, v, k) { for (const d of [-1, 1]) { x.fillStyle = k.c; x.beginPath(); x.moveTo(d * v.an * .1, -v.al * .42); x.lineTo(d * v.an * .42, -v.al * .8); x.lineTo(d * v.an * .48, -v.al * .18); x.fill(); x.fillStyle = k.o; x.beginPath(); x.moveTo(d * v.an * .24, -v.al * .46); x.lineTo(d * v.an * .39, -v.al * .67); x.lineTo(d * v.an * .42, -v.al * .3); x.fill(); } },
  orejon(x, v, k) { for (const d of [-1, 1]) { disco(x, k.c, d * v.an * .56, -v.al * .02, 34, 42); disco(x, k.o, d * v.an * .57, 0, 19, 26); } },
  antenas(x, v, k, e) { for (const d of [-1, 1]) { const q = M.sin(e.t * 5 + d) * 6; linea(x, k.o, 8, () => { x.moveTo(d * 28, -v.al * .4); x.quadraticCurveTo(d * 34, -v.al * .7, d * 58 + q, -v.al * .76); }); disco(x, k.cue, d * 58 + q, -v.al * .76, 13); } },
  aletas(x, v, k) { for (const d of [-1, 1]) { x.fillStyle = k.cue; x.beginPath(); x.moveTo(d * v.an * .42, -26); x.lineTo(d * v.an * .72, -48); x.lineTo(d * v.an * .64, -8); x.lineTo(d * v.an * .74, 24); x.lineTo(d * v.an * .42, 34); x.fill(); } },
  cresta(x, v, k) { x.fillStyle = k.cue; x.beginPath(); x.moveTo(-58, -v.al * .4); for (const [a, b] of [[-62, -.74], [-34, -.55], [-18, -.92], [4, -.6], [28, -.9], [36, -.55], [64, -.72], [58, -.4]]) x.lineTo(a, v.al * b); x.fill(); },
  melena(x, v, k) { disco(x, k.cue, 0, 0, v.an * .64, v.al * .66); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; disco(x, k.cue, M.cos(a) * v.an * .6, M.sin(a) * v.al * .62, 22); } },
  capa(x, v, k) { for (const d of [-1, 1]) { x.fillStyle = k.cue; x.beginPath(); x.moveTo(0, v.al * .5); x.lineTo(d * v.an * .5, v.al * .46); x.lineTo(d * v.an * .82, -v.al * .3); x.lineTo(d * v.an * .3, 0); x.fill(); } }
};
const encima = { // va delante de la cabeza
  rulos(x, v, k) { for (let i = 0; i < 5; i++) { const a = -M.PI / 2 + (i - 2) * .42, X = M.cos(a) * v.an * .5, Y = M.sin(a) * v.al * .56; x.save(); x.translate(X, Y); x.rotate((i - 2) * .4); x.fillStyle = k.cue; x.beginPath(); x.roundRect(-24, -17, 48, 34, 15); x.fill(); linea(x, oscuro(k.cue), 4, () => { for (const q of [-6, 12]) { x.moveTo(q, -16); x.lineTo(q - 6, 16); } }); x.restore(); } },
  copete(x, v, k) { x.fillStyle = k.cue; x.beginPath(); x.moveTo(-64, -v.al * .4); x.bezierCurveTo(-84, -v.al * .86, 40, -v.al * 1.02, 82, -v.al * .66); x.bezierCurveTo(60, -v.al * .66, 54, -v.al * .56, 66, -v.al * .38); x.quadraticCurveTo(0, -v.al * .56, -64, -v.al * .4); x.fill(); },
  gorro(x, v, k) { x.fillStyle = k.cue; x.beginPath(); x.moveTo(-v.an * .37, -v.al * .36); x.bezierCurveTo(-v.an * .3, -v.al * .86, v.an * .2, -v.al * .9, v.an * .6, -v.al * .5); x.bezierCurveTo(v.an * .36, -v.al * .62, v.an * .34, -v.al * .5, v.an * .37, -v.al * .36); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.roundRect(-v.an * .41, -v.al * .45, v.an * .82, 25, 12); x.fill(); disco(x, "#fff", v.an * .61, -v.al * .46, 17); },
  chef(x, v) { x.fillStyle = "#e9e4f5"; x.fillRect(-52, -v.al * .62, 104, 42); for (const [a, b, r] of [[-44, .74, 32], [0, .84, 40], [44, .74, 32]]) disco(x, "#fff", a, -v.al * b, r); x.fillStyle = "#fff"; x.fillRect(-52, -v.al * .72, 104, 28); },
  casco(x, v, k) { x.fillStyle = k.cue; x.beginPath(); x.arc(0, -v.al * .36, v.an * .4, M.PI, 0); x.fill(); x.fillStyle = oscuro(k.cue); x.beginPath(); x.roundRect(-v.an * .5, -v.al * .4, v.an, 16, 8); x.fill(); x.fillStyle = claro(k.cue); x.beginPath(); x.roundRect(-13, -v.al * .36 - v.an * .43, 26, v.an * .4, 10); x.fill(); },
  gorra(x, v, k) { x.fillStyle = k.cue; x.beginPath(); x.arc(0, -v.al * .34, v.an * .37, M.PI, 0); x.fill(); x.fillStyle = oscuro(k.cue); x.beginPath(); x.roundRect(-v.an * .56, -v.al * .39, v.an * .8, 17, 9); x.fill(); },
  copa(x, v, k) { x.fillStyle = "#33204a"; x.fillRect(-58, -v.al * .98, 116, v.al * .56); x.beginPath(); x.roundRect(-92, -v.al * .47, 184, 18, 9); x.fill(); x.fillStyle = k.cue; x.fillRect(-58, -v.al * .6, 116, 20); },
  mono(x, v, k) { x.fillStyle = k.cue; const Y = -v.al * .5; x.beginPath(); x.moveTo(0, Y); x.lineTo(-56, Y - 34); x.lineTo(-56, Y + 30); x.lineTo(56, Y - 34); x.lineTo(56, Y + 30); x.fill(); disco(x, oscuro(k.cue), 0, Y, 15); },
  chongo(x, v, k) { disco(x, k.cue, 0, -v.al * .66, 40, 36); x.fillStyle = k.cue; x.beginPath(); x.ellipse(0, -v.al * .4, v.an * .4, v.al * .17, 0, M.PI, 0); x.fill(); linea(x, claro(k.cue), 5, () => { x.moveTo(-18, -v.al * .72); x.quadraticCurveTo(0, -v.al * .8, 16, -v.al * .7); }); },
  foco(x, v, k, e) { const on = M.sin(e.t * 13) > -.4; linea(x, k.o, 12, () => { x.moveTo(0, -v.al * .44); x.lineTo(0, -v.al * .6); }); if (on) disco(x, "#fff6a655", 0, -v.al * .78, 50); disco(x, on ? "#ffe34d" : "#cfc6e6", 0, -v.al * .78, 32); linea(x, on ? "#ff9a1f" : "#8d82aa", 5, () => { x.moveTo(-10, -v.al * .72); x.lineTo(-4, -v.al * .82); x.lineTo(4, -v.al * .72); x.lineTo(10, -v.al * .82); }); },
  gota(x, v, k) { x.fillStyle = k.c; x.beginPath(); x.moveTo(-46, -v.al * .42); x.quadraticCurveTo(-8, -v.al * .6, 14, -v.al * .92); x.quadraticCurveTo(22, -v.al * .6, 50, -v.al * .4); x.fill(); },
  audifonos(x, v, k) { linea(x, "#33204a", 13, () => x.arc(0, -v.al * .1, v.an * .5, M.PI * 1.04, -M.PI * .04)); for (const d of [-1, 1]) { x.fillStyle = k.cue; x.beginPath(); x.roundRect(d * v.an * .5 - 20, -42, 40, 78, 18); x.fill(); } },
  corona(x, v) { x.fillStyle = "#ffc933"; const Y = -v.al * .42; x.beginPath(); x.moveTo(-68, Y); x.lineTo(-80, Y - 64); x.lineTo(-38, Y - 34); x.lineTo(0, Y - 82); x.lineTo(38, Y - 34); x.lineTo(80, Y - 64); x.lineTo(68, Y); x.quadraticCurveTo(0, Y - 16, -68, Y); x.fill(); disco(x, "#e8486b", 0, Y - 30, 10); },
  bola(x, v, k, e) { linea(x, "#33204a", 5, () => { x.moveTo(0, -v.al * .46); x.lineTo(0, -v.al * .6); }); disco(x, "#e3dcff", 0, -v.al * .78, 38); x.save(); x.beginPath(); x.arc(0, -v.al * .78, 38, 0, TAU); x.clip(); for (let i = 0; i < 24; i++) { const X = -38 + i % 6 * 15 + (e.t * 18 % 15) - 8, Y = -v.al * .78 - 34 + (i / 6 | 0) * 18; x.fillStyle = ["#ff5fa8", "#7cc6fe", "#ffd84d", "#b8a1ff"][(i * 7 + (e.t * 4 | 0)) % 4]; x.fillRect(X, Y, 11, 13); } x.restore(); }
};
const cara = { // sobre los ojos o la boca
  lentes(x, v, k, o) { for (const q of o) linea(x, k.len || "#33204a", 9, () => x.ellipse(q.x, q.y, q.r + 9, q.r + 8, 0, 0, TAU)); linea(x, k.len || "#33204a", 9, () => { x.moveTo(o[0].x + o[0].r + 8, o[0].y - 5); x.lineTo(o[1].x - o[1].r - 8, o[1].y - 5); }); },
  bigote(x, v, k, o, y) { x.fillStyle = k.big || "#33204a"; for (const d of [-1, 1]) { x.beginPath(); x.moveTo(0, y - 20); x.quadraticCurveTo(d * 40, y - 42, d * 74, y - 12); x.quadraticCurveTo(d * 96, y + 4, d * 104, y - 22); x.quadraticCurveTo(d * 102, y + 26, d * 66, y + 16); x.quadraticCurveTo(d * 28, y + 14, 0, y - 6); x.fill(); } },
  chapas(x, v, k) { if (k.tin) return; for (const d of [-1, 1]) disco(x, "#ff5f8a88", d * v.an * .33, 14, 21, 14); },
  pecas(x, v, k) { for (const [a, b, r] of [[-.36, .1, 7], [-.41, -.04, 5], [.38, .08, 7], [.34, .2, 5], [.42, -.06, 5]]) disco(x, k.l, a * v.an, b * v.al, r); },
  parche(x, v, k, o) { const q = o.at(-1); linea(x, "#33204a", 7, () => { x.moveTo(-v.an * .42, -v.al * .4); x.lineTo(v.an * .46, -v.al * .02); }); disco(x, "#33204a", q.x, q.y, q.r + 8, q.r + 6); },
  manchas(x, v, k) { for (const [a, b, r] of [[-.3, -.3, 22], [.34, -.2, 16], [.3, .3, 13], [-.4, .12, 12]]) disco(x, k.o, a * v.an, b * v.al, r, r * .8); },
  rayas(x, v, k) { for (const d of [-1, 1]) for (const b of [-.12, .06, .24]) { x.fillStyle = k.o; x.beginPath(); x.moveTo(d * v.an * .5, b * v.al - 9); x.lineTo(d * v.an * .33, b * v.al); x.lineTo(d * v.an * .5, b * v.al + 9); x.fill(); } },
  tornillos(x, v) { for (const [a, b] of [[-.4, -.36], [.4, -.36], [-.4, .36], [.4, .36]]) { disco(x, "#33204a55", a * v.an, b * v.al, 9); linea(x, "#fff9", 3, () => { x.moveTo(a * v.an - 5, b * v.al); x.lineTo(a * v.an + 5, b * v.al); }); } }
};
const OJOS = { 1: [[0, -34, 48]], 2: [[-44, -34, 37], [44, -34, 34]], 3: [[-58, -26, 27], [0, -46, 32], [58, -26, 27]], 4: [[-62, -20, 21], [-24, -48, 25], [24, -48, 25], [62, -20, 21]] };

/** e: {t, o boca 0-1, mira [x,y], asco, feliz, parp, ko, fijo, sinDientes, frio, tinte} · origen en el centro de la cara */
export const cabeza = (x, v, e) => {
  const s = v.cabezas || 1; if (s > 1) { for (let i = 0; i < s; i++) { x.save(); x.translate((i - (s - 1) / 2) * 236 / s, (i % 2 ? 10 : -4) + M.sin(e.t * 3 + i * 2) * 4); x.scale(1.24 / s, 1.24 / s); cabeza(x, { ...v, cabezas: 1, c: v.cs?.[i] || v.c }, { ...e, t: e.t + i * .7, o: e.turno === undefined || e.turno === i ? e.o : .15 }); x.restore(); } return; }
  const col = e.asco > 0 ? "#9db13a" : e.tinte || v.c, k = { c: col, o: oscuro(col), l: claro(col), tin: e.tinte, cue: e.tinte ? oscuro(col) : v.cue || "#ffe9b8", cueX: v.cueX, len: v.len, big: v.big }, F = contorno(v), de = n => k.cueX && n !== "toro" ? { ...k, cue: k.cueX, big: k.cueX } : k, sale = l => (l || []).forEach(n => detras[n]?.(x, v, de(n), e));
  sale(v.extra); x.fillStyle = k.o; x.fill(F); x.save(); x.clip(F); x.translate(0, -9); x.fillStyle = k.c; x.fill(F); x.translate(0, 9); if (v.panza && !e.tinte) disco(x, v.panza, 0, v.al * .42, v.an * .36, v.al * .42); x.restore();
  if (v.borde === "baba") for (const [a, b, l] of [[-.32, .34, 34], [-.08, .46, 22], [.2, .42, 44], [.4, .22, 20]]) { const g = l + M.sin(e.t * 2 + a * 9) * 7; x.fillStyle = k.o; x.beginPath(); x.roundRect(a * v.an - 12, b * v.al - 6, 24, g + 10, 12); x.fill(); }
  for (const n of v.extra || []) if (["pecas", "manchas", "rayas", "tornillos"].includes(n)) cara[n](x, v, k);
  // boca
  const o = lim(e.o, 0, 1), w = v.boca * (1 + o * .1), h = 12 + o * v.al * .44, y0 = v.al * .15 - o * 10, B = new Path2D(); B.moveTo(-w, y0); B.quadraticCurveTo(0, y0 - 12 * o + (e.triste ? -26 : 10) * (1 - o), w, y0); B.bezierCurveTo(w, y0 + h * 1.25, -w, y0 + h * 1.25, -w, y0);
  x.fillStyle = "#4a0f2a"; x.fill(B); x.save(); x.clip(B); if (o > .2) disco(x, "#e8486b", 0, y0 + h, w * .62, h * .36);
  const q = .35 + o * .65, D = v.dientes; if (D === "dos") for (const d of [-1, 1]) diente(x, d * 17, y0, 30, 34 * q); else if (D === "uno") diente(x, v.boca * .3, y0, 34, 38 * q); else if (D === "tres") [-1, 0, 1].forEach((d, i) => { if (i < (e.quedan ?? 3)) diente(x, d * 38, y0, 32, 34 * q); }); else if (D === "sierra") { x.fillStyle = "#fffdf2"; const n = 8, a = w * 2 / n; for (let i = 0; i < n; i++) { x.beginPath(); x.moveTo(-w + i * a, y0 - 8); x.lineTo(-w + (i + .5) * a, y0 + 26 * q); x.lineTo(-w + (i + 1) * a, y0 - 8); x.fill(); if (o > .3) { x.beginPath(); x.moveTo(-w + i * a, y0 + h); x.lineTo(-w + (i + .5) * a, y0 + h - 34 * q); x.lineTo(-w + (i + 1) * a, y0 + h); x.fill(); } } } else if (D === "abajo") for (const d of [-1, 1]) { x.fillStyle = "#fffdf2"; x.beginPath(); x.moveTo(d * w * .62, y0 + h); x.lineTo(d * w * .5, y0 + h * .2); x.lineTo(d * w * .3, y0 + h); x.fill(); } else if (D === "colmillos") for (const d of [-1, 1]) { x.fillStyle = "#fffdf2"; x.beginPath(); x.moveTo(d * w * .62, y0 - 8); x.lineTo(d * w * .46, y0 + 44 * q); x.lineTo(d * w * .3, y0 - 8); x.fill(); } else if (D === "parrilla") { x.fillStyle = "#fffdf2"; x.fillRect(-w, y0 - 6, w * 2, 22 * q + 6); x.fillStyle = "#4a0f2a"; for (let i = 1; i < 7; i++) x.fillRect(-w + i * w * 2 / 7 - 2, y0 - 8, 4, 40); }
  x.restore(); linea(x, k.o, 6, () => {}); x.stroke(B); if (v.labios && !e.tinte) { x.strokeStyle = v.labios; x.lineWidth = 11; x.stroke(B); }
  // ojos
  const J = (OJOS[v.ojos] || OJOS[2]).map(([a, b, r]) => ({ x: a * (v.sep || 1), y: b + (v.oy || 0), r: r * (v.oj || 1) })), m = e.mira || [0, 0];
  J.forEach((p, i) => { disco(x, k.o, p.x, p.y, p.r + 6); if (e.ko) { disco(x, "#fff", p.x, p.y, p.r); linea(x, TINTA, 7, () => { const r = p.r * .5; x.moveTo(p.x - r, p.y - r); x.lineTo(p.x + r, p.y + r); x.moveTo(p.x + r, p.y - r); x.lineTo(p.x - r, p.y + r); }); return; }
    if (v.mareo) { disco(x, "#fff", p.x, p.y, p.r); linea(x, TINTA, 5, () => { for (let a = 0; a < 11; a += .3) x.lineTo(p.x + M.cos(a + e.t * 6) * a * p.r * .078, p.y + M.sin(a + e.t * 6) * a * p.r * .078); }); return; }
    const pd = e.parp ? .94 : e.asco > 0 ? .45 : e.fijo ? 0 : v.parpado || 0; x.save(); x.beginPath(); x.arc(p.x, p.y, p.r, 0, TAU); x.clip(); x.fillStyle = e.fijo ? "#ffe9e2" : "#fff"; x.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); const pr = e.fijo ? p.r * .26 : p.r * (v.pup || .42) * (1 + (e.feliz || 0) * .3), a = p.x + m[0] * p.r * .5, b = p.y + m[1] * p.r * .5; disco(x, e.fijo ? "#d3202a" : v.iris || TINTA, a, b, pr); if (v.iris && !e.fijo) disco(x, TINTA, a, b, pr * .55); disco(x, "#fff", a - pr * .35, b - pr * .4, pr * .3); if (pd) { x.fillStyle = k.c; x.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2 * pd); x.fillStyle = k.o; x.fillRect(p.x - p.r, p.y - p.r + p.r * 2 * pd - 5, p.r * 2, 5); } x.restore(); if (v.pestanas) linea(x, TINTA, 5, () => { for (const g of [-.7, 0, .7]) { const z = -M.PI / 2 + g + (p.x < 0 ? -.3 : .3); x.moveTo(p.x + M.cos(z) * (p.r + 3), p.y + M.sin(z) * (p.r + 3)); x.lineTo(p.x + M.cos(z) * (p.r + 17), p.y + M.sin(z) * (p.r + 17)); } }); });
  if (v.cejas !== false && !e.ko) { const en = e.fijo ? .6 : e.asco > 0 ? -.5 : e.triste ? -.6 : e.enojo ?? v.enojo ?? .1; if (J.length === 1) linea(x, k.cejaC || TINTA, 11, () => { x.moveTo(-40, J[0].y - J[0].r - 13 - en * 8); x.quadraticCurveTo(0, J[0].y - J[0].r - 13 + en * 22, 40, J[0].y - J[0].r - 13 - en * 8); }); else for (const p of [J[0], J.at(-1)]) { const d = M.sign(p.x), Y = p.y - p.r - 13, l = p.r * .62; linea(x, TINTA, 9, () => { x.moveTo(p.x - d * l, Y + en * 20); x.lineTo(p.x + d * l, Y - en * 20); }); } }
  for (const n of v.extra || []) { if (cara[n] && !["pecas", "manchas", "rayas", "tornillos"].includes(n)) cara[n](x, v, de(n), J, y0); encima[n]?.(x, v, de(n), e); }
};
// Boca en coordenadas de la cabeza, para que la lengua salga de donde debe.
export const bocaDe = (v, turno = 0) => { const n = v.cabezas || 1; return n > 1 ? [(turno - (n - 1) / 2) * 236 / n, v.al * .3 * 1.24 / n] : [0, v.al * .3]; };
export { mezcla, oscuro, claro };
/** Una prenda sobre Tragón de cuerpo grande: (bx, top) es el centro de la coronilla. */
export const decora = (x, n, cue, bx, top, s, t, atras) => {
  const v = { an: 300, al: 230 }, k = { c: "#0b8f6a", o: "#077053", l: "#2bb58b", cue, big: cue }, f = (atras ? detras : encima)[n]; x.save();
  if (n === "bigote") { if (!atras) { x.translate(bx, top + 78 * s); x.scale(s, s); cara.bigote(x, v, k, null, 0); } } else if (n === "melena") { if (atras) { x.translate(bx, top + 130 * s); x.scale(s * 1.12, s * 1.12); detras.melena(x, v, k); } } else if (n === "aletas") { if (f) { x.translate(bx, top + 96 * s); x.scale(s * 1.16, s * 1.5); f(x, v, k); } } else if (f) { x.translate(bx, top + ({ rulos: 58, chongo: 62, gorro: 58, copete: 62, casco: 66, gorra: 56, bola: 92, mono: 64, gato: 104, audifonos: 104, diablo: 96, aletas: 110 }[n] || 88) * s); x.scale(s, s); f(x, v, k, { t }); }
  x.restore();
};
