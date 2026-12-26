// Los 24 vecinos: cómo se ven y qué hacen. pide = antojos posibles; truco = lo que complica el duelo;
// ritmo = segundos entre mordidas del vecino; m = mordidas netas para ganar.
const v = (id, cara, juego) => ({ id, cara: { an: 220, al: 190, borde: "liso", ojos: 2, boca: 62, dientes: "dos", ...cara }, ...juego });
export const TRAGON = { an: 252, al: 200, borde: "pelo", c: "#0b8f6a", ojos: 2, oj: 1.05, boca: 78, dientes: "tres", cue: "#ffe9b8", extra: ["toro", "pecas"] };
export const PASOS = 24;
export default [
  v("pelusa", { c: "#8a5cf0", borde: "pelo", parpado: .42, boca: 52, extra: ["gorra"], cue: "#ffb52e" }, { fondo: "#ffbf3f", pide: ["letra"], ritmo: 3.4, m: 10 }),
  v("rulos", { c: "#ff7eb6", sq: .95, boca: 56, pestanas: 1, labios: "#c2185b", extra: ["chapas", "rulos"], cue: "#6fd3ff", dientes: "parrilla" }, { fondo: "#6cc3ff", pide: ["cat", "letra"], ritmo: 3.1, m: 12 }),
  v("bebo", { an: 236, al: 212, c: "#ffd24a", sq: 1, ojos: 2, oj: 1.25, sep: 1.15, oy: 14, pup: .55, cejas: false, boca: 40, dientes: "uno", extra: ["chapas", "gota"] }, { fondo: "#ff8f6b", pide: ["grande", "nombre"], ritmo: 2.9, m: 13 }),
  v("tufo", { c: "#a7c934", borde: "nube", ojos: 3, boca: 60, dientes: "abajo", parpado: .2, extra: ["manchas"] }, { fondo: "#b8a1ff", pide: ["letra", "cat"], truco: "gas", ritmo: 2.9, m: 13 }),
  v("silencia", { an: 188, al: 208, c: "#5b6fd6", sq: .72, boca: 38, parpado: .3, pestanas: 1, len: "#ffd84d", extra: ["chongo", "lentes"], cue: "#e6e0f7", dientes: "parrilla" }, { fondo: "#ff9f45", pide: ["letra", "cat"], truco: "mira", ritmo: 2.8, m: 13 }),
  v("chispa", { c: "#ffb21f", borde: "picos", ojos: 1, boca: 70, dientes: "sierra", enojo: .4, extra: ["foco"] }, { fondo: "#5a4a9c", pide: ["letra", "cat", "nombre"], truco: "sombra", ritmo: 2.7, m: 16, jefe: 1 }),
  v("cuates", { c: "#ff6b4a", cs: ["#ff6b4a", "#3fa7f0"], borde: "pelo", cabezas: 2, ojos: 2, boca: 58, dientes: "dos", extra: ["diablo"] }, { fondo: "#ffd35c", pide: ["dos"], ritmo: 2.2, m: 14 }),
  v("goteras", { an: 210, al: 186, c: "#2fb7d6", borde: "baba", sq: .95, ojos: 2, oj: .9, sep: 1.1, boca: 58, dientes: "uno", extra: ["bigote", "gota"], big: "#0b5f86" }, { fondo: "#f49ac1", pide: ["letra", "menos"], truco: "lluvia", ritmo: 2.6, m: 14 }),
  v("yeti", { an: 240, al: 200, c: "#dff1ff", borde: "pelo", ojos: 2, oj: .8, boca: 72, dientes: "abajo", panza: "#9fd0f2", extra: ["toro", "chapas"], cue: "#5b86c9" }, { fondo: "#5f8df5", pide: ["letra", "cat"], truco: "hielo", ritmo: 3, m: 13 }),
  v("contreras", { an: 200, al: 200, c: "#c0392b", sq: .7, boca: 50, enojo: .7, dientes: "parrilla", labios: "#7d1220", extra: ["mono", "lentes"], len: "#33204a", cue: "#ffd84d" }, { fondo: "#7fd6b0", pide: ["menos"], ritmo: 2.4, m: 14 }),
  v("mareo", { c: "#ff9ad5", borde: "nube", mareo: 1, boca: 54, dientes: "dos", extra: ["antenas"], cue: "#7a4df0", cejas: false }, { fondo: "#4fc3d9", pide: ["letra", "dos"], truco: "remolino", ritmo: 2.5, m: 14 }),
  v("chef", { an: 232, c: "#e8743b", sq: .85, boca: 74, dientes: "sierra", enojo: .5, big: "#4a2412", extra: ["chef", "bigote"] }, { fondo: "#e65a5a", pide: ["catL", "letra", "cat"], truco: "cambia", ritmo: 2.4, m: 17, jefe: 1 }),
  v("mago", { an: 190, al: 200, c: "#7a4df0", sq: .8, ojos: 2, iris: "#ffd84d", boca: 54, dientes: "colmillos", extra: ["copa"], cue: "#ff5fa8" }, { fondo: "#ffb02e", pide: ["letra", "cat"], truco: "caja", ritmo: 2.6, m: 14 }),
  v("lata", { an: 214, al: 176, c: "#9aa7bd", sq: .42, ojos: 2, iris: "#ff4a3d", cejas: false, boca: 66, dientes: "parrilla", extra: ["antenas", "tornillos"], cue: "#ff4a3d" }, { fondo: "#8ee07a", pide: ["cat", "letra"], truco: "iman", ritmo: 2.6, m: 14 }),
  v("eco", { an: 206, al: 186, c: "#19b37d", sq: .95, ojos: 2, oj: 1.15, sep: 1.15, boca: 48, dientes: "ninguno", extra: ["cresta", "aletas"], cue: "#ff5a4e" }, { fondo: "#ffc7d9", pide: ["letra", "dos"], truco: "memoria", ritmo: 2.6, m: 14 }),
  v("ninja", { an: 222, al: 180, c: "#33294f", sq: .85, ojos: 2, oj: .9, enojo: .7, boca: 48, dientes: "colmillos", extra: ["gato"] }, { fondo: "#d94a64", pide: ["letra", "nombre"], truco: "mira", ritmo: 2.1, m: 14 }),
  v("gasolino", { an: 230, al: 184, c: "#d98a1c", borde: "picos", ojos: 4, boca: 72, dientes: "abajo", extra: ["casco"], cue: "#e23b3b" }, { fondo: "#59b8f0", pide: ["cat", "menos"], truco: "gas", llueve: 1, ritmo: 2.4, m: 14 }),
  v("bum", { an: 214, c: "#ff3f9a", borde: "pelo", ojos: 2, boca: 70, dientes: "tres", iris: "#38e0d0", extra: ["bola", "audifonos"], cue: "#38e0d0" }, { fondo: "#6b3fd4", pide: ["letra", "cat", "grande", "dos"], truco: "cambia", ritmo: 2.1, m: 17, jefe: 1 }),
  v("paleta", { an: 176, al: 224, c: "#4fd0c6", sq: .62, ojos: 1, boca: 48, dientes: "dos", extra: ["chapas", "rulos"], cue: "#ff8fb8" }, { fondo: "#ffa04d", pide: ["menos", "letra"], truco: "hielo", ritmo: 2.5, m: 14 }),
  v("leona", { an: 206, al: 180, c: "#ffc24a", sq: .95, ojos: 2, pestanas: 1, boca: 58, dientes: "colmillos", labios: "#b5304f", extra: ["melena"], cue: "#c8551b" }, { fondo: "#58c2a0", pide: ["catL", "dos"], truco: "remolino", ritmo: 2.3, m: 14 }),
  v("trillizas", { c: "#b48cff", cs: ["#ffd24a", "#ff7eb6", "#6fd3ff"], sq: .95, cabezas: 3, ojos: 1, boca: 52, dientes: "dos", extra: ["mono"], cue: "#e8486b" }, { fondo: "#ff8a5c", pide: ["dos", "menos"], ritmo: 1.8, m: 16 }),
  v("conde", { an: 196, al: 204, c: "#c9c3e6", sq: .8, ojos: 2, parpado: .25, iris: "#d3202a", boca: 58, dientes: "colmillos", extra: ["capa", "orejon", "copete"], cue: "#2b1740" }, { fondo: "#5a4a9c", pide: ["letra", "catL", "cat"], truco: "sombra", ritmo: 2.3, m: 14 }),
  v("candado", { an: 246, al: 206, c: "#7d5233", borde: "pelo", ojos: 2, oj: .85, enojo: .8, boca: 80, dientes: "sierra", big: "#2b1740", extra: ["corona", "bigote"] }, { fondo: "#f0b03c", pide: ["letra", "cat", "menos", "nombre"], truco: "memoria", ritmo: 2, m: 17 }),
  v("sonambulo", { ...TRAGON, parpado: .62, extra: ["gorro", "pecas"], cue: "#4f7bf0" }, { fondo: "#27306b", pide: ["letra", "dos", "menos", "catL", "nombre"], truco: "cambia", ritmo: 1.9, m: 20, jefe: 1, noche: 1 })
];
// Visita de hoy: un vecino inventado con la fecha, igual para todo el mundo ese día.
const azar = s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296);
export const visita = dia => {
  const r = azar(dia * 7919 + 13); for (let i = 0; i < 5; i++) r(); const el = a => a[r() * a.length | 0], C = ["#ff6b4a", "#ffc24a", "#a7c934", "#2fb7d6", "#5b6fd6", "#b48cff", "#ff7eb6", "#e8486b", "#4fd0c6", "#d98a1c", "#dff1ff"], c = el(C), cue = el(["#ffe9b8", "#ffd84d", "#ff5a4e", "#7a4df0", "#38e0d0", "#2b1740"].filter(a => a !== c));
  const ojos = el([1, 2, 2, 2, 3, 4]), arriba = el(["toro", "diablo", "gato", "antenas", "cresta", "copete", "gorra", "copa", "mono", "chongo", "rulos", "casco", "corona", "audifonos", "gota", "gorro"]), extra = [arriba, el(["pecas", "manchas", "rayas", "chapas"])]; if (r() < .3) extra.push("bigote"); else if (ojos === 2 && r() < .35) extra.push("lentes"); if (ojos === 2 && r() < .12) extra.push("parche");
  const truco = el(["gas", "mira", "sombra", "lluvia", "hielo", "remolino", "cambia", "caja", "iman", "memoria"]), n = [r() * 8 | 0, r() * 20 | 0];
  return v("visita", { an: 190 + r() * 56, al: 176 + r() * 40, c, cue, borde: el(["pelo", "liso", "liso", "nube", "picos", "baba"]), sq: .55 + r() * .45, ojos, oj: .85 + r() * .35, boca: 46 + r() * 30, dientes: el(["dos", "uno", "sierra", "abajo", "colmillos", "parrilla", "tres"]), parpado: el([0, 0, 0, .3, .45]), enojo: r() * .8, extra }, { nombre: n, fondo: el(["#ffbf3f", "#6cc3ff", "#ff8f6b", "#b8a1ff", "#7fd6b0", "#f49ac1", "#5f8df5"]), pide: truco === "memoria" ? ["letra", "dos"] : [el(["letra", "cat"]), el(["menos", "dos", "nombre", "letra"])], truco, ritmo: 2.6, m: 14, dia });
};
export const hoy = (d = new Date()) => Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5);
