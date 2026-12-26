// Saca de pantalla.jsonl (a velocidad real) cuántos segundos agrega la app a cada ejercicio y resume la ronda.
import fs from "fs"; const F = process.argv[2], L = fs.readFileSync(F, "utf8").trim().split("\n").map(x => JSON.parse(x)), S = L.filter(x => x.porTipo), med = l => l.sort((a, b) => a - b)[l.length >> 1], T = {}; const prom = l => l.reduce((a, b) => a + b, 0) / l.length;
for (const s of S) for (const k in s.porTipo) (T[k] ||= []).push(...s.porTipo[k]);
for (const k in T) T[k] = [+med(T[k]).toFixed(1), T[k].length]; console.log(T);
const c = S.filter(s => !s.salio), a = S.filter(s => s.dia === 0).map(s => s.aha), pct = (l, f) => Math.round(100 * l.filter(f).length / l.length);
console.log(`${S.length} lecciones, ${Math.round(S.reduce((a, s) => a + s.min, 0))} min jugados, ${new Set(S.map(s => s.n)).size} lectores, lección ${med(c.map(s => s.min))} min (${Math.min(...c.map(s => s.min))} a ${Math.max(...c.map(s => s.min))}), acierto ${Math.round(100 * prom(c.map(s => s.bien / s.tot)))}%, primera palabra ≤4 min ${pct(a, x => x && x <= 240)}% (mediana ${med(a.filter(Boolean))} s)`);
const f = {}; L.filter(x => x.falla).forEach(x => f[x.falla] = (f[x.falla] || 0) + 1); console.log("fallas:", f);
