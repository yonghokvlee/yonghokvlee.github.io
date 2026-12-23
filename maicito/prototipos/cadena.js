// Prototipo: la cadena. Un cartón de 4×4; cada figura, cuando le cae un maíz, tira más maíces hacia donde apuntan sus flechas.
// En cada canto salen tres figuras del cartón y uno escoge cuál se canta. Hay que llenar el cartón antes de que se acaben los cantos.
export const L = 4, N = L * L;
const D = { n: [0, -1], s: [0, 1], e: [1, 0], o: [-1, 0], a: [-1, -1], b: [1, -1], c: [-1, 1], d: [1, 1] }; // a b arriba, c d abajo, en diagonal
/** Flechas de cada figura. En mayúscula: atraviesa todo el cartón en esa dirección. */
export const FIG = {
  gallo: "n", pescado: "o", bota: "s", camaron: "e", pera: "c", rana: "b", botella: "n", chalupa: "o", tambor: "s", maceta: "d", nopal: "a", palma: "n", barril: "s", mano: "e", melon: "c", venado: "b", cazo: "d", bandolon: "a", violoncello: "o", gorrito: "e",
  arpa: "ns", bandera: "eo", paraguas: "cd", jaras: "ab", pino: "nd", garza: "sb", apache: "ea", soldado: "oc", musico: "ne", dama: "so", catrin: "nc", sirena: "sa", alacran: "eb", calavera: "od",
  sol: "nseo", arana: "abcd", rosa: "nse", corazon: "neo", escalera: "NS", campana: "EO", estrella: "ABCD", mundo: "nseoabcd", corona: "NEO", diablito: "Nsd", luna: "Eab",
};
export const rnd0 = s => { let h = 1779033703; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 3432918353) >>> 0; return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 2 ** 32; }; };
export function tiros(f, k) { const x = k % L, y = Math.floor(k / L), out = []; for (const c of FIG[f]) { const [dx, dy] = D[c.toLowerCase()]; for (let i = 1; i < (c < "a" ? L : 2); i++) { const a = x + dx * i, b = y + dy * i; if (a >= 0 && a < L && b >= 0 && b < L) out.push(b * L + a); } } return out; }
/** Pasos de la cadena, por olas: [casilla, desde, qué] con qué = "nueva", "otra" (ya tenía maíz, pero también dispara) o "dura" (se rompe y ahí se detiene). Cada figura dispara una vez por canto. */
export function cadena(car, llenas, dura, k) {
  const ya = [...llenas], du = [...dura], vio = Array(N).fill(false), olas = []; let ola = [[k, -1]];
  while (ola.length) { const van = [], sig = []; for (const [c, de] of ola) { if (vio[c]) continue; vio[c] = true; if (du[c]) { du[c]--; van.push([c, de, "dura"]); continue; } van.push([c, de, ya[c] ? "otra" : "nueva"]); ya[c] = true; for (const t of tiros(car[c], c)) if (!vio[t]) sig.push([t, c]); } if (van.length) olas.push(van); ola = sig; }
  const f = olas.flat(); return { olas, ya, du, n: f.filter(x => x[2] === "nueva").length, golpes: f.length };
}
export const salen = (ya, rnd, n = 3) => { const l = [...ya.keys()].filter(k => !ya[k]), o = []; while (o.length < n && l.length) o.push(l.splice(Math.floor(rnd() * l.length), 1)[0]); return o; };
const UNA = Object.keys(FIG).filter(f => FIG[f].length === 1), DOS = Object.keys(FIG).filter(f => FIG[f].length === 2 && FIG[f] === FIG[f].toLowerCase()), BUENAS = Object.keys(FIG).filter(f => !UNA.includes(f) && !DOS.includes(f));
const saca = (l, rnd, n, no = []) => { const q = l.filter(f => !no.includes(f)), o = []; while (o.length < n && q.length) o.push(q.splice(Math.floor(rnd() * q.length), 1)[0]); return o; };
/** Las que nadie alcanza: a esas hay que cantarlas. Es lo que aprende a ver quien juega bien. */
export const solas = c => { const t = new Set(c.flatMap((f, k) => tiros(f, k))); return [...Array(N).keys()].filter(k => !t.has(k)); };
export function inicial(rnd) { // pocas flechas que apunten hacia afuera: esas no sirven de nada
  const c = [...saca(UNA, rnd, 9), ...saca(DOS, rnd, 5), "sol", "campana"]; let m = null, mb = 99;
  for (let q = 0; q < 60; q++) { for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } const b = c.filter((f, k) => !tiros(f, k).length).length * 2 + solas(c).length; if (b < mb) { mb = b; m = [...c]; } if (b <= 3) break; } return m;
}
export const premio = (car, rnd) => [...saca(BUENAS, rnd, 2, car), ...saca(DOS, rnd, 1, car)].sort(() => rnd() - .5);
/** Cantos y estorbos de cada ronda. */
export const RONDAS = [{ c: 5 }, { c: 4 }, { c: 4, dura: 2 }, { c: 3 }, { c: 3, dura: 2 }, { c: 3, dura: 4 }, { c: 2 }, { c: 2, dura: 1 }, { c: 2, dura: 3 }];
export const ronda = i => RONDAS[i] || { c: 2, dura: Math.min(12, i - 5) };
export const duras = (n, rnd) => { const d = Array(N).fill(0); for (const k of salen(Array(N).fill(false), rnd, n || 0)) d[k] = 1; return d; };
