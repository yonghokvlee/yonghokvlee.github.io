// Física y reglas de la canasta, sin pantalla. Medidas en una canasta de 346 de ancho; el piso está en y = 0 y arriba es negativo.
export const ANCHO = 346, R = [16, 22, 29, 37, 47, 58, 70, 83, 97, 112], CHILE = 90, PINATA = 91, RAYA = -275;
// Cada día trae tres vecinos y algo nuevo. pide: frutas; suelta: hasta qué fruta cae; muros: tablas inclinadas; ya: lo que hay al empezar.
export const DIAS = [
  { pide: [3, 4, 5], suelta: 3, ya: [[.13, 1], [.38, 2], [.62, 1], [.86, 2]] },
  { pide: [5, 5, 6], suelta: 4, chiles: 6, ya: [[.12, 4], [.38, 3], [.62, 4], [.87, 2]] },
  { pide: [6, 5, 6], suelta: 4, ya: [[.5, PINATA], [.14, 4], [.86, 3]] },
  { pide: [6, 6, 5], suelta: 4, chiles: 6, muros: [[0, -100, 85, -30], [346, -100, 261, -30]], ya: [[.5, 4], [.3, 3], [.68, 3]] },
  { pide: [6, 6, 6], suelta: 4, muros: [[173, 0, 173, -80]], ya: [[.25, PINATA], [.72, 4], [.92, 3]] },
  { pide: [7, 5, 6], suelta: 4, chiles: 6, ya: [[.2, PINATA], [.8, PINATA], [.5, 3]] },
  { pide: [7, 6, 6], suelta: 4, chiles: 7, muros: [[0, -110, 120, -60]], ya: [[.7, PINATA], [.4, 3], [.92, 4]] },
];
export const radio = k => k === CHILE ? 17 : k === PINATA ? 45 : R[k];
export function abre(n, azar = Math.random) {
  const d = DIAS[n < DIAS.length ? n : 3 + (n - 3) % (DIAS.length - 3)], q = { d, B: [], tiro: 0, pide: d.pide.map(k => ({ k, ya: false })), azar, avisos: [], alto: 0, mal: 0, gano: false, perdio: false, racha: 0, ult: -999, t: 0 };
  for (const [x, k] of d.ya) pon(q, k, x * ANCHO, -radio(k)); q.sig = cae(q); q.prox = cae(q); if (!n) { q.sig = 2; q.prox = 3; } return q; // la primera fruta siempre encuentra pareja
}
function cae(q) {
  q.tiro++; if (q.d.chiles && q.tiro > 3 && q.tiro % q.d.chiles === 0) return CHILE;
  return Math.floor(q.azar() * (q.d.suelta + 1)) * (q.azar() < .12 ? 0 : 1);
}
export function pon(q, k, x, y, vx = 0, vy = 0) { const r = radio(k), b = { k, r, x, y, px: x - vx, py: y - vy, a: 0, e: 0, golpes: 0 }; q.B.push(b); return b; }
export function suelta(q, x) { const k = q.sig, r = radio(k); x = Math.max(r, Math.min(ANCHO - r, x)); const b = pon(q, k, x + (q.azar() - .5) * .5, RAYA - 40, 0, 3); q.sig = q.prox; q.prox = cae(q); return b; }
export const quiere = (q, b) => q.pide.find(p => !p.ya && p.k === b.k);
export function entrega(q, b) { const p = quiere(q, b); if (!p) return null; p.ya = true; q.B = q.B.filter(c => c !== b); q.B.forEach(c => { c.quieto = 0; }); q.gano = q.pide.every(p => p.ya); return p; }
function segmento(b, [x0, y0, x1, y1]) { // una tabla: el punto más cercano empuja la fruta
  const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((b.x - x0) * dx + (b.y - y0) * dy) / (dx * dx + dy * dy))), cx = x0 + dx * t, cy = y0 + dy * t, ex = b.x - cx, ey = b.y - cy, d = Math.hypot(ex, ey) || .01, s = b.r + 4;
  if (d < s) { b.x += ex / d * (s - d); b.y += ey / d * (s - d); }
}
function pega(q, b, f) { if (f > 1.6 && q.t - (b.g || -99) > 14) { b.g = q.t; q.avisos.push({ que: 'golpe', b, f }); } }
export function paso(q) { // 120 por segundo
  q.t++; const B = q.B;
  for (const b of B) { const vx = (b.x - b.px) * .986, vy = Math.min(13, (b.y - b.py) * .996 + .2); b.px = b.x; b.py = b.y; b.x += vx; b.y += vy; b.a += vx / b.r; b.e++; b.v = Math.hypot(vx, vy); }
  for (let k = 0; k < 7; k++) {
    for (const b of B) { if (b.x < b.r) b.x = b.r; if (b.x > ANCHO - b.r) b.x = ANCHO - b.r; if (b.y > -b.r) { if (!k) pega(q, b, b.y - b.py); b.y = -b.r; b.px += (b.x - b.px) * .05; } if (q.d.muros) for (const m of q.d.muros) segmento(b, m); }
    for (let m = 0; m < B.length; m++) for (let n = m + 1; n < B.length; n++) {
      const a = B[m], b = B[n], dx = b.x - a.x, dy = b.y - a.y, s = a.r + b.r; if (dx > s || dx < -s || dy > s || dy < -s) continue; const d = Math.hypot(dx, dy) || .01; if (d >= s) continue;
      if (a.k === b.k && a.k < 9 && a.e > 5 && b.e > 5) { junta(q, a, b); return; }
      if (!k && Math.abs(a.v - b.v) > 2.4) pega(q, a.v > b.v ? a : b, 2);
      const f = (s - d) / d, ma = a.r * a.r, mb = b.r * b.r, t = ma + mb; a.x -= dx * f * mb / t * .92; a.y -= dy * f * mb / t * .92; b.x += dx * f * ma / t * .92; b.y += dy * f * ma / t * .92;
    }
  }
  q.alto = Math.min(0, ...B.filter(b => b.e > 90 && b.v < 1.2).map(b => b.y - b.r)); q.mal = q.alto < RAYA ? q.mal + 1 : Math.max(0, q.mal - 3); if (q.mal > 170) q.perdio = true;
}
function junta(q, a, b) {
  const k = a.k + 1, r = R[k], x = Math.max(r, Math.min(ANCHO - r, (a.x + b.x) / 2)), y = Math.min(-r, (a.y + b.y) / 2); q.B = q.B.filter(c => c !== a && c !== b);
  const n = pon(q, k, x, y, 0, -1); n.a = a.a; n.nace = q.t; q.racha = q.t - q.ult < 110 ? q.racha + 1 : 1; q.ult = q.t; q.avisos.push({ que: 'junta', k, x, y, racha: q.racha, b: n });
  for (const c of [...q.B]) { if (c === n) continue; const d = Math.hypot(c.x - x, c.y - y); if (d > r + c.r + (c.k >= CHILE ? 24 : 12)) { if (d < r * 2.2) { c.px -= (c.x - x) / d * .7; } continue; }
    if (c.k === CHILE) { q.B = q.B.filter(z => z !== c); q.avisos.push({ que: 'chile', x: c.x, y: c.y }); }
    else if (c.k === PINATA && ++c.golpes >= 3) { q.B = q.B.filter(z => z !== c); q.avisos.push({ que: 'pinata', x: c.x, y: c.y }); for (let i = 0; i < 6; i++) pon(q, [0, 1, 1, 2, 2, 3][i], Math.max(40, Math.min(ANCHO - 40, c.x + (i % 3 - 1) * 30)), c.y - (i > 2 ? 26 : 0), (q.azar() - .5) * 3, -3 - q.azar() * 2); }
    else if (c.k === PINATA) q.avisos.push({ que: 'toque', b: c });
    else { c.px -= (c.x - x) / d * 1.1; c.py -= (c.y - y) / d * .8; } }
}
