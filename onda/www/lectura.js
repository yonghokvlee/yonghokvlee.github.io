// Arma la lectura del día y la compatibilidad. Todo sale del calendario: misma fecha, misma lectura.
import * as S from "./saju.js";
const lim = (x, a, b) => Math.min(b, Math.max(a, x));
// Número fijo por persona y día, para variar sin azar.
const h = (...a) => { let x = 2166136261; for (const v of a) { x ^= v + 1; x = Math.imul(x, 16777619); x ^= x >>> 13; } return x >>> 0; };

//            par riv cre exp opo cos ret ord int cui
const BASE = {
  amor:    [3, 2, 4, 3, 4, 4, 2, 3, 2, 4],
  trabajo: [3, 2, 3, 4, 4, 4, 2, 5, 3, 3],
  animo:   [4, 3, 5, 4, 4, 3, 2, 3, 3, 4],
};
const RAMA = [0, 1, 1, -1, -1, 0];
export const AREAS = ["amor", "trabajo", "animo"];

// Cada persona recorre las frases en su propio orden, sin repetir hasta agotarlas.
const CUANTAS = [8, 8, 12]; // frases por banda en txt-*.js
const EPOCA = S.jdn(2026, 12, 1);
const paso = (n, seed, j) => { const k = [1, 5, 7, 11, 13, 17].filter(p => n % p || p === 1); return S.mod(j * k[seed % k.length] + seed, n); };

const semilla = yo => h(yo.d, yo.a, yo.m);
function nivel(yo, j, i) {
  const hoy = S.pilarDia(j), rel = S.relacion(yo.d % 10, hoy % 10), rama = S.ramas(yo.d % 12, hoy % 12);
  return lim(BASE[AREAS[i]][rel] + RAMA[rama] + [0, 0, 1, -1, 0][h(semilla(yo), j, i) % 5], 1, 5);
}
const banda = n => n < 3 ? 0 : n < 4 ? 1 : 2;
// Cuántos días de esta banda hubo antes: así cada frase espera su turno y no vuelve pronto.
const cuenta = {};
function turno(yo, j, i) {
  const k = semilla(yo) + "." + i, c = cuenta[k] = cuenta[k] || [[0, 0, 0]];
  for (let n = c.length; n <= Math.max(0, j - EPOCA); n++) { const x = [...c[n - 1]]; x[banda(nivel(yo, EPOCA + n - 1, i))]++; c.push(x); }
  return c[Math.max(0, j - EPOCA)][banda(nivel(yo, j, i))];
}

export function lectura(yo, j) {
  const hoy = S.pilarDia(j), rel = S.relacion(yo.d % 10, hoy % 10), rama = S.ramas(yo.d % 12, hoy % 12), sem = semilla(yo);
  const niv = {}, frase = {};
  AREAS.forEach((a, i) => { niv[a] = nivel(yo, j, i); const b = banda(niv[a]); frase[a] = [b, paso(CUANTAS[b], h(sem, i, b), turno(yo, j, i))]; });
  // Un día cuesta arriba nunca sale "Bueno": el número y el título dicen lo mismo.
  const punt = lim(Math.round(29 + (niv.amor + niv.trabajo + niv.animo) * 4.3 + h(sem, j, 9) % 5), 40, rel === 6 ? 65 : 98);
  return { j, hoy, rel, rama, niv, frase, punt, dia: [rel, S.mod(Math.floor(j / 10) + sem, 12)], ramaT: [rama, h(sem, j, 3) % 3], haz: paso(30, h(sem, 4), j), evita: paso(30, h(sem, 5), j) };
}

// El año: su pilar frente al mío, y los meses que más y menos me favorecen.
export function anual(yo, y) {
  const a = S.pilares({ y, m: 6, d: 15 }).a, con = p => { const r = S.relacion(yo.d % 10, p % 10); return BASE.amor[r] + BASE.trabajo[r] + BASE.animo[r] + 2 * RAMA[S.ramas(yo.d % 12, p % 12)]; };
  const meses = Array.from({ length: 12 }, (_, i) => ({ i, n: con(S.pilares({ y, m: i + 1, d: 15 }).m) })), orden = [...meses].sort((p, q) => q.n - p.n || p.i - q.i);
  return { y, a, rel: S.relacion(yo.d % 10, a % 10), rama: S.ramas(yo.d % 12, a % 12), buenos: orden.slice(0, 3).map(m => m.i).sort((p, q) => p - q), calma: orden.at(-1).i };
}

// Compatibilidad. Solo usa el pilar del día y el del año, que es lo único que viaja en el enlace.
export function compat(a, b) {
  const v = S.vinculo(a.d % 10, b.d % 10), r = S.ramas(a.d % 12, b.d % 12), ra = S.ramas(a.a % 12, b.a % 12);
  const [x, y] = [a.d * 60 + a.a, b.d * 60 + b.a].sort((p, q) => p - q);
  const n = 58 + [6, 9, 1, 1, 9, 17][v] + [5, 14, 11, -9, -4, 2][r] + [2, 5, 4, -4, -2, 0][ra] + h(x, y) % 5;
  const punt = lim(n, 40, 98);
  return { punt, v, r, banda: punt < 60 ? 0 : punt < 76 ? 1 : 2 };
}
// "¿Quién de los dos?": tres cosas y a quién le toca cada una. Sale igual en los dos teléfonos.
export function quien(a, b, vuelta, n) {
  const ca = a.d * 60 + a.a, cb = b.d * 60 + b.a, [x, y] = ca < cb ? [ca, cb] : [cb, ca], sem = h(x, y), v = S.mod(vuelta, n / 3);
  const paso = [5, 7, 11, 13][h(sem, 3) % 4]; return [0, 1, 2].map(i => ({ i: S.mod((v * 3 + i) * paso + sem, n), yo: (h(sem, v) + i + (i === 2 && h(sem, v, 7) % 2)) % 2 === 0 === ca <= cb }));
}
// Cómo está hoy la onda con alguien: la base más el animal del día sobre los dos.
export function hoyCon(a, b, j) {
  const t = S.pilarDia(j) % 12, c = compat(a, b), d = [2, 9, 7, -10, -5, 0];
  const n = lim(c.punt + d[S.ramas(a.d % 12, t)] + d[S.ramas(b.d % 12, t)] + h(a.d, b.d, j) % 9 - 4, 35, 99);
  return { punt: n, banda: n < 60 ? 0 : n < 78 ? 1 : 2, frase: h(b.d, b.a, j) % 3 };
}
// Enlace para compartir: nombre corto, pilar del día y pilar del año. Nunca la fecha.
export const codigo = (n, p) => `${p.d}.${p.a}.${encodeURIComponent(n.slice(0, 40))}`;
export function leerCodigo(s) {
  const m = /^(\d{1,2})\.(\d{1,2})\.(.{0,400})$/.exec(s || ""); if (!m || +m[1] > 59 || +m[2] > 59) return null;
  let n; try { n = decodeURIComponent(m[3]); } catch { return null; }
  return { n: n.slice(0, 40), p: { d: +m[1], a: +m[2] } };
}
