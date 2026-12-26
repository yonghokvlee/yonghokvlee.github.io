// ¿Se puede saber qué horario deja más si solo se apunta "a qué horas trabajé" y el total del día?
// Se inventan repartidores cuya verdad se conoce, y se compara adivinar con el total contra apuntar cada horario.
// Supuesto: 2 pedidos por hora, cada uno de monto variable; viernes a domingo paga más; hay días buenos y malos.
// Uso: node scripts/adivinar.mjs [repartidores=3000]
const N = +(process.argv[2] || 3000); let s = 7;
const R = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const G = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R()), pois = m => { let k = 0, p = Math.exp(-m), a = p, u = R(); while (u > a && k < 99) { k++; p *= m / k; a += p; } return k; };
const LARGO = [6, 4, 3, 5], pick = L => L[Math.floor(R() * L.length)];
// Horarios: fijo = siempre los mismos; casi = a veces falta uno o cambia la duración; libre = cada día distinto
export const HORARIO = {
  fijo: () => { const B = pick([[1, 3], [1, 2, 3], [0, 1], [2, 3]]), H = B.map(k => 2 + Math.floor(R() * (LARGO[k] - 1))); return () => B.map((k, i) => [k, H[i]]); },
  casi: () => { const B = pick([[1, 3], [1, 2, 3], [0, 1, 3]]), H = B.map(k => 2 + Math.floor(R() * (LARGO[k] - 1))); return () => { const X = B.map((k, i) => [k, Math.max(1, Math.min(LARGO[k], H[i] + pick([-1, 0, 0, 0, 1])))]).filter(() => R() > .15); return X.length ? X : [[B[0], H[0]]]; }; },
  libre: () => () => { const X = [0, 1, 2, 3].filter(() => R() < .55).map(k => [k, 1 + Math.floor(R() * LARGO[k])]); return X.length ? X : [[3, 3]]; },
};
const inv = A => { const n = A.length, M = A.map((r, i) => [...r, ...r.map((_, j) => +(i === j))]); for (let i = 0; i < n; i++) { let p = i; for (let j = i; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j; [M[i], M[p]] = [M[p], M[i]]; const d = M[i][i]; for (let k = 0; k < 2 * n; k++) M[i][k] /= d; for (let j = 0; j < n; j++) if (j !== i) { const f = M[j][i]; for (let k = 0; k < 2 * n; k++) M[j][k] -= f * M[i][k]; } } return M.map(r => r.slice(n)); };
// Se parte de "todos los horarios dejan igual" y cada total mueve la cuenta. Devuelve lo esperado y la duda de cada diferencia
export function adivina(D) {
  const h = D.map(d => d.X.reduce((a, x) => a + x[1], 0)), m = D.reduce((a, d) => a + d.e, 0) / h.reduce((a, b) => a + b, 0), A = Array.from({ length: 4 }, (_, i) => Array.from({ length: 4 }, (_, j) => i === j ? 1 / .25 ** 2 : 0)), b = [0, 0, 0, 0];
  D.forEach((d, i) => { const fd = d.finde ? 1.12 : .95, v = .35 / h[i] + .015, y = d.e / (m * h[i] * fd) - 1, x = [0, 0, 0, 0]; for (const [k, q] of d.X) x[k] = q / h[i]; for (let p = 0; p < 4; p++) { b[p] += x[p] * y / v; for (let q = 0; q < 4; q++) A[p][q] += x[p] * x[q] / v; } });
  const V = inv(A); return { r: V.map(f => f.reduce((a, q, j) => a + q * b[j], 0)), V };
}
const veces = (D, k) => D.filter(d => d.X.some(x => x[0] === k)).length;
function prueba(tipo, dias, justo) {
  const o = { n: 0, adv: 0, cada: 0, noche: 0, azar: 0, dice: 0, dicebien: 0, cdice: 0, cdb: 0 };
  for (let i = 0; i < N; i++) {
    const v = justo ? [0, 0, 0, 0].map(() => .75 + R() * .6) : [.7 + R() * .3, .95 + R() * .3, .65 + R() * .3, 1.05 + R() * .4], hor = HORARIO[tipo](), D = [];
    for (let d = 0, w = 0; d < dias; w++) { if (w % 7 === 1) continue; d++; const finde = [4, 5, 6].includes(w % 7), dia = Math.exp(.12 * G()) * (finde ? 1.12 : .95), X = hor(), P = X.map(([k, h]) => { let e = 0; for (let n = pois(2 * h); n--;) e += 14 + R() * 22; return e * v[k] * dia; }); D.push({ finde, X, P, e: P.reduce((a, b) => a + b, 0) }); }
    const K = [0, 1, 2, 3].filter(k => veces(D, k) >= 3); if (K.length < 2) continue; o.n++;
    const mejor = [...K].sort((a, b) => v[b] - v[a])[0], ok = k => v[k] >= v[mejor] * .95;
    const { r, V } = adivina(D), [a, b] = [...K].sort((x, y) => r[y] - r[x]), sd = Math.sqrt(V[a][a] + V[b][b] - 2 * V[a][b]); o.adv += ok(a); if (r[a] - r[b] > 1.3 * sd) { o.dice++; o.dicebien += ok(a); }
    const c = K.map(k => { const L = D.filter(d => d.X.some(x => x[0] === k)).map(d => { const j = d.X.findIndex(x => x[0] === k); return d.P[j] / d.X[j][1]; }), m = L.reduce((x, y) => x + y, 0) / L.length; return { k, m, v: L.reduce((x, y) => x + (y - m) ** 2, 0) / (L.length - 1) / L.length }; }).sort((x, y) => y.m - x.m); o.cada += ok(c[0].k); if (c[0].m - c[1].m > 1.3 * Math.sqrt(c[0].v + c[1].v)) { o.cdice++; o.cdb += ok(c[0].k); }
    o.noche += ok([3, 1, 0, 2].find(k => K.includes(k))); o.azar += K.filter(ok).length / K.length;
  }
  const p = x => String(Math.round(100 * x / o.n)).padStart(4) + '%'; console.log(`${justo ? 'cualquiera' : 'noche mejor'}  ${tipo.padEnd(5)} ${String(dias).padStart(2)} días | azar ${p(o.azar)} | "siempre noche" ${p(o.noche)} | con el total ${p(o.adv)} | cada horario ${p(o.cada)} | se atreve: total ${p(o.dice)} (acierta ${Math.round(100 * o.dicebien / (o.dice || 1))}%), cada horario ${p(o.cdice)} (acierta ${Math.round(100 * o.cdb / (o.cdice || 1))}%)`);
}
for (const j of [1, 0]) for (const t in HORARIO) for (const d of [7, 14, 30, 60]) prueba(t, d, j);
// Y apuntando cada horario: ¿qué tan seguido acierta el que va ganando, según cuántas veces se ha apuntado cada uno?
export function confianza(veces, n = N * 4) {
  let bien = 0, mal = 0; for (let i = 0; i < n; i++) { const v = [0, 0].map(() => .75 + R() * .6), m = [0, 0]; for (let d = 0; d < veces; d++) { const dia = Math.exp(.12 * G()); for (const j of [0, 1]) { let e = 0; for (let k = pois(6); k--;) e += 14 + R() * 22; m[j] += e * v[j] * dia; } } const g = m[0] >= m[1] ? 0 : 1; v[g] >= v[1 - g] * .95 ? bien++ : mal++; } return Math.round(100 * bien / (bien + mal));
}
console.log('el que va ganando acierta, por veces apuntadas:', [1, 2, 3, 4, 8, 15].map(k => `${k}: ${confianza(k)}%`).join(' · '));
