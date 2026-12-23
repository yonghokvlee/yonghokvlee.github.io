// Lógica de Ya Leo, sin pantalla: la usan la app y las pruebas.
import { UNIDADES, TRAZA } from "./datos.js";
export const IDX = Object.fromEntries(UNIDADES.map((u, i) => [u.id, i]));
export const REPASO_DIAS = [0, 1, 2, 4, 8, 16, 32];

export const nuevo = () => ({ v: 1, u: 0, l: 0, m: {}, leidas: [], dias: [], n: 0, rep: 0, hist: [] });
// Lecciones por unidad: presentar, palabras, frases. Las unidades con muchas palabras llevan una más.
export const lecciones = u => UNIDADES[u].palabras.length > 9 ? 4 : 3;
export const total = UNIDADES.reduce((a, _, i) => a + lecciones(i), 0);
export const hechas = S => UNIDADES.slice(0, S.u).reduce((a, _, i) => a + lecciones(i), 0) + S.l;
export const termino = S => S.u >= UNIDADES.length;

export const azar = semilla => { let a = semilla >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const mezcla = (l, r) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };

const unicos = l => l.filter((e, i) => l.findIndex(x => x.id === e.id && x.eco === e.eco) === i);

const palabrasHasta = u => UNIDADES.slice(0, u + 1).flatMap(x => x.palabras);
const silabasHasta = u => [...new Set(UNIDADES.slice(0, u + 1).flatMap(x => x.sil))];

// Opciones que de verdad obligan a leer: primero las que se parecen a la respuesta.
function parecidas(p, lista, n, r) {
  const pts = q => (q.t[0] === p.t[0] ? 3 : 0) + (q.s.length === p.s.length ? 2 : 0) + q.s.filter(s => p.s.includes(s)).length * 2 + r();
  return mezcla(lista.filter(q => q.t !== p.t && q.e !== p.e), r).sort((a, b) => pts(b) - pts(a)).filter((q, i, l) => l.findIndex(x => x.e === q.e) === i).slice(0, n);
}
function silParecidas(s, lista, n, r) {
  const pts = q => (q[0] === s[0] ? 2 : 0) + (q.slice(-1) === s.slice(-1) ? 1 : 0) + r();
  return mezcla(lista.filter(q => q !== s && !igual(sinTilde(q), sinTilde(s))), r).sort((a, b) => pts(b) - pts(a)).slice(0, n);
}
// Sílabas que suenan igual en América: nunca van juntas en un ejercicio de oír.
export const sonido = s => s.replace(/^c([ei])/, "s$1").replace(/^z/, "s").replace(/^v/, "b").replace(/^h/, "").replace(/^qu/, "k").replace(/^c([^h])/, "k$1").replace(/^ll/, "y").replace(/^g([ei])/, "j$1").replace(/^gu([ei])/, "g$1").replace(/^rr/, "r").replace(/^x/, "s");
export const igual = (a, b) => sonido(a) === sonido(b);

// Lo que se presenta en las tres primeras lecciones.
const INICIO = [["ma", "a", "mo"], ["mi", "o", "i", "me"], ["mu", "e", "u"]];
export const sinTilde = s => s.replace(/[áéíóú]/g, c => c.normalize("NFD")[0]);

// Reparte las listas para que casi nunca salgan más de dos ejercicios iguales seguidos, de oír a armar a leer.
function trenza(ls) {
  const n = ls.reduce((a, l) => a + l.length, 0), pos = ls.flatMap((l, j) => l.map((e, i) => ({ e, p: (i + .3 + j * .2) / l.length }))); pos.sort((a, b) => a.p - b.p);
  const q = pos.map(x => x.e); for (let i = 2; i < n; i++) if (q[i].tipo === q[i - 1].tipo && q[i].tipo === q[i - 2].tipo) { const k = q.findIndex((e, j) => j > i && e.tipo !== q[i].tipo); if (k > 0) q.splice(i, 0, ...q.splice(k, 1)); }
  return q;
}
export const TAM = 20, TAM_MIN = 9;
// Si deja la lección a medias, la siguiente es más corta; si termina, vuelve a crecer.
export const deja = S => { S.tam = Math.max(TAM_MIN, (S.tam || TAM) - 4); };

