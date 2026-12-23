// Comprueba el día lunar contra el calendario coreano del navegador (ICU) y los cálculos de días, mes, grupo, suerte y cartas.
import assert from "node:assert/strict"; import * as S from "../www/saju.js"; import * as M from "../www/mas.js";
const F = new Intl.DateTimeFormat("en-u-ca-dangi", { timeZone: "UTC", day: "numeric", month: "numeric" }); let mal = [];
for (let j = S.jdn(2024, 1, 1); j < S.jdn(2050, 1, 1); j++) { const d = +F.formatToParts(new Date((j - 2440588) * 864e5)).find(x => x.type === "day").value; if (d !== M.diaLunar(j)) mal.push(S.fecha(j).join("-") + ` ${d}/${M.diaLunar(j)}`); }
console.log("días lunares distintos de ICU, 2024-2049:", mal.length, mal.slice(0, 6).join(", "));
const c = { amor: [], viaje: [], casa: [], nuevo: [] }, vistas = new Set();
for (let d = 0; d < 60; d++) { const yo = { d, a: (d * 7) % 60, m: 3 };
  for (let j = 2461400; j < 2461765; j += 30) { for (const p of M.PARA) c[p].push(M.calendario(yo, j, p, true).filter(x => x.por !== null).length); const s = M.suerte(yo, j); assert.ok(s.de >= 7 && s.a <= 21 && s.n > 0 && s.n < 11); }
  for (let j = 2461400; j < 2461430; j++) { const l = M.cartas(yo, j); assert.equal(new Set(l).size, 3); l.forEach(x => vistas.add(x)); const sem = [0, 1, 2, 3, 4, 5, 6].flatMap(i => M.cartas(yo, j + i)); assert.equal(new Set(sem).size, 21); }
  for (let m = 1; m < 13; m++) { const x = M.mes(yo, 2027, m); assert.ok(x.buenos.length === 3 && !x.buenos.includes(x.calma)); } }
assert.equal(vistas.size, 22);
for (const p of M.PARA) { const v = c[p]; console.log(p, "días buenos en 30: mín", Math.min(...v), "media", (v.reduce((a, b) => a + b) / v.length).toFixed(1), "máx", Math.max(...v)); assert.ok(Math.min(...v) >= 2 && Math.max(...v) <= 13, p); }
const g = M.grupo([3, 17, 28, 44].map((d, i) => ({ n: "abcd"[i], p: { d, a: d } }))); assert.equal(g.pares.length, 6); assert.ok(g.duo.n >= g.arbitro.n);
assert.ok(mal.length <= 2, "calendario lunar"); console.log("más: todo bien");
