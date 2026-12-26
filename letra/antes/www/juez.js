// El juez: decide si una palabra vale. Sin internet y sin adivinar:
//   bien   la conoce en esa categoría
//   casi   la conoce, pero está escrita distinto (vale igual y enseña cómo se escribe)
//   letra  no empieza con la letra de la ronda
//   duda   no la conoce en esa categoría; la persona decide si vale
//   vacia / corta
// Cada idioma trae su lista (datos-XX.js y resto-XX.js) y sus reglas de escritura.
export const CATS = ["nombre", "apellido", "animal", "lugar", "comida", "fruta", "cosa", "ropa", "oficio", "cuerpo", "color", "deporte", "verbo", "adjetivo", "planta", "cocina"];
const PROPIO = c => c === "nombre" || c === "apellido"; // los nombres se escriben de mil formas: no se corrigen
let D, I, otras, COM, silabas; export let idioma = null;
// Para abrir rápido basta con las palabras comunes (datos-XX.js). El resto llega al empezar a jugar: lleno() avisa cuando está.
let espera = null; export let completo = false;
export async function usar(i, aprisa) {
  if (idioma !== i) { const d = (await import(`./datos-${i}.js`)).default; D = { ...d }; idioma = i; I = {}; COM = {}; otras = silabas = espera = null; completo = false; }
  if (!aprisa) await lleno();
}
export function lleno() {
  const i = idioma; return espera ||= import(`./resto-${i}.js`).then(m => { if (idioma !== i) return; for (const c of CATS) D[c] = [...D[c], ...m.default[c]]; D.otras = m.default.otras; I = {}; otras = silabas = null; completo = true; }).catch(e => { if (idioma === i) espera = null; throw e; });
}

