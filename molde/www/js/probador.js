// Probador 3D: un busto de costura con las medidas de la persona y la prenda hecha con las piezas del molde.
// Cada punto de la tela guarda su lugar en la pieza plana; por eso la prenda puede abrirse y volverse molde.
import * as T from './lib/three.js';
import { vestida, cuerpo, TORSO } from './moldes.js';
import { muestraTela } from './telas.js';

const PI = Math.PI, mez = (a, b, k) => a + (b - a) * k, lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const suave = (x, a = 0, b = 1) => { const k = lim((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const tabla = (P, y) => { if (y <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (y <= P[i][0]) return mez(P[i - 1][1], P[i][1], suave(y, P[i - 1][0], P[i][0])); return P[P.length - 1][1]; };

// ---- anillos: medio contorno de adelante (0) a atrás (π) ----
const N = 40;
function anillo(a, b) {
  const s = [0]; let x = 0, z = b;
  for (let i = 1; i <= N; i++) { const g = i * PI / N, X = a * Math.sin(g), Z = b * Math.cos(g); s.push(s[i - 1] + Math.hypot(X - x, Z - z)); x = X; z = Z; }
  return { a, b, s, H: s[N] };
}
const angulo = (r, d) => { d = lim(d, 0, r.H); let i = 1; while (i < N && r.s[i] < d) i++; return (i - 1 + (d - r.s[i - 1]) / (r.s[i] - r.s[i - 1] || 1)) * PI / N; };
const porMedio = (H, k) => { const a = H / anillo(1, k).H; return anillo(a, a * k); };
const porFondoB = (H, a) => porFondo(H, a).a;
const porFondo = (H, b) => { let i = 1, f = H; for (let n = 0; n < 22; n++) { const m = (i + f) / 2; if (anillo(m, b).H < H) i = m; else f = m; } return anillo(i, b); };

// ---- lectura de las piezas ----
const lado = (p, n) => p.lados.find(l => l.n === n)?.p;
function fila(pol, y) { // de dónde a dónde llega la pieza a esa altura
  let a = 1e9, b = -1e9;
  for (let i = 0; i < pol.length; i++) { const p = pol[i], q = pol[(i + 1) % pol.length]; if ((p[1] - y) * (q[1] - y) > 0) continue; const x = p[1] === q[1] ? [p[0], q[0]] : [p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1])]; for (const v of x) { a = Math.min(a, v); b = Math.max(b, v); } }
  return a > b ? null : [a, b];
}
const altos = p => p.reduce((r, q) => [Math.min(r[0], q[1]), Math.max(r[1], q[1])], [1e9, -1e9]);
const enX = (p, x) => { const q = p[0][0] < p[p.length - 1][0] ? p : [...p].reverse(); for (let i = 1; i < q.length; i++) if (x <= q[i][0]) return mez(q[i - 1][1], q[i][1], lim((x - q[i - 1][0]) / (q[i][0] - q[i - 1][0] || 1))); return q[q.length - 1][1]; };
const enLargo = (p, k) => { const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const d = k * L[L.length - 1]; let i = 1; while (i < p.length - 1 && L[i] < d) i++; const f = (d - L[i - 1]) / (L[i] - L[i - 1] || 1); return [mez(p[i - 1][0], p[i][0], f), mez(p[i - 1][1], p[i][1], f)]; };

// ---- el cuerpo ----
function medir(tipo, v, m) {
  const b0 = cuerpo(tipo, v), da = ['pecho', 'cintura', 'cadera'].filter(k => m[k]), ra = da.reduce((s, k) => s + m[k] / b0[k], 0) / (da.length || 1) || 1, c = { ...b0, ...m };
  // lo que la prenda no pide se supone parecido a lo que sí pide: un pecho grande no va sobre una cintura chica
  for (const k of ['pecho', 'cintura', 'cadera']) if (!m[k]) c[k] = b0[k] * mez(1, ra, k === 'pecho' ? 0.85 : 0.95); for (const k of ['espalda', 'cuello']) if (!m[k]) c[k] = b0[k] * mez(1, ra, 0.35); c.cadera = Math.max(c.cadera, m.panza || 0); const M = Object.fromEntries(Object.entries(c).map(([k, x]) => [k, x * 10])), nino = tipo === 'nino';
  const base = cuerpo(tipo, v);
  const yw = nino ? base.talle * 10 + 15 : base.torso * (tipo === 'hombre' ? 6.3 : 6.7), yU = M.pecho / 5 + 34, yp = Math.min(yU + 8, yw * 0.72), yh = yw + M.tiro * 0.74, yc = yw + M.tiro + 12, yt = yw + base.pierna * 10;
  const nw = M.cuello / 6 + 8, hx = M.espalda / 2, drop = (hx - nw) * 0.34, k = nino ? 0.8 : 0.72;
  const H = [[yp, M.pecho / 2], [yw, M.cintura / 2], [yh, M.cadera / 2], [yh + 400, M.cadera / 2 * 0.98]], K = [[yp, k], [yw, k + 0.02], [yh, k - 0.01]];
  const zc = y => tabla([[0, -14], [yp, 0], [yw, 2], [yh, -8]], y);
  const busto = tipo === 'mujer' ? { y: (M.altoBusto || yp), x: M.pecho * 0.095, h: 15 + (M.pecho - 800) * 0.03 } : null;
  return { M, tipo, nino, yw, yU, yp, yh, yc, yt, nw, hx, drop, H: y => tabla(H, y), K: y => tabla(K, y), zc, busto, base };
}
const fondoAlto = (y, yU, drop) => tabla([[-20, 0.3], [0, 0.4], [drop, 0.66], [yU * 0.78, 1]], y);
// superficie del torso; sirve para el busto y para la tela que lo cubre
function torso(C, t) {
  const guarda = new Map();
  const an = y => {
    const c = Math.round(y * 2); let r = guarda.get(c); if (r) return r; y = c / 2;
    if (y < t.yU) { const ab = suave(y, t.drop, t.yU) ** (t.metido || 1.3), Q = q => y <= t.drop ? mez(t.nw, t.hx, lim(y / t.drop)) : mez(t.hx, q, ab); r = porFondo(2 * Q(t.anillo ?? t.q) * mez(1.07, 1, suave(y, t.drop, t.yU)), t.b * fondoAlto(y, t.yU, t.drop)); r.Q = Q(t.q); r.Qb = Q(t.qb ?? t.q); r.parte = mez(0.5, t.parte ?? 0.5, ab); }
    else r = t.bajo(y);
    guarda.set(c, r); return r;
  };
  // sobre el hombro la tela se cierra: adelante y atrás se juntan en la costura
  const canto = C.nino ? 46 : 66, cierra = (x, y) => { const d = x > t.nw ? y - t.drop * (x - t.nw) / (t.hx - t.nw) : Math.hypot(x - t.nw, y), k = 1 - lim(d / canto); return Math.sqrt(1 - k * k); };
  const punto = (x, y, atras, fuera = 0) => { // x: distancia sobre la pieza desde el centro
    if (t.nivel) y = t.nivel(x, y, atras);
    const r = an(y), Qx = atras ? r.Qb : r.Q; let g;
    if (y < t.yU && r.Q) { const f = lim(x / Qx) * (atras ? 1 - r.parte : r.parte); g = angulo(r, (atras ? 1 - f : f) * r.H); }
    else { const F = t.wf(y), A = t.wb(y); g = angulo(r, (atras ? F + A - x : x) / (F + A) * r.H); }
    const rec = y < t.yU ? 1 - suave(y, t.drop, t.drop + (t.yU - t.drop) * 0.6) : 0; let e = 1 + (r.e ? r.e * (Math.cos(r.n * g) + 0.3 * Math.cos(r.n * 0.62 * g + 1)) : 0);
    let X = r.a * Math.sin(g) * e, Z = r.b * Math.cos(g) * e;
    if (rec) { X = mez(X, x * 0.95, rec); Z = mez(Z, (atras ? -1 : 1) * r.b * Math.sqrt(Math.max(0, 1 - lim(x / Qx) ** 2)) * cierra(x, y), rec); } // cerca del hombro la tela va recta, no se cierra hacia el cuello
    if (C.busto && g < PI / 2) { const B = C.busto, d = y > B.y ? t.cae : 78; Z += B.h * Math.exp(-(((Math.abs(X) - B.x) / 62) ** 2) - (((y - B.y) / d) ** 2)); }
    const l = Math.hypot(X / r.a, Z / r.b) || 1, nx = X / r.a / l, nz = Z / r.b / l; X += nx * fuera; Z += nz * fuera;
    return [X, y, Z + C.zc(y)];
  };
  return { punto, an, ...t };
}

// ---- mallas ----
class Bulto {
  constructor(nombre, tela, nu, nv, f, op = {}) { Object.assign(this, { nombre, tela, nu, nv, op }); this.v = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) this.v.push(f(i / nu, j / nv)); }
}
const espejo = (L, f) => { for (const s of [1, -1]) f(s, (p, q, o) => ({ p: [p[0] * s, p[1], p[2]], f: q, o })); };

function hacerTorso(C, r, P, op) { // delantero y trasero sobre el busto
  const F = P('delantero'), B = P('trasero'), sf = lado(F, 'sisa'), hf = lado(F, 'hombro') || [], U = sf[sf.length - 1], hom = sf[0];
  const abajo = p => lado(p, 'ruedo') || lado(p, 'cintura'), y1 = Math.max(...abajo(F).map(q => q[1])), y1b = Math.max(...abajo(B).map(q => q[1]));
  const bord = p => { const q = abajo(p); return q.reduce((a, z) => z[0] > a[0] ? z : a)[1]; }, sF = bord(F), sB = bord(B), yU = U[1], cl = 7;
  // el largo de más que lleva la panza se gasta en rodearla: el ruedo queda a nivel, y el costado de atrás casa con el de adelante
  const nivel = (x, y, at) => y <= yU || op.plano ? y : yU + (y - yU) * (sF - yU) / Math.max(1, enX(abajo(at ? B : F), x) - yU);
  const UB = lado(B, 'sisa').at(-1), pf = y => fila(F.costura, Math.min(y, sF - 1))?.[1] ?? U[0], pb = y => fila(B.costura, Math.min(yU + (y - yU) * (sB - yU) / (sF - yU), sB - 1))?.[1] ?? UB[0], anc = y => pf(y) + pb(y);
  const kH = C.K(C.yp), menos = y => (r.menos || []).reduce((q, k) => q + k.v / 2 * suave(y, k.de, k.y), 0); // lo que recogen las pinzas de cintura
  const bajo = y => {
    const G = anc(y) - menos(y), cu = C.H(y), min = cu + cl * PI, k = mez(kH, C.K(y), 0.4); let H = Math.max(G, min), e = 0; const n = op.ondas || 7;
    if (op.cae && G > min * 1.08) { const p0 = Math.max(min, mez(min, G, 0.8)); e = Math.min(0.09, Math.sqrt(2 * ((G / p0) ** 2 - 1)) / n) * suave(y, yU, yU + 260) * suave(G / min, 1.08, 1.25); H = e ? G / Math.sqrt(1 + (e * n) ** 2 / 2) : G; }
    return Object.assign(porMedio(H, k), { e, n });
  };
  const t0 = bajo(yU), S = torso(C, { nw: hf[0]?.[0] ?? C.nw, hx: hom[0], drop: hom[1], yU, q: U[0], qb: UB[0], anillo: t0.H / 2, parte: pf(yU) / anc(yU), nivel, b: t0.b, wf: pf, wb: pb, bajo, cae: 200 });
  const L = [];
  for (const [p, at] of [[F, false], [B, true]]) {
    const ru = abajo(p), ym = Math.max(...ru.map(q => q[1])), pie = bord(p);
    espejo(L, (s, v) => L.push(new Bulto(p.id, 0, 22, 64, (u, w) => {
      const alto = yU * 0.985, y0 = w < 0.5 ? alto * (w / 0.5) ** 0.85 : mez(alto, ym, (w - 0.5) / 0.5), fi = fila(p.costura, y0 > yU ? Math.min(yU + (y0 - yU) * (pie - yU) / (ym - yU), pie - 0.5) : y0) || [0, 0], x = mez(Math.max(0, fi[0]), fi[1], u);
      const y = y0 > yU ? yU + (y0 - yU) * (enX(ru, x) - yU) / (ym - yU) : y0, z = arruga(x * s, y, at) * (1 - u ** 8);
      return v(S.punto(x, y, at, z), [x, y], !u && !fi[0] ? 'c' : 0);
    }, { s, centro: 1 })));
  }
  return { L, S, F, B, y1, hem: sF };
}
const arruga = (x, y, at) => 1.6 * Math.sin(y / 61 + x / 47 + (at ? 2 : 0)) * Math.sin(x / 83 + y / 140) + 0.8 * Math.sin(y / 23 - x / 31);

function mangas(C, r, P, S, L, op) {
  const M = P('manga'); if (!M) return null; const cab = lado(M, 'sisa'), [w, ch] = cab[cab.length - 1], [wb, lar] = lado(M, 'ruedo')[0], larga = lar > ch * 2.4, F = lado(P('delantero'), 'sisa'), B = lado(P('trasero'), 'sisa');
  const cima = S.punto(...F[0], false), abajo = S.punto(...F[F.length - 1], false), g = (larga ? 17 : 33) * PI / 180, d = [Math.sin(g), Math.cos(g), 0], o = [Math.cos(g), -Math.sin(g), 0], C0 = [(cima[0] + abajo[0]) / 2 + 4, mez(cima[1], abajo[1], 0.5), abajo[2]], len = lar - ch * 0.42, bl = Math.min(0.8, ch * 1.15 / len), fin = op.puno || 0;
  const tubo = (u, v, fr, R0) => { const R = R0 ?? mez(w, wb, v) / PI, a = PI * u, c = larga ? 34 * suave(v, 0.35, 1) : 0, q = R * (1 + (larga ? 0.035 * Math.sin(v * 38 + u * 5) * Math.sin(PI * suave(v, 0.2, 1)) : 0)); const l = len * v; return [C0[0] + d[0] * l + o[0] * q * Math.cos(a) + 0.3 * R * suave(v, 0, 0.3), C0[1] + d[1] * l + o[1] * q * Math.cos(a), C0[2] + c + (fr ? 1 : -1) * q * 0.92 * Math.sin(a)]; };
  for (const fr of [true, false]) espejo(L, (s, vv) => L.push(new Bulto('manga', 0, 14, larga ? 40 : 18, (u, v) => {
    const q = enLargo(cab, u), si = enLargo(fr ? F : B, u), A = S.punto(...si, !fr, 0), t = tubo(u, v, fr), k = suave(v, 0, bl), h = Math.sin(PI * Math.min(1, v / bl)) * 5;
    return vv([mez(A[0], t[0], k) + h * o[0] * Math.cos(PI * u), mez(A[1], t[1], k), mez(A[2], t[2], k)], [mez(q[0], u * wb, v), mez(q[1], lar, v)]);
  }, { s: s * (fr ? 1 : -1) })));
  const enPuno = (u, v, fr) => { const l = len + fin * v, R = (op.vuelta ? mez(wb * 0.96, op.vuelta / 2, suave(v, 0, 0.1)) : mez(wb * 0.94, wb * 0.8, suave(v, 0, 0.3))) / PI, a = PI * u; return [C0[0] + d[0] * l + o[0] * R * Math.cos(a) + 0.3 * R, C0[1] + d[1] * l + o[1] * R * Math.cos(a), C0[2] + (larga ? 34 : 0) + (fr ? 1 : -1) * R * 0.92 * Math.sin(a)]; };
  if (fin) for (const fr of [true, false]) espejo(L, (s, vv) => L.push(new Bulto(op.nom || 'puno', op.nom ? 0 : 3, 12, op.vuelta ? 12 : 6, (u, v) => vv(enPuno(u, v, fr), [u * wb, v * fin * 2]), { s: s * (fr ? 1 : -1) })));
  // por la boca de la manga no debe verse el busto, que no tiene brazos: un fondo de la misma tela
  if (!larga) for (const fr of [true, false]) espejo(L, (s, vv) => L.push(new Bulto('', 0, 14, 4, (u, w) => { const p = tubo(u, 0.82, fr), a = tubo(0, 0.82, fr), b = tubo(1, 0.82, fr), c = [0, 1, 2].map(i => (a[i] + b[i]) / 2); return vv(p.map((x, i) => mez(c[i], x, w * 0.97)), [u * wb, w * 40]); }, { s: s * (fr ? 1 : -1), cinta: 1 })));
  return { ruedo: (u, v, fr) => tubo(u, v, fr), puno: op.vuelta ? enPuno : null };
}

// orilla del escote, del centro de adelante al centro de atrás
const orillaCuello = (P, S) => { const f = lado(P('delantero'), 'escote').filter(q => q[0] >= 0), b = lado(P('trasero'), 'escote').filter(q => q[0] >= 0); return u => u < 0.6 ? S.punto(...enLargo(f, u / 0.6), false, 1) : S.punto(...enLargo(b, 1 - (u - 0.6) / 0.4), true, 1); };
function tiraCuello(P, S, C, L, alto, mat, nombre) {
  const c = orillaCuello(P, S), ce = [0, 0, C.zc(0) + 4];
  espejo(L, (s, v) => L.push(new Bulto(nombre, mat, 40, 6, (u, w) => { const p = c(u), dx = ce[0] - p[0], dz = ce[2] - p[2], l = Math.hypot(dx, dz) || 1, g = w * PI * 0.62, in1 = alto * 0.72 * Math.sin(g) / l, sube = alto * (alto < 12 ? 0.35 : 0.95) * (1 - Math.cos(g)) * 0.62 * mez(0.55, 1, suave(u, 0.1, 0.6)), fo = (alto < 12 ? 3.6 : 2.4) * Math.sin(PI * (0.12 + 0.88 * w)); return v([p[0] + dx * in1 - dx / l * fo * 0.6, p[1] - sube - fo * 0.4 + 6 * (1 - w) ** 3, p[2] + dz * in1 - dz / l * fo], [u * 200, w * alto]); }, { s: -s, centro: 1 })));
}
// la vista que asoma por dentro del escote de atrás
function tiraCuelloAtras(P, S, L) {
  const b = lado(P('trasero'), 'escote'); for (const s of [1, -1]) { cintaEn(L, S, b.map(([x, y]) => [x, y + 2]), true, s, { m: 1, w: 2.2 }); cintaEn(L, S, b.map(([x, y]) => [x + 3, y + 9]), true, s, { puntada: 1, w: 1.6 }); }
}
function cuelloCamisa(P, S, C, L) {
  const c = orillaCuello(P, S), pie = C.nino ? 24 : 32, cae = C.nino ? 40 : 52;
  const en = (u, w, f = 0) => {
    const p = c(u), l = Math.hypot(p[0], p[2] + 14) || 1, nx = p[0] / l, nz = (p[2] + 14) / l, ab = lim(u / 0.3), nr = C.M.cuello / 2 / PI + 5, q = pie * mez(0.4, 1, suave(ab)), acerca = Math.max(4, Math.min(24, (l - nr) * 0.8));
    if (w < 0.4) { const k = w / 0.4; return [p[0] - nx * acerca * k, p[1] - q * k, p[2] - nz * acerca * k]; }
    // la hoja cae recta desde el doblez y termina en punta adelante
    const k = (w - 0.4) / 0.6, h = Math.sin(k * PI / 2), pu = (1 - ab) ** 1.5, lar = cae * mez(1.0, 1.42, pu), fu = 9 * Math.sin(Math.min(1, k * 1.6) * PI / 2) + (acerca + 6 + 9 * (1 - pu)) * k + f; return [p[0] - nx * acerca + nx * fu + pu * 40 * k, p[1] - q + lar * (k * k * 0.75 + k * 0.25) * h, p[2] - nz * acerca + nz * fu + pu * 9 * k + f * 0.6];
  };
  espejo(L, (s, v) => {
    L.push(new Bulto('cuello', 0, 34, 12, (u, w) => v(en(u, w), [u * 190, w < 0.4 ? 70 - 75 * w : 40 * (1 - (w - 0.4) / 0.6)]), { s: -s, centro: 1 }));
    // orilla y pespunte: sin ellos la punta del cuello no se distingue de la camisa
    L.push(new Bulto('', 1, 60, 1, (u, w) => v(en(u, 0.975 + w * 0.03, 1.2), [0, 0]), { s: -s, cinta: 1 }), new Bulto('', 1, 1, 20, (u, w) => v(en(u * 0.012, 0.42 + w * 0.58, 1.2), [0, 0]), { s: -s, cinta: 1 }));
    for (let i = 0; i < 26; i++) L.push(new Bulto('', 2, 1, 1, (u, w) => v(en((i + 0.15 + u * 0.62) / 26 * 0.97 + 0.03, 0.86 + w * 0.03, 1.6), [0, 0]), { s: -s, cinta: 1 }));
  });
}
function capuchaBaja(P, S, C, L) {
  const c = orillaCuello(P, S), g0 = C.nino ? 0.78 : 1;
  espejo(L, (s, v) => L.push(new Bulto('capucha', 0, 40, 26, (u, w) => {
    const p = c(u), l = Math.hypot(p[0], p[2] + 14) || 1, nx = p[0] / l, nz = (p[2] + 14) / l, at = suave(u, 0.08, 1), R = mez(11, 62, at) * g0, a = -0.5 + w * PI * 1.62, on = 1 + 0.05 * Math.sin(u * 17 + w * 6) * at, h = mez(1, 1.25, at);
    const gr = mez(1, 0.62, suave(u, 0.45, 1)), cu = Math.max(0, -Math.sin(a - 0.25)), pico = suave(u, 0.62, 1) * cu ** 1.5 * 78 * g0, d = R * (0.6 - Math.cos(a) * 0.95) * gr * on - pico * 0.12;
    return v([p[0] + nx * d, p[1] - (Math.sin(a) + 0.45) * R * h * on * mez(1, 0.86, suave(u, 0.45, 1)) + at * 14 + pico, p[2] + nz * d], [u * 226, w * 330]);
  }, { s, centro: 1 })));
}

// Zíper al centro: baja por el delantero, sigue en la banda y, si hay cuello alto, sube por él
function zipper(P, S, C, L, h, r, a, b, hb) {
  const fd = lado(P('delantero'), 'escote')[0][1], q = r.rects.find(z => z.id === 'cuelloAlto'), al = q ? q.h / 2 - 10 : 0;
  const cuello = (u, w) => { const p = orillaCuello(P, S)(u), l = Math.hypot(p[0], p[2] + 14) || 1, d = 7 * suave(w, 0, 0.35) + 5 * w; return [p[0] - p[0] / l * d + p[0] / l * 2.5 * Math.sin(PI * w), p[1] + 5 * (1 - w) ** 4 * suave(u, 0.02, 0.2) - al * w * mez(0.92, 1.05, u), p[2] - (p[2] + 14) / l * d + (p[2] + 14) / l * 2.5 * Math.sin(PI * w)]; };
  if (al) espejo(L, (s, v) => L.push(new Bulto('cuelloAlto', 3, 44, 10, (u, w) => v(cuello(u, w), [u * q.w / 2, w * al]), { s: -s, centro: 1 })));
  const y0 = fd - al, y1 = h.hem + hb, en = (x, y) => { let p; if (y < fd) p = cuello(0, lim((fd - y) / al)); else if (y < h.hem) p = S.punto(0, y, false, 1.5 + arruga(0, y, false)); else { const v = (y - h.hem) / hb; p = [0, y, mez(a.b, b.b, v) + C.zc(y) + 2 + 4 * Math.sin(PI * v)]; } return [x, p[1], p[2] + 2.4]; };
  const tira = (w, m, a0, a1, n, f) => L.push(new Bulto('', m, 1, n, (u, v) => { const p = en((u - 0.5) * w, mez(a0, a1, v)); p[2] += f; return { p, f: [0, 0] }; }, { s: 1, cinta: 1 }));
  tira(15, 1, y0 + 2, y1 - 2, 70, 0); const n = Math.round((y1 - y0) / 9); for (let i = 1; i < n; i++) tira(5, 2, y0 + (y1 - y0) * i / n, y0 + (y1 - y0) * (i + 0.55) / n, 1, 0.8); tira(8, 2, y0 + 8, y0 + 34, 4, 3);
}

// ---- costuras, vivos y bolsas: cintas finas pegadas a la superficie ----
function cintaEn(L, S, pts, at, s, op = {}) {
  const w = op.w || 2.4, tot = []; let d = 0; pts.forEach((p, i) => { if (i) d += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); tot.push(d); }); if (d < 1) return;
  const lee = l => { let i = 1; while (i < pts.length - 1 && tot[i] < l) i++; const k = lim((l - tot[i - 1]) / (tot[i] - tot[i - 1] || 1)), a = pts[i - 1], b = pts[i], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [mez(a[0], b[0], k), mez(a[1], b[1], k), -(b[1] - a[1]) / n, (b[0] - a[0]) / n]; };
  const f = op.fuera || 3.2, hace = (a, b, n) => L.push(new Bulto(op.n || '', op.m ?? 2, 1, n, (u, v) => { const q = lee(mez(a, b, v)), x = q[0] + q[2] * w * (u - 0.5), y = q[1] + q[3] * w * (u - 0.5), z = S.punto(Math.abs(x), y, at, f + arruga(Math.abs(x) * s, y, at)); return { p: [z[0] * s * (Math.sign(x) || 1), z[1], z[2]], f: [x, y] }; }, { s, cinta: 1 }));
  if (op.puntada) { const n = Math.max(1, Math.round(d / 9)); for (let i = 0; i < n; i++) hace(d * i / n, d * (i + 0.62) / n, 1); } else hace(0, d, Math.max(2, Math.ceil(d / 14)));
}
function parche(L, S, pol, at, s, op = {}) { const [a, b] = altos(pol); L.push(new Bulto(op.n || '', op.m ?? 0, 10, 12, (u, v) => { const y = mez(a + 0.3, b - 0.3, v), fi = fila(pol, y) || [0, 0], x = mez(fi[0], fi[1], u), z = S.punto(Math.abs(x), y, at, (op.fuera || 3) + arruga(Math.abs(x) * s, y, at)); return { p: [z[0] * s * (Math.sign(x) || 1), z[1], z[2]], f: [x, y] }; }, { s })); }
const aro = (L, nombre, mat, anA, anB, y0, y1, fuera, zc, nv = 5, op = {}) => { for (const s of [1, -1]) L.push(new Bulto(nombre, mat, 40, nv, (u, v) => { const y = mez(y0, y1, v), r = v < 0.5 && anA ? anA : anB, a = mez(anA.a, anB.a, v), b = mez(anA.b, anB.b, v), g = u * PI, f = fuera + (op.bola || 0) * Math.sin(PI * v) + (op.frunce ? 1.8 * Math.sin(u * 90) * Math.sin(PI * v) : 0); void r; return { p: [s * (a + f) * Math.sin(g), y, (b + f) * Math.cos(g) + zc(y)], f: [u * (anA.H), y - y0], o: u === 0 || u === 1 ? 'c' : 0 }; }, { s: -s, centro: 1 })); };

