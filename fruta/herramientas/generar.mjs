// Arma y comprueba todos los árboles: node herramientas/generar.mjs [regiones] [números, modos o ids] [semilla]   →  src/niveles/bosque/r<n>.json
// Para cada receta prueba semillas hasta que: toda fruta se alcanza y dos robots torpes lo terminan.
// Modos: normal, cajas (soltar cocos), pedido (en el orden que piden), marea (algo sube), carrera (contra un vecino), vuelos (pocos saltos),
// torre (la fruta va en la cabeza hasta una canasta), ladron (un pepino roba), madura (verde, lista, pasada), sombra (el propio camino persigue),
// orden (maduran por turnos), suelo (abajo hay niebla), bajada (de arriba abajo con paraguas), noche, impostor, vigia (luz roja), ritmo, vivo (las ramas se mueven),
// hambre (hay que comer seguido hasta llegar arriba), racha (enlazar una cadena sin cortarla), tormenta (de noche, con rayos que apuntan a uno).
import { fork } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import fs from 'node:fs'; import { cpus } from 'node:os';
import { ZONAS, RECETAS, salasDe } from '../src/niveles/recetas.js'; import { armar, azar } from '../src/niveles/salas.js'; import { nivel } from '../src/niveles/taller.js';
const aqui = fileURLToPath(new URL('.', import.meta.url)), DIR = aqui + '../src/niveles/bosque/';

