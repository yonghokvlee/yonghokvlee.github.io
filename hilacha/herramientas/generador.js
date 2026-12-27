// Inventa nudos y solo entrega los que el estudio exacto puede resolver sin ayudas.
// Lo usan la herramienta que hace la campaña y la app, para los nudos sin fin.
import { ANCHO, ALTO, PASO, curva, preparar, estudiar, reposo, tope, valores } from '../www/js/nucleo.js';

const GROSOR = 13;
export function azar(sem) { let a = sem >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/** Un hilo: caminata suave con vueltas amplias que no se sale de la tela. */
export function trazo(r, largo) {
  const M = 24, cx = ANCHO / 2, cy = ALTO / 2;
  let x = M + r() * (ANCHO - 2 * M), y = M + r() * (ALTO - 2 * M);
  let rumbo = Math.atan2(cy - y, cx - x) + (r() - 0.5) * 2.4, giro = 0, meta = 0;
  const q = [x, y];
  for (let s = 0; s < largo; s += 4) {
    if (s % 60 === 0) meta = (r() - 0.5) * 2 * (r() < 0.25 ? 1 / 27 : 1 / 60);
    giro += (meta - giro) * 0.16;
    let g = giro;
    const px = x + Math.cos(rumbo) * 34, py = y + Math.sin(rumbo) * 34;
    if (px < M || px > ANCHO - M || py < M || py > ALTO - M) {
      const d = Math.atan2(Math.sin(Math.atan2(cy - y, cx - x) - rumbo), Math.cos(Math.atan2(cy - y, cx - x) - rumbo));
      g = Math.sign(d) / 24;
    }
    rumbo += g * 4; x += Math.cos(rumbo) * 4; y += Math.sin(rumbo) * 4;
    if (x < 14 || y < 14 || x > ANCHO - 14 || y > ALTO - 14) return null;
    if ((s / 4 + 1) % 7 === 0) q.push(x, y);
  }
  return q.map(Math.round);
}

export const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
/** Cruces entre dos curvas, o null si se leen mal (rozan, cruzan de lado o muy juntos). */
export function cruces(A, B, mismo) {
  const sal = [];
  for (let i = 0; i < A.length - 1; i++) for (let j = mismo ? i + 6 : 0; j < B.length - 1; j++) {
    if (d2(A[i], B[j]) > 80) continue;
    const [ax, ay] = A[i], [bx, by] = B[j], ux = A[i + 1][0] - ax, uy = A[i + 1][1] - ay, vx = B[j + 1][0] - bx, vy = B[j + 1][1] - by;
    const den = ux * vy - uy * vx; if (Math.abs(den) < 1e-9) continue;
    const t = ((bx - ax) * vy - (by - ay) * vx) / den, w = ((bx - ax) * uy - (by - ay) * ux) / den;
    if (t < 0 || t >= 1 || w < 0 || w >= 1) continue;
    if (Math.abs(den) / (PASO * PASO) < 0.62) return null;
    sal.push({ sa: (i + t) * PASO, sb: (j + w) * PASO, p: [ax + ux * t, ay + uy * t] });
  }
  const lejos = (GROSOR + 5) ** 2;
  for (let i = 0; i < A.length; i++) for (let j = mismo ? i + 12 : 0; j < B.length; j++) {
    if (d2(A[i], B[j]) >= lejos) continue;
    if (!sal.some((c) => Math.abs(c.sa - i * PASO) < 30 && Math.abs(c.sb - j * PASO) < 30)) return null;
  }
  return sal;
}

export function geometria(r, n, lmin, lmax, largo = 0) {
  const hs = [], xs = [];
  for (let intento = 0; hs.length < n && intento < n * 260 + (largo ? 1500 : 0); intento++) {
    const gran = largo && hs.length === 0; // el hilo gigante va primero y los demás se enredan en él
    const q = trazo(r, gran ? largo : lmin + r() * (lmax - lmin)); if (!q) continue;
    const pts = curva(q), L = (pts.length - 1) * PASO, id = hs.length;
    const nuevos = [];
    const propio = cruces(pts, pts, true);
    if (!propio || propio.length > (gran ? 6 : 1)) continue;
    if (gran && propio.some((c, i) => c.sa < 26 || propio.some((e, j) => j > i && d2(e.p, c.p) < 31 ** 2))) continue;
    for (const c of propio) nuevos.push({ a: id, b: id, ...c });
    let bien = true;
    for (let j = 0; j < hs.length && bien; j++) {
      const c = cruces(pts, hs[j].pts, false);
      if (!c || c.length > (largo && j === 0 ? 5 : 3)) bien = false; else for (const k of c) nuevos.push({ a: id, b: j, ...k });
    }
    if (!bien || (id > 0 && !nuevos.some((c) => c.a !== c.b))) continue;
    const todos = [...xs, ...nuevos];
    // Los cruces no se amontonan y las puntas quedan a la vista.
    for (const c of nuevos) {
      const LB = c.b === id ? L : (hs[c.b].pts.length - 1) * PASO;
      if (c.sa < 26 || c.sb < 26 || c.sa > L - 22 || c.sb > LB - 22) bien = false;
      for (const e of todos) if (e !== c && d2(e.p, c.p) < 31 ** 2) bien = false;
    }
    const puntas = hs.flatMap((h) => [h.pts[0], h.pts.at(-1)]);
    for (const e of [pts[0], pts.at(-1)]) if (puntas.some((p) => d2(p, e) < 34 ** 2)) bien = false;
    if (d2(pts[0], pts.at(-1)) < 34 ** 2) bien = false;
    if (!bien) continue;
    hs.push({ q, pts }); xs.push(...nuevos);
  }
  return hs.length === n ? { hs, xs } : null;
}

export function armar(g, col, sobre, k) {
  return { k, t: g.hs.map((h, i) => [col[i], h.q]), x: g.xs.map((c, i) => (c.a === c.b || sobre[i] ? [c.a, Math.round(c.sa), c.b, Math.round(c.sb)] : [c.b, Math.round(c.sb), c.a, Math.round(c.sa)])) };
}

/** Cuántas veces se traba y se suelta solo un hilo si se sigue una buena solución. */
export function cadena(n) {
  let mejor = 0;
  const est = estudiar(n); let m = 0, jal = [];
  while (est.ver(m).sig.length) {
    const k = est.ver(m).sig[0]; m |= 1 << k;
    for (const h of n.hilos.filter((h) => h.color === n.colores[k])) {
      const antes = reposo(n, jal); jal = [...jal, h.id]; const des = reposo(n, jal);
      mejor = Math.max(mejor, des.filter((v, i) => i !== h.id && v > antes[i]).length);
    }
  }
  return mejor;
}

/**
 * Probabilidad de terminar sin deshacer para alguien que abre el color que más parece salir,
 * con dudas. Mide lo que cuesta el nudo a una persona, no a una computadora.
 */
export function humano(n, est, seguridad = 5) {
  const C = n.colores, de = C.map((c) => n.hilos.filter((h) => h.color === c)), memo = new Map();
  const ver = (m) => {
    if (memo.has(m)) return memo.get(m);
    let v; const e = est.ver(m);
    if (m === (1 << C.length) - 1) v = e.gana ? 1 : 0; else if (!e.gana) v = 0;
    else {
      const op = C.map((_, k) => k).filter((k) => !(m >> k & 1)).map((k) => {
        const pos = reposo(n, C.flatMap((_, j) => ((m | 1 << k) >> j & 1 ? de[j].map((h) => h.id) : [])));
        return { k, w: Math.exp(seguridad * de[k].reduce((a, h) => a + pos[h.id], 0) / de[k].reduce((a, h) => a + h.largo, 0)) };
      });
      const tot = op.reduce((a, o) => a + o.w, 0);
      v = op.reduce((a, o) => a + o.w * ver(m | 1 << o.k), 0) / tot;
    }
    memo.set(m, v); return v;
  };
  return ver(0);
}

/** Busca encima/debajo y colores hasta acercarse a la dificultad pedida. */
export function nudo(sem, { hilos, colores, carretes, lmin = 170, lmax = 360, meta, alfileres = 0, largo = 0, suelta = 1 }) {
  const r = azar(sem); let mejor = null, hechas = 0;
  for (let vuelta = 0; vuelta < 60; vuelta++) {
    const g = geometria(r, hilos, lmin, lmax, largo); if (!g) continue;
    if (g.xs.filter((c) => c.a !== c.b).length < Math.max(1, Math.floor(hilos * (hilos > 6 && hilos < 10 ? 1.3 : 1.1)) - (hilos < 4 ? 1 : 0))) continue;
    const col = g.hs.map((_, i) => (i < colores ? i : Math.floor(r() * colores)));
    const sobre = g.xs.map(() => r() < 0.5);
    let pines = [];
    const nota = (c, s, p) => {
      const nv = { ...armar(g, c, s, carretes), ...(p.length ? { p } : {}) }, n = preparar(nv), e = estudiar(n);
      if (!e.gana) return { v: 9, nv };
      const jal1 = n.hilos.filter((h) => reposo(n, [h.id])[h.id] >= h.largo).length;
      const hum = humano(n, e); let v = Math.abs(hum - meta) * 2.2;
      if (hilos > 4) v += jal1 > hilos * 0.45 ? 0.4 : 0;
      if (jal1 < 1) v += 0.4;
      const cad = cadena(n); v += hilos > 4 ? Math.max(0, suelta - cad) * 0.2 : 0; // que un jalón suelte varios de un golpe
      return { v, nv, azar: e.azar, hum, libres: jal1, cadena: cad };
    };
    const pin = () => { const i = Math.floor(r() * hilos), L = (g.hs[i].pts.length - 1) * PASO; let c = Math.floor(r() * colores); if (c === col[i]) c = (c + 1) % colores;
      for (let t = 0; t < 20; t++) { const s = Math.round(30 + r() * (L - 60)); if (g.xs.every((x) => (x.a !== i || Math.abs(x.sa - s) > 26) && (x.b !== i || Math.abs(x.sb - s) > 26))) return [i, s, c]; } return null; };
    if (alfileres) { pines = Array.from({ length: alfileres }, pin); if (pines.includes(null) || new Set(pines.map((p) => p[0])).size < alfileres) continue; }
    let act = nota(col, sobre, pines);
    for (let paso = 0; paso < (hilos > 9 ? 110 : 200) && act.v > 0.12; paso++) {
      const c2 = [...col], s2 = [...sobre];
      if (r() < 0.3 && hilos > colores) { const a = Math.floor(r() * hilos), b = Math.floor(r() * hilos); [c2[a], c2[b]] = [c2[b], c2[a]]; }
      else { const a = Math.floor(r() * s2.length); s2[a] = !s2[a]; }
      if (pines.some(([i, , c]) => c2[i] === c)) continue;
      const o = nota(c2, s2, pines);
      if (o.v <= act.v) { act = o; col.splice(0, hilos, ...c2); sobre.splice(0, sobre.length, ...s2); }
    }
    if (act.v < 0.25) return act;
    if (!mejor || act.v < mejor.v) mejor = act;
    if (++hechas >= (hilos > 9 ? 3 : 8)) break;
  }
  return mejor && mejor.v < 0.7 ? mejor : null;
}

/** Plan de la campaña: sube, da un respiro, vuelve a subir. */
export function plan(i) {
  if (i === 2) return { hilos: 4, colores: 3, carretes: 2, lmin: 220, lmax: 340, meta: 0.9 };
  // Sube despacio: casi todo sale solo hasta el 10, y las olas crecen poco a poco hasta el 125.
  const t = Math.min(1, i / 170), ola = Math.min(1, 0.04 + i / 130), fase = i % 10;
  const pico = [0.1, 0.25, 0.5, 0.2, 0.55, 0.75, 0.3, 0.65, 1, 0.45][fase] * ola;
  const colores = Math.min(i < 300 ? 8 : 7, 3 + Math.floor(t * 4.6 + pico * 1.7 + (i > 4 ? 1 : 0)));
  // La mesa se ve llena desde el nivel 4: muchos hilos de pocos colores, fáciles pero con mucho que soltar.
  const hilos = Math.min(i < 300 ? 11 : 10, Math.max(6 + Math.floor(Math.min(i - 3, 15) / 3), colores + 2 + Math.floor(t * 2 + pico * 1.8)));
  const carretes = colores <= 3 ? 2 : colores <= 5 && pico > 0.7 ? 2 : 3;
  const jefe = i >= 9 && fase === 9; // cada diez nudos, un hilo gigante que cruza todo
  return { hilos: jefe ? Math.min(9, hilos) : hilos, colores: jefe ? Math.min(6, colores) : colores, carretes, meta: 0.98 - 0.58 * pico, lmin: hilos > 9 ? 130 : 160, lmax: 380 - hilos * 11, suelta: Math.min(5, Math.floor(hilos * 0.45)), largo: jefe ? 760 + Math.floor(t * 260) : 0,
    gato: i >= 3 && (fase === 3 || fase === 6), alfileres: i >= 7 && (fase === 7 || fase === 1) ? 1 + (t > 0.6 ? 1 : 0) : 0 };
}

export function planDiario(i) {
  const w = i % 7; // sube de lunes a domingo
  return { hilos: 8 + (w >> 1), colores: 6 + (w > 3 ? 1 : 0), carretes: 3, meta: [0.8, 0.72, 0.66, 0.6, 0.55, 0.48, 0.4][w], lmax: 320, alfileres: w > 4 ? 1 : 0 };
}
/** Acuesta al gato sobre un hilo, en un lugar despejado, y vuelve a comprobar el nudo. */
function conGato(o, r, meta) {
  const n = preparar(o.nv), sitios = [];
  for (const h of n.hilos) for (let s = 48; s < h.largo - 44; s += 8) {
    const p = h.pts[s / PASO]; if (p[0] < 34 || p[0] > ANCHO - 34 || p[1] < 30) continue;
    if (n.hilos.every((k) => k.pts.every((q, j) => (k === h ? Math.abs(j * PASO - s) < 60 || d2(q, p) > 38 ** 2 : d2(q, p) > 33 ** 2)))) sitios.push([h.id, s]);
  }
  let mejor = null;
  for (let k = 0; k < 14 && sitios.length; k++) {
    const [i, s] = sitios[Math.floor(r() * sitios.length)], nv = { ...o.nv, g: [i, s, 2 + Math.floor(r() * Math.max(1, n.hilos.length * 0.5 - 1))] }, m = preparar(nv), e = estudiar(m); if (!e.gana) continue;
    const hum = humano(m, e), v = Math.abs(hum - meta); if (!mejor || v < mejor.v) mejor = { ...o, nv, hum, azar: e.azar, v };
  }
  return mejor && mejor.v < 0.35 ? mejor : null;
}

/** El tercero enseña los carretes: con dos para tres colores, se puede atascar. */
function leccion(nv) {
  const n = preparar(nv), e = estudiar(n); return e.azar < 1 && n.hilos.filter((h) => reposo(n, [h.id])[h.id] >= h.largo).length === 1;
}
/** El primer nudo está hecho a mano: cuatro hilos sujetos por uno solo. Al quitarlo salen los cuatro juntos. */
function primero() {
  const q = [[0, [318, 92, 262, 78, 204, 96, 146, 82, 92, 98, 40, 84]], [1, [326, 172, 268, 188, 208, 168, 150, 186, 96, 170, 36, 188]], [0, [316, 262, 260, 246, 202, 266, 144, 250, 90, 268, 42, 252]], [1, [324, 340, 264, 356, 206, 336, 148, 354, 94, 338, 38, 352]], [2, [234, 24, 222, 66, 238, 124, 220, 186, 240, 248, 222, 310, 236, 372, 214, 420]]];
  return aMano(q, 4, [0, 1, 2, 3]);
}
/** El segundo también: tres hilos bajo uno, y uno suelto. Quien jala primero el de encima aprende a dejarlo para el final. */
function segundo() {
  const q = [[0, [86, 346, 70, 290, 92, 232, 74, 172, 90, 112, 78, 54]], [1, [176, 52, 192, 110, 170, 170, 190, 232, 172, 292, 186, 348]], [0, [282, 348, 266, 290, 288, 232, 268, 172, 286, 112, 272, 54]], [2, [26, 214, 80, 196, 134, 214, 188, 194, 242, 212, 296, 196, 338, 206]], [1, [66, 412, 124, 398, 182, 414, 240, 398, 300, 410]]];
  return aMano(q, 3, [0, 1, 2]);
}
function aMano(q, encima, debajo) {
  const P = q.map((t) => curva(t[1])), x = []; for (const i of debajo) for (const c of cruces(P[encima], P[i], false)) x.push([encima, Math.round(c.sa), i, Math.round(c.sb)]);
  const nv = { k: 3, t: q, x, d: 1, h: 1 }, n = preparar(nv); return { ...nv, m: tope(n, estudiar(n)) };
}
/**
 * La meta del nivel: cuántos hilos hay que soltar de un jalón. Se prueba con alguien que casi siempre deja hilos
 * esperando pero no planea; se queda la más grande que esa persona logra al menos `facil` de las veces.
 */
export function metaDe(n, est, facil, sem = 1) {
  const r = azar(sem), T = tope(n, est); let m = Math.min(3, T);
  for (let g = m + 1; g <= Math.min(T, 8); g++) {
    let ok = 0; for (let q = 0; q < 60; q++) for (let jal = []; ;) {
      const v = valores(n, est, jal), k = Object.keys(v); if (!k.length) break; if (k.some((h) => v[h] >= g)) { ok++; break; }
      const z = k.filter((h) => v[h] === 0), u = z.length && r() < 0.7 ? z : k; jal = [...jal, +u[Math.floor(r() * u.length)]];
    }
    if (ok / 60 >= facil) m = g;
  }
  return m;
}
/** Qué tan seguido debe salir a la primera: muy seguido al empezar, con un pico en el último de cada diez. */
export const facilDe = (i) => (i < 8 ? 0.75 : i < 40 ? 0.62 : i < 120 ? 0.52 : 0.42) - (i > 8 && i % 10 === 9 ? 0.2 : i > 8 && i % 5 === 4 ? 0.1 : 0);
/** Prueba semillas hasta obtener un nudo que cumple. Mismo índice, mismo nudo. */
export function hacer(clase, i) {
  if (clase === 'c' && i < 2) return i ? segundo() : primero();
  const p = clase === 'c' ? plan(i) : planDiario(i), base = clase === 'c' ? 1000 + i * 101 : 9000000 + i * 131;
  // De varios nudos buenos se queda el que permite el golpe más grande. En el teléfono (nivel 300 en adelante) basta el primero.
  const quiere = clase === 'c' && i < 3 ? 3 : i < 8 && clase === 'c' ? 5 : i < 20 && clase === 'c' ? 6 : 7, tandas = clase === 'c' && i >= 300 ? 1 : 4; let mejor = null, van = 0;
  for (let s = 0; s < 60; s++) {
    let o = nudo(base + s * 7919, p); if (o && p.gato) o = conGato(o, azar(base + s), p.meta);
    if (o && (clase !== 'c' || i > 2 || leccion(o.nv))) {
      const n = preparar(o.nv), g = tope(n, estudiar(n)); if (!mejor || g > mejor.g) mejor = { g, nv: { ...o.nv, d: +o.azar.toFixed(3), h: +o.hum.toFixed(2) } };
      if (g >= quiere || ++van >= tandas) break;
    }
  }
  if (!mejor) return null; const n = preparar(mejor.nv); return { ...mejor.nv, m: metaDe(n, estudiar(n), clase === 'c' ? facilDe(i) : 0.5, base) };
}
