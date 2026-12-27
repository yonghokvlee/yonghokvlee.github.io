// Geometría de los moldes. Todo en milímetros; x a la derecha, y hacia abajo.
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const largo = p => { let s = 0; for (let i = 1; i < p.length; i++) s += dist(p[i - 1], p[i]); return s; };
// Punto a una distancia `d` del principio, medida sobre la línea
export const enLargo = (p, d) => { for (let i = 1; i < p.length; i++) { const l = dist(p[i - 1], p[i]); if (d <= l) return [0, 1].map(j => p[i - 1][j] + (p[i][j] - p[i - 1][j]) * d / (l || 1)); d -= l; } return p[p.length - 1]; };
export const inverso = p => [...p].reverse();
export const recta = (a, b) => [a, b];
export function curva(a, b, c, d, n = 24) {
  const r = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    r.push([0, 1].map(j => k[0] * a[j] + k[1] * b[j] + k[2] * c[j] + k[3] * d[j]));
  }
  return r;
}
export function arco(cx, cy, r, a0, a1, n = 36) {
  const p = [];
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return p;
}
// Busca x en [a,b] donde f(x)=0. f debe cambiar de signo.
export function resolver(f, a, b) {
  let fa = f(a); const fb = f(b);
  if (fa * fb > 0) return Math.abs(fa) < Math.abs(fb) ? a : b;
  for (let i = 0; i < 60; i++) { const m = (a + b) / 2, fm = f(m); if (fa * fm <= 0) b = m; else { a = m; fa = fm; } }
  return (a + b) / 2;
}
export const caja = ps => {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of ps) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 };
};
export const area = p => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
export const contorno = lados => { const r = []; for (const l of lados) for (const q of l.p) if (!r.length || dist(r[r.length - 1], q) > 0.01) r.push(q); if (dist(r[0], r[r.length - 1]) < 0.01) r.pop(); return r; };

// La línea de coser, sin la orilla que va al doblez: ahí no se cose ni se corta
// Los lados que solo se doblan (ruedos, frente) salen aparte, para dibujarlos distinto: ahí tampoco se cose
export const lineaDeCoser = p => {
  const n = p.lados.length, no = l => l.n === 'doblez', L = p.lados, k = L.findIndex((l, i) => no(l) || !!l.espejo !== !!L[(i + n - 1) % n].espejo); if (k < 0) return [{ p: p.costura, cerrada: true }];
  const r = []; let a = null; for (let i = 0; i < n; i++) { const l = L[(k + i) % n]; if (no(l)) { a = null; continue; } if (!a || !!a.dobla !== !!l.espejo) r.push(a = { p: [], cerrada: false, dobla: !!l.espejo }); a.p.push(...l.p); } return r;
};
// El punto del contorno más cercano a `q`, con la dirección hacia adentro
export function orilla(P, q) { let m = null; const s = area(P) > 0 ? 1 : -1; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], d = [b[0] - a[0], b[1] - a[1]], l = d[0] ** 2 + d[1] ** 2; if (l < 1e-6) continue; const k = Math.max(0, Math.min(1, ((q[0] - a[0]) * d[0] + (q[1] - a[1]) * d[1]) / l)), e = [a[0] + d[0] * k, a[1] + d[1] * k], D = Math.hypot(e[0] - q[0], e[1] - q[1]); if (!m || D < m.D) m = { D, e, n: [-d[1] * s / Math.sqrt(l), d[0] * s / Math.sqrt(l)] }; } return [...m.e, m.n]; }

const cruceRectas = (p, d, q, e) => { const k = d[0] * e[1] - d[1] * e[0]; if (Math.abs(k) < 1e-6) return null; const t = ((q[0] - p[0]) * e[1] - (q[1] - p[1]) * e[0]) / k; return [p[0] + d[0] * t, p[1] + d[1] * t]; };
const cruceTramos = (a, b, c, d) => {
  const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], k = r[0] * s[1] - r[1] * s[0]; if (Math.abs(k) < 1e-9) return null;
  const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / k, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / k;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [a[0] + r[0] * t, a[1] + r[1] * t] : null;
};
export const seCruza = p => {
  const n = p.length;
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) { if (i === 0 && j === n - 1) continue; if (cruceTramos(p[i], p[i + 1], p[j], p[(j + 1) % n])) return true; }
  return false;
};
const uni = (a, b) => { const l = dist(a, b) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };

