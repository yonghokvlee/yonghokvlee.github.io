// Figuras de fieltro recortado: dos personas con articulaciones y las cosas de la casa. Todo se dibuja en el teléfono.
export const C = { grana: "#B4122F", vino: "#8E0D25", anil: "#17244F", noche: "#0F1836", crema: "#FBF3E4", maiz: "#EDB13C", piel: "#C98A5E", piel2: "#D79A6C", sombra: "#A86D45", pelo: "#2B1A1C", pelo2: "#3A2320", rosa: "#E8907C", cielo: "#A9C4D6", hoja: "#4F7A5B" };
const PI = Math.PI, lerp = (a, b, k) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : typeof a === "number" ? a + (b - a) * k : k < .5 ? a : b, suave = k => k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
export const valor = (pista, t) => { if (t <= pista[0][0]) return pista[0][1]; for (let i = 1; i < pista.length; i++) if (t <= pista[i][0]) { const [t0, a] = pista[i - 1], [t1, b] = pista[i]; if (a === null || b === null) return t < t1 ? a : b; return lerp(a, b, suave((t - t0) / (t1 - t0 || 1))); } return pista[pista.length - 1][1]; };
// Dos huesos: codo o rodilla a partir de hombro y mano.
const codo = (a, b, l1, l2, lado) => { let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || .01; const m = (l1 + l2) * .995; if (d > m) { b = [a[0] + dx / d * m, a[1] + dy / d * m]; dx = b[0] - a[0]; dy = b[1] - a[1]; d = m; } const q = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))), g = Math.atan2(dy, dx) + q * lado; return [[a[0] + Math.cos(g) * l1, a[1] + Math.sin(g) * l1], b]; };
export function pincel(g) {
  const linea = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(...pts[0]); if (pts.length === 3) { const [a, m, b] = pts, k = .35, p = [m[0] + (a[0] - m[0]) * k, m[1] + (a[1] - m[1]) * k], q = [m[0] + (b[0] - m[0]) * k, m[1] + (b[1] - m[1]) * k]; g.lineTo(...p); g.quadraticCurveTo(...m, ...q); g.lineTo(...b); } else pts.slice(1).forEach(p => g.lineTo(...p)); g.stroke(); };
  const forma = (f, col) => { g.fillStyle = col; g.beginPath(); f(g); g.closePath(); g.fill(); }, punt = (f, col, w = 1.3) => { g.save(); g.strokeStyle = col; g.lineWidth = w; g.setLineDash([4, 3.6]); g.lineCap = "butt"; g.beginPath(); f(g); g.stroke(); g.restore(); };
  const elipse = (x, y, a, b, r, col) => forma(q => q.ellipse(x, y, a, b, r, 0, 7), col), local = (x, y, r, s, f) => { g.save(); g.translate(x, y); g.rotate(r * PI / 180); g.scale(s, Math.abs(s)); f(); g.restore(); };
  return { g, linea, forma, punt, elipse, local };
}
let NINA = false;
export const esNina = v => { NINA = v; };
const TAM = { a: { s: 1, br: [35, 33], pi: [46, 44], w: 15, wp: 21, cab: 30, tor: 78, an: 27 }, n: { s: .7, br: [22, 21], pi: [27, 26], w: 12, wp: 16, cab: 27, tor: 47, an: 20 } };
// p: x,y = cadera; dir = hacia dónde mira; lean = inclinación; R/L = manos; FR/FL = pies
export function persona(P, k, p) {
  const { g, linea, forma, punt, elipse, local } = P, T = TAM[k], d = p.dir ?? 1, r = (p.lean || 0) * PI / 180, up = [Math.sin(r) * d, -Math.cos(r)], cue = [p.x + up[0] * T.tor, p.y + up[1] * T.tor], hom = [p.x + up[0] * T.tor * .86, p.y + up[1] * T.tor * .86], piel = k === "a" ? C.piel : C.piel2, ropa = p.ropa || (k === "a" ? C.anil : C.maiz), pant = p.pant || (k === "a" ? C.crema : C.anil), manga = p.manga || ropa;
  // Dedos: un número son dedos levantados para contar; "anda", dos dedos que caminan; "abre", la palma abierta.
  const mano = (b, ang, w, col, ded) => {
    elipse(b[0], b[1], w * .56, w * .52, 0, col); const dedo = (a, l, gr = .27) => linea([[b[0] + Math.cos(a) * w * .25, b[1] + Math.sin(a) * w * .25], [b[0] + Math.cos(a) * w * l, b[1] + Math.sin(a) * w * l]], w * gr, col);
    if (typeof ded === "number") { for (let i = 0; i < Math.floor(ded); i++) dedo(-PI / 2 + (i - (Math.floor(ded) - 1) / 2) * .42, 1.25); }
    else if (ded === "anda") { const q = Math.sin(b[0] * .75) * .38; dedo(PI / 2 - .15 * d + q, 1.15); dedo(PI / 2 - .15 * d - q, 1.15); }
    else if (ded === "abre") for (let i = -2; i < 2; i++) dedo(ang + i * .36 + .18, 1.1); else dedo(ang - 1.1 * d, .66, .32);
  };
  const brazo = (m, atras) => { const h = [hom[0] + (atras ? 5 : -3) * d, hom[1] + 5], [c, b] = codo(h, m, ...T.br, (p.codo ?? 1) * d); linea([h, c, b], T.w, atras ? som(manga) : manga); const u = Math.hypot(b[0] - c[0], b[1] - c[1]) || 1, q = [b[0] - (b[0] - c[0]) / u * T.br[1] * .42, b[1] - (b[1] - c[1]) / u * T.br[1] * .42]; linea([q, b], T.w * .74, atras ? C.sombra : piel); mano(b, Math.atan2(b[1] - c[1], b[0] - c[0]), T.w, atras ? C.sombra : piel, atras ? p.dL : p.dR); return b; };
  const pierna = (f, atras) => { const h = [p.x + (atras ? 3 : -3) * d, p.y - 3], [c, b] = codo(h, f, ...T.pi, -(p.rod ?? 1) * d); linea([h, c, b], T.wp, atras ? som(pant) : pant); const pie = p.pieDir ?? d; local(b[0], b[1], p.pieRot || 0, 1, () => forma(q => { q.moveTo(-T.wp * .56 * pie, -T.wp * .3); q.lineTo(T.wp * .45 * pie, -T.wp * .35); q.quadraticCurveTo(T.wp * 1.25 * pie, -T.wp * .05, T.wp * 1.15 * pie, T.wp * .54); q.lineTo(-T.wp * .56 * pie, T.wp * .54); }, p.calcetin === false ? piel : k === "a" ? C.vino === p.pant ? C.crema : C.pelo : C.crema)); if (!atras && p.med != null) media(b, pie, p.med); };
  // El calcetín puesto en el pie: 1 entero, 0 casi afuera; lo que sale cuelga de la punta.
  const media = (b, s, m) => { const y = b[1], ta = b[0] - T.wp * .6 * s, pu = b[0] + T.wp * 1.2 * s, x0 = pu + (ta - pu) * m, x1 = pu + (1 - m) * 24 * s; if (m > .9) linea([[b[0], y - 14], [b[0], y]], T.wp * 1.12, C.cielo); forma(q => { q.moveTo(x0, y - T.wp * .42); q.quadraticCurveTo(x1, y - T.wp * .5, x1 + 3 * s, y + T.wp * .1); q.quadraticCurveTo(x1, y + T.wp * .66, x0, y + T.wp * .62); }, C.cielo); linea([[m > .9 ? b[0] - 8 : x0, m > .9 ? y - 20 : y - T.wp * .42], [m > .9 ? b[0] + 8 : x0, m > .9 ? y - 20 : y + T.wp * .6]], 4, C.crema); };
  const manos = {}; if (p.FL) pierna(p.FL, 1); if (p.L) manos.L = brazo(p.L, 1); if (p.FR) pierna(p.FR, 0);
  const cab = [cue[0] + up[0] * T.cab * .92 + (p.cx || 0), cue[1] + up[1] * T.cab * .92 + (p.cy || 0)], hr = (p.head || 0) * d;
  linea([hom, [cab[0], cab[1] + 6]], T.cab * .5, C.sombra);
  // cuerpo
  const n = [-up[1], up[0]], a = T.an, cuerpo = q => { const pt = (u, v) => [p.x + up[0] * T.tor * u + n[0] * a * v, p.y + up[1] * T.tor * u + n[1] * a * v]; q.moveTo(...pt(-.12, -.98)); q.bezierCurveTo(...pt(.35, -1.05), ...pt(.8, -.9), ...pt(.98, -.42)); q.quadraticCurveTo(...pt(1.05, 0), ...pt(.98, .42)); q.bezierCurveTo(...pt(.8, .9), ...pt(.35, 1.05), ...pt(-.12, .98)); q.quadraticCurveTo(...pt(-.26, 0), ...pt(-.12, -.98)); };
  forma(cuerpo, ropa); g.save(); g.beginPath(); cuerpo(g); g.clip(); const pt = (u, v) => [p.x + up[0] * T.tor * u + n[0] * a * v, p.y + up[1] * T.tor * u + n[1] * a * v]; if (k === "n") for (const u of [.18, .42, .66]) linea([pt(u, -1.2), pt(u, 1.2)], 5, C.crema); g.restore(); if (k === "a") punt(q => { q.moveTo(...pt(.06, -.86)); q.quadraticCurveTo(...pt(-.08, 0), ...pt(.06, .86)); }, C.crema);
  const bj = p.baja; if (bj > 1) { const y0 = hom[1] - 10, y1 = y0 + (bj - 1) * 60; g.save(); g.beginPath(); cuerpo(g); g.clip(); g.fillStyle = C.cielo; g.fillRect(p.x - 60, y0 - 20, 120, y1 - y0 + 20); for (const y of [16, 30, 44]) if (y0 + y < y1) linea([[p.x - 40, y0 + y], [p.x + 40, y0 + y]], 4, C.crema); g.restore(); }
  const alza = p.R && p.R[1] < hom[1] - 14; if (alza) manos.R = brazo(p.R, 0); // la mano levantada pasa por detrás de la cara
  // cabeza
  local(cab[0], cab[1], hr, 1, () => { const R = T.cab, pelo = k === "a" ? C.pelo : C.pelo2; g.scale(d, 1);
    if (k === "a") { elipse(-R * .72, -R * .72, R * .46, R * .44, 0, pelo); elipse(-R * .12, -R * .1, R * 1.08, R * 1.06, 0, pelo); }
    else { if (NINA) { elipse(-R * 1.02, R * .42, R * .3, R * .52, .35, pelo); elipse(-R * .96, -R * .06, R * .17, R * .17, 0, C.grana); } elipse(-R * .1, -R * .14, R * 1.06, R * 1.0, 0, pelo); }
    elipse(R * .13, R * .1, R * .86, R * .88, 0, piel); elipse(-R * .62, R * .22, R * .2, R * .25, 0, C.sombra); // oreja
    forma(q => { if (k === "a") { q.moveTo(-R * .72, R * .12); q.quadraticCurveTo(-R * .5, -R * .5, R * .1, -R * .56); q.quadraticCurveTo(R * .62, -R * .52, R * .96, -R * .2); q.quadraticCurveTo(R * .8, -R * 1.12, -R * .1, -R * 1.12); q.quadraticCurveTo(-R * 1.05, -R * .9, -R * .72, R * .12); } else { q.moveTo(-R * .74, R * .05); q.quadraticCurveTo(-R * .4, -R * .32, -R * .12, -R * .42); q.lineTo(R * .12, -R * .3); q.lineTo(R * .3, -R * .5); q.lineTo(R * .56, -R * .3); q.lineTo(R * .92, -R * .36); q.quadraticCurveTo(R * .6, -R * 1.14, -R * .1, -R * 1.14); q.quadraticCurveTo(-R * 1.1, -R * .95, -R * .74, R * .05); } }, pelo);
    elipse(R * .0, R * .42, R * .17, R * .12, 0, "rgba(180,18,47,.28)"); elipse(R * .78, R * .4, R * .12, R * .11, 0, "rgba(180,18,47,.28)");
    const oj = p.ojos || "ve", my = p.mira || 0; for (const x of [.2, .68]) { if (oj === "cierra") { g.strokeStyle = C.noche; g.lineWidth = R * .085; g.beginPath(); g.arc(R * x, R * .06, R * .1, .15 * PI, .85 * PI); g.stroke(); } else elipse(R * (x + .02), R * (.08 + my * .05), R * .078, R * (oj === "abre" ? .15 : .115), 0, C.noche); }
    g.strokeStyle = C.sombra; g.lineWidth = R * .08; g.beginPath(); g.moveTo(R * .5, R * .18); g.quadraticCurveTo(R * .62, R * .3, R * .46, R * .33); g.stroke();
    const b = p.boca || "ríe"; if (b === "ríe") { g.strokeStyle = C.vino; g.lineWidth = R * .09; g.beginPath(); g.arc(R * .42, R * .38, R * .24, .16 * PI, .84 * PI); g.stroke(); } else if (b === "ja") forma(q => { q.moveTo(R * .16, R * .48); q.quadraticCurveTo(R * .42, R * .56, R * .7, R * .46); q.quadraticCurveTo(R * .62, R * .9, R * .4, R * .88); q.quadraticCurveTo(R * .2, R * .84, R * .16, R * .48); }, C.vino); else if (b === "o") elipse(R * .44, R * .6, R * .1, R * .13, 0, C.vino); else { g.strokeStyle = C.vino; g.lineWidth = R * .08; g.beginPath(); g.moveTo(R * .3, R * .58); g.lineTo(R * .56, R * .57); g.stroke(); }
  });
  // Camisa que baja: tapa la cara hasta que la cabeza asoma por el cuello; luego se acomoda en los hombros.
  if (bj != null && bj < 1.9) { const q = Math.min(1, bj), y = lerp(cab[1] - T.cab * 1.5, hom[1] - 9, q), al = lerp(58, 30, q) * (bj > 1 ? 1 - (bj - 1) * .5 : 1), an = lerp(24, 23, q), x = cab[0]; for (const i of [-1, 1]) linea([[x + i * (an - 3), y + 9], [x + i * (an + 13), y + al * .62]], 13, "#8FB3C8"); forma(z => { z.moveTo(x - 10, y); z.quadraticCurveTo(x, y + 7, x + 10, y); z.quadraticCurveTo(x + an, y, x + an + 2, y + 10); z.lineTo(x + an + 5, y + al); z.quadraticCurveTo(x, y + al + 6, x - an - 5, y + al); z.lineTo(x - an - 2, y + 10); z.quadraticCurveTo(x - an, y, x - 10, y); }, C.cielo); for (const u of [.4, .66, .9]) linea([[x - an - 2, y + al * u + 2], [x + an + 2, y + al * u + 2]], 4, C.crema); }
  p._cab = cab; p._pec = pt(.45, .3); if (p.antes) p.antes(manos); if (p.R && !alza) manos.R = brazo(p.R, 0); return { ...manos, cab, hom };
}
const som = c => ({ [C.anil]: C.noche, [C.maiz]: "#CC9229", [C.crema]: "#E3D6BE", [C.grana]: C.vino, [C.vino]: "#6E0A1C" })[c] || c;
// Cosas de la casa
export const COSA = {
  cuchara(P) { P.linea([[0, 0], [0, -26]], 4.4, "#D9DDE4"); P.elipse(0, -35, 8, 11, 0, "#EEF1F5"); P.elipse(1, -34, 5, 7.5, 0, "#C3C9D3"); },
  mesa(P, o) { const w = o.w || 120; for (const s of [-1, 1]) P.linea([[s * (w / 2 - 16), 8], [s * (w / 2 - 11), o.h || 78]], 8, "#E3D6BE"); P.forma(q => q.roundRect(-w / 2, 0, w, 11, 5), C.crema); P.punt(q => { q.moveTo(-w / 2 + 8, 5.5); q.lineTo(w / 2 - 8, 5.5); }, C.grana); },
  silla(P, o) { const h = o.h || 50, s = o.dir || 1, c = o.col || "rgba(15,24,54,.55)"; P.linea([[-17 * s, -52], [-15 * s, 0], [20 * s, 0]], 8, c); P.linea([[-15 * s, 0], [-19 * s, h]], 7, c); P.linea([[17 * s, 0], [21 * s, h]], 7, c); },
  vaso(P, o) { P.forma(q => { q.moveTo(-12, -28); q.lineTo(12, -28); q.lineTo(9, 0); q.lineTo(-9, 0); }, o.col || C.cielo); P.linea([[-12, -27], [12, -27]], 3.4, C.crema); P.punt(q => { q.moveTo(-9, -10); q.lineTo(9, -10); }, C.crema); },
  caja(P, o) { if (o.parte !== "f") { P.forma(q => q.rect(-30, -36, 60, 14), "#8A5A35"); } if (o.parte !== "a") { P.forma(q => q.roundRect(-32, -30, 64, 30, 2), "#C99257"); P.forma(q => q.rect(-6, -30, 12, 30), "#B57F46"); } },
  carro(P) { P.forma(q => { q.moveTo(-15, -5); q.quadraticCurveTo(-15, -11, -8, -11); q.lineTo(-5, -18); q.lineTo(6, -18); q.lineTo(9, -11); q.quadraticCurveTo(15, -11, 15, -5); }, C.maiz); P.forma(q => q.roundRect(-3, -16, 7, 5, 1), C.crema); for (const x of [-8, 8]) { P.elipse(x, -4, 4.4, 4.4, 0, C.noche); P.elipse(x, -4, 1.6, 1.6, 0, C.crema); } },
  manga(P, o) { const l = o.l || 34; P.linea([[0, 0], [-l, 3]], 15, C.cielo); P.linea([[-l + 4, -5], [-l + 4, 11]], 4, C.crema); P.elipse(-l - 3, 3, 3.4, 7.6, 0, "#7F9DB2"); }, nada() {},
  bola(P, o) { P.elipse(0, 0, 11, 10.5, 0, o.col || C.crema); P.g.save(); P.g.strokeStyle = C.grana; P.g.lineWidth = 2; P.g.beginPath(); P.g.arc(-4, 0, 7, -1, 1); P.g.moveTo(8, -5); P.g.arc(12, 1, 8, 3.8, 2.4, true); P.g.stroke(); P.g.restore(); },
  calcetin(P, o) { P.linea([[0, 0], [0, 26], [17, 32]], 15, o.col || C.crema); P.linea([[-7, 3], [7, 3]], 5, C.grana); P.linea([[-7, 11], [7, 11]], 3, C.maiz); },
  camisa(P, o) { const c = o.col || C.cielo; P.linea([[-13, 6], [-25, 20]], 11, c); P.linea([[13, 6], [25, 20]], 11, c); P.forma(q => q.roundRect(-16, 0, 32, 42, 4), c); P.forma(q => { q.moveTo(-7, 0); q.quadraticCurveTo(0, 9, 7, 0); }, C.vino); for (const y of o.rayas ? [11, 22, 33] : []) P.linea([[-14, y], [14, y]], 4, C.crema); P.punt(q => { q.moveTo(-13, 38); q.lineTo(13, 38); }, C.crema); },
  tela(P, o) { P.forma(q => { q.moveTo(-14, -6); q.quadraticCurveTo(0, -14, 15, -5); q.quadraticCurveTo(19, 14, 13, 30); q.quadraticCurveTo(0, 23, -12, 31); q.quadraticCurveTo(-19, 12, -14, -6); }, o.col || C.cielo); P.punt(q => { q.moveTo(-10, 23); q.quadraticCurveTo(0, 17, 11, 22); }, C.crema); },
  cobija(P, o) { const w = o.w || 54, h = o.h || 58; P.forma(q => { q.moveTo(-w / 2, -h / 2); q.quadraticCurveTo(0, -h / 2 - 7, w / 2, -h / 2); q.lineTo(w / 2 + 3, h / 2); q.quadraticCurveTo(0, h / 2 - 7, -w / 2 - 3, h / 2); }, o.col || C.cielo); for (const u of [.2, .32, .74]) P.linea([[-w / 2, -h / 2 + h * u], [w / 2, -h / 2 + h * u]], u === .32 ? 2.5 : 5, C.crema); },
  tapete(P, o) { P.forma(q => q.ellipse(0, 0, o.w || 140, 9, 0, 0, 7), o.col || C.cielo); P.punt(q => q.ellipse(0, 0, (o.w || 140) - 9, 5, 0, 0, 7), C.crema); },
  almohada(P, o) { P.forma(q => { q.moveTo(-32, 0); q.quadraticCurveTo(-37, -20, -26, -17); q.quadraticCurveTo(0, -24, 26, -17); q.quadraticCurveTo(37, -20, 32, 0); q.quadraticCurveTo(0, 3, -32, 0); }, o.col || C.crema); P.punt(q => { q.moveTo(-26, -4); q.quadraticCurveTo(0, -1, 26, -4); }, C.grana); },
  banano(P) { P.g.save(); P.g.lineCap = "round"; P.g.strokeStyle = C.maiz; P.g.lineWidth = 11; P.g.beginPath(); P.g.arc(0, -22, 19, .25, 1.9); P.g.stroke(); P.g.strokeStyle = "#8A5A35"; P.g.lineWidth = 5; P.g.beginPath(); P.g.arc(0, -22, 19, .06, .2); P.g.stroke(); P.g.restore(); },
  manzana(P) { P.elipse(-5, -10, 9, 10, 0, "#FF6B57"); P.elipse(5, -10, 9, 10, 0, "#FF6B57"); P.linea([[0, -18], [2, -25]], 3, "#8A5A35"); P.elipse(7, -23, 5, 2.6, -.5, C.hoja); },
  flecha(P) { P.linea([[-26, 0], [22, 0]], 5, C.maiz); P.linea([[12, -9], [23, 0], [12, 9]], 5, C.maiz); },
  trozo(P) { P.elipse(0, 0, 8, 7, 0, C.maiz); P.elipse(0, 0, 6, 5, 0, C.crema); },
  pila(P) { P.forma(q => q.rect(-22, -84, 44, 84), "#E3D6BE"); P.forma(q => q.roundRect(-44, -104, 88, 24, 6), C.crema); P.punt(q => { q.moveTo(-38, -90); q.lineTo(38, -90); }, C.grana); P.linea([[-30, -104], [-30, -138], [0, -138], [0, -132]], 6, "#C3C9D3"); },
  chorro(P, o) { if (o.v === 0) return; P.linea([[0, 0], [0, 26]], 3.2, "#E4F0F6"); },
  espuma(P) { for (const [x, y, r] of [[-20, 0, 7], [-12, -7, 6], [-6, 1, 8], [8, -2, 7], [14, 4, 6], [2, -9, 5]]) P.elipse(x, y, r, r, 0, C.crema); },
  banco(P) { P.forma(q => q.roundRect(-22, -14, 44, 7, 2), "#C99257"); for (const x of [-16, 16]) P.linea([[x, -8], [x, 0]], 6, "#B57F46"); },
  olla(P, o) { if (o.parte === "a") { P.linea([[-34, -16], [34, -16]], 6, C.noche); P.elipse(0, -26, 27, 7, 0, "#6B768C"); return; } if (!o.parte) P.linea([[-34, -16], [34, -16]], 6, C.noche); P.forma(q => q.roundRect(-27, -26, 54, 27, 8), "#8E9AAF"); P.linea([[-28, -25], [28, -25]], 5, "#C3C9D3"); },
  bulto(P) { P.elipse(0, 0, 21, 18, 0, C.cielo); P.linea([[-6, -17], [-13, -27]], 6, C.cielo); P.linea([[5, -17], [13, -26]], 6, C.cielo); P.punt(q => q.arc(0, 0, 12, 2.6, 5.4), C.crema); },
  pared(P) { P.forma(q => q.rect(0, -420, 90, 422), "#174B53"); P.forma(q => q.rect(0, -420, 6, 422), "#286B75"); P.forma(q => q.rect(0, -12, 90, 14), "#286B75"); },
  luz(P, o) { P.elipse(0, 0, 24, 24, 0, C.noche); P.elipse(0, 0, 18, 18, 0, o.va > .5 ? "#6FBF73" : "#FF6B57"); if (o.va > .5) { P.linea([[-9, 0], [8, 0]], 4, C.crema); P.linea([[1, -8], [9, 0], [1, 8]], 4, C.crema); } else P.forma(q => q.rect(-7, -7, 14, 14), C.crema); },
  num(P, o) { const n = Math.floor(o.n); if (n < 1) return; P.elipse(0, 0, 21, 21, 0, C.crema); P.g.fillStyle = C.grana; P.g.font = "700 26px Atkinson,'Atkinson Hyperlegible',sans-serif"; P.g.textAlign = "center"; P.g.textBaseline = "middle"; P.g.fillText(n, 0, 1.5); },
  ondas(P, o) { if (!o.v) return; P.g.save(); P.g.strokeStyle = o.col || C.maiz; P.g.lineWidth = 3.4; P.g.lineCap = "round"; for (const i of [0, 1, 2]) { P.g.globalAlpha = Math.max(0, Math.min(1, o.v * 3 - i)) * Math.min(1, (1 - o.v) * 6); P.g.beginPath(); P.g.arc(0, 0, 11 + i * 9, -.75, .75); P.g.stroke(); } P.g.restore(); },
  nota(P, o) { P.g.globalAlpha = o.v ?? 1; P.elipse(-4, 0, 6, 4.6, -.3, C.maiz); P.linea([[1.4, -1], [1.4, -22], [10, -17]], 2.8, C.maiz); P.g.globalAlpha = 1; },
  chispa(P, o) { if (!o.v) return; for (let i = 0; i < 8; i++) { const a = i * PI / 4, r = 10 + o.v * 20; P.g.globalAlpha = Math.min(1, (1 - o.v) * 3); P.linea([[Math.cos(a) * r, Math.sin(a) * r], [Math.cos(a) * (r + 8), Math.sin(a) * (r + 8)]], 3.6, o.col || C.maiz); } P.g.globalAlpha = 1; },
  aire(P, o) { P.g.globalAlpha = o.v; for (const y of [-7, 0, 7]) P.linea([[0, y], [16, y * 1.25 - 2], [30, y * 1.5]], 2.6, C.crema); P.g.globalAlpha = 1; },
  flor(P) { for (let i = 0; i < 5; i++) { const a = i * 1.257; P.elipse(Math.cos(a) * 8, Math.sin(a) * 8 - 6, 6, 6, 0, C.maiz); } P.elipse(0, -6, 5, 5, 0, C.vino); },
};
export function dibuja(P, S, t) { const { g } = P, A = { props: {}, ...S }, v = {}; for (const w of ["a", "n"]) if (S[w]) v[w] = { ...S[w] }; const cs = Object.fromEntries(Object.entries(S.cosas || {}).map(([k, o]) => [k, { ...o }])); const T = t % S.d; for (const [ruta, p] of Object.entries(S.k || {})) { const [o, c] = ruta.split("."); (v[o] || cs[o])[c] = valor(p, T); }
  const resp = Math.sin(t * 1.9) * .6; for (const w in v) { v[w].cy = (v[w].cy || 0) + resp * .8; v[w].lean = (v[w].lean || 0) + resp * .4; }
  const pon = (o, m) => { let x = o.x, y = o.y; if (o.en) { const [w, h] = o.en.split("."); const q = m[w]?.[h]; if (!q) return; [x, y] = q; x += o.dx || 0; y += o.dy || 0; } if (o.ve === 0) return; P.local(x, y, o.rot || 0, o.s || 1, () => COSA[o.t](P, o)); if (o.en && o.puno !== 0) { const w = o.en[0]; P.elipse(x - (o.dx || 0), y - (o.dy || 0) + 1, w === "a" ? 7.4 : 6, w === "a" ? 6.4 : 5.2, 0, o.en[2] === "L" ? C.sombra : w === "a" ? C.piel : C.piel2); } }, M = {}; const z = n => Object.values(cs).filter(o => (o.z || 0) === n).forEach(o => pon(o, M));
  z(-2); for (const w of S.orden || ["a", "n"]) if (v[w]) { v[w].antes = mm => { M[w] = { ...mm }; Object.values(cs).filter(o => o.en === w + ".L").forEach(o => pon(o, M)); }; const r = persona(P, w, v[w]); M[w] = r; } z(-1); z(0); z(1); }