export function hacer(z, i, semilla) {
  const [modo, , , , , ex = {}] = RECETAS[z][i], salas = salasDe(z, i).map((q, k) => (semilla % 10 > 3 && { pendulos: 1, noria: 1, vendaval: 1, corriente: semilla % 10 > 5 }[q] ? ['escalones', 'repisas', 'bifurca', 'cortina'][(k + semilla) % 4] : q)), Z = ZONAS[z], d = Math.min(1, ex.d ?? Z.d + (ex.reto ? 0.2 : 0) + i * 0.006), az = azar(semilla * 31 + i);
  const n = armar({ salas, F: ex.F || Z.F, V: Z.V, d, k: ex.k, solo: ex.solo, W: ex.W || (modo === 'vuelos' ? 1100 : 1240) }, semilla * 100 + z * 17 + i);
  Object.assign(n, { id: `r${z}a${i + 1}`, region: z, modo, ambiente: {} }); if (ex.paraguas) n.ambiente.paraguas = 1;
  const extra = () => { n.frutas = n.frutas.map(([t, x, h, op]) => [t, x, h, { ...op, extra: true }]); };
  if (modo === 'cajas') { n.objetivo = 'cajas'; extra(); n.frutas.forEach((f) => { if (f[0] === 'coco' || f[0] === ex.k) f[3] = { ...f[3], renace: 4 }; });
    // Toda caja queda debajo de algún coco: romperla es cuestión de puntería, no de suerte.
    for (const b of n.bloques) if (b[4]?.fragil) { const c = n.frutas.filter((f) => f[3]?.renace && f[2] > b[1] + b[3] + 60).sort((p, q) => Math.abs(p[1] - b[0] - b[2] / 2) + (p[2] - b[1]) * 0.6 - Math.abs(q[1] - b[0] - b[2] / 2) - (q[2] - b[1]) * 0.6)[0]; if (c && Math.abs(c[1] - b[0] - b[2] / 2) > 100) b[0] = c[1] - b[2] / 2 + (az() - 0.5) * 80; } }
  if (modo === 'marea') { n.objetivo = 'cima'; extra(); n.marea = { v: ex.v, espera: 3.5, tipo: ex.tipo, h0: -330 }; n.resorte = null; }
  if (modo === 'pedido') { n.objetivo = 'pedido'; extra(); const T = [...new Set(n.frutas.map((f) => f[0]))]; n.pedido = Array.from({ length: ex.n }, (_, k) => T[(Math.floor(az() * (T.length - 1)) + k) % T.length]); }
  if (modo === 'orden') { const F = n.frutas, D = Math.min(0.95, 0.5 + z * 0.12); F.map((f, k) => [k + az() * D * 2, f]).sort((a, b) => a[0] - b[0]).map((q) => q[1]).forEach((f, k) => { f[3] = { ...f[3], orden: k + 1 }; }); n.verduras = n.verduras.slice(0, 2); }
  if (modo === 'suelo') { // el piso queda muy abajo, tapado por la niebla: se empieza en una rama
    n.suelo = [[0, -420], [n.ancho, -420]]; n.fondo = -430; n.marea = { v: 0, espera: 0, tipo: ex.tipo || 'niebla', h0: -170 }; n.ramas.unshift([n.inicio[0] - 210, 0, n.inicio[0] + 210, 4]); n.andantes.forEach((a) => { a[1]++; }); n.inicio[1] = 10; n.resorte = null; }
  if (modo === 'bajada') { const u = n.ramas.at(-1); n.inicio = [(u[0] + u[2]) / 2, u[1] + 20]; }
  if (modo === 'noche') n.ambiente.oscuro = 300 - z * 6;
  if (modo === 'vigia') n.vigia = { per: ex.per, abre: ex.abre };
  if (modo === 'ritmo') n.ritmo = { 6: 0.9524, 7: 1.44, 8: 1.3793 }[z];
  if (modo === 'vivo') { n.frutas.forEach((f, k) => { if (k % 3 === 2 && !f[3]) f[3] = { alt: [f[1] > n.ancho / 2 ? -90 : 90, 60] }; }); n.ramas.forEach((r, k) => { if (k % 2 === 0) r[4] = { ...r[4], alt: [r[0] > n.ancho / 2 ? -190 : 190, 0] }; }); }
  if (modo === 'torre') { n.torre = 1; let k = 0; const anchas = n.ramas.filter((r) => r[2] - r[0] >= 400 && !r[4]?.quiebra && !r[4]?.cinta && !r[4]?.pulso); anchas.forEach((r, q) => { if (q === anchas.length - 1 || k++ % 2 === 0) r[4] = { ...r[4], cesto: 1 }; }); }
  if (modo === 'ladron') n.ladron = ex.n;
  if (modo === 'madura') n.madura = ex.per;
  if (modo === 'sombra') n.sombra = ex.per;
  if (modo === 'hambre') { n.objetivo = 'cima'; extra(); n.hambre = ex.per; n.resorte = null; n.frutas.forEach((f) => { f[3] = { ...f[3], renace: 7 }; }); }
  if (modo === 'racha') { n.objetivo = 'racha'; extra(); n.racha = ex.n; n.frutas.forEach((f) => { f[3] = { ...f[3], renace: 4 }; }); }
  if (modo === 'tormenta') { n.tormenta = ex.per; n.ambiente.oscuro = 330 - z * 6; }
  if (z > 4 && ['hambre', 'racha', 'tormenta'].includes(modo)) n.giro = 1; // desde la quinta región: antojos, sin repetir fruta, dos rayos
  if (modo === 'vuelos') { n.vuelos = 99; n.verduras = n.verduras.slice(0, 1); n.doradas = []; }
  if (ex.reto) n.reto = 1; if (ex.grande) { n.grande = 1; n.modo = 'altura'; n.objetivo = 'cima'; extra(); n.marea = { v: 0, espera: 0, tipo: 'niebla', h0: -900, sigue: 700 }; n.resorte = null; } // el árbol más alto se gana llegando arriba
  const fr = n.frutas.length; n.meta = Math.round((fr * 620 + 2000) * (1 + z * 0.04) / 500) * 500; n.musica = Z.musica || undefined; return n;
}
const redondo = (v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : Array.isArray(v) ? v.map(redondo) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, q]) => [k, redondo(q)])) : v);