const E = {
  oye: (s, l, r, n) => ({ tipo: "oye", id: "s:" + s, r: s, op: mezcla([s, ...silParecidas(s, l, n - 1, r)], r) }),
  arma: (p, l, r) => ({ tipo: "arma", id: "a:" + p.t, r: p.t, p, op: mezcla([...p.s, ...silParecidas(p.s[0], l.filter(x => !p.s.some(y => sinTilde(y) === sinTilde(x))), p.s.length > 2 ? 1 : 2, r)], r) }),
  lee: (p, l, r, n) => ({ tipo: "lee", id: "w:" + p.t, r: p.e, p, op: mezcla([p, ...parecidas(p, l, n - 1, r)], r).map(x => x.e) }),
  frase: (f, r) => ({ tipo: "frase", id: "f:" + f.t, r: f.e, f, op: mezcla([f.e, ...f.d], r) })
};

// Lo que toca repasar hoy, de lo más flojo a lo más fuerte.
export const vencidas = (S, hoy) => Object.entries(S.m).filter(([, x]) => x.d <= hoy).sort((a, b) => a[1].f - b[1].f || a[1].d - b[1].d).map(x => x[0]);

function deId(id, u, r) {
  const t = id.slice(2), ps = palabrasHasta(u);
  if (id[0] === "s") return silabasHasta(u).includes(t) ? E.oye(t, silabasHasta(u), r, 3) : null;
  if (id[0] === "f") { const f = UNIDADES.slice(0, u + 1).flatMap(x => x.frases).find(x => x.t === t); return f ? E.frase(f, r) : null; }
  const p = ps.find(x => x.t === t); return p ? (id[0] === "a" ? E.arma(p, silabasHasta(u), r) : E.lee(p, ps, r, 3)) : null;
}

// Arma la lección. pos permite practicar cualquier letra sin mover el camino.
export function leccion(S, hoy, pos) {
  const libre = !!pos, r = azar(hoy * 7919 + S.n * 104729 + (libre ? pos.u * 31 + 7 : 0));
  if (!libre && termino(S)) return repaso(S, hoy, r);
  const u = libre ? pos.u : S.u, l = libre ? pos.l ?? 0 : S.l, U = UNIDADES[u], ps = palabrasHasta(u), sl = u ? silabasHasta(u) : [...new Set(INICIO.slice(0, l + 1).flat())];
  const nl = lecciones(u), ej = [], porLec = Math.ceil(U.palabras.length / (nl - 1));
  const mias = l < nl - 1 ? U.palabras.slice(l * porLec, (l + 1) * porLec) : mezcla(U.palabras, r).slice(0, 4);
  const suyas = [...new Set(mias.flatMap(p => p.s.map(sinTilde)))].filter(s => U.sil.includes(s));
  // Cada lección presenta otra parte de las sílabas de la unidad, para que ninguna se quede sin practicar.
  const parte = Math.max(5, Math.ceil(U.sil.length / Math.max(1, nl - 1))), giro = [...U.sil.slice(l * parte), ...U.sil.slice(0, l * parte)];
  const flojas = [...U.sil].sort((a, b) => (S.m["s:" + a]?.f ?? 1) - (S.m["s:" + b]?.f ?? 1));
  const grupo = u === 0 ? INICIO[Math.min(l, 2)] : l === 0 ? U.sil.slice(0, 5) : l === nl - 1 ? flojas.slice(0, 6) : [...new Set([...(U.sil.length > parte ? giro.slice(0, parte) : flojas), ...suyas])].slice(0, 6);
  if (l < nl - 1 || u === 0) ej.push({ tipo: "conoce", id: "c:" + U.id + l, u: U.id, sil: grupo, p: mias[0] });
  const oir = [], hacer = [], leer = [];
  if (u === 0 && l === 0) { // primer día: "ma" tres veces y a leer "mamá" cuanto antes
    ej.push(E.oye("ma", ["ma", "a"], r, 2), E.arma(ps[0], sl, r), E.lee(ps[0], ps, r, 2), E.oye("mo", sl, r, 2), E.oye("a", sl, r, 2));
    leer.push({ ...E.lee(ps[0], ps, r, 3), eco: true }); // segunda oportunidad de leerla sin ayuda
  } else mezcla(grupo, r).forEach((s, i) => oir.push(E.oye(s, sl, r, i ? 3 : 2)));
  mias.slice(0, 5).forEach(p => { hacer.push(E.arma(p, sl, r)); leer.push(E.lee(p, ps, r, 3)); });
  (l === nl - 1 ? U.frases : [U.frases[l % U.frases.length]]).forEach(f => leer.push(E.frase(f, r)));
  const tz = TRAZA[U.id][l]; // escribir la letra con el dedo, a media lección para descansar de leer
  if (!libre) { // repaso: lo vencido, y las sílabas que todavía están flojas
    const ya = new Set([...ej, ...oir, ...hacer, ...leer].map(e => e.id));
    vencidas(S, hoy).filter(id => !ya.has(id)).slice(0, 8).forEach(id => { const e = deId(id, u, r); if (e) (e.tipo === "oye" ? oir : e.tipo === "arma" ? hacer : leer).push(e); });
  }
  const tope = S.tam || TAM, cola = trenza([oir, hacer, leer]);
  // Si no cabe todo, sale primero lo que sobra de en medio; la frase del final se queda.
  const fin = cola.findLast(e => e.tipo === "frase"), cuerpo = unicos([...ej, ...cola.filter(e => e !== fin)]).slice(0, tope - (tz ? 2 : 1)); if (tz) cuerpo.splice(Math.min(cuerpo.length, u === 0 && l === 0 ? 6 : 5), 0, { tipo: "traza", id: "t:" + tz, r: tz }); ej.length = 0; ej.push(...cuerpo, ...(fin ? [fin] : []));
  return { u, l, libre, ej: unicos(ej) };
}
function repaso(S, hoy, r) {
  const u = UNIDADES.length - 1, v = vencidas(S, hoy).slice(0, 8).map(id => deId(id, u, r)).filter(Boolean);
  const fs = mezcla(UNIDADES.flatMap(x => x.frases), r).slice(0, 4).map(f => E.frase(f, r)), ps = mezcla(palabrasHasta(u), r).slice(0, 6).map(p => E.lee(p, palabrasHasta(u), r, 3));
  return { u, l: 0, libre: false, repaso: true, ej: unicos([...v, ...ps, ...fs]).slice(0, 14) };
}

