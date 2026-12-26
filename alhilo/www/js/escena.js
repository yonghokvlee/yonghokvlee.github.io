// El dibujo de cada trabajo, a escala. Todo es trazo propio en canvas.
import { colocar, laminas, LAMINAS, PIE } from './calculo.js';
const CIELO = '#E9EBE6', TINTA = '#1D2022', HILO = '#FF4A1C', JUNTA = '#DAD8CE', MADERA = '#B08A5B', MADERA2 = '#8E6C42', TIERRA = '#C2623C';
const ruido = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const gris = (n, k = 0) => { const c = 150 + Math.round(n * 30) + k; return `rgb(${c},${c + 3},${c - 1})`; };
// Fotos de Blender (arte/frente.py). Hasta que cargan se dibuja con trazos.
let caras = null, herr = null;
export function cargar(url, alListo) { [caras, herr] = ['caras', 'herramienta'].map(n => { const i = new Image(); i.onload = () => { clave = ''; alListo(); }; i.src = url(n); return i; }); }
export const carasDe = () => caras;
let grano;
function patron(ctx) {
  if (!grano) {
    grano = document.createElement('canvas'); grano.width = grano.height = 180; const g = grano.getContext('2d');
    for (let i = 0; i < 2600; i++) { g.fillStyle = ruido(i, 5) > 0.45 ? 'rgba(29,32,34,.16)' : 'rgba(255,255,255,.22)'; const r = ruido(i, 3) * 1.3 + 0.3; g.fillRect(ruido(i, 1) * 180, ruido(i, 2) * 180, r, r); }
  }
  return ctx.createPattern(grano, 'repeat');
}
const suave = x => 1 - (1 - x) ** 3, lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const poli = (c, pts, relleno, linea) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); if (relleno) { c.fillStyle = relleno; c.fill(); } if (linea) { c.strokeStyle = linea; c.lineWidth = 1; c.stroke(); } };

export function encuadre(t, W, H, chico) {
  const mx = chico ? 26 : 76, my = chico ? 26 : 66, mp = chico ? 14 : 84;
  if (t.tipo === 'pared' || t.tipo === 'repello') {
    const e = Math.min((W - mx) / t.largo, (H - my) / t.alto, 120);
    return { e, x0: Math.max(chico ? 14 : 34, (W - t.largo * e) / 2 - (chico ? 0 : 8)), y0: H - (chico ? 12 : 32) };
  }
  if (t.tipo === 'piso' || t.tipo === 'ceramica' || t.tipo === 'techo') {
    const cx = 0.866, cy = 0.5, e = Math.min((W - (chico ? 14 : 76)) / ((t.largo + t.ancho) * cx), (H - mp) / ((t.largo + t.ancho) * cy), 90);
    const w = (t.largo + t.ancho) * cx * e, h = (t.largo + t.ancho) * cy * e;
    return { e, x0: (W - w) / 2 + t.ancho * cx * e, y0: (H - h) / 2 + 4 };
  }
  return { e: 1, x0: 0, y0: 0 };
}
export const asa = (t, q) => t.tipo === 'pared' || t.tipo === 'repello' ? [q.x0 + t.largo * q.e, q.y0 - t.alto * q.e]
  : t.tipo === 'columna' ? null : [q.x0 + t.largo * 0.866 * q.e, q.y0 + t.largo * 0.5 * q.e - (t.tipo === 'techo' ? Math.min(0.22 * t.ancho * q.e, 26) : 0)];

