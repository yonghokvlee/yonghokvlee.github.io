// El tejido de Pasito: todo el dibujo de la app sale de aquí. Dos hilos (grana y añil) sobre algodón blanco.
const GRANA = "#B4122F", ANIL = "#17244F", ALGODON = "#FFFFFF";
const PAR = { len: [GRANA, ALGODON, ANIL], sen: [ANIL, ALGODON, GRANA], aba: [ALGODON, GRANA, ANIL], soc: [GRANA, ANIL, ALGODON], mot: [ALGODON, ANIL, GRANA], auto: [ANIL, GRANA, ALGODON] };
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
const mod = (a, n) => ((a % n) + n) % n;
// Dibuja una cuadrícula: f(x, y) dice qué hilo va en cada punto; 0 deja ver el fondo.
function puntos(w, h, y0, hilos, f) {
  const p = {};
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = f(x, y); if (c) p[c] = (p[c] || "") + `M${x} ${y + y0}h.9v.86h-.9z`; }
  return Object.entries(p).map(([c, d]) => `<path fill="${hilos[c]}" d="${d}"/>`).join("");
}
// Un motivo por área: así se reconocen sin depender del color.
const FILA = {
  len: (x, y) => Math.abs(mod(x, 8) - 4) === y || Math.abs(mod(x, 8) - 4) === y - 1 ? 1 : 0,
  sen: (x, y) => { const d = Math.abs(mod(x, 8) - 3) + Math.abs(y - 3); return d === 3 || d === 0 ? 1 : d === 1 ? 2 : 0; },
  aba: (x, y) => mod(x, 8) <= y && y < 6 ? 1 : y === 6 ? 2 : 0,
  soc: (x, y) => { const d = Math.abs(mod(x, 6) - 2) + Math.abs(y - 3); return d === 2 ? 2 : d < 2 ? 1 : 0; },
  mot: (x, y) => mod(x + y, 8) < 3 && y > 0 && y < 6 ? 1 : mod(x - y, 8) === 0 ? 2 : 0,
  auto: (x, y) => { const a = mod(x, 8); return a < 7 && (y === 0 || y === 6 || a === 0 || a === 6) ? 2 : a === 3 && y === 3 ? 2 : a > 1 && a < 5 && y > 1 && y < 5 ? 2 : 0; },
};
// Una fila tejida (7 puntos de alto).
const fila = (area, y = 0) => { const [g, a, b] = PAR[area]; return `<rect y="${y}" width="56" height="7" fill="${g}"/>` + puntos(56, 7, y, { 1: a, 2: b }, FILA[area]); };
export const tela = areas => `<svg viewBox="0 0 56 ${Math.max(1, areas.length) * 8 - 1}" role="img" aria-hidden="true">${areas.map((a, i) => fila(a, i * 8)).join("")}</svg>`;
// La tela grande: cada actividad tiene su propia estrella, siempre la misma.
export function lienzo(semilla, area = "len") {
  const [g, a, b] = PAR[area], W = 56, H = 38, R = 13;
  const estrella = (x, y) => {
    const u = Math.abs(mod(x - 14, 28) - 14), v = Math.abs(y - 18.5) | 0, d = u + v; // se repite cada 28 puntos
    if (d > R) return 0;
    if (d === R || d === R - 1) return 1;
    if (d === R - 2) return 0;
    const p = Math.min(u, v), q = Math.max(u, v), n = hash(`${semilla}:${p}:${q}`), k = Math.floor(hash(semilla + d) * 3);
    return n < .34 ? k : [1, 2, 0][d % 3];
  };
  const f = (x, y) => {
    if (y < 3 || y > 34) return Math.abs(mod(x, 4) - 2) === (y < 3 ? y : 37 - y) ? 1 : (y === 2 || y === 35) && mod(x, 4) === 2 ? 2 : 0;
    const s = estrella(x, y); if (s) return s;
    const u = Math.abs(mod(x, 28) - 14), v = y < 19 ? y - 4 : 33 - y; // triángulos entre estrellas
    return (Math.abs(mod(x - 14, 28) - 14) + (Math.abs(y - 18.5) | 0) > R + 1) && 14 - u + v < 7 && v >= 0 ? (14 - u + v) % 2 ? 2 : 1 : 0;
  };
  return `<svg class="lienzo" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="${W}" height="${H}" fill="${g}"/>${puntos(W, H, 0, { 1: a, 2: b }, f)}</svg>`;
}
