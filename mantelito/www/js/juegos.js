// Reglas de los siete juegos, sin pantalla. Cada estado es JSON: se guarda tras cada toque y se retoma igual.
import { REFRANES } from './refranes.js';
import { PASOS } from './pasos.js';
import { MERCADO, CASA, SORPRESAS } from './objetos.js';

export const JUEGOS = ['refran', 'pasos', 'mandado', 'alacena', 'cambio', 'vuelto', 'cartas'];
export const NIVEL_MAX = 8;
export const MONEDAS = {
  GTQ: { nombre: 'Quetzales (Q)', pone: n => 'Q' + n, piezas: [1, 5, 10, 20, 50] },
  USD: { nombre: 'Dollars ($)', pone: n => '$' + n, piezas: [1, 5, 10, 20, 50] },
  MXN: { nombre: 'Pesos ($)', pone: n => '$' + n, piezas: [1, 5, 10, 20, 50] },
  KRW: { nombre: '원', pone: n => n.toLocaleString('en-US') + '원', piezas: [100, 500, 1000, 5000, 10000] },
};
export function azar(semilla) { let a = semilla >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const baraja = (l, r) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const RONDAS = { refran: 6, pasos: 3, mandado: 3, alacena: 3, cambio: 4, vuelto: 4, cartas: 3 };

// Parejas de cartas: se levantan dos cartas destapadas con el mismo número. Cada número está solo dos veces, así que ninguna jugada estropea la mesa.
const numero = c => c % 13;
export const sirven = q => { const libres = q.cols.map(c => c.length ? numero(c.at(-1)) : -1); return libres.map((x, i) => x >= 0 && libres.some((y, k) => k !== i && y === x) ? i : -1).filter(i => i >= 0); };
export const pareja = (q, i) => sirven(q).find(k => k !== i && numero(q.cols[k].at(-1)) === numero(q.cols[i].at(-1)));
function reparte(n, r) {
  const columnas = n < 6 ? 4 : 5, alto = n < 3 ? 3 : 4, pares = columnas * alto / 2; let q;
  for (; ;) { // se reparte otra vez hasta que la mesa se pueda limpiar
    const b = baraja(baraja([...Array(10).keys()], r).slice(0, pares).flatMap(x => baraja([0, 1, 2, 3], r).slice(0, 2).map(p => p * 13 + x)), r); q = { cols: Array.from({ length: columnas }, (_, i) => b.slice(i * alto, i * alto + alto)), toma: null, hecho: false };
    const m = { cols: q.cols.map(c => [...c]) }; for (let v; (v = sirven(m)).length;) { const k = pareja(m, v[0]); m.cols[v[0]].pop(); m.cols[k].pop(); } if (m.cols.every(c => !c.length)) return q;
  }
}

// «El que busca… alcanza» también se entiende: no se mezclan dichos que empiezan igual.
const parecido = (a, b) => a.split(' ').slice(0, 2).join(' ') === b.split(' ').slice(0, 2).join(' ');
// recientes: índices ya vistos, para no repetir dichos hasta que se acaben.
function ronda(j, nivel, r, idioma, moneda, recientes, primero) {
  const n = Math.min(NIVEL_MAX, Math.max(1, Math.floor(nivel)));
  const toma = largo => { let l = [...Array(largo).keys()].filter(i => !recientes.includes(i)); if (!l.length) { recientes.length = 0; l = [...Array(largo).keys()]; } const i = primero ?? l[Math.floor(r() * l.length)]; recientes.push(i); return i; };
  if (j === 'refran') {
    const L = REFRANES[idioma], i = toma(L.length), bien = L[i][1], pal = t => t.split(' ').length;
    const otros = baraja(L.map((_, k) => k).filter(k => L[k][1] !== bien && !parecido(L[k][0], L[i][0])), r).sort((a, b) => Math.abs(pal(L[a][1]) - pal(bien)) - Math.abs(pal(L[b][1]) - pal(bien)));
    return { i, op: baraja([i, ...otros.slice(0, n < 4 ? 2 : 3)], r), mal: [], hecho: false };
  }
  if (j === 'pasos') {
    const L = PASOS[idioma], i = toma(L.length), todos = L[i].pasos.map((_, k) => k), cuantos = Math.min(todos.length, n < 3 ? 3 : n < 5 ? 4 : 5);
    const orden = baraja(todos, r).slice(0, cuantos).sort((a, b) => a - b); let op = baraja(orden, r); if (op.every((x, k) => x === orden[k])) op = op.reverse();
    return { i, orden, op, van: 0, mal: null, hecho: false };
  }
  if (j === 'mandado') {
    const cuantos = Math.min(8, 2 + n), puesto = cuantos <= 3 ? 6 : cuantos <= 5 ? 9 : 12, b = baraja(MERCADO, r);
    return { fase: 'mira', lista: b.slice(0, cuantos), puesto: baraja(b.slice(0, puesto), r), tiene: [], mal: [], miradas: 0, hecho: false };
  }
  if (j === 'alacena') {
    const cuantos = Math.min(8, 2 + n), puertas = cuantos <= 4 ? 4 : cuantos <= 6 ? 6 : 9, b = baraja(CASA, r).slice(0, cuantos);
    return { fase: 'mira', puertas: baraja([...b, ...Array(puertas - cuantos).fill(null)], r), pide: baraja(b, r).slice(0, Math.min(cuantos, 4)), van: 0, vistas: [], mal: null, hecho: false };
  }
  if (j === 'cambio') {
    const nuevo = r() < .34 ? SORPRESAS[Math.floor(r() * 3)] : null, cuantos = Math.min(9, 3 + n), b = baraja(CASA, r), antes = b.slice(0, cuantos), k = Math.floor(r() * cuantos), despues = [...antes]; despues[k] = nuevo || b[cuantos];
    return { fase: 'mira', antes, despues: n >= 5 ? baraja(despues, r) : despues, nuevo: despues[k], mal: [], hecho: false };
  }
  if (j === 'cartas') return reparte(n, r);
  const P = MONEDAS[moneda].piezas, u = moneda === 'KRW' ? 100 : 1, tope = moneda === 'KRW' ? [2000, 5000, 9000, 15000, 25000, 40000, 60000, 80000] : [9, 15, 25, 40, 60, 90, 120, 170];
  let total = Math.round((tope[n - 1] * (.45 + r() * .55)) / u) * u; total = Math.max(total, moneda === 'KRW' ? 600 : 6);
  return { total, puso: [], paso: 0, hecho: false };
}
export function nuevoJuego(j, nivel, semilla, idioma, moneda, recientes = [], primero, corta = false) { // el primer día es más corto, para llegar pronto al primer bordado
  const r = azar(semilla);
  return { j, idioma, moneda, i: 0, fallos: 0, rondas: Array.from({ length: corta ? Math.ceil(RONDAS[j] / 2) : RONDAS[j] }, (_, k) => ronda(j, nivel, r, idioma, moneda, recientes, k ? undefined : primero)) };
}
// El dicho a medias de la primera pantalla es también la primera pregunta.
const GANCHO = { es: 'Camarón que se duerme', en: 'A stitch in time', ko: '가는 말이 고와야' };
export const gancho = i => REFRANES[i].findIndex(x => x[0] === GANCHO[i]);
export const actual = e => e.rondas[e.i];
export const suma = q => q.puso.reduce((a, b) => a + b, 0);

// Devuelve 'bien', 'mal', 'nada' o 'fase'. Cambia el estado.
export function toca(e, que) {
  const q = actual(e); if (q.hecho) return 'nada';
  const mal = () => { e.fallos++; return 'mal'; };
  if (e.j === 'refran') { if (que === q.i) { q.hecho = true; return 'bien'; } if (!q.op.includes(que) || q.mal.includes(que)) return 'nada'; q.mal.push(que); return mal(); }
  if (e.j === 'pasos') {
    if (!q.orden.includes(que) || q.orden.indexOf(que) < q.van) return 'nada';
    if (que === q.orden[q.van]) { q.van++; q.mal = null; if (q.van === q.orden.length) q.hecho = true; return 'bien'; } q.mal = que; return mal();
  }
  if (e.j === 'mandado') {
    if (que === 'fase') { if (q.fase === 'mira') q.fase = 'busca'; else { q.fase = 'mira'; q.miradas++; } return 'fase'; }
    if (q.tiene.includes(que) || q.mal.includes(que)) return 'nada';
    if (q.lista.includes(que)) { q.tiene.push(que); if (q.tiene.length === q.lista.length) q.hecho = true; return 'bien'; } q.mal.push(que); return mal();
  }
  if (e.j === 'alacena') {
    if (que === 'fase') { q.fase = 'busca'; return 'fase'; }
    if (q.vistas.includes(que)) return 'nada';
    if (q.puertas[que] === q.pide[q.van]) { q.vistas.push(que); q.mal = null; q.van++; if (q.van === q.pide.length) q.hecho = true; return 'bien'; } q.mal = que; return mal();
  }
  if (e.j === 'cambio') {
    if (que === 'fase') { q.fase = q.fase === 'mira' ? 'busca' : 'mira'; return 'fase'; }
    if (q.mal.includes(que)) return 'nada'; if (que === q.nuevo) { q.hecho = true; return 'bien'; } q.mal.push(que); return mal();
  }
  if (e.j === 'cartas') {
    if (!q.cols[que]?.length) return 'nada'; if (q.toma === que) { q.toma = null; return 'fase'; }
    if (q.toma == null) { if (!sirven(q).includes(que)) return 'mal'; q.toma = que; return 'fase'; } // la pareja está tapada: probar no cuesta nada
    if (pareja(q, q.toma) !== que) return mal(); q.cols[que].pop(); q.cols[q.toma].pop(); q.toma = null; if (q.cols.every(c => !c.length)) q.hecho = true; return 'bien';
  }
  if (que === 'quitar') { if (!q.puso.length) return 'nada'; q.puso.pop(); return 'fase'; }
  if (suma(q) > q.total) return 'nada';
  q.puso.push(que); const s = suma(q); if (s === q.total) { q.hecho = true; return 'bien'; } if (s > q.total) return mal(); return 'fase';
}
export const avanza = e => ++e.i >= e.rondas.length; // true si terminó
// La dificultad se acomoda sola: sube poco a poco y baja en cuanto algo cuesta.
export function ajusta(nivel, e) { const f = e.fallos / e.rondas.length, miradas = e.rondas.reduce((a, q) => a + (q.miradas || 0), 0); return Math.min(NIVEL_MAX, Math.max(1, nivel + (f === 0 && !miradas ? (nivel < 4 ? 1 : .5) : f <= 1 ? .1 : f <= 2 ? -.5 : -1))); }

const MEMORIA = ['mandado', 'alacena', 'cambio'];
// Siempre empieza con algo que se sabe de toda la vida; luego memoria; al final, cartas o cuentas.
export function tresDeHoy(dia) { return [dia % 3 === 2 ? 'pasos' : 'refran', MEMORIA[dia % 3], dia % 2 ? 'vuelto' : 'cartas']; }
