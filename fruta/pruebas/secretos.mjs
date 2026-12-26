// node pruebas/secretos.mjs [región] [desde] [cada]  → ¿se puede cumplir cada secreto en algún árbol de su región?
// El 1 (siesta) y el 5 (oro) son del mapa: los mira pruebas/mapas.mjs.
import fs from 'node:fs';
import { arboles, nivelDe, ponerBosque } from '../src/niveles/indice.js';
import { alcance } from '../src/motor/robot.js';
import { crearMundo, paso, DT, enganchar } from '../src/motor/mundo.js';
import { Vigilante, FIRMA } from '../src/secretos.js';

const DIR = new URL('../src/niveles/bosque/', import.meta.url), bosque = {};
for (const f of fs.readdirSync(DIR)) Object.assign(bosque, JSON.parse(fs.readFileSync(new URL(f, DIR))));
ponerBosque(bosque);
const CASA = { 1: 'pepino', 2: 'brocoli', 3: 'cebolla', 4: 'remolacha', 5: 'berenjena', 6: 'chile', 7: 'zanahoria', 8: 'repollo' };

// Frutas unidas entre sí sin pisar: ida y vuelta por el aire.
function grupos(n, v) {
  const sale = (k) => [...(v.aristas.get(k) || [])].filter((q) => q[0] === 'c' && n.colgantes[+q.slice(1)].clase === 'fruta');
  const ve = (k) => { const s = new Set([k]), c = [k]; while (c.length) for (const q of sale(c.pop())) if (!s.has(q)) { s.add(q); c.push(q); } return s; };
  const K = n.colgantes.map((c, i) => 'c' + i).filter((k) => n.colgantes[+k.slice(1)].clase === 'fruta' && v.has(k)), V = new Map(K.map((k) => [k, ve(k)]));
  return K.map((k) => [...V.get(k)].filter((q) => V.get(q)?.has(k)));
}
// Juega con una regla fija desde un punto y mira si el secreto salta.
function ensaya(n, k, desde, mando, t = 14) {
  const m = crearMundo(n), dados = new Set(), vig = new Vigilante(m, (z, q) => dados.add(q)); for (let i = 0; i < 60; i++) paso(m, { x: 0, salto: false }); m.eventos.length = 0; desde(m);
  for (let i = 0; i * DT < t && !dados.has(k); i++) { paso(m, mando(m, i * DT)); for (const e of m.eventos) vig.suceso(e); m.eventos.length = 0; vig.cuadro(DT); }
  return dados.has(k);
}
const colgarse = (c) => (m) => { m.j.estado = 'aire'; m.j.sup = null; enganchar(m, m.colg[c]); };
const MANDOS = [-1, 1, 0, 0.5, -0.5].flatMap((x) => [0.4, 1.2, 9].map((d) => ({ x, d })));
function muerde(n, i, q, v) { const m = crearMundo(n); for (let k = 0; k < 60; k++) paso(m, { x: 0, salto: false }); colgarse(i)(m); for (let k = 0; k * DT < 2.2; k++) { const t = k * DT; paso(m, { x: q.x, salto: m.j.estado === 'colgado' && t > Math.min(q.d, 0.9) }); if (m.eventos.some((e) => e.tipo === 'puaj' && e.verdura === v)) return true; m.eventos.length = 0; } return false; }
const prueba = (n, k, mando) => n.colgantes.some((c, i) => c.clase === 'fruta' && MANDOS.some((q) => ensaya(n, k, colgarse(i), (m, t) => mando(m, t, q))));

const [, , z0, desde = 0, cada = 1] = process.argv, zs = z0 ? [+z0] : [1, 2, 3, 4, 5, 6, 7, 8]; let mal = 0;
for (const z of zs) {
  const si = { 0: [], 2: [], 3: [], 4: [] };
  arboles(z).forEach((id, i) => {
    const n = nivelDe(id); if (!n || i % cada !== +desde) return; const w = alcance(n, 'coati', true), C = n.colgantes;
    // La verdura no se cuelga: basta con que algún vuelo desde una fruta cercana la muerda.
    if (!si[0].length && C.some((c) => c.verdura === CASA[z] && C.some((f, i) => f.clase === 'fruta' && w.has('c' + i) && Math.hypot(f.x - c.x, f.y - c.y) < 420 && MANDOS.some((q) => muerde(n, i, q, CASA[z]))))) si[0].push(id);
    const G = grupos(n, w); const fresca = z === 8 ? grupos(n, alcance(n, 'coati', false)) : []; /* la guanábana flota: sin cortar llega más lejos */ if ([...G, ...fresca].some((g) => g.filter((k) => C[+k.slice(1)].fruta === FIRMA[z]).length >= 3)) si[2].push(id);
    const alto = C.filter((c) => c.clase === 'fruta').sort((a, b) => a.y - b.y)[0], pon = (k, v) => v && si[k].push(id);
    if (z === 1) { pon(3, id !== 'r1a1'); pon(4, alto.y < -1300 && prueba(n, 4, (m, t, q) => ({ x: t < q.d ? q.x : 0, salto: m.j.estado === 'colgado' && t > 0.1 }))); }
    if (z === 2) { if (n.ambiente.paraguas) pon(3, prueba(n, 3, (m, t, q) => ({ x: Math.sin(t * 2) * q.x, salto: t > 0.1 && t < 0.2 || m.j.vy > 0 }))); if (n.zonas.some((q) => q.tipo === 'viento')) pon(4, prueba(n, 4, (m, t, q) => { const o = n.zonas.find((v) => v.tipo === 'viento' && Math.abs(m.j.x - v.x - v.w / 2) < v.w); return { x: o ? Math.max(-1, Math.min(1, (o.x + o.w / 2 - m.j.x) / 50)) : q.x, salto: t > 0.1 && t < 0.2 }; })); }
    if (z === 3) { pon(3, n.zonas.some((q) => q.tipo === 'agua' && q.h > 200)); pon(4, n.superficies.some((s) => s.tipo === 'hongo')); }
    if (z === 4) { pon(3, n.modo === 'vigia'); pon(4, n.ambiente.oscuro); }
    if (z === 5) { pon(3, prueba(n, 3, (m, t, q) => ({ x: 0, salto: false }))); pon(4, alto.y < -1500 && prueba(n, 4, (m, t, q) => ({ x: t < q.d ? q.x : 0, salto: m.j.estado === 'colgado' && t > 0.1 }))); }
    if (z === 6) { pon(3, G.some((g) => g.length >= 5)); pon(4, n.modo === 'pedido'); }
    if (z === 7) { pon(3, C.filter((c) => c.clase === 'verdura' && C.some((f, i) => f.clase === 'fruta' && w.has('c' + i) && Math.hypot(f.x - c.x, f.y - c.y) < 320)).length >= 7); pon(4, n.marea?.tipo === 'lava' && n.marea.v); }
    if (z === 8) { pon(3, G.some((g) => g.length >= 12)); pon(4, true); }
  });
  for (const k in si) { console.log(`${z}_${k} ${si[k].length ? 'ok ' + si[k].join(' ') : 'NUNCA'}`); if (!si[k].length) mal++; }
}
process.exitCode = mal ? 1 : 0;
