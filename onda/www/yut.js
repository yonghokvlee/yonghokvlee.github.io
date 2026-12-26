// Yut nori, el juego de tablero coreano del Año Nuevo. Reglas puras, sin pantalla.
// Tablero: orilla 1-19 y la salida 0; esquinas 5, 10 y 15; atajos a, b, C (centro), c, d desde la 5 y e, f, C, g, h desde la 10.
const F = "FUERA", O = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 0, F];
export const RUTAS = [O, [5, "a", "b", "C", "c", "d", 15, 16, 17, 18, 19, 0, F], [10, "e", "f", "C", "g", "h", 0, F], ["C", "g", "h", 0, F]];
export const POS = (() => { const m = { 0: [92, 92], 5: [92, 8], 10: [8, 8], 15: [8, 92], C: [50, 50] }, u = 16.8; for (let i = 1; i < 5; i++) { m[i] = [92, 92 - u * i]; m[5 + i] = [92 - u * i, 8]; m[10 + i] = [8, 8 + u * i]; m[15 + i] = [8 + u * i, 92]; } return Object.assign(m, { a: [78, 22], b: [64, 36], c: [36, 64], d: [22, 78], e: [22, 22], f: [36, 36], g: [64, 64], h: [78, 78] }); })();
export const FICHAS = 3;
// Una ficha es [ruta, paso]; [0, 0] está en la mano y paso final es que ya llegó.
export const nueva = () => ({ f: [0, 1].map(() => Array.from({ length: FICHAS }, () => [0, 0])), t: 0, gana: null, tiros: 0 });
export const lugar = ([r, i]) => r === 0 && i === 0 ? null : RUTAS[r][i];
const llego = p => lugar(p) === F;
// Cuatro palitos: cuántos caen boca arriba. 1 do, 2 gae, 3 geol, 4 yut (otra vez), 0 mo (vale 5 y otra vez).
export const tirar = (azar = Math.random) => { const p = [0, 1, 2, 3].map(() => azar() < .5 ? 1 : 0), n = p.reduce((a, b) => a + b, 0); return { p, n: n || 5, otra: n === 4 || n === 0 }; };
export function avanza([r, i], n) {
  let j = Math.min(i + n, RUTAS[r].length - 1); const l = RUTAS[r][j];
  if (r === 0 && l === 5) return [1, 0]; if (r === 0 && l === 10) return [2, 0]; if (r === 1 && l === "C") return [3, 0];
  return [r, j];
}
const igual = (a, b) => lugar(a) !== null && lugar(a) === lugar(b);
// Jugadas distintas: las fichas juntas se mueven juntas y todas las de la mano valen lo mismo.
export function jugadas(g, n) {
  const mias = g.f[g.t], vistas = [];
  mias.forEach((p, k) => { if (llego(p) || vistas.some(q => igual(mias[q.k], p) || (!lugar(mias[q.k]) && lugar(mias[q.k]) === null && lugar(p) === null))) return; vistas.push({ k, a: avanza(p, n) }); });
  return vistas;
}
// Mueve y dice qué pasó: come (cuántas del otro regresan), junta, llega.
export function mover(g, k, n) {
  const t = g.t, de = g.f[t][k], en = lugar(de), a = avanza(de, n), van = en === null ? [k] : g.f[t].map((p, i) => igual(p, de) ? i : -1).filter(i => i >= 0);
  const x = { ...g, f: g.f.map(l => l.map(p => [...p])) }; van.forEach(i => x.f[t][i] = [...a]);
  const fin = llego(a), come = fin ? [] : x.f[1 - t].map((p, i) => igual(p, a) ? i : -1).filter(i => i >= 0); come.forEach(i => x.f[1 - t][i] = [0, 0]);
  const junta = !fin && x.f[t].some((p, i) => !van.includes(i) && igual(p, a)); if (x.f[t].every(llego)) x.gana = t;
  return { g: x, come: come.length, junta, llega: fin ? van.length : 0 };
}
// Pasos que faltan para salir: sirve para valorar.
const faltan = p => { const l = lugar(p); if (l === F) return 0; const [r, i] = p; return RUTAS[r].length - 1 - i + (r === 0 && i < 5 ? -4 : 0); };
function valor(g, t) {
  let v = 0; g.f[t].forEach(p => v -= faltan(p)); g.f[1 - t].forEach(p => v += faltan(p));
  // Peligro: rivales de 1 a 3 pasos atrás.
  for (const [q, s] of [[t, -1], [1 - t, 1]]) g.f[q].forEach(p => { if (lugar(p) === null || llego(p)) return; for (const r of g.f[1 - q]) for (const n of [1, 2, 3]) if (!llego(r) && igual(avanza(r, n), p)) v += s * [0, 3, 4.5, 3][n] * (16 - faltan(p)) / 12; });
  return v;
}
// El rival: tino de 0 (al azar) a 1 (siempre lo mejor que ve).
export function piensa(g, n, tino, azar = Math.random) {
  const l = jugadas(g, n); if (azar() > tino) return l[Math.floor(azar() * l.length)].k;
  return l.map(({ k }) => { const m = mover(g, k, n); return { k, v: valor(m.g, g.t) + m.come * 6 }; }).sort((a, b) => b.v - a.v)[0].k;
}