// ---- faldas ----
function falda(C, L, { ancho, largo, y0, base, nombre, n, plano, tope = 0.86, fr = 0, techo = 0.17 }) { // ancho(k): medio contorno de la tela a cada altura
  const w0 = base ?? C.H(y0) + 14;
  const an = k => { const y = y0 + largo * k, G = ancho(k), min = Math.max(C.H(Math.min(y, C.yh)) + 14, w0), p0 = Math.min(G, Math.max(min, mez(w0, Math.max(w0, G * tope), k ** 0.85))), e = Math.min(techo, Math.sqrt(Math.max(0, 2 * ((G / p0) ** 2 - 1))) / n) * (fr ? mez(0.35, 1, suave(k, 0, 0.5)) : suave(k, 0, 0.6)); return Object.assign(porMedio(p0, mez(C.K(y0), 0.86, k * 0.8)), { e }); };
  const pt = (g, k, f = 0) => { const r = an(k), y = y0 + largo * k, c = Math.cos(n * g) + 0.34 * Math.cos(n * 0.6 * g + 1.3), cu = porMedio(C.H(Math.min(y, C.yh)) + 8 - 130 * suave(y, C.yh + 10, C.yh + 260), C.K(Math.min(y, C.yh))), e = Math.max(1 + r.e * c + (fr ? 0.018 * (1 - k) ** 3 * Math.cos(n * 3.1 * g) : 0), Math.hypot(Math.sin(g) * cu.a, Math.cos(g) * cu.b) / Math.hypot(Math.sin(g) * r.a, Math.cos(g) * r.b)); return [(r.a * e + f) * Math.sin(g), y - 10 * r.e * c * k, (r.b * e + f) * Math.cos(g) + C.zc(Math.min(y, C.yh))]; };
  for (const at of [0, 1]) for (const s of [1, -1]) L.push(new Bulto(nombre, 0, 56, 34, (u, v) => { const g = at ? PI - u * PI / 2 : u * PI / 2, p = pt(g, v); return { p: [p[0] * s, p[1], p[2]], f: plano(u, v), o: u === 0 ? 'c' : 0 }; }, { s: at ? -s : s, centro: 1 }));
  for (const s of [1, -1]) L.push(new Bulto('', 2, 160, 1, (u, v) => { const p = pt(u * PI, 1 - (24 + v * 2.4) / largo, 1.5); return { p: [p[0] * s, p[1], p[2]], f: [0, 0] }; }, { s: -s, cinta: 1 }));
  return pt;
}
function plisada(C, L, r, largo, y0) {
  const p = r.pal, q = r.rects[0], m = p.n, yh = C.yh - y0;
  const R = k => { const y = largo * k, H = tabla([[0, m * p.visC / 2], [Math.min(yh, largo * 0.6), m * p.vis / 2 + 4], [largo, m * p.vis / 2 * 1.16 + 6]], y); return porMedio(Math.max(H, C.H(Math.min(C.yh, y0 + y)) + 12), mez(C.K(y0), 0.84, k)); };
  for (let i = 0; i < m; i++) L.push(new Bulto(q.id, 0, 3, 18, (u, v) => { const g = (i + u * 1.12) / m * 2 * PI, a = R(v), f = 3 + mez(1, 11, suave(v, 0, 0.9)) * (1 - u) + 4 * Math.sin(i * 2.3) * v * (1 - u); return { p: [(a.a + f) * Math.sin(g), y0 + largo * v, (a.b + f) * Math.cos(g) + C.zc(Math.min(C.yh, y0))], f: [i * p.paso + u * p.vis, v * q.h] }; }, { s: 1 }));
  // el canto de cada doblez: cierra el paletón hasta el de atrás
  for (let i = 0; i < m; i++) L.push(new Bulto(q.id, 0, 1, 14, (u, v) => { const g = (i + u * 0.05) / m * 2 * PI, a = R(v), f = mez(3 + mez(1, 11, suave(v, 0, 0.9)) + 4 * Math.sin(i * 2.3) * v, -2, u); return { p: [(a.a + f) * Math.sin(g), y0 + largo * v, (a.b + f) * Math.cos(g) + C.zc(Math.min(C.yh, y0))], f: [i * p.paso - u * p.fondo * 0.6, v * q.h] }; }, { s: 1 }));
  for (let i = 0; i < m; i++) L.push(new Bulto('', 1, 1, 14, (u, v) => { const g = (i + (u - 0.5) * 0.07) / m * 2 * PI, a = R(v), f = 5 + mez(1, 11, suave(v, 0, 0.9)) + 4 * Math.sin(i * 2.3) * v; return { p: [(a.a + f) * Math.sin(g), y0 + largo * v, (a.b + f) * Math.cos(g) + C.zc(Math.min(C.yh, y0))], f: [0, 0] }; }, { s: 1, cinta: 1 }));
}