const lat = s => s.toLowerCase().replace(/ñ/g, "\u0001").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\u0001/g, "ñ").replace(/['’]/g, "").replace(/[^a-zñ ]/g, " ").replace(/\s+/g, " ").trim();
// Coreano: sin espacios, y se compara por letras (jamo), no por sílabas.
const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ", LLANA = { ㄲ: "ㄱ", ㄸ: "ㄷ", ㅃ: "ㅂ", ㅆ: "ㅅ", ㅉ: "ㅈ" };
const partes = ch => { const x = ch.charCodeAt(0) - 0xAC00; return x < 0 || x > 11171 ? null : [Math.floor(x / 588), Math.floor(x % 588 / 28), x % 28]; };
const jamo = s => [...s].map(ch => { const p = partes(ch); return p ? String.fromCharCode(0x1100 + p[0], 0x1161 + p[1]) + (p[2] ? String.fromCharCode(0x11A7 + p[2]) : "") : ch; }).join("");
export const norm = s => idioma === "ko" ? s.normalize("NFC").replace(/[^가-힣]/g, "") : lat(s);
export const inicial = n => { if (idioma !== "ko") return n[0]; const p = n && partes(n[0]); if (!p) return ""; const c = CHO[p[0]]; return LLANA[c] || c; };

const ART = { es: /^(el|la|los|las|un|una|unos|unas) (?=.{2})/, en: /^(the|a|an|to) (?=.{2})/, ko: /^\b$/ };
// Como suena: lo que se pronuncia igual, se perdona.
const SUENA = {
  es: s => s.replace(/ñ/g, "ni").replace(/ph/g, "f").replace(/sh/g, "s").replace(/ch/g, "\u0002").replace(/h/g, "").replace(/\u0002/g, "ch").replace(/v/g, "b").replace(/qu(?=[ei])/g, "k").replace(/c(?=[ei])/g, "s").replace(/ck|c(?!h)|q/g, "k").replace(/z/g, "s").replace(/x/g, "s").replace(/ll/g, "y").replace(/g(?=[ei])/g, "j").replace(/gu(?=[ei])/g, "g").replace(/y(?![aeiou])/g, "i").replace(/w/g, "gu").replace(/(.)\1+/g, "$1").replace(/ /g, ""),
  en: s => s.replace(/ph/g, "f").replace(/(.)\1+/g, "$1").replace(/ck/g, "k").replace(/ /g, ""),
  ko: s => jamo(s).replace(/[\u1101\u1104\u1108\u110A\u110D]/g, x => String.fromCharCode(x.charCodeAt(0) - 1)).replace(/\u11A9/g, "\u11A8").replace(/\u11BB/g, "\u11BA").replace(/\u1162/g, "\u1166").replace(/\u1164/g, "\u1168").replace(/[\u116B\u1170]/g, "\u116C"), // ㄲ/ㄱ..., ㅐ/ㅔ, ㅒ/ㅖ, ㅙ/ㅞ/ㅚ
};
function cargar(c) {
  if (I[c]) return I[c];
  const m = new Map(), son = new Map(), por = {}, su = SUENA[idioma];
  D[c].forEach(l => { for (const w of l.split("|")) { if (!w) continue; const n = norm(w); if (n && !m.has(n)) { m.set(n, w); const s = su(n); if (!son.has(s)) son.set(s, n); (por[inicial(n)] ||= []).push(n); } } });
  return I[c] = { m, son, por };
}
export const calentar = () => lleno().then(() => { if (!completo) return; for (const c of CATS) cargar(c); general(); }).catch(() => {});
const general = () => otras ||= new Set((D.otras || "").split("|"));
export const comunes = (c, l) => (COM[c] ||= D[c][0].split("|").reduce((a, w) => ((a[inicial(norm(w))] ||= []).push(w), a), {}))[l] || [];

function distancia(a, b, max) { // Damerau-Levenshtein con corte
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let p2, p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const c = [i]; let min = i;
    for (let j = 1; j <= b.length; j++) {
      c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1]));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1);
      min = Math.min(min, c[j]);
    }
    if (min > max) return max + 1; p2 = p; p = c;
  }
  return p[b.length];
}
// Formas de una misma palabra: plural, y femenino en español.
function* formas(n, c) {
  yield n; if (idioma === "ko" && c === "verbo" && n.endsWith("기")) yield n.slice(0, -1) + "다";
  if (idioma === "ko" && c === "adjetivo" && /[은한]$/.test(n)) yield n.endsWith("한") ? n.slice(0, -1) + "하다" : n.slice(0, -1) + "다";
  if (idioma === "en" && c === "verbo" && /(ing|ed)$/.test(n)) { const b = n.replace(/(ing|ed)$/, ""); yield b; yield b + "e"; yield b.replace(/(.)\1$/, "$1"); }
  if (idioma === "es" && c === "verbo" && n.endsWith("rse")) yield n.slice(0, -2);
  if (idioma === "ko" || PROPIO(c) || c === "lugar") return;
  const u = [];
  if (idioma === "es" && n.endsWith("ces")) u.push(n.slice(0, -3) + "z");
  const irr = { mice: "mouse", geese: "goose", teeth: "tooth", feet: "foot", oxen: "ox", men: "man", women: "woman", lice: "louse", leaves: "leaf" };
  if (idioma === "en" && irr[n]) yield irr[n];
  if (idioma === "en" && n.endsWith("ies")) u.push(n.slice(0, -3) + "y");
  if (idioma === "en" && n.endsWith("ves")) u.push(n.slice(0, -3) + "f", n.slice(0, -3) + "fe");
  if (n.endsWith("es")) u.push(n.slice(0, -2));
  if (n.endsWith("s")) u.push(n.slice(0, -1));
  for (const x of [n, ...u]) {
    if (x !== n) yield x;
    if (idioma !== "es") continue;
    if (x.endsWith("a") && x.length > 3) { yield x.slice(0, -1) + "o"; yield x.slice(0, -1); yield x.slice(0, -1) + "e"; }
    if (x.endsWith("o") && x.length > 3) yield x.slice(0, -1) + "a";
  }
  if (!n.endsWith("s")) { yield n + "s"; yield n + "es"; }
  // diminutivos: tortuguita, mesita, vaquita, pancito
  const d = idioma === "es" && n.match(/^(.{2,}?)(c?)it([oa])s?$/); if (d) { const r = d[1].replace(/gu$/, "g").replace(/qu$/, "c"); yield r + d[3]; yield r; yield r + (d[3] === "a" ? "o" : "a"); yield r + "e"; if (d[2]) yield d[1] + "c" + d[3]; }
}
// ¿Suena a nombre? Compara de tres en tres letras con los miles de nombres de la lista.
let tri = {}; function suenaANombre(n, cat) {
  const t = tri[idioma + cat] ||= [...cargar(cat).m.keys()].reduce((s, w) => { const x = `_${w}_`; for (let i = 0; i < x.length - 2; i++) s.add(x.slice(i, i + 3)); for (let i = 0; i < x.length - 1; i++) s.add(x.slice(i, i + 2)); return s; }, new Set());
  if (n.length < 4) return false; return n.split(" ").every(w => { const x = `_${w}_`; let b = 0; for (let i = 0; i < x.length - 1; i++) if (!t.has(x.slice(i, i + 2))) return false; for (let i = 0; i < x.length - 2; i++) b += t.has(x.slice(i, i + 3)); return b / (x.length - 2) >= .7; });
}
const otraCat = n => CATS.filter(c => cargar(c).m.has(n));
const conocida = n => { for (const f of formas(n, "cosa")) if (general().has(f) || otraCat(f).length) return true; return false; };
// Nombre coreano: con o sin apellido, y armado con sílabas que se usan en nombres.
function nombreKo(n) {
  const { m } = cargar("nombre"), ap = cargar("apellido").m; if (m.has(n)) return true;
  silabas ||= [0, 1].map(k => new Set([...m.keys()].filter(w => w.length === 2).map(w => w[k])));
  const dos = x => x.length === 2 && silabas[0].has(x[0]) && silabas[1].has(x[1]);
  return dos(n) || (n.length >= 3 && ap.has(n[0]) && (m.has(n.slice(1)) || dos(n.slice(1)))) || (n.length === 4 && ap.has(n.slice(0, 2)) && dos(n.slice(2)));
}

