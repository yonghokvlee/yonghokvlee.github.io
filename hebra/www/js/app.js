import { ANCHO, ALTO, PASO, HOLGURA, FRENO, curva, preparar, reposo, ocupados, puedeJalar, traba, listo, estudiar, pista } from './nucleo.js';
import { CAMPANA, DIARIOS } from './niveles.js';
import { TONOS, tono, GROSOR, mezclilla, hebra, encima, boton, alfiler, carrete, pespunte, remache } from './pintura.js';
import { PRENDAS, pintarPrenda } from './prendas.js';
import { ICONOS } from './iconos.js';
import { T } from './i18n.js';
import * as S from './sonido.js';

const tela = document.getElementById('tela'), g = tela.getContext('2d'), capa = document.getElementById('capa');
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- Lo guardado ---------- */
const CLAVE = 'hebra1';
const VACIO = { niv: 0, limpios: {}, dias: {}, sonido: true, vibra: true, lang: null, vistos: {}, curso: null };
let D; try { D = { ...VACIO, ...JSON.parse(localStorage.getItem(CLAVE) || '{}') }; } catch { D = { ...VACIO }; }
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(D)); } catch { /* sin espacio */ } };
const idiomaTel = () => { const l = (navigator.language || 'es').slice(0, 2); return T[l] ? l : 'es'; };
let lang = D.lang || idiomaTel();
const t = (k, o = {}) => Object.entries(o).reduce((s, [a, b]) => s.replace(`{${a}}`, b), T[lang][k]);
const vibra = (p) => { if (D.vibra && navigator.vibrate) navigator.vibrate(p); };
S.sonar(D.sonido);

/* ---------- Fechas del encargo diario ---------- */
const hoyClave = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const numDia = (d = new Date()) => Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 0, 1)) / 864e5);
function racha() { let n = 0; const d = new Date(); if (!D.dias[hoyClave(d)]) d.setDate(d.getDate() - 1); while (D.dias[hoyClave(d)]) { n++; d.setDate(d.getDate() - 1); } return n; }

/* ---------- Medidas ---------- */
let W, H, dpr, esc, ox, oy, yMuelle, hMuelle, fondo;
let sa = 0, sb = 0;
function medir() {
  const css = getComputedStyle(document.documentElement); const m = document.createElement('div'); m.style.cssText = 'position:fixed;top:0;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)'; document.body.append(m);
  sa = parseFloat(getComputedStyle(m).paddingTop) || 0; sb = parseFloat(getComputedStyle(m).paddingBottom) || 0; m.remove(); void css;
  W = innerWidth; H = innerHeight; dpr = Math.min(2.5, devicePixelRatio || 1);
  tela.width = W * dpr; tela.height = H * dpr;
  hMuelle = Math.max(104, Math.min(140, H * 0.155)) + sb; yMuelle = H - hMuelle;
  const arriba = sa + 52 + prendaT() + 10, libre = yMuelle - arriba - 8;
  esc = Math.min((W - 8) / ANCHO, libre / ALTO, 1.6); ox = (W - ANCHO * esc) / 2; oy = arriba + (libre - ALTO * esc) / 2;
  const tile = mezclilla(256); fondo = document.createElement('canvas'); fondo.width = tela.width; fondo.height = tela.height;
  const f = fondo.getContext('2d'); f.fillStyle = f.createPattern(tile, 'repeat'); f.scale(dpr / 2, dpr / 2); f.fillRect(0, 0, W * 2, H * 2); f.setTransform(dpr, 0, 0, dpr, 0, 0);
  const luz = f.createRadialGradient(W * 0.4, H * 0.42, 0, W * 0.4, H * 0.42, Math.max(W, H) * 0.75); luz.addColorStop(0, 'rgba(150,185,235,.20)'); luz.addColorStop(0.5, 'rgba(80,120,180,.04)'); luz.addColorStop(1, 'rgba(6,12,28,.42)');
  f.fillStyle = luz; f.fillRect(0, 0, W, H);
  sucio = true;
}
const prendaT = () => Math.max(74, Math.min(128, innerHeight * 0.135));

/* ---------- Partida ---------- */
let J = null, escena = 'inicio', sucio = true, ultimo = 0;
const PALETAS = [[5, 1, 0, 2, 3, 6, 4, 7], [0, 2, 5, 1, 7, 3, 4, 6], [1, 4, 3, 5, 2, 0, 7, 6], [6, 5, 2, 7, 1, 3, 0, 4], [3, 2, 0, 1, 5, 4, 6, 7], [2, 0, 1, 5, 3, 7, 6, 4], [4, 3, 1, 2, 5, 0, 7, 6], [7, 1, 3, 2, 0, 5, 6, 4]];
const prendaDe = (i) => PRENDAS[(i * 5 + Math.floor(i / 12)) % 12];
const paletaDe = (i) => PALETAS[(i * 3 + Math.floor(i / 8)) % 8];

function nuevo(nivel, { idx = null, dia = null, jalados = [], limpio = true, entrada = true } = {}) {
  const n = preparar(nivel), sem = idx ?? dia + 400, pal = paletaDe(sem);
  const pos = reposo(n, jalados);
  J = { n, idx, dia, est: estudiar(n), jal: [...jalados], pos, vis: [...pos], vel: n.hilos.map(() => 0), pal, prenda: prendaDe(sem), ranuras: Array(n.carretes).fill(null), limpio, golpes: 0,
    marcas: {}, corre: {}, vuelos: [], cosido: {}, chispas: [], textos: [], cadena: 0, mejorCadena: 0, fin: 0, entrada: entrada && !quieto ? 0 : null, puntos: n.hilos.map((h) => h.pts), giro: {}, brillo: {}, sugerido: null, toques: 0, atascos: 0 };
  for (const c of n.colores) J.cosido[c] = listo(n, pos, c) ? 1 : 0;
  const oc = ocupados(n, J.jal, pos); oc.forEach((c, i) => { J.ranuras[i] = c; });
  if (J.entrada !== null) J.vis = n.hilos.map((h) => (pos[h.id] ? pos[h.id] : h.largo));
  escena = 'juego'; clearTimeout(avisoT); capa.innerHTML = ''; medir(); pintarHud(); sucio = true;
}
const C = (c) => J.pal[c];
const guion = () => J.idx !== null && J.idx < 3;

