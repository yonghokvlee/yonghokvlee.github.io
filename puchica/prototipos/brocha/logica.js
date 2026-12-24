import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
// El Brocha: un dedo. Mantener = estirarse a jalar gente. Soltar = regresar a la puerta.
const cv = document.getElementById('hud'), g = cv.getContext('2d'), D = Math.min(3, window.devicePixelRatio || 1);
let W, H, S; const mide = () => { H = innerHeight; W = Math.min(innerWidth, H * 0.62); S = W / 393; cv.width = W * D; cv.height = H * D; cv.style.width = W + 'px'; cv.style.height = H + 'px'; }; addEventListener('resize', () => { mide(); });
const L = { es: { t: 'El Brocha', s: 'Vos cobrás. Vos jalás gente.', ap: 'Mantené apretado', su: '¡Soltá!', ota: 'Otra vez', rec: 'Récord', pelo: '¡Por un pelito!', par: '¡Parada!', jala: '¡Subite, subite!', nuevo: '¡Récord nuevo!', gente: 'pasajeros entregados', torre: 'La torre más alta: {n}', cae: '¡Se cayeron {n}!', lleva: 'x{n}', sigue: '¡Seguimos cargando!', toca: '¡Tocá la parada!', ya: '¡Ya me bajo!', fiesta: '¡Fiesta!', casi: 'Te faltaron {n} para tu récord' },
  en: { t: 'El Brocha', s: 'You’re the bus hustler. Fill it up.', ap: 'Press and hold', su: 'Let go!', ota: 'Again', rec: 'Best', pelo: 'So close!', par: 'Bus stop!', jala: 'Hop on, hop on!', nuevo: 'New best!', gente: 'passengers delivered', torre: 'Tallest tower: {n}', cae: '{n} fell off!', lleva: 'x{n}', sigue: 'Keep loading!', toca: 'Touch the bus stop!', ya: 'I’m out!', fiesta: 'Party time!', casi: '{n} short of your best' },
  ko: { t: 'El Brocha', s: '버스 조수가 되어 손님을 태우세요', ap: '꾹 누르세요', su: '놓으세요!', ota: '한 판 더', rec: '최고', pelo: '아슬아슬!', par: '정류장!', jala: '타세요, 타세요!', nuevo: '최고 기록!', gente: '명을 데려다줬어요', torre: '가장 높은 탑: {n}명', cae: '{n}명이 떨어졌어요!', lleva: 'x{n}', sigue: '더 태우자!', toca: '정류장을 잡으세요!', ya: '나 내릴래요!', fiesta: '잔치다!', casi: '최고 기록까지 {n}명 모자랐어요' } };
