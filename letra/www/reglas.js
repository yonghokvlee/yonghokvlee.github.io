// Qué se puede comer con cada antojo. Sin dibujo ni reloj, para poder probarlo aparte.
import P from "./palabras.js"; import { CATS } from "./textos.js";
const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
export const inicial = w => { const c = w.charCodeAt(0) - 0xac00; return c >= 0 && c < 11172 ? CHO[c / 588 | 0] : w[0].normalize("NFD")[0].toUpperCase(); };
/** La palabra sin vocales (o las iniciales de cada sílaba en coreano): C _ M _ L L _ */
export const esqueleto = w => [...w.toUpperCase()].map(c => { const q = c.charCodeAt(0) - 0xac00; return q >= 0 && q < 11172 ? CHO[q / 588 | 0] : /[AEIOU]/.test(c.normalize("NFD")[0]) ? "_" : c; }).join("");
const final = w => { const c = w.charCodeAt(0) - 0xac00; return c >= 0 && c < 11172 ? [...w.replace(/ /g, "")].length + "글자" : w.at(-1).normalize("NFD")[0].toUpperCase(); }, FINES = { es: ["A", "O", "A", "O", "N", "S"], en: ["E", "T", "N", "R"], ko: ["1글자", "2글자", "3글자"] };
// Iniciales o palabras con huecos que se leen como groserías: no salen.
const FEAS = new Set(["ㅅㅂ", "ㅂㅅ", "ㅂㅈ", "ㅈㅈ", "ㅈㄹ", "ㅅㄲ", "ㅁㅊ", "ㄷㅊ", "ㅈㄴ", "ㄴㅈ", "ㅆㅂ", "ㅈㅅ", "ㅊㄴ", "ㅈㄱ", "SH_RT", "D_CK", "P_T_", "C_C_", "SK_NK"]);
// Letras que suenan parecido: nunca se usan como trampa.
const PARES = { es: ["CSZ", "BV", "GJ", "CKQ", "IY", "GH", "LY"], en: ["CK", "CS", "GJ"], ko: ["ㄱㄲㅋ", "ㄷㄸㅌ", "ㅂㅃㅍ", "ㅅㅆ", "ㅈㅉㅊ"] };
export const FACIL = { es: "PCMTL", en: "BCPST", ko: "ㅂㅅㄱㄷㅎ" };
export let L = "es", COSAS = [], LETRAS = [];
const pares = l => PARES[L].filter(p => p.includes(l)).join("");
const conL = (l, o) => o.l.some((a, i) => a === l && o.ok[i]) ? 1 : !o.l.includes(l) && !o.l.some(a => pares(l).includes(a)) ? 0 : null;
const enCat = (c, o) => CATS[c][0].includes(o.k) ? 1 : CATS[c][1].includes(o.k) ? null : 0;
/** 1 = se come, 0 = no se come, null = se puede discutir, así que no sale. */
export const clase = (g, o) => {
  if (g.tipo === "nombre") return o.k === g.o.k ? 1 : o.n.some(w => g.o.n.includes(w) || esqueleto(w) === esqueleto(g.o.n[0])) ? null : 0;
  if (g.tipo === "letra") return conL(g.l, o);
  if (g.tipo === "fin") { const b = o.n.map(w => final(w) === g.f), t = b.filter(Boolean).length; return t === b.length ? 1 : t ? null : 0; }
  if (g.tipo === "menos") return o.l.every(a => a === g.l) ? 0 : conL(g.l, o) === 0 ? 1 : null;
  if (g.tipo === "cat") return enCat(g.cat, o); if (g.tipo === "menosC") { const q = enCat(g.cat, o); return q === null ? null : 1 - q; }
  const a = conL(g.l, o), b = g.tipo === "dos" ? conL(g.l2, o) : enCat(g.cat, o);
  if (g.tipo === "dos") return a === 1 || b === 1 ? 1 : a === null || b === null ? null : 0;
  return a === null || b === null ? null : a && b;
};
export const idioma = l => {
  L = l; const i = ["es", "en", "ko"].indexOf(l) + 1;
  COSAS = P.filter(p => p[0] !== "1f319" && (L === "ko" || p[0] !== "1f359")).map(p => { const n = p[i].map(w => w.replace("*", "")); return { k: p[0], n, l: n.map(inicial), ok: p[i].map((w, j) => !j || w[0] === "*") }; });
  LETRAS = [...new Set(COSAS.map(o => o.l[0]))].filter(l => COSAS.filter(o => clase({ tipo: "letra", l }, o) === 1).length >= 7);
};
/** Un antojo nuevo del tipo pedido, con sus cosas buenas y malas; evita lo que está en `usadas`. */
export const antojo = (tipos, usadas = [], facil = false, r = Math.random) => {
  const el = a => a[r() * a.length | 0];
  for (let k = 0; k < 200; k++) {
    const tipo = el(tipos), libres = LETRAS.filter(l => k > 60 || !usadas.includes(l)), f = facil ? libres.filter(l => FACIL[L].includes(l)) : libres, l = el(f.length ? f : LETRAS), g = { tipo: tipo === "color" ? "cat" : tipo, l, l2: el(LETRAS), f: el(FINES[L]), cat: el(tipo === "catL" ? ["animal", "comida"] : Object.keys(CATS).filter(c => (tipo === "color") === ["rojo", "amarillo", "verde"].includes(c))), o: el(COSAS.filter(o => L === "ko" ? o.n[0].length > 1 && o.n[0].length < 6 && !FEAS.has(esqueleto(o.n[0])) : /^\p{L}{5,9}$/u.test(o.n[0]) && !FEAS.has(esqueleto(o.n[0])))) };
    if (tipo === "dos" && (g.l === g.l2 || FEAS.has(g.l + g.l2))) continue; if (tipo === "menosC" && !["animal", "comida", "ropa"].includes(g.cat)) continue; if (["cat", "color", "menosC"].includes(tipo) && k < 60 && usadas.includes(g.cat)) continue;
    g.id = { cat: g.cat, color: g.cat, menosC: g.cat, fin: "f" + g.f, catL: g.cat + g.l, nombre: g.o.k, grande: "grande", dos: g.l + g.l2 }[tipo] || g.l; if (k < 60 && usadas.includes(g.id)) continue;
    if (tipo === "grande") return { ...g, si: COSAS, no: COSAS };
    const si = COSAS.filter(o => o.k !== "1f4a9" && clase(g, o) === 1), no = COSAS.filter(o => clase(g, o) === 0); if (tipo !== "nombre" && (si.length < (tipo === "catL" ? 4 : 5) || no.length < 5)) continue;
    return { ...g, si, no };
  }
  throw new Error("sin antojo");
};
