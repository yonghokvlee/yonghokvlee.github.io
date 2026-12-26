// Música de fondo original en 6/8, para marimba. Se escribe por compases de seis octavos (0 = silencio).
export const OCTAVO = 0.185;
const AC = {
  C: [0, 4, 7],
  F: [5, 9, 0],
  G: [7, 11, 2],
  G7: [7, 11, 2, 5],
  Am: [9, 0, 4],
  Em: [4, 7, 11],
  Dm: [2, 5, 9],
  Bb: [10, 2, 5],
  C7: [0, 4, 7, 10],
  Gm: [7, 10, 2],
};
const parte = (acordes, notas) => {
  const n = notas.split('|').map(x => x.trim().split(/\s+/).map(Number));
  return acordes.split(' ').map((a, i) => ({ nom: a, ac: AC[a], m: n[i] }));
};
const uno = {
  A: parte(
    'C C F C F C G C',
    '76 0 79 84 0 79|76 79 76 72 0 0|77 0 81 84 0 81|79 0 76 79 0 0|81 0 77 81 84 81|79 0 76 72 0 76|74 77 79 83 79 77|76 0 74 72 0 0',
  ),
  B: parte(
    'Am Em F C F C G7 G',
    '81 0 84 88 0 84|83 0 79 76 0 0|77 81 84 81 0 77|79 0 84 79 0 0|81 0 84 86 84 81|84 0 79 76 0 79|77 0 74 71 74 77|79 0 83 79 0 0',
  ),
  C: parte(
    'F G C Am F G C C',
    '84 0 81 77 0 81|83 0 79 74 0 79|84 79 76 79 84 88|84 0 81 76 0 0|81 84 81 77 0 81|79 83 86 83 0 79|84 0 88 84 0 79|84 0 0 72 0 0',
  ),
};
const dos = {
  A: parte(
    'F C7 F Dm Bb F C7 F',
    '81 0 84 89 0 84|82 0 79 76 0 79|81 77 81 84 0 0|86 0 81 77 0 0|82 0 86 89 86 82|84 0 81 77 0 81|79 82 79 76 0 72|77 0 81 77 0 0',
  ),
  B: parte(
    'Dm Dm Gm C Bb F C7 C',
    '86 0 89 86 81 0|77 81 86 81 0 0|82 0 86 82 79 0|84 0 79 76 0 0|86 82 77 82 0 86|84 0 81 84 0 0|82 79 76 79 82 84|84 0 82 79 0 0',
  ),
  C: parte(
    'Bb C Dm Am Bb C F F',
    '89 0 86 82 0 86|88 0 84 79 0 84|86 0 81 77 81 86|84 0 81 76 0 0|82 86 89 86 0 82|84 88 84 79 0 82|81 0 84 89 0 84|89 0 0 77 0 0',
  ),
};
// v: 0 sencilla, 1 a dos voces, 2 solo acompañamiento con melodía una octava abajo
const arma = p => ({
  compases: [
    ['A', 0],
    ['A', 1],
    ['B', 0],
    ['A', 1],
    ['C', 0],
    ['C', 1],
    ['B', 2],
    ['A', 1],
  ].flatMap(([k, v]) => p[k].map((c, i) => ({ ...c, v, i }))),
});
export const PIEZAS = [arma(uno), arma(dos)];
const hz = n => 440 * 2 ** ((n - 69) / 12),
  cerca = (ac, tope) => {
    for (let n = tope; ; n--) if (ac.includes(n % 12)) return n;
  };
// Cada compás en notas: [segundo, nota, volumen]
export function partitura(P) {
  const l = [],
    r = [];
  P.compases.forEach((c, k) => {
    const t = k * 6 * OCTAVO,
      bajo = 36 + c.ac[0] + (c.ac[0] < 5 ? 12 : 0); // raíz entre fa1 y mi2
    l.push([t, bajo, 0.34], [t + 3 * OCTAVO, c.i % 2 ? bajo + 12 : bajo + 7, 0.26]);
    for (const s of [2, 5]) {
      const a = cerca(c.ac, 66),
        b = cerca(c.ac, a - 1);
      l.push([t + s * OCTAVO, a, 0.1], [t + s * OCTAVO, b, 0.09]);
    }
    c.m.forEach((n, s) => {
      if (!n) return;
      const h = n - (c.v === 2 ? 12 : 0),
        q = t + s * OCTAVO;
      l.push([q, h, s % 3 ? 0.17 : 0.22]);
      if (c.v === 1) l.push([q + 0.008, cerca(c.ac, h - 3), 0.1]);
    });
    for (let s = 0; s < 6; s++) r.push([t + s * OCTAVO, s % 3 ? 0.012 : 0.028]);
  });
  return { notas: l, chinchin: r, dura: P.compases.length * 6 * OCTAVO };
}
// Mezcla la pieza una sola vez, por partes, para no trabar la pantalla. La cola del final entra al principio y la vuelta no se nota.
export async function hacer(A, P, fr = 24000) {
  const { notas, chinchin, dura } = partitura(P),
    N = Math.round(dura * fr),
    B = A.createBuffer(1, N, fr),
    y = B.getChannelData(0),
    hechas = {};
  const muestra = n =>
    (hechas[n] ||= (() => {
      const d = n < 55 ? 0.9 : 0.6,
        x = new Float32Array((d * fr) | 0),
        w = (2 * Math.PI * hz(n)) / fr,
        alto = hz(n) * 3.93 < fr / 2.2 ? 0.2 : 0;
      for (let i = 0; i < x.length; i++) {
        const s = i / fr;
        x[i] =
          (Math.sin(w * i) * Math.exp(-s * (n < 55 ? 4.2 : 7)) + alto * Math.sin(w * 3.93 * i) * Math.exp(-s * 28)) *
          Math.min(1, s / 0.004) *
          Math.min(1, (d - s) / 0.03);
      }
      return x;
    })());
  const rs = new Float32Array((fr * 0.05) | 0);
  let ant = 0;
  for (let i = 0; i < rs.length; i++) {
    const r = Math.random() * 2 - 1;
    rs[i] = (r - ant) * 0.6 * (1 - i / rs.length) ** 3;
    ant = r;
  } // semillas de chinchín
  const pega = (t, x, v) => {
    let j = Math.round(t * fr) % N;
    for (let i = 0; i < x.length; i++) {
      y[j] += x[i] * v;
      if (++j === N) j = 0;
    }
  };
  let k = 0;
  for (const [t, n, v] of notas) {
    pega(t, muestra(n), v);
    if (++k % 120 === 0) await new Promise(r => setTimeout(r, 0));
  }
  for (const [t, v] of chinchin) pega(t, rs, v * 1.6);
  return B;
}
