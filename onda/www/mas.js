// Días buenos, el mes, el grupo, la suerte del día y la carta. Todo sale del calendario, sin red ni azar.
import * as S from "./saju.js"; import * as L from "./lectura.js";
const r = Math.PI / 180, COREA = 9 / 24;
// Luna nueva número k desde el 6-1-2000 (Meeus, capítulo 49, términos principales; error de pocos minutos).
function lunaNueva(k) {
  const T = k / 1236.85, M = (2.5534 + 29.1053567 * k) * r, N = (201.5643 + 385.81693528 * k + .0107582 * T * T) * r, F = (160.7108 + 390.67050284 * k - .0016118 * T * T) * r, O = (124.7746 - 1.56375588 * k) * r, s = Math.sin;
  return 2451550.09766 + 29.530588861 * k + .00015437 * T * T - .4072 * s(N) + .17241 * s(M) + .01608 * s(2 * N) + .01039 * s(2 * F) + .00739 * s(N - M) - .00514 * s(N + M) + .00208 * s(2 * M) - .00111 * s(N - 2 * F) - .00057 * s(N + 2 * F) + .00056 * s(2 * N + M) - .00042 * s(3 * N) + .00042 * s(M + 2 * F) + .00038 * s(M - 2 * F) - .00024 * s(2 * N - M) - .00017 * s(O) - .00076;
}
const inicio = k => Math.floor(lunaNueva(k) + COREA + .5);
// Día del mes lunar coreano, de 1 a 30.
export function diaLunar(j) { let k = Math.floor((j - 2451550) / 29.530588861) + 1; while (inicio(k) > j) k--; return j - inicio(k) + 1; }

/* ---------- días buenos ---------- */
export const PARA = ["amor", "viaje", "casa", "nuevo"];
//          par riv cre exp opo cos ret ord int cui
const GUSTA = { amor: [1, -1, 1, 2, 2, 2, -2, 1, 0, 1], viaje: [1, 0, 1, 1, 2, 0, -2, 0, 1, 0], nuevo: [1, -1, 2, 1, 1, 1, -2, 2, 0, 1] };
// Devuelve null si el día es común, o la razón: "sin" (día sin estorbos, para mudarse), "par", "equipo" o la relación 0-9.
export function bueno(yo, j, para) {
  const h = S.pilarDia(j), ra = S.ramas(yo.d % 12, h % 12), rel = S.relacion(yo.d % 10, h % 10);
  if (ra === 3) return null; // el animal del día choca con el mío
  if (para === "casa") return diaLunar(j) % 10 === 9 || diaLunar(j) % 10 === 0 ? "sin" : null;
  if (GUSTA[para][rel] + (ra === 1 || ra === 2 ? 2 : ra === 4 ? -1 : 0) < 3) return GUSTA[para][rel] === 2 && ra !== 4 ? rel : null;
  return ra === 1 ? "par" : ra === 2 ? "equipo" : rel;
}
// Seis semanas como mucho: de la semana de hoy, contando 30 días.
export function calendario(yo, hoy, para, lunes) {
  const w = S.mod(hoy + 1, 7), ini = hoy - (lunes ? S.mod(w - 1, 7) : w), n = Math.ceil((hoy + 30 - ini) / 7) * 7;
  return Array.from({ length: n }, (_, i) => { const j = ini + i; return { j, fuera: j < hoy || j > hoy + 29, por: j < hoy || j > hoy + 29 ? null : bueno(yo, j, para) }; });
}

/* ---------- el mes ---------- */
// En el mes de hoy solo cuentan los días que faltan, si quedan al menos cinco.
export function mes(yo, y, m, hoy = 0) {
  const p = S.pilares({ y, m, d: 15 }).m, j0 = S.jdn(y, m, 1), n = S.jdn(m === 12 ? y + 1 : y, m === 12 ? 1 : m + 1, 1) - j0;
  const ds = Array.from({ length: n }, (_, i) => ({ d: i + 1, n: L.lectura(yo, j0 + i).punt })).filter((x, _, t) => t.length + j0 - hoy < 5 || j0 + x.d > hoy), o = [...ds].sort((a, b) => b.n - a.n || a.d - b.d);
  // Igual que en Días buenos: no se recomienda un día que choca, ni para descansar uno que allá sale bueno.
  const choca = x => S.ramas(yo.d % 12, S.pilarDia(j0 + x.d - 1) % 12) === 3, si = o.filter(x => !choca(x) && x.n >= 55), no = o.filter(x => PARA.every(k => bueno(yo, j0 + x.d - 1, k) === null));
  const tres = (si.length ? si : o).slice(0, 3), sin = l => l.filter(x => !tres.includes(x)), resto = [sin(no), sin(o), o].find(l => l.length); // Un día no puede ser para aprovechar y para descansar.
  return { p, rel: S.relacion(yo.d % 10, p % 10), rama: S.ramas(yo.d % 12, p % 12), buenos: tres.map(x => x.d).sort((a, b) => a - b), calma: resto.at(-1).d };
}

/* ---------- el grupo ---------- */
// gente: [{ n, p }]. Todas las parejas de mayor a menor, quién es el pegamento y quiénes necesitan árbitro.
export function grupo(gente) {
  const pares = []; gente.forEach((a, i) => gente.slice(i + 1).forEach(b => pares.push({ a, b, n: L.compat(a.p, b.p).punt }))); pares.sort((x, y) => y.n - x.n);
  const media = g => { const l = pares.filter(x => x.a === g || x.b === g); return l.reduce((s, x) => s + x.n, 0) / l.length; };
  return { pares, duo: pares[0], pega: [...gente].sort((x, y) => media(y) - media(x))[0], arbitro: pares.at(-1), media: Math.round(pares.reduce((s, x) => s + x.n, 0) / pares.length) };
}

/* ---------- la suerte del día ---------- */
// El elemento que hace de puente entre el mío y el del día. Números del Hado: agua 1 y 6, fuego 2 y 7, madera 3 y 8, metal 4 y 9, tierra 5 y 10.
export function suerte(yo, j) {
  const h = S.pilarDia(j), e = S.mod(S.elemT(yo.d % 10) + [1, 0, 1, 4, 0][Math.floor(S.relacion(yo.d % 10, h % 10) / 2)], 5);
  // La hora del animal que es pareja del día; si cae de madrugada, la de su equipo.
  const a = S.mod(1 - h, 12), ra = [a, S.mod(h + 4, 12), S.mod(h + 8, 12)].find(x => x >= 4 && x <= 10), ini = ra * 2 - 1;
  return { e, n: [[3, 8], [2, 7], [5, 10], [4, 9], [1, 6]][e][S.mod(Math.floor(j / 5) + yo.d, 2)], de: ini, a: ini + 2 };
}

/* ---------- la carta del día ---------- */
// Tres cartas distintas cada día, para escoger una. No repite ninguna en una semana.
export const cartas = (yo, j) => [0, 1, 2].map(i => S.mod((j * 3 + i) * 5 + yo.d * 7 + yo.a, 22));
