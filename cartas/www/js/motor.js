// Reglas de la app sin pantalla: lectura de textos, puntajes, carta del día, racha, retrato y enlaces.
import { aTu } from './trato.js';

export const DIA = 864e5;
export const EJES = 'ABCD';
// Test -> sus cuatro cartas, en el orden ++ +- -+ --
export const DE = Object.fromEntries('grupo enojo amor quincena viaje equipo amistad decidir fiesta secreto familia domingo'.split(' ').map((t, i) => [t, [
  ['bocina', 'pinata', 'machete', 'fantasma'], ['volcan', 'olla', 'tijera', 'hielo'], ['anillo', 'cohete', 'lupa', 'luciernaga'], ['pastel', 'alcancia', 'globo', 'caja'],
  ['mapa', 'mochila', 'camioneta', 'hamaca'], ['silbato', 'aguja', 'rayo', 'cafe'], ['fogata', 'cobija', 'dado', 'buho'], ['vela', 'mariposa', 'balanza', 'moneda'],
  ['marimba', 'trompo', 'reloj', 'tamal'], ['loro', 'espejo', 'almohada', 'cofre'], ['gallina', 'puente', 'semaforo', 'llave'], ['pelota', 'barrilete', 'escoba', 'gato']][i]]));
export const TESTS = Object.keys(DE);
export const TABLAS = ['chapin', 'tia', 'telefono', 'sueno', 'despiste', 'codo', 'mama', 'intenso', 'adulto', 'chisme', 'lagrima', 'comida', 'oficina', 'mayor', 'trafico', 'pila'];
export const AZAR = ['vida', 'cabeza', 'poder', 'manual', 'novela', 'isla', 'duelo', 'apodo', 'excusa', 'negocio', 'villano', 'banda'];
// Orden en que se abren: se alternan los tres formatos. El primer día hay ABRE.inicio y cada día de uso suma ABRE.pordia.
export const ORDEN = 'telefono amistad duelo enojo chapin cabeza mama amor pila excusa quincena vida tia chisme isla grupo intenso manual fiesta codo apodo secreto adulto novela familia sueno poder trafico lagrima banda domingo despiste negocio comida viaje oficina decidir villano equipo mayor'.split(' ');
export const ABRE = { inicio: 8, pordia: 2 };
export const abiertos = usos => Math.min(ORDEN.length, ABRE.inicio + ABRE.pordia * Math.max(0, usos - 1));

