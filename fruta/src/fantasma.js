// Tu mejor subida, guardada como un camino: al volver a un árbol se corre contra uno mismo.
// Va aparte del avance para que guardar siga siendo barato. Todo queda en el teléfono.
const CLAVE = 'fruta1f_', PASO = 1 / 8, ESTADOS = ['aire', 'suelo', 'colgado'];
export const conFantasma = (n) => n.tipo === 'arbol' && !n.rival && !n.sombra && !n.sinfin && !n.diario;
export function leer(id) {
  try { const d = JSON.parse(localStorage.getItem(CLAVE + id)); if (!d?.p?.length) return null; let x = 0, y = 0; const p = []; for (let i = 0; i < d.p.length; i += 3) { x += d.p[i]; y += d.p[i + 1]; p.push(x, y, d.p[i + 2]); } return { t: d.t, a: d.a, p }; } catch { return null; }
}
// Se guarda solo la más rápida.
export function dejar(id, animal, t, p) {
  const antes = leer(id); if (antes && antes.t <= t) return antes; const d = []; let x = 0, y = 0; for (let i = 0; i < p.length; i += 3) { d.push(p[i] - x, p[i + 1] - y, p[i + 2]); x = p[i]; y = p[i + 1]; }
  try { localStorage.setItem(CLAVE + id, JSON.stringify({ t: Math.round(t * 100) / 100, a: animal, p: d })); } catch { /* sin espacio: se juega igual */ } return antes;
}
export function olvidar() { try { for (const k of Object.keys(localStorage)) if (k.startsWith(CLAVE)) localStorage.removeItem(k); } catch { /* modo privado */ } }
export function apuntar(l, m) { if (l.length / 3 * PASO <= m.t && l.length < 7200) { const e = ESTADOS.indexOf(m.j.estado); l.push(Math.round(m.j.x), Math.round(m.j.y), e < 0 ? 0 : e); } }
export function donde(f, t) {
  const n = f.p.length / 3, k = Math.max(0, Math.min(n - 1.001, t / PASO)), i = Math.floor(k), u = k - i, p = f.p, q = (j, d) => p[Math.min(n - 1, j) * 3 + d];
  return { x: q(i, 0) + (q(i + 1, 0) - q(i, 0)) * u, y: q(i, 1) + (q(i + 1, 1) - q(i, 1)) * u, estado: ESTADOS[q(i, 2)], fin: t >= f.t };
}