function xRanura(i, k = J.n.carretes) { const paso = Math.min(92, (W - 170) / k); return W / 2 + (i - (k - 1) / 2) * paso; }
const yCarrete = () => yMuelle + (hMuelle - sb) / 2 + 3;
const hCarrete = () => Math.min(74, (hMuelle - sb) * 0.62);

function jalar(i) {
  const { n } = J;
  if (J.fin || J.jal.includes(i)) return;
  if (!puedeJalar(n, J.jal, i)) {
    S.nones(); vibra([20, 40, 20]); J.tiembla = 1; avisar(t('lleno'), 2200); sucio = true; return;
  }
  J.sugerido = null; J.toques++; J.cadena = 0; J.jal.push(i); J.pos = reposo(n, J.jal); S.toque(); vibra(8);
  J.rebobina = false; guardarCurso(); pintarHud(); sucio = true;
}
function guardarCurso() { D.curso = J.fin ? null : { idx: J.idx, dia: J.dia, jal: J.jal, limpio: J.limpio }; guardar(); }

function regresar(jal) {
  J.jal = jal; J.pos = reposo(J.n, jal); J.limpio = false; J.rebobina = true; J.sugerido = null; J.marcas = {}; J.brillo = {}; J.atascado = false;
  for (const c of J.n.colores) if (!listo(J.n, J.pos, c)) J.cosido[c] = 0;
  J.vuelos = J.vuelos.filter((v) => listo(J.n, J.pos, v.c));
  const oc = ocupados(J.n, jal, J.pos);
  J.ranuras = J.ranuras.map((c) => (oc.includes(c) ? c : null)); for (const c of oc) if (!J.ranuras.includes(c)) J.ranuras[J.ranuras.indexOf(null)] = c;
  S.toque(); guardarCurso(); quitarAviso(); pintarHud(); sucio = true;
}
const deshacer = () => { if (J && J.jal.length && !J.fin) regresar(J.jal.slice(0, -1)); };
function volverABueno() { const j = [...J.jal]; while (j.length && !J.est.ver(J.est.mascara(j)).gana) j.pop(); regresar(j); }
function darPista() {
  if (J.fin) return; const p = pista(J.n, J.est, J.jal);
  if (p === null) { volverABueno(); return; }
  J.sugerido = p; J.limpio = false; S.suelta(4); sucio = true;
}

/* ---------- Un cuadro de la partida ---------- */
const VEL = 760;
function avanzar(dt) {
  const { n } = J; let corriendo = 0, av = 0, vivo = false;
  if (J.entrada !== null) {
    J.entrada += dt; let falta = false;
    for (const h of n.hilos) { const meta = J.pos[h.id]; if (J.vis[h.id] > meta) { const ret = h.id * 0.05; if (J.entrada > ret) J.vis[h.id] = Math.max(meta, J.vis[h.id] - dt * 1500); falta = true; } }
    if (!falta) { J.entrada = null; alEntrar(); } return true;
  }
  const atras = n.hilos.some((h) => J.vis[h.id] > J.pos[h.id] + 0.01);
  if (atras) { for (const h of n.hilos) if (J.vis[h.id] > J.pos[h.id]) J.vis[h.id] = Math.max(J.pos[h.id], J.vis[h.id] - dt * 2600); S.roce(1, 0.2); return true; }
  // Cada hilo jalado tiene tensión: avanza hasta que algo lo sujeta y sigue solo al soltarse.
  for (const i of J.jal) {
    const h = n.hilos[i]; J.corre[i] = false;
    if (J.vis[i] >= h.largo) continue;
    if (!J.ranuras.includes(h.color)) { const l = J.ranuras.indexOf(null); if (l < 0) { vivo = true; continue; } J.ranuras[l] = h.color; }
    const tr = traba(n, h, J.vis), meta = tr ? Math.max(J.vis[i], tr.s - FRENO) : h.largo;
    if (meta > J.vis[i] + 0.01) {
      if (J.marcas[i]) { delete J.marcas[i]; J.cadena++; J.mejorCadena = Math.max(J.mejorCadena, J.cadena + 1); const p = punto(h, J.vis[i]); J.textos.push({ x: p[0], y: p[1], t: 0, s: '×' + (J.cadena + 1) }); S.suelta(J.cadena + 2); }
      J.vel[i] = Math.min(VEL * (1 + J.cadena * 0.12), Math.max(260, J.vel[i] + dt * 3600));
      J.vis[i] = Math.min(meta, J.vis[i] + J.vel[i] * dt); J.corre[i] = true; corriendo++; av = Math.max(av, J.vis[i] / h.largo); J.giro[h.color] = (J.giro[h.color] || 0) + dt * 26; vivo = true;
      if (J.vis[i] >= h.largo) alSalir(h);
    } else if (tr && !J.marcas[i]) { J.marcas[i] = { t: 0, tr }; J.vel[i] = 0; if (J.pos[i] <= J.vis[i] + 1) alTrabar(h, tr); vivo = true; }
  }
  S.roce(corriendo, av);
  for (const k in J.marcas) if (J.marcas[k].t < 0.6) { J.marcas[k].t += dt; vivo = true; }
  for (const k in J.brillo) { J.brillo[k] -= dt * 1.5; if (J.brillo[k] <= 0) delete J.brillo[k]; vivo = true; }
  for (const v of J.vuelos) { v.t += dt / 0.5; if (v.t >= 1 && !v.ya) { v.ya = true; S.maquina(); vibra([6, 30, 6, 30, 6]); } if (v.t >= 1) J.cosido[v.c] = Math.min(1, (J.cosido[v.c] || 0) + dt / 0.45); vivo = true; }
  J.vuelos = J.vuelos.filter((v) => J.cosido[v.c] < 1);
  for (const c of J.chispas) { c.t += dt * 1.8; vivo = true; } J.chispas = J.chispas.filter((c) => c.t < 1);
  for (const c of J.textos) { c.t += dt * 1.1; vivo = true; } J.textos = J.textos.filter((c) => c.t < 1);
  if (J.tiembla) { J.tiembla = Math.max(0, J.tiembla - dt * 2.6); vivo = true; }
  if (!corriendo && !J.vuelos.length) {
    const todo = n.hilos.every((h) => J.vis[h.id] >= h.largo);
    if (todo && !J.fin) { J.fin = 0.001; ganar(); }
    else if (!todo && !J.atascado && atascado()) { J.atascado = true; J.atascos++; avisoAtasco(); }
  }
  if (J.fin && J.fin < 1) { J.fin = Math.min(1, J.fin + dt / 0.6); vivo = true; } else if (J.fin) vivo = !quieto;
  if (J.fin) J.meneo = (J.meneo || 0) + dt;
  return vivo || J.sugerido !== null || guion();
}
function atascado() {
  const oc = ocupados(J.n, J.jal, J.pos); if (oc.length < J.n.carretes) return false;
  return !J.n.hilos.some((h) => oc.includes(h.color) && !J.jal.includes(h.id));
}
function alTrabar(h, tr) {
  S.traba(); vibra(18);
  if (tr.por !== undefined) J.brillo[tr.por] = 1;
  if (J.idx !== null && J.idx < 6 && !D.vistos.trab) { D.vistos.trab = 1; avisar(t('trab'), 4200); }
  if (tr.alfiler !== undefined && !D.vistos.alf) { D.vistos.alf = 1; avisar(t('alf'), 4200); }
}
function alSalir(h) {
  const k = J.n.hilos.filter((o) => J.vis[o.id] >= o.largo).length; S.suelta(k - 1); vibra(12);
  const f = h.pts.at(-1); J.chispas.push({ x: f[0], y: f[1], c: C(h.color), t: 0 });
  if (listo(J.n, J.vis, h.color)) {
    const i = J.ranuras.indexOf(h.color); J.ranuras[i] = null; J.vuelos.push({ c: h.color, x: xRanura(i), y: yCarrete(), t: 0 }); S.color(Object.values(J.cosido).filter(Boolean).length); quitarAviso();
  }
}
function punto(h, s) { const f = Math.min(h.pts.length - 1.001, s / PASO), i = Math.floor(f), u = f - i, a = h.pts[i], b = h.pts[i + 1]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }

