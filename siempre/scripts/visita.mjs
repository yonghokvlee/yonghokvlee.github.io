// ¿Alguien se quedaría 15 minutos? Cada persona inventada juega turnos seguidos y se va cuando pasa demasiado tiempo sin nada nuevo,
// cuando se frustra, o cuando se le acaba el rato libre. Los límites son supuestos: sirven para comparar versiones y hallar dónde aburre.
import { PERSONAS } from './personas.mjs'; import * as M from '../src/motor.js'; import { jugarTurno } from './simular.mjs';
const md = (a, q = .5) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, a.length * q | 0)] ?? 0;
const ENTRE = { cierre: 7, caja: 7, vuelto: 38, adivina: 26, atrapa: 20, pinata: 17, preparar: 9, findia: 6 }; // segundos, a ojo
export function visita(p, h, r, f, tope = 45) {
  let t = 0, nuevo = 0, gap = 0, frus = 0; let tareasCerca = 0; const huecos = [], turnos = [], mio = p.visto_ ||= {}; const aguanta = 60 * ({ velocidad: 4.2, vecinos: 5, calma: 5.5, coleccion: 4.8 }[h.gusta] || 4.6);
  const cosa = (k, cuando = t) => { huecos.push(cuando - nuevo); nuevo = cuando; turnos.at(-1)?.push(k); }, fin = por => ({ min: t / 60, por, huecos, turnos, t, lista: p.tareas?.lista ? 1 : 0, tareasCerca });
  const primera = (k, c) => { if (!mio[k]) { mio[k] = 1; cosa(k, c); } };
  for (;;) {
    turnos.push([]); t += ENTRE.preparar * (1 + h.r / 3); primera('carta' + p.hora + M.carta(p)); if (M.sorpresa(p)) cosa('carta sorpresa'); if (M.novedades(p).length) primera('ing' + p.jornada + '-' + p.hora);
    const antes = new Set(Object.keys(p.vecinos).filter(v => p.vecinos[v].visto)), t0 = t, x = jugarTurno(p, h, r, f); // dentro del turno, lo nuevo cae repartido
    for (const v in p.vecinos) if (p.vecinos[v].visto && !antes.has(v)) primera('vecino ' + v, t0 + x.t * .4); if (x.vip) primera('triple', t0 + x.t * .5); if (x.familia) primera('familia', t0 + x.t * .5); if (x.locas) primera('hora loca', t0 + x.t * .6);
    t += x.t + ENTRE.cierre; for (const e of x.estrellas) if (e[1] !== 4) cosa('historia'); if (x.record) cosa('récord');
    frus = Math.max(0, frus + x.idos * .5 + Math.max(0, x.errores - 6) * .12 - .35); if (frus > 2.2) return fin('se frustró');
    for (const q of x.tareas || []) if (q.ya) cosa('tarea'); while (p.caja || p.cajaR || p.cajaT) { t += ENTRE.caja; M.abrirCaja(p); cosa('caja'); } if (p.pausa) { t += ENTRE[p.pausa]; primera(p.pausa); if (p.pausa === 'pinata') cosa('piñata'); p.dinero += 22; p.pausa = null; } if (!p.hora) t += ENTRE.findia;
    for (const m of M.siguientes(p)) if (M.comprar(p, m.id)) cosa('mejora ' + m.id); const barato = Object.entries(M.DECORA_()).flatMap(([k, a]) => a.filter(d => !M.tiene(p, k, d[0]) && d[1] <= p.dinero * .4).map(d => [k, d[0], d[1]])).sort((a, b) => a[2] - b[2])[0]; if (barato && r() < .5) { M.decorar(p, barato[0], barato[1]); cosa('adorno'); }
    gap = t - nuevo; const quedan = p.tareas && !p.tareas.lista, cerca = quedan && Math.min(...p.tareas.l.filter(q => q.v < q.n).map(q => (q.n - q.v) / q.n)) < .35; if (cerca) tareasCerca++; if (gap > aguanta * (cerca ? 1.35 : 1)) return fin('nada nuevo'); if (t / 60 > tope) return fin('sigue');
  }
}
if (import.meta.url.endsWith(process.argv[1]?.split('/').pop())) {
  const V = {}; for (const h of PERSONAS) { const p = M.partidaNueva(h.edad * 3 + h.nombre.length), r = M.azar(h.edad); for (let d = 0; d < 30; d++) (V[d + 1] ||= []).push(visita(p, h, r, new Date(2027, 0, 4 + d), d ? 18 : 45)); }
  console.log('visita  minutos(mediana, peor)  llegan a 15   por qué se van                       mayor hueco sin nada nuevo (s, mediana y peor)  cosas nuevas por turno   terminan las tareas'); for (const d of [1, 2, 3, 5, 7, 10, 15, 20, 30]) { const a = V[d], q = {}; a.filter(x => x.min < 15).forEach(x => { const k = x.por + ' min ' + Math.round(x.min); q[k] = (q[k] || 0) + 1; }); console.log(String(d).padEnd(8), md(a.map(x => x.min)).toFixed(1), Math.min(...a.map(x => x.min)).toFixed(1).padStart(6), String(Math.round(a.filter(x => x.min >= 15).length / a.length * 100) + '%').padStart(14), '  ', JSON.stringify(q).padEnd(40), md(a.map(x => Math.max(...x.huecos))).toFixed(0), Math.max(...a.flatMap(x => x.huecos)).toFixed(0), '  ', (a.flatMap(x => x.turnos.map(t => t.length)).reduce((x, y) => x + y, 0) / a.flatMap(x => x.turnos).length).toFixed(1), '  ', Math.round(a.filter(x => x.lista).length / a.length * 100) + '%'); }
  console.log(V[1][0].turnos.map((x, i) => i + 1 + ': ' + x.join(', ')).join('\n'));
}
