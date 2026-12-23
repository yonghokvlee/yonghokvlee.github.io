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
  const c = [...saca(UNA, rnd, 9), ...saca(DOS, rnd, 5), ...saca(BUENAS, rnd, 2)]; let m = null, mb = 99;
  for (let q = 0; q < 40; q++) { for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } const b = c.filter((f, k) => !tiros(f, k).length).length * 2 + solas(c).length; if (b < mb) { mb = b; m = [...c]; } if (b <= 3) break; } return m;
}
/** Cada rival trae una regla nueva. c: cantos que da. de, a: qué tan seguido ganaría alguien que toca sin pensar. malas: con cuántas de las primeras figuras ya no se puede ganar. */
export const RIVALES = [
  { id: "dama", c: 3, de: .4, a: 1, malas: 0 }, { id: "gallo", c: 3, de: .3, a: .5, malas: 1 }, { id: "soldado", dura: 3, c: 3, de: .2, a: .42, malas: 1 }, { id: "rana", come: true, c: 3, de: .18, a: .38, malas: 1 },
  { id: "musico", gira: true, c: 3, de: .18, a: .36, malas: 1 }, { id: "muerte", pi: 3, c: 3, de: .12, a: .3, malas: 1 }, { id: "catrin", cuantas: 2, c: 4, de: .1, a: .3, malas: 1 }, { id: "diablito", tapa: 6, c: 3, de: .12, a: .3, malas: 1 },
];
/** Después del octavo vuelven con su regla y la de otro. */
export function rival(i, rnd) { if (i < RIVALES.length) return RIVALES[i]; const a = RIVALES[2 + (i - 2) % 6], l = RIVALES.slice(2).filter(x => x !== a), b = l[Math.floor(rnd() * l.length)]; return { ...b, ...a, c: Math.max(a.c, b.c), de: .05, a: .22, malas: 2, con: b.id }; }
export const PRIMERO = "pino garza violoncello soldado sol maceta cazo botella gallo pescado venado sirena campana catrin chalupa palma".split(" "); // en el primer cartón, el sol pone 12 maíces y la campana lo termina
/** Qué tan seguido se gana tocando sin pensar, desde aquí. */
export function suerte(E) { if (!E.c) return 0; let t = 0; for (const k of E.mano) { const r = canta(E, k); t += r.llena ? 1 : suerte(r.E); } return t / E.mano.length; }
/** Arma una ronda que se puede ganar y donde la primera figura ya importa. La misma semilla da la misma ronda: al repetirla sirve lo aprendido. */
export function ronda(i, rnd, primera = false) {
  const R = rival(i, rnd), base = car => ({ car, ya: Array(N).fill(false), du: Array(N).fill(0), pi: Array(N).fill(false), tapa: Array(N).fill(false), giro: 0, come: !!R.come, gira: !!R.gira, cuantas: R.cuantas || 3, mazo: [], mano: [], c: R.c, R });
  if (primera) { const E = base([...PRIMERO]), p = f => PRIMERO.indexOf(f); E.mano = ["pescado", "sol", "chalupa"].map(p); E.mazo = ["campana", "palma", "catrin", "pino"].map(p); E.sol = solucion(E); return E; }
  let mejor = null, nota = 99;
  for (let q = 0; q < 400 && !(q > 160 && mejor); q++) { // si a las 160 vueltas no hay ninguna, el rival perdona sus mañas: siempre tiene que haber una que se pueda ganar
    const E = base(inicial(rnd)), mezcla = () => { const o = [...Array(N).keys()]; for (let a = N - 1; a > 0; a--) { const b = Math.floor(rnd() * (a + 1)); [o[a], o[b]] = [o[b], o[a]]; } return o; }, orden = mezcla(), todo = q <= 160;
    if (todo) { orden.slice(0, R.pi || 0).forEach(k => { E.pi[k] = true; }); orden.slice(4, 4 + (R.dura || 0)).forEach(k => { E.du[k] = 1; }); orden.slice(10, 10 + (R.tapa || 0)).forEach(k => { E.tapa[k] = true; }); } else { E.come = E.gira = false; E.c++; }
    E.mazo = mezcla(); repone(E); const una = E.mano.map(k => canta(E, k)), ps = una.map(r => r.llena ? 1 : suerte(r.E)), p = ps.reduce((a, b) => a + b, 0) / ps.length; if (!p) continue;
    E.sol = solucion(E); let e = E, fin; for (const k of E.sol) { fin = canta(e, k); e = fin.E; }
    const n = Math.max(0, R.de - p, p - R.a) * 12 + Math.max(0, R.malas - ps.filter(x => !x).length) + (E.sol.length < 2 ? 2 : 0) + (fin.golpes < 7 ? 1 : 0) + (Math.max(...una.map(r => r.golpes)) > 11 ? 1 : 0) + (i > 1 && facil(E) ? 1 : 0);
    if (n < nota) { nota = n; mejor = E; } if (!n) break;
  } return mejor;
}
/** Las ayudas que se ganan. siembra pone un maíz donde uno quiera; cambia trae otras figuras para cantar. */
export const AYUDAS = ["atras", "siembra", "cambia"];
export function siembra(E0, k) { const E = copia(E0); E.ya[k] = true; E.du[k] = 0; const llena = !libres(E).length; if (!llena) repone(E); return { E, llena }; }
export function cambia(E0) { const E = copia(E0), van = E.mano; E.mano = []; repone(E); if (E.mano.length < E.cuantas || libres(E).length <= van.length) for (const k of van) if (E.mano.length < E.cuantas && !E.mano.includes(k)) E.mano.push(k); E.mazo.push(...van); return E; }
/** ¿Alcanza con escoger siempre la cadena más larga? */
export function facil(E0) { let E = E0; while (E.c > 0) { let m = null; for (const k of E.mano) { const r = canta(E, k); if (!m || r.nuevas > m.nuevas) m = r; } if (m.llena) return true; E = m.E; } return false; }