const idioma = new URLSearchParams(location.search).get('l') || (navigator.language || 'es').slice(0, 2), tr = (k, n) => (L[idioma] || L.es)[k].replace('{n}', n);
const GR = "'Bowlby',CoreanoFuerte,'Malgun Gothic','Apple SD Gothic Neo',sans-serif", TX = "'BarlowS','Malgun Gothic','Apple SD Gothic Neo',sans-serif";
// ---------- sonido ----------
let ac = null; const buf = {}; function audio() { if (ac) { if (ac.state === 'suspended') ac.resume(); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); for (const k in SON) ac.decodeAudioData(Uint8Array.from(atob(SON[k]), (c) => c.charCodeAt(0)).buffer).then((b) => { buf[k] = b; }); } catch { ac = null; } }
const suena = (k, r = 1, v = 0.6) => { if (!ac || !buf[k]) return; const s = ac.createBufferSource(), q = ac.createGain(); s.buffer = buf[k]; s.playbackRate.value = r; q.gain.value = v; s.connect(q).connect(ac.destination); s.start(); };
const zum = (f0, f1, d, v = 0.12, tipo = 'triangle') => { if (!ac) return; const o = ac.createOscillator(), q = ac.createGain(), t = ac.currentTime; o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); q.gain.setValueAtTime(v, t); q.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(q).connect(ac.destination); o.start(); o.stop(t + d); };
const ESCALA = [1, 1.122, 1.26, 1.498, 1.682, 2, 2.245, 2.52, 2.997, 3.364], vibra = (n) => { try { navigator.vibrate && navigator.vibrate(n); } catch { /* sin vibrador */ } };
// ---------- partida ----------
let best = 0; try { best = +localStorage.getItem('brocha') || 0; } catch { /* sin guardado */ }
let z, dedo = false; const X0 = 158, X1 = 356, CY = () => H / S * 0.70, carril = { moto: 201, orilla: 274, lejos: 334 };
const LEJOS = 900; let salto = 0; // la primera gente ya va entrando a la pantalla
function nueva(est) { nueva1(est); if (est === 'portada') for (let i = 0; i < 19; i++) { const [x, y] = lugar(i); z.torre.push({ v: 1, c: (i * 5 + (i >> 2)) % 6, que: i === 17 ? 'gallina' : 'p', x, y, x0: x, y0: y, e: 1, ya: 1, f: i }); } }
function nueva1(est) { z = { est, t: 0, y: 0, vel: 210, r: 0, r0: 0, fuera: 0, cosas: [], prox: 0, torre: [], puntos: 0, vidas: 3, vuelan: [], chispas: [], letras: [], sac: 0, lento: 0, inv: 0, esc: 0, tramo: 0, seg: 0, racha: 0, alta: 0, tieso: 0, pelo: -9, brillo: 0, ancho: 1, fiesta: 0, quieto: 0, avisa: 0, tut: est === 'juega' && !best ? 0 : 9, muere: 0, mece: 0, mv: 0, visto: 0, golpe: 0 }; salto = est === 'juega' ? 1140 : 900; }
const az = (a, b) => a + Math.random() * (b - a), uno = (l) => l[Math.floor(Math.random() * l.length)];
const pon = (k, x, dy, m = {}) => z.cosas.push({ k, x, y: -90 - LEJOS - dy * z.ancho + salto, c: Math.floor(Math.random() * 6), f: Math.random() * 6, ...m });
// Cada tramo es una pregunta: ¿hasta dónde te estirás y cuándo regresás?
const T = {
  fila: () => { const n = 3 + Math.floor(Math.random() * 2); for (let i = 0; i < n; i++) pon('p', carril.orilla + az(-6, 6), i * 46); return n * 46 + 70; },
  lejos: () => { for (let i = 0; i < 3; i++) pon('p', carril.lejos, i * 44); return 210; },
  poste: () => { for (let i = 0; i < 2; i++) pon('p', carril.orilla, i * 46); pon('poste', 256, 170); for (let i = 0; i < 2; i++) pon('p', carril.orilla + 14, 262 + i * 46); return 390; },
  moto: () => { pon('p', carril.orilla, 0); pon('p', carril.lejos, 46); pon('moto', carril.moto, 190, { v: 90 }); pon('p', carril.orilla, 250); return 340; },
  carreta: () => { pon('p', carril.orilla, 0); pon('p', carril.orilla, 46); pon('carreta', carril.lejos + 4, 60); pon('p', carril.lejos, 180); pon('p', carril.lejos, 224); return 330; },
  codicia: () => { pon('poste', 256, 0); for (let i = 0; i < 5; i++) pon('p', i % 2 ? carril.lejos : carril.orilla, 78 + i * 40); pon('poste', 256, 330); return 450; },
  doble: () => { pon('moto', carril.moto, 0, { v: 60 }); for (let i = 0; i < 3; i++) pon('p', carril.orilla, 110 + i * 40); pon('moto', carril.moto, 330, { v: 60 }); return 430; },
  gallina: () => { pon('gallina', 270, 90); pon('p', carril.orilla, 210); pon('p', carril.lejos, 250); return 330; },
  dona: () => { pon('p', carril.lejos, 0, { v3: 1, c: 4 }); pon('poste', 256, 130); pon('p', carril.orilla, 220, { v3: 1, c: 2 }); return 320; },
  marimba: () => { pon('marimba', 316, 60); return 170; },
  gentio: () => { for (let i = 0; i < 22; i++) pon('p', i % 2 ? carril.lejos : carril.orilla, i * 34); return 800; },
  slalom: () => { for (let i = 0; i < 3; i++) { pon('poste', 256, i * 190); pon('p', carril.orilla, 80 + i * 190); pon('p', carril.lejos, 112 + i * 190); } return 610; },
};
const ORDEN = ['fila', 'poste', 'lejos', 'fila', '', 'moto', 'gallina', 'codicia', 'carreta', '', 'dona', 'poste', 'marimba', 'gentio', ''];
function siembra() { z.ancho = Math.max(1, z.vel / 285); return siembra1() * z.ancho; }
function siembra1() {
  if (z.tut === 0) { z.tut = 1; for (let i = 0; i < 4; i++) pon('p', carril.orilla, i * 46); pon('poste', 256, 330, { ens: 1 }); for (let i = 0; i < 4; i++) pon('p', i % 2 ? carril.lejos : carril.orilla, 430 + i * 44); return 700; }
  const n = z.tramo++; if (n % 5 === 4) { pon('parada', 0, 60, { pri: !z.hubo }); z.hubo = 1; return 350; }
  const cual = ORDEN[n] || (z.ult === 'marimba' ? 'gentio' : n % 15 === 12 ? 'marimba' : uno(['poste', 'moto', 'codicia', 'doble', 'slalom', 'carreta', 'gallina', 'dona', 'fila', 'lejos'].filter((c) => c !== z.ult))); z.ult = cual;
  return T[cual]() + Math.max(20, 80 - n * 3);
}
const letra = (t, x, y, tam = 26, c = '#FFC61A') => { z.letras = z.letras.filter((l) => Math.abs(l.y - l.e * 34 - y) > (l.tam + tam) * 0.55 || Math.abs(l.x - x) > 150); return z.letras.push({ t, x, y, tam, c, e: 0 }); };
const suma = () => z.torre.reduce((a, p) => a + p.v, 0), veces = (n) => 1 + Math.floor(n / 10);
const chispa = (x, y, n, c) => { for (let i = 0; i < n; i++) z.chispas.push({ x, y, vx: az(-150, 150), vy: az(-240, 20), e: 0, c: c || uno(['#FFC61A', '#E8609A', '#2C8C99', '#FFF6E0']), l: az(3, 7) }); };
const lugar = (i) => { const f = Math.floor(i / 4), k = i % 4; return [80 + (k - 1.5) * 31 + (f % 2 ? 8 : -8), CY() - 92 - f * 27]; };
function jala(o) { const que = o.k; o.k = 'x'; if (que === 'marimba') { z.fiesta = 6; letra(tr('fiesta'), 196, CY() - 230, 56); suena('marimba', 1, 1); chispa(o.x, o.y, 30); z.golpe = 1; return; } const n = z.torre.length, antes = suma(), v = que === 'gallina' ? 5 : o.v3 ? 3 : 1, [x, y] = lugar(n); z.quieto = 0; if (v > 1) { letra('+' + v, o.x - 30, o.y - 50, 34); suena('cabal', 1.3, 0.6); } if (z.est === 'portada' && n > 27) z.torre.length = 19; z.torre.push({ v, que, v3: o.v3, c: o.c, x: o.x, y: o.y, x0: o.x, y0: o.y, tx: x, ty: y, e: 0, f: Math.random() * 6 }); z.racha++; z.alta = Math.max(z.alta, antes + v); suena('bulto', ESCALA[Math.min(9, z.racha - 1)] * 0.9, 0.7); vibra(8); chispa(o.x, o.y - 10, 4, '#FFF6E0'); z.mv += 0.9; if (veces(antes + v) > veces(antes)) { letra('x' + veces(antes + v), 80, Math.max(118, CY() - 222 - Math.floor(n / 4) * 27), 52); suena('cabal', 1 + antes / 40, 0.7); z.golpe = 0.6; } }
function choca(o) { if (z.inv > 0) return; const n = suma(); z.vidas--; z.inv = 1.5; z.lento = 0.45; z.sac = 1; z.golpe = 1; z.tieso = 0.7; suena('paso', 0.7, 0.9); zum(240, 50, 0.35, 0.3, 'sawtooth'); vibra(90);
  for (const p of z.torre) z.vuelan.push({ ...p, vx: az(-120, 260), vy: az(-420, -150), g: az(-7, 7), a: 0, e: 0 }); z.torre = []; z.racha = 0; if (n) letra(tr('cae', n), 196, CY() - 210, 30, '#FFF6E0'); chispa(X0 + z.r * (X1 - X0), CY(), 14, '#FFF6E0'); if (o.k === 'moto') { o.v = -900; o.gira = 1; } if (z.vidas <= 0) { z.est = 'muere'; z.muere = 0; } }
