// Reglas del juego, sin pantalla: letras del día, categorías, puntos, racha y cuaderno.
import { CATS, comunes, norm, inicial, idioma } from "./juez.js";
// Tres letras al día: una fácil, una media y otra. Cada semana salen todas las de la lista.
// Quedan fuera las que casi no dan palabras (Q, U, I; en inglés I, J, K, V; en coreano ㅋ) y las más fáciles salen dos veces.
const GR = { es: ["acmpstl", "bdefgrv", "hjnocmp"], en: ["sbcpmta", "dfghlrw", "enobspm"], ko: ["ㄱㅅㅇㅈㅂㅎㄷ", "ㅁㄴㅊㅍㅌㅎㄱ", "ㅇㅂㄱㅅㅎㄷㅈ"] };
export const letrasIdioma = i => [...new Set(GR[i].join(""))].sort((a, b) => a.localeCompare(b, i));
export const letras = () => letrasIdioma(idioma);
export const TIEMPO = { facil: 90, normal: 90, rapido: 45, calma: 0 }, CUANTAS = { facil: 3, normal: 5, rapido: 5, calma: 3 };
export const dia = (d = new Date()) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
export const semana = j => Math.floor((j + 3) / 7); // las semanas empiezan en lunes
const azar = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const barajar = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const letrasDe = j => { // en coreano se vuelve a barajar hasta que ningún día repita letra
  const r = azar(semana(j) * 7919); for (;;) { const g = GR[idioma].map(x => barajar(x, r)); if (g[0].every((_, i) => new Set(g.map(x => x[i])).size === 3)) return g.map(x => x[(j + 3) % 7]); }
};
export const sirve = (c, l, min = 7) => comunes(c, l).length >= min;
const FAMILIAS = [["nombre", "apellido"], ["animal"], ["lugar"], ["comida", "fruta"], ["cosa", "ropa", "oficio", "cuerpo", "color", "deporte", "verbo", "adjetivo", "planta", "cocina"]];
// Para el modo fácil: categorías que cualquiera conoce, sin dos parecidas juntas, y primero la que más palabras tiene.
export const FACILES = ["nombre", "animal", "comida", "fruta", "cosa", "lugar", "ropa"]; const PARECE = { comida: "fruta", fruta: "comida", cosa: "ropa", ropa: "cosa" };
export function catsDe(j, l, n = 5) { // categorías que esa letra sí puede llenar
  const r = azar(j * 131 + l.charCodeAt(0)); if (n === 3) return tresFaciles(l, r); const s = FAMILIAS.map(f => barajar(f.filter(c => sirve(c, l)), r)[0]).filter(Boolean);
  for (const c of barajar(CATS, r)) if (s.length < 5 && !s.includes(c) && sirve(c, l)) s.push(c);
  return s;
}
function tresFaciles(l, r) {
  const a = barajar(FACILES.filter(c => sirve(c, l, 9)), r), s = []; for (const c of [...a, ...barajar(FACILES.filter(c => sirve(c, l) && !a.includes(c)), r)]) if (s.length < 3 && !s.includes(PARECE[c])) s.push(c);
  return s.sort((x, y) => comunes(y, l).length - comunes(x, l).length);
}
export const PTS = { bien: 10, casi: 10, mia: 5, llena: 10 };
export const puntos = f => f.reduce((a, x) => a + (x.ig || (x.ay && vale(x)) ? PTS.mia : x.r === "bien" || x.r === "casi" ? PTS.bien : x.ok ? (x.existe && !x.en ? PTS.bien : PTS.mia) : 0), 0) + (f.every(vale) ? PTS.llena : 0);
export const vale = x => x.r === "bien" || x.r === "casi" || !!x.ok;
export const MAXIMO = 3 * (5 * PTS.bien + PTS.llena);

// Racha: perdona un día suelto cada semana, para que un descuido no borre el esfuerzo.
export function jugoHoy(S, j) {
  const r = S.racha ||= { n: 0, ult: 0, perdon: 0 }; if (r.ult === j) return r;
  const falto = j - r.ult - 1;
  if (r.ult && falto === 1 && semana(j) !== r.perdon) { r.perdon = semana(j); r.n++; r.uso = j; } else r.n = r.ult && falto === 0 ? r.n + 1 : 1;
  r.ult = j; r.max = Math.max(r.max || 0, r.n); return r;
}
export const rachaViva = (S, j) => { const r = S.racha; if (!r?.ult) return 0; const f = j - r.ult - 1; return f <= 0 || (f === 1 && semana(j) !== r.perdon) ? r.n : 0; };

