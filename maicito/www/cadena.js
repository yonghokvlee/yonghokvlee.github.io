// La cadena: el juego de una persona. Un cartón de 4×4; cada figura, cuando le cae un maíz, tira más maíces hacia donde apuntan sus flechas.
// Hay tres figuras para escoger; se canta una y las otras dos se quedan. Hay que llenar el cartón antes de que se acaben los cantos.
// Reglas puras, sin pantalla. Toda ronda se revisa antes de darla: siempre se puede ganar.
export const L = 4, N = L * L;
const D = { n: [0, -1], s: [0, 1], e: [1, 0], o: [-1, 0], a: [-1, -1], b: [1, -1], c: [-1, 1], d: [1, 1] }; // a b arriba, c d abajo, en diagonal
/** Flechas de cada figura. En mayúscula: atraviesa todo el cartón en esa dirección. */
export const FIG = {
  gallo: "n", pescado: "o", bota: "s", camaron: "e", pera: "c", rana: "b", botella: "n", chalupa: "o", tambor: "s", maceta: "d", nopal: "a", palma: "n", barril: "s", mano: "e", melon: "c", venado: "b", cazo: "d", bandolon: "a", violoncello: "o", gorrito: "e",
  arpa: "ns", bandera: "eo", paraguas: "cd", jaras: "ab", pino: "nd", garza: "sb", apache: "ea", soldado: "oc", musico: "ne", dama: "so", catrin: "nc", sirena: "sa", alacran: "eb", calavera: "od",
  sol: "nseo", arana: "abcd", rosa: "nse", corazon: "neo", escalera: "NS", campana: "EO", estrella: "ABCD", mundo: "nseoabcd", corona: "NEO", diablito: "Nsd", luna: "Eab",
};
export const rnd0 = s => { let h = 1779033703; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 3432918353) >>> 0; return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 2 ** 32; }; };
export function tirosDe(fl, k) { const x = k % L, y = Math.floor(k / L), out = []; for (const c of fl) { const [dx, dy] = D[c.toLowerCase()]; for (let i = 1; i < (c < "a" ? L : 2); i++) { const a = x + dx * i, b = y + dy * i; if (a >= 0 && a < L && b >= 0 && b < L) out.push(b * L + a); } } return out; }
export const tiros = (f, k) => tirosDe(FIG[f], k);
/** Estado de una ronda. ya: tiene maíz. du: necesita dos. pi: piedra, ni se llena ni deja pasar. tapa: no se ven sus flechas. */
export const libres = E => [...Array(N).keys()].filter(k => !E.ya[k] && !E.pi[k]);
const copia = E => ({ ...E, ya: [...E.ya], du: [...E.du], tapa: [...E.tapa], mazo: [...E.mazo], mano: [...E.mano] });
const GIRA = { n: "neso", e: "eson", s: "sone", o: "ones", a: "abdc", b: "bdca", d: "dcab", c: "cabd" }; // cómo queda cada flecha después de 0, 1, 2 y 3 cuartos de vuelta
export const girada = (c, g) => { const r = GIRA[c.toLowerCase()][g % 4]; return c < "a" ? r.toUpperCase() : r; };
export const flechas = (E, k) => [...FIG[E.car[k]]].map(c => girada(c, E.giro));
function repone(E) { // completa la mano: primero las del mazo que siguen vacías
  E.mano = E.mano.filter(k => !E.ya[k]); while (E.mano.length < E.cuantas) { let k = E.mazo.findIndex(x => !E.ya[x] && !E.pi[x] && !E.mano.includes(x)); if (k >= 0) { E.mano.push(E.mazo[k]); E.mazo.splice(k, 1); continue; } k = libres(E).find(x => !E.mano.includes(x)); if (k == null) break; E.mano.push(k); } return E;
}
/** Canta la figura k. Devuelve el estado nuevo y la cadena por olas: [casilla, desde, qué], con qué = "nueva", "otra" (ya tenía maíz, pero también dispara) o "dura" (se rompe y ahí se detiene). */
export function canta(E0, k) {
  const E = copia(E0), vio = Array(N).fill(false), olas = []; let ola = [[k, -1]]; E.c--;
  while (ola.length) { const van = [], sig = []; for (const [c, de] of ola) { if (vio[c] || E.pi[c]) continue; vio[c] = true; E.tapa[c] = false; if (E.du[c]) { E.du[c]--; van.push([c, de, "dura"]); continue; } van.push([c, de, E.ya[c] ? "otra" : "nueva"]); E.ya[c] = true; for (const t of tirosDe(flechas(E, c), c)) if (!vio[t]) sig.push([t, c]); } if (van.length) olas.push(van); ola = sig; }
  const f = olas.flat(), r = { E, olas, golpes: f.filter(x => x[2] !== "dura").length, nuevas: f.filter(x => x[2] === "nueva").length, llena: !libres(E).length, come: -1 };
  if (!r.llena) { if (E.come) { const q = E.ya.findIndex((x, i) => x && !vio[i]); if (q >= 0) { E.ya[q] = false; r.come = q; } } if (E.gira) E.giro = (E.giro + 1) % 4; repone(E); } return r;
}
/** La forma más corta de llenar el cartón (lista de figuras), o null si no alcanza con «tope» cantos. */
export function solucion(E, tope = E.c) { for (let n = 1; n <= tope; n++) { const r = busca(E, n); if (r) return r; } return null; }
function busca(E, n) { for (const k of E.mano) { const r = canta(E, k); if (r.llena) return [k]; if (n > 1) { const s = busca(r.E, n - 1); if (s) return [k, ...s]; } } return null; }

