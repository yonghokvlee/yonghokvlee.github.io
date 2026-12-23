// Cambios a mano sobre las líneas de coser. Se guardan como desplazamientos en mm, así sobreviven a un cambio de talla.
// Asas: 'eN' es la esquina donde empieza el lado N; 'cN', el centro del lado N (para curvarlo).
import { largo, dist, contorno, lineaDeCorte, caja, seCruza, resolver } from './geom.js';
export const TOPE = 150;
const esDoblez = l => l.n === 'doblez';
const mitad = p => { const L = largo(p); let s = 0; for (let i = 1; i < p.length; i++) { const d = dist(p[i - 1], p[i]); if (s + d >= L / 2) { const k = (L / 2 - s) / (d || 1); return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k]; } s += d; } return p[p.length - 1]; };
export function asas(p) {
  const n = p.lados.length, r = [];
  p.lados.forEach((l, i) => {
    const a = p.lados[(i + n - 1) % n]; // las puntas de una pinza no se mueven: las dos bocas dejarían de medir igual
    if (!l.quieto && !a.quieto) r.push({ id: 'e' + i, q: l.p[0], fijoX: esDoblez(l) || esDoblez(a), lados: [(i + n - 1) % n, i] });
    if (!l.quieto && !l.espejo && !esDoblez(l) && largo(l.p) > 60) r.push({ id: 'c' + i, q: mitad(l.p), lados: [i] });
  });
  return r;
}
const mover = (p, aj) => {
  const n = p.lados.length, en = k => aj[k] || [0, 0];
  const lados = p.lados.map((l, i) => {
    const a = en('e' + i), b = en('e' + (i + 1) % n), c = en('c' + i); if (![...a, ...b, ...c].some(Boolean)) return l;
    let q = l.p; if (q.length < 8 && (c[0] || c[1])) { const f = []; for (let k = 1; k < q.length; k++) for (let j = 0; j < 12; j++) f.push([q[k - 1][0] + (q[k][0] - q[k - 1][0]) * j / 12, q[k - 1][1] + (q[k][1] - q[k - 1][1]) * j / 12]); q = [...f, q[q.length - 1]]; }
    const L = largo(q) || 1; let s = 0;
    return { ...l, p: q.map((z, j) => { if (j) s += dist(q[j - 1], z); const u = s / L, w = Math.sin(Math.PI * u); return [0, 1].map(k => z[k] + a[k] * (1 - u) + b[k] * u + c[k] * w); }) };
  });
  const costura = contorno(lados), corte = lineaDeCorte(lados);
  return { ...p, lados, costura, corte, caja: caja(corte) };
};
const buena = p => [...p.corte, ...p.costura].flat().every(Number.isFinite) && !seCruza(p.costura) && !seCruza(p.corte);
export const hay = aj => Object.values(aj || {}).some(p => Object.values(p).some(q => q[0] || q[1]));
export const medida = (p, n) => p ? p.lados.filter(l => l.n === n).reduce((s, l) => s + largo(l.p), 0) : 0;
// Devuelve el molde con los cambios. Una pieza que quedaría con líneas cruzadas vuelve a su forma original.
export function aplicar(r, aj) {
  if (!hay(aj)) return r;
  const piezas = r.piezas.map(p => { if (!aj[p.id]) return p; const q = mover(p, aj[p.id]); return buena(q) ? q : p; }), de = id => [r.piezas, piezas].map(a => a.find(p => p.id === id));
  const rects = r.rects.map(q => { if (!q.sigue) return q; const [n, k] = q.sigue, d = ['delantero', 'trasero'].reduce((s, id) => { const [a, b] = de(id); return s + medida(b, n) - medida(a, n); }, 0); return d ? { ...q, w: q.w + k * d } : q; });
  return { ...r, piezas, rects, base0: r };
}
export const cabe = (r, aj, id) => buena(mover(r.piezas.find(p => p.id === id), aj[id] || {}));

// Costuras que se unen: se compara cuánto cambió cada lado, no el largo total (el embebido ya viene del cálculo).
const UNE = [['hombro', [['delantero', 'hombro']], [['trasero', 'hombro']]], ['costado', [['delantero', 'costado']], [['trasero', 'costado']]], ['entrepierna', [['delantero', 'entrepierna']], [['trasero', 'entrepierna']]], ['mangaSisa', [['delantero', 'sisa'], ['trasero', 'sisa']], [['manga', 'sisa', 2]]], ['cuelloEsc', [['delantero', 'escote'], ['trasero', 'escote']], [['cuello', 'pie']]], ['capuchaEsc', [['delantero', 'escote'], ['trasero', 'escote']], [['capucha', 'pie']]]];
export function descuadres(r, aj) {
  if (!hay(aj)) return [];
  const n = aplicar(r, aj), P = (x, id) => x.piezas.find(p => p.id === id), d = L => L.reduce((s, [id, l, k = 1]) => s + k * (medida(P(n, id), l) - medida(P(r, id), l)), 0);
  return UNE.filter(([, a, b]) => [...a, ...b].every(([id, l]) => P(r, id)?.lados.some(z => z.n === l))).map(([t, a, b]) => ({ t, a, b, mm: d(a) - d(b) })).filter(u => Math.abs(u.mm) > 2);
}
// Mueve una esquina de la otra pieza, a lo largo de su propia costura, hasta que las dos midan igual.
export function emparejar(r, aj, u, tocada) {
  const [id, n] = u.b[0], alreves = u.a.length === 1 && tocada === id, [pid, lado] = alreves ? u.a[0] : [id, n], p = r.piezas.find(x => x.id === pid), N = p.lados.length;
  const ks = p.lados.map((l, i) => i).filter(i => p.lados[i].n === lado); let i = -1, fin = true;
  for (const k of ks) for (const [v, f] of [[(k + 1) % N, true], [(k + N - 1) % N, false]]) if (['ruedo', 'sisa', 'lado', 'orilla', 'punta'].includes(p.lados[v].n) && i < 0) { i = k; fin = f; }
  if (i < 0) return aj;
  const m = mover(p, aj[pid] || {}).lados[i].p, a = fin ? m[m.length - 2] : m[1], b = fin ? m[m.length - 1] : m[0], L = dist(a, b) || 1, t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], asa = 'e' + (fin ? (i + 1) % N : i), z0 = aj[pid]?.[asa] || [0, 0];
  const con = x => ({ ...aj, [pid]: { ...aj[pid], [asa]: [z0[0] + t[0] * x, z0[1] + t[1] * x] } }), medir = x => descuadreDe(r, con(x), u);
  const x = resolver(medir, -TOPE, TOPE), nuevo = con(x); return Math.abs(medir(x)) < 1 && cabe(r, nuevo, pid) ? nuevo : aj;
}
const descuadreDe = (r, aj, u) => { const P = id => r.piezas.find(p => p.id === id), d = L => L.reduce((s, [id, l, k = 1]) => s + k * (medida(aj[id] ? mover(P(id), aj[id]) : P(id), l) - medida(P(id), l)), 0); return d(u.a) - d(u.b); };