// Cuaderno: una casilla por letra y categoría.
const CAS = {}; export const casillas = () => CAS[idioma] ||= letras().flatMap(l => CATS.filter(c => sirve(c, l, 4)).map(c => l + ":" + c));
export function apuntar(S, l, c, w) { const k = l + ":" + c, a = (S.cua ||= {})[k] ||= []; const n = norm(w); if (a.some(x => norm(x) === n)) return null; a.push(w); return a.length === 1 ? "casilla" : "palabra"; }
export const llenas = S => casillas().filter(k => S.cua?.[k]?.length).length;
export const palabras = S => Object.values(S.cua || {}).reduce((a, x) => a + x.length, 0);
export const huecos = (S, l) => casillas().filter(k => k[0] === l && !S.cua?.[k]?.length).map(k => k.slice(2));
export function practica(S, r = Math.random, l, n = 5) { // la letra con más huecos, y primero sus huecos
  l ||= barajar(letras(), r).sort((a, b) => huecos(S, b).length - huecos(S, a).length)[0];
  const h = barajar(huecos(S, l), r), o = barajar(casillas().filter(k => k[0] === l).map(k => k.slice(2)).filter(c => !h.includes(c)), r);
  return { l, cats: [...h, ...o].slice(0, n).sort((a, b) => CATS.indexOf(a) - CATS.indexOf(b)) };
}
export function relampago(r = Math.random, antes) { for (;;) { const L = letras(), l = L[Math.floor(r() * L.length)], c = FACILES[Math.floor(r() * FACILES.length)]; if (sirve(c, l, idioma === "es" ? 24 : 15) && l + c !== antes) return { l, c }; } }

// Palabras de aquí. Se celebran cuando alguien las escribe y salen primero en los ejemplos.
const CHAPINAS = new Set(("azacuán cenzontle chompipe chucho clarinero cusuco cutete coche chocoyo cotuza guapote güis jute juilín masacuata pizote quetzal ronrón saraguate sanate tacuacín tecolote tepezcuintle taltuza tigrillo zompopo xolo zopilote micoleón casampulga chinchintor garrobo barba~amarilla talconete coralillo colocho patojo " +
  "atol~de~elote atol~blanco atol~shuco bolovique boxbol buñuelos canillitas~de~leche champurradas chilaquilas chirmol chojín chuchitos cubiletes dobladas enchiladas envueltos~de~ejote fiambre garnachas guacamol hilachas iguaxte izote jocón molletes mosh nuégados pacaya paches papalinas pepián pepitoria pinol piloyada poporopos pulique quilete rellenitos revolcado shecas shucos subanik tamalitos~de~chipilín tapado tayuyos tiste tostadas~con~guacamol frijoles~volteados elote~loco chocobanano incaparina pirujo suban-ik kak'ik caldo~de~res recado " +
  "jocote jocote~de~corona jocote~marañón caimito chico~zapote güicoy güisquil ichintal injerto loroco macuy matasano miltomate nance paterna chipilín cushín chile~guaque chiltepe samat zapote anona bledo ejote izote macal mango~de~coche perulero tamarindo ujushte " +
  "caites corte cincho chumpa gabacha güipil huipil morral perraje playera refajo tocoyal tzute calzoneta pants cotón chancletas " +
  "azadón barrilete capirucho chinchín chunche cumbo comal guacal lapicero matata petate piocha pichel tecomate tun trasto tuc~tuc suape cohetillo jícara marimba canasto chirimía sacudidor pajilla lustrador tortillera marimbista llantero mototaxista comadrona zacatero ayudante~de~camioneta " +
  "corinto celeste chamusca cincos matado tenta electrizado totito escondite capirucho arranca~cebollas palo~encebado papi~fútbol").split(" ").map(w => w.replace(/~/g, " ").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z ]/g, "")));
export const esChapina = w => idioma === "es" && CHAPINAS.has(norm(w));
export function ejemplos(c, l, no = [], r = Math.random, n = 2) {
  const fuera = new Set(no.map(norm)), a = barajar(comunes(c, l).filter(w => !fuera.has(norm(w)) && w.split(" ").length <= 3), r); // las más cortas suelen ser las que todos conocen
  const ch = a.filter(esChapina), o = a.filter(w => !esChapina(w)).sort((x, y) => x.length - y.length).slice(0, 12);
  return [...ch.slice(0, 1), ...barajar(o, r)].slice(0, n);
}

