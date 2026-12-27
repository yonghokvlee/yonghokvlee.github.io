// Hace los niveles 21 a 200 y los de los vecinos con una curva escrita: el jalón grande crece y la dificultad sale del orden.
// Uso: node herramientas/campana.mjs [desde] [hasta] [vecinos]   (vecinos 0: esos no se tocan; reescribe www/js/niveles.js; los primeros 20 no se tocan)
import { writeFileSync } from 'node:fs'; import { cpus } from 'node:os'; import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { ANCHO, PASO, curva, ARCO, GLOBO, preparar, estudiar, reposo, salidos, valores, camino } from '../www/js/nucleo.js';
import { azar, trazo, cruces, armar, d2 } from './generador.js';

const entre = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
/** Cuándo llega cada regla: una cada quince niveles. */
export const LLEGA = { globo: 20, carrete: 35, lazo: 50, arco: 65, tijera: 100, ovillo: 130 };
/** La curva: cuántos hilos, de cuántos colores, qué jalón se pide y qué tan seguido sale con el método sencillo. */
export function curvaDe(i) {
  const t = (i - 20) / 80, fase = i % 5, fiesta = fase === 4, nuevas = Object.entries(LLEGA).filter(([, k]) => i >= k).map(([k]) => k), estrena = nuevas.find((k) => LLEGA[k] === i);
  const hilos = Math.round(entre(10, 12, t)) - (estrena ? 2 : 0), base = i < 35 ? 6 : i < 60 ? 7 : i < 85 ? 8 : 9; // más de doce hilos ya no se leen en un teléfono
  const m = Math.min(hilos - (i < 100 && i > 35 || fiesta ? 3 : 2), base - (estrena ? 1 : 0) + (fiesta ? 1 : fase === 0 ? -1 : 0)), facil = estrena ? 0.95 : fiesta ? 0.85 : entre(0.62, 0.34, t) - (i > 100 ? 0.06 * Math.min(1, (i - 100) / 100) : 0) + [0.12, 0, -0.06, -0.12][fase];
  // Tras el estreno, la regla nueva sale cuatro veces seguidas; luego se alternan y desde el 81 van de dos en dos.
  const r = azar(i * 31 + 7), ult = nuevas.at(-1), reglas = new Set(estrena || i - LLEGA[ult] < 4 ? [ult] : fase === 1 && i < 80 ? [] : [nuevas[Math.floor(r() * nuevas.length)]]);
  if (i >= 80 && fase !== 0) reglas.add(nuevas[Math.floor(r() * nuevas.length)]);
  if (reglas.has('ovillo') && reglas.has('lazo')) { reglas.delete('lazo'); reglas.add('tijera'); } // las dos mueven varios a la vez: juntas confunden
  return { regalo: i >= 100 && fase > 0 && !estrena, hilos, forma: dibujoDe(i), colores: i < 50 ? 4 : i < 80 ? 4 + (i % 2) : 5, m, facil, reglas: [...reglas], alfileres: !estrena && (i % 10 === 7 || i % 10 === 1) ? 1 : 0, gato: !estrena && (i % 10 === 3 || i % 10 === 6), estrena };
}
/** Alguien con método: junta los que se traban y deja para el final el que más suelta. */
export function metodo(n, est, r, m, veces = 24) {
  let bien = 0, tope = 0; for (let q = 0; q < veces; q++) for (let jal = [], mejor = 0; ;) {
    const v = valores(n, est, jal), k = Object.keys(v); tope = Math.max(tope, mejor); if (!k.length) break; const z = k.filter((h) => !v[h]);
    const x = z.length ? z[Math.floor(r() * z.length)] : k.reduce((a, b) => (v[b] > v[a] ? b : a)); mejor = Math.max(mejor, v[x]); tope = Math.max(tope, mejor); if (v[x] >= m) { bien++; break; } jal.push(+x);
  }
  return { p: bien / veces, tope };
}
/**
 * Dibujos del enredo: telar, corona, escalera, sol... Cada uno da los hilos ya puestos (con un poco de pulso),
 * para que cada mesa se reconozca de lejos. 'llena' es el montón al azar.
 */
