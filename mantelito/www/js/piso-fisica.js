// Lo que pasa sobre la mesa, visto desde arriba. Sin dibujo ni sonido, para poder probarlo solo.
export const R = .74, VMAX = 21, FRENO = 13, SIGUE = .28; // la piedra que tira sigue rodando tras el golpe: si se pasa de fuerza, se va detrás

export const rrect = (w, h, r, n = 10) => { const p = []; for (const [x, y, a] of [[w - r, h - r, 0], [r - w, h - r, 1], [r - w, r - h, 2], [w - r, r - h, 3]]) for (let i = 0; i <= n; i++) { const t = (a + i / n) * Math.PI / 2; p.push([x + r * Math.cos(t), y + r * Math.sin(t)]); } return p; };
export const polar = (f, n = 96) => Array.from({ length: n }, (_, i) => { const t = i / n * 2 * Math.PI, r = f(t); return [r * Math.cos(t), r * Math.sin(t)]; });
export const circulo = (r, x = 0, y = 0, n = 56) => polar(() => r, n).map(p => [p[0] + x, p[1] + y]);
export const perfil = (f, h, n = 44) => { const d = [], i = []; for (let k = 0; k <= n; k++) { const y = -h * Math.cos(k / n * Math.PI), x = f(y); d.push([x, y]); if (x > .001) i.unshift([-x, y]); } return [...d, ...i]; };

function cerca(P, x, y) { // distancia con signo al borde (positivo adentro) y hacia dónde queda el borde
  let m = 1e9, px = 0, py = 0, d = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [ax, ay] = P[j], [bx, by] = P[i], ex = bx - ax, ey = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1))), qx = ax + ex * t, qy = ay + ey * t, q = (x - qx) ** 2 + (y - qy) ** 2;
    if (q < m) { m = q; px = qx; py = qy; } if ((ay > y) !== (by > y) && x < ex * (y - ay) / ey + ax) d = !d;
  }
  m = Math.sqrt(m); const s = d ? 1 : -1; return { d: m * s, nx: (px - x) / (m || 1) * s, ny: (py - y) / (m || 1) * s };
}
export function borde(M, x, y) { let b = cerca(M.orilla, x, y); for (const h of M.hoyos || []) { const c = cerca(h, x, y); if (-c.d < b.d) b = { d: -c.d, nx: -c.nx, ny: -c.ny, hoyo: h }; } return b; }
// Piedras con don: la pesada empuja más, el ancla se queda donde pega y el rayo avienta una sola vez a las de alrededor
export const ONDA = 3.3; export const nueva = (x, y, de, r = R, don = '') => ({ x, y, de, r, don, m: (r / R) ** 3 * (don === 'pesada' ? 2.3 : 1), vx: 0, vy: 0, viva: true });
export const quieta = m => m.piedras.every(p => !p.viva || (p.vx === 0 && p.vy === 0));
export const quedan = (m, de) => m.piedras.reduce((n, p) => n + (p.viva && p.de === de), 0);
export const copia = m => ({ mesa: m.mesa, piedras: m.piedras.map(p => ({ ...p })) });

function rayo(P, yo, x, y) { yo.vx *= .2; yo.vy *= .2; for (const p of P) { if (!p.viva || p === yo) continue; const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy) || .01, k = 11.5 * Math.max(0, 1 - d / (ONDA + p.r)) ** .7 / p.m; p.vx += dx / d * k; p.vy += dy / d * k; } }
export function paso(m, dt, ev) {
  const P = m.piedras, M = m.mesa, f = (M.freno || 1) * FRENO * dt;
  for (const p of P) { if (!p.viva) continue; const v = Math.hypot(p.vx, p.vy); if (!v) continue; if (v <= f) { p.vx = p.vy = 0; continue; } const k = 1 - f / v; p.vx *= k; p.vy *= k; p.x += p.vx * dt; p.y += p.vy * dt; }
  for (let i = 0; i < P.length; i++) {
    const a = P[i]; if (!a.viva) continue;
    for (let j = i + 1; j < P.length; j++) {
      const b = P[j]; if (!b.viva) continue; const dx = b.x - a.x, dy = b.y - a.y, s = a.r + b.r, q = dx * dx + dy * dy; if (q >= s * s) continue;
      const d = Math.sqrt(q) || .001, nx = dx / d, ny = dy / d, h = s - d, w = a.m + b.m; a.x -= nx * h * b.m / w; a.y -= ny * h * b.m / w; b.x += nx * h * a.m / w; b.y += ny * h * a.m / w;
      const v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (v <= 0) continue; const J = 1.62 * v / (1 / a.m + 1 / b.m); a.vx -= J / a.m * nx; a.vy -= J / a.m * ny; b.vx += J / b.m * nx; b.vy += J / b.m * ny; for (const [p, s] of [[a, 1], [b, -1]]) if (p.sigue) { p.sigue = 0; if (p.don === 'ancla') { p.vx = p.vy = 0; } else if (p.don === 'rayo' && a.de !== b.de) { p.don = ''; rayo(P, p, a.x + nx * a.r, a.y + ny * a.r); ev?.({ t: 'rayo', i: p === a ? i : j, x: a.x + nx * a.r, y: a.y + ny * a.r }); } else { p.vx += nx * v * SIGUE * s; p.vy += ny * v * SIGUE * s; } } ev?.({ t: 'choque', v, i, j, nx, ny });
    }
    for (const t of M.tazas || []) { const dx = a.x - t.x, dy = a.y - t.y, s = a.r + t.r, d = Math.hypot(dx, dy) || .001; if (d >= s) continue; const nx = dx / d, ny = dy / d; a.x = t.x + nx * s; a.y = t.y + ny * s; const v = -(a.vx * nx + a.vy * ny); if (v > 0) { a.vx += 1.8 * v * nx; a.vy += 1.8 * v * ny; ev?.({ t: 'taza', v, i, taza: t }); } }
  }
  for (let i = 0; i < P.length; i++) { const p = P[i]; if (!p.viva || (!p.vx && !p.vy && !p.gira)) continue; const b = borde(M, p.x, p.y); if (b.d <= 0) { p.viva = false; p.fx = p.vx; p.fy = p.vy; p.vx = p.vy = 0; ev?.({ t: 'cae', i, nx: b.nx, ny: b.ny, hoyo: b.hoyo }); } }
}
export function corre(m, dt = 1 / 120, ev) { for (let i = 0; i < 6 / dt && !quieta(m); i++) paso(m, dt, ev); return m; }
// La mesa giratoria: después de cada tiro, el disco del centro da un cuarto de vuelta con lo que tenga encima.
export function sobreDisco(m) { const g = m.mesa.gira; return g ? m.piedras.filter(p => p.viva && Math.hypot(p.x - g.x, p.y - g.y) < g.r) : []; }
