// Simulación larga: busca pesos del motor con familias de entrenamiento y los confirma con familias nuevas y supuestos alterados.
// uso: node tests/search.mjs <minutos> <semilla> <salida.json>
import fs from "fs";
import * as E from "../www/engine.js";
import { run, summary, engineCheck, population, rng, TH, GENERIC } from "./sim.mjs";
import { CORE } from "./personas.mjs";
const mins = +(process.argv[2] || 1), seed = +(process.argv[3] || 1), out = process.argv[4] || "/tmp/search.json", R = rng(seed * 7717), end = Date.now() + mins * 6e4;
let fams = 0, days = 0, mark = Date.now();
export const score = (W, ps, s0, th = TH) => {
  const e = engineCheck(ps, { W, seeds: 1 }), c = engineCheck(CORE, { W, seeds: 1 }), s = summary(run(ps, 1, { W, th }, s0)); fams += ps.length * 2 + CORE.length; days += (ps.length * 2 + CORE.length) * 28;
  if (e.viol || c.viol) return { J: -9 };
  const J = 1.2 * e.exact + 1.2 * e.fix + .8 * e.prio + .5 * e.cover + .4 * e.prac + .8 * Math.min(1, c.minDistinct / 13) - 3 * (c.consec > 0) + 1.5 * s.w4 + .6 * s.use + .4 * s.like + s.days / 28;
  return { J, exact: e.exact, fix: e.fix, prio: e.prio, cover: e.cover, distinct: c.minDistinct, w4: s.w4, use: s.use, like: s.like, min: s.min, days: s.days };
};
const LIM = { prio: [.6, 2.2], gap: [.3, 1.2], floor: [.5, 1], stepOk: [2, 5], stepNear: [.5, 2.5], like: [.3, 1.5], enjoyed: [0, 1.5], refused: [.5, 3], fresh: [1, 6], practice: [0, 2.5], practiceMin: [2, 4], practiceMax: [6, 12], easyStart: [0, 3], trust: [.36, .75], grow: [.005, .08] };
const mutate = (W, amt) => { const n = { ...W }; for (const k in LIM) if (R() < .4) { const [a, b] = LIM[k]; n[k] = Math.max(a, Math.min(b, n[k] + (R() - .5) * (b - a) * amt)); if (k.startsWith("practiceM")) n[k] = Math.round(n[k]); } return n; };
let best = { W: { ...E.W } }, tried = 0, wins = 0; const hist = [];
while (Date.now() < end) {
  const ps = population(150, 1e6 + seed * 1e5 + tried), s0 = tried * 13 + seed;
  const cand = mutate(best.W, Math.max(.15, 1 - tried / 150)), a = score(cand, ps, s0), b = score(best.W, ps, s0); tried++; if (Date.now() - mark > 3e5) { mark = Date.now(); console.log(((mark - end) / 6e4 + mins).toFixed(0) + ' min', tried, wins, fams); }
  if (a.J > b.J + .012) { const p2 = population(300, 5e6 + seed * 1e5 + tried), a2 = score(cand, p2, s0 + 1), b2 = score(best.W, p2, s0 + 1); if (a2.J > b2.J) { best.W = cand; wins++; hist.push({ min: +(mins - (end - Date.now()) / 6e4).toFixed(1), J: +a2.J.toFixed(4) }); } }
}
// Confirmación: familias nunca vistas, con los supuestos de conducta multiplicados por 0.5 a 1.5.
const V = population(600, 9e6 + seed), rob = [];
for (let i = 0; i < 12; i++) { const th = { ...TH }; for (const k in th) if (k !== "b0") th[k] *= .5 + R(); const n = summary(run(V, 1, { W: best.W, th }, 77 + i)), o = summary(run(V, 1, { W: E.W, th }, 77 + i)), g = summary(run(V, 1, { app: GENERIC, th }, 77 + i)); fams += V.length * 3; days += V.length * 84; rob.push({ now: o.w4, best: n.w4, generic: g.w4, use: n.use, ease: n.ease }); }
// Causa principal por familia: qué obstáculo, al quitarlo, sube más el regreso de la semana 4.
const LEV = { caos: p => ({ ...p, chaos: .2 }), tiempo: p => ({ ...p, min: Math.max(p.min, 15) }), lectura: p => ({ ...p, lit: 1 }), duda: p => ({ ...p, skeptic: .1 }), materiales: p => ({ ...p, mats: E.MATS }) };
const causas = CORE.map(p => { const z = q => summary(run([q], 300, { W: best.W }, seed)), b = z(p), l = Object.entries(LEV).map(([k, f]) => [k, +(z(f(p)).w4 - b.w4).toFixed(3)]).sort((x, y) => y[1] - x[1]); return `${p.n} w4 ${b.w4.toFixed(2)} min ${b.min.toFixed(1)} like ${b.like.toFixed(2)} | ${l.slice(0, 2).map(x => x.join(" +")).join(", ")}`; });
console.log("CAUSAS\n" + causas.join("\n"));
const res = { minutes: mins, seed, tried, wins, families: fams, familyDays: days, W: best.W, now: score(E.W, V, 5), best: score(best.W, V, 5), rob, hist };
fs.writeFileSync(out, JSON.stringify(res)); console.log(JSON.stringify({ ...res, hist: hist.slice(-3), rob: rob.slice(0, 3) }, null, 1));