const partes = s => s.split(' | ').map(x => x.trim());
export function leer(tests, mas, idioma, trato = 'vos') {
  const f = idioma === 'es' && trato === 'tu' ? aTu : x => x, T = {};
  const bloques = s => f(s).split(/^## /m).slice(1).map(b => b.split('\n').map(x => x.trim()).filter(Boolean));
  for (const [cab, ...L] of bloques(tests)) {
    const [id, x, y] = cab.split(' '), t = T[id] = { id, tipo: 'test', ejes: [x, y], q: [], r: [], p: [] };
    for (const l of L) { const k = l[0], v = l.slice(2);
      if (k === 'T') [t.t, t.sub] = partes(v); else if (k === 'Q') t.q.push({ q: v, o: [] }); else if (k === '-') t.q.at(-1).o.push(v);
      else if (k === 'R') { const [frase, texto, bien, ojo] = partes(v); t.r.push({ frase, texto, bien, ojo }); } else if (k === 'P') t.p.push(v); }
  }
  for (const [id, ...L] of bloques(mas.tablas)) { const t = T[id] = { id, tipo: 'tabla', c: [], n: [] };
    for (const l of L) { const k = l[0], v = l.slice(2); if (k === 'T') [t.t, t.sub] = partes(v); else if (k === '-') t.c.push(v); else { const [n, x] = partes(v); t.n.push({ n, x }); } } }
  for (const [id, ...L] of bloques(mas.azar)) { const t = T[id] = { id, tipo: 'azar', l: [] };
    for (const l of L) { const k = l[0], v = l.slice(2); if (k === 'T') [t.t, t.sub] = partes(v); else if (k === 'D') t.duo = true; else if (k === 'H') t.diario = true; else if (k === 'W') t.w = partes(v.replace(/^\| /, '')); else if (k === 'B') t.b = partes(v.replace(/^\| /, '')); else { const [n, ...o] = partes(v); t.l.push({ n, o }); } } }
  const dias = f(mas.dias).trim().split('\n').map(l => { const [a, q, x, y, rx, ry] = partes(l), [carta, eje] = a.split(' '); return { carta, eje, q, o: [x, y], r: [rx, ry] }; });
  return { T, dias };
}

// ---- azar repetible
export function semilla(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
export function rng(s) { let a = semilla(s); return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function mezclar(a, r) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ---- tests de cuatro cartas
const SX = [1, 1, -1, -1], SY = [1, -1, 1, -1];
export function puntos(resp) { let x = 0, y = 0; for (const o of resp) { x += SX[o]; y += SY[o]; } return [x, y]; }
export const tipo = ([x, y]) => (x > 0 ? 0 : 2) + (y > 0 ? 0 : 1); // con 7 preguntas nunca hay empate
// Si las preguntas que faltan ya no pueden cambiar la carta, el test termina antes. El resultado es el mismo.
export function seguro(resp) { const [x, y] = puntos(resp), faltan = 7 - resp.length; return Math.min(Math.abs(x), Math.abs(y)) > faltan; }
export function vecina([x, y]) { const t = tipo([x, y]); if (Math.min(Math.abs(x), Math.abs(y)) > 1) return null; return Math.abs(x) <= Math.abs(y) ? (t + 2) % 4 : t ^ 1; }
export function pruebas(resp) { const t = tipo(puntos(resp)); return resp.map((o, i) => [o === t ? 0 : 1, i]).filter(x => !x[0]).map(x => x[1]).slice(0, 2); }
export const pareja = (a, b) => (a >> 1 === b >> 1 ? 0 : 2) + ((a & 1) === (b & 1) ? 0 : 1);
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
// La misma carta para todo el mundo el mismo día, para poder comentarla en el grupo.
const VUELTA = mezclar([...Array(48).keys()], rng('vuelta-1'));
// Hay dos preguntas por carta: la segunda vuelta trae la otra. Cada 96 días se repite y se compara con lo que se contestó antes.
export const cartaDe = f => { const n = ((num(f) % 96) + 96) % 96; return VUELTA[n % 48] + (n < 48 ? 0 : 48); };

export const nuevo = f => ({ v: 1, desde: f, dias: {}, tests: {}, mazo: {}, usos: [], comodin: 1, tapados: {}, juego: {}, amigos: [], nombre: '' });
export function entrar(S, f) { if (!S.usos.includes(f)) S.usos.push(f); return S; }
export function racha(S, f) { let n = num(f), k = 0; if (!S.dias[f]) n--; while (S.dias[defecha(n)] || S.tapados[defecha(n)]) { if (S.dias[defecha(n)]) k++; n--; } return k; }
// Un comodín tapa un solo día perdido. Se gana uno cada 7 días de racha, y se guardan hasta 2.
export function cubrir(S, f) {
  const ayer = defecha(num(f) - 1), antier = defecha(num(f) - 2);
  if (S.dias[ayer] || S.tapados[ayer] || !(S.dias[antier] || S.tapados[antier]) || S.comodin < 1) return false;
  S.comodin--; S.tapados[ayer] = 1; return true;
}
export function contestar(S, f, r) {
  const i = cartaDe(f), antes = Object.keys(S.dias).sort().reverse().find(d => S.dias[d].q === i && d !== f);
  S.dias[f] = { q: i, r }; const k = racha(S, f); let gano = false;
  if (k && k % 7 === 0 && S.comodin < 2) { S.comodin++; gano = true; }
  return { racha: k, gano, antes: antes ? S.dias[antes].r : null };
}
export function darCarta(S, c, f) { const n = !S.mazo[c]; if (n) S.mazo[c] = f; return n; }

// ---- juego del día: ¿qué carta dijo esto?
export const RONDAS = 5;
// 336 frases en un orden fijo: pasan 67 días antes de que una se repita. En un mismo día no se repite test.
const FRASES = (() => { const col = TESTS.map((id, i) => mezclar([...Array(28).keys()], rng('j' + i)).map(x => ({ id, q: x >> 2, o: x % 4 }))); const a = []; for (let k = 0; k < 28; k++) for (let t = 0; t < 12; t++) a.push(col[t][k]); return a; })();
// La ronda 0 es el reto del día, igual para todos. Las demás son para seguir jugando y salen de días lejanos.
export function juego(f, ronda = 0) { const n = (((num(f) + ronda * 29) % 67) + 67) % 67, r = rng('juego|' + f + ronda); return FRASES.slice(n * RONDAS, n * RONDAS + RONDAS).map(x => ({ ...x, orden: mezclar([0, 1, 2, 3], r) })); }

// ---- volver a preguntar: a los VUELVE días un test hecho regresa, y se compara con lo que salió antes
export const VUELVE = 21;
export function regresan(S, f, max = 2) { const hoy = Object.values(S.tests).filter(t => t.f === f && t.otra).length; return ORDEN.filter(id => S.tests[id] && DE[id] && num(f) - num(S.tests[id].f) >= VUELVE).sort((a, b) => num(S.tests[a].f) - num(S.tests[b].f)).slice(0, Math.max(0, max - hoy)); }

// ---- retrato: suma de las respuestas diarias y de los tests
export function ejes(S, dias, desde = 0, hasta = 1e9) {
  const s = {}, n = {}; for (const e of EJES) s[e] = n[e] = 0;
  for (const f in S.dias) { const k = num(f); if (k < desde || k > hasta) continue; const d = S.dias[f], e = dias[d.q].eje; s[e] += d.r ? -1 : 1; n[e]++; }
  for (const id in S.tests) { const t = S.tests[id]; if (!t.p || num(t.f) < desde || num(t.f) > hasta) continue; const E = EJESDE[id]; s[E[0]] += t.p[0] / 7 * 2; n[E[0]] += 2; s[E[1]] += t.p[1] / 7 * 2; n[E[1]] += 2; }
  return Object.fromEntries([...EJES].map(e => [e, n[e] ? s[e] / n[e] : null]));
}
export const EJESDE = { grupo: 'BD', enojo: 'AD', amor: 'AC', quincena: 'CB', viaje: 'CB', equipo: 'CD', amistad: 'AB', decidir: 'AC', fiesta: 'BC', secreto: 'DA', familia: 'AD', domingo: 'BC' };
export const lado = v => v == null ? null : v > .2 ? 0 : v < -.2 ? 2 : 1;

// ---- enlaces: todo viaja dentro del enlace, sin servidor
const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const de64 = s => new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
export const limpio = n => String(n || '').replace(/[|<>\n\r]/g, '').trim().slice(0, 18);
export const codificar = a => b64(a.map(x => String(x).replace(/\|/g, '')).join('|'));
export function decodificar(s) {
  try {
    const a = de64(s).split('|'), ok = (x, m) => /^\d+$/.test(x) && +x < m;
    if (a[0] === 'c' && ok(a[1], 12) && ok(a[2], 4)) return { k: 'c', id: TESTS[+a[1]], r: +a[2], n: limpio(a[3]) };
    if (a[0] === 'p' && ok(a[1], 12) && ok(a[2], 4) && ok(a[4], 4)) return { k: 'p', id: TESTS[+a[1]], r: +a[2], n: limpio(a[3]), r2: +a[4], n2: limpio(a[5]) };
    if (a[0] === 'q') { const L = (a[2] || '').split('.').map(x => x.split('-')); if (L.length === 5 && L.every(x => x.length === 2 && ok(x[0], 96) && ok(x[1], 2))) return { k: 'q', n: limpio(a[1]), l: L.map(x => x.map(Number)) }; }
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