if (process.send) {
  const { alcance, jugar } = await import('../src/motor/robot.js'); const { crearMundo, paso, resultado } = await import('../src/motor/mundo.js');
  process.on('message', ({ z, i, s0 }) => {
    const t0 = Date.now(); let nota = ''; let mejor = null;
    for (let s = s0; s < s0 + 7; s++) {
      const d = hacer(z, i, s), n = nivel(d), v = alcance(n), w = alcance(n, 'coati', true), falta = n.colgantes.filter((c, k) => c.clase === 'fruta' && !v.has('c' + k) && !w.has('c' + k));
      if (falta.some((c) => !c.dorada)) { nota += ` ${s}:lejos`; continue; }
      if (falta.length) { d.doradas = d.doradas.filter((q) => !falta.some((c) => c.x === n.colgantes.find((k) => k.dorada && Math.abs(k.x - q[0]) < 1 && Math.abs(-k.y - q[1]) < 1)?.x && c.y === -q[1])); if (d.doradas.length < 2) { nota += ` ${s}:doradas`; continue; } }
      const tope = d.grande ? 700 : d.modo === 'vigia' ? 560 : 420, rs = []; for (const k of [1, 2, 3]) { if (k === 3 && !rs.some((r) => r.m.terminado)) break; rs.push(jugar(n, { azar: azar(s * 77 + k), tope, atasco: ['orden', 'vigia'].includes(d.modo) || d.grande ? 130 : 75, grafos: [v, w], error: 0.1 })); } const bien = rs.filter((r) => r.m.terminado).sort((a, b) => a.m.tFin - b.m.tFin);
      if (bien.length < 2) { nota += ` ${s}:robot(${rs.map((r) => (r.m.terminado ? r.m.tFin | 0 : `${r.m.frutas}/${r.m.total}`)).join(',')})`; if (bien.length && !mejor) mejor = { d, bien, s }; continue; }
      mejor = { d, bien, s, firme: 1 }; break;
    }
    if (!mejor) { process.send({ z, i, falla: nota }); return; }
    const { d, bien, s, firme } = mejor, med = bien[Math.floor(bien.length / 2)];
    d.tiempo = Math.round(bien[0].m.tFin * 1.5 + 20); d.meta = Math.ceil((Math.max(...bien.map((r) => resultado(r.m).puntos)) * 1.05) / 500) * 500;
    if (d.modo === 'vuelos') d.vuelos = Math.max(Math.ceil(Math.min(...bien.map((r) => r.m.vuelos)) * 1.25) + 2, d.frutas.length + Math.max(2, 7 - z));
    if (d.modo === 'carrera') { // el rival repite el recorrido de un robot, un poco más lento
      const n = nivel(d), m = crearMundo(n), P = [], fr = n.colgantes.filter((c) => c.clase === 'fruta' && !c.extra).length; let k = 0; for (const e of med.cinta) { paso(m, e); m.eventos.length = 0; if (k++ % 15 === 0) P.push(Math.round(m.j.x), Math.round(m.j.y), m.j.estado === 'colgado' ? 2 : m.j.estado === 'suelo' ? 1 : 0); if (m.terminado) break; } // Va más rápido que el mejor robot: ganarle cuesta, pero perder solo quita una hoja.
      const t = Math.round(Math.max(28, Math.min(bien[0].m.tFin * 0.95, fr * 3))); d.rival = { p: P, t, v: Math.max(1, m.tFin / t) };
    }
    process.send({ z, i, d: redondo(d), s, firme, robot: bien.map((r) => Math.round(r.m.tFin)), puntos: bien.map((r) => r.m.puntos), nota, ms: Date.now() - t0 });
  });
} else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  fs.mkdirSync(DIR, { recursive: true });
  const zs = process.argv[2] ? process.argv[2].split(',').map(Number) : Object.keys(RECETAS).map(Number), solo = process.argv[3] ? process.argv[3].split(',') : null, semilla = +process.argv[4] || 1;
  const cola = zs.flatMap((z) => RECETAS[z].map((r, i) => ({ z, i, s0: semilla }))).filter(({ z, i }) => RECETAS[z][i][0] !== 'mano' && (!solo || solo.includes(String(i + 1)) || solo.includes(RECETAS[z][i][0]) || solo.includes(`r${z}a${i + 1}`)));
  const leer = (z) => { try { return JSON.parse(fs.readFileSync(DIR + `r${z}.json`)); } catch { return {}; } };
  for (let k = 0, N = Math.min(cpus().length, cola.length); k < N; k++) {
    const h = fork(fileURLToPath(import.meta.url)); const sigue = () => (cola.length ? h.send(cola.shift()) : h.kill());
    h.on('message', (r) => {
      if (r.falla !== undefined) console.log(`MAL r${r.z}a${r.i + 1} ${RECETAS[r.z][r.i][0]}:${r.falla}`);
      else { const j = leer(r.z); j[r.d.id] = r.d; fs.writeFileSync(DIR + `r${r.z}.json`, JSON.stringify(j)); console.log(`${r.d.id.padEnd(6)} ${r.d.modo.padEnd(8)} s${r.s}${r.firme ? '' : ' (justo)'} robot ${r.robot.join(' ')}s pts ${Math.round(r.puntos[0] / 100) / 10}k meta ${r.d.meta / 1000}k ${(r.ms / 1000).toFixed(0)}s${r.nota}`); }
      sigue();
    }); sigue();
  }
}