export function juzgar(cat, letra, texto, mias) {
  let n = norm(texto); if (!n) return texto.trim() && idioma === "ko" ? { r: "corta", alfa: 1 } : { r: "vacia" };
  const T = cargar(cat), art = ART[idioma];
  if (inicial(n) !== letra && art.test(n)) n = n.replace(art, "");
  else if (art.test(n) && n.replace(art, "")[0] === letra && !(cat === "lugar" && T.m.has(n))) n = n.replace(art, "");
  if (n.length < 2 && !T.m.has(n)) return { r: "corta" };
  if (inicial(n) !== letra) return { r: "letra" };
  for (const f of formas(n, cat)) if (T.m.has(f)) return { r: "bien", w: f === n ? T.m.get(f) : null };
  if (mias?.has(cat + ":" + n)) return { r: "bien", mia: 1 };
  if (idioma === "ko" && cat === "nombre" && nombreKo(n)) return { r: "bien" };
  if (idioma === "ko" && cat === "verbo" && n.length > 3 && n.endsWith("하다") && general().has(n.slice(0, -2))) return { r: "bien" };
  if (idioma === "ko" && cat === "planta" && /.(나무|꽃|풀)$/.test(n)) return { r: "bien" };
  // "Ana María", "García López"
  const ps = n.split(" "), propio = PROPIO(cat);
  if (ps.length > 1 && propio && ps.every(p => T.m.has(p) || /^(de|del|la|los|y)$/.test(p))) return { r: "bien" };
  // suena igual
  const s = T.son.get(SUENA[idioma](n));
  if (!s && idioma === "es" && /^gu[aeio]/.test(n) && T.m.has("h" + n.slice(1))) return { r: "letra", w: T.m.get("h" + n.slice(1)) }; // güipil, güeso
  if (s && propio) return inicial(s) === letra ? { r: "bien" } : { r: "letra", w: T.m.get(s) };
  if (s && s.replace(/ /g, "") === n.replace(/ /g, "")) return { r: "bien", w: T.m.get(s) };
  if (s) return inicial(s) === letra ? { r: "casi", w: T.m.get(s) } : { r: "letra", w: T.m.get(s) };
  // palabra más larga: "perro salchicha", "pan de mi abuela" (en inglés manda la última: "fire truck")
  if (idioma !== "ko" && ps.length > 1 && cat !== "lugar" && !propio && [...formas(idioma === "en" ? ps.at(-1) : ps[0], cat)].some(f => T.m.has(f))) return { r: "bien" };
  // en coreano la palabra que manda va al final: 된장라면, 겨울장갑
  if (idioma === "ko" && cat !== "lugar" && !propio && cat !== "color") for (let k = 1; k <= n.length - 2; k++) if (T.m.has(n.slice(k))) return { r: "bien" };
  if (idioma === "ko" && cat === "color" && [...T.m.keys()].some(w => w.length > 1 && n.endsWith(w))) return { r: "bien" }; // 진한초록
  if (cat === "lugar" && /^(lago|volcan|rio|playa|isla|zona|colonia|aldea|lake|mount|fort|port|san|santa|santo|saint) .{3,}/.test(n)) return { r: "bien" };
  if (idioma === "es" && cat === "deporte" && /^(jugar|hacer|ir) (al? )?./.test(n) && /^(bien|casi)$/.test(juzgar(cat, n.replace(/^(jugar|hacer|ir) (al? )?(la |el )?/, "")[0], n.replace(/^(jugar|hacer|ir) (al? )?(la |el )?/, "")).r)) return { r: "bien" };
  if (idioma !== "ko" && propio && suenaANombre(n, cat) && !general().has(n)) return { r: "bien" };
  // un error de dedo, solo si lo escrito no es ya otra palabra conocida
  const largo = idioma === "ko" ? jamo(n).length : n.length;
  if (largo >= (idioma === "ko" ? (cat === "verbo" || cat === "adjetivo" ? 5 : 6) : 4) && !propio && !conocida(n)) {
    const max = largo >= 9 ? 2 : 1, com = new Set(comunes(cat, letra).map(norm)), j = idioma === "ko" ? jamo : x => x, a = j(n); let mejor, d = max + 1, comun = false;
    for (const w of T.por[letra] || []) { const x = distancia(a, j(w), max); if (x < d || (x === d && x <= max && !comun && com.has(w))) { d = x; mejor = w; comun = com.has(w); } }
    // una palabra rara de la lista grande no basta para corregir a alguien
    if (mejor && comun) return { r: "casi", w: T.m.get(mejor) };
  }
  const en = otraCat(n); return { r: "duda", en: en[0] || null, existe: !!en.length || conocida(n), rara: !creible(n) };
}
// ¿Parece una palabra? Sirve para no ofrecer "sí vale" a teclazos como "asdfg".
export function creible(n) {
  if (idioma === "ko") return n.length <= 12 && !/(.)\1\1/.test(n);
  const w = n.replace(/ /g, ""); if (!/[aeiouy]/.test(w)) return false;
  if (/[^aeiouy]{5,}/.test(w) || /(.)\1\1/.test(w) || /[aeiou]{5,}/.test(w)) return false;
  const v = (w.match(/[aeiouy]/g) || []).length / w.length; if (v < .2 || v > .85) return false;
  return !/(sdf|dfg|fgh|ghj|hjk|jkl|qwe|zxc|xcv|cvb|vbn|bnm)/.test(w) || general().has(n);
}
