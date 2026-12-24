export const GRANA = "#B4122F", ANIL = "#17244F", CREMA = "#FFFDF8", MAIZ = "#F3B73B";
// ---------- tela: lienzo de punto de cruz a pantalla completa ----------
export function telar(cv) {
  const g = cv.getContext("2d"), S = { cols: 41, bg: GRANA, pts: new Map(), hop: 0, off: [0, 0], shake: 0, chispa: [] };
  const size = () => { const d = Math.min(3, devicePixelRatio || 1); cv.width = innerWidth * d; cv.height = innerHeight * d; S.c = cv.width / S.cols; S.rows = Math.ceil(cv.height / S.c); }; size(); addEventListener("resize", size);
  S.put = (x, y, col, born = performance.now()) => S.pts.set(x + "," + y, { x, y, col, born });
  S.clear = () => { S.pts.clear(); S.chispa = []; };
  S.burst = (x, y, col, n = 14) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = 6 + Math.random() * 16; S.chispa.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, t: performance.now(), col }); } };
  const cruz = (px, py, s, col) => { g.strokeStyle = col; g.lineWidth = s * .3; g.beginPath(); const a = s * .36; g.moveTo(px - a, py - a); g.lineTo(px + a, py + a); g.moveTo(px + a, py - a); g.lineTo(px - a, py + a); g.stroke(); };
  let last = performance.now();
  const frame = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now; const c = S.c;
    g.fillStyle = S.bg; g.fillRect(0, 0, cv.width, cv.height); g.lineCap = "round";
    g.fillStyle = S.bg === CREMA ? "#EFE9DD" : "rgba(255,255,255,.07)"; for (let y = 0; y < S.rows; y++) for (let x = 0; x < S.cols; x++) g.fillRect((x + .44) * c, (y + .44) * c, c * .12, c * .12);
    S.under?.(g, now, c, cruz);
    const hop = S.hop ? Math.abs(Math.sin((now - S.hop) / 1000 * Math.PI * 2.4)) * -2.6 * Math.max(0, 1 - (now - S.hop) / 1700) : 0, sx = S.vida ? Math.sin((now - S.hop) / 130) * .8 * Math.max(0, 1 - (now - S.hop) / 1700) : 0;
    for (const p of S.pts.values()) { const k = Math.min(1, (now - p.born) / 260); if (k <= 0) continue; const e = 1 + 2.2 * (1 - k) * Math.sin(k * 3.1) * .9, w = Math.sin(now / 420 + p.x * .5 + p.y * .35) * .05; cruz((p.x + .5 + S.off[0] + sx * (p.y - S.rows / 2) * -.03) * c, (p.y + .5 + S.off[1] + hop + w) * c, c * k * e, p.col); }
    S.chispa = S.chispa.filter(q => now - q.t < 800); for (const q of S.chispa) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 34 * dt; cruz(q.x * c, q.y * c, c * (1 - (now - q.t) / 800) * 1.1, q.col); }
    S.over?.(g, now, c, cruz); requestAnimationFrame(frame);
  }; requestAnimationFrame(frame); S.cruz = cruz; return S;
}
export const celdas = f => { const l = []; for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) if (f.en(x, y)) l.push([x, y]); return l; };
// ---------- sonido: todo se genera en el teléfono ----------
let A, M; export const snd = window.__snd = []; const nota = (n, x = "") => snd.push([Math.round(performance.now()), n, x]);
export function audio() { if (!A) { A = new (window.AudioContext || webkitAudioContext)(); M = A.createDynamicsCompressor(); const v = A.createGain(); v.gain.value = .8; M.connect(v); v.connect(A.destination); } A.resume(); return A; }
const hz = m => 440 * 2 ** ((m - 69) / 12);
export function marimba(m, when = 0, vel = 1) { const a = audio(), t = a.currentTime + when, f = hz(m); nota("marimba", m);
  for (const [k, v, d] of [[1, .5, .9], [3.93, .13, .22], [9.2, .035, .06]]) { if (f * k > 4000) continue; const o = a.createOscillator(), g = a.createGain(); o.frequency.value = f * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * vel, t + .004); g.gain.exponentialRampToValueAtTime(.0004, t + d * (1.25 - (m - 60) / 60)); o.connect(g); g.connect(M); o.start(t); o.stop(t + 1.4); } }
