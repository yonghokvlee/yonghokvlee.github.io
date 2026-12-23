// La canasta del mercado: se juntan frutas iguales y se entregan a los vecinos. Dibujo, sonido y dedo; las reglas están en canasta-reglas.js.
import { ANCHO, R, CHILE, PINATA, RAYA, DIAS, radio, abre, suelta, entrega, quiere, paso } from './canasta-reglas.js';
import { ESTAMPAS } from './estampas.js';
import { marimba, golpe, NOTAS } from './marimba.js';
const T = {
  es: { dia: n => `Día ${n}`, otra: 'Otra vez', chile: ['El chile no se junta con nada.', 'Junte frutas a la par y revienta.'], pinata: ['Junte frutas a la par de la piñata', 'tres veces y se rompe.'], frutas: ['Nance', 'Jocote', 'Limón', 'Mandarina', 'Manzana', 'Mango', 'Coco', 'Piña', 'Melón', 'Sandía'] },
  en: { dia: n => `Day ${n}`, otra: 'Try again', chile: ['Chiles never match.', 'Merge fruit beside one to pop it.'], pinata: ['Merge fruit beside the piñata', 'three times to break it.'], frutas: ['Cherry', 'Plum', 'Lime', 'Orange', 'Apple', 'Mango', 'Coconut', 'Pineapple', 'Melon', 'Watermelon'] },
  ko: { dia: n => `${n}일째`, otra: '다시 하기', chile: ['고추는 합쳐지지 않아요.', '바로 옆에서 과일을 합치면 터져요.'], pinata: ['피냐타 옆에서 과일을', '세 번 합치면 깨져요.'], frutas: ['살구', '자두', '라임', '귤', '사과', '망고', '코코넛', '파인애플', '멜론', '수박'] },
}, X = T[(navigator.language || 'es').slice(0, 2)] || T.es;
const c = document.getElementById('c'), g = c.getContext('2d'), bt = document.getElementById('b'), D = Math.min(2, devicePixelRatio || 1);
let W, H, E, X0, Y0, CALLE, Z; // E: escala; (X0, Y0): esquina de abajo de la canasta; CALLE: suelo donde esperan los vecinos
const mez = (a, b, t) => '#' + [1, 3, 5].map(j => Math.round(parseInt(a.slice(j, j + 2), 16) * (1 - t) + parseInt(b.slice(j, j + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const lienzo = (w, h) => { const k = document.createElement('canvas'); k.width = Math.ceil(w); k.height = Math.ceil(h); return [k, k.getContext('2d')]; };
const hebra = (q, x0, y0, x1, y1, col, w) => { q.strokeStyle = col; q.lineWidth = w; q.beginPath(); q.moveTo(x0, y0); q.lineTo(x1, y1); q.stroke(); };
const COLOR = [['#F7C53A', '#D4891A'], ['#D83A30', '#8E1D1C'], ['#7DBB3F', '#3F7A24'], ['#FA9A2A', '#D06A10'], ['#E5394C', '#96182E'], ['#EFD84A', '#7FA02F'], ['#B9794A', '#5B3018'], ['#F6CB38', '#B87C12'], ['#B5D37A', '#6A9A40'], ['#3B8B49', '#185026']];

// ---------- frutas bordadas en satín, una sola vez por tamaño ----------
let FR = {};
function borda(k) {
  const r = radio(k) * E, s = r * 2.5 + 10, [cv, q] = lienzo(s * D, s * D); q.scale(D, D); q.translate(s / 2, s / 2); q.lineCap = 'round'; const al = mulberry(k * 7 + 3);
  if (k === CHILE) { const p = new Path2D(`M${-r} ${-r * .55}C${-r * .3} ${-r * 1.15} ${r * .9} ${-r * .7} ${r * .95} ${r * .85}C${r * .4} ${r * .5} ${-r * .5} ${r * .75} ${-r} ${-r * .55}z`); q.save(); q.clip(p); for (let y = -r * 1.2; y < r; y += 1.9) for (let x = -r + (y * 5 % 7); x < r; x += 8) hebra(q, x, y, x + 7, y + 1.6, mez('#E8452E', '#9B1C14', Math.min(1, Math.max(0, (x + y) / r * .4 + .35 + al() * .15))), 1.9); q.restore(); q.strokeStyle = '#5E120D'; q.lineWidth = 1.2; q.stroke(p); for (let i = 0; i < 4; i++) hebra(q, -r * .92, -r * .55 + i, -r * 1.12, -r * .98 + i, i % 2 ? '#33804D' : '#1E5A41', 2.4); return { cv, s }; }
  if (k === PINATA) { // estrella de papel de china
    const punta = (n, a) => { const u = a - .36, v = a + .36; return new Path2D(`M${Math.cos(u) * r * .6} ${Math.sin(u) * r * .6}L${Math.cos(a) * r * 1.14} ${Math.sin(a) * r * 1.14}L${Math.cos(v) * r * .6} ${Math.sin(v) * r * .6}z`); }, C = ['#D2452A', '#F0B02B', '#24568F', '#33804D', '#E3638A', '#F0B02B', '#4A98C7'];
    for (let n = 0; n < 7; n++) { const a = n * Math.PI * 2 / 7 - Math.PI / 2, p = punta(n, a); q.save(); q.clip(p); for (let u = r * .5; u < r * 1.15; u += 2.3) { const x = Math.cos(a) * u, y = Math.sin(a) * u, w = r * .34; hebra(q, x - Math.sin(a) * w, y + Math.cos(a) * w, x + Math.sin(a) * w, y - Math.cos(a) * w, mez(C[n], '#FFFFFF', al() * .2), 2.1); } q.restore(); q.strokeStyle = 'rgba(56,36,31,.45)'; q.lineWidth = 1; q.stroke(p); }
    for (let v = 5; v > 0; v--) for (let a = 0; a < 6.283; a += 2.4 / (r * .13 * v)) { const u = r * .13 * v; hebra(q, Math.cos(a) * u, Math.sin(a) * u, Math.cos(a + .14) * (u - r * .11), Math.sin(a + .14) * (u - r * .11), mez(['#FFF1D6', '#D2452A', '#F0B02B', '#33804D', '#E3638A', '#24568F'][v], '#FFFFFF', al() * .15), 2.3); }
    return { cv, s };
  }
  const [cl, os] = COLOR[k], forma = new Path2D(); // cada fruta con su silueta; la física sigue siendo redonda
  for (let i = 0; i <= 72; i++) { const a = i / 72 * Math.PI * 2 - Math.PI / 2, arr = Math.max(0, -Math.sin(a)), aba = Math.max(0, Math.sin(a)); let u = 1; if (k === 4) u = 1.01 - .13 * Math.exp(-((Math.abs(Math.cos(a)) / .28) ** 2)) * (arr > .5) - .05 * Math.exp(-((Math.cos(a) / .2) ** 2)) * (aba > .5); if (k === 2) u = 1 + .09 * Math.exp(-((Math.sin(a) / .22) ** 2)); if (k === 5) u = 1 + .1 * Math.cos(2 * (a - .9)); if (k === 1) u = 1 + .03 * Math.cos(2 * a); const x = Math.cos(a) * r * u, y = Math.sin(a) * r * u; i ? forma.lineTo(x, y) : forma.moveTo(x, y); }
  q.save(); q.clip(forma); q.fillStyle = os; q.fillRect(-s / 2, -s / 2, s, s); const p = 2, largo = Math.max(7, r * .26);
  for (let y = -r * 1.1, fila = 0; y < r * 1.1; y += p, fila++) for (let x = -r * 1.15 + (fila * 3.7 % largo); x < r * 1.15; x += largo) {
    const mx = x + largo / 2, d = Math.hypot(mx + r * .32, y + r * .38) / (r * 1.65); let col = mez(cl, os, Math.min(1, Math.max(0, d - .12) * 1.1));
    if (k === 9) { const b = Math.sin(mx / Math.sqrt(Math.max(.12, 1 - (y / r) ** 2)) / r * 6.4 + Math.sin(y / r * 7) * .5); if (b > .2) col = mez('#A9D368', '#3F7A24', Math.min(.75, d)); }
    if (k === 8 && (Math.abs(Math.sin(mx / Math.sqrt(Math.max(.12, 1 - (y / r) ** 2)) / r * 5)) < .16)) col = mez(col, '#FBF5DC', .55);
    if (k === 7) { const u = (mx + y) / r * 5.2, v = (mx - y) / r * 5.2, e = Math.min(Math.abs(Math.sin(u)), Math.abs(Math.sin(v))); col = e < .3 ? mez(col, '#7A4A10', .5) : mez(col, '#FFF0A8', .12); }
    if (k === 5) col = mez(col, '#D8303A', Math.max(0, Math.min(.85, (mx * .8 - y * .5) / r * .95))); if (k === 4) col = mez(col, '#F7B34A', Math.max(0, Math.min(.5, (mx * .7 + y) / r * .5)));
    hebra(q, x, y, x + largo * .93, y + 1.1, mez(col, '#FFFFFF', al() * .13), p * .98);
  }
  q.restore(); q.strokeStyle = mez(os, '#38241F', .45); q.lineWidth = 1.5; q.stroke(forma);
  const hoja = (x, y, a, l) => { q.save(); q.translate(x, y); q.rotate(a); for (let i = 0; i <= 10; i++) { const u = i / 10, w = Math.sin(u * Math.PI) * l * .3; hebra(q, u * l, -w, u * l + 1.5, w, i % 2 ? '#33804D' : '#256B3E', l / 9); } q.restore(); };
  if (k === 7) for (let n = -3; n <= 3; n++) hoja(n * r * .07, -r * .86, -Math.PI / 2 + n * .3, r * (.5 - Math.abs(n) * .06)); else if (k === 6) for (const [x, y] of [[-.2, -.5], [.2, -.5], [0, -.2]]) { q.fillStyle = '#2E170C'; q.beginPath(); q.ellipse(x * r, y * r, r * .085, r * .11, 0, 0, 7); q.fill(); } else if (k === 9 || k === 8) { hebra(q, 0, -r * .93, r * .05, -r * 1.1, '#5E8C37', Math.max(3, r * .06)); } else { hebra(q, 0, -r * .84, r * .08, -r * 1.12, '#74432B', Math.max(1.8, r * .09)); hoja(r * .06, -r * .95, -.35, r * .6); if (k === 3) hoja(0, -r * .95, Math.PI + .35, r * .5); }
  q.globalAlpha = .55; for (let i = 0; i < 6; i++) hebra(q, -r * .56 + i * r * .035, -r * .46 + i * r * .05, -r * .3 + i * r * .035, -r * .62 + i * r * .05, '#FFFDF5', Math.max(1, r * .035)); return { cv, s };
}
function mulberry(a) { return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const fruta = k => FR[k] ||= borda(k);
function pone(k, x, y, a = 0, sx = 1, sy = sx) { const { cv, s } = fruta(k); g.save(); g.translate(x, y); g.rotate(a); g.scale(sx, sy); g.drawImage(cv, -s / 2, -s / 2, s, s); g.restore(); }

// ---------- la calle ----------
const fotos = {}, foto = k => { if (!fotos[k]) { const i = fotos[k] = new Image(); i.src = globalThis.MANTELITO_FOTOS?.[k] || `estampas/${k}.webp`; i.decode().then(() => { const [s, q] = lienzo(i.width, i.height); q.drawImage(i, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#C98A7C'; q.fillRect(0, 0, s.width, s.height); i.sombra = s; i.ya = true; }, () => { delete fotos[k]; }); } return fotos[k]; };
const VECINOS = [['senora', 'loro', 'senor'], ['perro', 'senora', 'gallina'], ['senor', 'gato', 'senora'], ['pato', 'senor', 'loro'], ['senora', 'perro', 'senor'], ['gallina', 'senora', 'gato'], ['senor', 'loro', 'senora']];
const FONDOS = [['casaCielo', 'naranjo', 'tienda'], ['iglesia', 'cerezo', 'casaRosa'], ['panaderia', 'farol', 'casaMaiz'], ['casaRosa', 'cerezo', 'tienda'], ['tienda', 'cerezo', 'casaCielo'], ['casaMaiz', 'farol', 'panaderia'], ['iglesia', 'naranjo', 'tienda']];
function estampa(k, x, base, alto, f = 1, sx = 1, sy = 1) { // f: 0 solo la sombra del dibujo, 1 bordado
  const i = foto(k), [, , w, h] = ESTAMPAS[k]; if (!i.ya) return; const e = alto / h, an = w * e; g.save(); g.translate(x, base); g.scale(sx, sy); if (f < 1) { g.globalAlpha = .5 * (1 - f); g.drawImage(i.sombra, -an / 2, -alto, an, alto); } if (f > 0) { g.globalAlpha = 1; g.beginPath(); g.rect(-an / 2 - 4, -alto * f - 4, an + 8, alto * f + 8); g.clip(); g.drawImage(i, -an / 2, -alto, an, alto); } g.restore();
}

// ---------- estado ----------
let S; try { S = JSON.parse(localStorage.canasta); } catch { } S = S && S.dia >= 0 ? S : { dia: 0, sabe: 0 };
let q, fase, t0 = 0, ahora = 0, dedo = null, mx = null, listo = 0, hilos = [], letras = [], vuelos = [], sac = 0, tFase = 0, mejor = 3, calma = 0, combo = null;
const guarda = () => { try { localStorage.canasta = JSON.stringify(S); } catch { } };
const px = x => X0 + x * E, py = y => Y0 + y * E;
function empieza() { q = abre(S.dia); q.pide.forEach((p, i) => { p.x = W * [.19, .5, .81][i]; p.f = 0; p.t = 0; }); fase = 'juega'; tFase = ahora; mejor = 3; mx = null; listo = ahora + 250; hilos = []; vuelos = []; combo = null; bt.className = 'no'; }
function mide() {
  W = Math.min(innerWidth, 520); H = innerHeight; c.width = W * D; c.height = H * D; c.style.width = W + 'px'; c.style.height = H + 'px'; c.style.left = (innerWidth - W) / 2 + 'px';
  E = Math.min((W - 40) / ANCHO, (H - 262) / -RAYA); X0 = (W - ANCHO * E) / 2; Y0 = H - (H > 620 ? 66 : 50); CALLE = Math.max(172, py(RAYA) - 88); Z = Math.max(1, Math.min(1.5, (CALLE - 62) / 124, W / 270)); FR = {}; fondo(); if (q) q.pide.forEach((p, i) => { p.x = W * [.19, .5, .81][i]; });
}
let FONDO;
function fondo() { // tela, toldo y canasta: se pintan una vez
  const [cv, f] = lienzo(W * D, H * D); f.scale(D, D); f.fillStyle = '#F3BDB0'; f.fillRect(0, 0, W, H); f.strokeStyle = 'rgba(150,70,55,.11)'; f.lineWidth = .6; f.beginPath(); for (let y = 0; y < H; y += 2.6) { f.moveTo(0, y); f.lineTo(W, y); } for (let x = 0; x < W; x += 2.6) { f.moveTo(x, 0); f.lineTo(x, H); } f.stroke();
  f.lineCap = 'round'; for (let x = 6; x < W; x += 13) hebra(f, x, CALLE + 7 + Math.sin(x) * .6, x + 8, CALLE + 7, '#B5594A', 2.6);
  const n = 9, a = W / n, h = 40; for (let i = 0; i < n; i++) { const col = i % 2 ? '#FFF6E4' : '#C93A2B'; f.fillStyle = col; f.beginPath(); f.moveTo(i * a, 0); f.lineTo((i + 1) * a, 0); f.lineTo((i + 1) * a, h); f.arc((i + .5) * a, h, a / 2, 0, Math.PI); f.closePath(); f.shadowColor = 'rgba(70,20,10,.28)'; f.shadowBlur = 6; f.shadowOffsetY = 3; f.fill(); f.shadowColor = 'transparent'; f.save(); f.clip(); for (let x = i * a + 1; x < (i + 1) * a; x += 2.2) hebra(f, x, 0, x, h + a, mez(col, i % 2 ? '#D9BFA0' : '#7F1D14', Math.abs(Math.sin(x * 7.3)) * .22), 2); f.restore(); }
  if (CALLE - 124 * Z > 118) { const n = 8, a = W / n, C = ['#D2452A', '#F0B02B', '#33804D', '#24568F', '#E3638A']; f.lineCap = 'butt'; for (let i = 0; i < n; i++) { const x = i * a + 5, w = a - 10, y = 72 + Math.sin((i + .5) / n * Math.PI) * 13, h = 30; for (let u = 0; u < w; u += 2) { const z = Math.abs(u - w / 2) / (w / 2), b = h - Math.abs(Math.sin(u / w * Math.PI * 3)) * 5; hebra(f, x + u, y, x + u, y + (z < .5 ? 7 + z * 8 : b), mez(C[i % 5], '#FFFFFF', u % 4 ? .06 : .16), 2.1); if (z < .5) hebra(f, x + u, y + 22 - z * 8, x + u, y + b, C[i % 5], 2.1); } } f.strokeStyle = '#7A4A26'; f.lineWidth = 1.6; f.beginPath(); f.moveTo(0, 71); f.quadraticCurveTo(W / 2, 98, W, 71); f.stroke(); } // papel picado en el cielo vacío
  const x0 = px(0), x1 = px(ANCHO), top = py(RAYA) - 6, m = 15; f.fillStyle = 'rgba(80,25,15,.22)'; f.beginPath(); f.roundRect(x0 - m + 3, top + 8, x1 - x0 + 2 * m, Y0 - top + m + 2, 22); f.fill();
  f.save(); f.beginPath(); f.roundRect(x0 - m, top, x1 - x0 + 2 * m, Y0 - top + m, [8, 8, 24, 24]); f.clip(); f.fillStyle = '#8A5A30'; f.fillRect(0, 0, W, H); for (let y = top, k = 0; y < Y0 + m; y += 7, k++) for (let x = x0 - m - 8 + (k % 2) * 9; x < x1 + m; x += 18) { hebra(f, x + 2, y + 3.5, x + 15, y + 3.5, ['#D9A55C', '#C78E46', '#E3B673'][(k + x | 0) % 3], 5.4); hebra(f, x + 4, y + 2.3, x + 12, y + 2.3, 'rgba(255,240,200,.35)', 1); } f.restore();
  f.fillStyle = '#FBF0DC'; f.beginPath(); f.roundRect(x0, top - 2, x1 - x0, Y0 - top + 2, [0, 0, 12, 12]); f.fill(); f.save(); f.clip(); f.strokeStyle = 'rgba(160,120,70,.13)'; f.lineWidth = .7; f.beginPath(); for (let y = top; y < Y0; y += 3) { f.moveTo(x0, y); f.lineTo(x1, y); } for (let x = x0; x < x1; x += 3) { f.moveTo(x, top); f.lineTo(x, Y0); } f.stroke(); const s = f.createLinearGradient(0, top, 0, top + 46); s.addColorStop(0, 'rgba(90,50,20,.22)'); s.addColorStop(1, 'rgba(90,50,20,0)'); f.fillStyle = s; f.fillRect(x0, top, x1 - x0, 46); f.restore();
  const paso = Math.min(33, (W - 30) / 10); for (let k = 0; k < 10; k++) { const { cv: im, s } = fruta(k), e = (H > 620 ? 9 + k * .45 : 7 + k * .4) / (radio(k) * E), x = W / 2 + (k - 4.5) * paso, y = H - (H > 620 ? 25 : 16); f.drawImage(im, x - s * e / 2, y - s * e / 2, s * e, s * e); } // de la más chica a la más grande
  FONDO = cv;
}
function chispas(x, y, n, col, fuerza = 1) { for (let i = 0; i < n; i++) { const w = Math.random() * 6.283, v = (1.4 + Math.random() * 3.4) * fuerza; hilos.push({ x, y, vx: Math.cos(w) * v, vy: Math.sin(w) * v - 1.4, w, c: col[i % col.length], t: ahora, d: 480 + Math.random() * 320 }); } if (hilos.length > 260) hilos.splice(0, hilos.length - 260); }
function letrero(m, x, y, s, d = 900) { letras = [{ m, x, y, s, t: ahora, d }]; }
const vibra = p => navigator.vibrate?.(p);

function oye(a) { // lo que pasó en la canasta
  if (a.que === 'golpe') golpe(Math.min(.14, a.f * .02 + .02));
  if (a.que === 'junta') {
    const x = px(a.x), y = py(a.y), [cl, os] = COLOR[a.k - 1]; chispas(x, y, 8 + a.k * 2, [cl, os, COLOR[a.k][0], '#FFF6E4'], 1 + a.k * .08); marimba(NOTAS[Math.min(12, a.k + a.racha - 1)], .26); if (a.k > 3) marimba(NOTAS[Math.max(0, a.k - 3)] - 5, .16, .03); vibra(6 + a.k * 4); sac = Math.max(sac, a.k > 4 ? a.k * .9 : 0);
    if (a.racha > 1) combo = { n: a.racha, x, y: y - R[a.k] * E - 8, t: ahora };
    if (a.k > mejor) { mejor = a.k; if (a.k > 3) { combo = null; letrero(X.frutas[a.k], x, y, 34 + a.k * 2, 1000); [0, 4, 7].forEach((n, i) => marimba(n + 12, .16, .08 + i * .07)); } }
    if (a.racha === 4) { for (let i = 0; i < 9; i++) marimba(NOTAS[i + 3], .13, .05 + i * .035); chispas(W / 2, py(RAYA * .5), 70, ['#D2452A', '#F0B02B', '#33804D', '#24568F', '#E3638A'], 2.1); sac = 7; }
  }
  if (a.que === 'chile') { chispas(px(a.x), py(a.y), 14, ['#E8452E', '#F0B02B', '#FFF6E4'], 1.3); marimba(19, .12); }
  if (a.que === 'toque') { a.b.sacude = ahora; golpe(.2); marimba(-5, .15); chispas(px(a.b.x), py(a.b.y), 8, ['#E3638A', '#F0B02B', '#4A98C7']); }
  if (a.que === 'pinata') { chispas(px(a.x), py(a.y), 90, ['#D2452A', '#F0B02B', '#33804D', '#24568F', '#E3638A', '#4A98C7', '#FFF6E4'], 2.2); [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => marimba(n, .2, i * .045)); sac = 10; vibra([20, 30, 50]); letrero('¡Piñata!', px(a.x), py(a.y) - 20, 46, 1100); }
}
function da(b) { // la fruta vuela a quien la pidió y la canasta se acomoda sola
  const p = entrega(q, b); if (!p) return; S.sabe |= 2; vuelos.push({ k: b.k, x: px(b.x), y: py(b.y), a: b.a, p, t: ahora }); marimba(NOTAS[b.k], .2); marimba(NOTAS[b.k] + 7, .16, .07); vibra(15); chispas(px(b.x), py(b.y), 10, ['#FFF6E4', '#F0B02B']);
}
function llega(v) { const p = v.p; p.t = ahora; [0, 4, 7, 12].forEach((n, i) => marimba(n + 7, .18, i * .06)); chispas(p.x, CALLE - 50 * Z, 26, ['#D2452A', '#F0B02B', '#33804D', '#E3638A', '#FFF6E4'], 1.4); if (q.gano && !vuelos.length) { fase = 'gana'; tFase = ahora; } }

function vecino(p, i, t) {
  const kv = VECINOS[S.dia % 7][i], kf = FONDOS[S.dia % 7][i], u = p.t ? Math.min(1, (t - p.t) / 520) : 0, rebote = p.t ? Math.abs(Math.sin(Math.min(1, (t - p.t) / 900) * Math.PI * 3)) * 16 * (1 - Math.min(1, (t - p.t) / 900)) : Math.max(0, Math.sin(t / 420 + i * 2)) * 1.5, gente = /^sen/.test(kv);
  g.save(); g.translate(p.x, CALLE); g.scale(Z, Z); g.translate(-p.x, -CALLE);
  const alto = /farol/.test(kf) ? 84 : 96, medio = ESTAMPAS[kf][2] / ESTAMPAS[kf][3] * alto / 2 + 3; let xf = p.x + (i === 1 ? 26 : i ? 14 : -14); xf = Math.max(p.x - p.x / Z + medio, Math.min(p.x + (W - p.x) / Z - medio, xf)); // la casa entera dentro de la pantalla
  estampa(kf, xf, CALLE, alto, u, 1, u && u < 1 ? 1 + Math.sin(u * Math.PI) * .12 : 1); estampa(kv, p.x - (i === 1 ? 22 : i ? 28 : -28), CALLE + 5 - rebote, gente ? 72 : 42, 1);
  if (p.ya && p.t) { const a = Math.min(1, (t - p.t) / 350); if (t - p.t < 1500) { g.save(); g.translate(p.x, CALLE - 104 - a * 6); g.scale(a, a); g.fillStyle = '#D2452A'; g.beginPath(); g.moveTo(0, 13); g.bezierCurveTo(-24, -4, -12, -20, 0, -8); g.bezierCurveTo(12, -20, 24, -4, 0, 13); g.fill(); g.restore(); } g.restore(); return; }
  const x = p.x + (i === 1 ? -4 : i ? 8 : -8), y = CALLE - 92, hay = q.B.some(b => b.k === p.k && b.e > 4), r = 27 + (hay ? Math.sin(t / 130) * 2.4 : 0);
  g.save(); g.shadowColor = 'rgba(80,25,15,.3)'; g.shadowBlur = 8; g.shadowOffsetY = 3; g.fillStyle = hay ? '#FFE9A8' : '#FFFDF6'; g.beginPath(); g.arc(x, y, r, 0, 7); g.moveTo(x - 7, y + r - 3); g.lineTo(p.x - (i === 1 ? 18 : i ? 22 : -22), y + r + 11); g.lineTo(x + 7, y + r - 3); g.fill(); g.restore(); const s = 20 / (radio(p.k) * E); pone(p.k, x, y + 1, 0, s);
  g.restore();
}
function pinta(t) {
  requestAnimationFrame(pinta); let n = Math.min(5, Math.round((t - (t0 || t)) / 8.33)); t0 = t; ahora = t; const juega = fase === 'juega';
  if (juega || fase === 'gana') while (n-- > 0) { paso(q); if (q.avisos.length) { q.avisos.forEach(oye); q.avisos.length = 0; } }
  if (juega && q.perdio && !q.gano) { fase = 'pierde'; tFase = t; [12, 7, 4, 0].forEach((n, i) => marimba(n - 12, .2, i * .13)); vibra(60); setTimeout(() => { bt.textContent = X.otra; bt.className = ''; }, 700); }
  if (fase === 'gana' && t - tFase > 380 && q.B.length && t - (q.tPop || 0) > 95) { q.tPop = t; const b = q.B.reduce((a, b) => b.y < a.y ? b : a); q.B = q.B.filter(z => z !== b); q.nPop = (q.nPop || 0) + 1; const k = Math.min(9, b.k); chispas(px(b.x), py(b.y), 14, [...COLOR[b.k > 9 ? 4 : k], '#FFF6E4'], 1.5); marimba(NOTAS[q.nPop % 13], .17); if (!q.B.length) { tFase = t; fase = 'fiesta'; [0, 4, 7, 12, 16, 12, 16, 19, 24].forEach((n, i) => marimba(n, .22, .1 + i * .11)); setTimeout(() => { bt.textContent = X.dia(S.dia + 2); bt.className = ''; }, 1500); } }
  sac *= .88; g.setTransform(D, 0, 0, D, 0, 0); g.save(); g.translate((Math.random() - .5) * sac, (Math.random() - .5) * sac); g.drawImage(FONDO, 0, 0, W, H);
  // la tabla y el peligro
  if (q.d.muros) for (const [x0, y0, x1, y1] of q.d.muros) { g.lineCap = 'round'; hebra(g, px(x0), py(y0), px(x1), py(y1), '#7A4A26', 10 * E); hebra(g, px(x0), py(y0) - 1.5, px(x1), py(y1) - 1.5, '#C78E46', 5 * E); }
  const cerca = juega && q.alto < RAYA + 34; g.setLineDash([10, 8]); g.lineCap = 'butt'; hebra(g, px(0), py(RAYA), px(ANCHO), py(RAYA), cerca ? `rgba(210,40,25,${.65 + .35 * Math.sin(t / 90)})` : 'rgba(120,70,40,.28)', cerca ? 5 : 2); g.setLineDash([]);
  for (const b of q.B) {
    const x = px(b.x), y = py(b.y), k = b.nace ? Math.min(1, (q.t - b.nace) / 26) : 1; let sx = k < 1 ? .5 + .5 * k + .28 * Math.sin(k * Math.PI) : 1, sy = sx; if (b.g && q.t - b.g < 16) { const u = Math.sin((q.t - b.g) / 16 * Math.PI) * .09; sx += u; sy -= u; }
    const pide = juega && b.e > 4 && quiere(q, b); if (pide) { const u = (t / 900) % 1; g.strokeStyle = `rgba(240,176,43,${1 - u})`; g.lineWidth = 5; g.beginPath(); g.arc(x, y, b.r * E + 3 + u * 15, 0, 7); g.stroke(); g.strokeStyle = '#F0B02B'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, b.r * E + 3, 0, 7); g.stroke(); sx *= 1 + Math.sin(t / 150) * .035; sy = sx; }
    if (b.r > 0 && cerca && b.y - b.r < RAYA + 34) sx *= 1 + Math.sin(t / 45) * .02; pone(b.k, x, y, b.k === PINATA ? b.a + (b.sacude && t - b.sacude < 400 ? Math.sin((t - b.sacude) / 28) * .16 : 0) : b.a, sx, sy);
  }
  if (fase !== 'fiesta') q.pide.forEach((p, i) => vecino(p, i, t));
  // lo que va a caer
  if (juega && t > listo) { const r = radio(q.sig); let x = Math.max(r, Math.min(ANCHO - r, mx ?? ANCHO / 2)); const y = RAYA - 34; if (dedo?.guia !== false) { g.setLineDash([3, 8]); g.lineCap = 'round'; hebra(g, px(x), py(y + r), px(x), Y0, 'rgba(90,45,30,.3)', 2.5); g.setLineDash([]); } const u = Math.min(1, (t - listo) / 160); pone(q.sig, px(x), py(y) + Math.sin(t / 320) * 1.5, 0, u); }
  if (juega) { const x = W - 34, y = py(RAYA) - 34 * E; g.globalAlpha = .9; pone(q.prox, x, y, 0, Math.min(.62, 13 / (radio(q.prox) * E))); g.globalAlpha = 1; }
  vuelos = vuelos.filter(v => { const k = Math.min(1, (t - v.t) / 430), e = k * k * (3 - 2 * k), x = v.x + (v.p.x - v.x) * e, y = v.y + (CALLE - 50 * Z - v.y) * e - Math.sin(k * Math.PI) * 60; pone(v.k, x, y, v.a + k * 5, 1 + Math.sin(k * Math.PI) * .12 - e * .62); if (k >= 1) { queueMicrotask(() => llega(v)); return false; } return true; });
  hilos = hilos.filter(f => { const k = (t - f.t) / f.d; if (k > 1) return false; f.x += f.vx; f.y += f.vy; f.vy += .11; f.vx *= .985; const w = f.w + k * 6, dx = Math.cos(w) * 6, dy = Math.sin(w) * 6; g.globalAlpha = 1 - k * k; g.lineCap = 'round'; hebra(g, f.x - dx, f.y - dy, f.x + dx, f.y + dy, f.c, 3); return true; }); g.globalAlpha = 1;
  const rotulo = (m, x, y, s, k, a = 1) => { g.globalAlpha = a; g.font = `800 ${s * (k < 1 ? .5 + .62 * k : 1.12 - Math.min(.12, (k - 1) * .1))}px Alegreya, Gowun, serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#FFFDF6'; { const an = g.measureText(m).width / 2 + 10; x = Math.max(an, Math.min(W - an, x)); } g.strokeText(m, x, y); g.fillStyle = '#C93A2B'; g.fillText(m, x, y); g.globalAlpha = 1; };
  if (combo) { const k = (t - combo.t) / 120; if (k > 7) combo = null; else rotulo('×' + combo.n, Math.max(46, Math.min(W - 46, combo.x)), Math.max(CALLE + 60, combo.y), Math.min(72, 34 + combo.n * 6), k, k > 5 ? (7 - k) / 2 : 1); }
  letras = letras.filter(l => { const k = (t - l.t) / l.d; if (k > 1) return false; rotulo(l.m, l.x, l.y - 34 - k * 26, l.s, k * 7, k > .75 ? (1 - k) * 4 : 1); return true; });
  // primera vez: un dedo enseña dónde tocar
  if (juega && !dedo && t - Math.max(tFase, calma) > (S.sabe ? 4500 : 900)) { const quiereYa = q.B.find(b => b.e > 60 && quiere(q, b)), ig = q.B.find(b => b.k === q.sig), meta = quiereYa ? [px(quiereYa.x), py(quiereYa.y)] : S.sabe & 1 ? null : ig ? [px(ig.x), py(RAYA) + 60] : null; if (!quiereYa && ig && !(S.sabe & 1)) mx = ig.x; if (meta && !(quiereYa && S.sabe & 2 && t - calma < 6000)) mano(meta[0], meta[1] + Math.abs(Math.sin(t / 260)) * 14); }
  g.font = '800 21px Alegreya, Gowun, serif'; g.textAlign = 'center'; const m = X.dia(S.dia + 1), an = g.measureText(m).width + 30; g.fillStyle = '#38241F'; g.beginPath(); g.roundRect(W / 2 - an / 2, 9, an, 33, 17); g.fill(); g.fillStyle = '#FFF6E4'; g.fillText(m, W / 2, 32); g.restore();
  if (fase === 'pierde') { const a = Math.min(.45, (t - tFase) / 900); g.fillStyle = `rgba(56,24,18,${a})`; g.fillRect(0, py(RAYA) - 90, W, H); }
  if (fase === 'fiesta') fiesta(t);
}
function fiesta(t) { // la canasta baja y la cuadra queda bordada, en grande
  const k = Math.min(1, (t - tFase) / 700), e = 1 - (1 - k) ** 3; g.save(); g.globalAlpha = e; g.fillStyle = '#F3BDB0'; g.fillRect(0, 60, W, H); g.globalAlpha = 1; const base = CALLE + (H * .56 - CALLE) * e, z = Z + e * (Math.min(1.5, W / 262) - Z); g.translate(W / 2, base); g.scale(z, z); g.translate(-W / 2, -CALLE); g.beginPath(); g.rect(-W, CALLE - 400, W * 3, 460); g.clip(); g.lineCap = 'round'; for (let x = -W; x < W * 2; x += 13) hebra(g, x, CALLE + 7, x + 8, CALLE + 7, '#B5594A', 2.6);
  q.pide.forEach((p, i) => { const kv = VECINOS[S.dia % 7][i], kf = FONDOS[S.dia % 7][i], x = W / 2 + (p.x - W / 2) * (1 - e * .3), medio = ESTAMPAS[kf][2] / ESTAMPAS[kf][3] * 48 + 4, xf = Math.max(W / 2 - W / 2 / z + medio, Math.min(W / 2 + W / 2 / z - medio, x + (i - 1) * 6)); estampa(kf, xf, CALLE, /farol/.test(kf) ? 84 : 96, 1); estampa(kv, x - (i === 1 ? 24 : (i - 1) * 16), CALLE + 14 - Math.abs(Math.sin(t / 190 + i)) * 9, /^sen/.test(kv) ? 66 : 38, 1); }); g.restore();
  estampa(S.dia % 2 ? 'luna' : 'sol', W * .8, 190, 74 * e, 1); if (t - (q.ch || 0) > 330 && t - tFase < 4200) { q.ch = t; chispas(W * (.15 + Math.random() * .7), H * (.16 + Math.random() * .22), 22, ['#D2452A', '#F0B02B', '#33804D', '#24568F', '#E3638A', '#FFF6E4'], 1.6); }
  hilos.forEach(f => { const u = (t - f.t) / f.d; g.globalAlpha = Math.max(0, 1 - u * u); const w = f.w + u * 6; hebra(g, f.x - Math.cos(w) * 6, f.y - Math.sin(w) * 6, f.x + Math.cos(w) * 6, f.y + Math.sin(w) * 6, f.c, 3); }); g.globalAlpha = 1;
  const nuevo = DIAS[S.dia + 1], que = S.dia === 0 ? CHILE : S.dia === 1 ? PINATA : nuevo ? Math.max(...nuevo.pide) : null; if (que != null && k === 1) { const u = Math.min(1, (t - tFase - 700) / 400), s = 34 / (radio(que) * E); pone(que, W / 2, H * .67, Math.sin(t / 300) * .12, s * u * (1 + Math.sin(u * Math.PI) * .3)); const dice = que === CHILE ? X.chile : que === PINATA ? X.pinata : null; if (dice && u === 1) { g.font = `800 ${Math.min(22, W / 17)}px Alegreya, Gowun, serif`; g.textAlign = 'center'; g.fillStyle = '#38241F'; dice.forEach((m, i) => g.fillText(m, W / 2, H * .67 + 62 + i * 27)); } }
}
function mano(x, y) { g.save(); g.translate(x + 4, y + 8); g.rotate(-.25); g.fillStyle = '#FFFDF6'; g.strokeStyle = '#38241F'; g.lineWidth = 2.6; g.lineJoin = 'round'; g.shadowColor = 'rgba(60,20,10,.35)'; g.shadowBlur = 8; g.shadowOffsetY = 4; g.beginPath(); g.moveTo(-6, 4); g.quadraticCurveTo(-6, -4, 0, -4); g.quadraticCurveTo(6, -4, 6, 4); g.lineTo(6, 24); g.lineTo(24, 28); g.quadraticCurveTo(31, 30, 29, 40); g.lineTo(25, 58); g.lineTo(-2, 58); g.lineTo(-17, 38); g.quadraticCurveTo(-16, 29, -6, 34); g.closePath(); g.fill(); g.shadowColor = 'transparent'; g.stroke(); g.restore(); }

// ---------- el dedo ----------
const donde = e => [e.clientX - (innerWidth - W) / 2, e.clientY];
c.addEventListener('pointerdown', e => { if (fase !== 'juega') return; const [x, y] = donde(e); calma = ahora; const b = q.B.filter(b => b.e > 4 && quiere(q, b)).find(b => Math.hypot(px(b.x) - x, py(b.y) - y) < b.r * E + 4); dedo = { b, x, y, guia: !b }; if (!b) mx = (x - X0) / E; c.setPointerCapture?.(e.pointerId); });
c.addEventListener('pointermove', e => { if (fase !== 'juega') return; const [x] = donde(e); if (dedo?.b && Math.abs(x - dedo.x) > 24) { dedo.b = null; dedo.guia = true; } if (!dedo?.b) mx = (x - X0) / E; });
c.addEventListener('pointerup', e => { if (fase !== 'juega' || !dedo) { dedo = null; return; } const b = dedo.b; dedo = null; calma = ahora; if (b && q.B.includes(b)) return da(b); if (ahora < listo) return; mx = (donde(e)[0] - X0) / E; suelta(q, mx); S.sabe |= 1; guarda(); listo = ahora + 430; golpe(.04); });
c.addEventListener('pointercancel', () => { dedo = null; });
bt.addEventListener('click', () => { if (fase === 'fiesta') S.dia++; guarda(); bt.blur(); empieza(); });
addEventListener('resize', mide); mide(); [...new Set([...VECINOS.flat(), ...FONDOS.flat(), 'sol', 'luna'])].forEach(foto); empieza(); requestAnimationFrame(pinta);
globalThis.__canasta = () => ({ q, S, fase, px, py });