/* ---------- Dibujo ---------- */
const aTela = (p) => [ox + p[0] * esc, oy + p[1] * esc];
function hebraAlAire(P, Q, tn, w, fase, tenso) {
  // Curva del punto que se levanta hasta el carrete, con el latigazo del hilo que corre.
  const pts = [], dx = Q[0] - P[0], dy = Q[1] - P[1], L = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / L, ny = dx / L, N = Math.max(8, Math.round(L / 9));
  for (let i = 0; i <= N; i++) { const u = i / N, a = Math.sin(u * Math.PI) * (tenso ? 2 : 13) * Math.sin(fase * 21 + u * 5) + Math.sin(u * Math.PI) * 16 * Math.sin(fase * 2.3); pts.push([P[0] + dx * u + nx * a, P[1] + dy * u + ny * a]); }
  hebra(g, pts, 0, N, tn, w, { sombra: [7, 13], alfa: 0.24 });
}
function pintarNudo() {
  const { n } = J;
  g.save(); g.translate(ox, oy); g.scale(esc, esc);
  const enCosa = (h) => { const m = J.marcas[h.id]; return m && m.t < 0.35 ? Math.sin(m.t * 70) * (1 - m.t / 0.35) * 2.4 : 0; };
  const F = (h, a, b, o) => { const e = enCosa(h); if (e) { g.save(); g.translate(e, e * 0.4); } hebra(g, h.pts, a, b, tono(C(h.color)), GROSOR, o); if (e) g.restore(); };
  for (const h of n.hilos) if (J.vis[h.id] < h.largo) { const f = h.pts.at(-1); g.fillStyle = 'rgba(5,11,26,.28)'; g.beginPath(); g.arc(f[0], f[1] + 2, 13, 0, 7); g.fill(); }
  const br = (h) => { let b = (J.brillo[h.id] || 0) * 0.75; if (J.sugerido === h.id) b = 0.25 + 0.25 * Math.sin(reloj * 6); return Math.max(0, b); };
  for (const h of n.hilos) { const s = J.vis[h.id]; if (s < h.largo) { F(h, s / PASO, h.pts.length - 1, { brillo: br(h) }); } }
  for (const [a, sa, b, sb] of n.nivel.x) {
    if (J.vis[a] > sa + 12) continue; const H1 = n.hilos[a];
    if (J.vis[b] < sb + 12) encima(g, H1.pts, sa / PASO, 4, J.vis[a] / PASO, tono(C(H1.color)), GROSOR, br(H1));
  }
  for (const h of n.hilos) {
    const s = J.vis[h.id]; if (s >= h.largo) continue;
    const f = h.pts.at(-1); boton(g, f[0], f[1], 11.5, C(h.color));
    if (!J.corre[h.id]) puntaSuelta(h, s, br(h));
  }
  for (const [i, s, c] of n.nivel.p || []) if (J.vis[i] < s && !(J.cosido[c] > 0)) { const p = punto(n.hilos[i], s); alfiler(g, p[0], p[1], C(c)); }
  for (const c of J.chispas) { g.strokeStyle = tono(c.c).claro; g.lineCap = 'round'; g.globalAlpha = 1 - c.t; g.lineWidth = 3; for (let k = 0; k < 7; k++) { const a = k * 0.9 + 0.3, r0 = 10 + c.t * 20, r1 = r0 + 9 * (1 - c.t); g.beginPath(); g.moveTo(c.x + Math.cos(a) * r0, c.y + Math.sin(a) * r0); g.lineTo(c.x + Math.cos(a) * r1, c.y + Math.sin(a) * r1); g.stroke(); } g.globalAlpha = 1; }
  g.restore();
  for (const i of J.jal) { const h = n.hilos[i], m = J.marcas[i]; if (J.vis[i] >= h.largo) continue; const k = J.ranuras.indexOf(h.color); if (k < 0) continue; if (J.corre[i] || (m && m.t < 0.28)) hebraAlAire(aTela(punto(h, J.vis[i])), [xRanura(k), yCarrete() - hCarrete() * 0.05], tono(C(h.color)), GROSOR * esc * 1.06, reloj, !!m); }
  if (J.entrada !== null) return;
  for (const c of J.textos) { const [x, y] = aTela([c.x, c.y]); g.globalAlpha = Math.min(1, (1 - c.t) * 2); g.font = `700 ${34 + 8 * Math.min(1, c.t * 6)}px Zilla`; g.textAlign = 'center'; g.lineWidth = 7; g.strokeStyle = '#13213b'; g.lineJoin = 'round'; g.strokeText(c.s, x, y - 20 - c.t * 34); g.fillStyle = '#fff'; g.fillText(c.s, x, y - 20 - c.t * 34); g.globalAlpha = 1; }
}
function puntaSuelta(h, s, b) {
  // La punta se levanta de la tela con una vuelta corta y las fibras abiertas.
  const p = punto(h, s), q = punto(h, Math.min(h.largo, s + 8)), a = Math.atan2(p[1] - q[1], p[0] - q[0]), tn = tono(C(h.color));
  const late = J.jal.includes(h.id) ? 0 : Math.sin(reloj * 3 + h.id) * 0.12;
  const pts = [[p[0], p[1]]]; let x = p[0], y = p[1], r = a; for (let i = 0; i < 5; i++) { r += 0.2 + late; x += Math.cos(r) * 3; y += Math.sin(r) * 3; pts.push([x, y]); }
  hebra(g, pts, 0, 5, tn, GROSOR, { sombra: [3, 6], brillo: b });
  g.strokeStyle = tn.claro; g.lineCap = 'round'; g.lineWidth = 1.8; for (const d of [-0.55, -0.2, 0.18, 0.5]) { g.beginPath(); g.moveTo(x + Math.cos(r + d) * 4, y + Math.sin(r + d) * 4); g.lineTo(x + Math.cos(r + d * 1.3) * 11, y + Math.sin(r + d * 1.3) * 11); g.stroke(); }
}
function pintarMuelle() {
  // Bolsa del pantalón: pespunte doble, remaches y los carretes disponibles.
  g.fillStyle = 'rgba(6,13,30,.38)'; g.fillRect(0, yMuelle, W, hMuelle); g.fillStyle = 'rgba(6,13,30,.5)'; g.fillRect(0, yMuelle, W, 3);
  pespunte(g, 6, yMuelle + 9, W - 6, yMuelle + 9); pespunte(g, 6, yMuelle + 15, W - 6, yMuelle + 15);
  const tb = J.tiembla ? Math.sin(J.tiembla * 40) * 6 * J.tiembla : 0;
  J.ranuras.forEach((c, i) => {
    let lleno = 0; if (c !== null) { const hs = J.n.hilos.filter((h) => h.color === c); lleno = hs.reduce((a, h) => a + J.vis[h.id], 0) / hs.reduce((a, h) => a + h.largo, 0); lleno = 0.12 + lleno * 0.88; }
    carrete(g, xRanura(i) + tb, yCarrete(), hCarrete(), c === null ? null : C(c), lleno, J.giro[c] || 0);
    if (c !== null) boton(g, xRanura(i) + tb, yCarrete() + hCarrete() * 0.5 + 3, 8.5, C(c));
  });
}
function pintarPrendaArriba() {
  const t0 = prendaT(), x0 = (W - t0) / 2, y0 = sa + 50; let x = x0, y = y0, tt = t0, rot = 0;
  if (J.fin) { const e = 1 - (1 - J.fin) ** 3, T1 = Math.min(W * 0.74, H * 0.42); tt = t0 + (T1 - t0) * e; x = (W - tt) / 2; y = y0 + (H * 0.2 - y0) * e; rot = quieto ? 0 : Math.sin((J.meneo || 0) * 2.4) * 0.05 * e * Math.exp(-(J.meneo || 0) * 0.15); gancho(x + tt / 2, y + tt * 0.06, tt, rot, e); }
  g.save(); g.translate(x + tt / 2, y); g.rotate(rot); pintarPrenda(g, J.prenda, -tt / 2, 0, tt, J.n.colores.map(C), tono, J.n.colores.map((c) => J.cosido[c] || 0)); g.restore();
  for (const v of J.vuelos) if (v.t < 1) { const e = v.t * v.t * (3 - 2 * v.t), X = v.x + (W / 2 - v.x) * e, Y = v.y + (y0 + t0 / 2 - v.y) * e - Math.sin(e * Math.PI) * 30; g.save(); g.translate(X, Y); g.rotate(e * 6); carrete(g, 0, 0, hCarrete() * (1.15 - 0.6 * e), C(v.c), 1); g.restore(); }
}
function gancho(x, y, tt, rot, e) { g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = e; g.strokeStyle = '#D5DCE6'; g.lineWidth = tt * 0.018; g.lineCap = 'round'; const r = tt * 0.05; g.beginPath(); g.arc(0, -r * 2.2, r, Math.PI, Math.PI * 2.4); g.lineTo(0, r * 0.4); g.stroke(); g.restore(); }

