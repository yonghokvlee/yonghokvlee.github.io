// Cincos: se apunta, se suelta la canica y todo lo que colgaba se viene abajo. Las reglas están en cincos-reglas.js.
import { ANCHO, FILA, RJ, cx, cy, vecinas, ACERO, FUEGO, nivel, traza, rompe as rompera, tira, cambia, color, mejorTiro } from './cincos-reglas.js';
import { vidrio, madera, campanas } from './cincos-sonido.js';
const X = { es: ['Siguiente', '5 canicas más', 'Empezar de nuevo'], en: ['Next', '5 more marbles', 'Start over'], ko: ['다음', '구슬 5개 더', '다시 하기'] }, L = (navigator.language || 'es').slice(0, 2), T = X[L] || X.es;
const NIV = [[11, 9], [7930, 9], [330036, 11], [23768, 7], [31687, 11], [39606, 10], [361712, 9], [160173, 10], [63363, 11], [71282, 11], [79201, 9], [191849, 9], [95039, 10], [102958, 8], [110877, 10], [118796, 14], [231444, 8], [134634, 18], [142553, 9], [150472, 10], [158391, 8], [375768, 11], [174229, 9], [182148, 9], [294796, 9], [197986, 15], [205905, 11]];
const CAN = ['rojo', 'azul', 'ambar', 'blanco', 'morado', 'turquesa', 'acero', 'fuego'], LUZ = ['#FF6A5E', '#6FA0FF', '#FFD45A', '#FFFFFF', '#C98BFF', '#7FF0DC', '#FFFFFF', '#FF9A3C'], JUG = ['trompo', 'pajarito', 'campana', 'yoyo', 'carrito', 'maraca', 'jarrito', 'pelota'];
const c = document.getElementById('c'), g = c.getContext('2d'), bt = document.getElementById('b'), b2 = document.getElementById('b2'), D = Math.min(2.5, devicePixelRatio || 1), IM = {};
let W, H, d, X0, Y0, BX, BY, UB, FONDO, SP = {}, S; try { S = JSON.parse(localStorage.cincos); } catch { } S = S && S.n >= 0 ? S : { n: 0, tiene: [] };
let q, fase = 'carga', t = 0, tp = 0, tf = 0, ang = -1.2, apunta = false, traz = null, tiro = null, bolas = new Map(), pend = [], caen = [], cris = [], ondas = [], jug = null, sac = 0, giro = 0, extra = 0, cuna = 0, toques = 0, racha = 0, ultS = 0;
const lienzo = (w, h) => { const k = document.createElement('canvas'); k.width = Math.ceil(w); k.height = Math.ceil(h); return [k, k.getContext('2d')]; };
const px = x => X0 + x * d, py = y => Y0 + y * d, guarda = () => { try { localStorage.cincos = JSON.stringify(S); } catch { } };

