// Un cuarto completo a su medida: cuentas y dibujo isométrico. El paredón de atrás y el de la derecha suben con el techo.
import { colocar, contar, calcular, BLOCKS, LAMINAS, MERMA } from './calculo.js';
const ALERO = 0.3; export const PEND = 0.15;
export const NUEVO_CUARTO = () => ({ tipo: 'cuarto', largo: 4, ancho: 3, alto: 2.4, block: 'b14', puertas: 1, ventanas: 1, bajo: 3, entero: true, piso: true, techo: true, repello: false, ceramica: false });
// alta: hoy no se compra la lámina, pero la pared ya se levanta para llevarla
export const subida = j => (j.techo || j.alta ? j.ancho * PEND : 0);
const grosor = j => BLOCKS[j.block].ancho;
const PUERTA = { y: 0, ancho: 0.9, alto: 2.1 }; export const PUERTAS = { '': PUERTA, d: { y: 0, ancho: 1.6, alto: 2.1 }, p: { y: 0, ancho: 2.4, alto: 2.1 } }; const VENTANA = { y: 1, ancho: 1.2, alto: 1 }; export const VENTANAS = { '': VENTANA, g: { y: 0.9, ancho: 1.8, alto: 1.2 }, c: { y: 1.5, ancho: 0.6, alto: 0.5 } };
// Reparte puertas y ventanas: primero el frente, luego el lado derecho y al final las dos que no se ven
export function vanos(j) {
  const G = grosor(j), lados = { a: j.largo, b: j.ancho - 2 * G, c: j.pegado === 'largo' ? 0 : j.largo, d: j.pegado === 'ancho' ? 0 : j.ancho - 2 * G }, en = { a: [], b: [], c: [], d: [] }, usa = { a: 0, b: 0, c: 0, d: 0 };
  const cola = []; for (let i = 0; i < Math.max(j.puertas, j.ventanas); i++) { if (i < j.puertas) cola.push((!i && PUERTAS[j.puer || '']) || PUERTA); if (i < j.ventanas) cola.push(VENTANAS[j.vent || ''] || VENTANA); }
  for (const v of cola) for (const l of 'abcd') { const n = en[l].length + 1; if (usa[l] + v.ancho + 0.4 * (n + 1) > lados[l] + 1e-6) continue; en[l].push({ ...v }); usa[l] += v.ancho; break; }
  for (const l of 'abcd') { const hueco = (lados[l] - usa[l]) / (en[l].length + 1); let x = 0; for (const v of en[l]) { x += hueco; v.x = +x.toFixed(2); x += v.ancho; } }
  return en;
}
// Una columna en cada esquina y, entre ellas, a no más de 2 m (separación máxima de la norma NSE 4)
const entre = l => Math.max(0, Math.ceil(l / 2 - 1e-6) - 1);
export const columnas = j => 4 + (j.pegado === 'largo' ? 1 : 2) * entre(j.largo) + (j.pegado === 'ancho' ? 1 : 2) * entre(j.ancho);
// pegado: el lado que ya tiene pared hecha y no se vuelve a levantar
export const contorno = j => +(2 * (j.largo + j.ancho) - (j.pegado ? j[j.pegado] : 0)).toFixed(2);
export const puestos = j => { const v = Object.values(vanos(j)).flat(), p = v.filter(o => !o.y).length; return { puertas: p, ventanas: v.length - p }; };
// Las cuatro paredes, cada una con su silueta: a = frente, b = derecha, c = atrás, d = izquierda
export function paredes(j) {
  const s = subida(j), f = Math.round(s / 0.2) * 0.2, G = grosor(j), A = j.ancho - 2 * G, v = vanos(j);
  const corte = pz => pz.map(p => { const techo = j.alto + s * (1 - (p.x + p.w / 2 + G) / j.ancho); return p.y + 0.02 >= techo ? null : p.y + p.h > techo ? { ...p, h: Math.max(0.05, techo - p.y) } : p; }).filter(Boolean);
  return { a: colocar(j.largo, j.alto, v.a), b: corte(colocar(A, j.alto + s, v.b)), c: j.pegado === 'largo' ? [] : colocar(j.largo, j.alto + f, v.c), d: j.pegado === 'ancho' ? [] : corte(colocar(A, j.alto + s, v.d)), v };
}
export function calcularCuarto(j) {
  const ps = paredes(j), todas = [...ps.a, ...ps.b, ...ps.c, ...ps.d], c = contar(todas), m = {}, cemento = {}, etapas = {};
  const suma = (o, etapa, de) => { if (de) cemento[de] = o.cemento; const e = (etapas[etapa] ??= {}); for (const [k, n] of Object.entries(o)) { m[k] = (m[k] || 0) + n; e[k] = (e[k] || 0) + n; } };
  const area = todas.reduce((s, p) => s + p.w * p.h, 0), G = grosor(j), li = j.largo - 2 * G, ai = j.ancho - 2 * G;
  // El cemento y la arena de la sabieta salen de la misma cuenta que una pared con esa área
  const w = calcular({ tipo: 'pared', largo: 10, alto: 2, block: j.block, mezcla: 'm13', vanos: [] }).m;
  suma({ [j.block]: (c.enteros + c.deCortes + c.medios / 2) * (1 + MERMA.block / 100), cemento: w.cemento * area / 20, arena: w.arena * area / 20 }, 'paredes', 'paredes');
  // Hiladas entre el cimiento y el piso, completas en todo el contorno
  if (j.bajo) { const b = calcular({ tipo: 'pared', largo: 2 * (j.largo + ai) - (j.pegado === 'largo' ? j.largo : j.pegado === 'ancho' ? ai : 0), alto: 0.2 * j.bajo, block: j.block, mezcla: 'm13', vanos: [] }).m; suma(b, 'base'); cemento.paredes += b.cemento; }
  if (j.piso) suma(calcular({ tipo: 'piso', largo: li, ancho: ai, grueso: 8, mezcla: 'c123', varilla: '', cada: 0 }).m, 'piso', 'piso');
  if (j.repello) suma(calcular({ tipo: 'repello', largo: area, alto: 1, caras: 2, grueso: 1.5, mezcla: 'm14' }).m, 'repello', 'repello');
  if (j.ceramica) suma(calcular({ tipo: 'ceramica', largo: li, ancho: ai, pieza: 45 }).m, 'ceramica');
  if (j.techo) suma(calcular({ tipo: 'techo', largo: j.largo + 2 * ALERO, ancho: Math.hypot(j.ancho + 2 * ALERO, (j.ancho + 2 * ALERO) * PEND), lamina: 'ond', cada: 100 }).m, 'techo');
  return { m, d: { area, cemento, etapas } };
}

