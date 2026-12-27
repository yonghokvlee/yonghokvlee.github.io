// Reglas de la app sin pantalla: lectura de textos, resultados, pregunta del día, racha y enlaces.
import { aTu } from './trato.js';

export const DIA = 864e5;
export const TESTS = 'tarde familia toxico amor vida espantos boda pisto buenagente dicen ex senora'.split(' ');
// Tests a fondo: presentación, señales sacadas de las respuestas y resultado largo. RES dice cuántos resultados tiene cada uno.
export const HONDOS = ['zombi', 'persona', 'casa', 'mesa', 'bosque', 'grupo', 'ligue', 'pleito'], TODOS = [...TESTS, ...HONDOS], RES = { zombi: 4, persona: 8, casa: 4, mesa: 4, bosque: 4, grupo: 4, ligue: 4, pleito: 4 };
export const LETRAS = 'abcdefgh';
export const TABLAS = ['chapin', 'telefono', 'mama', 'codo', 'chisme', 'pila'];
export const AZAR = ['duelo', 'cabeza', 'novela', 'excusa'];
// Orden en que se abren. El primer día hay ABRE.inicio y cada día de uso suma ABRE.pordia.
export const ORDEN = 'grupo ligue pleito persona tarde familia toxico duelo senora telefono boda dicen amor mesa zombi casa bosque mama pisto cabeza espantos chisme buenagente codo ex novela chapin vida excusa pila'.split(' ');
export const ABRE = { inicio: 16, pordia: 1 };
export const abiertos = usos => Math.min(ORDEN.length, ABRE.inicio + ABRE.pordia * Math.max(0, usos - 1));

