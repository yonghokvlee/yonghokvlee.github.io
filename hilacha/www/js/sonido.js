// Sonidos hechos con Web Audio: nada grabado, nada que descargar.
let ac, sal, ruido, prendido = true, activo = null;
export const sonar = (v) => { prendido = v; if (sal) sal.gain.value = v ? 0.55 : 0; };
export function despertar() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ac = new AC(); sal = ac.createGain(); sal.gain.value = prendido ? 0.55 : 0;
  const co = ac.createDynamicsCompressor(); sal.connect(co); co.connect(ac.destination);
  ruido = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  prenderMusica();
}
export function dormir() { if (ac && ac.state === 'running') ac.suspend(); }
const ESC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
const nota = (k, base = 262) => base * 2 ** (ESC[Math.min(k, ESC.length - 1)] / 12);
function tocar(f, { t = 0, d = 0.5, v = 0.3, tipo = 'triangle', arm = 3.98 } = {}) {
  if (!ac) return; const T = ac.currentTime + t;
  for (const [m, a, dd] of [[1, 1, d], [arm, 0.22, d * 0.35]]) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.value = f * m;
    g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v * a, T + 0.004); g.gain.exponentialRampToValueAtTime(0.0008, T + dd);
    o.connect(g); g.connect(sal); o.start(T); o.stop(T + dd + 0.02);
  }
}
function soplo(f, { t = 0, d = 0.05, v = 0.2, q = 1.2 } = {}) {
  if (!ac) return; const T = ac.currentTime + t, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = ruido; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q;
  g.gain.setValueAtTime(v, T); g.gain.exponentialRampToValueAtTime(0.0008, T + d); s.connect(b); b.connect(g); g.connect(sal); s.start(T, Math.random() * 0.8); s.stop(T + d + 0.02);
}
/** Roce continuo mientras corre el hilo; sube de tono con el avance. */
export function roce(cuantos, avance) {
  if (!ac) return;
  if (!activo && cuantos) {
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(), am = ac.createGain();
    s.buffer = ruido; s.loop = true; b.type = 'bandpass'; b.Q.value = 2.6; g.gain.value = 0;
    l.type = 'sawtooth'; l.frequency.value = 38; lg.gain.value = 0.5; am.gain.value = 0.6; l.connect(lg); lg.connect(am.gain);
    s.connect(b); b.connect(am); am.connect(g); g.connect(sal); s.start(); l.start(); activo = { s, b, g, l };
  }
  if (!activo) return;
  const T = ac.currentTime;
  activo.g.gain.setTargetAtTime(cuantos ? 0.2 + 0.05 * Math.min(3, cuantos) : 0, T, 0.025);
  if (cuantos) { activo.b.frequency.setTargetAtTime(700 + 2100 * avance, T, 0.03); activo.l.frequency.setTargetAtTime(34 + 40 * avance, T, 0.03); }
}
export const suelta = (k) => { tocar(nota(k), { d: 0.7, v: 0.26 }); soplo(2600, { d: 0.05, v: 0.12 }); };
/** Un golpe que crece: nota corta que sube con el número. */
export const carga = (m) => { tocar(nota(m + 1), { d: 0.28, v: 0.15 }); tocar(nota(m + 3), { t: 0.08, d: 0.4, v: 0.13 }); };
export const traba = () => { tocar(110, { d: 0.22, v: 0.34, tipo: 'sine', arm: 2.7 }); soplo(420, { d: 0.07, v: 0.3 }); };
export const toque = () => soplo(1700, { d: 0.03, v: 0.18 });
export const nones = () => { tocar(98, { d: 0.14, v: 0.25, tipo: 'sine' }); tocar(92, { t: 0.09, d: 0.16, v: 0.22, tipo: 'sine' }); };
export const maquina = (n = 9) => { for (let i = 0; i < n; i++) { const t = i * 0.052; soplo(950, { t, d: 0.03, v: 0.34, q: 2 }); soplo(3300, { t: t + 0.024, d: 0.018, v: 0.12 }); } };
export const color = (k) => [0, 2, 4].forEach((j) => tocar(nota(k + j, 262), { t: 0.05 * j, d: 0.9, v: 0.2 }));
export const triunfo = () => [0, 2, 3, 5, 7, 8].forEach((k, i) => tocar(nota(k, 262), { t: i * 0.09, d: 1.3, v: 0.24 }));