export function encuadreCuarto(j, W, H) {
  const arriba = j.alto + subida(j) + (j.pegado ? 1.05 : 0.42), abajo = (j.largo + j.ancho + 1.1) * 0.5 + 0.28, an = (j.largo + j.ancho + 1.1) * 0.866;
  const e = Math.min((W - 32) / an, (H - 26) / (arriba + abajo), 90); return { e, x0: W / 2 - (j.largo - j.ancho) * 0.433 * e, y0: (H - (arriba + abajo) * e) / 2 + arriba * e };
}
export const punto = (Q, x, y, z = 0) => [Q.x0 + (x - y) * 0.866 * Q.e, Q.y0 + (x + y) * 0.5 * Q.e - z * Q.e];
const R = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
let caras = null; export const ponerCaras = i => { caras = i; };
const poli = (c, p, f) => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.closePath(); c.fillStyle = f; c.fill(); };
const sua = x => 1 - (1 - x) ** 3, lim = x => Math.min(1, Math.max(0, x));

// etapa: 0..1 piso, 1..2 paredes por hilada, 2..3 repello, 3..4 techo
export function dibujarCuarto(c, W, H, j, Q, etapa = 4, op = {}) {
  const P = (x, y, z) => punto(Q, x, y, z), { e } = Q, L = j.largo, A = j.ancho, s = subida(j), G = grosor(j), ps = op.ps || paredes(j);
  if (!op.encima) c.clearRect(0, 0, W, H); c.lineJoin = c.lineCap = 'round';
  const o = 0.55; poli(c, [P(-o, -o, -0.02), P(L + o, -o, -0.02), P(L + o, A + o, -0.02), P(-o, A + o, -0.02)], '#C2623C');
  poli(c, [P(-o, A + o, -0.02), P(L + o, A + o, -0.02), P(L + o, A + o, -0.28), P(-o, A + o, -0.28)], '#9C4A2B'); poli(c, [P(L + o, -o, -0.02), P(L + o, A + o, -0.02), P(L + o, A + o, -0.28), P(L + o, -o, -0.28)], '#8A3F24');
  for (let i = 0; i < 90; i++) { const [x, y] = P(-o + R(i, 1) * (L + 2 * o), -o + R(i, 2) * (A + 2 * o), 0); c.fillStyle = R(i, 3) > 0.5 ? 'rgba(255,255,255,.18)' : 'rgba(29,32,34,.18)'; c.fillRect(x, y, 2, 1.2); }
  // La casa que ya estaba: una pared más larga y más alta que asoma detrás del techo
  if (j.pegado) { const h = j.alto + s + 0.55, m = 0.5, lisa = (a, b, d) => { poli(c, a, '#B9B1A0'); poli(c, b, '#D8D1C1'); if (d) poli(c, d, '#9F9786'); };
    if (j.pegado === 'largo') lisa([P(-m, 0, 0), P(L + m, 0, 0), P(L + m, 0, h), P(-m, 0, h)], [P(-m, -0.15, h), P(L + m, -0.15, h), P(L + m, 0, h), P(-m, 0, h)], [P(L + m, -0.15, 0), P(L + m, 0, 0), P(L + m, 0, h), P(L + m, -0.15, h)]);
    else lisa([P(0, -m, 0), P(0, A + m, 0), P(0, A + m, h), P(0, -m, h)], [P(-0.15, -m, h), P(0, -m, h), P(0, A + m, h), P(-0.15, A + m, h)], [P(-0.15, A + m, 0), P(0, A + m, 0), P(0, A + m, h), P(-0.15, A + m, h)]); }
  // Sombra de la casa sobre la tierra
  const hs = lim(etapa - 1) * (j.alto + s); if (hs) poli(c, [P(L, 0, 0), P(L, A, 0), P(Math.min(L + o, L + hs * 0.22), A + 0.0, 0), P(Math.min(L + o, L + hs * 0.22), -0.1, 0)], 'rgba(29,32,34,.25)');
  if (j.piso && etapa > 0) { const k = sua(lim(etapa)); poli(c, [P(0, 0, 0.02), P(L * k, 0, 0.02), P(L * k, A, 0.02), P(0, A, 0.02)], '#BDC0BA'); }
  if (j.ceramica && etapa > 0) for (let x = G; x < L - G; x += 0.45) for (let y = G; y < A - G; y += 0.45) if (x < L * sua(lim(etapa))) { const m = R(x * 9 | 0, y * 9 | 0) * 14 | 0, a = Math.min(L - G, x + 0.43), b = Math.min(A - G, y + 0.43); poli(c, [P(x, y, 0.04), P(a, y, 0.04), P(a, b, 0.04), P(x, b, 0.04)], `rgb(${236 + m},${228 + m},${212 + m})`); }
  const hil = Math.ceil((j.alto + s) / 0.2 - 1e-6), sube = lim(etapa - 1) * (hil + 2.5);
  // Una cara de la pared: el dibujo de cada block va inclinado con la cara
  const cara = (pz, ux, uy, org, luz, dentro) => {
    c.save(); const [ox, oy] = P(...org, 0);
    for (const p of pz) {
      const k = lim(sube - p.hilada - R(Math.round(p.x * 100), p.hilada) * 1.4); if (!k) continue; const cae = (1 - sua(k)) * 0.5; c.globalAlpha = Math.min(1, k * 2);
      c.setTransform(...matriz(ux * 0.866 * e, uy * 0.5 * e, 0, -e, ox + (p.x * ux * 0.866) * e, oy + p.x * uy * 0.5 * e - (p.y + cae) * e));
      const g = 0.012, a = R(Math.round(p.x * 100), p.hilada + (dentro ? 40 : 0)); c.fillStyle = '#D5D2C6'; c.fillRect(0, 0, p.w + 0.004, p.h + 0.004);
      if (caras?.naturalWidth && e > 12) { c.save(); c.translate(0, p.h); c.scale(1, -1); c.drawImage(caras, 0, 76 * Math.floor(a * 3.99), Math.max(20, 156 * Math.min(1, p.w / 0.4)), Math.max(8, 76 * Math.min(1, p.h / 0.2)), g / 2, g, Math.max(0.02, p.w - g), Math.max(0.02, p.h - g)); c.restore(); }
      else { c.fillStyle = `rgb(${150 + a * 30 | 0},${152 + a * 30 | 0},${148 + a * 30 | 0})`; c.fillRect(g / 2, 0, p.w - g, p.h - g); }
      c.fillStyle = `rgba(29,32,34,${(luz + a * 0.08).toFixed(3)})`; c.fillRect(0, 0, p.w + 0.004, p.h + 0.004);
    }
    c.restore(); c.globalAlpha = 1;
  };
  const tapa = etapa < 3.9 || !j.techo;
  if (tapa) {
    // La pared que ya estaba se ve lisa y más oscura: no lleva block nuevo
    if (j.pegado === 'largo') poli(c, [P(0, G, 0), P(L, G, 0), P(L, G, j.alto + s), P(0, G, j.alto + s)], '#8E8A80'); if (j.pegado === 'ancho') poli(c, [P(G, 0, 0), P(G, A, 0), P(G, A, j.alto), P(G, 0, j.alto + s)], '#9A968B');
    cara(ps.c, 1, 1, [0, G], 0.3, true); cara(ps.d, -1, 1, [G, G], 0.18, true);
  }
  // Coronas de las paredes a la altura que van
  const alto = q => Math.min(q, Math.max(0, Math.floor(sube - 1.4)) * 0.2), at = y => j.alto + s * (1 - y / A);
  if (sube > 1.5 && tapa) for (const [x1, y1, x2, y2] of [[0, 0, L, G], [0, G, G, A]]) poli(c, [P(x1, y1, alto(at(y1))), P(x2, y1, alto(at(y1))), P(x2, y2, alto(at(y2))), P(x1, y2, alto(at(y2)))], '#C9CBC5');
  cara(ps.b.map(p => ({ ...p })), -1, 1, [L, G], 0.2); cara(ps.a, 1, 1, [0, A], 0);
  if (sube > 1.5 && tapa) for (const [x1, y1, x2, y2] of [[L - G, 0, L, A], [0, A - G, L, A]]) poli(c, [P(x1, y1, alto(at(y1))), P(x2, y1, alto(at(y1))), P(x2, y2, alto(at(y2))), P(x1, y2, alto(at(y2)))], '#D4D6D0');
  // Repello: una capa clara que avanza sobre los blocks
  if (j.repello && etapa > 2) { const k = sua(lim(etapa - 2));
    if (tapa) { poli(c, [P(0, G, 0.05), P(L * k, G, 0.05), P(L * k, G, at(0)), P(0, G, at(0))], '#C9C2B2'); poli(c, [P(G, G, 0.05), P(G, G + (A - G) * k, 0.05), P(G, G + (A - G) * k, at(G + (A - G) * k)), P(G, G, at(G))], '#D8D1C1'); if (j.piso) poli(c, [P(G, G, 0.02), P(L - G, G, 0.02), P(L - G, G + 0.02, 0.02), P(G, G + 0.02, 0.02)], '#A9A394'); }
    poli(c, [P(0, A), P(L * k, A), P(L * k, A, j.alto), P(0, A, j.alto)], '#EFE7D6'); poli(c, [P(L, A), P(L, A - A * k), P(L, A - A * k, at(A - A * k)), P(L, A, j.alto)], '#D3CAB7');
    if (tapa) for (const [x1, y1, x2, y2] of [[L - G, 0, L, A], [0, A - G, L, A]]) poli(c, [P(x1, y1, at(y1)), P(x2, y1, at(y1)), P(x2, y2, at(y2)), P(x1, y2, at(y2))], '#F6F0E3'); }
  // Cimiento, columnas y soleras: con línea punteada mientras las medidas sean de ejemplo
  if (op.est) {
    const E = op.est, k = lim(etapa - 1), pieza = (p, q, f) => { const ej = q.ej; poli(c, p, ej ? 'rgba(243,243,239,.7)' : f); c.lineWidth = 1.2; c.strokeStyle = ej ? '#4C5254' : '#7F8581'; c.setLineDash(ej ? [4, 3] : []); c.stroke(); c.setLineDash([]); };
    // Antes de levantar las paredes se ve el cimiento completo, con el hierro de las columnas ya parado
    if (op.base) {
      const w = (E.cimiento?.a || 40) / 200, m = G / 2, vuelta = q => [P(m - q, m - q, 0), P(L - m + q, m - q, 0), P(L - m + q, A - m + q, 0), P(m - q, A - m + q, 0)]; c.beginPath(); for (const pz of [vuelta(w), vuelta(-w).reverse()]) { pz.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.closePath(); }
      const ej = E.cimiento?.ej; c.fillStyle = ej ? 'rgba(243,243,239,.75)' : '#A9ADA7'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = '#4C5254'; c.setLineDash(ej ? [4, 3] : []); c.stroke(); c.setLineDash([]);
      if (E.columna) { const na = entre(L) + 1, nb = entre(A) + 1, en = []; for (let i = 0; i <= na; i++) for (const y of [m, A - m]) en[i % na ? 'push' : 'unshift']([m + (L - G) * i / na, y]); for (let i = 1; i < nb; i++) for (const x of [m, L - m]) en.push([x, m + (A - G) * i / nb]);
        c.strokeStyle = '#7A4A32'; c.lineWidth = Math.max(1, e * 0.022); for (const [x, y] of en.slice(0, Math.max(4, E.columna.piezas))) { for (const [a, b] of [[-0.05, -0.05], [0.05, -0.05], [-0.05, 0.05], [0.05, 0.05]]) { c.beginPath(); c.moveTo(...P(x + a, y + b, 0)); c.lineTo(...P(x + a, y + b, at(y))); c.stroke(); } for (let z = 0.3; z < at(y); z += 0.3) { c.beginPath(); [[-0.05, -0.05], [0.05, -0.05], [0.05, 0.05], [-0.05, 0.05], [-0.05, -0.05]].forEach(([a, b], i) => (i ? c.lineTo(...P(x + a, y + b, z)) : c.moveTo(...P(x + a, y + b, z)))); c.stroke(); } } }
      return;
    }
    if (E.cimiento && etapa > 0) { const o1 = Math.max(0.08, (E.cimiento.a / 100 - G) / 2); pieza([P(-o1, A, 0), P(L, A, 0), P(L, -o1, 0), P(L + o1, -o1, 0), P(L + o1, A + o1, 0), P(-o1, A + o1, 0)], E.cimiento, '#A9ADA7'); }
    if (!j.repello || etapa < 2.4) {
      const an = (E.columna?.a || 15) / 100, libres = (lado, largo, vs) => { const n = E.columna.piezas <= 4 ? 0 : Math.max(0, entre(lado)), o = [0, largo - an]; for (let i = 1; i <= n; i++) { let x = largo * i / (n + 1) - an / 2; const v = vs.find(v => x < v.x + v.ancho && x + an > v.x); if (v) x = x + an / 2 < v.x + v.ancho / 2 ? v.x - an : v.x + v.ancho; if (x > an && x < largo - 2 * an) o.push(x); } return o; };
      if (E.columna && k > 0) { for (const x of libres(L, L, ps.v.a)) { const z = j.alto * k; pieza([P(x, A, 0), P(x + an, A, 0), P(x + an, A, z), P(x, A, z)], E.columna, '#B9BDB7'); }
        for (const y of libres(A, A, ps.v.b.map(v => ({ ...v, x: v.x + G })))) pieza([P(L, y, 0), P(L, y + an, 0), P(L, y + an, at(y + an) * k), P(L, y, at(y) * k)], E.columna, '#9CA19B'); }
      if (E.solera && k >= 1) { const h = E.solera.b / 100; pieza([P(0, A, j.alto - h), P(L, A, j.alto - h), P(L, A, j.alto), P(0, A, j.alto)], E.solera, '#C3C7C1'); pieza([P(L, 0, at(0) - h), P(L, A, j.alto - h), P(L, A, j.alto), P(L, 0, at(0))], E.solera, '#A5AAA4'); }
    }
  }
  // Puertas y ventanas
  const kv = lim(etapa - 1.75) * 4 >= 1; if (kv) for (const [lado, v] of [...ps.v.a.map(v => ['a', v]), ...ps.v.b.map(v => ['b', v])]) {
    const F = lado === 'a' ? (u, z, d = 0) => P(v.x + u, A - d, z) : (u, z, d = 0) => P(L - d, G + v.x + u, z), a = v.ancho, z1 = v.y, z2 = Math.min(j.alto, v.y + v.alto);
    poli(c, [F(0, z1), F(a, z1), F(a, z2), F(0, z2)], '#5A5F60'); const m = 0.05;
    if (v.y === 0) { poli(c, [F(m, 0, 0.05), F(a - m, 0, 0.05), F(a - m, z2 - m, 0.05), F(m, z2 - m, 0.05)], lado === 'a' ? '#2F7F86' : '#276A70'); const [x, y] = F(a * 0.82, z2 * 0.48, 0.05); c.fillStyle = '#F4F1EA'; c.beginPath(); c.arc(x, y, Math.max(1.4, 0.035 * e), 0, 7); c.fill(); }
    else { poli(c, [F(0, z1), F(a, z1), F(a, z2), F(0, z2)], '#F4F1EA'); for (const q of [0, 1]) poli(c, [F(m + q * a / 2, z1 + m, 0.03), F((q + 1) * a / 2 - m / 2, z1 + m, 0.03), F((q + 1) * a / 2 - m / 2, z2 - m, 0.03), F(m + q * a / 2, z2 - m, 0.03)], q ? '#7FB0C2' : '#94C1CF'); }
  }
  if (j.techo && etapa > 3) {
    const u = LAMINAS.ond.util, o2 = ALERO, X0 = -o2, X1 = L + o2, n = Math.ceil((X1 - X0) / u - 1e-6), k = lim(etapa - 3) * (n + 2.5), zt = y => j.alto + 0.1 + s * (1 - y / A);
    for (let i = 0; i < n; i++) {
      const q = lim(k - i); if (!q) continue; const z = (1 - sua(q)) * 0.9, a = X0 + i * u, b = Math.min(X1, a + u); c.globalAlpha = Math.min(1, q * 1.6); const T = (x, y) => P(x, y, zt(y) + z), m = R(i, 5) * 10 | 0;
      const g = c.createLinearGradient(...T(a, -o2), ...T(a, A + o2)); g.addColorStop(0, `rgb(${212 + m},${219 + m},${222 + m})`); g.addColorStop(1, `rgb(${168 + m},${178 + m},${183 + m})`); poli(c, [T(a, -o2), T(b, -o2), T(b, A + o2), T(a, A + o2)], g);
      c.lineWidth = Math.max(0.7, 0.022 * e); for (let x = a, r = 0; x < b - 1e-6; x += u / 9, r++) { c.strokeStyle = r % 2 ? 'rgba(255,255,255,.55)' : 'rgba(29,32,34,.2)'; c.beginPath(); c.moveTo(...T(x, -o2)); c.lineTo(...T(x, A + o2)); c.stroke(); }
      poli(c, [T(a, A + o2), T(b, A + o2), P(b, A + o2, zt(A + o2) + z - 0.05), P(a, A + o2, zt(A + o2) + z - 0.05)], '#8B979C'); if (i === n - 1) poli(c, [T(b, -o2), T(b, A + o2), P(b, A + o2, zt(A + o2) + z - 0.05), P(b, -o2, zt(-o2) + z - 0.05)], '#7A868B');
    } c.globalAlpha = 1;
  }
}
// setTransform reemplaza la escala de la pantalla: se multiplica a mano
let base = 1; export const ponerBase = k => { base = k; };
const matriz = (...m) => m.map(v => v * base);
// Largo: borde de abajo del frente. Ancho: borde de abajo del lado derecho. Alto: la esquina de la derecha.
export const asas = (j, Q) => ({ largo: punto(Q, j.largo * 0.45, j.ancho + 0.35), ancho: punto(Q, j.largo + 0.35, j.ancho * 0.45), alto: punto(Q, j.largo, 0, j.alto * 0.55) });