function voz(pts, { type = "sawtooth", f = null, q = 5, v = .3, noise = 0, trem = 0 } = {}, when = 0) { const a = audio(), t = a.currentTime + when, dur = pts[pts.length - 1][0], g = a.createGain(), o = a.createOscillator(); o.type = type; o.frequency.setValueAtTime(pts[0][1], t); pts.forEach(p => o.frequency.linearRampToValueAtTime(p[1], t + p[0]));
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.03, dur * .2)); g.gain.setValueAtTime(v, t + dur * .6); g.gain.linearRampToValueAtTime(0, t + dur); let n = o; if (f) { const b = a.createBiquadFilter(); b.type = "bandpass"; b.Q.value = q; f.forEach((x, i) => i ? b.frequency.linearRampToValueAtTime(x, t + dur * i / (f.length - 1)) : b.frequency.setValueAtTime(x, t)); o.connect(b); n = b; }
  if (trem) { const l = a.createOscillator(), lg = a.createGain(), m = a.createGain(); l.type = "square"; l.frequency.value = trem; lg.gain.value = .5; m.gain.value = .5; l.connect(lg); lg.connect(m.gain); n.connect(m); n = m; l.start(t); l.stop(t + dur); }
  n.connect(g); g.connect(M); o.start(t); o.stop(t + dur + .02); }
export const animal = { pollito() { for (const w of [0, .22, .44]) voz([[0, 2600], [.05, 3900], [.12, 2900]], { type: "sine", v: .22 }, w); }, gato() { voz([[0, 420], [.18, 690], [.45, 610], [.75, 360]], { f: [700, 1500, 1100, 600], q: 3, v: .9 }); }, perro() { for (const w of [0, .3]) voz([[0, 330], [.05, 420], [.17, 170]], { f: [500, 1000, 450], q: 1.5, v: .9 }, w); },
  buho() { voz([[0, 330], [.1, 392], [.32, 370]], { type: "sine", v: .5 }); voz([[0, 330], [.1, 392], [.6, 340]], { type: "sine", v: .5 }, .5); }, rana() { for (const w of [0, .42]) voz([[0, 170], [.28, 240]], { f: [900, 1700], q: 3, v: .9, trem: 32 }, w); }, vaca() { voz([[0, 130], [.3, 178], [1, 165], [1.3, 118]], { f: [300, 620, 520, 280], q: 2, v: 1 }); }, pez() { for (const w of [0, .15, .28]) voz([[0, 300], [.09, 950]], { type: "sine", v: .35 }, w); }, conejo() { for (const w of [0, .18, .36]) voz([[0, 260], [.1, 720]], { type: "triangle", v: .4 }, w); }, mariposa() { [84, 88, 91, 96].forEach((m, i) => marimba(m, i * .09, .5)); } };
export const canta = k => { nota("animal", k); audio(); animal[k](); };
export const di = (txt, lang) => { nota("voz", txt); try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.lang = { es: "es-MX", en: "en-US", ko: "ko-KR" }[lang]; u.rate = .92; speechSynthesis.speak(u); } catch {} };
// ---------- la cuchara: solo se mira el golpe agudo; no se graba nada ----------
export async function oido(cb) { const a = audio(), st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }), h = a.createBiquadFilter(), n = a.createAnalyser(); h.type = "highpass"; h.frequency.value = 4800; h.Q.value = .7; const h2 = a.createBiquadFilter(); h2.type = "highpass"; h2.frequency.value = 4800; n.fftSize = 1024; a.createMediaStreamSource(st).connect(h); h.connect(h2); h2.connect(n);
  const b = new Float32Array(1024); let base = .002, prev = 0, last = 0; const id = setInterval(() => { n.getFloatTimeDomainData(b); let p = 0; for (const x of b) p = Math.max(p, Math.abs(x)); const now = performance.now(); if (p > Math.max(.012, base * 5) && p > prev * 1.6 && now - last > 130) { last = now; cb(Math.min(1, p * 8)); } prev = p; if (p < base * 4) base = base * .97 + p * .03; }, 10); return () => { clearInterval(id); st.getTracks().forEach(t => t.stop()); }; }
// ---------- canciones de dominio público (Estrellita, Martinillo) ----------
export const ESTRELLITA = [60, 60, 67, 67, 69, 69, 67, 65, 65, 64, 64, 62, 62, 60, 67, 67, 65, 65, 64, 64, 62, 67, 67, 65, 65, 64, 64, 62, 60, 60, 67, 67, 69, 69, 67, 65, 65, 64, 64, 62, 62, 60].map(x => x + 12);
export const MARTINILLO = [60, 62, 64, 60, 60, 62, 64, 60, 64, 65, 67, 64, 65, 67, 67, 69, 67, 65, 64, 60, 67, 69, 67, 65, 64, 60, 60, 55, 60, 60, 55, 60].map(x => x + 12);