const partes = s => s.split(' | ').map(x => x.trim());
export function leer(tests, mas, idioma, trato = 'vos') {
  const f = idioma === 'es' && trato === 'tu' ? aTu : x => x, T = {};
  const bloques = s => f(s).split(/^## /m).slice(1).map(b => b.split('\n').map(x => x.trim()).filter(Boolean));
  for (const [id, ...L] of bloques(tests)) {
    const t = T[id] = { id, tipo: 'test', q: [], r: [] };
    for (const l of L) { const k = l[0], v = l.slice(2);
      if (k === 'T') [t.t, t.sub] = partes(v); else if (k === 'Q') t.q.push({ q: v, o: [], v: [] });
      else if (k === '-') { t.q.at(-1).v.push(LETRAS.indexOf(v[0])); t.q.at(-1).o.push(v.slice(2)); }
      else { const [, n, dice, a, b, c, amor, amorx, caos, caosx] = partes(v), i = x => LETRAS.indexOf(x.at(-1)); t.r.push({ n, dice, h: [a, b, c], amor: i(amor), amorx, caos: i(caos), caosx }); } }
  }
  for (const [id, ...L] of bloques(mas.tablas)) { const t = T[id] = { id, tipo: 'tabla', c: [], n: [] };
    for (const l of L) { const k = l[0], v = l.slice(2); if (k === 'T') [t.t, t.sub] = partes(v); else if (k === '-') t.c.push(v); else { const [n, x] = partes(v); t.n.push({ n, x }); } } }
  for (const [id, ...L] of bloques(mas.azar)) { const t = T[id] = { id, tipo: 'azar', l: [] };
    for (const l of L) { const k = l[0], v = l.slice(2); if (k === 'T') [t.t, t.sub] = partes(v); else if (k === 'D') t.duo = true; else if (k === 'H') t.diario = true; else if (k === 'W') t.w = partes(v.replace(/^\| /, '')); else if (k === 'B') t.b = partes(v.replace(/^\| /, '')); else { const [n, ...o] = partes(v); t.l.push({ n, o }); } } }
  for (const [id, ...L] of bloques(mas.hondo || '')) {
    const t = T[id] = { id, tipo: 'test', hondo: true, q: [], r: [] }, i = x => LETRAS.indexOf(x);
    for (const l of L) { const k = l.split(' ')[0], v = l.slice(k.length + 1), p = partes(v), R = t.r.at(-1), Q = t.q.at(-1);
      if (k === 'T') [t.t, t.sub, t.mide] = p; else if (k === 'I') t.intro = v; else if (k === 'E') (t.ejes ||= []).push(p);
      else if (/^Q\d?$/.test(k)) t.q.push({ q: v, o: [], v: [], nota: [], ...(k[1] ? { eje: +k[1] } : {}) });
      else if (/^[+-]\d$/.test(k)) { Q.v.push(+k); Q.o.push(p[0]); Q.nota.push(p[1]); }
      else if (k === '-') { Q.v.push(i(v[0])); const [o, n] = partes(v.slice(2)); Q.o.push(o); Q.nota.push(n); }
      else if (k === 'R') t.r.push({ n: p[1], dice: p[2] }); else if (k === 'D') R.d = v; else if (k === 'M') R.manual = v;
      else if (k === 'F') [R.fuera, R.dentro] = p; else if (k === 'S') R.bien = p; else if (k === 'W') R.mal = p; else if (k === 'B') R.dato = p;
      else if (k === 'A') { R.amor = i(p[0]); R.amorx = p[1]; } else if (k === 'C') { R.caos = i(p[0]); R.caosx = p[1]; } }
    for (const R of t.r) R.h = [R.dentro, ...(R.mal || []), ...(R.bien || [])];
  }
  if (mas.presenta) for (const l of f(mas.presenta).trim().split('\n')) { const [id, mide, intro] = partes(l); if (T[id]) Object.assign(T[id], { mide, intro }); }
  const dias = f(mas.dias).trim().split('\n').map(l => { const [q, x, y, rx, ry] = partes(l); return { q, o: [x, y], r: [rx, ry] }; });
  const pref = f(mas.pref).trim().split('\n').map(l => { const [a, b, ra, rb] = partes(l); return { o: [a, b], r: [ra, rb] }; });
  return { T, dias, pref };
}

// ---- azar repetible
export function semilla(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
export function rng(s) { let a = semilla(s); return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function mezclar(a, r) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// Suma de cada eje. Si queda en cero, decide la última respuesta de ese eje.
export const ejes = (t, resp) => t.ejes.map((_, e) => { let s = 0, u = 0; resp.forEach((o, i) => { if (t.q[i].eje === e) s += u = t.q[i].v[o]; }); return s || Math.sign(u) * .5; });
// Las respuestas que más pesaron en el resultado, con lo que dicen de uno.
export function senales(t, resp, r, max = 3) {
  const e = t.ejes && ejes(t, resp), l = resp.map((o, i) => ({ i, o, nota: t.q[i].nota?.[o], peso: e ? t.q[i].v[o] * Math.sign(e[t.q[i].eje]) : +(t.q[i].v[o] === r) })).filter(x => x.nota && (!e || x.peso > 0));
  return l.sort((a, b) => b.peso - a.peso || a.i - b.i).slice(0, max).sort((a, b) => a.i - b.i);
}
// ---- resultado de un test: gana la letra con más respuestas. Si empatan, la que se escogió más tarde.
export function resultado(t, resp) {
  if (t.ejes) return ejes(t, resp).reduce((a, x) => a * 2 + (x < 0), 0);
  const n = Array(t.r.length).fill(0), ult = Array(t.r.length).fill(-1);
  resp.forEach((o, i) => { const k = t.q[i].v[o]; n[k]++; ult[k] = i; });
  return n.reduce((g, x, i) => x > n[g] || (x === n[g] && ult[i] > ult[g]) ? i : g, 0);
}
// Qué frase le toca a dos personas: 'amor', 'caos', 'igual' u 'otro'
export function pareja(t, a, b) {
  if (a === b) return { k: 'igual' };
  if (t.r[a].amor === b) return { k: 'amor', x: t.r[a].amorx }; if (t.r[b].amor === a) return { k: 'amor', x: t.r[b].amorx };
  if (t.r[a].caos === b) return { k: 'caos', x: t.r[a].caosx }; if (t.r[b].caos === a) return { k: 'caos', x: t.r[b].caosx };
  return { k: 'otro' };
}
export const nivel = n => n <= 3 ? 0 : n <= 6 ? 1 : n <= 9 ? 2 : 3;

export function sorteo(t, nombres, f = '') {
  const r = rng(t.id + '|' + (t.diario ? f + '|' : '') + nombres.map(n => n.trim().toLowerCase().normalize('NFC')).join('|'));
  if (t.b) { const cual = mezclar(t.b, r).slice(0, 4), w = [4 + r() * 3, 2 + r() * 2, 1 + r(), .5 + r() * .5], s = w.reduce((a, b) => a + b); const p = w.map(x => Math.round(100 * x / s)); p[0] += 100 - p.reduce((a, b) => a + b); return cual.map((x, i) => ({ x, p: p[i] })); }
  if (t.w) { const x = mezclar(t.w, r).slice(0, 4), q = mezclar([0, 0, 1, 1], r); if (r() < .4) q[0] ^= 1; return x.map((x, i) => ({ n: nombres[q[i]], x })); }
  return t.l.map(l => ({ n: l.n.replace('{a}', nombres[0]).replace('{b}', nombres[1] || ''), x: l.o[Math.floor(r() * l.o.length)] }));
}

// ---- días
export const fecha = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const num = f => { const [a, m, d] = f.split('-').map(Number); return Math.round(Date.UTC(a, m - 1, d) / DIA); };
export const defecha = n => new Date(n * DIA).toISOString().slice(0, 10);
// La misma pregunta para todo el mundo el mismo día, para poder comentarla en el grupo. Se repite a los DIAS días.
export const DIAS = 60;
const VUELTA = mezclar([...Array(DIAS).keys()], rng('vuelta-2'));
export const preguntaDe = f => VUELTA[((num(f) % DIAS) + DIAS) % DIAS];

export const nuevo = f => ({ v: 2, desde: f, dias: {}, tests: {}, usos: [], comodin: 1, tapados: {}, juego: {}, nombre: '' });
export function entrar(S, f) { if (!S.usos.includes(f)) S.usos.push(f); return S; }
export function racha(S, f) { let n = num(f), k = 0; if (!S.dias[f]) n--; while (S.dias[defecha(n)] || S.tapados[defecha(n)]) { if (S.dias[defecha(n)]) k++; n--; } return k; }
// Un comodín tapa un solo día perdido. Se gana uno cada 7 días de racha, y se guardan hasta 2.
export function cubrir(S, f) {
  const ayer = defecha(num(f) - 1), antier = defecha(num(f) - 2);
  if (S.dias[ayer] || S.tapados[ayer] || !(S.dias[antier] || S.tapados[antier]) || S.comodin < 1) return false;
  S.comodin--; S.tapados[ayer] = 1; return true;
}
export function contestar(S, f, r) {
  const i = preguntaDe(f), antes = Object.keys(S.dias).sort().reverse().find(d => S.dias[d].q === i && d !== f);
  S.dias[f] = { q: i, r }; const k = racha(S, f); let gano = false;
  if (k && k % 7 === 0 && S.comodin < 2) { S.comodin++; gano = true; }
  return { racha: k, gano, antes: antes ? S.dias[antes].r : null };
}

// ---- juego del día: ¿de quién hablan? Se lee una cachada y se escoge entre cuatro personajes del mismo test.
export const RONDAS = 5;
// 216 cachadas en un orden fijo. En un mismo día no se repite test.
const FRASES = (() => { const col = TESTS.map((id, i) => mezclar([...Array(18).keys()], rng('j' + i)).map(x => ({ id, r: Math.floor(x / 3), h: x % 3 }))), a = []; for (let k = 0; k < 18; k++) for (let t = 0; t < 12; t++) a.push(col[t][k]); return a; })();
const VUELTAS = Math.floor(FRASES.length / RONDAS);
// La ronda 0 es el reto del día, igual para todos. Las demás son para seguir jugando y salen de días lejanos.
export function juego(f, ronda = 0) { const n = (((num(f) + ronda * 19) % VUELTAS) + VUELTAS) % VUELTAS, r = rng('juego|' + f + ronda); return FRASES.slice(n * RONDAS, n * RONDAS + RONDAS).map(x => ({ ...x, orden: mezclar([x.r, ...mezclar([0, 1, 2, 3, 4, 5].filter(k => k !== x.r), r).slice(0, 3)], r) })); }

// ---- ¿Qué preferís?: tandas de seis, iguales para todos el mismo día. Las tandas siguientes traen otras hasta dar la vuelta a las 60.
export const PREF = 60, TANDA = 6;
const VPREF = mezclar([...Array(PREF).keys()], rng('pref-1'));
export const tanda = (f, n = 0) => { const i = ((((num(f) + n) * TANDA) % PREF) + PREF) % PREF; return VPREF.slice(i, i + TANDA); };

// ---- volver a preguntar: a los VUELVE días un test hecho regresa, y se compara con lo que salió antes
export const VUELVE = 21;
export function regresan(S, f, max = 1) { const hoy = Object.values(S.tests).filter(t => t.f === f && t.otra).length; return ORDEN.filter(id => S.tests[id] && TODOS.includes(id) && num(f) - num(S.tests[id].f) >= VUELVE).sort((a, b) => num(S.tests[a].f) - num(S.tests[b].f)).slice(0, Math.max(0, max - hoy)); }

// ---- enlaces: todo viaja dentro del enlace, sin servidor
const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const de64 = s => new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
export const limpio = n => String(n || '').replace(/[|<>\n\r]/g, '').trim().slice(0, 18);
export const codificar = a => b64(a.map(x => String(x).replace(/\|/g, '')).join('|'));
export function decodificar(s) {
  try {
    const a = de64(s).split('|'), ok = (x, m) => /^\d+$/.test(x) && +x < m;
    const cab = i => RES[TODOS[+i]] || 6;
    if (a[0] === 'c' && ok(a[1], TODOS.length) && ok(a[2], cab(a[1]))) return { k: 'c', id: TODOS[+a[1]], r: +a[2], n: limpio(a[3]) };
    if (a[0] === 'p' && ok(a[1], TODOS.length) && ok(a[2], cab(a[1])) && ok(a[4], cab(a[1]))) return { k: 'p', id: TODOS[+a[1]], r: +a[2], n: limpio(a[3]), r2: +a[4], n2: limpio(a[5]) };
    if (a[0] === 'q') { const L = (a[2] || '').split('.').map(x => x.split('-')); if (L.length === 5 && L.every(x => x.length === 2 && ok(x[0], DIAS) && ok(x[1], 2))) return { k: 'q', n: limpio(a[1]), l: L.map(x => x.map(Number)) }; }
    if (a[0] === 't') { const id = ORDEN[+a[1]]; if (id) return { k: 't', id }; }
  } catch { } return null;
}

// ---- pausas donde más adelante puede ir un anuncio. En la primera versión no se muestra ninguno.
export const PAUSAS = { activas: false, diasLimpios: 3, minutos: 4, porDia: 3 };
export function pausaVale(S, lugar, ahora, R = PAUSAS) {
  if (!R.activas || !['resultado', 'juego'].includes(lugar) || S.usos.length <= R.diasLimpios) return false;
  const hoy = (S.pausas || []).filter(t => fecha(new Date(t)) === fecha(new Date(ahora)));
  return hoy.length < R.porDia && ahora - (S.pausas?.at(-1) || 0) >= R.minutos * 6e4;
}