// Ayuda: tres palabras con la letra, y solo una es de la categoría. Las otras salen de categorías que no se confunden con ella.
const LEJOS = { nombre: ["animal", "comida", "cosa", "ropa"], animal: ["ropa", "cosa", "lugar", "nombre"], comida: ["ropa", "lugar", "nombre", "cosa"], fruta: ["ropa", "lugar", "nombre", "cosa"], cosa: ["animal", "lugar", "nombre"], lugar: ["animal", "ropa", "comida", "cosa"], ropa: ["animal", "lugar", "fruta", "nombre"] };
export function opciones(c, l, vale = () => false, r = Math.random) {
  const cortas = k => ejemplos(k, l, [], r, 12).filter(w => w.length <= 11 && !esChapina(w)), bien = cortas(c)[0] || ejemplos(c, l, [], r, 1)[0], de = new Set(comunes(c, l).map(norm)), no = [];
  for (const k of barajar(LEJOS[c] || ["lugar", "animal", "ropa"], r)) { const w = cortas(k).find(w => !de.has(norm(w)) && !vale(w) && !no.includes(w)); if (w && no.length < 2) no.push(w); }
  return barajar([{ w: bien, ok: 1 }, ...no.map(w => ({ w }))], r);
}

// Reto por enlace: día, puntos y palabras viajan en el enlace; no pasan por ningún servidor.
const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const de64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)));
export const empacar = (j, nom, rs) => b64(JSON.stringify([idioma, j, nom.slice(0, 16), rs.map(r => r.f.map(x => vale(x) ? (x.w || x.t).slice(0, 28) : ""))]));
export const idiomaReto = s => { try { const i = JSON.parse(de64(s))[0]; return GR[i] ? i : null; } catch { return null; } };
export function abrir(s) { // antes hay que usar(idiomaReto(s))
  try {
    const [i, j, nom, rs] = JSON.parse(de64(s)); if (!GR[i] || i !== idioma || !Number.isInteger(j) || Math.abs(j - dia()) > 60 || !Array.isArray(rs) || rs.length !== 3) return null;
    const ls = letrasDe(j); return { j, nom: String(nom).slice(0, 16), rs: rs.map((f, i) => { if (!Array.isArray(f) || (f.length !== 3 && f.length !== 5)) throw 0; return f.map(w => String(w).slice(0, 28)); }) };
  } catch { return null; }
}
export const inicialDe = w => inicial(norm(w));

// La semana: qué letras ya salieron bien y qué quedó pendiente de un día anterior.
const lunes = j => j - (j + 3) % 7;
export const hechasSemana = (S, j) => { const s = new Set(); for (let k = lunes(j); k < lunes(j) + 7; k++) letrasDe(k).slice(0, (S.dias[k] || []).length).forEach(x => s.add(x)); return s; };
export const pendientes = (S, j, desde = 0) => { for (let k = Math.max(lunes(j), desde); k < j; k++) { const n = (S.dias[k] || []).length; if (n < 3) return { j: k, ls: letrasDe(k).slice(n) }; } return null; };

// Un relámpago fijo por día, igual para todos: el cierre después de las tres letras.
export function relampagoDe(j) { return relampago(azar(j * 977)); }

// La seño: escribe junto con la persona, a la vista y con nombre de personaje; no se hace pasar por otro jugador.
export const NIVEL = .15, PASO = 45, GRACIA = 10; // empieza fácil
export function seno(cats, l, nivel, paso, olvida = 0, r = Math.random) { // paso: lo que suele tardar la persona. Qué escribe y en qué segundo; w vacío = no se le ocurrió
  const dif = Math.max(0, .12 - nivel * .08), fin = paso * (1.2 - .5 * nivel) * (.85 + r() * .3); let en = 0; const p = cats.map(() => .6 + r() * .8), T = p.reduce((a, b) => a + b);
  const orden = barajar(cats, r), f = orden.map((c, i) => { en += p[i] / T * fin; const raro = comunes(c, l).length < 12 ? .1 : 0; return { c, w: r() < olvida + dif + raro + (1 - nivel) * .14 ? "" : ejemplos(c, l, [], r, 1)[0], en }; });
  if (f.every(x => !x.w)) f[0].w = ejemplos(f[0].c, l, [], r, 1)[0]; return f; // siempre se le ocurre al menos una
}
export const puntosSeno = f => f.reduce((a, x) => a + (x.s ? x.ig ? PTS.mia : PTS.bien : 0), 0) + (f.every(x => x.s) ? PTS.llena : 0);
export const pasoNuevo = (p, seg) => Math.min(100, Math.max(12, (p ?? PASO) * .5 + seg * .5));
export const ajusta = (n, dif) => Math.min(1, Math.max(0, n + Math.max(-.2, Math.min(.2, (dif - 15) / 150)))); // sube si le ganan, baja si gana; deja a la persona un poco arriba
