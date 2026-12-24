// Un cuarto completo a su medida: cuentas y dibujo isométrico. El paredón de atrás y el de la derecha suben con el techo.
import { colocar, contar, calcular, laminas, BLOCKS, LAMINAS, MODULO } from './calculo.js';
const GROSOR = 0.14, ALERO = 0.3, PEND = 0.15;
export const NUEVO_CUARTO = () => ({ tipo: 'cuarto', largo: 4, ancho: 3, alto: 2.4, piso: true, techo: true, vanos: [{ lado: 'a', x: 0.6, y: 0, ancho: 0.9, alto: 2.1 }, { lado: 'a', x: 2.2, y: 1, ancho: 1.2, alto: 1 }] });
export const subida = j => (j.techo ? j.ancho * PEND : 0);
// Las cuatro paredes, cada una con su silueta: a = frente, b = derecha, c = atrás, d = izquierda
export function paredes(j) {
  const s = subida(j), f = Math.round(s / 0.2) * 0.2, A = j.ancho - 2 * GROSOR, v = l => j.vanos.filter(x => x.lado === l);
  const corte = pz => pz.map(p => { const techo = j.alto + s * (1 - (p.x + p.w / 2 + GROSOR) / j.ancho); return p.y + 0.02 >= techo ? null : p.y + p.h > techo ? { ...p, h: Math.max(0.05, techo - p.y) } : p; }).filter(Boolean);
  return { a: colocar(j.largo, j.alto, v('a')), b: corte(colocar(A, j.alto + s, v('b'))), c: colocar(j.largo, j.alto + f, []), d: corte(colocar(A, j.alto + s, [])) };
}
export function calcularCuarto(j) {
  const ps = paredes(j), todas = Object.values(ps).flat(), c = contar(todas), m = {}, suma = o => { for (const [k, n] of Object.entries(o)) m[k] = (m[k] || 0) + n; };
  const area = todas.reduce((s, p) => s + p.w * p.h, 0), blocks = (c.enteros + c.deCortes + c.medios / 2) * 1.05;
  // El cemento y la arena de la sabieta salen de la misma cuenta que una pared con esa área
  const w = calcular({ tipo: 'pared', largo: 10, alto: 2, block: 'b14', mezcla: 'm13', vanos: [] }).m; suma({ b14: blocks, cemento: w.cemento * area / 20, arena: w.arena * area / 20 });
  if (j.piso) suma(calcular({ tipo: 'piso', largo: j.largo - 2 * GROSOR, ancho: j.ancho - 2 * GROSOR, grueso: 8, mezcla: 'c123', varilla: '', cada: 0 }).m);
  if (j.techo) suma(calcular({ tipo: 'techo', largo: j.largo + 2 * ALERO, ancho: Math.hypot(j.ancho + 2 * ALERO, subida(j)), lamina: 'ond', cada: 100 }).m);
  return { m, d: { area, blocks } };
}

export function encuadreCuarto(j, W, H) {
  const s = subida(j), an = (j.largo + j.ancho + 1) * 0.866, al = (j.largo + j.ancho + 1) * 0.5 + j.alto + s;
  const e = Math.min((W - 40) / an, (H - 44) / al, 90); return { e, x0: W / 2 - (j.largo - j.ancho) * 0.433 * e, y0: (H - al * e) / 2 + (j.alto + s + 0.35) * e + 4 };
}
export const punto = (Q, x, y, z = 0) => [Q.x0 + (x - y) * 0.866 * Q.e, Q.y0 + (x + y) * 0.5 * Q.e - z * Q.e];
const R = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
let caras = null; export const ponerCaras = i => { caras = i; };
const poli = (c, p, f) => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.closePath(); c.fillStyle = f; c.fill(); };
const sua = x => 1 - (1 - x) ** 3, lim = x => Math.min(1, Math.max(0, x));