/* ---------- Inicio: el nombre es un hilo ---------- */
const LETRAS = [410, 158, 396, 186, 376, 200, 362, 186, 358, 160, 358, 136, 356, 170, 338, 198, 316, 192, 308, 166, 320, 138, 342, 128, 358, 136, 330, 128, 312, 142, 300, 176, 286, 198, 270, 188, 268, 160, 266, 138, 250, 132, 246, 120, 240, 136, 224, 146, 206, 138, 216, 152, 214, 182, 196, 200, 178, 188, 172, 150, 172, 96, 180, 52, 192, 36, 202, 50, 196, 90, 178, 134, 160, 178, 142, 200, 122, 196, 110, 172, 114, 142, 130, 130, 142, 144, 132, 166, 106, 180, 92, 198, 78, 188, 78, 160, 72, 136, 58, 136, 44, 160, 38, 200, 38, 130, 42, 66, 54, 36, 66, 46, 60, 84, 40, 130, 14, 176];
let titulo = null;
function armarTitulo() {
  const pts = curva(LETRAS), xs = [];
  for (let i = 0; i < pts.length - 1; i++) for (let j = i + 5; j < pts.length - 1; j++) { const [ax, ay] = pts[i], [bx, by] = pts[j]; if ((ax - bx) ** 2 + (ay - by) ** 2 > 64) continue; const ux = pts[i + 1][0] - ax, uy = pts[i + 1][1] - ay, vx = pts[j + 1][0] - bx, vy = pts[j + 1][1] - by, den = ux * vy - uy * vx; if (!den) continue; const a = ((bx - ax) * vy - (by - ay) * vx) / den, b = ((bx - ax) * uy - (by - ay) * ux) / den; if (a >= 0 && a < 1 && b >= 0 && b < 1 && Math.abs(den) > 3) xs.push(i + a); }
  titulo = { pts, xs, s: 0, jala: false, arr: null, extra: null };
}
/** Hilos de colores que cruzan la portada. Se sueltan en cadena detrás del nombre. */
function armarExtra() {
  const c = (...q) => curva(q.map((v, i) => (i % 2 ? v * H : v * W)));
  titulo.extra = [
    [0, c(.30, .985, .16, .90, .10, .80, .22, .72, .16, .62, -.08, .60)], [5, c(.72, .985, .86, .92, .92, .83, .78, .75, .84, .65, 1.1, .62)],
    [4, c(.95, .93, .80, .885, .60, .93, .34, .895, .14, .94, -.08, .90)], [3, c(.94, .07, .80, .15, .56, .115, .36, .16, .18, .10, -.08, .15)], [6, c(.80, .22, .70, .10, .74, -.05)], [2, c(.08, .24, .22, .19, .25, .08, .20, -.05)],
  ].map(([k, pts]) => ({ k, pts, s: 0 }));
}
function pintarExtra(cy, ch) {
  const w = Math.min(19, W * 0.045);
  for (const x of titulo.extra) { const n = x.pts.length - 1; if (x.s >= n) continue; hebra(g, x.pts, x.s, n, tono(x.k), w, { sombra: [2, 5] }); if (!x.s) boton(g, ...x.pts[0], w * 0.95, x.k); }
  for (const x of titulo.extra) { const n = x.pts.length - 1; if (x.s > 0 && x.s < n) hebraAlAire(x.pts[Math.floor(x.s)], [W / 2, cy - ch * 0.05], tono(x.k), w, reloj + x.k, false); }
}
function pintarTitulo() {
  if (!titulo.extra) armarExtra();
  const e = Math.min((W - 40) / 426, 1.35), x0 = (W - 426 * e) / 2, y0 = H * 0.36 - 120 * e, w = 23, tn = tono(1), n = titulo.pts.length - 1;
  titulo.e = e; titulo.x0 = x0; titulo.y0 = y0;
  const cy = H * 0.7, ch = Math.min(120, H * 0.145); if (titulo.s < n) pintarExtra(cy, ch);
  const ap = titulo.pts.map((p) => p);
  g.save(); g.translate(x0, y0); g.scale(e, e);
  hebra(g, ap, titulo.s, n, tn, w, { sombra: [3, 7] });
  for (const i of [...titulo.xs].sort((a, b) => b - a)) encima(g, ap, i, 5, titulo.s, tn, w);
  g.restore();
  const P = titulo.pts[Math.min(n, Math.floor(titulo.s))], Q = [x0 + P[0] * e, y0 + P[1] * e];
  carrete(g, W / 2, cy, ch, titulo.s > 0 ? 1 : null, 0.1 + 0.9 * titulo.s / n, titulo.s * 0.35);
  if (titulo.s >= n) { pintarExtra(cy, ch); return; }
  if (titulo.jala) { hebraAlAire(Q, [W / 2, cy - ch * 0.05], tn, w * e, reloj, false); return; }
  // Punta suelta: cuelga, se mece e invita a jalarla.
  const m = quieto ? 0 : Math.sin(reloj * 2.2) * 9, d = titulo.arr, fin = d || [Q[0] - 26 + m, Q[1] + H * 0.13], pts = [];
  for (let i = 0; i <= 24; i++) { const u = i / 24, v = 1 - u, c1 = [Q[0] + 26, Q[1] - 26], c2 = [Q[0] + 34 + m * 0.5, fin[1] - 34]; pts.push([v ** 3 * Q[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u ** 3 * fin[0], v ** 3 * Q[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u ** 3 * fin[1]]); }
  hebra(g, pts, 0, 24, tn, w * e, { sombra: [7, 13], alfa: 0.26 });
  const a = pts[24], b = pts[22], r = Math.atan2(a[1] - b[1], a[0] - b[0]); g.strokeStyle = tn.claro; g.lineCap = 'round'; g.lineWidth = 2.6; for (const k of [-0.6, -0.25, 0.1, 0.45]) { g.beginPath(); g.moveTo(a[0] + Math.cos(r + k) * 6, a[1] + Math.sin(r + k) * 6); g.lineTo(a[0] + Math.cos(r + k * 1.2) * 19, a[1] + Math.sin(r + k * 1.2) * 19); g.stroke(); }
  titulo.punta = a;
}
function jalarTitulo() { if (titulo.jala) return; S.despertar(); titulo.jala = true; titulo.v = 90; vibra(15); S.toque(); capa.innerHTML = ''; sucio = true; }

/* ---------- Reloj ---------- */
let reloj = 0;
function cuadro(ms) {
  requestAnimationFrame(cuadro);
  const dt = Math.min(0.034, (ms - ultimo) / 1000 || 0); ultimo = ms; tic(dt);
}
function tic(dt) {
  if (document.hidden || hoja) return;
  let vivo = false; reloj += dt;
  if (escena === 'inicio') {
    if (titulo.jala) { const n = titulo.pts.length - 1; titulo.v = Math.min(330, titulo.v + dt * 420); titulo.s = Math.min(n, titulo.s + titulo.v * dt); S.roce(1, titulo.s / n); if (titulo.s >= n) { titulo.fin = (titulo.fin || 0) + dt; let q = 0; titulo.extra.forEach((x, i) => { const m = x.pts.length - 1; if (titulo.fin > i * 0.07 && x.s < m) { if (!x.s) S.suelta(i + 1); x.s = Math.min(m, x.s + dt * 420); } if (x.s < m) q++; }); if (!q) { S.roce(0, 0); S.color(2); seguirJugando(); return; } } }
    vivo = !quieto || titulo.jala;
  } else if (escena === 'juego') vivo = avanzar(dt);
  if (!vivo && !sucio) { if (escena !== 'juego' || quieto || (reloj * 20 | 0) % 2) return; }
  sucio = false;
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(fondo, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (escena === 'inicio') pintarTitulo(); else if (J) { if (!J.fin) pintarMuelle(); if (!J.fin) pintarNudo(); pintarPrendaArriba(); if (guion() && !J.fin) mano(); }
}
function mano() {
  // En los primeros nudos, un aro marca la punta que conviene jalar.
  if (J.entrada !== null || Object.values(J.corre).some(Boolean) || J.atascado || (J.idx > 0 && J.toques > 0)) return;
  const i = pista(J.n, J.est, J.jal); if (i === null) return; const h = J.n.hilos[i]; if (J.jal.includes(i)) return;
  const [x, y] = aTela(punto(h, J.vis[i] + 14)), k = (reloj * 0.9) % 1; g.strokeStyle = '#fff'; g.lineWidth = 3.5; for (const q of [k, (k + 0.5) % 1]) { g.globalAlpha = (1 - q) * 0.9; g.beginPath(); g.arc(x, y, 14 + q * 24, 0, 7); g.stroke(); } g.globalAlpha = 1;
}

/* ---------- Toques ---------- */
function hiloEn(px, py) {
  const x = (px - ox) / esc, y = (py - oy) / esc; let mejor = null, md = (22 / esc) ** 2;
  for (const h of J.n.hilos) { if (J.pos[h.id] >= h.largo || J.jal.includes(h.id)) continue; for (let i = Math.floor(J.vis[h.id] / PASO); i < h.pts.length; i++) { const d = (h.pts[i][0] - x) ** 2 + (h.pts[i][1] - y) ** 2; if (d < md) { md = d; mejor = h.id; } } }
  // En un cruce gana el hilo que se ve encima.
  if (mejor !== null) for (const [a, sa, b] of J.n.nivel.x) if (b === mejor && a !== b && !J.jal.includes(a) && J.vis[a] < sa) { const p = punto(J.n.hilos[a], sa); if ((p[0] - x) ** 2 + (p[1] - y) ** 2 < 9 ** 2) return a; }
  return mejor;
}
let baja = null;
tela.addEventListener('pointerdown', (e) => {
  S.despertar(); baja = [e.clientX, e.clientY];
  if (escena === 'inicio') { if (Math.hypot(e.clientX - titulo.punta[0], e.clientY - titulo.punta[1]) < 90) { titulo.arr = baja; sucio = true; } return; }
  if (J.entrada !== null) { J.vis = [...J.pos]; J.entrada = null; alEntrar(); }
  if (J.fin) return;
  const h = hiloEn(e.clientX, e.clientY); if (h !== null) jalar(h);
  else { const x = (e.clientX - ox) / esc, y = (e.clientY - oy) / esc; // tocó uno ya jalado: enseñar qué lo sujeta
    const p = J.jal.find((i) => J.marcas[i] && J.n.hilos[i].pts.some((q, k) => k * PASO >= J.vis[i] && (q[0] - x) ** 2 + (q[1] - y) ** 2 < (20 / esc) ** 2)); if (p !== undefined) { J.marcas[p] = { t: 0, tr: J.marcas[p].tr }; const tr = J.marcas[p].tr; if (tr.por !== undefined) J.brillo[tr.por] = 1; S.traba(); sucio = true; } }
});
tela.addEventListener('pointermove', (e) => { if (escena === 'inicio' && titulo.arr && !titulo.jala) { titulo.arr = [e.clientX, e.clientY]; if (Math.hypot(e.clientX - baja[0], e.clientY - baja[1]) > 34) jalarTitulo(); sucio = true; } });
addEventListener('pointerup', () => { if (escena === 'inicio' && titulo && baja && !titulo.jala && titulo.arr) jalarTitulo(); baja = null; });
addEventListener('keydown', (e) => { if (escena === 'inicio' && (e.key === 'Enter' || e.key === ' ') && document.activeElement === document.body) jalarTitulo(); if (e.key === 'z' && escena === 'juego') deshacer(); });

/* ---------- Letreros y botones ---------- */
const ico = (n) => ICONOS[n];
const $ = (s, r = capa) => r.querySelector(s);
const on = (s, f) => { const b = $(s); if (b) b.onclick = (e) => { S.despertar(); f(e); }; };
let avisoT = 0, hoja = null;

function pintarInicio() {
  escena = 'inicio'; J = null; armarTitulo(); medir();
  const nuevoJ = D.niv === 0 && !D.curso, hecho = D.dias[hoyClave()];
  capa.innerHTML = `<div class="barra"><button class="ico" id="idi" aria-label="${t('idioma')}" style="width:auto;padding:0 12px;font-weight:700">${lang.toUpperCase()}</button><button class="ico" id="aj" aria-label="${t('ajustes')}">${ico('ajustes')}</button></div>
  ${nuevoJ ? `<div class="tira" style="position:absolute;left:24px;top:${H * 0.36 + 90}px">${t('tira')}</div>` : ''}<div class="fondo">${nuevoJ ? `<span></span>` : `<div class="fila" id="sem"></div><div class="fila">${hecho ? '' : `<button class="eti chica" id="hoy">${t('hoy')}</button>`}<button class="eti chica" id="rop">${t('ropero')}</button></div>`}</div>`;
  if (!nuevoJ) { $('.fondo').insertAdjacentHTML('afterbegin', `<button class="eti" id="ti">${D.niv < CAMPANA.length ? `${t('seguir')} · ${t('nudo')} ${D.niv + 1}` : t('seguir')}</button>`); on('#ti', jalarTitulo); if (Object.keys(D.dias).length) $('#sem').innerHTML = semana(); }
  on('#aj', abrirAjustes); on('#idi', () => { const k = Object.keys(T); lang = D.lang = k[(k.indexOf(lang) + 1) % 3]; guardar(); document.documentElement.lang = lang; pintarInicio(); });
  on('#hoy', jugarDia); on('#rop', () => abrirRopero()); sucio = true;
}
function semana() { const d = new Date(), h = d.getDay(); d.setDate(d.getDate() - h); let s = ''; for (let i = 0; i < 7; i++) { s += `<span class="${D.dias[hoyClave(d)] ? 'si' : ''} ${i === h ? 'hoy' : ''}">${T[lang].dias[i]}</span>`; d.setDate(d.getDate() + 1); } return `<div class="semana">${s}</div>`; }

function pintarHud() {
  const hayAviso = $('.aviso')?.outerHTML || '';
  const y = yCarrete();
  capa.innerHTML = `<div class="barra"><button class="ico" id="ini" aria-label="${t('inicio')}">${ico('inicio')}</button><div class="num" ${J.idx !== null ? '' : 'style="font-size:17px"'}></div><button class="ico" id="otra" aria-label="${t('otra')}">${ico('otra')}</button></div>
  <div class="lado" style="left:4px;top:${y - 36}px"><button class="ico" id="des" aria-label="${t('deshacer')}" ${J.jal.length ? '' : 'disabled'}>${ico('deshacer')}</button><span>${t('deshacer')}</span></div>
  <div class="lado" style="right:4px;top:${y - 36}px"><button class="ico" id="pis" aria-label="${t('pista')}">${ico('pista')}</button><span>${t('pista')}</span></div>${hayAviso}`;
  $('.num').textContent = J.idx !== null ? `${t('nudo')} ${J.idx + 1}` : t('hoy');
  $('.num').style.cssText += ';position:absolute;left:52px;width:auto;text-align:left';
  on('#ini', () => { S.roce(0, 0); pintarInicio(); }); on('#des', deshacer); on('#pis', darPista); on('#otra', () => J.jal.length && regresar([])); conectarAviso();
}
function avisar(s, ms = 0, extra = '') {
  quitarAviso(); capa.insertAdjacentHTML('beforeend', `<div class="aviso" style="top:${Math.max(sa + 52 + prendaT() + 4, oy - 26)}px"><span>${s}</span>${extra}</div>`); conectarAviso(); if (ms) avisoT = setTimeout(quitarAviso, ms);
}
function conectarAviso() { on('#volv', volverABueno); }
function quitarAviso() { clearTimeout(avisoT); $('.aviso')?.remove(); }
function avisoAtasco() {
  S.nones(); vibra([30, 50, 30]); J.tiembla = 1;
  quitarAviso(); capa.insertAdjacentHTML('beforeend', `<div class="aviso" style="bottom:${hMuelle + 14}px"><span>${t('atasco')}</span><button class="eti" id="volv">${ico('deshacer')}${t('volver')}</button></div>`); conectarAviso();
}
function alEntrar() {
  sucio = true; if (!J.jal.length) {
    if (J.idx === 0) avisar(t('a1')); else if (J.idx === 1) avisar(t('a2', { n: J.n.carretes }), 5200); else if (J.idx === 2) avisar(t('a3'), 5200);
    else if (J.n.nivel.p && !D.vistos.alf0) { D.vistos.alf0 = 1; guardar(); avisar(t('alf'), 4600); } else if (J.idx === 3 || J.dia !== null) avisar(`<i class="sale" style="font-style:normal">${t('sale')}</i>`, 2600);
  }
}
function ganar() {
  const dia = J.dia !== null; quitarAviso(); S.triunfo(); vibra([20, 40, 20, 40, 60]);
  if (dia) { D.dias[hoyClave()] = J.limpio ? 2 : 1; } else { if (J.limpio) D.limpios[J.idx] = 1; D.niv = Math.max(D.niv, J.idx + 1); }
  D.curso = null; guardar();
  const det = [J.limpio && J.idx !== 0 ? t('limpio') : '', J.mejorCadena > 1 ? t('cadena', { n: J.mejorCadena }) : ''].filter(Boolean).join(' · ');
  const T1 = Math.min(W * 0.74, H * 0.42), n = racha(), mas = !dia && J.idx + 1 < CAMPANA.length;
  capa.innerHTML = `<div class="gana" style="top:${H * 0.2 + T1 + 14}px"><h1>${T[lang].pr[J.prenda.id]}</h1><p>${dia ? (n > 1 ? t('racha', { n }) : t('racha1')) : det || t('listo')}</p>${dia ? `<div style="margin-top:12px">${semana()}</div>` : ''}</div>
  <div class="fondo"><button class="eti" id="sig">${dia ? t('seguir') : mas ? t('siguiente') : t('hoy')}</button><div class="fila"><button class="liso" id="rop">${t('ropero')}</button>${dia ? `<button class="liso" id="com">${t('compartir')}</button>` : ''}</div></div>`;
  on('#sig', () => (mas || dia ? seguirJugando() : jugarDia())); on('#rop', () => abrirRopero()); on('#com', compartir);
}
async function compartir() {
  const s = t('texto', { f: new Date().toLocaleDateString(lang), p: T[lang].pr[J.prenda.id] });
  try { if (navigator.share) await navigator.share({ text: s }); else await navigator.clipboard.writeText(s); } catch { /* cancelado */ }
}
function seguirJugando() {
  const c = D.curso;
  if (c && c.idx !== null && c.idx === D.niv && CAMPANA[c.idx]) return nuevo(CAMPANA[c.idx], { idx: c.idx, jalados: c.jal, limpio: c.limpio });
  if (D.niv < CAMPANA.length) return nuevo(CAMPANA[D.niv], { idx: D.niv });
  return D.dias[hoyClave()] ? abrirRopero(true) : jugarDia();
}
function jugarDia() {
  const d = ((numDia() % DIARIOS.length) + DIARIOS.length) % DIARIOS.length, c = D.curso, sigue = c && c.dia === d;
  nuevo(DIARIOS[d], { dia: d, jalados: sigue ? c.jal : [], limpio: sigue ? c.limpio : true });
}

function abrirHoja(tit, html) { cerrarHoja(); hoja = document.createElement('div'); hoja.className = 'hoja'; hoja.innerHTML = `<div class="barra"><button class="ico" id="cer" aria-label="${t('cerrar')}">${ico('cerrar')}</button><h2>${tit}</h2><span class="ico"></span></div><div class="cuerpo">${html}</div>`; capa.append(hoja); $('#cer', hoja).onclick = () => { cerrarHoja(); if (!J || J.fin) (J && J.fin && escena === 'juego' ? 0 : pintarInicio()); }; S.roce(0, 0); }
function cerrarHoja() { if (hoja) { hoja.remove(); hoja = null; sucio = true; } }
function abrirRopero(fin) {
  if (fin && escena !== 'inicio') pintarInicio();
  const tot = D.niv, per = Math.max(1, Math.ceil((tot + (tot < CAMPANA.length ? 1 : 0)) / 10)); let h = fin ? `<p>${t('fin')}</p>` : '';
  for (let p = per - 1; p >= 0; p--) { const f = Math.max(0, (p + 1) * 10 - tot); h += `<section class="perchero"><h3>${t('perchero', { n: p + 1 })}</h3>${f ? `<small>${t('faltan', { n: f })}</small>` : ''}<canvas data-p="${p}"></canvas></section>`; }
  abrirHoja(t('ropero'), h); for (const c of hoja.querySelectorAll('canvas')) pintarPerchero(c, +c.dataset.p);
}
function pintarPerchero(c, p) {
  const w = c.clientWidth || 340, u = w / 5, alto = u * 2.75; c.style.height = alto + 'px'; c.width = w * dpr; c.height = alto * dpr; const k = c.getContext('2d'); k.scale(dpr, dpr);
  for (let f = 0; f < 2; f++) {
    const y = 8 + f * u * 1.36; k.fillStyle = 'rgba(19,33,59,.25)'; k.fillRect(0, y + 3, w, 6); k.fillStyle = '#7B8798'; k.fillRect(0, y, w, 6); k.fillStyle = '#C6CFDB'; k.fillRect(0, y, w, 2);
    for (let i = 0; i < 5; i++) { const n = p * 10 + f * 5 + i, x = i * u + u / 2; k.strokeStyle = '#7B8798'; k.lineWidth = 2; k.beginPath(); k.arc(x, y + 5, 5, Math.PI, Math.PI * 2.3); k.lineTo(x, y + 17); k.stroke();
      const cs = CAMPANA[n] ? [...new Set(CAMPANA[n].t.map((q) => q[0]))].sort((a, b) => a - b).map((q) => paletaDe(n)[q]) : null; if (!cs) continue;
      if (n < D.niv) { pintarPrenda(k, prendaDe(n), x - u * 0.45, y + 13, u * 0.9, cs, tono, cs.map(() => 1)); if (D.limpios[n]) boton(k, x + u * 0.3, y + u * 1.0, 6, 1); }
      else { k.save(); k.globalAlpha = n === D.niv ? 0.75 : 0.3; k.translate(x - u * 0.45, y + 13); k.scale(u * 0.009, u * 0.009); k.strokeStyle = '#46546d'; k.lineWidth = 2; k.setLineDash([4, 4]); k.stroke(new Path2D(prendaDe(n).s)); k.restore(); } }
  }
}
function abrirAjustes() {
  const sino = (k) => `<span class="sel"><button data-k="${k}" aria-pressed="${D[k]}">${D[k] ? 'ON' : 'OFF'}</button></span>`;
  abrirHoja(t('ajustes'), `<div class="op"><b>${t('sonido')}</b>${sino('sonido')}</div><div class="op"><b>${t('vibra')}</b>${sino('vibra')}</div><div class="op"><b>${t('idioma')}</b><span class="sel">${Object.keys(T).map((l) => `<button data-l="${l}" aria-pressed="${l === lang}">${T[l].lang}</button>`).join('')}</span></div><button class="op" id="borra">${t('borrar')}</button><p class="nota">${t('creditos')}</p>`);
  hoja.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { D[b.dataset.k] = !D[b.dataset.k]; guardar(); S.sonar(D.sonido); abrirAjustes(); }; });
  hoja.querySelectorAll('[data-l]').forEach((b) => { b.onclick = () => { lang = D.lang = b.dataset.l; document.documentElement.lang = lang; guardar(); abrirAjustes(); }; });
  let s = 0; $('#borra', hoja).onclick = (e) => { if (!s++) { e.currentTarget.textContent = t('seguro'); return; } D = { ...VACIO, limpios: {}, dias: {}, vistos: {}, lang }; guardar(); cerrarHoja(); pintarInicio(); };
}

addEventListener('resize', () => { medir(); if (titulo) titulo.extra = null; if (escena === 'juego' && !J.fin) pintarHud(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { S.roce(0, 0); S.dormir(); } });
window.hebra = { get J() { return J; }, get D() { return D; }, jalar, deshacer, darPista, tic, ir: (i) => nuevo(CAMPANA[i], { idx: i, entrada: false }), dia: jugarDia, get escena() { return escena; } };
document.documentElement.lang = lang;
document.fonts?.ready.then(() => { sucio = true; });
pintarInicio(); requestAnimationFrame(cuadro);
