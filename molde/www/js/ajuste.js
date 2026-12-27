// Cambios a mano sobre las líneas de coser. Se guardan como desplazamientos en mm, así sobreviven a un cambio de talla.
// Asas: 'eN' es la esquina donde empieza el lado N; 'cN', el centro del lado N (para curvarlo);
// 'pN@u', un punto que la persona agregó en el lado N, a la fracción `u` de su largo.
import { area, largo, enLargo, dist, contorno, lineaDeCorte, caja, seCruza, resolver } from './geom.js';
export const TOPE = 150;
const esDoblez = l => l.n === 'doblez';
const mitad = p => { const L = largo(p); let s = 0; for (let i = 1; i < p.length; i++) { const d = dist(p[i - 1], p[i]); if (s + d >= L / 2) { const k = (L / 2 - s) / (d || 1); return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k]; } s += d; } return p[p.length - 1]; };
const deP = k => { const [i, u] = k.slice(1).split('@').map(Number); return { i, u }; };
const fracciones = l => { if (l.u) return l.u; const L = largo(l.p) || 1; let s = 0; return l.p.map((z, j) => { if (j) s += dist(l.p[j - 1], z); return s / L; }); };
export const enLado = (l, u) => { const U = fracciones(l); let j = 1; while (j < U.length - 1 && U[j] < u) j++; const k = Math.max(0, Math.min(1, (u - U[j - 1]) / (U[j] - U[j - 1] || 1))); return [0, 1].map(x => l.p[j - 1][x] + (l.p[j][x] - l.p[j - 1][x]) * k); };
export const libre = l => !l.quieto && !esDoblez(l);
// El lugar del contorno más cercano a un toque
export function cerca(p, x, y, sirve = () => true) {
  let m = null; p.lados.forEach((l, i) => { if (!sirve(l)) return; const U = fracciones(l); for (let j = 1; j < l.p.length; j++) { const a = l.p[j - 1], b = l.p[j], d = [b[0] - a[0], b[1] - a[1]], k = Math.max(0, Math.min(1, ((x - a[0]) * d[0] + (y - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2 || 1))), q = [a[0] + d[0] * k, a[1] + d[1] * k], D = Math.hypot(q[0] - x, q[1] - y); if (!m || D < m.d) m = { d: D, i, u: U[j - 1] + (U[j] - U[j - 1]) * k, q }; } }); return m;
}
export function asas(p, aj = {}) {
  const n = p.lados.length, r = [];
  p.lados.forEach((l, i) => {
    const a = p.lados[(i + n - 1) % n]; // las puntas de una pinza no se mueven: las dos bocas dejarían de medir igual
    if (!l.quieto && !a.quieto) r.push({ id: 'e' + i, q: l.p[0], fijoX: esDoblez(l) || esDoblez(a), lados: [(i + n - 1) % n, i] });
    if (!l.quieto && !l.espejo && !esDoblez(l) && largo(l.p) > 60) r.push({ id: 'c' + i, q: mitad(l.p), lados: [i] });
  });
  for (const k in aj) if (k[0] === 'p') { const { i, u } = deP(k); if (p.lados[i] && libre(p.lados[i])) r.push({ id: k, q: enLado(p.lados[i], u), lados: [i] }); }
  return r;
}
const suave = u => u * u * (3 - 2 * u);
const tupida = q => { const f = []; for (let k = 1; k < q.length; k++) for (let j = 0; j < 12; j++) f.push([q[k - 1][0] + (q[k][0] - q[k - 1][0]) * j / 12, q[k - 1][1] + (q[k][1] - q[k - 1][1]) * j / 12]); return [...f, q[q.length - 1]]; };
// Cuánto se corre un lugar cualquiera cuando se corre el contorno: en la orilla, lo mismo que ella; adentro, un promedio de lo cercano.
function arrastre(pares) {
  const T = pares.flatMap(([A, B]) => A.slice(1).map((b, i) => ({ a: A[i], b, da: [B[i][0] - A[i][0], B[i][1] - A[i][1]], db: [B[i + 1][0] - b[0], B[i + 1][1] - b[1]], l: dist(A[i], b) }))).filter(t => t.l > 1e-6);
  return q => {
    let m = null, W = 0, S = [0, 0];
    for (const t of T) {
      const d = [t.b[0] - t.a[0], t.b[1] - t.a[1]], k = Math.max(0, Math.min(1, ((q[0] - t.a[0]) * d[0] + (q[1] - t.a[1]) * d[1]) / t.l ** 2)), D = Math.hypot(t.a[0] + d[0] * k - q[0], t.a[1] + d[1] * k - q[1]), z = [0, 1].map(x => t.da[x] + (t.db[x] - t.da[x]) * k);
      if (!m || D < m.D) m = { D, z }; const w = t.l / (D + 0.01) ** 3; W += w; S = [S[0] + z[0] * w, S[1] + z[1] * w];
    }
    return m.D < 0.6 ? m.z : [S[0] / W, S[1] / W];
  };
}
const con = (q, d) => [q[0] + d[0], q[1] + d[1]];
// Piquetes, pinzas y costuras a la vista van con la orilla. Las bolsas se corren enteras, sin deformarse.
const llevaMarcas = (p, de) => ({
  piquetes: p.piquetes.map(q => con(q, de(q))),
  marcas: p.marcas.map(k => {
    if (k.t === 'raya') return k;
    if (k.t === 'bolsa' || k.t === 'corteVivo') { const c = caja(k.p), d = de([(c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2]); if (p.doblez) d[0] = 0; return { ...k, p: k.p.map(q => con(q, d)) }; }
    if (k.t === 'pinza') { const [a, z, b] = k.p, da = de(a), db = de(b); return { ...k, p: [con(a, da), con(z, [(da[0] + db[0]) / 2, (da[1] + db[1]) / 2]), con(b, db)] }; }
    return { ...k, p: k.p.map(q => con(q, de(q))) };
  }),
});
// Una pieza que va montada sobre otra (la bolsa sobre el delantero) cambia con ella
function llevar(p, de) { const lados = p.lados.map(l => ({ ...l, p: (l.p.length < 8 ? tupida(l.p) : l.p).map(q => con(q, de(q))) })), costura = contorno(lados), corte = lineaDeCorte(lados); return { ...p, ...llevaMarcas(p, de), lados, costura, corte, caja: caja(corte) }; }
const mover = (p, aj) => {
  const pares = [], n = p.lados.length, en = k => aj[k] || [0, 0];
  const mas = i => Object.keys(aj).filter(k => k[0] === 'p' && deP(k).i === i).map(k => [deP(k).u, aj[k]]).sort((x, y) => x[0] - y[0]);
  const lados = p.lados.map((l, i) => {
    const N = mas(i), nudos = [[0, [0, 0]], ...N, [1, [0, 0]]], local = u => { let j = 1; while (j < nudos.length - 1 && nudos[j][0] < u) j++; const [u0, d0] = nudos[j - 1], [u1, d1] = nudos[j], k = (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, (u - u0) / (u1 - u0 || 1))))) / 2; return [0, 1].map(x => d0[x] + (d1[x] - d0[x]) * k); };
    const a = en('e' + i), b = en('e' + (i + 1) % n), c = en('c' + i); if (![...a, ...b, ...c, ...N.flatMap(z => z[1])].some(Boolean)) { pares.push([l.p, l.p]); return l; }
    const curvo = l.p.length >= 8; let q = l.p; if (!curvo && (c[0] || c[1] || N.length)) q = tupida(q);
    const L = largo(q) || 1, U = []; let s = 0;
    const r = q.map((z, j) => { if (j) s += dist(q[j - 1], z); const u = s / L, v = curvo ? suave(u) : u, w = Math.sin(Math.PI * u), e = N.length ? local(u) : [0, 0]; U.push(u); return [0, 1].map(k => z[k] + a[k] * (1 - v) + b[k] * v + c[k] * w + e[k]); }); // en una curva la otra punta conserva su dirección
    pares.push([q, r]); return { ...l, u: U, p: r };
  });
  // El pedacito de costado que quedó en la bolsa va con la prenda: su punta de arriba sigue a la cintura y la de abajo, a la boca
  let fuera = p.fuera; if (fuera) { const d0 = en('e0'), d1 = en('e' + p.lados.findIndex(l => l.n === 'bocaBolsa')), L = largo(fuera) || 1; let s = 0; const q = fuera.map((z, j) => { if (j) s += dist(fuera[j - 1], z); return [0, 1].map(k => z[k] + d0[k] * (1 - s / L) + d1[k] * s / L); }); pares.push([fuera, q]); fuera = q; }
  const costura = contorno(lados), corte = lineaDeCorte(lados);
  const de = arrastre(pares); return { ...p, ...llevaMarcas(p, de), lados, costura, corte, caja: caja(corte), de, ...(fuera ? { fuera } : {}) };
};
const buena = p => [...p.corte, ...p.costura].flat().every(Number.isFinite) && !seCruza(p.costura) && !seCruza(p.corte);
export const hay = aj => Object.values(aj || {}).some(p => Object.values(p).some(q => q[0] || q[1]));
// Lo que mide la cintura ya con las pinzas cosidas
export const neta = (p, n) => medida(p, n) - (n !== 'cintura' ? 0 : p.marcas.filter(k => k.t === 'pinza').reduce((s, { p: [a, , b] }) => { const l = p.lados.find(z => z.n === n)?.p; if (!l || !l.some(q => dist(q, a) < 3)) return s; const en = q => l.reduce((m, z, i) => dist(z, q) < dist(l[m], q) ? i : m, 0), [i, j] = [en(a), en(b)].sort((x, y) => x - y); return s + largo(l.slice(i, j + 1)); }, 0));
export const medida = (p, n) => p ? p.lados.filter(l => l.n === n).reduce((s, l) => s + largo(l.p), n === 'costado' && p.fuera ? largo(p.fuera) : 0) : 0;
// Devuelve el molde con los cambios. Una pieza que quedaría con líneas cruzadas vuelve a su forma original.
export function aplicar(r, aj) {
  if (!hay(aj)) return r;
  const parte = {}; // cuánto del cambio cupo en cada pieza, cuando no cupo todo
  const cambia = p => { if (!hay({ x: aj[p.id] || {} })) return p; for (const k of [1, 0.75, 0.5, 0.25]) { const q = mover(p, k === 1 ? aj[p.id] : Object.fromEntries(Object.entries(aj[p.id]).map(([a, z]) => [a, z.map(n => n * k)]))); if (buena(q)) { if (k < 1) parte[p.id] = k; return q; } } parte[p.id] = 0; return p; }, ya = Object.fromEntries(r.piezas.filter(p => !p.sobre).map(p => [p.id, cambia(p)]));
  const piezas = r.piezas.map(p => { if (!p.sobre) return ya[p.id]; const { de } = ya[p.sobre] || {}, q = de ? llevar(p, de) : p; return cambia(de && buena(q) ? q : p); }), de = id => [r.piezas, piezas].map(a => a.find(p => p.id === id));
  const rects = r.rects.map(q => { if (!q.sigue) return q; const [n, k, de0 = ['delantero', 'trasero']] = q.sigue, d = de0.reduce((s, id) => { const [a, b] = de(id); return s + neta(b, n) - neta(a, n); }, 0); if (!q.tramos) return d ? { ...q, w: q.w + k * d } : q;
    // las marcas de la pretina se corren con el pedazo de cintura que les toca
    const X = [q.tramos.ini], Y = [q.tramos.ini]; for (const id of q.tramos.de) { const [a, b] = de(id); const L = a.cinturaNeta ?? neta(a, n); X.push(X.at(-1) + L); Y.push(Y.at(-1) + L + neta(b, n) - neta(a, n)); }
    if (X.every((x, i) => Math.abs(x - Y[i]) < 0.05)) return q; const va = x => { if (x <= X[0]) return x; for (let i = 1; i < X.length; i++) if (x <= X[i] + 0.01) return Y[i - 1] + (x - X[i - 1]) * (Y[i] - Y[i - 1]) / (X[i] - X[i - 1]); return x + Y.at(-1) - X.at(-1); };
    return { ...q, w: q.w + Y.at(-1) - X.at(-1), cruces: q.cruces.map(va) }; });
  // la manga es pareja, pero si la sisa cambió solo de un lado, sus cruces ya no son iguales adelante y atrás
  const iM = piezas.findIndex(p => p.id === 'manga'), Sx = ['delantero', 'trasero'].map(id => { const [a, b] = de(id), l = !de('canesu')[1] && b?.lados.find(z => z.n === 'sisa')?.p, q = b?.piquetes[0]; if (!l || !q) return null; const j = l.reduce((m, z, i) => dist(z, q) < dist(l[m], q) ? i : m, 0); return { d: medida(b, 'sisa') - medida(a, 'sisa'), L: largo(l), q: largo(l.slice(j)) }; });
  if (iM >= 0 && Sx.every(Boolean) && (Math.abs(Sx[0].L - Sx[1].L) > 3 || Math.abs(Sx[0].q - Sx[1].q) > 3)) { const M = piezas[iM], cab = M.lados.find(z => z.n === 'sisa').p, rev = [...cab].reverse(), H = largo(cab), co = Math.max(0, Math.abs(Sx[0].L - Sx[1].L) / 2), marcas = [[enLargo(cab, Math.min(co, H * 0.4)), Sx[0].L > Sx[1].L ? 'pzHombroAtras' : 'pzHombroAdel'], [enLargo(rev, Sx[0].q), 'pzSisaAdel'], [enLargo(rev, Sx[1].q), 'pzSisaAtras']]; piezas[iM] = { ...M, piquetes: marcas.map(z => z[0]), letras: marcas.map(([q, t]) => ({ q, t })) }; }
  // si la bolsa cambió de tamaño, su marca en la prenda también
  const [b0, b1] = de('bolsa'); if (b0 && !b0.sobre && b1 !== b0) { const [A, B] = [b0, b1].map(p => caja(p.costura)), kx = B.w / A.w, ky = B.h / A.h; piezas.forEach((p, i) => { if (p.id !== 'bolsa' && p.marcas.some(m => m.t === 'bolsa' && !m.baja)) piezas[i] = { ...p, marcas: p.marcas.map(m => { if (m.t !== 'bolsa' || m.baja) return m; const c = caja(m.p), x = p.doblez ? 0 : (c.x0 + c.x1) / 2; return { ...m, p: m.p.map(q => [x + (q[0] - x) * kx, c.y0 + (q[1] - c.y0) * ky]) }; }) }; }); }
  // si la abertura de adelante cambió de largo, el zíper y la tapa también
  const [z0, z1] = de('vistaBragueta'), dz = z0 && z1 !== z0 ? medida(z1, 'tiro') - medida(z0, 'tiro') : 0;
  return { ...r, piezas, rects: Math.abs(dz) < 1 ? rects : rects.map(q => q.id === 'tapaBragueta' ? { ...q, h: q.h + dz } : q), extra: Math.abs(dz) < 5 ? r.extra : r.extra.map(e => e.t === 'cierre' ? { ...e, v: Math.round((e.v + dz) / 10) * 10 } : e), base0: r, parte };
}
export const cabe = (r, aj, id) => buena(mover(r.piezas.find(p => p.id === id), aj[id] || {}));