const UNA = Object.keys(FIG).filter(f => FIG[f].length === 1), DOS = Object.keys(FIG).filter(f => FIG[f].length === 2 && FIG[f] === FIG[f].toLowerCase()), BUENAS = Object.keys(FIG).filter(f => !UNA.includes(f) && !DOS.includes(f));
const saca = (l, rnd, n, no = []) => { const q = l.filter(f => !no.includes(f)), o = []; while (o.length < n && q.length) o.push(q.splice(Math.floor(rnd() * q.length), 1)[0]); return o; };
/** Las que nadie alcanza: a esas hay que cantarlas. Es lo que aprende a ver quien juega bien. */
export const solas = c => { const t = new Set(c.flatMap((f, k) => tiros(f, k))); return [...Array(N).keys()].filter(k => !t.has(k)); };
export function inicial(rnd) { // pocas flechas que apunten hacia afuera: esas no sirven de nada
  const c = [...saca(UNA, rnd, 9), ...saca(DOS, rnd, 5), "sol", "campana"]; let m = null, mb = 99;
  for (let q = 0; q < 150; q++) { for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } const b = c.filter((f, k) => !tiros(f, k).length).length * 2 + solas(c).length; if (b < mb) { mb = b; m = [...c]; } if (b <= 2) break; } return m;
}
export const premio = (car, rnd) => [...saca(BUENAS, rnd, 2, car), ...saca(DOS, rnd, 1, car)].sort(() => rnd() - .5);
/** Cada rival trae una regla nueva. min: cantos que necesita quien juega perfecto; sobra: cuántos se dan de más. trampa: qué tan seguido la cadena más larga no es la buena, para que valga la pena pensar. */
export const RIVALES = [
  { id: "dama", min: 2, sobra: 2 }, { id: "gallo", min: 2, sobra: 1 }, { id: "soldado", dura: 3, min: 3, sobra: 1, trampa: .5 }, { id: "rana", come: true, min: 2, sobra: 1, trampa: .5 },
  { id: "musico", gira: true, min: 3, sobra: 0, trampa: .5 }, { id: "muerte", pi: 3, min: 3, sobra: 0, trampa: .6 }, { id: "catrin", cuantas: 2, min: 3, sobra: 0, trampa: .6 }, { id: "diablito", tapa: 6, min: 3, sobra: 0, trampa: .6 },
];
/** Después del octavo vuelven con su regla y la de otro. */
export function rival(i, rnd) { if (i < RIVALES.length) return RIVALES[i]; const a = RIVALES[2 + (i - 2) % 6], l = RIVALES.slice(2).filter(x => x !== a), b = l[Math.floor(rnd() * l.length)]; return { ...b, ...a, min: 3, sobra: 0, trampa: .7, con: b.id }; }
export const PRIMERO = "pino garza violoncello soldado sol maceta cazo botella gallo pescado venado sirena campana catrin chalupa palma".split(" "); // en el primer cartón, el sol pone 12 maíces y la campana lo termina
export function ronda(car, i, rnd, primera = false) {
  const R = rival(i, rnd), base = () => ({ car, ya: Array(N).fill(false), du: Array(N).fill(0), pi: Array(N).fill(false), tapa: Array(N).fill(false), giro: 0, come: !!R.come, gira: !!R.gira, cuantas: R.cuantas || 3, mazo: [], mano: [], c: 9, R });
  if (primera) { const E = base(), p = f => car.indexOf(f); E.mano = ["pescado", "sol", "chalupa"].map(p); E.mazo = ["campana", "palma", "catrin", "pino"].map(p); E.c = 4; return E; }
  const trampa = rnd() < (R.trampa || 0); let mejor = null, nota = 99; for (let q = 0; q < 200 && !(q > 90 && mejor); q++) { // pasadas 90 vueltas, el rival perdona sus mañas: siempre tiene que haber una ronda que se pueda ganar
    const E = base(), tope = q > 90 ? 8 : q > 80 ? 7 : q > 60 ? 6 : 5, mezcla = () => { const o = [...Array(N).keys()]; for (let a = N - 1; a > 0; a--) { const b = Math.floor(rnd() * (a + 1)); [o[a], o[b]] = [o[b], o[a]]; } return o; }, orden = mezcla(); if (q > 90) E.come = E.gira = false;
    const suave = q > 60, extra = suave ? 0 : Math.floor(q / 15); if (!suave) orden.slice(0, R.pi || 0).forEach(k => { E.pi[k] = true; }); orden.slice(4, 4 + (suave ? 0 : R.dura || 0) + (R.dura || q > 30 ? extra : 0)).forEach(k => { E.du[k] = 1; }); orden.slice(10, 10 + (R.tapa || 0)).forEach(k => { E.tapa[k] = true; });
    E.mazo = mezcla(); repone(E); const s = solucion(E, tope); if (!s) continue;
    E.sol = s; E.c = s.length + R.sobra; const n = Math.abs(s.length - R.min) * 2 + (facil(E) === trampa ? 1 : 0); if (!n) return E; if (n < nota) { nota = n; mejor = E; }
  } return mejor;
}
/** ¿Alcanza con escoger siempre la cadena más larga? */
export function facil(E0) { let E = E0; while (E.c > 0) { let m = null; for (const k of E.mano) { const r = canta(E, k); if (!m || r.nuevas > m.nuevas) m = r; } if (m.llena) return true; E = m.E; } return false; }
