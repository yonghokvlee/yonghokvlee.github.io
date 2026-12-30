// El primer minuto: alguien que solo camina, salta y se suelta cuando los puntos se ponen amarillos, sin apuntar nunca.
import { nivelDe } from '../src/niveles/indice.js'; import { crearMundo, paso, balanceo, DT } from '../src/motor/mundo.js'; import { alcance, jugar } from '../src/motor/robot.js'; import { azar } from '../src/niveles/salas.js';
const n = nivelDe('r1a1');
for (const tarde of [0, 0.05, 0.1]) { const m = crearMundo(n), j = m.j; let t = 0, salta = 0, h = []; while (m.t < 25 && m.frutas < 6) {
  let x = 0, s = false; if (j.estado === 'suelo') { x = Math.abs(j.x - 370) > 14 ? Math.sign(370 - j.x) : 0; if (!x && (salta += DT) > 0.3) { s = true; salta = 0; } } else if (j.estado === 'aire' && j.vy < 0 && !m.frutas) s = true; else if (j.estado === 'colgado') { t = balanceo(m, j.colg).justo ? t + DT : 0; s = t > tarde + 0.001; }
  paso(m, { x, salto: s }); for (const v of m.eventos) if (['fruta', 'puaj'].includes(v.tipo)) h.push(v.t.toFixed(1) + (v.justo ? '!' : '')); m.eventos.length = 0; } console.log('tarda', tarde, 'frutas', m.frutas, 'en', h.join(' ')); }
const v = alcance(n), w = alcance(n, 'coati', true); console.log('sin alcance:', n.colgantes.filter((c, k) => c.clase === 'fruta' && !v.has('c' + k) && !w.has('c' + k)).map((c) => [c.x, -c.y, c.dorada]));
for (const s of [1, 2, 3]) { const r = jugar(n, { azar: azar(s), tope: 200, grafos: [v, w] }); console.log('robot', r.m.terminado, r.m.tFin.toFixed(0), r.m.puntos, r.m.doradas); }