// Costuras que se unen: se compara cuánto cambió cada lado, no el largo total (el embebido ya viene del cálculo).
const UNE = [['hombro', [['delantero', 'hombro']], [['trasero', 'hombro']]], ['costado', [['delantero', 'costado']], [['trasero', 'costado']]], ['entrepierna', [['delantero', 'entrepierna']], [['trasero', 'entrepierna']]], ['mangaSisa', [['delantero', 'sisa'], ['trasero', 'sisa']], [['manga', 'sisa', 2]]], ['cuelloEsc', [['delantero', 'escote'], ['trasero', 'escote']], [['cuello', 'pie']]], ['costadoFalda', [['faldaDelantera', 'costado']], [['faldaTrasera', 'costado']]], ['talleFalda', [['delantero', 'cintura']], [['faldaDelantera', 'cintura']]], ['talleFaldaAtras', [['trasero', 'cintura']], [['faldaTrasera', 'cintura']]], ['hombroCan', [['delantero', 'hombro']], [['canesu', 'hombro']]], ['espaldaCan', [['trasero', 'canesu']], [['canesu', 'canesu']]], ['mangaSisa', [['delantero', 'sisa'], ['trasero', 'sisa'], ['canesu', 'sisa']], [['manga', 'sisa', 2]]], ['cuelloEsc', [['delantero', 'escote'], ['canesu', 'escote']], [['pieCuello', 'pie']]], ['cuelloPie', [['cuello', 'pie']], [['pieCuello', 'union']]], ['capuchaEsc', [['delantero', 'escote'], ['trasero', 'escote']], [['capucha', 'pie']]]];
export function descuadres(r, aj) {
  if (!hay(aj)) return [];
  const n = aplicar(r, aj), P = (x, id) => x.piezas.find(p => p.id === id), d = L => L.reduce((s, [id, l, k = 1]) => s + k * (medida(P(n, id), l) - medida(P(r, id), l)), 0);
  const can = !!P(r, 'canesu'); return UNE.filter(([t, a]) => !can || t !== 'mangaSisa' || a.length === 3).filter(([, a, b]) => [...a, ...b].every(([id, l]) => P(r, id)?.lados.some(z => z.n === l))).map(([t, a, b]) => ({ t, a, b, mm: d(a) - d(b) })).filter(u => Math.abs(u.mm) > 2);
}
// Mueve una esquina de la otra pieza, a lo largo de su propia costura, hasta que las dos midan igual.
export function emparejar(r, aj, u, tocada) {
  const [id, n] = u.b[0], alreves = u.a.length === 1 && tocada === id, [pid, lado] = alreves ? u.a[0] : [id, n], p = r.piezas.find(x => x.id === pid), N = p.lados.length;
  const ks = p.lados.map((l, i) => i).filter(i => p.lados[i].n === lado); let i = -1, fin = true;
  // en un pantalón se corrige arriba, para que el ruedo quede a nivel; pero si lo que se movió fue el ruedo, el otro lo sigue abajo y el tiro no se toca
  const fu = alreves ? u.b[0][0] : u.a[0][0], fp = r.piezas.find(x => x.id === fu), nf = fp.lados.length, bajo = Object.entries(aj[fu] || {}).some(([k, z]) => k[0] === 'e' && Math.hypot(...z) > 0.5 && [+k.slice(1), (+k.slice(1) + nf - 1) % nf].some(j => fp.lados[j]?.n === 'ruedo'));
  // la corrección va en la misma esquina que la persona movió: si bajó la axila de adelante, baja la de atrás
  const ln = alreves ? u.b[0][1] : u.a[0][1], movidas = fp.lados.flatMap((l, j) => l.n !== ln ? [] : [[j, (j + nf - 1) % nf], [(j + 1) % nf, (j + 1) % nf]].map(([e, v]) => ({ d: Math.hypot(...(aj[fu]?.['e' + e] || [0, 0])), n: fp.lados[v].n }))).filter(z => z.d > 0.5 && z.n !== ln).sort((x, y) => y.d - x.d).map(z => z.n === 'bocaBolsa' ? 'cintura' : z.n);
  for (const x of [...movidas, ...(p.lados.some(l => l.n === 'tiro') && !bajo ? ['tiro', 'cintura', 'ruedo'] : ['ruedo', 'sisa', 'lado', 'orilla', 'punta'])]) for (const k of ks) for (const [v, f] of [[(k + 1) % N, true], [(k + N - 1) % N, false]]) if (p.lados[v].n === x && i < 0) { i = k; fin = f; }
  if (i < 0) return aj;
  const m = mover(p, aj[pid] || {}).lados[i].p, a = fin ? m[m.length - 2] : m[1], b = fin ? m[m.length - 1] : m[0], L = dist(a, b) || 1, t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], asa = 'e' + (fin ? (i + 1) % N : i), z0 = aj[pid]?.[asa] || [0, 0];
  const con = x => ({ ...aj, [pid]: { ...aj[pid], [asa]: [z0[0] + t[0] * x, z0[1] + t[1] * x] } }), medir = x => descuadreDe(r, con(x), u);
  const x = resolver(medir, -TOPE, TOPE), nuevo = con(x); return Math.abs(medir(x)) < 1 && cabe(r, nuevo, pid) ? nuevo : aj;
}
const descuadreDe = (r, aj, u) => { const P = id => r.piezas.find(p => p.id === id), d = L => L.reduce((s, [id, l, k = 1]) => s + k * (medida(aj[id] ? mover(P(id), aj[id]) : P(id), l) - medida(P(id), l)), 0); return d(u.a) - d(u.b); };

