// Genera nudos y solo guarda los que el estudio exacto puede resolver sin ayudas.
import { writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { ANCHO, ALTO, PASO, curva, preparar, estudiar, reposo } from '../www/js/nucleo.js';

const GROSOR = 13;
export function azar(sem) { let a = sem >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/** Un hilo: caminata suave con vueltas amplias que no se sale de la tela. */
function trazo(r, largo) {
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

const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
/** Cruces entre dos curvas, o null si se leen mal (rozan, cruzan de lado o muy juntos). */
function cruces(A, B, mismo) {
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

function geometria(r, n, lmin, lmax) {
  const hs = [], xs = [];
  for (let intento = 0; hs.length < n && intento < n * 260; intento++) {
    const q = trazo(r, lmin + r() * (lmax - lmin)); if (!q) continue;
    const pts = curva(q), L = (pts.length - 1) * PASO, id = hs.length;
    const nuevos = [];
    const propio = cruces(pts, pts, true);
    if (!propio || propio.length > 1) continue;
    for (const c of propio) nuevos.push({ a: id, b: id, ...c });
    let bien = true;
    for (let j = 0; j < hs.length && bien; j++) {
      const c = cruces(pts, hs[j].pts, false);
      if (!c || c.length > 3) bien = false; else for (const k of c) nuevos.push({ a: id, b: j, ...k });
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

function armar(g, col, sobre, k) {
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

/** Busca encima/debajo y colores hasta acercarse a la dificultad pedida. */
export function nudo(sem, { hilos, colores, carretes, lmin = 170, lmax = 360, meta, alfileres = 0 }) {
  const r = azar(sem);
  for (let vuelta = 0; vuelta < 60; vuelta++) {
    const g = geometria(r, hilos, lmin, lmax); if (!g) continue;
    if (g.xs.filter((c) => c.a !== c.b).length < Math.max(1, Math.floor(hilos * 1.1) - (hilos < 4 ? 1 : 0))) continue;
    const col = g.hs.map((_, i) => (i < colores ? i : Math.floor(r() * colores)));
    const sobre = g.xs.map(() => r() < 0.5);
    let pines = [];
    const nota = (c, s, p) => {
      const nv = { ...armar(g, c, s, carretes), ...(p.length ? { p } : {}) }, n = preparar(nv), e = estudiar(n);
      if (!e.gana) return { v: 9, nv };
      const jal1 = n.hilos.filter((h) => reposo(n, [h.id])[h.id] >= h.largo).length;
      let v = Math.abs(Math.log((e.azar + 0.004) / (meta + 0.004)));
      if (meta < 1) v += jal1 > hilos * 0.45 ? 0.5 : 0;
      if (jal1 < 1) v += 0.4;
      v += Math.max(0, 1 - cadena(n)) * (hilos > 4 ? 0.25 : 0);
      return { v, nv, azar: e.azar, libres: jal1, cadena: cadena(n) };
    };
    const pin = () => { const i = Math.floor(r() * hilos), L = (g.hs[i].pts.length - 1) * PASO; let c = Math.floor(r() * colores); if (c === col[i]) c = (c + 1) % colores;
      for (let t = 0; t < 20; t++) { const s = Math.round(30 + r() * (L - 60)); if (g.xs.every((x) => (x.a !== i || Math.abs(x.sa - s) > 26) && (x.b !== i || Math.abs(x.sb - s) > 26))) return [i, s, c]; } return null; };
    if (alfileres) { pines = Array.from({ length: alfileres }, pin); if (pines.includes(null) || new Set(pines.map((p) => p[0])).size < alfileres) continue; }
    let act = nota(col, sobre, pines);
    for (let paso = 0; paso < 260 && act.v > 0.08; paso++) {
      const c2 = [...col], s2 = [...sobre];
      if (r() < 0.3 && hilos > colores) { const a = Math.floor(r() * hilos), b = Math.floor(r() * hilos); [c2[a], c2[b]] = [c2[b], c2[a]]; }
      else { const a = Math.floor(r() * s2.length); s2[a] = !s2[a]; }
      if (pines.some(([i, , c]) => c2[i] === c)) continue;
      const o = nota(c2, s2, pines);
      if (o.v <= act.v) { act = o; col.splice(0, hilos, ...c2); sobre.splice(0, sobre.length, ...s2); }
    }
    if (act.v < 0.3) return act;
  }
  return null;
}

/** Plan de la campaña: sube, da un respiro, vuelve a subir. */
export function plan(i) {
  if (i === 0) return { hilos: 2, colores: 2, carretes: 2, lmin: 200, lmax: 300, meta: 1 };
  if (i === 1) return { hilos: 3, colores: 3, carretes: 2, lmin: 240, lmax: 360, meta: 0.67 };
  if (i === 2) return { hilos: 4, colores: 3, carretes: 2, lmin: 220, lmax: 360, meta: 0.67 };
  const t = Math.min(1, i / 90), fase = i % 10;
  const pico = [0, .2, .45, .1, .5, .75, .25, .6, 1, .05][fase];
  const colores = Math.min(8, 3 + Math.floor(t * 3.2 + pico * 2.2));
  const hilos = Math.min(13, colores + 1 + Math.floor(t * 3 + pico * 2));
  const carretes = colores <= 4 ? 2 : colores <= 6 ? (pico > 0.7 && t > 0.3 ? 2 : 3) : (t > 0.6 && pico > 0.9 ? 2 : 3);
  const meta = Math.max(0.02, (0.7 - 0.35 * t) * (1 - 0.8 * pico));
  return { hilos, colores, carretes, meta, lmax: 380 - hilos * 6, alfileres: i >= 20 && fase % 3 === 2 ? 1 + (t > 0.5 ? 1 : 0) : 0 };
}

export function planDiario(i) {
  const w = i % 7; // sube de lunes a domingo
  return { hilos: 8 + (w >> 1), colores: 6 + (w > 3 ? 1 : 0), carretes: 3, meta: [0.25, 0.2, 0.15, 0.12, 0.1, 0.07, 0.05][w], lmax: 320, alfileres: w > 4 ? 1 : 0 };
}
/** Prueba semillas hasta obtener un nudo que cumple. Mismo índice, mismo nudo. */
export function hacer(clase, i) {
  const p = clase === 'c' ? plan(i) : planDiario(i), base = clase === 'c' ? 1000 + i * 101 : 9000000 + i * 131;
  for (let s = 0; s < 60; s++) { const o = nudo(base + s * 7919, p); if (o && (i || clase !== 'c' || o.libres === 1)) return { ...o.nv, d: +o.azar.toFixed(3) }; }
  return null;
}

if (!isMainThread) for (const [c, i] of workerData) parentPort.postMessage([c, i, hacer(c, i)]);
else if (process.argv[1].endsWith('genera.mjs')) {
  const [N = 150, M = 366] = process.argv.slice(2).map(Number), t0 = Date.now(), H = cpus().length;
  const tareas = [...Array(N).keys()].map((i) => ['c', i]).concat([...Array(M).keys()].map((i) => ['d', i]));
  const sal = { c: [], d: [] };
  await Promise.all(Array.from({ length: H }, (_, k) => new Promise((si, no) => { const w = new Worker(new URL(import.meta.url), { workerData: tareas.filter((_, j) => j % H === k) }); w.on('message', ([c, i, nv]) => { sal[c][i] = nv; }); w.on('exit', si); w.on('error', no); })));
  const faltan = tareas.filter(([c, i]) => !sal[c][i]); if (faltan.length) { console.error('Sin nudo:', faltan.join(' ')); process.exit(1); }
  writeFileSync(new URL('../www/js/niveles.js', import.meta.url), `// Generado por herramientas/genera.mjs. No editar a mano.\nexport const CAMPANA = ${JSON.stringify(sal.c)};\nexport const DIARIOS = ${JSON.stringify(sal.d)};\n`);
  console.log(`${N} + ${M} nudos en ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