// Guarda el resultado de un ejercicio (bien = acertó a la primera).
export function anota(S, e, bien, hoy, ayuda) {
  if (e.tipo === "conoce" || e.tipo === "traza") return;
  if (bien && ayuda) { (S.m[e.id] ||= { f: 0, d: 0 }).d = hoy + 1; return; } // con ayuda no sube ni baja: vuelve mañana
  const x = S.m[e.id] ||= { f: 0, d: hoy }; x.f = bien ? Math.min(6, x.f + 1) : Math.max(0, x.f - 2); x.d = hoy + (bien ? REPASO_DIAS[x.f] : 1);
  const t = e.tipo === "lee" ? e.p.t : e.tipo === "frase" ? e.f.t : null; if (t && bien && !S.leidas.includes(t)) S.leidas.push(t);
}
// Cierra la lección: avanza, o repite una vez si costó mucho. Nunca deja al niño atascado.
export function cierra(S, L, buenas, preguntas, hoy) {
  S.tam = Math.min(TAM, (S.tam || TAM) + 1); S.n++; if (!S.dias.includes(hoy)) S.dias.push(hoy);
  const p = preguntas ? buenas / preguntas : 1; S.hist.push([hoy, L.u, L.l, Math.round(p * 100)]); if (S.hist.length > 400) S.hist.shift();
  if (L.libre || L.repaso) return "libre";
  if (p < .7 && S.rep < 1) { S.rep++; return "repite"; }
  S.rep = 0; if (++S.l >= lecciones(S.u)) { S.l = 0; S.u++; return "letra"; } return "sigue";
}
// Prueba corta para quien ya conoce letras: una palabra por unidad, de fácil a difícil.
export const SONDEO = ["m", "s", "t", "c", "b", "f", "g", "ll", "tr"];
export const sondeo = i => { const u = IDX[SONDEO[i]], r = azar(i + 5), U = UNIDADES[u], p = [...U.palabras].sort((a, b) => b.s.length - a.s.length)[0]; return { u, ej: E.lee(p, palabrasHasta(u), r, 4) }; };
export function ubica(S, aciertos) { // aciertos seguidos desde el principio
  S.u = aciertos ? aciertos >= SONDEO.length ? IDX.tr : IDX[SONDEO[aciertos - 1]] + 1 : 0; S.l = 0; return S;
}
// Racha amable: contar los días de esta semana, sin castigo por faltar.
export const semana = (S, hoy) => { const lun = hoy - ((hoy + 3) % 7); return Array.from({ length: 7 }, (_, i) => ({ d: lun + i, si: S.dias.includes(lun + i), hoy: lun + i === hoy })); };
export const hoyN = (t = Date.now()) => Math.floor((t - new Date(t).getTimezoneOffset() * 6e4) / 864e5);

export const escribe = l => ({ u: 0, l: 0, libre: true, solo: true, ej: [{ tipo: "traza", id: "t:" + l, r: l }] });