// ---- pantalones ----
function piernas(C, t) { // t: yc, yf, H(y), L(y), k; x>0; fracción 0 centro de adelante o entrepierna → 1 centro de atrás
  const an = y => porMedio(t.H(y), t.k ?? C.K(C.yh)), rc = an(t.yc), hondo = Math.min(125, rc.b * 1.05);
  // La cadera es medio anillo. Al llegar al tiro, sus dos puntas se cierran por dentro en un cuarto de círculo.
  const cadera = (f, r, s, fuera, y) => { const e = r.b * s, T = r.H + 2 * e, d = f * T; if (d < e) return [0, r.b * (1 - s) + d + fuera + C.zc(y)]; if (d > T - e) return [0, -(r.b * (1 - s) + T - d) - fuera + C.zc(y)]; const g = angulo(r, d - e); return [(r.a + fuera) * Math.sin(g), (r.b + fuera) * Math.cos(g) + C.zc(y)]; };
  return (f, y, fuera = 0) => {
    if (y <= t.yc) { const k = lim((y - t.yc + hondo) / hondo), q = cadera(f, an(y), k ** 2.4, fuera, y); return [q[0], y, q[1]]; }
    const L = t.L(y), a = L / (2 * PI), bajo = lim((y - t.yc) / Math.max(1, C.yt - t.yc)), k = suave(bajo, 0, 0.27), cx = Math.max(a + 1.5, mez(rc.a, C.pie + a, bajo) - a), g = f * 2 * PI;
    const ra = t.raya ? 1 + t.raya * Math.exp(-(((Math.abs(Math.sin(g)) - 1) / 0.055) ** 2)) * suave(bajo, 0, 0.3) : 1, on = t.ar ? 1 + t.ar * Math.sin(y / 34 + g * 2) * Math.sin(PI * bajo) : 1;
    const q = [cx - (a + fuera) * Math.cos(g) * on, (a * ra + fuera) * Math.sin(g) * on + C.zc(C.yh)], A = cadera(f, rc, 1, fuera, t.yc); return [mez(A[0], q[0], k), y, mez(A[1], q[1], k)];
  };
}
const piernaDe = C => { const H = C.M.cadera; return tablaL([[C.yc - 14, H * 0.55], [mez(C.yc, C.yt, 0.47), H * 0.355], [mez(C.yc, C.yt, 0.62), H * 0.345], [C.yt, H * 0.235]]); };
function pantalon(C, r, P, L, y0, vestir, pegado) { // pegado: la tela estira y toma la forma del cuerpo
  const F = P('delantero'), B = P('trasero'), Fp = vestir ? F.lados.flatMap(l => l.n === 'bocaBolsa' ? r.esquina : l.p) : F.costura, [, ym] = altos(Fp), yc = lado(F, 'tiro').slice(-1)[0][1], ycb = lado(B, 'tiro').slice(-1)[0][1], y0b = Math.min(...lado(B, 'cintura').map(q => q[1]));
  const ff = y => fila(Fp, lim(y, 0.5, ym - 0.5)) || [0, 1], fb = y => fila(B.costura, lim(y, y0b + 0.5, ym - 0.5)) || [0, 1];
  // en la cintura trasera la pieza sube: se toma el ancho a la altura donde ya está completa
  const an = y => { const a = ff(y), b = fb(Math.max(y, 30)); return [a[1] - a[0], b[1] - b[0]]; }, alto = y => { if (pegado) return C.H(y0 + y) + 5; const [a, b] = an(Math.min(y, yc * 0.72)), ju = vestir ? 1 : suave(y, -20, yc * 0.6); return Math.max(mez(C.H(y0) + 16, a + b, ju), C.H(y0 + y) + 16); };
  const yC = y0 + Math.max(yc, C.yc - y0), t = { yc: yC, yf: y0 + ym, H: y => alto(y - y0), L: y => { const [a, b] = an(Math.max(y - y0, yc + 6)); return pegado ? Math.max((a + b) * 1.08, piernaDe(C)(y) + 12) : a + b; }, raya: vestir ? 0.11 : 0, ar: vestir ? 0.006 : pegado ? 0 : 0.016 }, S = piernas(C, t), Y = y => y0 + (y <= yc ? y * (yC - y0) / yc : mez(yC - y0, ym, (y - yc) / (ym - yc)));
  const partF = y => { const de = y => { const [p, q] = an(y); return p / (p + q); }; return y < yc ? de(Math.min(y, yc * 0.72)) : mez(de(yc * 0.72), de(y), suave(y, yc, yc + 140)); }; // qué parte de la vuelta cubre el delantero
  const deF = (x, y) => { const [a, b] = ff(y); return lim((b - x) / (b - a || 1)) * partF(y); }, deB = (x, y) => { const [a, b] = fb(y); return 1 - lim((b - x) / (b - a || 1)) * (1 - partF(y)); };
  for (const at of [0, 1]) espejo(L, (s, v) => L.push(new Bulto(at ? 'trasero' : 'delantero', 0, vestir ? 26 : 56, 74, (u, w) => {
    const yy = w < 0.45 ? yc * w / 0.45 : mez(yc, ym, (w - 0.45) / 0.55), [a, b] = at ? fb(yy) : ff(yy), x = mez(b, a, u), y = at && yy < yc ? mez(y0b * (x - fb(30)[0]) / (fb(30)[1] - fb(30)[0]), ycb, yy / yc) : at ? mez(ycb, ym, (yy - yc) / (ym - yc)) : yy;
    return v(S(at ? deB(x, yy) : deF(x, yy), Y(yy), arruga(x * s, yy, at) * (vestir ? 0.4 : pegado ? 0.25 : 1) * (1 - u ** 8) * suave(u, 0, 0.1) + (vestir || pegado ? 0 : 3.2 * Math.sin(x / 7) * (1 - suave(yy, 0, 110)) * (1 - u ** 8) * suave(u, 0, 0.1))), [x, y], !u && yy < yc * 0.8 ? 'c' : 0);
  }, { s: at ? -s : s, centro: 1 })));
  const capa = at => ({ punto: (x, y, _, f) => S(at ? deB(x, Math.max(y, 0)) : deF(x, Math.max(y, 0)), Y(Math.max(y, 0)), f - arruga(x, y, at) * (vestir ? 0.6 : pegado ? 0.75 : 0)) });
  const ani = y => porMedio(t.H(y0 + y), C.K(C.yh));
  return { F: capa(0), B: capa(1), ani, ym, yc, Fp };
}

