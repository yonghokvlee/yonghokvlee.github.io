// Adivina de verdad para qué lado va la persona, solo con lo que ya hizo. d: -1 izquierda, 1 derecha. g: si pegó.
const cuenta = (h, f) => { let a = 0, b = 0; for (let i = 1; i < h.length; i++) { const r = f(h, i); if (r === null) continue; const peso = .93 ** (h.length - 1 - i); b += peso; if (r) a += peso; } return [a, b]; };
const p = ([a, b], base) => (a + base * 2) / (b + 2);
const voces = [
  h => { const u = h.at(-1); if (!u) return .6; const q = p(cuenta(h, (x, i) => x[i - 1].g === u.g ? x[i].d === x[i - 1].d : null), u.g ? .62 : .36); return u.d > 0 ? q : 1 - q; },
  h => { const n = h.length; if (n < 2) return .55; const a = h[n - 1].d, b = h[n - 2].d; return p(cuenta(h, (x, i) => i > 1 && x[i - 1].d === a && x[i - 2].d === b ? x[i].d > 0 : null), a === b ? (a > 0 ? .35 : .65) : .5); },
  h => p(cuenta(h, (x, i) => x[i].d > 0), .54),
];
// Cada voz pesa según cuánto ha atinado últimamente.
export function adivina(h) {
  let s = 0; const cola = Math.max(1, h.length - 14);
  for (const v of voces) { let ok = 1, n = 2; for (let i = cola; i < h.length; i++) { ok += (v(h.slice(0, i)) > .5) === (h[i].d > 0) ? 1 : 0; n++; } const q = v(h); s += Math.log(q / (1 - q)) * Math.max(.1, ok / n - .3); }
  return Math.abs(s) < .02 ? (Math.random() < .5 ? -1 : 1) : s > 0 ? 1 : -1;
}