function mide() {
  H = innerHeight; W = Math.min(innerWidth, Math.max(320, H * .6)); c.width = W * D; c.height = H * D; c.style.width = W + 'px'; c.style.height = H + 'px'; c.style.left = (innerWidth - W) / 2 + 'px';
  d = W * .905 / ANCHO; X0 = (W - ANCHO * d) / 2; Y0 = W * .152; BX = W / 2; BY = H - Math.max(58, Math.min(W * .19, H * .1)); UB = (BY - Y0) / d;
  for (const k of CAN) { const n = Math.ceil(d * D), [cv, f] = lienzo(n, n); f.imageSmoothingQuality = 'high'; f.drawImage(IM[k], 0, 0, n, n); SP[k] = cv; }
  const [so, f] = lienzo(d * 1.7 * D, d * 1.7 * D), m = so.width / 2, gr = f.createRadialGradient(m, m, m * .3, m, m, m); gr.addColorStop(0, 'rgba(3,18,14,.62)'); gr.addColorStop(.55, 'rgba(3,18,14,.36)'); gr.addColorStop(1, 'rgba(3,18,14,0)'); f.fillStyle = gr; f.fillRect(0, 0, m * 2, m * 2); SP.sombra = so;
  const [cv, b] = lienzo(W * D, H * D); b.imageSmoothingQuality = 'high'; const im = IM[['tablero', 'tablero2', 'tablero3'][Math.floor(S.n / 3) % 3]], e = cv.width / im.width; b.drawImage(im, 0, 0, im.width, Math.min(im.height, cv.height / e), 0, 0, cv.width, Math.min(cv.height, im.height * e)); const v = b.createLinearGradient(0, cv.height * .72, 0, cv.height); v.addColorStop(0, 'rgba(6,22,17,0)'); v.addColorStop(1, 'rgba(6,22,17,.55)'); b.fillStyle = v; b.fillRect(0, 0, cv.width, cv.height); FONDO = cv;
}
function empieza() {
  mide(); b2.className = 'no';
  const [s, m] = NIV[S.n] || [S.n * 7919 + 11, 17]; q = nivel(S.n, s, m); bolas = new Map(); let i = 0; for (const [k, col] of [...q.M].sort((a, b) => a[0] - b[0])) bolas.set(k, { c: col, x: cx(k / 10 | 0, k % 10), y: cy(k / 10 | 0), nace: t + 60 + (k / 10 | 0) * 45 + (i++ % 7) * 12, ox: 0, oy: 0, vx: 0, vy: 0, br: 0 });
  jug = { k: JUG[S.n % JUG.length], x: q.jug.x, y: q.jug.y, a: 0, nace: t + 60, est: 'cuelga' }; pend = []; caen = []; cris = []; ondas = []; tiro = null; traz = null; extra = 0; cuna = t; fase = 'juega'; tf = t; bt.className = 'no'; apunta = false; ang = S.n ? -Math.PI / 2 : mejorTiro(q, UB); toques = 0;
}
// ---------- tirar ----------
function mira(e) { const x = e.clientX - (innerWidth - W) / 2, y = e.clientY; if (y > BY - d * .8) return false; ang = Math.max(-Math.PI + .13, Math.min(-.13, Math.atan2(y - BY, x - BX))); return true; }
function dispara() {
  if (fase !== 'juega' || tiro || pend.length || q.tiros < 1) return; const r = traza(q, ang, UB); if (r.celda == null) return; let largo = 0; const pts = r.pts, seg = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); largo += l; }
  tiro = { pts, seg, largo, va: 0, c: q.sig, celda: r.celda, cola: [] }; madera(.16, 1.5); navigator.vibrate?.(8); toques++; apunta = false;
}
function choca() {
  const T = tiro, k = T.celda, f = k / 10 | 0, X = cx(f, k % 10), Y = cy(f), fin = T.pts.at(-1); tiro = null; const col = T.c, r = tira(q, k), n = { c: col, x: X, y: Y, nace: -1, ox: fin[0] - X, oy: fin[1] - Y, vx: 0, vy: 0, br: 0 }; bolas.set(k, n); vidrio(0, .3); navigator.vibrate?.(12);
  for (const [z, b] of bolas) { const dx = b.x - X, dy = b.y - Y, e = Math.hypot(dx, dy); if (z !== k && e < 3.2) { const u = .085 / (e * e) + .008; b.vx += dx / e * u; b.vy += dy / e * u; } } if (jug) jug.va = (jug.va || 0) + (X - jug.x) * .006;
  if (r.revienta.length) { racha = 0; const p = r.revienta.map(([z]) => z);
    p.forEach((z, i) => pend.push({ t: t + 60 + i * 52, que: 'rompe', k: z, i })); const base = t + 60 + p.length * 52 + 60; r.caen.map(([z]) => z).sort((a, b) => b - a).forEach((z, i) => pend.push({ t: base + i * 16, que: 'cae', k: z }));
    if (r.jug) { pend.push({ t: base + 40, que: 'jug' }); fase = 'gana'; tf = t; }
  }
  if (!r.jug && q.tiros < 1) pend.push({ t: t + 900, que: 'fin' });
}
function rompe(b, i) {
  if (b.c === FUEGO) { sac = 9; madera(.45, .55); navigator.vibrate?.(35); ondas.push({ x: px(b.x), y: py(b.y), t, c: '#FFB040', g: 3.6 }); }
  const x = px(b.x + b.ox), y = py(b.y + b.oy); vidrio(2 + i, .26); ondas.push({ x, y, t, c: LUZ[b.c] }); for (let n = 0; n < 11; n++) { const a = Math.random() * 6.28, v = 1.5 + Math.random() * 5.5; cris.push({ x: x + Math.cos(a) * d * .22, y: y + Math.sin(a) * d * .22, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, a, va: (Math.random() - .5) * .5, s: d * (.05 + Math.random() ** 2 * .17), c: b.c, t, v: 420 + Math.random() * 360, f: Math.random() }); } sac = Math.min(5, sac + .8);
}
function suelta(b) { caen.push({ x: px(b.x), y: py(b.y), vx: (Math.random() - .5) * 1.4, vy: -.6 - Math.random(), r: d / 2, c: b.c, m: 1 }); }
function agenda(p) {
  if (p.que === 'rompe') { const b = bolas.get(p.k); if (b) { bolas.delete(p.k); rompe(b, p.i); } }
  if (p.que === 'cae') { const b = bolas.get(p.k); if (b) { bolas.delete(p.k); suelta(b); } }
  if (p.que === 'jug') { jug.est = 'cae'; Object.assign(jug, { sx: px(jug.x), sy: py(jug.y), svx: (Math.random() - .5) * 1.5, svy: -2.4, sr: d * 1.46 }); caen.push(jug.f = { x: jug.sx, y: jug.sy, vx: jug.svx, vy: jug.svy, r: d * 1.46, m: 5, jug: 1 }); navigator.vibrate?.([20, 30, 40]); let i = 0; for (const [k] of [...bolas].sort((a, b) => b[0] - a[0])) pend.push({ t: t + 260 + i++ * 26, que: 'cae', k }); }
  if (p.que === 'fin' && fase === 'juega') { fase = 'pierde'; tf = t; bt.textContent = extra ? T[2] : T[1]; bt.className = extra ? '' : 'alto'; b2.textContent = T[2]; b2.className = extra ? 'no' : ''; }
}
function cristal(v) { if (t - ultS > 28 && v > 1.4) { ultS = t; vidrio(Math.floor(Math.random() * 9) + 3, Math.min(.16, v * .014)); } }
function fisica() {
  const piso = H - 12, lat = X0;
  for (const b of caen) { b.vy += .5; b.x += b.vx; b.y += b.vy; if (b.x < lat + b.r) { b.x = lat + b.r; b.vx = Math.abs(b.vx) * .6; cristal(b.vx); } if (b.x > W - lat - b.r) { b.x = W - lat - b.r; b.vx = -Math.abs(b.vx) * .6; cristal(-b.vx); } if (b.jug && b.y > piso - b.r) { b.y = piso - b.r; if (b.vy > 2) { madera(.35, .7); sac = Math.min(8, b.vy * .6); } b.vy *= -.42; b.vx *= .9; } else if (!b.jug && !b.pas && b.y > piso - b.r && b.vy > 0) { cristal(b.vy); b.vy *= -(.38 + Math.random() * .2); b.vx += (Math.random() - .5) * 3; b.pas = (b.n = (b.n || 0) + 1) > 1; } }
  for (let i = 0; i < caen.length; i++) for (let j = i + 1; j < caen.length; j++) { const a = caen[i], b = caen[j], dx = b.x - a.x, dy = b.y - a.y, s = a.r + b.r; if (Math.abs(dx) > s || Math.abs(dy) > s) continue; const e = Math.hypot(dx, dy) || 1; if (e >= s) continue; const nx = dx / e, ny = dy / e, ma = a.m || 1, mb = b.m || 1, k = mb / (ma + mb), so = s - e; a.x -= nx * so * k; a.y -= ny * so * k; b.x += nx * so * (1 - k); b.y += ny * so * (1 - k); const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { const J = -1.55 * v; a.vx -= nx * J * k; a.vy -= ny * J * k; b.vx += nx * J * (1 - k); b.vy += ny * J * (1 - k); cristal(-v); } }
  caen = caen.filter(b => b.jug || b.y < H + b.r * 2); if (jug?.f) { jug.a += jug.f.vx * .012; }
  for (const b of bolas.values()) { b.vx += -b.ox * .16; b.vy += -b.oy * .16; b.vx *= .8; b.vy *= .8; b.ox += b.vx; b.oy += b.vy; }
  for (const f of cris) { f.x += f.vx; f.y += f.vy; f.vy += .24; f.vx *= .98; f.a += f.va; } if (jug?.est === 'cuelga') { jug.va = (jug.va || 0) * .94 - (jug.a || 0) * .03; jug.a += jug.va; }
}
// ---------- dibujo ----------
function canica(k, x, y, e = 1, br = 0) { const s = d * e * .985; g.drawImage(SP[CAN[k]], x - s / 2, y - s / 2, s, s); if (br > .01) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = br; g.drawImage(SP[CAN[k]], x - s / 2, y - s / 2, s, s); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } }
const sombra = (x, y, e = 1) => { const s = d * 1.6 * e; g.drawImage(SP.sombra, x - s / 2 + d * .13, y - s / 2 + d * .19, s, s); };
function juguete(k, x, y, s, a) { g.save(); g.translate(x, y); g.rotate(a); g.drawImage(IM[k], -s / 2, -s / 2, s, s); g.restore(); }
function encerrado(x, y, e, a) { juguete(jug.k, x, y, d * 2.62 * e, a); const s = d * 2.98 * e; g.drawImage(IM.esfera, x - s / 2, y - s / 2, s, s); }
function dorado(m, x, y, s, al = 'center') { g.font = `800 ${s}px Alegreya, Gowun, serif`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = 'rgba(30,12,4,.75)'; g.fillText(m, x, y - 1.2); g.fillStyle = 'rgba(255,220,160,.35)'; g.fillText(m, x, y + 1.4); g.fillStyle = '#EBC173'; g.fillText(m, x, y); }
function pinta(ts) {
  requestAnimationFrame(pinta); let n = Math.min(4, Math.max(0, Math.round((ts - (tp || ts)) / 16.67))); if (tp && !n) return; tp = ts; t = ts; while (n-- > 0) { fisica(); if (tiro) { tiro.va += .62; if (tiro.va >= tiro.largo) choca(); } }
  if (pend.length) { const ya = pend.filter(p => p.t <= t); pend = pend.filter(p => p.t > t); ya.sort((a, b) => a.t - b.t).forEach(agenda); }
  sac *= .86; g.setTransform(D, 0, 0, D, 0, 0); g.globalAlpha = 1; g.drawImage(FONDO, 0, 0, W, H); g.save(); g.translate((Math.random() - .5) * sac, (Math.random() - .5) * sac);
  dorado(String(q.n + 1), W / 2, W * .072, W * .092);
  const ap = e => { const u = Math.max(0, Math.min(1, (t - e) / 300)); return u >= 1 ? 1 : 1 - (1 - u) ** 3 + Math.sin(u * Math.PI) * .12; };
  for (const b of bolas.values()) { const e = b.nace < 0 ? 1 : ap(b.nace); if (e > .3) sombra(px(b.x + b.ox), py(b.y + b.oy), e); } if (jug?.est === 'cuelga') { const e = ap(jug.nace); g.save(); g.globalAlpha = e; sombra(px(jug.x), py(jug.y) + d * .1, 2.5); g.restore(); }
  let brilla = null; const listo = fase === 'juega' && !tiro && !pend.length && q.tiros > 0, guia = listo && (apunta || (S.n === 0 && !toques));
  if (guia) { traz = traza(q, ang, UB); if (traz.celda != null) { const gr = rompera(q, traz.celda, q.sig); if (gr.length) brilla = new Set(gr); } } else traz = null;
  if (jug?.est === 'cuelga') { const e = ap(jug.nace); encerrado(px(jug.x), py(jug.y), e, jug.a + Math.sin(t / 900) * .02); }
  for (const [k, b] of bolas) { const m = brilla?.has(k) ? .45 + Math.sin(t / 110) * .2 : 0; b.br += (m - b.br) * .3; canica(b.c, px(b.x + b.ox), py(b.y + b.oy), b.nace < 0 ? 1 : ap(b.nace), b.br); }
  if (traz) { let falta = .9; g.fillStyle = '#FFF6DF'; const co = (t / 40 % 13) / 13 * .42; let ac = -co; for (let i = 1; i < traz.pts.length; i++) { const [a, b] = traz.pts[i - 1], [x, y] = traz.pts[i], l = Math.hypot(x - a, y - b); for (let u = ac < 0 ? -ac : 0; u < l; u += .42) { const X = a + (x - a) * u / l, Y = b + (y - b) * u / l; if (UB - Y < falta) continue; g.globalAlpha = .92; g.beginPath(); g.arc(px(X), py(Y), d * .062, 0, 7); g.fill(); } ac = 0; } if (traz.celda != null) { const f = traz.celda / 10 | 0; g.globalAlpha = .42; canica(q.sig, px(cx(f, traz.celda % 10)), py(cy(f)), .96); g.globalAlpha = 1; } }
  for (const b of caen) if (!b.jug) { sombra(b.x + 3, b.y + 6, .9); canica(b.c, b.x, b.y); }
  // la cuna y las canicas que faltan
  const cu = d * 2.05; if (fase !== 'pierde') g.drawImage(SP.sombra, BX - cu * .8, BY - cu * .72, cu * 1.6, cu * 1.6); if (fase !== 'pierde') g.drawImage(IM.cuna, BX - cu / 2, BY - cu / 2, cu, cu);
  if (fase === 'juega') { const u = Math.min(1, (t - cuna) / 170); if (!tiro && q.tiros > 0) canica(q.sig, BX, BY, u < 1 ? .7 + .3 * u : 1); else if (tiro && q.tiros > 1) canica(q.prox, BX, BY, Math.min(1, .55 + tiro.va / tiro.largo * .45));
    const x2 = BX + d * 1.75, falta = q.tiros - (tiro ? 1 : 0); if (q.tiros > 1 && !tiro) { const gi = Math.min(1, (t - giro) / 200), xp = BX + (x2 - BX) * gi; sombra(x2, BY + d * .12, .66); canica(q.prox, xp, BY + d * .12 - Math.sin(gi * Math.PI) * d * .5, .66); g.strokeStyle = 'rgba(255,243,214,.6)'; g.fillStyle = 'rgba(255,243,214,.6)'; g.lineWidth = d * .05; g.lineCap = 'round'; for (const m of [0, Math.PI]) { g.beginPath(); g.arc(x2, BY + d * .12, d * .5, m + .5, m + 2.3); g.stroke(); const a = m + 2.45, X = x2 + Math.cos(a) * d * .5, Y = BY + d * .12 + Math.sin(a) * d * .5; g.beginPath(); g.moveTo(X + Math.cos(a + 1.57) * d * .13, Y + Math.sin(a + 1.57) * d * .13); g.lineTo(X + Math.cos(a) * d * .11, Y + Math.sin(a) * d * .11); g.lineTo(X - Math.cos(a) * d * .11, Y - Math.sin(a) * d * .11); g.fill(); } } const pocas = falta < 4 && fase === 'juega'; g.font = `800 ${d * .86 * (pocas ? 1 + Math.sin(t / 160) * .06 : 1)}px Alegreya, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(0,0,0,.4)'; g.fillText(falta, BX - d * 1.85, BY + d * .1 + 2); g.fillStyle = pocas ? '#FFB347' : '#FFF3D6'; g.fillText(falta, BX - d * 1.85, BY + d * .1); }
  if (tiro) { let v = tiro.va, i = 0; while (i < tiro.seg.length - 1 && v > tiro.seg[i]) v -= tiro.seg[i++]; const u = Math.min(1, v / tiro.seg[i]), [a, b] = tiro.pts[i], [x, y] = tiro.pts[i + 1], X = px(a + (x - a) * u), Y = py(b + (y - b) * u); tiro.cola.push([X, Y]); if (tiro.cola.length > 7) tiro.cola.shift(); tiro.cola.forEach(([x, y], i) => { g.globalAlpha = i * .035; canica(tiro.c, x, y, .5 + i * .07); }); g.globalAlpha = 1; sombra(X + 3, Y + 6); canica(tiro.c, X, Y); if (tiro.va + .7 > tiro.largo) cuna = t; }
  ondas = ondas.filter(o => { const k = (t - o.t) / 300; if (k > 1) return false; g.globalCompositeOperation = 'lighter'; const r = d * (.45 + k * .75) * (o.g || 1), gr = g.createRadialGradient(o.x, o.y, r * .2, o.x, o.y, r); gr.addColorStop(0, o.c); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = (1 - k) * .75; g.fillStyle = gr; g.beginPath(); g.arc(o.x, o.y, r, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; return true; });
  cris = cris.filter(f => { const k = (t - f.t) / f.v; if (k > 1) return false; g.save(); g.translate(f.x, f.y); g.rotate(f.a); g.globalAlpha = 1 - k * k; const s = f.s; g.beginPath(); g.moveTo(-s, s * .5); g.quadraticCurveTo(-s * .5, -s * .9, s * .3, -s); g.lineTo(s * (.5 + f.f * .6), s * .1); g.lineTo(s * .1, s * (.4 + f.f * .5)); g.closePath(); g.save(); g.clip(); g.drawImage(SP[CAN[f.c]], -d * .5 + f.f * d * .2, -d * .5, d, d); g.restore(); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = .7; g.stroke(); g.restore(); return true; }); g.globalAlpha = 1;
  if (jug?.est === 'cae') { const f = jug.f; g.save(); sombra(f.x + 4, f.y + 10, 2.3); g.restore(); encerrado(f.x, f.y, 1, jug.a); if (fase === 'gana' && !jug.q && f.y > H - d * 1.95 && Math.abs(f.vy) < 2.2 && t - tf > 900) { jug.q = t; jug.de = [f.x, f.y, jug.a]; } if (jug.q && t - jug.q > 200) { jug.est = 'premio'; jug.q = t; caen = caen.filter(b => !b.jug); for (let i = 0; i < 5; i++) { rompe({ x: (f.x - X0) / d + Math.cos(i * 1.26), y: (f.y - Y0) / d + Math.sin(i * 1.26), ox: 0, oy: 0, c: 3 }, i + 4); } premio(); } }
  g.restore(); if (jug?.est === 'premio') vitrina();
}
function premio() { fase = 'premio'; campanas(); if (!S.tiene.includes(jug.k)) S.tiene.push(jug.k); S.n++; guarda(); setTimeout(() => { bt.textContent = T[0]; bt.className = ''; }, 900); }
function vitrina() { // el juguete se acerca y pasa a la repisa
  const u = Math.min(1, (t - jug.q) / 620), e = 1 - (1 - u) ** 3, [x, y, a] = jug.de; g.fillStyle = `rgba(4,18,14,${.62 * e})`; g.fillRect(0, 0, W, H); const gx = W / 2, gy = H * .4, lu = g.createRadialGradient(gx, gy, 10, gx, gy, W * .62); lu.addColorStop(0, `rgba(255,226,160,${.5 * e})`); lu.addColorStop(1, 'rgba(255,226,160,0)'); g.fillStyle = lu; g.fillRect(0, 0, W, H);
  juguete(jug.k, x + (gx - x) * e, y + (gy - y) * e + Math.sin(t / 500) * 5 * e, d * (2.62 + 3.4 * e) * (1 + Math.sin(u * Math.PI) * .12), a * (1 - e) + Math.sin(t / 700) * .06 * e);
  const n = 4, w = Math.min(W * .19, H * .085), y0 = H * .4 + d * 3.9; JUG.forEach((k, i) => { const X = W / 2 + (i % 4 - 1.5) * w, yy = y0 + (i > 3) * w * 1.02, tiene = S.tiene.includes(k), nuevo = k === jug.k, z = nuevo ? Math.max(0, Math.min(1, (t - jug.q - 500) / 350)) : 1; g.globalAlpha = tiene ? e : e * .5; if (tiene && z > 0) g.drawImage(IM[k], X - w * .56 * z, yy - w * .56 * z, w * 1.12 * z, w * 1.12 * z); else { g.fillStyle = 'rgba(255,240,210,.28)'; g.beginPath(); g.arc(X, yy, w * .12, 0, 7); g.fill(); } g.globalAlpha = 1; });
  for (const p of (jug.ch ||= Array.from({ length: 26 }, () => ({ a: Math.random() * 6.28, r: Math.random(), s: Math.random() })))) { const k = ((t - jug.q) / 2600 + p.s) % 1, R = d * (1.6 + k * 3.2 + p.r); g.globalAlpha = Math.sin(k * Math.PI) * e * .9; g.fillStyle = '#FFE9B0'; g.beginPath(); g.arc(gx + Math.cos(p.a) * R, gy + Math.sin(p.a) * R, 1.2 + p.r * 2.2, 0, 7); g.fill(); } g.globalAlpha = 1;
}
// ---------- el dedo ----------
c.addEventListener('pointerdown', e => { if (fase !== 'juega') return; apunta = mira(e); c.setPointerCapture?.(e.pointerId); });
c.addEventListener('pointermove', e => { if (fase !== 'juega') return; if (e.pointerType === 'mouse' || e.buttons) apunta = mira(e); });
c.addEventListener('pointerup', e => { if (fase !== 'juega') return; if (mira(e)) dispara(); else if (!tiro && !pend.length && q.tiros > 1 && q.sig !== q.prox) { cambia(q); giro = cuna = t; madera(.12, 2); } });
c.addEventListener('pointerleave', () => { apunta = false; }); c.addEventListener('pointercancel', () => { apunta = false; });
b2.addEventListener('click', () => { b2.blur(); empieza(); });
bt.addEventListener('click', () => { bt.blur(); if (fase === 'pierde' && !extra) { extra = 1; q.tiros = 5; q.sig = color(q); q.prox = color(q); fase = 'juega'; cuna = t; bt.className = b2.className = 'no'; madera(.2, 1.2); } else empieza(); });
addEventListener('resize', () => { if (fase !== 'carga') mide(); });
Promise.all([...CAN, ...JUG, 'cuna', 'esfera', 'tablero', 'tablero2', 'tablero3'].map(k => { const i = IM[k] = new Image(); i.src = globalThis.CINCOS_FOTOS?.[k] || `cincos/${k}.webp`; return i.decode(); }).concat(document.fonts.load('800 30px Alegreya'))).then(() => { mide(); t = performance.now(); empieza(); requestAnimationFrame(pinta); });
globalThis.__c = () => ({ q, fase, px, py, BX, BY, UB, tiro, pend, S });