// Falda recta con pinzas, sola o pegada al talle. Devuelve hasta dónde llega.
function faldaRecta(C, L, F, B, y0, base = 0) {
  const pz = [F, B].flatMap(p => p.marcas).reduce((s, k) => s + (k.t === 'pinza' ? k.v : 0), 0) + 6, ru = altos(F.costura)[1], w = (p, y) => fila(p.costura, lim(y, 0.6, ru - 0.6))?.[1] || 0, H = y => Math.max(w(F, Math.max(y, 6)) + w(B, Math.max(y, 6)) - pz * (1 - suave(y, 0, 110)), C.H(y0 + y) + 12, base * (1 - y / 60)), X = { punto: (x, y, at, f) => { const q = porMedio(H(y), C.K(Math.min(C.yh, y0 + y))), a1 = w(F, y), b1 = w(B, y), g = angulo(q, (at ? a1 + b1 - x : x) / (a1 + b1) * q.H); return [(q.a + f) * Math.sin(g), y0 + y, (q.b + f) * Math.cos(g) + C.zc(Math.min(C.yh, y0 + y))]; } };
  for (const at of [0, 1]) espejo(L, (s, vv) => L.push(new Bulto((at ? B : F).id, 0, 20, 40, (u, k) => { const y = mez(0.6, ru - 0.6, k), x = u * w(at ? B : F, y); return vv(X.punto(x, y, at, 1 + 0.6 * arruga(x * s, y, at) * (1 - u ** 8)), [x, y], !u ? 'c' : 0); }, { s: at ? -s : s, centro: 1 })));
  for (const [p, at] of [[F, 0], [B, 1]]) for (const s of [1, -1]) { for (const { p: k } of p.marcas.filter(z => z.t === 'pinza')) cintaEn(L, X, [[k[1][0], 1], k[1]], at, s, { m: 1, w: 1.8 }); cintaEn(L, X, [[0, ru - 32], [w(p, ru - 32) - 2, ru - 32]], at, s, { puntada: 1, w: 1.8 }); }
  cintaEn(L, X, [[0.5, 2], [0.5, ru - 2]], 1, 1, { m: 1, w: 2 });
  return ru;
}

