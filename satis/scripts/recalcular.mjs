// Segundo cálculo, independiente del banco: lee solo el texto de la pregunta, la resuelve por otro camino
// (fuerza bruta o prueba con números) y exige que UNA sola opción sea correcta y que sea la del banco.
import { CALCULOS } from '../src/data/calculo.ts';
import { abrir } from '../src/data/banco.ts';
import { pathToFileURL } from 'node:url';

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', normal = (s) => String(s).replace(/−/g, '-').replace(/(\d),(?=\d{3})/g, '$1');
const poder = (s) => s.replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => '**(' + [...m].map((c) => (c === '⁻' ? '-' : SUP.indexOf(c))).join('') + ')');
const evaluar = (s, x = 0) => {
  let e = poder(normal(s)).replace(/×|·/g, '*').replace(/(\d)\s*x/g, '$1*x').replace(/(\d|x|\))\s*\(/g, (m, a, i, t) => (t.slice(0, i + 1).endsWith('**') ? m : a + '*(')).replace(/\)\s*x/g, ')*x');
  e = e.replace(/\*\*\*\(/g, '**(');
  return Function('x', `return (${e})`)(x);
};
const nums = (s) => (normal(s).replace(/[A-Za-z]₂|H₂O/g, ' ').match(/(?<![\d)\]])-?\d+(?:\.\d+)?/g) ?? []).map(Number);
const num = (o) => { const t = normal(o); if (/×/.test(t)) return evaluar(t.replace(/[a-z].*$/i, '')); const f = t.match(/^(-?\d+)\/(\d+)$/); return f ? f[1] / f[2] : Number((t.match(/-?\d+(?:\.\d+)?/) ?? [NaN])[0]); };
const casi = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b));
const PRUEBAS = [-7.3, -2, 0.41, 1.7, 5, 11.9];
/** El número maya está en el dibujo y no en el texto: se lee nivel por nivel. */
const MAYA = (_, f) => { const v = f.split(' ').slice(1).reduce((a, x) => a * 20 + +x, 0); return (o) => casi(num(o), v); };
const N = (f) => (q) => { const v = f(nums(q), q); return (o) => casi(num(o), v); };
const EXPR = (corta) => (q) => { const e = corta(normal(q)); return (o) => PRUEBAS.every((x) => casi(evaluar(o, x), evaluar(e, x))); };
const RAIZ = (de) => (q) => { const [a, b] = de(normal(q)); return (o) => casi(evaluar(a, num(o)), evaluar(b, num(o))); };
const lados = (q) => q.match(/Resolvé: (.*?)\./)[1].split(' = ');
const mcd = (a, b) => { let m = 1; for (let i = 1; i <= Math.min(a, b); i++) if (a % i === 0 && b % i === 0) m = i; return m; };
const contar = (n, k) => { let c = 0; for (let i = 0; i < 1 << n; i++) if ([...i.toString(2)].filter((x) => x === '1').length === k) c++; return c; };
const PESO = { H: 1, C: 12, N: 14, O: 16, Na: 23, S: 32, Ca: 40, Cl: 35.5, K: 39, Mg: 24, Fe: 56, Cu: 63.5, Al: 27 };
const SIMBOLO = { hidrógeno: 'H', helio: 'He', litio: 'Li', carbono: 'C', nitrógeno: 'N', oxígeno: 'O', flúor: 'F', sodio: 'Na', magnesio: 'Mg', aluminio: 'Al', silicio: 'Si', fósforo: 'P', azufre: 'S', cloro: 'Cl', potasio: 'K', calcio: 'Ca', hierro: 'Fe', cobre: 'Cu', zinc: 'Zn', plata: 'Ag', oro: 'Au', plomo: 'Pb', mercurio: 'Hg', yodo: 'I', estaño: 'Sn', bromo: 'Br', manganeso: 'Mn', níquel: 'Ni', cromo: 'Cr', bario: 'Ba', argón: 'Ar', neón: 'Ne', boro: 'B', berilio: 'Be' };
const ATOMICO = { H: 1, Li: 3, N: 7, O: 8, F: 9, Na: 11, Mg: 12, Al: 13, P: 15, S: 16, Cl: 17, K: 19, Ca: 20 };
const SUB = '₀₁₂₃₄₅₆₇₈₉';
export function atomos(f, por = 1, r = {}) {
  const t = [...f].map((c) => (SUB.includes(c) ? SUB.indexOf(c) : c)).join('');
  const re = /\(([^)]+)\)(\d*)|([A-Z][a-z]?)(\d*)/g; let m;
  while ((m = re.exec(t))) { if (m[1]) atomos(m[1], por * (Number(m[2]) || 1), r); else r[m[3]] = (r[m[3]] ?? 0) + por * (Number(m[4]) || 1); }
  return r;
}
const masa = (f) => Object.entries(atomos(f)).reduce((s, [e, n]) => s + PESO[e] * n, 0);
const DE = /(?:de|es|en) ([A-Z][A-Za-z₀-₉()]*)\?/;
const NOMBRES = { NaCl: 'Cloruro de sodio', 'Fe₂O₃': 'Óxido de hierro (III)', FeO: 'Óxido de hierro (II)', NaOH: 'Hidróxido de sodio', 'Ca(OH)₂': 'Hidróxido de calcio', 'H₂SO₄': 'Ácido sulfúrico', HCl: 'Ácido clorhídrico', 'HNO₃': 'Ácido nítrico', 'CaCO₃': 'Carbonato de calcio', 'CO₂': 'Dióxido de carbono', 'NH₃': 'Amoníaco', 'CuSO₄': 'Sulfato de cobre (II)', 'K₂O': 'Óxido de potasio' };
const nombre = (q) => { const f = q.match(/llama ([^\s?]+)/)[1]; return (o) => o === NOMBRES[f]; };
const balance = (q) => {
  const [izq, der] = q.match(/Balanceá: (.*?)\. /)[1].split(' → ').map((l) => l.split(' + '));
  return (o) => { const c = o.split(', ').map(Number); if (c.length !== izq.length + der.length) return false; const s = {};
    [...izq, ...der].forEach((f, i) => { for (const [e, n] of Object.entries(atomos(f))) s[e] = (s[e] ?? 0) + (i < izq.length ? 1 : -1) * n * c[i]; });
    return Object.values(s).every((v) => v === 0) && c.reduce(mcd) === 1; };
};
const suma = (v) => v.reduce((a, b) => a + b, 0), medio = (v) => [...v].sort((a, b) => a - b)[(v.length - 1) / 2];

