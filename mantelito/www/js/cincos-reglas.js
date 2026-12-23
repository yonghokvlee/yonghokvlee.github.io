// Cincos (canicas): reglas sin pantalla. La unidad es el diámetro de una canica; filas en panal de 7 columnas, 7.5 de ancho.
export const COL = 7, ANCHO = 7.5, FILA = Math.sqrt(3) / 2, RJ = 1.46, ACERO = 6, FUEGO = 7;
export const azar = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const cx = (f, c) => .5 + c + (f & 1) * .5, cy = f => .5 + f * FILA, id = (f, c) => f * 10 + c;
export const vecinas = n => { const f = n / 10 | 0, c = n % 10, o = f & 1; return [[f, c - 1], [f, c + 1], [f - 1, c - 1 + o], [f - 1, c + o], [f + 1, c - 1 + o], [f + 1, c + o]].filter(([a, b]) => a >= 0 && b >= 0 && b < COL).map(([a, b]) => id(a, b)); };
// El primer nivel está dibujado a mano: una hebra roja sostiene todo.
export function nivel(n, semilla, tiros) {
  const q = { n, M: new Map(), jug: null, ocupa: new Set(), r: azar(semilla ?? n * 7919 + 11), usado: 0, ncol: n < 1 ? 3 : n < 4 ? 3 : n < 12 ? 4 : n < 30 ? 5 : 6 }, r = q.r;
  const pon = (f, c) => { q.jug = { f, c, x: cx(f, c), y: cy(f) }; q.ocupa = new Set([id(f, c), ...vecinas(id(f, c))]); };
  if (!n) { pon(4, 4); for (const [f, c] of [[0, 1], [0, 2], [1, 2], [2, 3]]) q.M.set(id(f, c), 0); for (const [f, c, k] of [[2, 5, 1], [3, 5, 1], [4, 6, 2], [5, 5, 2], [6, 3, 2], [6, 4, 1], [6, 5, 1]]) q.M.set(id(f, c), k); }
  else {
    const filas = Math.min(9, 6 + (n > 3) + (n > 9) + (n > 18)), jf = 3 + Math.floor(r() * (filas - 4 + .3)), jc = 2 + Math.floor(r() * 3), forma = n % 6; pon(Math.min(jf, filas - 2), jc);
    for (let f = 0; f < filas; f++) for (let c = 0; c < COL; c++) {
      const k = id(f, c); if (q.ocupa.has(k)) continue; const x = cx(f, c) - ANCHO / 2, dj = Math.hypot(cx(f, c) - q.jug.x, cy(f) - q.jug.y);
      const va = dj < 2.15 || [Math.abs(x) < 2.1, f < 2 || Math.abs(x) > 1.6, (f + c) % 5 !== 0 || f === 0, Math.abs(x) < 1.2 + f * .5, f < 3 || Math.abs(x) < 2.3, Math.abs(x + (f - 3) * .55) < 2.3][forma]; if (!va) continue;
      const v = vecinas(k).filter(z => q.M.has(z)); q.M.set(k, v.length && r() < .62 ? q.M.get(v[Math.floor(r() * v.length)]) : Math.floor(r() * q.ncol));
    }
    if (n > 2) { const v = [...q.M.keys()].filter(k => k > 9), m = n % 3 ? 1 : 2; for (let i = 0; i < m && v.length; i++) q.M.set(v.splice(Math.floor(r() * v.length), 1)[0], FUEGO); if (n > 6 && n % 4 < 3) for (let i = 0; i < 2 + n / 9 && v.length; i++) q.M.set(v.splice(Math.floor(r() * v.length), 1)[0], ACERO); } // desde el 4, bolas de fuego; desde el 8, de acero
    for (const k of sueltas(q).bolas) q.M.delete(k); if (sueltas(q).jug) for (let f = 0, c = jc; f < q.jug.f; f++) if (!q.ocupa.has(id(f, c))) q.M.set(id(f, c), Math.floor(r() * q.ncol));
  }
  q.tiros = tiros ?? 22; q.racha = 0; q.sig = n ? color(q) : 0; q.prox = n ? color(q) : 1; return q;
}
export function expuestas(q) { const s = new Map(); for (let i = 1; i < 36; i++) { const g = traza(q, -Math.PI * i / 36, 11); if (g.toca != null && q.M.get(g.toca) < ACERO) s.set(q.M.get(g.toca), (s.get(q.M.get(g.toca)) || 0) + 1); } return s; }
export function color(q) { // siempre un color que esté a la vista; nunca más de dos seguidas sin una que sirva, ni tres iguales
  const hay = expuestas(q), sirve = new Set(); for (let i = 1; i < 36; i++) { const z = traza(q, -Math.PI * i / 36, 11).toca, k = q.M.get(z); if (k < ACERO && grupo(q, z, k).length > 1) sirve.add(k); }
  let v = [...hay.keys()]; if (!v.length) v = [...q.M.values()].filter(k => k < ACERO); if (!v.length) return 0; if (sirve.size && (q.racha > 0 || q.r() < .62)) v = v.filter(k => sirve.has(k)); if (v.length > 1 && q.prox === q.sig) v = v.filter(k => k !== q.prox);
  const k = v[Math.floor(q.r() * v.length)]; q.racha = sirve.has(k) ? 0 : (q.racha || 0) + 1; return k;
}
export function sueltas(q) { // lo que ya no cuelga de arriba
  const v = new Set(), p = [...q.M.keys()].filter(k => k < 10); p.forEach(k => v.add(k)); let jug = false;
  while (p.length) { const k = p.pop(); for (const z of vecinas(k)) { if (q.jug && q.ocupa.has(z)) { if (!jug) { jug = true; for (const o of q.ocupa) for (const w of vecinas(o)) if (q.M.has(w) && !v.has(w)) { v.add(w); p.push(w); } } } else if (q.M.has(z) && !v.has(z)) { v.add(z); p.push(z); } } }
  return { bolas: [...q.M.keys()].filter(k => !v.has(k)), jug: !!q.jug && !jug };
}
export function traza(q, ang, y0) { // camino desde abajo: rebota en los lados y se detiene al tocar
  let x = ANCHO / 2, y = y0, dx = Math.cos(ang), dy = Math.sin(ang); const pts = [[x, y]], P = [...q.M.keys()].map(k => [cx(k / 10 | 0, k % 10), cy(k / 10 | 0), k]);
  for (let i = 0; i < 900; i++) {
    x += dx * .05; y += dy * .05; if (x < .5) { x = 1 - x; dx = -dx; pts.push([x, y]); } if (x > ANCHO - .5) { x = 2 * ANCHO - 1 - x; dx = -dx; pts.push([x, y]); }
    let toca = null, dm = .88 * .88; for (const [a, b, k] of P) { const e = (a - x) ** 2 + (b - y) ** 2; if (e < dm) { dm = e; toca = k; } }
    const j = q.jug && Math.hypot(q.jug.x - x, q.jug.y - y) < RJ + .4; if (toca == null && !j && y > .5) continue;
    let mejor = null, d = 9; const f0 = Math.max(0, Math.round((y - .5) / FILA)); for (let f = Math.max(0, f0 - 1); f <= f0 + 2; f++) for (let c = 0; c < COL; c++) { const k = id(f, c); if (q.M.has(k) || q.ocupa.has(k) && q.jug) continue; if (f && !vecinas(k).some(z => q.M.has(z) || q.jug && q.ocupa.has(z))) continue; const e = Math.hypot(cx(f, c) - x, cy(f) - y); if (e < d) { d = e; mejor = k; } }
    pts.push([x, y]); return { pts, celda: mejor, toca };
  }
  return { pts, celda: null, toca: null };
}
export function mejorTiro(q, y0) { let a = -Math.PI / 2, m = 0; for (let i = 6; i < 175; i++) { const x = -Math.PI * i / 180, z = traza(q, x, y0); if (z.celda == null || z.pts.length > 2) continue; const n = grupo(q, z.celda, q.sig).length + (z.toca != null && q.M.get(z.toca) === q.sig ? .5 : 0); if (n > m) { m = n; a = x; } } return a; }
export function grupo(q, k, c) { const v = [k], s = new Set(v); for (let i = 0; i < v.length; i++) for (const z of vecinas(v[i])) if (!s.has(z) && q.M.get(z) === c) { s.add(z); v.push(z); } return v; }
export function rompe(q, celda, c) { // qué revienta si esa canica llega ahí: tres iguales, y el fuego se lleva todo lo que toca
  const g = grupo(q, celda, c), v = g.length > 2 ? g : [], s = new Set(v), cola = []; const prende = k => { if (q.M.get(k) === FUEGO && !s.has(k)) { s.add(k); v.push(k); cola.push(k); } };
  for (const z of v.length ? [...v] : [celda]) vecinas(z).forEach(prende);
  while (cola.length) { const f = cola.shift(), x = cx(f / 10 | 0, f % 10), y = cy(f / 10 | 0); for (const k of [celda, ...q.M.keys()]) if (!s.has(k) && Math.hypot(cx(k / 10 | 0, k % 10) - x, cy(k / 10 | 0) - y) < 1.85) { if (q.M.get(k) === FUEGO) prende(k); else { s.add(k); v.push(k); } } }
  return v;
}
export function tira(q, celda) { // pone la canica; devuelve lo que revienta y lo que cae
  const c = q.sig, r = { c, celda, revienta: rompe(q, celda, c), caen: [], jug: null }; q.M.set(celda, c); q.tiros--; q.usado++;
  if (r.revienta.length) { r.revienta = r.revienta.map(k => [k, q.M.get(k)]); r.revienta.forEach(([k]) => q.M.delete(k)); const s = sueltas(q); r.caen = s.bolas.map(k => [k, q.M.get(k)]); s.bolas.forEach(k => q.M.delete(k)); if (s.jug) { r.jug = q.jug; q.jug = null; } }
  q.sig = q.prox; const hay = new Set(q.M.values()); if (!hay.has(q.sig)) q.sig = color(q); q.prox = color(q); return r;
}
export function cambia(q) { [q.sig, q.prox] = [q.prox, q.sig]; }