function entrega() { const n = suma(); suena('bocina', 1, 0.8); if (n) { const m = veces(n), s = n * m; z.puntos += s; z.lento = 0.16; z.brillo = Math.min(1, 0.25 + n / 40); letra('+' + s, 196, CY() - 215, Math.min(104, 54 + s)); if (m > 1) letra(`${n} x ${m}`, 196, CY() - 140, 32, '#FFF6E0'); suena('marimba', 1, 0.8); z.torre.forEach((p, i) => z.vuelan.push({ ...p, baja: 1, d: i * 0.028, e: 0, x0: p.x, y0: p.y, tx: 290 + (i % 3) * 26, ty: CY() - 40 + (i % 5) * 18 })); z.torre = []; chispa(80, CY() - 120, Math.min(90, 14 + n * 3)); vibra([20, 30, 20]); } z.esc = (z.esc + 1) % 4; z.vel = Math.min(410, z.vel + 16); }
nueva('portada');
const alc = () => X0 + z.r * (X1 - X0);
function paso(dt) {
  z.t += dt; if (z.lento > 0) { z.lento -= dt; dt *= 0.22; } const cy = CY(), juega = z.est === 'juega';
  // Primera vez: el mundo casi se detiene hasta que se suelta frente al poste.
  let k = 1; if (juega && z.tut < 3) { const po = z.cosas.find((o) => o.ens); if (z.tut === 1 && z.cosas.some((o) => o.k === 'p' && cy - o.y < 40) && !dedo) k = 0.06; if (z.tut === 1 && dedo) z.tut = 2; if (z.tut === 2 && po && cy - po.y < 78) { if (dedo) k = 0.05; else z.tut = 3; } }
  const v = z.est === 'fin' ? 40 : z.est === 'muere' ? z.vel * Math.max(0, 1 - z.muere) : z.vel, dy = v * dt * k; z.y += dy; if (juega) z.vel = Math.min(410, z.vel + dt * 1.2);
  if (juega || z.est === 'portada') { z.prox -= dy; if (z.prox <= 0) z.prox = z.est === 'portada' ? (T.fila(), 420) : siembra(); if (salto && z.est === 'juega') { z.prox -= salto; salto = 0; } }
  if (z.est === 'portada') dedo = z.cosas.some((o) => o.k === 'p' && o.y < cy + 10 && cy - o.y < 70);
  z.tieso = Math.max(0, z.tieso - dt); const quiere = dedo && !z.tieso && z.est !== 'muere' && z.est !== 'fin' ? 1 : 0, r0 = z.r; z.r += quiere ? Math.min(1 - z.r, dt * 3.4) : -Math.min(z.r, dt * 7.5); if (z.r > 0.3) z.visto = z.t; if (r0 > 0.05 && z.r <= 0.05) { z.racha = 0; z.mv += 1.5; }
  const x = alc(); z.inv -= dt;
  for (const o of z.cosas) { const a = o.y; o.y += dy + (o.v || 0) * dt * k; if (o.k === 'gallina') o.x = 262 + Math.sin(z.t * 2.6 + o.f) * 66;
    if ((o.k === 'p' || o.k === 'gallina' || o.k === 'marimba') && (z.fiesta > 0 ? o.y > cy - 230 && o.y < cy + 20 : Math.abs(o.y - cy) < 26 && x > o.x - 20 && z.r > 0.1)) jala(o);
    else if (o.k === 'poste' || o.k === 'moto' || o.k === 'carreta') { const m = o.k === 'carreta' ? 24 : o.k === 'moto' ? 28 : 17, cb = o.k === 'poste' ? 20 : o.k === 'moto' ? 26 : 12, al = o.x - (o.k === 'carreta' ? 30 : 14); if (Math.abs(o.y - cy - cb) < m && x > al && juega && z.fiesta <= 0) { if (!o.dio) { o.dio = 1; choca(o); } } if (juega && a <= cy && o.y > cy && !o.dio && z.r < 0.6 && z.t - z.visto < 0.15 && z.t - z.pelo > 3 && z.torre.length) { z.pelo = z.t; z.puntos += 1; letra(tr('pelo'), 214, cy - 78, 25, '#FFF6E0'); suena('cabal', 1.5, 0.5); } }
    else if (o.k === 'parada' && !o.dio && Math.abs(o.y + 10 - cy) < 62 && x > 262) { o.dio = 1; if (juega) entrega(); } else if (o.k === 'parada' && !o.dio && a <= cy + 52 && o.y > cy + 52 && juega) { z.esc = (z.esc + 1) % 4; if (suma() > 7) letra(tr('sigue'), 196, cy - 215, 32); } }
  z.cosas = z.cosas.filter((o) => o.k !== 'x' && o.y < H / S + 60 && o.y > -2600);
  z.fiesta = Math.max(0, z.fiesta - dt); z.brillo = Math.max(0, z.brillo - dt * 1.6); if (juega && z.tut > 2) { z.quieto += dt; if (z.quieto > 3.6 && z.torre.length > 1) { z.quieto = 2.9; const p = z.torre.pop(); z.vuelan.push({ ...p, vx: 150, vy: -260, g: 4, a: 0, e: 0 }); letra(tr('ya'), 200, p.y - 20, 24, '#FFF6E0'); zum(500, 260, 0.15, 0.1); } }
  z.torre.forEach((p, i) => { p.e = Math.min(1, p.e + dt * 3.6); [p.tx, p.ty] = lugar(i); const e = p.e; p.x = p.x0 + (p.tx - p.x0) * e; p.y = p.y0 + (p.ty - p.y0) * e - Math.sin(e * Math.PI) * 90; if (e >= 1 && !p.ya) { p.ya = 1; z.golpe = Math.max(z.golpe, 0.25); } });
  for (const p of z.vuelan) { p.e += dt; if (p.baja) { const e = Math.max(0, Math.min(1, (p.e - p.d) * 2.2)); p.x = p.x0 + (p.tx - p.x0) * e; p.y = p.y0 + (p.ty - p.y0) * e - Math.sin(e * Math.PI) * 80 + (e >= 1 ? 0 : 0); if (e >= 1) p.ty += dy; if (e >= 1) p.y = p.ty; } else { p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.g * dt; } } z.vuelan = z.vuelan.filter((p) => p.y < H / S + 80);
  for (const c of z.chispas) { c.e += dt; c.vy += 620 * dt; c.x += c.vx * dt; c.y += c.vy * dt; } z.chispas = z.chispas.filter((c) => c.e < 0.8); for (const l of z.letras) l.e += dt; z.letras = z.letras.filter((l) => l.e < 1.1);
  // La torre se mece como resorte: se inclina hacia donde va Chepe.
  const meta = -z.r * 0.5 + Math.sin(z.t * 6) * 0.12; z.mv += (meta - z.mece) * 60 * dt; z.mv *= Math.exp(-5 * dt); z.mece += z.mv * dt * 3; z.sac = Math.max(0, z.sac - dt * 2.6); z.golpe = Math.max(0, z.golpe - dt * 4);
  if (z.est === 'muere') { z.muere += dt; if (z.muere > 0.75) { z.est = 'fin'; z.fin = 0; z.nuevo = z.puntos > best; z.previo = best; if (z.nuevo) { best = z.puntos; try { localStorage.setItem('brocha', best); } catch { /* sin guardado */ } suena('marimba', 1, 0.8); } } } else if (z.est === 'fin') z.fin += dt;
}