/* ---------- el cuarto: siluetas del mismo tono del fondo, para que no parezca un vacío ---------- */
export const FONDO = { mesa: "#B4122F", cuarto: "#1D5A63", sala: "#A8442A" };
const TONO = { mesa: "#9E0F29", cuarto: "#174B53", sala: "#933A23" }, TONO2 = { mesa: "#C42A44", cuarto: "#286B75", sala: "#BB5639" };
export function sala(P, k, x0, x1, y0) {
  const { forma, linea, elipse } = P, a = TONO[k], b = TONO2[k], sube = Math.min(0, y0 + 130);
  forma(q => q.rect(x0, 262, x1 - x0, 60), a);
  if (k === "mesa") { // repisa con trastos y sartenes colgados
    const y = 52 + sube * .85; forma(q => q.rect(196, y, 136, 7), a); for (const [x, w, h] of [[212, 24, 22], [246, 18, 30], [274, 30, 16], [310, 16, 26]]) forma(q => q.roundRect(x, y - h, w, h, 3), a);
    linea([[20, y - 22], [130, y - 22]], 4, a); for (const [x, r] of [[40, 13], [76, 17], [112, 11]]) { linea([[x, y - 22], [x, y + 8]], 4, a); elipse(x, y + 8 + r, r, r, 0, a); }
  } else if (k === "cuarto") { // ventana con luna y cortina
    const y = -16 + sube * .5; forma(q => q.roundRect(196, y, 112, 104, 4), a); elipse(262, y + 40, 20, 20, 0, b); elipse(271, y + 34, 17, 17, 0, a); linea([[252, y], [252, y + 104]], 4, b); linea([[196, y + 66], [308, y + 66]], 4, b); linea([[180, y - 8], [324, y - 8]], 5, b);
    forma(q => { q.moveTo(184, y - 6); q.lineTo(214, y - 6); q.quadraticCurveTo(210, y + 70, 190, y + 116); q.lineTo(180, y + 116); }, b); forma(q => { q.moveTo(320, y - 6); q.lineTo(292, y - 6); q.quadraticCurveTo(296, y + 70, 314, y + 116); q.lineTo(324, y + 116); }, b);
  } else { // cuadros y una planta
    const y = 30 + sube * .5; for (const [x, dy, w, h] of [[196, 0, 46, 58], [254, 16, 58, 42]]) { forma(q => q.rect(x, y + dy, w, h), a); forma(q => q.rect(x + 6, y + dy + 6, w - 12, h - 12), b); } elipse(219, y + 32, 9, 9, 0, a); forma(q => { q.moveTo(260, y + 52); q.lineTo(276, y + 32); q.lineTo(288, y + 44); q.lineTo(296, y + 36); q.lineTo(306, y + 52); }, a);
    forma(q => { q.moveTo(8, 262); q.lineTo(3, 226); q.lineTo(39, 226); q.lineTo(34, 262); }, a); for (const [dx, dy, r] of [[-20, -52, -.5], [2, -70, 0], [22, -50, .5], [-8, -38, -.9], [14, -34, .9]]) { linea([[21, 228], [21 + dx * .8, 228 + dy * .8]], 4, a); elipse(21 + dx, 228 + dy, 8, 17, r, a); }
  }
}