// Cuando el hilo vibra solo se mueve el hilo: lo demás se dibuja una vez y se copia.
let capa = null, clave = '', hilos = null;
export const olvidar = () => { clave = ''; };
export function dibujar(c, W, H, t, q, s) {
  if (s.prog < 1 || s.mudo) return escena(c, W, H, t, q, s);
  const k = JSON.stringify([c.canvas.width, c.canvas.height, t, q]);
  if (k !== clave) {
    capa ??= document.createElement('canvas'); capa.width = c.canvas.width; capa.height = c.canvas.height; const g = capa.getContext('2d'); g.setTransform(c.getTransform());
    anotar = hilos = []; escena(g, W, H, t, q, { ...s, vibra: 0 }); anotar = null; clave = k;
  }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(capa, 0, 0); c.restore(); c.lineCap = 'round';
  for (const h of hilos) cuerda(c, ...h, s);
}
let anotar = null;
function escena(c, W, H, t, q, s) {
  mudo = !!s.mudo; c.fillStyle = CIELO; c.fillRect(0, 0, W, H); c.lineJoin = c.lineCap = 'round';
  ({ pared, repello: pared, piso, ceramica: piso, columna, techo })[t.tipo](c, W, H, t, q, s);
}
const cuerda = (c, x1, y1, x2, y2, s) => {
  if (anotar) { anotar.push([x1, y1, x2, y2]); return; }
  const v = s.vibra ? Math.sin(s.vibra * 42) * 7 * Math.exp(-s.vibra * 5) : 0;
  c.strokeStyle = HILO; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + v, x2, y2); c.stroke();
};
let mudo = false;
const cota = (c, txt, x, y, ang = 0) => {
  if (mudo) return;
  c.save(); c.translate(x, y); c.rotate(ang); c.font = '700 15px "Hanken Grotesk",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const w = c.measureText(txt).width + 12; c.fillStyle = CIELO; c.fillRect(-w / 2, -10, w, 20); c.fillStyle = TINTA; c.fillText(txt, 0, 1); c.restore();
};
const mt = n => (+n).toFixed(2) + ' m';

