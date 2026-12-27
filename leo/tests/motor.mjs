import * as M from "../www/js/motor.js"; import { UNIDADES } from "../www/js/datos.js"; import { requisitos, partes } from "../www/js/lengua.js";
let mal = 0; const ok = (c, m) => { if (!c) { mal++; console.log("✗", m); } };
const VISTA = new Set(["el", "es", "está", "un", "en", "por", "son", "las", "tiene"]);
const acum = UNIDADES.map((_, i) => new Set(UNIDADES.slice(0, i + 1).flatMap(u => u.nuevas)));
let seguidos = 0, nLec = 0, nEj = 0, largo = [];
for (let sem = 0; sem < 60; sem++) {
  const S = M.nuevo(), r = M.azar(sem + 1); let hoy = 20000 + sem;
  for (let k = 0; k < 300; k++) {
    const L = M.leccion(S, hoy); nLec++; largo.push(L.ej.length); let b = 0, q = 0;
    ok(L.ej.length >= 6 && L.ej.length <= 42, `largo ${L.ej.length} u${L.u} l${L.l}`); ok(new Set(L.ej.map(e => e.id + !!e.eco)).size === L.ej.length, `repetidos u${L.u} l${L.l}`);
    for (const e of L.ej) {
      nEj++; if (!["conoce", "traza", "cuento"].includes(e.tipo)) {
        if (e.tipo === "haz") { ok(e.op.length >= 3 && e.r.every(x => e.op.filter(o => o === x).length === 1), "haz " + e.id + e.op); for (const w of partes(e.dib ? e.q.t : e.t)) if (!VISTA.has(w) && w !== "la") ok([...requisitos(w)].every(x => acum[L.u].has(x)), `haz u${L.u} pide ${w}`); } else if (e.tipo === "arma") { const c = [...e.op]; ok(e.p.s.every(s => { const i = c.indexOf(s); if (i < 0) return false; c.splice(i, 1); return true; }), "arma imposible " + e.r); }
        else { ok(e.op.filter(o => o === e.r).length === 1, `respuesta única ${e.id}`); ok(new Set(e.op).size === e.op.length && e.op.length >= 2, "opciones " + e.id); }
        if (e.tipo === "oye") ok(e.op.filter(o => M.igual(o, e.r)).length === 1, `suenan igual ${e.op}`);
        for (const w of partes(e.p?.t ?? e.f?.t ?? "")) if (!VISTA.has(w)) ok([...requisitos(w)].every(x => acum[L.u].has(x)), `u${L.u} pide ${w}`);
        const bien = r() < .5 + sem / 120; q++; b += bien; M.anota(S, e, bien, hoy);
      }
    }
    for (const e of L.ej) if (e.tipo === "haz") M.anota(S, e, true, hoy); let ig = 1; L.ej.forEach((e, i) => { ig = i && L.ej[i - 1].tipo === e.tipo ? ig + 1 : 1; if (ig > 3) seguidos++; }); if (r() < .1) M.deja(S); M.cierra(S, L, b, q, hoy); hoy += r() < .7 ? 1 : 3;
  }
  ok(M.termino(S), "llega al final semilla " + sem); ok(M.semana(S, hoy).length === 7 && new Date(M.semana(S, hoy)[0].d * 864e5).getUTCDay() === 1, "semana empieza lunes");
  JSON.parse(JSON.stringify(S));
}
for (let i = 0; i < M.SONDEO.length; i++) ok(M.sondeo(i).ej.op.length === 4, "sondeo " + i);
for (let u = 0; u < UNIDADES.length; u++) for (let l = 0; l < M.lecciones(u); l++) ok(M.leccion(M.nuevo(), 20000, { u, l }).ej.length > 5, "libre " + u);
largo.sort((a, b) => a - b); console.log(`${nLec} lecciones, ${nEj} ejercicios, largo mediano ${largo[largo.length >> 1]} (${largo[0]} a ${largo.at(-1)}), ${M.total} lecciones en el camino. Más de 3 iguales seguidos: ${seguidos}. Errores: ${mal}`); process.exit(mal ? 1 : 0);