// ---- partir una pieza en dos ----
// Un corte une dos lugares del contorno, guardados como [lado, fracción]; así sirve también en otra talla.
const dentro = (q, P) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > q[1]) !== (P[j][1] > q[1]) && q[0] < (P[j][0] - P[i][0]) * (q[1] - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) r = !r; return r; };
// Al partir, una costura a la vista se queda en la pieza donde cae; las demás marcas van enteras o no van
const enOrilla = (q, C) => C.some((a, i) => { const b = C[(i + 1) % C.length], d = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * d[0] + (q[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2 || 1))); return Math.hypot(a[0] + d[0] * t - q[0], a[1] + d[1] * t - q[1]) < 1; }); // la boca de una pinza cae justo en la costura
const recortada = (z, C) => { if (z.p.every(q => dentro(q, C) || enOrilla(q, C))) return [z]; if (!['raya', 'costuraJ', 'boca'].includes(z.t)) return []; const r = [[]]; for (const q of tupida(z.p)) dentro(q, C) ? r[r.length - 1].push(q) : r.push([]); const m = r.reduce((a, b) => b.length > a.length ? b : a); return m.length > 2 ? [{ ...z, p: m }] : []; };
export function mitades(p, c, mc) {
  const n = p.lados.length, orden = ([i, u]) => i + u, [A, B] = orden(c.a) <= orden(c.b) ? [c.a, c.b] : [c.b, c.a], a = enLado(p.lados[A[0]], A[1]), b = enLado(p.lados[B[0]], B[1]); if (dist(a, b) < 30) return null;
  const trozo = (l, u0, u1) => { const U = fracciones(l), q = [enLado(l, u0), ...l.p.filter((_, j) => U[j] > u0 + 1e-4 && U[j] < u1 - 1e-4), enLado(l, u1)]; return largo(q) > 0.5 ? [{ ...l, p: q, u: undefined }] : []; };
  const camino = (X, Y) => { const r = []; let [i, u] = X; const fin = Y[0] + (Y[0] < i || (Y[0] === i && Y[1] < u) ? n : 0); for (let k = i; k <= fin; k++) r.push(...trozo(p.lados[k % n], k === i ? u : 0, k === fin ? Y[1] : 1)); return r; };
  const linea = (x, y) => ({ p: [x, y], m: mc, n: 'corte', espejo: false, quieto: true }), dos = [[camino(A, B), linea(b, a)], [camino(B, A), linea(a, b)]].map(([l, z]) => [...l, z]);
  const r = dos.map((lados, k) => {
    if (lados.length < 3) return null; const costura = contorno(lados), corte = lineaDeCorte(lados), g = caja(costura), dob = p.doblez && lados.some(esDoblez), x = (g.x0 + g.x1) / 2, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], toca = q => costura.some((z, i) => { const w = costura[(i + 1) % costura.length], d = [w[0] - z[0], w[1] - z[1]], t = Math.max(0, Math.min(1, ((q[0] - z[0]) * d[0] + (q[1] - z[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2 || 1))); return Math.hypot(z[0] + d[0] * t - q[0], z[1] + d[1] * t - q[1]) < 0.5; });
    const cen = lados.slice(0, -1).flatMap(l => l.p).reduce((s, q) => s + (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]), 0);
    return { ...p, id: `${p.id}-${k + 1}`, de: p.id, signo: Math.sign(cen), linea: [a, b], lados, costura, corte, caja: caja(corte), letras: p.letras?.filter(z => toca(z.q)), doblez: dob, copias: p.doblez && !dob ? p.copias * 2 : p.copias, hilo: [[x, g.y0 + g.h * 0.25], [x, g.y1 - g.h * 0.2]], marcas: p.marcas.flatMap(z => recortada(z, costura)), piquetes: [...p.piquetes.filter(toca), m] };
  });
  return r.every(q => q && buena(q) && Math.abs(q.caja.w * q.caja.h) > 900) && Math.abs(r.reduce((s, q) => s + Math.abs(area(q.costura)), 0) - Math.abs(area(p.costura))) < 3 /* la línea no sale de la pieza */ ? r : null;
}
export function partir(r, cortes) {
  if (!cortes?.length) return r; let algo = false;
  const sinCorte = [], piezas = r.piezas.flatMap(p => { const c = cortes.find(x => x.id === p.id), d = c && p.lados[c.a[0]] && p.lados[c.b[0]] && mitades(p, c, r.mc ?? 10); if (d) algo = true; else if (c) sinCorte.push(p.id); return d || [p]; });
  return algo ? { ...r, piezas, entero: r, sinCorte } : { ...r, sinCorte };
}