function pared(c, W, H, t, { e, x0, y0 }, s) {
  const X = x => x0 + x * e, Y = y => y0 - y * e, vanos = t.vanos || [], top = Y(t.alto);
  c.fillStyle = TIERRA; c.fillRect(0, y0, W, H - y0); c.fillStyle = 'rgba(29,32,34,.28)'; c.fillRect(X(0) - 6, y0, t.largo * e + 22, 4);
  for (let i = 0; i < W / 5; i++) { c.fillStyle = ruido(i, 6) > 0.5 ? 'rgba(255,255,255,.16)' : 'rgba(29,32,34,.2)'; c.fillRect(ruido(i, 7) * W, y0 + 5 + ruido(i, 8) * (H - y0 - 6), 1 + ruido(i, 9) * 3, 1.5); }
  const pz = colocar(t.largo, t.alto, vanos), n = pz.length, gap = Math.max(0.5, 0.01 * e), hecho = s.prog * (n + 14);
  pz.forEach((p, i) => {
    const k = suave(lim((hecho - i) / 14)); if (k <= 0) return;
    const x = X(p.x), y = Y(p.y + p.h) - (1 - k) * 22, w = p.w * e, h = p.h * e; c.globalAlpha = k;
    c.fillStyle = JUNTA; c.fillRect(x, y, w + 0.4, h + 0.4);
    const a = x + gap / 2, b = y + gap, w2 = Math.max(1, w - gap), h2 = Math.max(1, h - gap);
    const azar = ruido(Math.round(p.x * 100), p.hilada);
    if (caras?.naturalWidth && e > 14) { c.drawImage(caras, 0, 76 * Math.floor(azar * 3.99), Math.max(20, 156 * Math.min(1, p.w / 0.4)), Math.max(10, 76 * Math.min(1, p.h / 0.2)), a, b, w2, h2); c.fillStyle = `rgba(${azar > 0.5 ? '255,250,240' : '29,32,34'},${(Math.abs(azar - 0.5) * 0.24).toFixed(3)})`; c.fillRect(a, b, w2, h2); }
    else { c.fillStyle = gris(azar); c.fillRect(a, b, w2, h2); }
    if (e > 24 && !caras?.naturalWidth) { c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(a, b, w2, 1); c.fillStyle = 'rgba(29,32,34,.2)'; c.fillRect(a, b + h2 - 1.2, w2, 1.2); }
  });
  c.globalAlpha = 1;
  if (s.prog >= 1 && e > 18 && !caras?.naturalWidth) { c.save(); c.beginPath(); pz.forEach(p => c.rect(X(p.x), Y(p.y + p.h), p.w * e, p.h * e)); c.clip(); c.fillStyle = patron(c); c.fillRect(X(0), top, t.largo * e, t.alto * e); c.restore(); }
  if (t.tipo === 'repello') {
    const f = X(0) + t.largo * e * 0.74 * suave(s.prog); c.beginPath(); c.moveTo(X(0), y0); c.lineTo(X(0), top); c.lineTo(f, top);
    const pasos = 9; for (let i = 1; i <= pasos; i++) { const y = top + (y0 - top) * i / pasos; c.quadraticCurveTo(f + (ruido(i, 9) - 0.35) * 46, y - (y0 - top) / pasos / 2, f + (ruido(i, 4) - 0.5) * 26, y); }
    c.closePath(); c.fillStyle = '#E4E3DC'; c.fill(); c.save(); c.clip(); c.lineWidth = 9;
    for (let i = 0; i < 26; i++) { const a = X(0) + ruido(i, 1) * (f - X(0)), b = top + ruido(i, 2) * (y0 - top); c.strokeStyle = i % 2 ? 'rgba(255,255,255,.35)' : 'rgba(29,32,34,.035)'; c.beginPath(); c.arc(a, b + 40, 52, 3.7, 5.3); c.stroke(); } c.restore();
  }
  if (s.prog >= 1) for (const v of vanos) {
    const x = X(v.x), y = Y(Math.min(t.alto, v.y + v.alto)), w = v.ancho * e, h = Math.min(v.alto, t.alto - v.y) * e; if (h <= 0) continue;
    c.fillStyle = CIELO; c.fillRect(x, y, w, h); c.strokeStyle = TINTA; c.lineWidth = 2; c.strokeRect(x, y, w, h);
    c.lineWidth = 1.3; c.beginPath(); if (v.y > 0) { c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); } else { c.moveTo(x + w, y); c.lineTo(x + w * 0.35, y + h * 0.07); c.lineTo(x + w * 0.35, y + h * 1.0); } c.stroke();
  }
  if (t.largo * e > 150 && t.alto > 1) { // donde no tapen una puerta
    const libre = [0.12, 0.7, 0.45, 0.3, 0.55].map(f => t.largo * f).find(x => x + 1.05 < t.largo && vanos.every(v => v.y > 1.3 || x > v.x + v.ancho || x + 1.05 < v.x));
    if (libre !== undefined) herramientas(c, X(libre), y0, e);
  }
  const xi = X(0) - 13, xd = X(t.largo) + 13, y = top - 3;
  c.strokeStyle = MADERA2; c.lineWidth = 4; for (const x of [xi, xd]) { c.beginPath(); c.moveTo(x, y0 + 3); c.lineTo(x, y - 9); c.stroke(); }
  cuerda(c, xi, y, xd, y, s); cota(c, mt(t.largo), X(t.largo / 2), Math.max(12, y - 15)); cota(c, mt(t.alto), Math.max(12, xi - 12), (y0 + top) / 2, -Math.PI / 2);
}
// Cubeta de 37 cm y pala de 1.45 m: dan la escala de la pared
function herramientas(c, x, y, e) {
  if (herr?.naturalWidth) { c.drawImage(herr, x - 0.2 * e, y - 1.4 * e, 1.4 * e, 1.4 * e); return; }
  const p = (a, b) => [x + a * e, y - b * e];
  c.strokeStyle = MADERA; c.lineWidth = Math.max(2, 0.04 * e); c.beginPath(); c.moveTo(...p(0.34, 0.28)); c.lineTo(...p(0.13, 1.36)); c.stroke();
  c.strokeStyle = TINTA; c.lineWidth = Math.max(2, 0.045 * e); c.beginPath(); c.moveTo(...p(0.07, 1.37)); c.lineTo(...p(0.2, 1.4)); c.stroke();
  poli(c, [p(0.24, 0.34), p(0.47, 0.38), p(0.5, 0.12), p(0.42, 0.0), p(0.3, 0.09)], '#4A5052');
  poli(c, [p(0.58, 0.37), p(0.92, 0.37), p(0.87, 0), p(0.63, 0)], '#F1F1EC', TINTA);
  poli(c, [p(0.6, 0.27), p(0.905, 0.27), p(0.897, 0.21), p(0.608, 0.21)], HILO);
  c.strokeStyle = TINTA; c.lineWidth = 1.2; c.beginPath(); c.moveTo(...p(0.58, 0.36)); c.quadraticCurveTo(...p(0.75, 0.16), ...p(0.92, 0.36)); c.stroke();
}
function piso(c, W, H, t, { e, x0, y0 }, s) {
  const P = (x, y, z = 0) => [x0 + (x - y) * 0.866 * e, y0 + (x + y) * 0.5 * e - z * e], L = t.largo, A = t.ancho, es = t.tipo === 'piso';
  const g = es ? Math.max(t.grueso / 100, 7 / e) : 5 / e, k = suave(s.prog);
  poli(c, [P(-0.12, -0.12), P(L + 0.12, -0.12), P(L + 0.12, A + 0.12), P(-0.12, A + 0.12)], es ? TIERRA : '#A5A9A5');
  if (es) {
    const corte = t.varilla && t.cada ? 0.62 : 1, lx = Math.max(0.02, L * corte * k);
    if (t.varilla && t.cada) {
      c.strokeStyle = '#5B3A2A'; c.lineWidth = Math.max(1.2, 0.02 * e); c.beginPath(); const paso = Math.max(t.cada / 100, 5 / e);
      for (let y = 0; y <= A + 1e-6; y += paso) { c.moveTo(...P(0, y, g / 2)); c.lineTo(...P(L, y, g / 2)); }
      for (let x = 0; x <= L + 1e-6; x += paso) { c.moveTo(...P(x, 0, g / 2)); c.lineTo(...P(x, A, g / 2)); } c.stroke();
    }
    poli(c, [P(0, A, g), P(lx, A, g), P(lx, A), P(0, A)], '#8F9490'); poli(c, [P(lx, 0, g), P(lx, A, g), P(lx, A), P(lx, 0)], '#7C817D');
    for (let i = 0; i < 150; i++) { const u = ruido(i, 1), z = ruido(i, 2) * g * 0.86 + g * 0.07, [x, y] = i % 2 ? P(u * lx, A, z) : P(lx, u * A, z); c.fillStyle = ruido(i, 3) > 0.5 ? '#B9BDB8' : '#5E6361'; c.beginPath(); c.arc(x, y, 0.8 + ruido(i, 4) * 1.4, 0, 7); c.fill(); }
    const cara = [P(0, 0, g), P(lx, 0, g), P(lx, A, g), P(0, A, g)]; poli(c, cara, '#B4B8B3'); poli(c, cara, patron(c));
    c.strokeStyle = MADERA; c.lineWidth = Math.max(4, g * e * 0.75); c.beginPath(); c.moveTo(...P(0, 0, g * 0.6)); c.lineTo(...P(L, 0, g * 0.6)); c.moveTo(...P(0, 0, g * 0.6)); c.lineTo(...P(0, A, g * 0.6)); c.stroke();
  } else {
    const u = t.pieza / 100, nx = Math.ceil(L / u - 1e-6), ny = Math.ceil(A / u - 1e-6), tot = nx + ny, j = Math.min(0.012, u * 0.05);
    for (let a = 0; a < nx; a++) for (let b = 0; b < ny; b++) {
      const q = lim(s.prog * (tot + 4) - a - b); if (!q) continue; c.globalAlpha = q;
      const x2 = Math.min(L, (a + 1) * u) - j, y2 = Math.min(A, (b + 1) * u) - j, z = g + (1 - q) * 0.25, corte = (a + 1) * u > L + 0.01 || (b + 1) * u > A + 0.01, m = ruido(a, b + 3);
      poli(c, [P(a * u, b * u, z), P(x2, b * u, z), P(x2, y2, z), P(a * u, y2, z)], corte ? '#CFC8B8' : `rgb(${232 + m * 12 | 0},${229 + m * 12 | 0},${219 + m * 12 | 0})`);
    } c.globalAlpha = 1;
  }
  const alto = g + 6 / e; cuerda(c, ...P(0, 0, alto), ...P(L, 0, alto), s); cuerda(c, ...P(L, 0, alto), ...P(L, A, alto), s);
  const a = P(L / 2, 0, alto), b = P(L, A / 2, alto); cota(c, mt(L), a[0] + 14, a[1] - 15, Math.PI / 6); cota(c, mt(A), b[0] + 15, b[1] + 15, -Math.PI / 6);
}
// Láminas sobre costaneras, con la caída hacia el frente
function techo(c, W, H, t, { e, x0, y0 }, s) {
  const L = t.largo, A = t.ancho, sube = Math.min(0.22 * A, 26 / e), P = (x, y, z = 0) => [x0 + (x - y) * 0.866 * e, y0 + (x + y) * 0.5 * e - (z + sube * (1 - y / A)) * e];
  const u = LAMINAS[t.lamina].util, n = Math.ceil(L / u - 1e-6), k = s.prog * (n + 3), sep = t.cada / 100;
  c.strokeStyle = MADERA2; c.lineWidth = Math.max(3, 0.08 * e); for (let i = 0, m = Math.ceil(A / sep - 1e-6); i <= m; i++) { const y = A * i / m; c.beginPath(); c.moveTo(...P(-0.1, y, -0.05)); c.lineTo(...P(L + 0.1, y, -0.05)); c.stroke(); }
  for (let i = 0; i < n; i++) {
    const q = suave(lim(k - i)); if (!q) continue; const a = i * u, b = Math.min(L, a + u), z = (1 - q) * 0.5, m = ruido(i, 2) * 12 | 0; c.globalAlpha = q;
    poli(c, [P(a, 0, z), P(b, 0, z), P(b, A, z), P(a, A, z)], `rgb(${186 + m},${194 + m},${196 + m})`);
    c.lineWidth = 1; for (let x = a, j = 0; x < b; x += u / 7, j++) { c.strokeStyle = j % 2 ? 'rgba(255,255,255,.75)' : 'rgba(29,32,34,.28)'; c.beginPath(); c.moveTo(...P(x, 0, z)); c.lineTo(...P(x, A, z)); c.stroke(); }
    c.strokeStyle = 'rgba(29,32,34,.6)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(...P(a, 0, z)); c.lineTo(...P(a, A, z)); c.stroke();
    let y = 0; for (const p of laminas(A).slice(0, -1)) { y += p * PIE - 0.2; c.beginPath(); c.moveTo(...P(a, Math.min(A, y), z)); c.lineTo(...P(b, Math.min(A, y), z)); c.stroke(); }
  }
  c.globalAlpha = 1; cuerda(c, ...P(0, 0, 0.05), ...P(L, 0, 0.05), s); cuerda(c, ...P(L, 0, 0.05), ...P(L, A, 0.05), s);
  const a = P(L / 2, 0), b = P(L, A / 2); cota(c, mt(L), a[0] + 14, a[1] - 17, Math.PI / 6); cota(c, mt(A), b[0] + 17, b[1] + 15, -0.45);
}
function columna(c, W, H, t, q, s) {
  // Un tramo de 1.10 m: colado a la izquierda, armado a la vista a la derecha
  const de = (t.que || 'columna') === 'columna', L = de ? 0.9 : 1.1, a = t.a / 100, b = t.b / 100, e = de ? Math.min((W - 80) / ((a + b) * 0.866), (H - 56) / ((a + b) * 0.5 + L), 330) : Math.min((W - (mudo ? 14 : 60)) / ((L + a) * 0.866), (H - (mudo ? 12 : 74)) / ((L + a) * 0.5 + b), 330);
  const x0 = de ? W / 2 - (b - a) * 0.433 * e : (W - (L + a) * 0.866 * e) / 2 + a * 0.866 * e, y0 = de ? (H - ((a + b) * 0.5 + L) * e) / 2 + L * e - 8 : (H - ((L + a) * 0.5 + b) * e) / 2 + b * e;
  // La columna va parada; la solera y el cimiento, acostados
  const P = (x, y, z) => (de ? [x0 + (z - y) * 0.866 * e, y0 + (z + y) * 0.5 * e - x * e] : [x0 + (x - y) * 0.866 * e, y0 + (x + y) * 0.5 * e - z * e]), k = suave(s.prog), hay = t.varilla && t.varillas, lx = Math.max(0.01, L * (hay || t.estribo ? 0.45 : 0.8) * k);
  poli(c, [P(-0.03, -0.03, 0), P(L + 0.03, -0.03, 0), P(L + 0.03, a + 0.03, 0), P(-0.03, a + 0.03, 0)], MADERA); poli(c, [P(0, -0.02, 0), P(L, -0.02, 0), P(L, -0.02, b), P(0, -0.02, b)], '#C29C6C', MADERA2);
  const r = 0.03, y1 = Math.min(r, a / 3), y2 = a - y1, z1 = Math.min(r, b / 3), z2 = b - z1, recto = t.que === 'cimiento' && t.forma !== 'cerrado'; // el armado recto va en una sola cama
  if (t.estribo && t.cada) { c.strokeStyle = '#6E4632'; c.lineWidth = Math.max(1.6, 0.007 * e); for (let x = 0.04; x < L; x += Math.max(0.03, t.cada / 100)) { c.beginPath(); (recto ? [[y1, z1], [y2, z1]] : [[y1, z1], [y2, z1], [y2, z2], [y1, z2], [y1, z1]]).forEach(([y, z], i) => i ? c.lineTo(...P(x, y, z)) : c.moveTo(...P(x, y, z))); c.stroke(); } }
  if (hay) {
    c.strokeStyle = '#4E2F21'; c.lineWidth = Math.max(2.4, { v2: 6, v3: 9.5, v4: 12.7, v5: 15.9, v6: 19 }[t.varilla] / 1000 * e); const v = t.varillas, esq = [[y1, z1], [y2, z1], [y1, z2], [y2, z2]], pos = [];
    for (let i = 0; i < v; i++) pos.push(recto ? [v > 1 ? y1 + (y2 - y1) * i / (v - 1) : a / 2, z1] : i < 4 ? esq[i] : [i % 2 ? y1 : y2, z1 + (z2 - z1) * (Math.floor((i - 4) / 2) + 1) / (Math.ceil((v - 4) / 2) + 1)]);
    for (const [y, z] of pos) { c.beginPath(); c.moveTo(...P(0, y, z)); c.lineTo(...P(L, y, z)); c.stroke(); }
  }
  poli(c, [P(0, a, b), P(lx, a, b), P(lx, a, 0), P(0, a, 0)], '#979C98'); poli(c, [P(0, a, b), P(lx, a, b), P(lx, a, 0), P(0, a, 0)], patron(c));
  poli(c, [P(lx, 0, b), P(lx, a, b), P(lx, a, 0), P(lx, 0, 0)], '#7E837F'); poli(c, [P(0, 0, b), P(lx, 0, b), P(lx, a, b), P(0, a, b)], '#B7BBB6');
  for (let i = 0; i < 46; i++) { const [x, y] = P(lx, a * (0.06 + ruido(i, 1) * 0.88), b * (0.05 + ruido(i, 2) * 0.9)); c.fillStyle = ruido(i, 3) > 0.5 ? '#BCC0BB' : '#575C5A'; c.beginPath(); c.arc(x, y, 1 + ruido(i, 4) * 2.4, 0, 7); c.fill(); }
  if (de) { const m = P(0, a / 2, b), n = P(0, a, b / 2); cota(c, `${t.a} cm`, m[0] + 24, m[1] + 15); cota(c, `${t.b} cm`, n[0] - 24, n[1] + 15); return; }
  const m = P(0, a / 2, b), n = P(0, a, b / 2); cota(c, `${t.a} cm`, m[0] - 6, m[1] - 17, -Math.PI / 6); cota(c, `${t.b} cm`, Math.max(14, n[0] - 15), n[1], -Math.PI / 2);
}
