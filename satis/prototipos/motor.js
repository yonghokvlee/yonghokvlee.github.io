// Lienzo, sonido y dibujos comunes de los prototipos.
const W = 390, cv = document.querySelector('canvas'), g = cv.getContext('2d');
let H = 780, S = 1, t = 0, dt = 0;
function medir() { const w = Math.min(innerWidth, innerHeight * 0.6 > 360 ? innerHeight * 0.6 : innerWidth), d = Math.min(3, devicePixelRatio || 1); H = innerHeight * W / w; cv.width = w * d; cv.height = innerHeight * d; cv.style.width = w + 'px'; cv.style.height = innerHeight + 'px'; S = w * d / W; }
addEventListener('resize', medir); medir();
const LN = (() => { const q = new URLSearchParams(location.search).get('l'), n = q || navigator.language || 'es'; return n.startsWith('ko') ? 2 : n.startsWith('en') ? 1 : 0; })(); let L10 = LN;
const T = (a) => Array.isArray(a) ? a[L10] ?? a[0] : a;
// Animaciones por tiempo
let tws = [], tms = [];
const E3 = (x) => 1 - (1 - x) ** 3, EB = (x) => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2, EI = (x) => x * x * x;
const tw = (o, k, to, d, e = E3, w = 0) => tws.push({ o, k, to, d, e, s: t + w, f: null });
const luego = (s, f) => tms.push({ s: t + s, f });
const limpiar = () => { tws = []; tms = []; };
function pasoTiempo() { for (const a of tws) if (t >= a.s) { a.f ??= a.o[a.k]; const x = Math.min(1, (t - a.s) / a.d); a.o[a.k] = a.f + (a.to - a.f) * a.e(x); a.z = x >= 1; } tws = tws.filter((a) => !a.z); const h = tms.filter((a) => t >= a.s); tms = tms.filter((a) => t < a.s); h.forEach((a) => a.f()); }
// Sonido
let ac = null, callado = false; const despertar = () => { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume?.(); };
function nota(f, d = 0.18, v = 0.16, tipo = 'triangle', w = 0, f2) { if (!ac || callado) return; const o = ac.createOscillator(), a = ac.createGain(), s = ac.currentTime + w; o.type = tipo; o.frequency.setValueAtTime(f, s); if (f2) o.frequency.exponentialRampToValueAtTime(f2, s + d); a.gain.setValueAtTime(v, s); a.gain.exponentialRampToValueAtTime(0.001, s + d); o.connect(a).connect(ac.destination); o.start(s); o.stop(s + d); }
function ruido(d = 0.16, v = 0.25, f1 = 900, f2 = 5200) { if (!ac || callado) return; const n = ac.sampleRate * d | 0, b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), q = ac.createBiquadFilter(), a = ac.createGain(), c = ac.currentTime; s.buffer = b; q.type = 'bandpass'; q.Q.value = 1.2; q.frequency.setValueAtTime(f1, c); q.frequency.exponentialRampToValueAtTime(f2, c + d); a.gain.setValueAtTime(v, c); a.gain.exponentialRampToValueAtTime(0.001, c + d); s.connect(q).connect(a).connect(ac.destination); s.start(); }
const zas = () => { ruido(); navigator.vibrate?.(12); }, bien = () => { [523, 659, 784, 1047].forEach((f, i) => nota(f, 0.32, 0.13, 'triangle', i * 0.07)); navigator.vibrate?.([10, 40, 20]); }, mal = () => nota(190, 0.22, 0.2, 'sine', 0, 95), toc = (f = 420) => nota(f, 0.08, 0.14, 'sine');
// Texto
const fu = (s, p = 700) => `${p} ${s}px Bar, system-ui, sans-serif`;
function lineas(s, ancho) { const o = []; let l = ''; for (const p of s.split(' ')) { const n = l ? l + ' ' + p : p; if (g.measureText(n).width > ancho && l) { o.push(l); l = p; } else l = n; } o.push(l); return o; }
function txt(s, x, y, z, c, { p = 700, al = 'left', an = 350, h = 1.16, a = 1 } = {}) { g.save(); g.globalAlpha *= a; g.font = fu(z, p); g.fillStyle = c; g.textAlign = al; g.textBaseline = 'alphabetic'; const l = lineas(s, an); l.forEach((q, i) => g.fillText(q, x, y + i * z * h)); g.restore(); return l.length * z * h; }
// Formas
const cam = (p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
const area = (p) => Math.abs(p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y; }, 0) / 2);
const medio = (p) => { let a = 0, X = 0, Y = 0; p.forEach(([x, y], i) => { const [u, v] = p[(i + 1) % p.length], k = x * v - u * y; a += k; X += (x + u) * k; Y += (y + v) * k; }); return a ? [X / (3 * a), Y / (3 * a)] : p[0] || [0, 0]; };
function tajo(p, a, b, s) { const nx = -(b[1] - a[1]) * s, ny = (b[0] - a[0]) * s, d = ([x, y]) => (x - a[0]) * nx + (y - a[1]) * ny, o = []; p.forEach((q, i) => { const r = p[(i + 1) % p.length], d1 = d(q), d2 = d(r); if (d1 >= 0) o.push(q); if (d1 * d2 < 0) { const k = d1 / (d1 - d2); o.push([q[0] + (r[0] - q[0]) * k, q[1] + (r[1] - q[1]) * k]); } }); return o; }
const circ = (x, y, r, n = 72, f = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, q = r * (1 + f * Math.sin(a * 5 + 1) + f * 0.6 * Math.sin(a * 9)); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; });
const bola = (x, y, r, c) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); };
const lin = (x, y, u, v, w, c) => { g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'round'; g.stroke(); };
const az = (n) => { let s = n; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
// Canche
const P = (s) => new Path2D(s), CH = { cola: P('M-15 -12 C-24 -16 -25 -25 -20 -28'), cuerpo: P('M-17 -9 Q-18 -21 -6 -21 H10 Q17 -21 16 -9 Z'), moch: P('M-7 -21 Q-8 -32 1 -32 Q8 -32 7 -21 Z'), cab: P('M9 -17 Q8 -34 18 -34 Q27 -34 28 -27 L34 -24 Q35 -18 27 -18 Q22 -15 16 -15 Z'), ore: P('M14 -33 Q8 -34 9 -24 Q13 -23 17 -30 Z') };
function canche(x, y, k = 1, { flip = 1, rot = 0, corre = 0, boca = 0, susto = 0 } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(k * flip, k); g.lineCap = 'round'; g.lineWidth = 5; g.strokeStyle = '#C98A2B';
  g.save(); g.translate(-15, -12); g.rotate(Math.sin(t * 14) * 0.14); g.translate(15, 12); g.stroke(CH.cola); g.restore();
  [-15, -8, 7, 13].forEach((a, i) => { const q = corre ? Math.sin(t * 26 + i * 2.2) * 5 : 0; lin(a, -9, a + q, 0, 5, '#C98A2B'); });
  g.fillStyle = '#E8AE4A'; g.fill(CH.cuerpo); g.fillStyle = '#C23B2A'; g.fill(CH.moch); lin(-4, -26, 4, -26, 2.5, '#F6D58A');
  if (boca > 0) { g.beginPath(); g.moveTo(22, -18); g.lineTo(33, -18 + boca * 7); g.lineTo(26, -14 + boca * 3); g.closePath(); g.fillStyle = '#C98A2B'; g.fill(); }
  g.fillStyle = '#E8AE4A'; g.fill(CH.cab); g.fillStyle = '#A86C1C'; g.fill(CH.ore); bola(22, -27, susto ? 3.4 : 2, susto ? '#fff' : '#10262B'); if (susto) bola(22.6, -27, 1.6, '#10262B'); bola(33, -23.5, 2.2, '#10262B'); g.restore();
}
function hueso(x, y, k = 1, r = -0.4) { g.save(); g.translate(x, y); g.rotate(r); g.scale(k, k); g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 8; lin(-9, 0, 9, 0, 8, '#FFF6E2'); [[-12, -4], [-12, 4], [12, -4], [12, 4]].forEach(([a, b]) => bola(a, b, 5.6, '#FFF6E2')); g.restore(); }
let chis = []; const chispas = (x, y, c = ['#FFC63A', '#fff'], n = 26, v = 260) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, q = v * (0.3 + Math.random()); chis.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 90, r: 1.5 + Math.random() * 4, c: c[i % c.length], v: 0.6 + Math.random() * 0.5, s: t }); } };
function dibChispas() { chis = chis.filter((c) => t - c.s < c.v); for (const c of chis) { c.vy += 620 * dt; c.x += c.vx * dt; c.y += c.vy * dt; g.globalAlpha = 1 - (t - c.s) / c.v; bola(c.x, c.y, c.r, c.c); } g.globalAlpha = 1; }
const pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * W / r.width]; };
let antes = 0; function correr(f) { const q = (n) => { dt = Math.min(0.034, (n - antes) / 1000 || 0); antes = n; t += dt; pasoTiempo(); g.setTransform(S, 0, 0, S, 0, 0); f(); requestAnimationFrame(q); }; requestAnimationFrame(q); }