// ---- cada prenda ----
function construir(prenda, r, m, o, tipo, v) {
  r = vestida(r);
  const C = medir(tipo, v, m), P = id => r.piezas.find(p => p.id === id), L = [], M = C.M; C.pie = C.H(C.yh) * 0.2 + 18; let abajo = 0, conPiernas = false, S, medir1 = {};
  const boton = (S, x, y, at, s = 1, R = 6, f = 3) => { const a = S.punto(x, y, at, f), b = S.punto(x + 6, y, at, f), c = S.punto(x, y + 6, at, f); L.push({ boton: 1, p: [a[0] * s, a[1], a[2]], u: [(b[0] - a[0]) * s, b[1] - a[1], b[2] - a[2]], w: [(c[0] - a[0]) * s, c[1] - a[1], c[2] - a[2]], R }); };
  if (TORSO.includes(prenda)) {
    const cam = ['camisa', 'bata', 'camisaVestir', 'polo'].includes(prenda), sud = prenda === 'capucha' || prenda === 'chumpa', h = hacerTorso(C, r, P, { plano: prenda === 'chaleco' || !!r.arriba, cae: ['vestidoSuelto', 'bata', 'filipina'].includes(prenda), ondas: 6 }); L.push(...h.L); S = h.S; abajo = h.hem;
    const mg = mangas(C, r, P, S, L, sud ? { puno: r.rects.find(q => q.id === 'puno').h / 2 - 10 } : r.rects[0]?.id === 'punoCamisa' ? { puno: r.rects[0].h / 2 - r.mc, vuelta: r.rects[0].w - 2 * r.mc - 20, nom: 'punoCamisa' } : {}), wr = S.wf(h.hem - 30), M0 = P('manga'); void mg;
    if (M0 && !sud) { const lar = lado(M0, 'ruedo')[0][1], borde = mg.puno || mg.ruedo, an = 2.2 / (mg.puno ? r.rects[0].h / 2 : lar); for (const k of mg.puno ? [0.14, 0.92] : [1 - 22 / lar]) for (const fr of [true, false]) for (const s of [1, -1]) for (let i = 0; i < 14; i++) L.push(new Bulto('', 2, 1, 1, (u, w) => { const p = borde((i + 0.12 + w * 0.7) / 14, k + u * an, fr); const c = borde(0.5, k, true), c2 = borde(0.5, k, false), z = [(c[0] + c2[0]) / 2, p[1], (c[2] + c2[2]) / 2], d = Math.hypot(p[0] - z[0], p[2] - z[2]) || 1; return { p: [(p[0] + (p[0] - z[0]) / d * 1.8) * s, p[1], p[2] + (p[2] - z[2]) / d * 1.8], f: [0, 0] }; }, { cinta: 1 })); }
    if (!cam && !sud && !['filipina', 'chaleco', 'vestidoRecto'].includes(prenda)) tiraCuello(P, S, C, L, prenda === 'playera' || prenda === 'vestidoSuelto' ? 19 : 9, prenda === 'playera' ? 3 : 0, 'cuelloTira');
    if (cam) {
      cuelloCamisa(P, S, C, L); const F = P('delantero'), fd = lado(F, 'escote')[0][1]; const enc = tipo === 'hombre' ? -1 : 1; /* en hombre el lado izquierdo queda encima */ if (r.abreFrente) { const y = fd + r.abreFrente; for (const s of [1, -1]) { cintaEn(L, S, [[15, fd + 2], [15, y], [0, y]], false, s, { m: 1, w: 1.8 }); cintaEn(L, S, [[12, fd + 6], [12, y - 3], [0, y - 3]], false, s, { puntada: 1, w: 1.4 }); } for (const x of r.rects.find(q => q.id === 'tapeta').cruces) boton(S, 0.5, fd + x, false); }
      else { cintaEn(L, S, [[15, fd + 2], [15, h.y1]], false, enc, { m: 1, w: 1.8 }); cintaEn(L, S, [[20, fd + 6], [20, h.y1 - 2]], false, enc, { puntada: 1, w: 1.6 }); }
      for (const k of F.marcas.filter(k => k.t === 'boton')) boton(S, 0.5, k.p[0][1], false);
      const b = F.marcas.find(k => k.t === 'bolsa'); if (b) { parche(L, S, b.p, false, 1); cintaEn(L, S, [...b.p, b.p[0]], false, 1, { m: 1, w: 1.6, fuera: 4.4 }); const y = b.p[0][1] + 16; cintaEn(L, S, [[b.p[0][0], y], [b.p[1][0], y]], false, 1, { puntada: 1, w: 1.6, fuera: 4.6 }); }
      const k = r.arriba; if (k) for (const s of [1, -1]) { // costuras del canesú y tabla de atrás
        const baja = ([x, y]) => [x, y + 4]; cintaEn(L, S, [k.a, k.b], false, s, { m: 1, w: 1.8 }); cintaEn(L, S, [k.a, k.b].map(baja), false, s, { puntada: 1, w: 1.6 }); cintaEn(L, S, [[0, k.yk], k.c], true, s, { m: 1, w: 1.8 }); cintaEn(L, S, [[0, k.yk - 5], [k.c[0], k.yk - 5]], true, s, { puntada: 1, w: 1.6 });
        if (r.tabla) cintaEn(L, S, [[15, k.yk + 2], [13, k.yk + 170]], true, s, { m: 1, w: 1.6 });
      }
      const bb = F.marcas.find(k => k.baja); if (bb) { const pol = bb.p, [[x0, y], [x1]] = pol; for (const s of [1, -1]) { parche(L, S, pol, false, s); cintaEn(L, S, [...pol, pol[0]], false, s, { m: 1, w: 1.6, fuera: 4.4 }); cintaEn(L, S, [[x0, y + 24], [x1, y + 24]], false, s, { puntada: 1, w: 1.6, fuera: 4.6 }); } }
    }
    if (prenda === 'blusa') { const [a, p] = P('delantero').marcas[0].p; for (const s of [1, -1]) cintaEn(L, S, [[a[0] - 8, a[1]], p], false, s, { m: 1, w: 1 }); }
    if (['basico', 'jumper', 'vestidoRecto', 'camisaVestir'].includes(prenda)) for (const [id, at] of [['delantero', false], ['trasero', true]]) for (const { p: [a, z, b] } of P(id).marcas.filter(k => k.t === 'pinza')) for (const s of [1, -1]) cintaEn(L, S, [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], z], at, s, { m: 1, w: 1.8 });
    if (prenda === 'filipina') {
      const F = P('delantero'), esc = lado(F, 'escote'); for (const s of [1, -1]) { cintaEn(L, S, esc.map(([x, y]) => [x + 1, y + 2]), false, s, { m: 1, w: 2.2 }); cintaEn(L, S, esc.map(([x, y], i) => [x + 5, y + 11 + (i ? 0 : 3)]), false, s, { puntada: 1, w: 1.6 }); }
      tiraCuelloAtras(P, S, L);
      for (const k of F.marcas.filter(k => k.t === 'bolsa')) for (const s of k.solo ? [1] : [1, -1]) { const y = k.p[0][1] + 24; parche(L, S, k.p, false, s, { fuera: 4 }); cintaEn(L, S, [...k.p, k.p[0]], false, s, { m: 1, w: 1.8, fuera: 5.4 }); cintaEn(L, S, [[k.p[0][0], y], [k.p[1][0], y]], false, s, { puntada: 1, w: 1.6, fuera: 5.6 }); }
    }
    if (sud) {
      const zip = prenda === 'chumpa'; if (P('capucha')) capuchaBaja(P, S, C, L); const hb = r.rects[0].h / 2 - 10, a = S.an(h.hem - 2), b = porMedio(Math.max(a.H * 0.93, C.H(h.hem + hb) + 16), a.b / a.a); aro(L, 'bandaRuedo', 3, a, b, h.hem - 2, h.hem + hb, 2, C.zc, 8, { bola: 4 }); abajo = h.hem + hb; if (zip) zipper(P, S, C, L, h, r, a, b, hb);
      const K = P('canguro'), dy = h.y1 - altos(K.costura)[1], pol = K.costura.map(([x, y]) => [x, y + dy]); for (const s of [1, -1]) { parche(L, S, pol.map(([x, y]) => [Math.max(0, x), y]), false, s, { fuera: 6 }); const l = n => lado(K, n).map(([x, y]) => [x, y + dy]); cintaEn(L, S, [...(zip ? l('centro') : []), ...l('arriba'), ...l('boca'), ...l('orilla')], false, s, { m: 1, w: 2, fuera: 7.2 }); cintaEn(L, S, l('boca').map(([x, y]) => [x - 9, y]), false, s, { puntada: 1, w: 1.8, fuera: 7.4 }); }
      const n = lado(P('delantero'), 'escote'), fd = n[0][1]; if (!zip) for (const s of [1, -1]) { const x = n[n.length - 1][0] * 0.42; cintaEn(L, S, [[x, fd + 4], [x * 1.12, fd + 60], [x * 1.04, fd + 118]], false, s, { m: 4, w: 6, fuera: 8 }); }
    } else if (prenda === 'vestido') {
      const q = r.rects.find(x => x.id === 'panelFalda'), G = q.w - 20, yb = h.hem - 6, a = S.an(h.hem - 6); falda(C, L, { ancho: () => G, largo: M.largo, y0: yb, base: a.H, nombre: 'panelFalda', n: 9, fr: 1, tope: 0.9, plano: (u, k) => [q.w / 2 * (1 + u) - 10 * u, k * q.h] }); abajo = yb + M.largo;
      aro(L, '', 1, a, a, yb - 1.5, yb + 1.5, 3, C.zc, 1);
    } else if (prenda === 'vestidoRecto') { // escote con vista, falda recta con pinzas y zíper atrás
      for (const s of [1, -1]) { const esc = lado(P('delantero'), 'escote').filter(q => q[0] >= 0); cintaEn(L, S, esc.map(([x, y]) => [x + 1, y + 2]), false, s, { m: 1, w: 2 }); cintaEn(L, S, esc.map(([x, y]) => [x + 5, y + 8]), false, s, { puntada: 1, w: 1.5 }); if (!P('manga')) for (const at of [false, true]) cintaEn(L, S, lado(P(at ? 'trasero' : 'delantero'), 'sisa').map(([x, y]) => [x - 2, y]), at, s, { m: 1, w: 2 }); }
      tiraCuelloAtras(P, S, L); const yb = h.hem - 16, a = S.an(h.hem - 16); abajo = yb + faldaRecta(C, L, P('faldaDelantera'), P('faldaTrasera'), yb, a.H + 9); aro(L, '', 1, a, a, yb - 1.2, yb + 1.2, 2, C.zc, 1); cintaEn(L, S, [[0.5, lado(P('trasero'), 'escote')[0][1] + 6], [0.5, h.hem - 6]], true, 1, { m: 1, w: 2 });
    } else if (prenda === 'jumper') { const yb = h.hem - 4, a = S.an(h.hem - 4); plisada(C, L, r, M.largo, yb); aro(L, '', 1, a, a, yb - 1.5, yb + 1.5, 3, C.zc, 1); abajo = yb + M.largo;
    } else if (prenda === 'chaleco') {
      const F = P('delantero'), esc = lado(F, 'escote').filter(q => q[0] >= 0), enc = tipo === 'hombre' ? -1 : 1, ce = lado(F, 'centro'), y0 = Math.min(ce[0][1], ce.at(-1)[1]), y1 = Math.max(ce[0][1], ce.at(-1)[1]), bajo = lado(F, 'ruedo').filter(q => q[0] >= 0);
      for (const s of [1, -1]) { cintaEn(L, S, esc.map(([x, y]) => [x + 1, y + 2]), false, s, { m: 1, w: 2.2 }); cintaEn(L, S, esc.map(([x, y]) => [x + 6, y + 9]), false, s, { puntada: 1, w: 1.6 }); for (const at of [false, true]) cintaEn(L, S, lado(P(at ? 'trasero' : 'delantero'), 'sisa').map(([x, y]) => [x - 2, y]), at, s, { m: 1, w: 2 }); cintaEn(L, S, [...bajo, [0, y1]].map(([x, y]) => [x, y - 7]), false, s, { puntada: 1, w: 1.6 }); }
      abajo = h.y1; tiraCuelloAtras(P, S, L); cintaEn(L, S, [[15, y0 + 14], [15, y1 - 2]], false, enc, { m: 1, w: 2 }); cintaEn(L, S, [[9, y0 + 14], [9, y1 - 6]], false, enc, { puntada: 1, w: 1.6 }); for (const k of F.marcas.filter(k => k.t === 'boton')) boton(S, 0.5, k.p[0][1], false);
    } else if (r.arriba) { for (const at of [false, true]) for (const s of [1, -1]) cintaEn(L, S, lado(P(at ? 'trasero' : 'delantero'), 'ruedo').filter(q => q[0] >= 0).map(([x, y]) => [x, y - 8]), at, s, { puntada: 1, w: 1.8 }); abajo = h.y1 + 45;
    } else if (prenda !== 'basico') for (const at of [false, true]) for (const s of [1, -1]) cintaEn(L, S, [[0, enX(lado(P(at ? 'trasero' : 'delantero'), 'ruedo'), 0) - 22], [wr * 0.5, enX(lado(P(at ? 'trasero' : 'delantero'), 'ruedo'), wr * 0.5) - 22], [wr - 3, enX(lado(P(at ? 'trasero' : 'delantero'), 'ruedo'), wr) - 22]], at, s, { puntada: 1, w: 1.8 });
    medir1 = { pecho: C.yp, cintura: C.yw, cadera: C.yh, panza: C.yh, sobrePecho: C.yU * 0.86 };
  } else if (['pantalon', 'pantalonVestir', 'licra'].includes(prenda)) {
    conPiernas = true; const ve = prenda === 'pantalonVestir', y0 = C.yw + (ve ? 6 : 0), li = prenda === 'licra', h = pantalon(C, r, P, L, y0, ve, li); abajo = y0 + h.ym; const a = h.ani(2);
    if (ve) {
      const al = r.rects.find(q => q.id === 'pretina').h / 2 - 10; aro(L, 'pretina', 0, a, a, y0 - al, y0 + 1, 3.5, C.zc, 5, { bola: 1 }); aro(L, '', 1, a, a, y0 - 0.5, y0 + 1.4, 4.4, C.zc, 1);
      const F = P('delantero'), B = P('trasero'), de = (p, t) => p.marcas.find(k => k.t === t)?.p, Q = r.esquina, sal = [Q[Q.length - 1], Q[0]];
      for (const s of [1, -1]) {
        cintaEn(L, h.F, [sal[1], sal[0]], 0, s, { m: 1, w: 2.6, fuera: 2.6 }); cintaEn(L, h.F, [[sal[1][0] + 7, sal[1][1] - 2], [sal[0][0] + 7, 2]], 0, s, { puntada: 1, w: 1.6, fuera: 2.8 });
        const pi = de(F, 'pinza'); if (pi) cintaEn(L, h.F, [[pi[1][0], 1], pi[1]], 0, s, { m: 1, w: 1.8, fuera: 2.6 });
        const pb = de(B, 'pinza'), bo = de(B, 'bolsa'), cv = de(B, 'corteVivo'); if (pb) cintaEn(L, h.B, [[pb[1][0] - 2, 1], pb[1]], 1, s, { m: 1, w: 1.8, fuera: 2.6 }); parche(L, h.B, bo, 1, -s, { fuera: 2.6 }); L[L.length - 1].v.forEach(q => { q.p[0] *= -1; }); L[L.length - 1].op.s = -s; cintaEn(L, h.B, cv, 1, s, { m: 1, w: 2.2, fuera: 3.8 }); cintaEn(L, h.B, [...bo, bo[0]], 1, s, { m: 1, w: 1.2, fuera: 3.6 });
      }
      cintaEn(L, h.F, de(F, 'costuraJ').map(q => q), 0, 1, { puntada: 1, w: 1.8, fuera: 2.8 }); { const t = lado(F, 'tiro'); cintaEn(L, h.F, t.filter(q => q[1] < h.yc * 0.7).map(([x, y]) => [x - 2, y]), 0, 1, { m: 1, w: 2, fuera: 2.6 }); }
      for (const [X, p, at] of [[h.F, F, 0], [h.B, B, 1]]) { const [[x, y1], [, y2]] = de(p, 'raya'); for (const s of [1, -1]) { const a = Math.max(y1, h.yc + 70); void y1; cintaEn(L, X, Array.from({ length: 24 }, (_, i) => [x, a + (y2 - 4 - a) * i / 23]), at, s, { m: 6, w: 3, fuera: 2.4 }); } } // la raya planchada
      for (const g of [0.36, 1.2, 1.94, 2.8]) for (const s of [1, -1]) L.push(new Bulto('', 0, 2, 6, (u, w) => { const G = g + (u - 0.5) * 13 / a.a, f = 7 + 5 * Math.sin(PI * w); return { p: [s * (a.a + f) * Math.sin(G), y0 - al - 4 + (al + 9) * w, (a.b + f) * Math.cos(G) + C.zc(y0)], f: [u * 9, w * 50] }; }, { s: -s }));
      for (const g of [0.36, 1.2, 1.94, 2.8]) for (const s of [1, -1]) for (const e of [-1, 1]) L.push(new Bulto('', 1, 1, 6, (u, w) => { const G = g + (e * 7 + (u - 0.5) * 1.6) / a.a, f = 6.6 + 5 * Math.sin(PI * w); return { p: [s * (a.a + f) * Math.sin(G), y0 - al - 4 + (al + 9) * w, (a.b + f) * Math.cos(G) + C.zc(y0)], f: [0, 0] }; }, { s: -s, cinta: 1 }));
      L.push({ boton: 1, p: [4, y0 - al / 2, a.b + 6.5 + C.zc(y0)], u: [1, 0, 0], w: [0, 1, 0], R: 8 });
    } else { aro(L, 'delantero', 0, porMedio(C.H(C.yw) + (li ? 6 : 12), a.b / a.a), a, y0 - 32, y0 + 4, 1, C.zc, 10, li ? { bola: 1 } : { frunce: 1, bola: 3 }); if (li) aro(L, '', 1, a, a, y0 + 1, y0 + 3, 2.4, C.zc, 1); const [f0, f1] = [h.ym - 24, 0]; void f1; for (const s of [1, -1]) for (const [X, at] of [[h.F, 0], [h.B, 1]]) { const p = P(at ? 'trasero' : 'delantero'), [x0, x1] = fila(p.costura, f0); cintaEn(L, X, [[x0 + 2, f0], [x1 - 2, f0]], at, s, { puntada: 1, w: 1.8, fuera: 2.6 }); } }
    medir1 = { cintura: ve ? y0 - 18 : C.yw - 14, cadera: C.yh, tiro: C.yh };
  } else if (prenda === 'gabacha') {
    const p = P('delantal'), y0 = C.yU * 0.62, ym = altos(p.costura)[1], b = porMedio(C.H(C.yp) + 20, C.K(C.yp)), S0 = torso(C, { nw: C.nw, hx: C.hx, drop: C.drop, yU: C.yp, q: C.H(C.yp) / 2 + 6, b: b.b, wf: () => 1, wb: () => 1, bajo: y => porMedio(Math.max(C.H(y), y > C.yh ? C.H(C.yh) : C.H(y)) + 34, C.K(y)), cae: 120 });
    S = { punto: (x, y, at, f) => { const Y = y0 + y, r0 = S0.an(Math.max(Y, C.yp)), g = angulo(r0, x) * (Y < C.yp ? 1 : 1); if (Y < C.yp) { const q = S0.an(Y); const A = [q.a * Math.sin(g), Y, q.b * Math.cos(g) + 14 * suave(C.yp - Y, 0, 60) + C.zc(Y)]; if (C.busto) A[2] += C.busto.h * 0.9; return [A[0], Y, A[2] + f]; } const e = suave(Y, C.yh, y0 + ym) * 0.05 * Math.cos(g * 6); return [(r0.a * (1 + e) + f) * Math.sin(g), Y, (r0.b * (1 + e) + f) * Math.cos(g) + C.zc(Y) + (C.busto ? C.busto.h * 0.9 * Math.cos(g) * (1 - suave(Y, C.yp, C.yh)) : 0)]; } };
    espejo(L, (s, vv) => L.push(new Bulto('delantal', 0, 30, 50, (u, w) => { const y = mez(0.5, ym - 0.5, w), f = fila(p.costura, y), x = f[1] * u; return vv(S.punto(x, y, 0, 2 + arruga(x * s, y, 0)), [x, y], !u ? 'c' : 0); }, { s, centro: 1 })));
    const bo = p.marcas[0].p, k = [[0, bo[0][1]], [bo[1][0], bo[0][1]], [bo[1][0], bo[2][1]], [0, bo[2][1]]]; for (const s of [1, -1]) { parche(L, S, k, 0, s, { fuera: 5 }); cintaEn(L, S, k.slice(0, 4), 0, s, { m: 1, w: 2, fuera: 6.4 }); cintaEn(L, S, [[0, k[0][1] + 14], [k[1][0], k[0][1] + 14]], 0, s, { puntada: 1, w: 1.8, fuera: 6.6 }); cintaEn(L, S, lado(p, 'sisa').map(([x, y]) => [x - 9, y]), 0, s, { puntada: 1, w: 1.8, fuera: 4 }); }
    cintaEn(L, S, [[0, k[0][1] + 14], [0, k[2][1]]], 0, 1, { puntada: 1, w: 1.8, fuera: 6.6 });
    const co = S.punto(lado(p, 'arriba')[1][0] - 12, 6, 0, 3), nu = M.cuello / 2 / PI + 12; espejo(L, (s, vv) => L.push(new Bulto('tiraCuello', 0, 24, 4, (u, w) => { const g = mez(0.95, PI, suave(u, 0.35, 1)), A = [nu * 1.12 * Math.sin(g), -4 + 24 * suave(u, 0.6, 1) - 14 * Math.sin(PI * u), nu * Math.cos(g) - 8], q = suave(u, 0, 0.5), z = [mez(co[0], A[0], q), mez(co[1], A[1], q), mez(co[2], A[2], q) + 10 * Math.sin(PI * q)]; return vv([z[0] + (w - 0.5) * 22 * (1 - suave(u, 0.35, 0.8)), z[1] + (w - 0.5) * 20 * suave(u, 0.35, 0.8), z[2]], [u * 350, w * 25]); }, { s: -s })));
    const yo = y0 + lado(p, 'orilla')[0][1] + 6, xo = lado(p, 'orilla')[0][0]; espejo(L, (s, vv) => L.push(new Bulto('tiraCintura', 0, 24, 3, (u, w) => { const a = S0.an(yo + 8), g0 = angulo(a, xo), g = mez(g0, PI, u); return vv([(a.a + 1 - 5 * u) * Math.sin(g), yo + w * 22, (a.b + 1 - 5 * u) * Math.cos(g) + C.zc(yo)], [u * 300, w * 25]); }, { s: -s })));
    const an0 = S0.an(yo + 8), zm = -(an0.b - 4) + C.zc(yo) - 5; // el moño de atrás
    espejo(L, (s, vv) => L.push(new Bulto('tiraCintura', 0, 22, 3, (u, w) => { const k = Math.sin(PI * u); return vv([4 + 62 * k ** 0.8, yo + 11 - 26 * k * (1 - 0.35 * u) + 20 * u + (w - 0.5) * mez(9, 24, k), zm - 14 * k * (u < 0.5 ? 1 : 0.35)], [u * 160, w * 25]); }, { s })));
    espejo(L, (s, vv) => L.push(new Bulto('tiraCintura', 0, 18, 3, (u, w) => vv([3 + 34 * u ** 0.8 + (w - 0.5) * 22, yo + 14 + 150 * u + (w - 0.5) * 8, zm - 6 - 3 * Math.sin(u * 7)], [u * 170, w * 25]), { s })));
    L.push(new Bulto('tiraCintura', 0, 6, 4, (u, w) => ({ p: [(u - 0.5) * 22, yo + 2 + w * 22, zm - 9 - 5 * Math.sin(PI * u)], f: [u * 20, w * 25] }), { s: -1 }));
    abajo = y0 + ym; medir1 = { pecho: C.yp };
  } else {
    const y0 = C.yw + 2, l = M.largo, a = porMedio(C.H(C.yw) + 12, C.K(C.yw)); let al = 38;
    if (prenda === 'faldaElastico') { const q = r.rects[0], G = q.w - 20; falda(C, L, { ancho: () => G, largo: l, y0, nombre: q.id, n: 10, fr: 1, tope: 0.84, plano: (u, k) => [q.w / 2 + u * (q.w / 2 - 10), 40 + k * (q.h - 40)] }); }
    else if (prenda === 'faldaPisos') { let y = y0, base; r.alturas.forEach((al, i) => { const q = r.rects[i], G = (q.w - 20) * q.copias / 2, tope = [0.84, 0.66, 0.54][i], b0 = base; falda(C, L, { ancho: () => G, largo: al + 3, y0: y, base: b0, nombre: q.id, n: 10 + i * 5, fr: 1, tope, techo: 0.13, plano: (u, k) => [u * G / 2, k * q.h] }); base = Math.max(G * tope, b0 || 0) * 0.99; y += al - 3; }); }
    else if (prenda === 'circular') { const p = P('panelCircular'), R0 = r.radio, c = lado(p, 'cintura'), g1 = Math.atan2(c[c.length - 1][0], c[c.length - 1][1]); falda(C, L, { ancho: k => 2 * g1 * (R0 + l * k), largo: l, y0, nombre: p.id, n: g1 > 1 ? 13 : 7, tope: g1 > 1 ? 0.58 : 0.66, techo: g1 > 1 ? 0.1 : 0.17, plano: (u, k) => [Math.sin(u * g1) * (R0 + l * k), Math.cos(u * g1) * (R0 + l * k)] }); }
    else if (prenda === 'paletones') plisada(C, L, r, l, y0);
    else {
      faldaRecta(C, L, P('delantero'), P('trasero'), y0); al = 32;
    }
    const e = prenda === 'faldaElastico' || prenda === 'faldaPisos' || prenda === 'circular'; aro(L, r.rects.find(q => /pretina/.test(q.id))?.id || 'panelFalda', 0, a, a, y0 - al + 4, y0 + 5, 2, C.zc, 8, { frunce: e, bola: e ? 5 : 1.5 }); abajo = y0 + l; medir1 = { cintura: y0 - al / 2, cadera: C.yh };
  }
  // ---- busto de costura ----
  const cu = [], fb = torso(C, { nw: C.nw - 6, hx: C.hx - 9, drop: C.drop + 3, yU: C.yp, q: C.H(C.yp) / 2 - 3, b: porMedio(C.H(C.yp) - 8, C.K(C.yp)).b, wf: () => 1, wb: () => 1, bajo: y => porMedio(C.H(y) - 8, C.K(y)), cae: 60, metido: P('manga') ? 5 : 1.3 }); // con manga, el busto se mete en la sisa para no asomar en cuerpos muy anchos
  const fin = conPiernas ? C.yw - (prenda === 'pantalonVestir' ? 18 : 14) : Math.min(C.yh + (C.nino ? 45 : 70)), ini = 3;
  if (conPiernas) {
    const t = { yc: C.yc - 14, yf: C.yt, H: y => C.H(y) - 8, L: piernaDe(C) }, S1 = piernas(C, t);
    for (const s of [1, -1]) cu.push(new Bulto('', 5, 40, 60, (u, w) => { const p = S1(u, mez(Math.min(Math.max(fin, abajo - 70), C.yt - 10), C.yt, w)) /* solo lo que asoma: lo tapado se colaba por las costuras */; return { p: [p[0] * s, p[1], p[2]], f: [u * 300, w * 900], o: 0 }; }, { s: -s }));
  }
  { const fin = conPiernas ? C.yw - 6 : Math.min(C.yh + (C.nino ? 45 : 70)); // el busto también se ve arriba de un pantalón
    for (const s of [1, -1]) cu.push(new Bulto('', 5, 32, 70, (u, w) => { const y = mez(ini, fin, w), g = u; const p = fb.punto(g < 0.5 ? (y < C.yp ? fb.an(y).Q * g * 2 : 2 * g) : (y < C.yp ? fb.an(y).Q * (2 - 2 * g) : 2 - 2 * g), y, g >= 0.5); return { p: [p[0] * s, p[1], p[2]], f: [u * 300, y], o: u === 0 || u === 1 ? 'c' : 0 }; }, { s: -s, centro: 1 }));
    const R = C.M.cuello / 2 / PI - 2, al = C.nino ? 52 : 74; for (const s of [1, -1]) cu.push(new Bulto('', 5, 24, 16, (u, w) => { const y = mez(-al, 62, w), q = R * (1 + 0.42 * suave(y, 5, 62)), g = u * PI; return { p: [s * q * Math.sin(g), y, q * Math.cos(g) - 12 + (62 - y) * 0.07], f: [u * 200, y], o: u === 0 || u === 1 ? 'c' : 0 }; }, { s: -s, centro: 1 }));
    cu.push({ tapa: 1, y: -al, R, z: -3 + al * 0.07 });
  }
  const piso = conPiernas ? C.yt + 55 : Math.max(abajo + 90, C.yh + (C.nino ? 260 : 330)); cu.push({ palo: 1, y0: conPiernas ? C.yc - 30 : fin - 6, y1: piso, z: C.zc(C.yh), R: conPiernas ? 130 : 150 });
  // la cinta de medir, por fuera de la prenda
  const cinta = k => { const y = medir1[k]; if (y == null) return null; const ext = L.filter(b => b.v && !b.op.cinta && !/^(manga|puno|punoCamisa|cuello|capucha)$/.test(b.nombre)); const g = Array.from({ length: 72 }, () => 0); for (const b of ext) for (const q of b.v) if (Math.abs(q.p[1] - y) < 26) { const a = Math.atan2(q.p[0], q.p[2] - C.zc(y)), i = ((Math.round(a / (2 * PI) * 72) % 72) + 72) % 72; g[i] = Math.max(g[i], Math.hypot(q.p[0], q.p[2] - C.zc(y))); }
    const b = porMedio(C.H(y), C.K(y)); const g2 = g.map((x, i) => { const a = i / 72 * 2 * PI, e = 1 / Math.hypot(Math.sin(a) / b.a, Math.cos(a) / b.b); return Math.max(x, e); }), g3 = g2.map((x, i) => Math.max(x, (g2[(i + 1) % 72] + g2[(i + 71) % 72]) / 2) + 6); return { y, r: g3, zc: C.zc(y) }; };
  return { telas: L, cuerpo: cu, C, abajo, piso, arriba: conPiernas ? C.yw - (C.nino ? 90 : 150) : -80, desde: medir1, cinta, conPiernas };
}
const tablaL = P => y => tabla(P, y);

