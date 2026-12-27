// Los compañeros, dibujados con tiza. Trazos propios: cabeza, pelo y una boca que cambia según cómo les va.
const CAB = "M50 19C71 18 84 34 83 54C82 75 67 88 49 88C31 88 17 74 17 53C17 33 30 20 50 19";
const OJO = { n: "M37 52v5M63 52v5", f: "M33 55q4-6 8 0M59 55q4-6 8 0", t: "M34 53q4 4 8 1M58 54q4 3 8-1" }, BOCA = { n: "M41 71q9 5 18-1", f: "M37 67q13 17 26 0z", t: "M41 75q9-8 18 0" };
const P = { // b: tiza blanca, a: tiza amarilla, l: relleno suave
  tito: { b: "M20 44L25 24L35 32L41 14L51 28L61 13L66 30L77 22L80 44" },
  lupe: { b: "M50 19C40 25 26 32 18 48M50 19C60 25 74 32 82 48M15 55q-8 5 0 10q-8 5 0 10q-7 5 0 10M85 55q8 5 0 10q8 5 0 10q7 5 0 10", a: "M9 88l6-3l6 3M79 88l6-3l6 3" },
  beto: { b: "M16 42C18 12 80 10 84 41ZM83 41q9-1 14 5", l: "M16 42C18 12 80 10 84 41Z", a: "M50 14v26" },
  sofi: { b: "M20 42C30 36 40 32 50 24C58 33 70 37 80 41M39 18q-3-12 11-13q14 1 11 13", a: "M27 54a10 10 0 1 0 20 0a10 10 0 1 0-20 0M53 54a10 10 0 1 0 20 0a10 10 0 1 0-20 0M47 53q3-2 6 0" },
  chejo: { b: "M18 46q-9-7 0-14q-2-11 10-11q3-11 14-7q8-9 16 0q11-4 14 7q12 0 10 11q9 7 0 14", a: "M27 66h.1M32 69h.1M68 69h.1M73 66h.1" },
  memo: { b: "M22 40Q30 20 48 27Q44 14 60 15Q56 22 78 38M18 50q-7-1-6 6q1 6 7 5M82 50q7-1 6 6q-1 6-7 5", diente: 1 },
  nina: { b: "M18 92C8 60 10 12 50 12C90 12 92 60 82 92M22 42C36 40 44 36 48 26C54 36 66 41 78 42", a: "M14 74a3 3 0 1 0 6 0a3 3 0 1 0-6 0M80 74a3 3 0 1 0 6 0a3 3 0 1 0-6 0" },
  dire: { b: "M19 48C18 26 34 22 50 26C66 22 82 26 81 48M34 21q-6-17 16-17q22 0 16 17M30 44l12 2M70 44l-12 2", a: "M27 56h18v9h-18zM55 56h18v9h-18zM45 59h10M36 94h.1M43 96h.1M50 97h.1M57 96h.1M64 94h.1" },
};
export const TITULARES = Object.keys(P).filter(k => k !== "dire");
export const cara = (k, m = "n", x = "") => { const p = P[k]; return `<svg class="cara ${x}" viewBox="0 0 100 100" aria-hidden="true"><path class="r" d="${CAB}"/>${p.l ? `<path class="r2" d="${p.l}"/>` : ""}<path d="${CAB}"/><path d="${p.b}"/>${p.a ? `<path class="a" d="${p.a}"/>` : ""}<path d="${OJO[m]}"/><path class="${m === "f" ? "bf" : ""}" d="${BOCA[m]}"/>${p.diente && m !== "t" ? `<path d="M50 ${m === "f" ? 67 : 73}v5"/>` : ""}</svg>`; };
