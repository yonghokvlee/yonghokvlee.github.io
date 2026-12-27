// Comprueba el calendario contra fechas conocidas.
import assert from "node:assert/strict";
import * as S from "../www/saju.js";
const g = n => S.TRONCOS[n % 10] + S.RAMAS[n % 12];
const dia = (y, m, d) => g(S.pilarDia(S.jdn(y, m, d)));
assert.equal(dia(2000, 1, 1), "戊午"); assert.equal(dia(1949, 10, 1), "甲子");
let p = S.pilares({ y: 2024, m: 2, d: 3 }, "Asia/Seoul"); assert.equal(g(p.a), "癸卯"); assert.equal(g(p.m), "乙丑");
p = S.pilares({ y: 2024, m: 2, d: 5 }, "Asia/Seoul"); assert.equal(g(p.a), "甲辰"); assert.equal(g(p.m), "丙寅");
p = S.pilares({ y: 2000, m: 1, d: 1, h: 0 }, "Asia/Seoul"); assert.equal([p.a, p.m, p.d, p.h].map(g).join(" "), "己卯 丙子 戊午 壬子");
// El sol cruza 315° el 4-2-2024 a las 08:27 UTC y 0° el 20-3-2024 a las 03:06 UTC.
const jd = (...a) => Date.UTC(...a) / 864e5 + 2440587.5;
assert.ok(Math.abs(S.sol(jd(2024, 1, 4, 8, 27)) - 315) < .02); const e = S.sol(jd(2024, 2, 20, 3, 6)); assert.ok(Math.min(e, 360 - e) < .02);
// En cada día de 120 años hay cuatro pilares válidos.
for (let j = S.jdn(1920, 1, 1); j < S.jdn(2040, 1, 1); j += 3) { const [y, m, d] = S.fecha(j), q = S.pilares({ y, m, d, h: j % 24 }); assert.ok([q.a, q.m, q.d, q.h].every(n => n >= 0 && n < 60), `${y}-${m}-${d}`); }
const n = (y, m, d) => { const x = S.nawal(S.jdn(y, m, d)); return x.n + " " + S.NAWALES[x.s]; };
assert.equal(n(2012, 12, 21), "4 Ajpu'"); assert.equal(n(2026, 8, 19), "1 Toj"); assert.equal(n(2026, 12, 23), "10 Tz'ikin");
assert.equal(S.ramas(0, 1), 1); assert.equal(S.ramas(0, 4), 2); assert.equal(S.ramas(0, 6), 3); assert.equal(S.ramas(0, 7), 4); assert.equal(S.ramas(3, 4), 4);
for (let a = 0; a < 12; a++) for (let b = 0; b < 12; b++) assert.equal(S.ramas(a, b), S.ramas(b, a));
assert.equal(S.relacion(0, 0), 0); assert.equal(S.relacion(0, 1), 1); assert.equal(S.relacion(0, 4), 4); assert.equal(S.relacion(0, 7), 7); assert.equal(S.relacion(0, 9), 9);
console.log("calendario: todo bien");
// Los tres idiomas tienen exactamente los mismos textos y no falta ninguna clave que use la app.
import fs from "node:fs"; import BOL from "../www/bolsitas.js"; import PAL from "../www/palabras.js";
const forma = o => typeof o === "string" ? (assert.ok(o.trim()), "s") : Array.isArray(o) ? o.map(forma) : Object.fromEntries(Object.keys(o).sort().map(k => [k, forma(o[k])]));
const TX = {}; for (const l of ["es", "en", "ko"]) TX[l] = (await import(`../www/txt-${l}.js`)).default;
const MAS = (await import("../www/txt-mas.js")).default; for (const l of ["en", "ko"]) assert.deepEqual(forma(MAS[l]), forma(MAS.es), "más " + l);
for (const l of ["en", "ko"]) assert.deepEqual(forma(TX[l]), forma(TX.es), l); assert.ok(["es", "en", "ko"].every(l => BOL[l].length === 40)); assert.ok(PAL.length === 60 && PAL.every(p => p.length === 4 && p.every(Boolean)));
const app = fs.readFileSync(new URL("../www/app.js", import.meta.url), "utf8"), usadas = [...app.matchAll(/\bt\("(\w+)"/g)].map(m => m[1]); for (const k of usadas) if (!/^(t_|dor)$/.test(k)) assert.ok(k in TX.es.ui, "falta " + k);
const marcas = s => (s.match(/\{\w+\}/g) || []).sort().join(); for (const l of ["en", "ko"]) for (const k in TX.es.ui) assert.equal(marcas(TX[l].ui[k]), marcas(TX.es.ui[k]), l + " " + k);
for (const l of ["en", "ko"]) for (const k in MAS.es) if (typeof MAS.es[k] === "string") assert.equal(marcas(MAS[l][k]), marcas(MAS.es[k]), l + " " + k);
const vm = fs.readFileSync(new URL("../www/vistas-mas.js", import.meta.url), "utf8"); for (const [, k] of vm.matchAll(/\bm\("(\w+)"/g)) assert.ok(k in MAS.es, "falta en más " + k);
console.log("idiomas: todo bien. Sin usar:", Object.keys(TX.es.ui).filter(k => !app.includes(`"${k}"`) && !/^(t_|dor)/.test(k)).join(" ") || "nada");