// ---- escena ----
const quieto = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
function lienzoTela(x, listo) { // un retazo exacto de la tela, en milímetros
  const { n, svg } = muestraTela(x), c = document.createElement('canvas'), k = Math.min(8, Math.max(1, Math.round(320 / n))), px = Math.min(512, Math.round(n * k)); c.width = c.height = px; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / n, 1 / n); t.anisotropy = 8;
  const im = new Image(); im.onload = () => { const g = c.getContext('2d'); g.fillStyle = '#ccc'; g.fillRect(0, 0, px, px); if (x.foto) { const l = Math.min(im.width, im.height); g.drawImage(im, (im.width - l) / 2, (im.height - l) / 2, l, l, 0, 0, px, px); } else g.drawImage(im, 0, 0, px, px); t.needsUpdate = true; listo(); }; im.src = svg; return t;
}
function trama(tipo) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), d = g.createImageData(64, 64); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const v = tipo === 'canale' ? 128 + 120 * Math.sin(x / 64 * 2 * PI * 4) : 128 + 60 * Math.sin((x + ((y >> 3) % 2) * 4) / 8 * 2 * PI) * Math.cos(y / 8 * 2 * PI) + Math.random() * 30, i = (y * 64 + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / (tipo === 'canale' ? 14 : 9), 1 / (tipo === 'canale' ? 14 : 9)); return t; }

