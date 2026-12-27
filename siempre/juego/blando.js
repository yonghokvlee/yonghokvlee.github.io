// Cosas blandas en una bolsa que se estira. Cada cosa es un montón de bolitas que recuerdan su forma (shape matching de Müller et al., 2005).
export const R = 12,
  PISO = 540,
  N = 12; // radio de las bolitas, fondo de la bolsa, tramos de pared
export function mundo(ancho = 128, boca = 270) {
  return {
    ancho,
    boca,
    ph: (PISO - boca) / N,
    cs: [],
    pared: [new Float64Array(N + 1), new Float64Array(N + 1)],
    pe: [new Float64Array(N + 1), new Float64Array(N + 1)],
    mano: null,
    carga: 0,
    estira: 0,
  };
}
// bol: lista de [x, y] sacada de la silueta del dibujo; suave 0 a 1
export function meter(m, c, bol, px, py, giro) {
  const co = Math.cos(giro),
    se = Math.sin(giro);
  c.q0 = bol;
  c.q = bol.map(p => [...p]);
  c.S = [1, 0, 0, 1];
  c.M = [co, -se, se, co];
  c.ps = bol.map(([a, b]) => {
    const X = px + a * co - b * se,
      Y = py + a * se + b * co;
    return { x: X, y: Y, ox: X, oy: Y, vx: 0, vy: 120, c };
  });
  inversa(c);
  m.cs.push(c);
  return c;
}
function inversa(c) {
  let a = 0,
    b = 0,
    d = 0;
  for (const [u, v] of c.q) {
    a += u * u;
    b += u * v;
    d += v * v;
  }
  a += 1;
  d += 1;
  const z = a * d - b * b;
  c.Qi = [d / z, -b / z, -b / z, a / z];
}
export const ladoPared = (m, s, y) => {
  const BOCA = m.boca,
    ANCHO = m.ancho,
    PH = m.ph;
  if (y < BOCA && m.cuello != null) {
    // el cuello torcido va cerrando la bolsa como un embudo
    const t = Math.max(0, Math.min(1, (y - m.cuello) / (BOCA - m.cuello)));
    return 7 + (ANCHO + m.pared[s][0] - 7) * Math.sin((t * Math.PI) / 2);
  }
  if (y < BOCA) return ANCHO + m.pared[s][0] + (BOCA - y) * 0.3;
  const t = Math.min(N - 0.001, (y - BOCA) / PH),
    i = t | 0;
  return ANCHO + m.pared[s][i] * (1 - t + i) + m.pared[s][i + 1] * (t - i);
};
function forma(c, plas) {
  const n = c.ps.length;
  let cx = 0,
    cy = 0;
  for (const p of c.ps) {
    cx += p.x;
    cy += p.y;
  }
  cx /= n;
  cy /= n;
  let a = 0,
    b = 0,
    d = 0,
    e = 0;
  for (let i = 0; i < n; i++) {
    const p = c.ps[i],
      [u, v] = c.q[i],
      X = p.x - cx,
      Y = p.y - cy;
    a += X * u;
    b += X * v;
    d += Y * u;
    e += Y * v;
  }
  const an = Math.atan2(d - b, a + e),
    co = Math.cos(an),
    se = Math.sin(an),
    [i0, i1, , i3] = c.Qi;
  let A = [a * i0 + b * i1, a * i1 + b * i3, d * i0 + e * i1, d * i1 + e * i3];
  const det = A[0] * A[3] - A[1] * A[2];
  if (det > 0.2) {
    const k = 1 / Math.sqrt(det) ** 0.9;
    A = A.map(v => v * k);
    const D = [A[0] - co, A[1] + se, A[2] - se, A[3] - co],
      l = Math.hypot(...D),
      t = c.tope || 0.75;
    if (l > t) A = [co + (D[0] * t) / l, -se + (D[1] * t) / l, se + (D[2] * t) / l, co + (D[3] * t) / l];
  } else A = [co, -se, se, co];
  const t = c.suave,
    T = [t * A[0] + (1 - t) * co, t * A[1] - (1 - t) * se, t * A[2] + (1 - t) * se, t * A[3] + (1 - t) * co],
    al = c.duro;
  for (let i = 0; i < n; i++) {
    const p = c.ps[i],
      [u, v] = c.q[i];
    p.x += (cx + T[0] * u + T[1] * v - p.x) * al;
    p.y += (cy + T[2] * u + T[3] * v - p.y) * al;
  }
  c.x = cx;
  c.y = cy;
  c.M = [T[0] * c.S[0] + T[1] * c.S[2], T[0] * c.S[1] + T[1] * c.S[3], T[2] * c.S[0] + T[3] * c.S[2], T[2] * c.S[1] + T[3] * c.S[3]];
  if (plas && c.max > 0 && plas > 0) {
    const E = [co * T[0] + se * T[2] - 1, co * T[1] + se * T[3], -se * T[0] + co * T[2], -se * T[1] + co * T[3] - 1];
    const g = plas;
    let S = c.S,
      D = [1 + E[0] * g, E[1] * g, E[2] * g, 1 + E[3] * g];
    S = [D[0] * S[0] + D[1] * S[2], D[0] * S[1] + D[1] * S[3], D[2] * S[0] + D[3] * S[2], D[2] * S[1] + D[3] * S[3]];
    const l = Math.hypot(S[0] - 1, S[1], S[2], S[3] - 1),
      k = l > c.max ? c.max / l : 1;
    c.S = [1 + (S[0] - 1) * k, S[1] * k, S[2] * k, 1 + (S[3] - 1) * k];
    c.q = c.q0.map(([u, v]) => [(c.S[0] * u + c.S[1] * v) * c.chico, (c.S[2] * u + c.S[3] * v) * c.chico]);
    inversa(c);
  }
}
export function paso(m, h, cx) {
  const T = [];
  for (const c of m.cs)
    for (const p of c.ps) {
      const moja = m.agua && p.y > m.agua,
        roce = moja ? 0.95 : 0.985;
      p.vy += 1500 * (moja ? c.flota : (c.peso ?? 1)) * h;
      p.vx += (m.lado || 0) * h;
      p.vx *= roce;
      p.vy *= roce;
      p.v0 = p.vy;
      p.ox = p.x;
      p.oy = p.y;
      p.x += p.vx * h;
      p.y += p.vy * h;
      T.push(p);
    }
  m.pe[0].fill(0);
  m.pe[1].fill(0);
  m.carga = 0;
  for (const c of m.cs) c.pr = 0;
  for (let it = 0; it < 4; it++) {
    T.sort((a, b) => a.x - b.x);
    for (let i = 0; i < T.length; i++) {
      const p = T[i];
      for (let j = i + 1; j < T.length && T[j].x - p.x < 2 * R; j++) {
        const q = T[j];
        if (q.c === p.c) continue;
        const dx = q.x - p.x,
          dy = q.y - p.y,
          d2 = dx * dx + dy * dy;
        if (d2 >= 4 * R * R || d2 < 1e-6) continue;
        const d = Math.sqrt(d2),
          z = ((2 * R - d) / d) * 0.42;
        {
          const u = 2 * R - d;
          p.c.pr += u;
          q.c.pr += u;
        }
        p.x -= dx * z;
        p.y -= dy * z;
        q.x += dx * z;
        q.y += dy * z;
      }
    }
    const H = m.mano;
    for (const p of T) {
      if (H) {
        const dx = p.x - H.x,
          dy = p.y - H.y,
          d = Math.hypot(dx, dy),
          r = H.r + R;
        if (d < r && d > 0.01) {
          const z = (r - d) / d;
          p.x += dx * z;
          p.y += dy * z;
          m.carga += r - d;
          p.c.pr += (r - d) * 0.8;
        }
      }
      if (p.y < m.boca - 105 && p.c.peso < 0) p.y = m.boca - 105;
      if (m.cuello != null && p.y < m.cuello + 16) {
        p.c.pr += (m.cuello + 16 - p.y) * 0.5;
        p.y += (m.cuello + 16 - p.y) * 0.4;
      }
      if (m.tapa && p.y < m.tapa) p.y += (m.tapa - p.y) * 0.3; // ya amarrada: nada se sale
      if (p.y > PISO - R) {
        p.y = PISO - R;
        p.x += (p.ox - p.x) * 0.3;
      }
      for (const s of [0, 1]) {
        const g = s ? 1 : -1,
          l = ladoPared(m, s, p.y) - R,
          f = (p.x - cx) * g - l;
        if (f > 0) {
          p.x -= g * f;
          if (p.y > m.boca || m.cuello != null) {
            const k = Math.min(N, Math.max(0, Math.round((p.y - m.boca) / m.ph)));
            m.pe[s][k] += f;
          }
        }
      }
    }
    for (const c of m.cs) forma(c, it === 3 && H ? 0.1 : 0);
  }
  for (const c of m.cs) c.pre = (c.pre || 0) * 0.9 + (c.pr / c.ps.length) * 0.1; // cuánto la aprietan las demás
  for (const c of m.cs) if (!c.rota) c.S = c.S.map((v, i) => v + ((i % 3 ? 0 : 1) - v) * 0.0005); // poco a poco se repone
  for (const c of m.cs)
    for (const p of c.ps) {
      p.vx = Math.max(-900, Math.min(900, (p.x - p.ox) / h));
      p.vy = Math.max(-900, Math.min(900, (p.y - p.oy) / h));
      if (m.bota && !m.mano && p.v0 > 260 && p.y > PISO - R - 1) for (const q of c.ps) q.vy = Math.min(q.vy, -p.v0 * m.bota);
    }
  let to = 0;
  for (const s of [0, 1]) {
    const P = m.pared[s],
      e = m.pe[s];
    for (let i = 0; i <= N; i++) {
      const en = i === N ? 0.35 : 1,
        meta = Math.min(60, (e[i] * 2 + (e[i - 1] || 0) + (e[i + 1] || 0)) * 2.4 * en);
      P[i] += (meta - P[i]) * (meta > P[i] ? 0.05 : 0.02);
    }
    for (let i = 1; i < N; i++) P[i] += ((P[i - 1] + P[i + 1]) / 2 - P[i]) * 0.3;
    for (let i = 0; i <= N; i++) to += P[i];
  }
  m.estira = to / (2 * N + 2);
}
export const cima = m => {
  let y = PISO;
  for (const c of m.cs) for (const p of c.ps) y = Math.min(y, p.y - R);
  return y;
};
// Bolitas en panal dentro de la silueta (alfa) de un dibujo de w x h puntos.
// palo: a lo delgado (el palo de la escoba) también se le ponen bolitas.
export function silueta(img, w, palo) {
  const h = (w * img.height) / img.width,
    l = document.createElement('canvas'),
    W = Math.round(w),
    H = Math.round(h);
  l.width = W;
  l.height = H;
  const q = l.getContext('2d', { willReadFrequently: true });
  q.drawImage(img, 0, 0, W, H);
  const d = q.getImageData(0, 0, W, H).data,
    hay = (a, b) => a >= 0 && b >= 0 && a < W && b < H && d[((b | 0) * W + (a | 0)) * 4 + 3] > 120;
  let me = [];
  const pa = R * 1.55;
  for (const ox of [0, 0.5])
    for (const oy of [0, 0.5]) {
      const s = [];
      for (let j = -20, y; (y = H / 2 + (j + oy) * pa * 0.87) < H; j++)
        for (let i = -20, z; (z = W / 2 + (i + ox + (j & 1) / 2) * pa) < W; i++)
          if (
            y > 0 &&
            z > 0 &&
            hay(z, y) &&
            [
              [-1, 0],
              [1, 0],
              [0, -1],
              [0, 1],
            ].filter(([a, b]) => hay(z + a * R * 0.72, y + b * R * 0.72)).length > 3
          )
            s.push([z, y]);
      if (s.length > me.length) me = s;
    }
  if (me.length < 2) {
    me = [];
    for (let y = R; y < H; y += R) for (let z = R * 0.6; z < W; z += R) if (hay(z, y)) me.push([z, y]);
  }
  if (palo)
    for (let y = R; y < H; y += R * 1.5) {
      const f = [];
      for (let z = 0; z < W; z++) if (hay(z, y)) f.push(z);
      const z = f[f.length >> 1];
      if (f.length && !me.some(([a, b]) => Math.hypot(a - z, b - y) < R * 1.3)) me.push([z, y]);
    }
  let cx = 0,
    cy = 0;
  for (const [a, b] of me) {
    cx += a / me.length;
    cy += b / me.length;
  }
  return { bol: me.map(([a, b]) => [a - cx, b - cy]), dx: W / 2 - cx, dy: H / 2 - cy, w, h };
}