const recta = (r, x0, y0, x1, y1, curva = 14) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(3, Math.round(L / 30)), k = (r() - 0.5) * 2 * curva, q = []; for (let i = 0; i <= n; i++) { const t = i / n, c = Math.sin(t * Math.PI) * k; q.push(x0 + (x1 - x0) * t - (y1 - y0) / L * c, y0 + (y1 - y0) * t + (x1 - x0) / L * c); } return q; };
const arco = (cx, cy, a, b, t0, t1) => { const q = [], n = Math.max(3, Math.round(Math.abs(t1 - t0) * (a + b) / 2 / 28)); for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n; q.push(cx + a * Math.cos(t), cy + b * Math.sin(t)); } return q; };
/** Tejido de `a` acostados y `b` parados en una caja; cada uno pasa por varios del otro lado. */
const tejido = (r, a, b, X, Y, An, Al, giro = 0, largo = 0.5) => {
  const q = [], c = Math.cos(giro), s = Math.sin(giro), gira = (v) => v.map((z, i) => (i % 2 ? Y + v[i - 1] * s + z * c : X + z * c - v[i + 1] * s));
  const tramo = (n) => { const k = Math.max(2, Math.round(n * (largo + r() * (1 - largo)))), e = Math.floor(r() * (n - k + 1)); return [e, e + k - 1]; }, en = (i, n, L) => (n < 2 ? 0 : (i / (n - 1) - 0.5) * L), j = () => (r() - 0.5) * 9;
  for (let i = 0; i < a; i++) { const [e, f] = tramo(b), y = en(i, a, Al); q.push(gira(recta(r, en(e, b, An) - 32 + j(), y + j(), en(f, b, An) + 32 + j(), y + j(), 8))); }
  for (let i = 0; i < b; i++) { const [e, f] = tramo(a), x = en(i, b, An); q.push(gira(recta(r, x + j(), en(e, a, Al) - 32 + j(), x + j(), en(f, a, Al) + 32 + j(), 8))); }
  return q;
};
export const DIBUJOS = {
  telar: (r, N) => tejido(r, Math.ceil(N / 2), N >> 1, 180, 220, 230, 290),
  rombos: (r, N) => tejido(r, Math.ceil(N / 2), N >> 1, 180, 220, 196, 196, Math.PI / 4, 0.55),
  corona: (r, N) => Array.from({ length: N }, (_, i) => { const t = i / N * 6.283, a = 118, b = 158, x = 180 + a * Math.cos(t), y = 220 + b * Math.sin(t), g = Math.atan2(b * Math.cos(t), -a * Math.sin(t)) + (i % 2 ? 0.62 : -0.62) + (r() - 0.5) * 0.2, L = 800 / N + r() * 14; return recta(r, x - Math.cos(g) * L, y - Math.sin(g) * L, x + Math.cos(g) * L, y + Math.sin(g) * L, 12); }),
  escalera: (r, N) => { const q = [], k = N - 4, ond = (f, m, y0, y1) => { const v = []; for (let y = y0; y <= y1; y += 26) v.push(m + 40 * Math.sin(y / 420 * 6.283 * 1.0 + f), y); return v; }; q.push(ond(0, 135, 24, 232), ond(0, 135, 262, 418), ond(3.14, 225, 24, 190), ond(3.14, 225, 220, 418)); for (let i = 0; i < k; i++) { const y = 48 + i * 344 / (k - 1), c = i % 3; q.push(recta(r, c === 1 ? 150 + r() * 14 : 34 + r() * 26, y + (r() - 0.5) * 12, c === 2 ? 214 - r() * 14 : 326 - r() * 26, y + (r() - 0.5) * 12, 9)); } return q; },
  sol: (r, N) => { const q = [], m = N >= 13 ? 5 : 4, f = r(); for (let i = 0; i < m; i++) { const t = (i + f) / m * 6.283, o = i % 2 ? 12 : -12; q.push(arco(180, 220, 98 + o, 120 + o, t - 0.2, t + 6.283 / m + 0.2)); } for (let i = 0; i < N - m; i++) { const t = (i + f * 0.7 + 0.3) / (N - m) * 6.283 + (r() - 0.5) * 0.12, d = t + 0.16; q.push(recta(r, 180 + 52 * Math.cos(d), 220 + 66 * Math.sin(d), 180 + 158 * Math.cos(t), 220 + 194 * Math.sin(t), 10)); } return q; },
  ventana: (r, N) => { const q = [], a = Math.ceil(N / 2), en = (i, n, L) => { const m = n >> 1, k = i < m ? i : n - 1 - i; return (i < m ? -1 : 1) * (L / 2 - k * 40); }, j = () => (r() - 0.5) * 10; for (let i = 0; i < a; i++) { const y = 220 + en(i, a, 330), c = Math.floor(r() * 3); q.push(recta(r, (c === 1 ? 120 : 26) + j(), y + j(), (c === 2 ? 240 : 334) + j(), y + j(), 8)); } for (let i = 0; i < N - a; i++) { const x = 180 + en(i, N - a, 240), c = Math.floor(r() * 3); q.push(recta(r, x + j(), (c === 1 ? 150 : 28) + j(), x + j(), (c === 2 ? 290 : 412) + j(), 8)); } return q; },
  espiga: (r, N) => { const q = [], k = N - 3, j = () => (r() - 0.5) * 8; for (const x of [84, 180, 276]) q.push(recta(r, x + j(), 26 + r() * 40, x + j(), 414 - r() * 40, 8)); for (let i = 0; i < k; i++) { const lado = i % 2, y = 84 + (i >> 1) * 290 / ((k + 1 >> 1) - 1), l = i % 4 > 1 ? 0 : 1; q.push(recta(r, lado ? 146 + l * 8 : 36, y + (lado ? 34 : -34) + j(), lado ? 324 : 214 - l * 8, y + (lado ? -34 : 34) + j(), 7)); } return q; },
  flor: (r, N) => { const f = r() * 6.283, K = Math.min(6, N); return Array.from({ length: K }, (_, i) => { const t = f + i / K * 6.283, a = t + Math.PI + 0.5; return arco(180 + 78 * Math.cos(t), 220 + 104 * Math.sin(t), 62, 70, a, a + 5.2 - r() * 0.5); }); },
  islas: (r, N) => { const k = N - 1 >> 1, a = Math.ceil(k / 2); return [...tejido(r, a, k - a, 108, 116, 100, 118, -0.2, 0.7), ...tejido(r, Math.ceil((N - 1 - k) / 2), N - 1 - k >> 1, 252, 324, 100, 118, 0.2, 0.7), recta(r, 78 + r() * 30, 196, 290 - r() * 30, 250, 30)]; },
};
/** Cuántos hilos forman el dibujo; los que falten hasta la cuenta se enredan al azar encima. */
const CAPAZ = { flor: 6, ventana: 12, espiga: 11, rombos: 8, corona: 12, sol: 11, escalera: 12, islas: 13, telar: 13 };
const ORDEN = ['llena', 'telar', 'corona', 'espiga', 'islas', 'flor', 'sol', 'rombos', 'escalera'];
export const dibujoDe = (i) => ORDEN[i % ORDEN.length];
/** Pone el dibujo hilo por hilo: cada uno se prueba con varios pulsos y, si no se lee, queda fuera (a lo más tres). */
function dibujada(r, n, forma) {
  const sep = 30 ** 2, pun = 31 ** 2, hs = [], xs = [], espejo = r() < 0.5; let faltan = 0;
  for (let k = 0; k < n; k++) {
    let va = null; otro: for (let t = 0; t < 70 && !va; t++) {
      const v = DIBUJOS[forma](r, n)[k], dx = (r() - 0.5) * t * 0.5, dy = (r() - 0.5) * t * 0.5, q = [];
      for (let i = 0; i < v.length; i += 2) { const x = (espejo ? ANCHO - v[i] : v[i]) + dx, y = v[i + 1] + dy; if (x < 14 || x > ANCHO - 14 || y < 14 || y > 426) { if (i && i < v.length - 2) continue otro; continue; } q.push([x, y]); }
      if (q.length < 4) continue; if (r() < 0.5) q.reverse(); const w = q.flat(), pts = curva(w), id = hs.length, L = (pts.length - 1) * PASO, a = pts[0], b = pts.at(-1); if (L < 80) continue;
      if (hs.some((h) => [h.pts[0], h.pts.at(-1)].some((c) => d2(a, c) < pun || d2(b, c) < pun))) continue; const nuevos = [];
      for (let j = 0; j < id; j++) { const c = cruces(pts, hs[j].pts, false); if (!c || c.length > 2) continue otro; const LB = (hs[j].pts.length - 1) * PASO; for (const x of c) { if (x.sa < 18 || x.sb < 18 || x.sa > L - 16 || x.sb > LB - 16 || xs.concat(nuevos).some((e) => d2(e.p, x.p) < sep)) continue otro; nuevos.push({ a: id, b: j, ...x }); } }
      va = { q: w, pts, nuevos };
    }
    if (va) { hs.push({ q: va.q, pts: va.pts }); xs.push(...va.nuevos); } else if (++faltan > 3) return null;
  }
  return { hs, xs };
}
/** Una mesa llena: de varios hilos que caben se queda el que cruza a más y tapa más hueco. Los largos van primero. */
export function mesa(r, n, forma = 'llena') {
  const base = forma !== 'llena' ? dibujada(r, forma === 'corona' ? Math.min(n, 12) & ~1 : Math.min(n, CAPAZ[forma]), forma) : null; if (forma !== 'llena' && !base) return null;
  const hs = base?.hs || [], xs = base?.xs || [], sep = 33 ** 2, pun = 35 ** 2; let atras = 0;
  for (let id = hs.length; id < n; id++) {
    let mejor = null, van = 0; const largo = id < 3 ? [230, 330] : id < 8 ? [150, 260] : [95, 200 - atras * 5];
    otro: for (let k = 0; k < 1100 && van < 12; k++) {
      const q = trazo(r, largo[0] + r() * (largo[1] - largo[0])); if (!q) continue; const a = [q[0], q[1]], b = [q.at(-2), q.at(-1)]; if (d2(a, b) < pun) continue;
      for (const h of hs) { const c = h.pts[0], d = h.pts.at(-1); if (d2(a, c) < pun || d2(a, d) < pun || d2(b, c) < pun || d2(b, d) < pun) continue otro; }
      const pts = curva(q), L = (pts.length - 1) * PASO, propio = cruces(pts, pts, true); if (!propio || propio.length) continue; const nuevos = [];
      for (let j = 0; j < hs.length; j++) { const c = cruces(pts, hs[j].pts, false); if (!c || c.length > 2) continue otro; for (const x of c) nuevos.push({ a: id, b: j, ...x }); }
      if (id && !nuevos.length) continue;
      for (const c of nuevos) { const LB = (hs[c.b].pts.length - 1) * PASO; if (c.sa < 24 || c.sb < 24 || c.sa > L - 20 || c.sb > LB - 20) continue otro; for (const e of xs) if (d2(e.p, c.p) < sep) continue otro; for (const e of nuevos) if (e !== c && d2(e.p, c.p) < sep) continue otro; }
      van++; const solo = pts.filter((z, j) => j % 4 === 0 && hs.every((h) => h.pts.every((w, m) => m % 4 || d2(z, w) > 1100))).length / (pts.length / 4), v = nuevos.length + r() * 0.6 + solo; if (!mejor || v > mejor.v) mejor = { v, q, pts, nuevos };
    }
    if (!mejor) { // no cabe otro: quita los dos últimos y prueba distinto
      if (atras++ > 14 || hs.length < 4) return null; id = hs.length - 2; hs.length = id; for (let k = xs.length; k--;) if (xs[k].a >= id) xs.splice(k, 1); id--; continue;
    }
    hs.push({ q: mejor.q, pts: mejor.pts }); xs.push(...mejor.nuevos);
  }
  if (hs.some((_, i) => !xs.some((x) => x.a === i || x.b === i))) return null; // un hilo suelto no enreda nada
  return { hs, xs };
}
/** Adornos de un nivel como círculos: [x, y, radio, hilos dueños]. */
function adornos(nv, n) {
  const p0 = reposo(n, []), en = (i, s) => n.hilos[i].pts[Math.min(n.hilos[i].pts.length - 1, Math.round(s / PASO))], c = [], fin = (i) => n.hilos[i].pts.at(-1);
  for (const i of n.globos) { const p = en(i, p0[i]); c.push([Math.max(24, Math.min(ANCHO - 24, p[0])), p[1] - 31, 22, i]); } if (nv.g) c.push([...en(nv.g[0], nv.g[1]), 27, nv.g[0]]); if (nv.c) c.push([...fin(nv.c[0]), 18, nv.c[0]]); if (nv.e !== undefined) c.push([...fin(nv.e), 16, nv.e]); if (nv.o !== undefined) c.push([...en(nv.o, 0), 17, nv.o]);
  for (const [a, b] of nv.l || []) { const p = en(a, 0), q = en(b, 0); c.push([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 18, a, b]); } for (const [i, s] of nv.p || []) c.push([...en(i, s), 14, i]);
  return c;
}
/** Adornos que se dibujarían uno sobre otro. */
export function encimados(nv, n = preparar(nv)) {
  const c = adornos(nv, n); let k = 0; for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) if (Math.hypot(c[i][0] - c[j][0], c[i][1] - c[j][1]) < (c[i][2] + c[j][2]) * 0.95) k++; return k;
}
/** Cruces y puntas de otros hilos que un adorno deja sin ver, y globos que se meten en el letrero de arriba. */
export function tapados(nv, n = preparar(nv)) {
  let k = 0; for (const [x, y, r, ...de] of adornos(nv, n)) {
    if (y - r < 2) k++; for (const [a, s] of nv.x) { const q = n.hilos[a].pts[Math.round(s / PASO)]; if (Math.hypot(q[0] - x, q[1] - y) < r + 5) k++; }
    for (const h of n.hilos) if (!de.includes(h.id)) for (const q of [h.pts[0], h.pts.at(-1)]) if (Math.hypot(q[0] - x, q[1] - y) < r + 6) k++;
  } return k;
}
const largoDe = (g, i) => (g.hs[i].pts.length - 1) * PASO;
function sitioAlfiler(r, g, i) { const L = largoDe(g, i); for (let t = 0; t < 30; t++) { const s = Math.round(30 + r() * (L - 60)); if (g.xs.every((x) => (x.a !== i || Math.abs(x.sa - s) > 26) && (x.b !== i || Math.abs(x.sb - s) > 26))) return s; } return null; }
/** Parejas cuyas puntas sueltas quedan cerca y sin nada en medio, para amarrarlas con un lazo. */
function parejas(g) {
  const sal = []; for (let a = 0; a < g.hs.length; a++) for (let b = a + 1; b < g.hs.length; b++) { const p = g.hs[a].pts[0], q = g.hs[b].pts[0], d = Math.sqrt(d2(p, q)); if (d < 34 || d > 92) continue;
    let libre = true; for (let k = 0; k <= 6 && libre; k++) { const u = k / 6, c = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; libre = g.hs.every((h, i) => h.pts.every((z, j) => (i === a || i === b) && j < 9 || d2(z, c) > 15 ** 2)); } if (libre) sal.push([a, b]); }
  return sal;
}
export function nudoGrande(sem, p, vueltas = 12) {
  const r = azar(sem); let mejor = null;
  for (let v = 0; v < vueltas; v++) {
    const g = mesa(r, p.hilos, p.forma); if (!g || g.xs.length < p.hilos * 0.95) continue;
    const N = p.hilos, pide = new Set(p.reglas), esp = {}; let libres = [...Array(N).keys()]; const saca = (f = () => true) => { const l = libres.filter(f); if (!l.length) return null; const i = l[Math.floor(r() * l.length)]; libres = libres.filter((k) => k !== i); return i; };
    if (pide.has('lazo')) { const l = parejas(g); if (!l.length) continue; esp.l = [l[Math.floor(r() * l.length)]]; libres = libres.filter((k) => !esp.l[0].includes(k)); }
    const globos = pide.has('globo') ? Array.from({ length: p.estrena ? 2 : 1 + (r() < 0.5) }, () => saca((i) => g.hs[i].pts[0][1] > 62)) : [], arcos = pide.has('arco') ? [saca()] : []; if (pide.has('carrete')) esp.e = saca((i) => largoDe(g, i) > 90);
    if (pide.has('tijera')) { const a = saca((i) => largoDe(g, i) > 90), b = saca((i) => largoDe(g, i) > 120); if (a === null || b === null) continue; esp.c = [a, b]; } if (pide.has('ovillo')) { const a = saca(); if (a === null) continue; esp.o = a; }
    const normales = [...Array(N).keys()].filter((i) => !globos.includes(i) && !arcos.includes(i)), col = Array(N).fill(0); normales.forEach((i, k) => { col[i] = k < p.colores ? k : Math.floor(r() * p.colores); }); for (const i of globos) col[i] = GLOBO; for (const i of arcos) col[i] = ARCO;
    const alt = g.hs.map(() => r()), sobre = g.xs.map((c) => alt[c.a] > alt[c.b]);
    let pines = null; if (p.alfileres) { const i = normales[Math.floor(r() * normales.length)], s = sitioAlfiler(r, g, i); if (s === null) continue; pines = [[i, s, (col[i] + 1) % p.colores]]; }
    let gato = null; if (p.gato) { const s = []; g.hs.forEach((h, i) => { if (globos.includes(i)) return; for (let q = 48; q < largoDe(g, i) - 44; q += 8) { const c = h.pts[q / PASO]; if (c[0] > 34 && c[0] < ANCHO - 34 && c[1] > 30 && g.hs.every((k, j) => k.pts.every((z, w) => (j === i ? Math.abs(w * PASO - q) < 60 || d2(z, c) > 38 ** 2 : d2(z, c) > 32 ** 2)))) s.push([i, q]); } }); if (!s.length) continue; const x = s[Math.floor(r() * s.length)]; gato = [...x, 2 + Math.floor(r() * 3)]; }
    const nota = (c, s) => {
      const nv = { ...armar(g, c, s, 3), ...(esp.l ? { l: esp.l } : {}), ...(esp.e !== undefined ? { e: esp.e } : {}), ...(esp.c ? { c: esp.c } : {}), ...(esp.o !== undefined ? { o: esp.o } : {}), ...(pines ? { p: pines } : {}), ...(gato ? { g: gato } : {}) }, n = preparar(nv), e = estudiar(n); if (n.ovillo && n.ovillo.van.length < 3) return { v: 99 };
      const p0 = reposo(n, []); if (!e.gana || salidos(n, p0) || globos.some((i) => p0[i] > n.hilos[i].largo * 0.75)) return { v: 99 };
      const q = metodo(n, e, azar(sem + 5), p.m, 16), sueltos = n.hilos.filter((h) => h.color !== GLOBO && valores(n, e, [])[h.id] > 0).length;
      let val = Math.max(0, p.m - q.tope) * 0.6 + (q.tope >= p.m ? Math.abs(q.p - p.facil) : 1) + (sueltos > N * 0.4 ? 0.3 : 0);
      // Que se lea: ningún color se adueña de la mesa y pocos cruces entre hilos del mismo color.
      const mas = Math.max(...n.colores.map((k) => c.filter((x) => x === k).length)), igual = g.xs.filter((x) => c[x.a] === c[x.b]).length / g.xs.length; val += Math.max(0, mas - Math.ceil(N / p.colores) - 1) * 0.25 + Math.max(0, igual - 0.07) * 3;
      val += encimados(nv, n) * 0.4 + tapados(nv, n) * 0.12; if (val < 0.6 && q.tope >= p.m && (camino(n, e, [], p.m)?.length || 9) < 4) val += 0.4; // ganar en dos toques no sabe a nada
      if (p.regalo && q.tope <= p.m) val += 0.14; // que se pueda juntar uno más, para el regalo
      if (val < 0.5 && esp.c) { const { c: _, ...sin } = nv, m = preparar(sin), f = estudiar(m); if (f.gana && metodo(m, f, azar(sem + 9), p.m, 10).tope >= p.m) val += 0.12; if (reposo(n, [esp.c[0]])[esp.c[0]] >= n.hilos[esp.c[0]].largo) val += 0.3; } // y las tijeras se ganan
      if (val < 0.5 && esp.e !== undefined) { const { e: _, ...sin } = nv, m = preparar(sin), f = estudiar(m); if (f.gana && metodo(m, f, azar(sem + 9), p.m, 10).tope >= p.m) val += 0.12; } // el carrete de regalo tiene que hacer falta
      return { v: val, nv, ...q };
    };
    let act = nota(col, sobre);
    for (let paso = 0, quieto = 0; paso < 260 && quieto < 90 && act.v > 0.1; paso++, quieto++) {
      const c2 = [...col], s2 = [...sobre];
      if (r() < 0.35) { const a = normales[Math.floor(r() * normales.length)], b = normales[Math.floor(r() * normales.length)]; if (r() < 0.5) [c2[a], c2[b]] = [c2[b], c2[a]]; else c2[a] = c2[b]; if (new Set(normales.map((i) => c2[i])).size < p.colores) continue; }
      else for (let k = 0; k < 1 + (r() < 0.3); k++) { const a = Math.floor(r() * s2.length); s2[a] = !s2[a]; }
      if (pines && c2[pines[0][0]] === pines[0][2]) continue;
      const o = nota(c2, s2); if (o.v < act.v) quieto = 0; if (o.v <= act.v) { act = o; col.splice(0, N, ...c2); sobre.splice(0, sobre.length, ...s2); }
    }
    if (act.v < 90 && (!mejor || act.v < mejor.v)) mejor = act; if (mejor?.v < 0.13) break;
  }
  if (!mejor) return null; const n = preparar(mejor.nv), e = estudiar(n);
  if (n.hilos.some((h, i) => reposo(n, n.hilos.map((q) => q.id))[i] < h.largo)) return null;
  let m = p.m; while (m > 3 && !camino(n, e, [], m)) m--; const b = m + (camino(n, e, [], m + 1) ? 1 : 0); return { ...mejor.nv, m, ...(b > m ? { b } : {}), f: +metodo(n, e, azar(3), m, 60).p.toFixed(2), v: mejor.v };
}
const vecinoDe = (i) => ({ hilos: 11, forma: dibujoDe(i + 4), colores: 4, m: 6, facil: [0.8, 0.7, 0.6, 0.55, 0.7, 0.5, 0.45][i % 7], reglas: [], alfileres: 0, gato: false });
export function hacer(clase, i) { const p = clase === 'c' ? curvaDe(i) : vecinoDe(i); let mejor = null; for (let s = 0; s < 6; s++) { if (s === 3) { if (mejor && mejor.m >= p.m && mejor.v < 0.3) break; p.forma = [0, 1, 2, 3].map((k) => ['llena', 'flor', 'espiga', 'corona', 'rombos'][(i * 2 + k) % 5]).find((f) => f !== dibujoDe(i) && f !== dibujoDe(i - 1) && f !== dibujoDe(i + 1)); } const o = nudoGrande((clase === 'c' ? 50000 : 900000) + i * 101 + s * 7919, p); if (o && (!mejor || o.v + (p.m - o.m) < mejor.v + (p.m - mejor.m))) mejor = o; if (mejor && mejor.v < 0.2 && mejor.m === p.m) break; } return mejor; }