export const REGLAS = {
  'mat-2-e1': N(([a, b, z]) => a - z + (b - z) + z),
  'mat-2-e2': N(([t, c, d, n]) => { for (let z = 0; z <= t; z++) if (c - z + (d - z) + z + n === t) return z; }),
  'mat-2-e3': N(([b]) => Math.round(Math.cbrt(b)) ** 2),
  'mat-2-e4': N((_, q) => evaluar(q.match(/es (.*)\?/)[1].replace(/(\d+\/\d+)/g, '($1)'))),
  'mat-2-e5': N(([a, b, , d]) => a / b / (1 / d)),
  'mat-2-e6': (q) => { const f = { 'dos quintos': 2 / 5, 'tres quintos': 3 / 5, 'tres cuartos': 3 / 4, 'dos tercios': 2 / 3, 'tres octavos': 3 / 8 }[q.match(/, (\S+ \S+) llegan/)[1]], t = nums(q)[0]; return (o) => casi(num(o), t * (1 - f)); },
  'mat-3-e1': N((_, q) => { const [, e, n] = normal(q).match(/1:(\d+)\D+?(\d+) cm/).map(Number); return e * n / 100; }),
  'mat-3-e2': N(([a, b, c]) => (a / b) * c),
  'mat-3-e3': N(([n]) => n / 0.01),
  'mat-3-e4': N(([n]) => n / 0.001),
  'mat-3-e5': N(([k, g]) => k * 1000 - g),
  'mat-3-e6': N(([p, n]) => p * n),
  'mat-6-e1': N((_, q) => { const [, e, a] = normal(q).match(/dividir (.*) entre x - (\d+)/); return evaluar(e, Number(a)); }),
  'mat-6-e2': (q) => { const b = Number(normal(q).match(/x - (\d+)/)[1]); return (o) => num(o) - b === 0; },
  'mat-9-e1': N(([a, x, y]) => a * Math.sin((y * Math.PI) / 180) / Math.sin((x * Math.PI) / 180)),
  'mat-10-e1': N((v) => { let c = 0; for (const a of v) for (const b of v) for (const d of v) if (a !== b && b !== d && a !== d) c++; return c; }),
  'mat-10-e2': N(([n]) => contar(n, 3)),
  'fis-0-e1': N((_, q) => q.match(/0\.(\d+)/)[1].replace(/^0+/, '').length),
  'fis-0-e2': N((_, q) => q.match(/(\d+\.\d+)/)[1].length - 1),
  'fis-1-e1': N(([, e, f]) => f / e),
  'fis-1-e2': N(([a]) => Math.round(a * Math.sin(Math.PI / 6) * 1e9) / 1e9),
  'fis-1-e3': N(([a, b]) => Math.hypot(a, b)),
  'fis-1-e4': N((_, q) => { const [a, b, c, d] = normal(q).match(/-?\d+/g).map(Number); return a * c + b * d; }),
  'fis-2-e1': N(([a, b]) => Math.hypot(a, b)),
  'fis-2-e2': N(([a, t]) => { let v = 0; for (let i = 0; i < t; i++) v += a; return v; }),
  'fis-3-e1': N(([v, , t]) => (v / 2) * t),
  'fis-3-e2': N(([a, b]) => a + b),
  'fis-3-e3': N(([a, b]) => Math.hypot(a, b)),
  'fis-6-e1': N(([k, x]) => 0.5 * k * x * x),
  'fis-7-e1': N(([a, b, v]) => (a * v) / b),
  'fis-7-e2': N(([m, b, v]) => (b * v) / m),
  'qui-1-e1': N((_, q) => q.match(/0\.(\d+)/)[1].replace(/^0+/, '').length),
  'qui-1-e2': N((_, q) => evaluar(q.match(/es (.*)\?/)[1])),
  'qui-1-e3': N(([m, n]) => (m / 1000) * n),
  'qui-7-e1': N((_, q) => (Number(q.match(/de (\d+) moles/)[1]) * 2) / 3),
  'qui-7-e3': (q) => { const [x, y] = q.match(/pH (\d+)/g).map((s) => Number(s.slice(3))); const n = (p) => (p < 7 ? 'ácid' : 'básic'); return (o) => (/^Los dos/.test(o) ? n(x) === n(y) && o.includes(n(x)) : o.startsWith(`El primero es ${n(x)}`) && o.endsWith(`${n(y)}o`)); },
  // Ácido de Lewis: el ion positivo o el compuesto de boro; las bases del banco tienen par libre.
  'qui-7-e4': (q) => { const [, x, y] = q.match(/entre (\S+) y (\S+),/), es = (f) => /⁺$|^B/.test(f); return (o) => (es(x) !== es(y)) && o === (es(x) ? x : y); },
  'qui-7-e2': N((_, q) => (Number(q.match(/de (\d+) g/)[1]) / 16) * 44),
  'mat-0-c1': MAYA, 'mat-0-c2': MAYA, 'mat-0-c3': (q) => { const v = nums(q)[0]; return (o) => parseInt(o, 2) === v; },
  'mat-0-c4': MAYA, 'mat-0-c5': N((_, q) => parseInt(q.match(/[01]{2,}/)[0], 2)),
  'mat-2-c1': N((_, q) => evaluar(q.match(/es (.*)\?/)[1])), 'mat-2-c2': N(([a, b]) => mcd(a, b)), 'mat-2-c3': N(([a, b]) => { let m = a; while (m % b) m += a; return m; }),
  'mat-2-c4': N((v) => { let t = v[0]; for (let i = 1; i < v.at(-1); i++) t += v[1] - v[0]; return t; }), 'mat-2-c5': N((_, q) => evaluar(q.match(/es (.*)\?/)[1])),
  'mat-2-c6': N((_, q) => evaluar(q.match(/es (.*)\?/)[1])), 'mat-2-c7': N((v) => { let t = v[0]; for (let i = 1; i < v.at(-1); i++) t *= v[1] / v[0]; return t; }), 'mat-2-c8': N((_, q) => evaluar(q.match(/es (.*)\?/)[1])),
  'mat-3-c1': N(([p, n]) => (n / 100) * p), 'mat-3-c2': N(([n, p]) => n - (n / 100) * p), 'mat-3-c3': N(([a, c, b]) => (c / a) * b), 'mat-3-c4': N(([a, d, b]) => (a * d) / b),
  'mat-3-c5': N(([a, p]) => (a / p) * 100), 'mat-3-c6': N(([t, a, b]) => (t / (a + b)) * Math.max(a, b)), 'mat-3-c7': N(([n, s, b]) => n * (1 + s / 100) * (1 - b / 100)),
  'mat-4-c1': EXPR((q) => q.replace('Sumá: ', '')), 'mat-4-c2': EXPR((q) => q.split(' es igual')[0]), 'mat-4-c3': EXPR((q) => q.split(' es igual')[0]), 'mat-4-c4': EXPR((q) => q.split(' es igual')[0]),
  'mat-4-c5': N((v, q) => evaluar(normal(q).match(/vale (.*)\?/)[1], v[0])),
  'mat-5-c1': RAIZ(lados), 'mat-5-c2': RAIZ(lados), 'mat-5-c6': RAIZ(lados), 'mat-5-c7': RAIZ(lados),
  'mat-5-c3': (q) => { const e = normal(q).match(/Resolvé: (.*?)\.?$/)[1], P = Array.from({ length: 401 }, (_, i) => i / 4 - 50 + 0.1); const v = (s, x) => evaluar(s, x); return (o) => P.every((x) => v(e, x) === v(normal(o), x)); },
  'mat-5-c4': (q) => { const s = nums(q)[0]; return (o) => num(o) * 2 + 1 === s; }, 'mat-5-c5': N(([s, d]) => { for (let x = -200; x <= 200; x += 0.5) if (x - (s - x) === d) return x; }),
  'mat-6-c1': EXPR((q) => q.match(/Factorizá (.*)\./)[1]), 'mat-6-c2': EXPR((q) => q.match(/Factorizá (.*)\./)[1]), 'mat-6-c7': EXPR((q) => q.match(/Factorizá (.*)\./)[1]), 'mat-9-c8': (q) => { const [, f, g] = q.match(/(sen|cos|tan) (\d+)°/), v = Math[{ sen: 'sin', cos: 'cos', tan: 'tan' }[f]](g * Math.PI / 180); return (o) => casi(Function(`return ${o.replace(/√(\d)/g, 'Math.sqrt($1)')}`)(), v); }, 'mat-6-c4': EXPR((q) => q.match(/Factorizá (.*)\./)[1]), 'mat-6-c5': EXPR((q) => q.match(/Factorizá (.*)\./)[1]),
  'mat-6-c3': (q) => { const e = normal(q).match(/de (x.*) = 0/)[1]; return (o) => { const [a, b] = normal(o).split(' y ').map(Number); return a !== b && evaluar(e, a) === 0 && evaluar(e, b) === 0; }; },
  'mat-7-c1': N((_, q) => { const m = normal(q).match(/f\(x\) = (.*), ¿cuánto es f\((-?\d+)\)/); return evaluar(m[1], +m[2]); }), 'mat-7-c3': N((_, q) => { const m = normal(q).match(/f\(x\) = (.*), ¿cuánto es f\((-?\d+)\)/); return evaluar(m[1], +m[2]); }),
  'mat-7-c2': N(([a, b, c, d]) => (d - b) / (c - a)), 'mat-7-c4': RAIZ((q) => { const m = q.match(/f\(x\) = (.*) y f\(x\) = (-?\d+)/); return [m[1], m[2]]; }), 'mat-7-c5': N(([f, k, n]) => f + k * n),
  'mat-7-c6': (q) => { const e = normal(q).match(/y = (.*)\?/)[1]; return (o) => [1, 2.5].every((d) => casi(evaluar(e, num(o) - d), evaluar(e, num(o) + d))); },
  'mat-8-c1': N(([b, h]) => (b * h) / 2), 'mat-8-c2': N(([n]) => (n - 2) * 180), 'mat-8-c3': N(([a, b]) => 180 - a - b), 'mat-8-c4': N(([a]) => a * a * a), 'mat-8-c5': N(([a, b]) => a + b + a + b), 'mat-8-c6': N(([a, b, c]) => a * b * c), 'mat-8-c7': N(([a, b, h]) => ((a + b) / 2) * h),
  'mat-9-c1': N(([a, b]) => Math.hypot(a, b)), 'mat-9-c2': N(([h, a]) => Math.sqrt(h * h - a * a)), 'mat-9-c3': N((v) => (v[1] / v[0]) * v[3]), 'mat-9-c4': N(([a]) => 90 - a), 'mat-9-c5': N(([h]) => h * 0.5), 'mat-9-c6': N(([p, s, S]) => (p / s) * S),
  'mat-10-c1': N((v) => suma(v) / v.length), 'mat-10-c2': N(medio), 'mat-10-c3': N(([a, b]) => a / (a + b)), 'mat-10-c4': N(([n]) => { let f = 1; while (n) f *= n--; return f; }), 'mat-10-c5': N(([n]) => contar(n, 2)),
  'mat-10-c6': N((v) => v.find((x, i) => v.indexOf(x) !== i)), 'mat-10-c7': N(([a, b, c]) => a * b * c), 'mat-10-c8': N(([n, m, M]) => M * (n + 1) - m * n),
  'mat-0-c6': N((v) => { let k = 0, n = v[1]; while (n >= 20) { n -= 20; k++; } return k; }), 'mat-2-c9': N((_, q) => evaluar(q.match(/es (.*)\?/)[1])), 'mat-3-c8': (q) => { const [p, f] = nums(q); return (o) => casi(num(o) * (1 - p / 100), f); }, 'mat-3-c9': N(([c, i, a]) => { let t = 0; for (let k = 0; k < a; k++) t += (c * i) / 100; return t; }),
  'mat-5-c8': (q) => { const [M, h] = nums(q); return (o) => M + num(o) === 2 * (h + num(o)); }, 'mat-7-c7': N((_, q) => { const m = q.match(/y = (.*?) pasa por x = (\d+)/); return evaluar(m[1], +m[2]); }), 'mat-8-c8': (q) => { const [k, p] = nums(q); return (o) => { const a = num(o); return a + a + k * a + k * a === p; }; }, 'mat-8-c9': (q) => { const a = nums(q)[0]; return (o) => (num(o) / 4) ** 2 === a; },
  'mat-9-c7': (q) => { const [h, a] = nums(q); return (o) => a * a + num(o) ** 2 === h * h; }, 'mat-10-c9': N(([n]) => { let c = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) c++; return c; }), 'mat-10-c10': N((v) => Math.max(...v) - Math.min(...v)),
  'fis-0-c1': N(([n]) => n), 'fis-0-c2': N((v) => (v.at(-1) * 1000) / 3600), 'fis-0-c3': N(([k]) => k * 1000),
  'fis-1-c1': N(([a, b]) => Math.hypot(a, b)), 'fis-1-c2': N(([a, b]) => Math.abs(a - b)), 'fis-1-c3': N(([f, g]) => f * Math.cos((g * Math.PI) / 180)),
  'fis-2-c1': N(([d, t]) => d / t), 'fis-2-c2': N(([v, t]) => v * t), 'fis-2-c3': N(([a, b, t]) => (b - a) / t), 'fis-2-c4': N(([v, a, t]) => v + a * t), 'fis-2-c5': N(([a, t]) => (a * t * t) / 2),
  'fis-3-c1': N(([v, t]) => v * t), 'fis-3-c2': N(([v, r]) => (v * v) / r), 'fis-4-c1': N(([t, g]) => g * t), 'fis-4-c2': N(([t, g]) => (g * t * t) / 2), 'fis-4-c3': N(([v, g]) => v / g),
  'fis-5-c1': N(([m, a]) => m * a), 'fis-5-c2': N(([f, m]) => f / m), 'fis-5-c3': N(([m, g]) => m * g), 'fis-5-c4': N(([m, f, r]) => (f - r) / m),
  'fis-6-c1': N(([f, d]) => f * d), 'fis-6-c2': N(([m, v]) => (m * v * v) / 2), 'fis-6-c3': N(([m, h, g]) => m * g * h), 'fis-6-c4': N(([w, t]) => w / t), 'fis-7-c1': N(([m, v]) => m * v), 'fis-7-c2': N(([f, t]) => f * t),
  'fis-8-c1': N(([m, v]) => (m * v) / (2 * m)),
  'qui-1-c1': N(([m, v]) => m / v), 'qui-1-c2': N(([g]) => g / 1000), 'qui-1-c3': N(([c, k]) => c + k), 'qui-1-c4': N(([n]) => n),
  'qui-3-c1': N(([z, a]) => a - z), 'qui-3-c2': N((_, q) => { const m = q.match(/ion ([A-Z][a-z]?)([²³]?)([⁺⁻])/); return ATOMICO[m[1]] - (m[3] === '⁺' ? 1 : -1) * (m[2] ? SUP.indexOf(m[2]) : 1); }),
  'qui-3-c3': (q) => { const s = SIMBOLO[q.match(/(?:del|de la|de) (\S+)\?/)[1]]; return (o) => o === s; },
  'qui-5-c1': N((_, q) => masa(q.match(DE)[1])), 'qui-5-c2': N(([n], q) => n * masa(q.match(DE)[1])), 'qui-5-c3': N(([g], q) => g / masa(q.match(DE)[1])),
  'mat-3-d1': N(([a, b]) => { let t = 0; while (t < 99 && Math.abs(t / a + t / b - 1) > 1e-9) t++; return t; }),
  'mat-5-d1': N(([n, T, p, q]) => { for (let a = 0; a <= n; a++) if (a * p + (n - a) * q === T) return a; }),
  'mat-7-d1': N(([A, m, B, b]) => { for (let x = 0; x < 500; x++) if (A + m * x === B + b * x) return x; }),
  'mat-8-d1': N(([a, b, l]) => { let n = 0; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) if (i >= l || j >= l) n++; return n; }),
  'mat-9-d1': N(([h, a]) => { for (let b = 1; b < h; b++) if (a * a + b * b === h * h) return a * b; }),
  'mat-10-d1': N(([s]) => { let n = 0; for (let i = 1; i < 7; i++) for (let j = 1; j < 7; j++) if (i + j === s) n++; return n / 36; }),
  'fis-2-d1': N(([D, a, b]) => { for (let t = 0; t < 99; t++) if (a * t === D - b * t) return t; }),
  'fis-4-d1': N(([v]) => { let y = 0, x = v; const dt = 1e-3; while (x > 1e-9) { y += (x - 5 * dt) * dt; x -= 10 * dt; } return Math.round(y); }),
  'fis-5-d1': N(([F, m, n]) => F - m * (F / (m + n))),
  'fis-6-d1': N((v, q) => 10 * Math.sqrt((2 * +q.match(/desde (\d+) m/)[1]) / 10)),
  'fis-8-d1': N(([m, u, n]) => (m * u) / (m + n)),
  'qui-5-d1': N((v, q) => (+q.match(/de (\d+) g de H₂/)[1] / 4) * 2 * 18),
  'qui-1-d1': N(([V, p, W]) => ((V * p) / 100 / W) * 100),
  'qui-5-c4': N((_, q) => { const m = q.match(/átomos de (\S+) hay.*de (\S+)\?/); return atomos(m[2])[SIMBOLO[m[1]]]; }), 'qui-7-c1': N((v, q) => 2 * +q.match(/de (\d+) moles? de O₂/)[1]),
};
export function recalcular(veces = 400) {
  const mal = [];
  for (const { id } of CALCULOS) {
    const regla = REGLAS[id] ?? (/^qui-6-n/.test(id) ? nombre : /^qui-7-b/.test(id) ? balance : null);
    if (!regla) { mal.push(`${id}: sin segundo cálculo`); continue; }
    for (let s = 0; s < veces; s++) {
      const p = abrir(id, s);
      try { const vale = regla(p.q, p.f), si = p.op.filter(vale); if (si.length !== 1 || si[0] !== p.ok) { mal.push(`${id} #${s}: ${p.q} banco=${p.ok} segundo=${JSON.stringify(si)} de ${JSON.stringify(p.op)}`); break; } }
      catch (e) { mal.push(`${id} #${s}: ${p.q} ${e.message}`); break; }
    }
  }
  return mal;
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) { const m = recalcular(); console.log(m.length ? m.join('\n') : `Las ${CALCULOS.length} clases de cálculo coinciden con el segundo cálculo, 400 variantes cada una.`); process.exit(m.length ? 1 : 0); }