// Línea de corte: cada lado se separa su propio margen `m`.
// `espejo`: el margen se dobla hacia adentro (ruedo, jareta, vista), así que sus puntas se cortan en espejo.
export function lineaDeCorte(lados) {
  const s = area(contorno(lados)) > 0 ? 1 : -1, nor = d => [d[1] * s, -d[0] * s];
  const off = lados.map(l => {
    const P = l.p, n = P.length, U = l.m0 ? largo(P) * l.hasta : 0; let u = 0; // `m0`: margen más ancho al empezar, que baja hasta `m`
    return P.map((q, i) => {
      if (i) u += dist(P[i - 1], q); const M = U && u < U ? l.m0 + (l.m - l.m0) * u / U : l.m;
      const d1 = i > 0 ? uni(P[i - 1], q) : uni(q, P[1]), d2 = i < n - 1 ? uni(q, P[i + 1]) : d1;
      const a = nor(d1), b = nor(d2); const m = [a[0] + b[0], a[1] + b[1]], c = 1 + a[0] * b[0] + a[1] * b[1];
      return [q[0] + m[0] / c * M, q[1] + m[1] / c * M];
    });
  });
  const res = off.map(o => [...o]);
  const n = lados.length, extra = Array.from({ length: n }, () => []);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, A = lados[i], B = lados[j], a = res[i], b = res[j], esq = A.p[A.p.length - 1];
    const pa = off[i][off[i].length - 1], da = uni(off[i][off[i].length - 2], pa), pb = off[j][0], db = uni(pb, off[j][1]);
    if (B.espejo !== A.espejo && (A.espejo ? B.m : A.m) >= 0) {
      // recta de doblez y recta de corte vecina
      const [pd, dd, pv, dv, ML] = A.espejo ? [esq, uni(A.p[A.p.length - 2], esq), pb, [-db[0], -db[1]], A.m] : [esq, uni(esq, B.p[1]), pa, da, B.m];
      const P = cruceRectas(pv, dv, pd, dd);
      if (P) {
        const N = nor(A.espejo ? dd : dd), nn = dv[0] * N[0] + dv[1] * N[1];
        if (nn > 0.2) {
          const r = [-dv[0] + 2 * nn * N[0], -dv[1] + 2 * nn * N[1]], Q = [P[0] + r[0] * ML / nn, P[1] + r[1] * ML / nn];
          if (A.n === 'vista') { // la vista se dobla sobre el escote: su orilla de arriba lo copia en espejo
            const E = q => { const k = (q[0] - P[0]) * N[0] + (q[1] - P[1]) * N[1]; return [q[0] - 2 * k * N[0], q[1] - 2 * k * N[1]]; }, hondo = q => -((q[0] - P[0]) * N[0] + (q[1] - P[1]) * N[1]), V = [P];
            for (let v = 1; v < b.length; v++) { const h0 = hondo(v > 1 ? b[v - 1] : P), h1 = hondo(b[v]); if (h1 <= h0) break; const de = v > 1 ? b[v - 1] : P; if (h1 >= ML) { const k = (ML - h0) / (h1 - h0); V.push([de[0] + (b[v][0] - de[0]) * k, de[1] + (b[v][1] - de[1]) * k]); break; } V.push(b[v]); }
            if (hondo(V.at(-1)) > ML - 0.01) { const R = V.map(E).reverse(); a[a.length - 1] = R[0]; extra[i] = [...R.slice(1, -1), P]; b[0] = P; continue; }
          }
          if (A.espejo) { a[a.length - 1] = Q; extra[i] = [P]; b[0] = P; } else { a[a.length - 1] = P; b[0] = Q; }
          continue;
        }
      }
    }
    let hecho = false;
    // el doblez no lleva margen: lo que se pase de él se recorta justo ahí (punta de un escote en V muy hondo)
    const cruzaX = (p, q, x) => (p[0] - x) * (q[0] - x) < 0 && [x, p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0])];
    if (B.n === 'doblez' && !B.m) for (let u = a.length - 1; u > 0 && !hecho; u--) { const c = cruzaX(a[u - 1], a[u], esq[0]); if (c) { a.splice(u, a.length - u, c); b[0] = c; hecho = true; } }
    if (A.n === 'doblez' && !A.m) for (let v = 1; v < b.length && !hecho; v++) { const c = cruzaX(b[v - 1], b[v], esq[0]); if (c) { b.splice(0, v, c); a[a.length - 1] = c; hecho = true; } }
    if (hecho) continue;
    // esquina hacia adentro: recortar donde se cruzan
    for (let u = a.length - 1; u > 0 && !hecho; u--) for (let v = 1; v < b.length; v++) {
      const c = cruceTramos(a[u - 1], a[u], b[v - 1], b[v]);
      if (c) { a.splice(u, a.length - u, c); b.splice(0, v, c); hecho = true; break; }
    }
    if (hecho) continue;
    const c = cruceRectas(pa, da, pb, db);
    if (c && dist(c, esq) < 3 * Math.max(A.m, B.m, B.m0 || 0, 1) && (c[0] - pa[0]) * da[0] + (c[1] - pa[1]) * da[1] >= -0.01) { a[a.length - 1] = c; b[0] = c; }
  }
  return sinRizos(contorno(res.map((p, i) => ({ p: [...p, ...extra[i]] }))));
}
// En una curva muy cerrada el margen se enrolla sobre sí mismo: se quita el rizo.
function sinRizos(p) {
  for (let v = 0; v < 8; v++) {
    const n = p.length; let q = null;
    for (let i = 0; i < n && !q; i++) for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue; const c = cruceTramos(p[i], p[i + 1], p[j], p[(j + 1) % n]); if (!c) continue;
      const a = p.slice(i + 1, j + 1), b = [...p.slice(j + 1), ...p.slice(0, i + 1)]; q = Math.abs(area(a)) < Math.abs(area(b)) ? [c, ...b] : [c, ...a]; break;
    }
    if (!q) break; p = q;
  }
  return p;
}
// Puntos necesarios para que la línea quebrada no se aparte más de `tol` de la curva
export function simplificar(p, tol) {
  if (p.length < 3) return p; const [a, b] = [p[0], p[p.length - 1]], l = dist(a, b) || 1; let k = 0, m = 0;
  for (let i = 1; i < p.length - 1; i++) { const d = dist(a, b) < 1e-6 ? dist(a, p[i]) : Math.abs((b[0] - a[0]) * (a[1] - p[i][1]) - (a[0] - p[i][0]) * (b[1] - a[1])) / l; if (d > m) { m = d; k = i; } }
  return m <= tol ? [a, b] : [...simplificar(p.slice(0, k + 1), tol).slice(0, -1), ...simplificar(p.slice(k), tol)];
}
// El piquete de una pinza va donde su línea de coser, alargada, llega al corte: así los dos casan al doblarla
const alCorte = (P, z, q) => { const d = [q[0] - z[0], q[1] - z[1]]; let m = null; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], e = [b[0] - a[0], b[1] - a[1]], k = d[0] * e[1] - d[1] * e[0]; if (Math.abs(k) < 1e-9) continue; const t = ((a[0] - z[0]) * e[1] - (a[1] - z[1]) * e[0]) / k, u = ((a[0] - z[0]) * d[1] - (a[1] - z[1]) * d[0]) / k; if (t > 0.99 && u >= 0 && u <= 1 && (!m || t < m.t)) m = { t, q: [z[0] + d[0] * t, z[1] + d[1] * t] }; } return m && m.t < 1.6 ? m.q : null; };
// las dos orillas de cada pinza llevan piquete en el corte
export const bocas = p => p.marcas.filter(k => k.t === 'pinza').flatMap(k => [k.p[0], k.p[2]].map(q => alCorte(p.corte, k.p[1], q) || q));
