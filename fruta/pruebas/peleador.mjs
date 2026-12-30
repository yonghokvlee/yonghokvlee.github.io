// Un robot que pelea con los jefes: mira 1.4 segundos adelante y elige, con algo de ruido, lo que más lo acerca a caerles encima.
import { paso, DT } from '../src/motor/mundo.js';
export function pelear(m, az, tope = 150, torpe = 120) {
  const n = m.nivel, j = m.j, copia = () => { const c = structuredClone({ ...m, nivel: null, eventos: [] }); c.nivel = n; return c; };
  const valor = (c) => { const q = c.jefe, y = c.j.y; if (!q) { const f = c.fuga.filter((f) => !f.atrapado).at(-1) ; return -c.fuga.filter((f) => !f.atrapado).length * 5000 - (f ? Math.abs(f.x - c.j.x) : 0) - (c.j.invul > 0.6 ? 150 : 0); }
    const coco = q.con === 'coco' ? Math.min(...c.colg.filter((k) => k.fruta === 'coco' && !k.tomado).map((k) => Math.hypot(k.x - c.j.x, k.y - c.j.y))) : 0; return -q.vidas * 3000 - (q.con === 'coco' ? coco : Math.abs(q.x - c.j.x) * 0.7 + Math.max(0, c.j.y - (q.y - q.alto - 60)) * 1.4) - (c.j.invul > 0.6 ? 260 : 0); };
  let golpes = 0, tiros = 0; while (!m.terminado && m.cor !== 0 && m.t < tope) {
    let mejor = null; const ops = j.estado === 'colgado' ? [0, 0.5, -0.5, 1, -1].flatMap((x) => [0.1, 0.4].map((t) => ({ x, t, d: 0.1 }))) : j.estado === 'suelo' ? [[1, 9], [-1, 9], [0, 0], [1, 0], [-1, 0], [0.5, 0], [-0.5, 0]].map(([x, t]) => ({ x, t, d: 0.35 })) : [1, 0, -1].map((x) => ({ x, t: 9, d: 0 }));
    for (const o of ops) { const c = copia(); let v = -1e9; for (let i = 0; i < 1.4 / DT; i++) { paso(c, { x: o.x, salto: i * DT >= o.t && i * DT < o.t + o.d }); c.eventos.length = 0; if (i % 40 === 39) v = Math.max(v, valor(c) - i * 0.3); } v += az() * torpe; if (!mejor || v > mejor.v) mejor = { v, o }; }
    const { o } = mejor, T = o.t < 9 ? o.t + 0.3 : 0.2; for (let i = 0; i < T / DT && !m.terminado; i++) { paso(m, { x: o.x, salto: i * DT >= o.t && i * DT < o.t + o.d }); golpes += m.eventos.filter((v) => v.tipo === 'golpe').length; tiros += m.eventos.filter((v) => v.tipo === 'tiroDa').length; m.eventos.length = 0; }
  }
  return { golpes, tiros };
}