/** Maullido corto: dos deslizamientos y un filtro que abre y cierra la boca. */
export function miau() {
  if (!ac) return; const T = ac.currentTime, o = ac.createOscillator(), b = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; b.type = 'bandpass'; b.Q.value = 3.2;
  for (const [p, a] of [[o.frequency, [520, 760, 700, 430]], [b.frequency, [900, 2300, 1700, 800]]]) { p.setValueAtTime(a[0], T); p.linearRampToValueAtTime(a[1], T + 0.1); p.linearRampToValueAtTime(a[2], T + 0.26); p.linearRampToValueAtTime(a[3], T + 0.46); }
  g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(0.32, T + 0.06); g.gain.setValueAtTime(0.3, T + 0.26); g.gain.linearRampToValueAtTime(0, T + 0.48); o.connect(b); b.connect(g); g.connect(sal); o.start(T); o.stop(T + 0.5);
}

/* ---------- Música inventada nota por nota: marimba con ritmo de cumbia, o calimba tranquila ---------- */
let conMusica = true, mus = null, sigT = 0, compas = 0, voz = 4, estilo = 'alegre', amb = { id: 'taller' }, tema = null;
const ACORDES = [[0, 4, 7, 11], [9, 12, 16, 19], [5, 9, 12, 16], [7, 11, 14, 17]], PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
// Vueltas de acordes [grado, menor]. Cada lugar usa una.
const VUELTAS = [[[0, 0], [5, 0], [7, 0], [0, 0]], [[9, 1], [5, 0], [0, 0], [7, 0]], [[0, 0], [9, 1], [5, 0], [7, 0]], [[9, 1], [7, 0], [5, 0], [4, 0]], [[0, 0], [7, 0], [9, 1], [5, 0]]];
export function musica(v) { conMusica = v; if (mus) mus.gain.setTargetAtTime(v ? 1 : 0, ac.currentTime, 0.4); }
/** Cambia el ánimo: cual = 'alegre' o 'calma'; lugar = { id, tono, vel, menor, lleno } del capítulo. */
export function ambiente(cual, lugar = amb) { if (cual !== estilo || lugar.id !== amb.id) { tema = null; compas = 0; } estilo = cual; amb = lugar; }
function lamina(f, T, v, dur = 1) {
  for (const [m, a, d] of [[1, 1, 1.9 * dur], [5.4, 0.1, 0.12], [2, 0.12, 0.8 * dur]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v * a, T + 0.006); g.gain.exponentialRampToValueAtTime(0.0006, T + d); o.connect(g); g.connect(mus); o.start(T); o.stop(T + d + 0.05); }
}
function colchon(ac0, T, d, k) { for (const s of ac0.slice(0, 3)) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = 131 * k * 2 ** (s / 12); g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(0.028, T + d * 0.4); g.gain.linearRampToValueAtTime(0, T + d * 1.15); o.connect(g); g.connect(mus); o.start(T); o.stop(T + d * 1.2); } }
function marimba(f, T, v) { for (const [m, a, d] of [[1, 1, 0.42], [4, 0.28, 0.1], [9.2, 0.07, 0.04]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v * a, T + 0.003); g.gain.exponentialRampToValueAtTime(0.0005, T + d); o.connect(g); g.connect(mus); o.start(T); o.stop(T + d + 0.02); } }
function bajo(f, T, d) { const o = ac.createOscillator(), b = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; b.type = 'lowpass'; b.frequency.value = 520; g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(0.15, T + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, T + d); o.connect(b); b.connect(g); g.connect(mus); o.start(T); o.stop(T + d + 0.02); }
function golpe(f0, f1, T, d, v) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f0, T); o.frequency.exponentialRampToValueAtTime(f1, T + d * 0.5); g.gain.setValueAtTime(v, T); g.gain.exponentialRampToValueAtTime(0.0008, T + d); o.connect(g); g.connect(mus); o.start(T); o.stop(T + d + 0.02); }
function guiro(T, d, v) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; b.type = 'bandpass'; b.frequency.value = 5200; b.Q.value = 1.4; g.gain.setValueAtTime(0.0008, T); g.gain.linearRampToValueAtTime(v, T + d * 0.35); g.gain.exponentialRampToValueAtTime(0.0006, T + d); s.connect(b); b.connect(g); g.connect(mus); s.start(T, Math.random() * 0.8); s.stop(T + d + 0.02); }
/** La tonada de cada lugar: siempre la misma para ese lugar, así se vuelve conocida. */
function componer() {
  let s = [...(amb.id || 'x')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 99991, 7) + 3; const az = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const RIT = ['x..x..x.x.x.x...', 'x.x..x..x..x.x..', '..x.x.x...x.x.x.', 'x..x.x..x..x.x.x', 'x.xx..x.x.xx..x.'], frase = (r, v0) => { let v = v0; return [...r].map((c) => (c === 'x' ? (v = Math.max(1, Math.min(8, v + [-2, -1, -1, 0, 1, 1, 2][Math.floor(az() * 7)]))) : null)); };
  const r1 = RIT[Math.floor(az() * 5)], r2 = RIT[Math.floor(az() * 5)], a = frase(r1, 5), b = [...a.slice(0, 10), ...frase(r1, 4).slice(10)], c = frase(r2, 7);
  return { vuelta: VUELTAS[amb.menor ? 3 : Math.floor(az() * 5)], frases: [a, b, a, c] };
}
function pasoAlegre(T, c, k) {
  tema ||= componer(); const p = compas % 16, bloque = compas >> 4, parte = (bloque >> 2) % 6, [gr, men] = tema.vuelta[bloque % 4], q = p % 8, base = 131 * k * 2 ** ((gr > 6 ? gr - 12 : gr) / 12), suave = parte === 3; // un descanso cada tanto
  if (q === 0) bajo(base / 2, T, c * 3); if (q === 4) bajo(base / 2 * 2 ** ((men ? 3 : 4) / 12), T, c * 1.8); if (q === 6) bajo(base / 2 * 2 ** (7 / 12), T, c * 1.8);
  if (!suave) { if (q % 4 === 0) golpe(118, 48, T, 0.17, 0.2); if (q === 3 || q === 6 || q === 7) golpe(q === 3 ? 330 : 262, q === 3 ? 230 : 190, T, 0.11, 0.055); }
  if (q % 2 === 0) guiro(T, c * 0.95, suave ? 0.016 : 0.034); else { guiro(T, c * 0.32, suave ? 0.01 : 0.022); guiro(T + c * 0.5, c * 0.3, suave ? 0.008 : 0.017); }
  if (q % 2 === 1) for (const s of [men ? 3 : 4, 7, 12]) marimba(base * 2 ** ((s + 12) / 12), T, 0.026);
  const n = parte === 5 && bloque % 2 ? null : tema.frases[bloque % 4][p]; if (n === null || n === undefined) return;
  const gra = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21], ajuste = q === 0 ? [0, men ? 3 : 4, 7].map((x) => (gr + x) % 12) : null; let s = gra[n]; if (ajuste && !ajuste.includes(s % 12)) s = [1, -1, 2, -2].map((d) => s + d).find((x) => ajuste.includes((x + 12) % 12)) ?? s;
  marimba(262 * k * 2 ** (s / 12), T, 0.1); if (parte === 2 || parte === 4) marimba(262 * k * 2 ** ((gra[Math.max(0, n - 2)]) / 12), T, 0.05);
}
function pasoCalma(T, c, k) {
  const p = compas % 16, A = ACORDES[(compas >> 4) % 4]; if (p === 0) colchon(A, T, c * 16, k);
  if (p % 8 === 0) lamina(131 * k * 2 ** (A[p ? 2 : 0] / 12), T, 0.13);
  else if (Math.random() < (p % 4 === 0 ? 0.75 : p % 2 === 0 ? 0.5 : 0.16) * (amb.lleno || 1)) { voz = Math.max(0, Math.min(9, voz + [-2, -1, -1, 1, 1, 2][Math.random() * 6 | 0])); lamina(262 * k * 2 ** (PENTA[voz] / 12), T + Math.random() * 0.012, 0.07 + Math.random() * 0.035); }
}
function planear() {
  if (!ac || ac.state !== 'running' || !conMusica) { sigT = 0; return; }
  if (!sigT || sigT < ac.currentTime) sigT = ac.currentTime + 0.1;
  const alegre = estilo === 'alegre', c = 60 / (alegre ? 92 + ((amb.vel || 76) - 76) * 0.4 : amb.vel || 76) / 2, k = 2 ** ((amb.tono > 5 ? amb.tono - 12 : amb.tono || 0) / 12);
  while (sigT < ac.currentTime + 0.6) { (alegre ? pasoAlegre : pasoCalma)(sigT, c, k); sigT += c; compas++; }
}
function prenderMusica() { if (mus) return; mus = ac.createGain(); mus.gain.value = conMusica ? 1 : 0; mus.connect(ac.destination); setInterval(planear, 200); planear(); }
export const regalo = () => { [0, 2, 4, 7, 9].forEach((k, i) => tocar(nota(k, 330), { t: 0.05 * i, d: 0.9, v: 0.2 })); soplo(5200, { t: 0.02, d: 0.25, v: 0.1 }); };
export const dorado = () => [5, 7, 9].forEach((k, i) => tocar(nota(k, 392), { t: 0.07 * i, d: 0.8, v: 0.16, tipo: 'sine', arm: 2.01 }));