export function crearProbador() {
  const gl = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }), lienzo = gl.domElement; lienzo.className = 'tresd'; lienzo.setAttribute('aria-hidden', 'true');
  gl.shadowMap.enabled = true; gl.shadowMap.type = 1 /* PCF */; gl.outputColorSpace = T.SRGBColorSpace;
  const es = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, 1, 400), gira = new T.Group(); es.add(gira);
  es.add(new T.HemisphereLight('#ffffff', '#b9ae9c', 1.45)); const sol = new T.DirectionalLight('#fff6e6', 2.15); sol.position.set(-14, 22, 26); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.bias = -0.0006; sol.shadow.intensity = 0.55; sol.shadow.radius = 5; sol.shadow.normalBias = 0.05; Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 5, far: 70 }); es.add(sol, sol.target); const relleno = new T.DirectionalLight('#dfe9ff', 0.7); relleno.position.set(18, 6, 10); es.add(relleno);
  const tr = trama(), ca = trama('canale'), S = T.DoubleSide;
  const mat = [new T.MeshStandardMaterial({ roughness: 0.92, side: S, bumpMap: tr, bumpScale: 0.5 }), new T.MeshStandardMaterial({ color: '#0B1220', roughness: 1, side: S, transparent: true, opacity: 0.62 }), new T.MeshStandardMaterial({ color: '#fffdf4', roughness: 1, side: S }), new T.MeshStandardMaterial({ roughness: 0.95, side: S, bumpMap: ca, bumpScale: 2.5 }), new T.MeshStandardMaterial({ color: '#f4efe2', roughness: 0.9, side: S }), new T.MeshStandardMaterial({ color: '#f3e6cc', roughness: 0.95, side: S, bumpMap: tr, bumpScale: 0.6 }), new T.MeshStandardMaterial({ color: '#0B1220', roughness: 1, side: S, transparent: true, opacity: 0.26 })];
  const madera = new T.MeshStandardMaterial({ color: '#a8713c', roughness: 0.55 }), metal = new T.MeshStandardMaterial({ color: '#3a3f45', roughness: 0.4, metalness: 0.5 }), nacar = new T.MeshStandardMaterial({ color: '#d8cfba', roughness: 0.35 }), amarilla = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6, side: S });
  const grupoT = new T.Group(), grupoC = new T.Group(), grupoM = new T.Group(); gira.add(grupoC, grupoT, grupoM); const E = 0.01;
  let tG = 0, nivel = 0, lentos = 0, tEnc = 0, act = null, mallas = [], abierto = 0, meta = 0, plano = null, ang = 0.42, vel = 0, tomado = false, marco = null, quiere = null, vivo = false, pend = false, tMov = 0, claveTela = '', clave = '', giraSolo = !quieto(), medidaK = null, mz = 0;
  const cintaTex = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#FFC629'; g.fillRect(0, 0, 1024, 64); g.fillStyle = '#17233C'; for (let i = 0; i < 100; i++) g.fillRect(i * 10.24, 0, 1.8, i % 10 === 0 ? 40 : i % 5 === 0 ? 28 : 17); g.font = '600 24px "Barlow Semi Condensed",sans-serif'; for (let i = 0; i < 10; i++) g.fillText(String(i || 10), i * 102.4 + 6, 60); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.anisotropy = 8; return t; })(); amarilla.map = cintaTex;

  const indices = b => { const r = [], w = b.nu + 1; for (let j = 0; j < b.nv; j++) for (let i = 0; i < b.nu; i++) { const a = j * w + i, q = a + w; (b.op.s ?? 1) > 0 ? r.push(a, q, a + 1, a + 1, q, q + 1) : r.push(a, a + 1, q, a + 1, q + 1, q); } return r; };
  function normales(g, b) { g.computeVertexNormals(); const n = g.attributes.normal; if (b.op.centro) b.v.forEach((q, i) => { if (q.o === 'c') { const y = n.getY(i), z = n.getZ(i), l = Math.hypot(y, z) || 1; n.setXYZ(i, 0, y / l, z / l); } }); n.needsUpdate = true; }
  const pos = b => { const a = new Float32Array(b.v.length * 3); b.v.forEach((q, i) => { a[i * 3] = q.p[0] * E; a[i * 3 + 1] = -q.p[1] * E; a[i * 3 + 2] = q.p[2] * E; }); return a; };
  function alDerecho(b) { // la cara de afuera debe mirar hacia afuera: de eso dependen la luz y las sombras
    const c = [0, 0, 0], w = b.nu + 1; for (const q of b.v) for (let i = 0; i < 3; i++) c[i] += q.p[i] / b.v.length; if (!/^(manga|puno|punoCamisa)$/.test(b.nombre)) { c[0] *= 0.6; c[2] = c[2] * 0.4 - 4; } let d = 0;
    for (let j = 0; j < b.nv; j++) for (let i = 0; i < b.nu; i++) { const A = b.v[j * w + i].p, B = b.v[(j + 1) * w + i].p, D = b.v[j * w + i + 1].p, u = [B[0] - A[0], A[1] - B[1], B[2] - A[2]], v = [D[0] - A[0], A[1] - D[1], D[2] - A[2]]; d += (u[1] * v[2] - u[2] * v[1]) * (A[0] - c[0]) - (u[2] * v[0] - u[0] * v[2]) * (A[1] - c[1]) + (u[0] * v[1] - u[1] * v[0]) * (A[2] - c[2]); }
    b.op.s = d >= 0 ? 1 : -1;
  }
  // La tela estampada no se ve al revés en la mitad que sale del doblez: si la malla quedó volteada, el dibujo corre para el otro lado
  const lado1 = b => { const I = indices(b); let s = 0; for (let k = 0; k < I.length; k += 3) { const [A, B, D] = [0, 1, 2].map(z => b.v[I[k + z]].f); s += (B[0] - A[0]) * (A[1] - D[1]) - (D[0] - A[0]) * (A[1] - B[1]); } return s < 0 ? -1 : 1; };
  function malla(b, m) { alDerecho(b); const g = new T.BufferGeometry(), p = pos(b), uv = new Float32Array(b.v.length * 2), vo = m === amarilla ? 1 : lado1(b); b.v.forEach((q, i) => { uv[i * 2] = q.f[0] * vo; uv[i * 2 + 1] = -q.f[1]; }); g.setAttribute('position', new T.BufferAttribute(p.slice(), 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(indices(b)); normales(g, b); const o = new T.Mesh(g, m); o.castShadow = !b.op.cinta; o.receiveShadow = true; o.frustumCulled = false; return { o, b, vo, meta: p, cur: p.slice(), base: null }; }
  const vaciar = g => { for (const c of [...g.children]) { c.geometry.dispose(); g.remove(c); } };
  function fijo(d) {
    if (d.boton) { const o = new T.Mesh(new T.CylinderGeometry(d.R * E, d.R * E, 2.6 * E, 24), nacar), u = new T.Vector3(d.u[0], -d.u[1], d.u[2]).normalize(), w = new T.Vector3(d.w[0], -d.w[1], d.w[2]).normalize(), n = u.clone().cross(w).normalize(); if (n.z < 0) n.negate(); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), n); o.position.set(d.p[0] * E, -d.p[1] * E, d.p[2] * E); o.castShadow = true; return o; }
    if (d.tapa) { const o = new T.Mesh(new T.CylinderGeometry(d.R * E, d.R * E * 1.03, 13 * E, 40), madera); o.position.set(0, (-d.y + 5) * E, d.z * E); o.scale.z = d.k || 1; o.castShadow = true; return o; }
  }
  function poner(d) { // {prenda,r,m,o,tipo,v,tela}
    const n = construir(d.prenda, d.r, d.m, d.o, d.tipo, d.v), forma = n.telas.filter(b => b.v).map(b => b.v.length).join(), igual = act && forma === act.forma && d.prenda === act.prenda;
    const ct = JSON.stringify(d.tela).slice(0, 4000); if (ct !== claveTela) { claveTela = ct; mat[0].map?.dispose(); const t = lienzoTela(d.tela, pide); mat[0].map = mat[3].map = t; mat[0].needsUpdate = mat[3].needsUpdate = true; mat[2].color.set(d.tela.c === 6 && d.tela.d === 'lisa' ? '#b9b2a0' : '#fffdf4'); }
    if (igual) n.telas.filter(b => b.v).forEach((b, i) => { mallas[i].b = b; mallas[i].meta = pos(b); const uv = mallas[i].o.geometry.attributes.uv; b.v.forEach((q, j) => uv.setXY(j, q.f[0] * mallas[i].vo, -q.f[1])); uv.needsUpdate = true; });
    else { vaciar(grupoT); mallas = n.telas.filter(b => b.v).map(b => malla(b, mat[b.tela])); mallas.forEach(x => grupoT.add(x.o)); }
    grupoT.children.filter(c => c.userData.fijo).forEach(c => { c.geometry.dispose(); grupoT.remove(c); });
    n.telas.filter(b => !b.v).forEach(b => { const o = fijo(b); o.userData.fijo = 1; o.visible = abierto === 0; grupoT.add(o); });
    vaciar(grupoC); for (const b of n.cuerpo) { if (b.v) grupoC.add(malla(b, mat[5]).o); else if (b.palo) { const h = b.y1 - b.y0, p = new T.Mesh(new T.CylinderGeometry(9 * E, 9 * E, h * E, 20), metal); p.position.set(0, -(b.y0 + h / 2) * E, b.z * E); const q = new T.Mesh(new T.CylinderGeometry(b.R * E, (b.R + 8) * E, 16 * E, 56), madera); q.position.set(0, -b.y1 * E, b.z * E); p.castShadow = q.castShadow = q.receiveShadow = true; grupoC.add(p, q); } else grupoC.add(fijo(b)); }
    act = { ...n, forma, prenda: d.prenda, m: d.m }; const cl = d.prenda + d.tipo; if (cl !== clave) { clave = cl; marco = null; mallas.forEach(x => { x.cur = x.meta.slice(); }); }
    if (marco) { clearTimeout(tEnc); tEnc = setTimeout(() => { if (act) { encuadrar(); pide(); } }, 900); } else encuadrar(true); medida(medidaK); if (abierto) suelta(); tMov = 1; pide(); // la vista espera quieta mientras se mueve la cinta, para que se note el cambio
  }
  function encuadrar(ya) { // se deja aire arriba y abajo; al soltar la cinta la vista se acomoda
    const a = act.conPiernas ? act.C.yw - 75 : Math.min(act.arriba, 0) - 25, b = Math.max(act.piso + 12, act.abajo + 40), foco = act.conPiernas ? [a, act.abajo + 35] : [a + 12, act.abajo + 32]; quiere = { y: -(foco[0] + foco[1]) / 2 * E, h: (foco[1] - foco[0]) * E, w: 0 };
    let x = 0; for (const m of mallas) for (let i = 0; i < m.meta.length; i += 9) x = Math.max(x, Math.abs(m.meta[i])); quiere.w = x * 2.15; if (ya) marco = { ...quiere };
  }
  function medida(k) {
    medidaK = k; vaciar(grupoM); if (!act || !k || abierto) return pide(); const c = act.cinta(k); if (c) {
      const b = new Bulto('', 0, 144, 1, (u, w) => { const i = u * 72, j = Math.floor(i) % 72, f = i - Math.floor(i), R = mez(c.r[j], c.r[(j + 1) % 72], f), a = u * 2 * PI; return { p: [R * Math.sin(a), c.y + (w - 0.5) * 17, R * Math.cos(a) + c.zc], f: [u * (act.m[k] || 90) / 10, w] }; }, { s: -1 }); const x = malla(b, amarilla), uv = x.o.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 + uv.getY(i)); grupoM.add(x.o);
    } else if (k === 'largo') { // una cinta que cuelga hasta el ruedo
      let X = 0; for (const m of mallas) for (let i = 0; i < m.meta.length; i += 3) X = Math.max(X, m.meta[i]); const y1 = act.abajo, y0 = y1 - act.m.largo * 10, xx = X / E + 26; const b = new Bulto('', 0, 40, 1, (u, w) => ({ p: [xx + (w - 0.5) * 17, mez(y0, y1, u), 0], f: [u * act.m.largo / 10, w] }), { s: 1 }), x = malla(b, amarilla), uv = x.o.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 + uv.getY(i)); grupoM.add(x.o);
    } pide();
  }
  // lugar de cada punto cuando la prenda ya está abierta sobre la mesa
  function aplanar() {
    const L = plano.L, r = lienzo.getBoundingClientRect(), k = Math.min(r.width / plano.W, r.height / plano.H), d = camD(), alto = 2 * d * Math.tan(cam.fov * PI / 360), px = alto / r.height;
    for (const m of mallas) { const partes = L.filter(z => z.p?.de === m.b.nombre), i0 = L.find(z => (z.p?.id || z.q?.id) === m.b.nombre) || partes[0], cual = q => { if (partes.length < 2) return i0; const [a, b] = partes[0].p.linea, s = Math.sign((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])); return partes.find(z => z.p.signo === s) || i0; }; m.base = new Float32Array(m.meta.length); m.fuera = !i0; m.b.v.forEach((q, j) => { const i = cual(q.f), c0 = i?.p?.caja; if (!i) { m.base.set([m.meta[j * 3], m.meta[j * 3 + 1] - 6, m.meta[j * 3 + 2]], j * 3); return; } const x = i.x + plano.dx + (c0 ? q.f[0] - c0.x0 : lim(q.f[0], 0, i.w)), y = i.y + (c0 ? q.f[1] - c0.y0 : lim(q.f[1], 0, i.h)); m.base.set([(x - plano.W / 2) * k * px, marco.y - (y - plano.H / 2) * k * px, 0.02 + mallas.indexOf(m) * 0.003], j * 3); }); }
  }
  let luego = null;
  const suelta = () => mallas.forEach(m => { m.base = null; });
  function abrir(p, f) { plano = p; meta = 1; luego = f; suelta(); vaciar(grupoM); if (quieto()) abierto = 1; pide(); } // la prenda se abre y queda como molde
  function armar(p) { plano = p; meta = 0; luego = () => medida(medidaK); suelta(); vaciar(grupoM); abierto = quieto() ? 0 : 1; pide(); } // las piezas se vuelven prenda
  const camD = () => { const r = lienzo.clientWidth / Math.max(1, lienzo.clientHeight), v = marco.h / (2 * Math.tan(cam.fov * PI / 360)), h = marco.w / r / (2 * Math.tan(cam.fov * PI / 360)); return Math.max(v, h) * 1.03; };
  const facil = x => x < 0.5 ? 4 * x * x * x : 1 - (2 - 2 * x) ** 3 / 2;
  let antes = 0;
  function cuadro(t) {
    pend = false; if (!lienzo.isConnected || !act) { vivo = false; return; } const dt = Math.min(0.05, (t - antes) / 1000 || 0.016); antes = t; let sigue = false;
    const w = lienzo.clientWidth, h = lienzo.clientHeight, dpr = Math.min(devicePixelRatio || 1, [2, 1.25, 1][nivel]); if (!w || !h) return; if (lienzo.width !== Math.round(w * dpr) || lienzo.height !== Math.round(h * dpr)) { gl.setPixelRatio(dpr); gl.setSize(w, h, false); cam.aspect = w / h; mallas.forEach(m => { m.base = null; }); }
    if (!tomado) for (const k of ['y', 'h', 'w']) { const d = quiere[k] - marco[k]; if (Math.abs(d) > 0.004) { marco[k] += d * Math.min(1, dt * 5); sigue = true; } else marco[k] = quiere[k]; }
    if (abierto !== meta) { abierto = meta > abierto ? Math.min(1, abierto + dt / 1.5) : Math.max(0, abierto - dt / 1.1); sigue = true; }
    const k = facil(abierto); if (abierto && plano && !mallas[0].base) aplanar();
    let mueve = tMov > 0 || abierto !== meta || (abierto > 0 && abierto < 1) || cuadro.k !== k; cuadro.k = k;
    if (mueve) {
      let resto = 0; for (const m of mallas) { const c = m.cur, g = m.meta, a = m.o.geometry.attributes.position, z = a.array; for (let i = 0; i < c.length; i++) { const d = g[i] - c[i]; if (Math.abs(d) > 0.0008) { c[i] += d * Math.min(1, dt * 14); resto = 1; } else c[i] = g[i]; }
        if (k && m.base) { const lift = Math.sin(PI * k) * 1.2, b = m.base; for (let i = 0; i < c.length; i += 3) { const e = facil(lim(k * 1.35 - 0.35 * lim(-c[i + 1] / (act.abajo * E)))); z[i] = c[i] + (b[i] - c[i]) * e; z[i + 1] = c[i + 1] + (b[i + 1] - c[i + 1]) * e; z[i + 2] = c[i + 2] + (b[i + 2] - c[i + 2]) * e + lift; } m.o.visible = !m.fuera || k < 0.25; }
        else { z.set(c); m.o.visible = true; }
        a.needsUpdate = true; normales(m.o.geometry, m.b); }
      if (!k) tMov = resto; sigue ||= !!resto; grupoT.children.forEach(c => { if (c.userData.fijo) c.visible = k === 0; }); grupoC.visible = k < 0.55; grupoC.position.y = -k * 16; grupoM.visible = k === 0;
    }
    // se mece unos segundos y se queda quieta: no gasta batería
    if (giraSolo && !tomado && !abierto) { tG += dt; ang = 0.42 * Math.cos(tG * 0.7) + 0.62 * Math.sin(tG * 0.7) * Math.max(0, 1 - tG / 9); if (tG > 9) giraSolo = false; sigue = true; } else if (Math.abs(vel) > 0.01 && !tomado) { ang += vel * dt; vel *= 1 - dt * 3; sigue = true; }
    ang = ((ang + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; gira.rotation.y = ang * (1 - k);
    const d = camD(), el = 0.07 * (1 - k); cam.position.set(0, marco.y + d * Math.sin(el), d * Math.cos(el)); cam.lookAt(0, marco.y, 0); cam.updateProjectionMatrix(); sol.target.position.set(0, marco.y, 0); sol.position.set(-14, marco.y + 20, 24); const z = Math.max(marco.h, marco.w) * 0.62 + 1; if (Math.abs(z - mz) > 0.2) { mz = z; Object.assign(sol.shadow.camera, { left: -z, right: z, top: z, bottom: -z }); sol.shadow.camera.updateProjectionMatrix(); }
    const t0 = performance.now(); gl.render(es, cam); if (sigue && nivel < 2) { lentos = Math.max(dt >= 0.05 ? 1 : 0, (performance.now() - t0) > 28 ? 1 : 0) ? lentos + 1 : Math.max(0, lentos - 1); if (lentos > 6) { nivel++; lentos = 0; gl.shadowMap.enabled = nivel < 1; mat.forEach(m => { m.needsUpdate = true; }); if (nivel === 2) giraSolo = false; } } if (abierto === meta && luego) { const f = luego; luego = null; f(); }
    if (sigue) pide();
  }
  function pide() { if (!pend) { pend = true; requestAnimationFrame(cuadro); } }
  let x0 = 0, tx = 0, rec = 0; lienzo.addEventListener('click', e => { if (rec > 8) e.stopPropagation(); }); lienzo.onpointerdown = e => { rec = 0; if (abierto) return; tomado = true; giraSolo = false; vel = 0; x0 = e.clientX; tx = e.timeStamp; lienzo.setPointerCapture(e.pointerId); };
  lienzo.onpointermove = e => { if (!tomado) return; const d = (e.clientX - x0) / lienzo.clientWidth * 4.2, dt = Math.max(1, e.timeStamp - tx) / 1000; ang += d; rec += Math.abs(e.clientX - x0); vel = lim(d / dt, -6, 6); x0 = e.clientX; tx = e.timeStamp; pide(); };
  lienzo.onpointerup = lienzo.onpointercancel = () => { tomado = false; pide(); };
  new ResizeObserver(pide).observe(lienzo); document.fonts?.ready.then(() => { cintaTex.needsUpdate = true; pide(); });
  return { lienzo, poner, abrir, medida, pide, girar: a => { ang = a; giraSolo = false; vel = 0; pide(); }, solo: b => { giraSolo = b && !quieto() && nivel < 2; tG = 0; pide(); }, frente: () => { if (Math.abs(ang) > 0.9) { ang = 0.42; pide(); } }, armar, foto: () => { cuadro(antes + 16); return lienzo.toDataURL('image/webp', 0.86); }, cierra: () => { abierto = meta = 0; plano = luego = null; suelta(); tMov = 1; pide(); } };
}