// etapa: 0 terreno, 0..1 piso, 1..2 paredes por hilada, 2..3 techo
export function dibujarCuarto(c, W, H, j, Q, etapa = 3, op = {}) {
  const P = (x, y, z) => punto(Q, x, y, z), { e } = Q, L = j.largo, A = j.ancho, s = subida(j), G = GROSOR, ps = op.ps || paredes(j);
  c.clearRect(0, 0, W, H); c.lineJoin = c.lineCap = 'round';
  const o = 0.55; poli(c, [P(-o, -o, -0.02), P(L + o, -o, -0.02), P(L + o, A + o, -0.02), P(-o, A + o, -0.02)], '#C2623C');
  poli(c, [P(-o, A + o, -0.02), P(L + o, A + o, -0.02), P(L + o, A + o, -0.28), P(-o, A + o, -0.28)], '#9C4A2B'); poli(c, [P(L + o, -o, -0.02), P(L + o, A + o, -0.02), P(L + o, A + o, -0.28), P(L + o, -o, -0.28)], '#8A3F24');
  for (let i = 0; i < 90; i++) { const [x, y] = P(-o + R(i, 1) * (L + 2 * o), -o + R(i, 2) * (A + 2 * o), 0); c.fillStyle = R(i, 3) > 0.5 ? 'rgba(255,255,255,.18)' : 'rgba(29,32,34,.18)'; c.fillRect(x, y, 2, 1.2); }
  // Sombra de la casa sobre la tierra
  const hs = lim(etapa - 1) * (j.alto + s); if (hs) poli(c, [P(L, 0, 0), P(L, A, 0), P(Math.min(L + o, L + hs * 0.22), A + 0.0, 0), P(Math.min(L + o, L + hs * 0.22), -0.1, 0)], 'rgba(29,32,34,.25)');
  if (j.piso && etapa > 0) { const k = sua(lim(etapa)); poli(c, [P(0, 0, 0.02), P(L * k, 0, 0.02), P(L * k, A, 0.02), P(0, A, 0.02)], '#BDC0BA'); }
  const hil = Math.ceil((j.alto + s) / 0.2 - 1e-6), sube = lim(etapa - 1) * (hil + 2.5);
  // Una cara de la pared: el dibujo de cada block va inclinado con la cara
  const cara = (pz, ux, uy, org, luz, dentro) => {
    c.save(); const [ox, oy] = P(...org, 0);
    for (const p of pz) {
      const k = lim(sube - p.hilada - R(Math.round(p.x * 100), p.hilada) * 1.4); if (!k) continue; const cae = (1 - sua(k)) * 0.5; c.globalAlpha = Math.min(1, k * 2);
      c.setTransform(...matriz(c, ux * 0.866 * e, uy * 0.5 * e, 0, -e, ox + (p.x * ux * 0.866) * e, oy + p.x * uy * 0.5 * e - (p.y + cae) * e));
      const g = 0.012, a = R(Math.round(p.x * 100), p.hilada + (dentro ? 40 : 0)); c.fillStyle = '#D5D2C6'; c.fillRect(0, 0, p.w + 0.004, p.h + 0.004);
      if (caras?.naturalWidth && e > 12) { c.save(); c.translate(0, p.h); c.scale(1, -1); c.drawImage(caras, 0, 76 * Math.floor(a * 3.99), Math.max(20, 156 * Math.min(1, p.w / 0.4)), Math.max(8, 76 * Math.min(1, p.h / 0.2)), g / 2, g, Math.max(0.02, p.w - g), Math.max(0.02, p.h - g)); c.restore(); }
      else { c.fillStyle = `rgb(${150 + a * 30 | 0},${152 + a * 30 | 0},${148 + a * 30 | 0})`; c.fillRect(g / 2, 0, p.w - g, p.h - g); }
      c.fillStyle = `rgba(29,32,34,${(luz + a * 0.08).toFixed(3)})`; c.fillRect(0, 0, p.w + 0.004, p.h + 0.004);
    }
    c.restore(); c.globalAlpha = 1;
  };
  const tapa = etapa < 2.9 || !j.techo;
  if (tapa) { cara(ps.c, 1, 1, [0, G], 0.3, true); cara(ps.d, -1, 1, [G, G], 0.18, true); }
  // Coronas de las paredes a la altura que van
  const alto = q => Math.min(q, Math.max(0, Math.floor(sube - 1.4)) * 0.2), at = y => j.alto + s * (1 - y / A);
  if (sube > 1.5 && tapa) for (const [x1, y1, x2, y2] of [[0, 0, L, G], [0, G, G, A]]) poli(c, [P(x1, y1, alto(at(y1))), P(x2, y1, alto(at(y1))), P(x2, y2, alto(at(y2))), P(x1, y2, alto(at(y2)))], '#C9CBC5');
  cara(ps.b.map(p => ({ ...p })), -1, 1, [L, G], 0.2); cara(ps.a, 1, 1, [0, A], 0);
  if (sube > 1.5 && tapa) for (const [x1, y1, x2, y2] of [[L - G, 0, L, A], [0, A - G, L, A]]) poli(c, [P(x1, y1, alto(at(y1))), P(x2, y1, alto(at(y1))), P(x2, y2, alto(at(y2))), P(x1, y2, alto(at(y2)))], '#D4D6D0');
  // Puertas y ventanas
  const kv = lim(etapa - 1.75) * 4 >= 1; if (kv) for (const v of j.vanos) {
    const F = v.lado === 'a' ? (u, z, d = 0) => P(v.x + u, A - d, z) : (u, z, d = 0) => P(L - d, G + v.x + u, z), a = v.ancho, z1 = v.y, z2 = Math.min(j.alto, v.y + v.alto);
    poli(c, [F(0, z1), F(a, z1), F(a, z2), F(0, z2)], '#5A5F60'); const m = 0.05;
    if (v.y === 0) { poli(c, [F(m, 0, 0.05), F(a - m, 0, 0.05), F(a - m, z2 - m, 0.05), F(m, z2 - m, 0.05)], v.lado === 'a' ? '#F2541F' : '#D14514'); const [x, y] = F(a * 0.82, z2 * 0.48, 0.05); c.fillStyle = '#F4F1EA'; c.beginPath(); c.arc(x, y, Math.max(1.4, 0.035 * e), 0, 7); c.fill(); }
    else { poli(c, [F(0, z1), F(a, z1), F(a, z2), F(0, z2)], '#F4F1EA'); for (const q of [0, 1]) poli(c, [F(m + q * a / 2, z1 + m, 0.03), F((q + 1) * a / 2 - m / 2, z1 + m, 0.03), F((q + 1) * a / 2 - m / 2, z2 - m, 0.03), F(m + q * a / 2, z2 - m, 0.03)], q ? '#7FB0C2' : '#94C1CF'); }
  }
  if (j.techo && etapa > 2) {
    const u = LAMINAS.ond.util, o2 = ALERO, X0 = -o2, X1 = L + o2, n = Math.ceil((X1 - X0) / u - 1e-6), k = lim(etapa - 2) * (n + 2.5), zt = y => j.alto + 0.1 + s * (1 - y / A);
    for (let i = 0; i < n; i++) {
      const q = lim(k - i); if (!q) continue; const z = (1 - sua(q)) * 0.9, a = X0 + i * u, b = Math.min(X1, a + u); c.globalAlpha = Math.min(1, q * 1.6); const T = (x, y) => P(x, y, zt(y) + z), m = R(i, 5) * 10 | 0;
      const g = c.createLinearGradient(...T(a, -o2), ...T(a, A + o2)); g.addColorStop(0, `rgb(${212 + m},${219 + m},${222 + m})`); g.addColorStop(1, `rgb(${168 + m},${178 + m},${183 + m})`); poli(c, [T(a, -o2), T(b, -o2), T(b, A + o2), T(a, A + o2)], g);
      c.lineWidth = Math.max(0.7, 0.022 * e); for (let x = a, r = 0; x < b - 1e-6; x += u / 9, r++) { c.strokeStyle = r % 2 ? 'rgba(255,255,255,.55)' : 'rgba(29,32,34,.2)'; c.beginPath(); c.moveTo(...T(x, -o2)); c.lineTo(...T(x, A + o2)); c.stroke(); }
      poli(c, [T(a, A + o2), T(b, A + o2), P(b, A + o2, zt(A + o2) + z - 0.05), P(a, A + o2, zt(A + o2) + z - 0.05)], '#8B979C'); if (i === n - 1) poli(c, [T(b, -o2), T(b, A + o2), P(b, A + o2, zt(A + o2) + z - 0.05), P(b, -o2, zt(-o2) + z - 0.05)], '#7A868B');
    } c.globalAlpha = 1;
  }
}
// setTransform reemplaza la escala de la pantalla: se multiplica a mano
let base = [1, 0, 0, 1, 0, 0]; export const ponerBase = m => { base = m; };
const matriz = (c, a, b, cc, d, x, y) => [a * base[0], b * base[0], cc * base[0], d * base[0], x * base[0], y * base[0]];
// Largo: borde de abajo del frente. Ancho: borde de abajo del lado derecho. Alto: la esquina de adelante.
export const asas = (j, Q) => ({ largo: punto(Q, j.largo * 0.5, j.ancho + 0.32, 0), ancho: punto(Q, j.largo + 0.32, j.ancho * 0.5, 0), alto: punto(Q, j.largo, j.ancho, j.alto * 0.62) });