// Cuánto cambió el contorno de la prenda por mover líneas a mano, en el lugar donde más perdió (mm; negativo = más angosta)
export function cambioContorno(base, r) {
  const pares = ['delantero', 'trasero'].map(id => [base, r].map(x => x.piezas.find(p => p.id === id))).filter(([a, b]) => a && b), ancho = (p, y) => {
    const c = p.costura, xs = []; for (let i = 0; i < c.length; i++) { const [a, b] = [c[i], c[(i + 1) % c.length]]; if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])); } return xs.length ? Math.max(...xs) - Math.min(...xs) : null;
  };
  let menor = 0; for (let k = 1; k < 24; k++) {
    let s = 0; for (const [a, b] of pares) { const ys = a.lados.filter(l => l.n === 'costado').flatMap(l => l.p.map(q => q[1])), en = a.lados.find(l => l.n === 'entrepierna'); if (!ys.length) continue; const y0 = Math.min(...ys), y1 = en ? Math.min(...en.p.map(q => q[1])) : Math.min(Math.max(...ys), ...[a, b].flatMap(z => z.lados.filter(l => l.n === 'ruedo').flatMap(l => l.p.map(q => q[1])))) /* un ruedo más alto acorta, no quita ancho */, y = y0 + (y1 - y0) * k / 24, A = ancho(a, y), B = ancho(b, y); if (A !== null && B !== null) s += 2 * (B - A); }
    menor = Math.min(menor, s);
  } return menor;
}