if (!isMainThread) { for (const [c, i] of workerData) parentPort.postMessage([c, i, hacer(c, i)]); }
else if (process.argv[1].endsWith('campana.mjs')) {
  const viejo = await import('../www/js/niveles.js'), [a = 20, b = 200, D = 122] = process.argv.slice(2).map(Number), t0 = Date.now(), H = cpus().length, sal = { c: viejo.CAMPANA.slice(0, 200), d: D ? viejo.DIARIOS.slice(0, D) : viejo.DIARIOS };
  const tareas = [...Array(b - a).keys()].map((k) => ['c', a + k]).concat([...Array(D).keys()].map((k) => ['d', k])), malos = []; let van = 0;
  await Promise.all(Array.from({ length: H }, (_, k) => new Promise((si, no) => { const w = new Worker(new URL(import.meta.url), { workerData: tareas.filter((_, j) => j % H === k) }); w.on('message', ([c, i, nv]) => { if (++van % 20 === 0) console.error(van + '/' + tareas.length); if (!nv) malos.push(c + i); else { const p = c === 'c' ? curvaDe(i) : vecinoDe(i); if (nv.m < p.m || nv.v > 0.35) malos.push(`${c}${i}:${nv.m}/${p.m} ${nv.f}/${p.facil.toFixed(2)}`); delete nv.v; sal[c][i] = nv; } }); w.on('exit', si); w.on('error', no); })));
  console.log('flojos', malos.join(' '), `${((Date.now() - t0) / 1000).toFixed(0)}s`);
  const destino = process.env.SALE ? new URL('file://' + process.env.SALE) : new URL('../www/js/niveles.js', import.meta.url);
  writeFileSync(destino, `// Generado por herramientas/campana.mjs (los primeros 20, por genera.mjs). No editar a mano.\nexport const CAMPANA = ${JSON.stringify(sal.c)};\nexport const DIARIOS = ${JSON.stringify(sal.d)};\n`);
}
