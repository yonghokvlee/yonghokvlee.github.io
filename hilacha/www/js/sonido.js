// Los efectos se hacen con Web Audio. La música se toca aquí mismo, nota por nota, con instrumentos grabados (www/son).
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
/** ¡Snip! Dos hojas que se cierran. */
export const tijeretazo = () => { soplo(5200, { d: 0.05, v: 0.4, q: 3 }); soplo(2600, { t: 0.07, d: 0.06, v: 0.5, q: 4 }); tocar(nota(9), { t: 0.09, d: 0.3, v: 0.12 }); };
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

/* ---------- Música propia: cumbia alegre, o guitarra y calimba tranquilas ---------- */
let conMusica = true, mus = null, sigT = 0, compas = 0, estilo = 'alegre', amb = { id: 'taller' }, tema = null;
// Vueltas de acordes [grado, menor]. Cada lugar usa una.
const VUELTAS = [[[0, 0], [5, 0], [7, 0], [0, 0]], [[9, 1], [5, 0], [0, 0], [7, 0]], [[0, 0], [9, 1], [5, 0], [7, 0]], [[9, 1], [7, 0], [5, 0], [4, 0]], [[0, 0], [7, 0], [9, 1], [5, 0]]];
export function musica(v) { conMusica = v; if (mus) mus.gain.setTargetAtTime(v ? 1 : 0, ac.currentTime, 0.4); }
/** Cambia el ánimo: cual = 'alegre' o 'calma'; lugar = { id, tono, vel, menor, lleno } del capítulo. */
export function ambiente(cual, lugar = amb) { if (cual !== estilo || lugar.id !== amb.id) { tema = null; compas = 0; } estilo = cual; amb = lugar; }
/* Cada instrumento tiene pocas notas grabadas; las demás salen de la más cercana. */
const FUERZA = { marimba: 4, bass: 1.7, guitar: 3.2, accordion: 4.4, kalimba: 6, tom: 1.8, woodblock: 2, agogo: 2 };
const NOTAS = { marimba: [60, 63, 66, 69, 72, 75, 78, 81, 84], bass: [36, 40, 44, 48], guitar: [48, 52, 56, 60, 64, 68, 72], accordion: [60, 64, 68, 72, 76, 80, 84], kalimba: [60, 64, 68, 72, 76, 80], tom: [48, 57], woodblock: [72], agogo: [72] }, son = {};
async function cargarNotas(ctx) {
  await Promise.all(Object.entries(NOTAS).flatMap(([i, ms]) => ms.map(async (m) => {
    const n = `${i}-${m}`; try { const r = await fetch(window.SONIDOS?.[n] || `son/${n}.mp3`), b = await ctx.decodeAudioData(await r.arrayBuffer()), d = b.getChannelData(0); let k = 0; while (k < d.length && Math.abs(d[k]) < 0.012) k++; son[n] = { b, desde: k / b.sampleRate }; } catch { /* sin esa nota la música sigue */ }
  })));
}
/** Toca una nota (hz) con un instrumento. pan: de -1 a 1. */
function taner(ins, f, T, v, d = 1, pan = 0) {
  const m = 69 + 12 * Math.log2(f / 440), c = NOTAS[ins].reduce((a, b) => (Math.abs(b - m) < Math.abs(a - m) ? b : a)), q = son[`${ins}-${c}`]; if (!q) return;
  const s = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner(); s.buffer = q.b; s.playbackRate.value = 2 ** ((m - c) / 12); p.pan.value = pan; v *= FUERZA[ins];
  g.gain.setValueAtTime(v, T); g.gain.setValueAtTime(v, T + d); g.gain.exponentialRampToValueAtTime(0.0008, T + d + 0.09); s.connect(g); g.connect(p); p.connect(mus); s.start(T, q.desde); s.stop(T + d + 0.12);
}
function golpe(f0, f1, T, d, v) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f0, T); o.frequency.exponentialRampToValueAtTime(f1, T + d * 0.5); g.gain.setValueAtTime(v, T); g.gain.exponentialRampToValueAtTime(0.0008, T + d); o.connect(g); g.connect(mus); o.start(T); o.stop(T + d + 0.02); }
function guiro(T, d, v) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; b.type = 'bandpass'; b.frequency.value = 5200; b.Q.value = 1.4; g.gain.setValueAtTime(0.0008, T); g.gain.linearRampToValueAtTime(v, T + d * 0.35); g.gain.exponentialRampToValueAtTime(0.0006, T + d); s.connect(b); b.connect(g); g.connect(mus); s.start(T, (T * 7.3) % 0.8); s.stop(T + d + 0.02); }
/** Qué tan lleno está el jalón que se prepara, de 0 a 1: la banda se va sumando. */
let animo = 0, fiestaHasta = -1;
export const tension = (x) => { animo = x; };
/** El jalón grande: un silencio cortito y entra toda la banda por cuatro compases. */
export function estallar() { if (!ac || estilo !== 'alegre') return; compas = Math.ceil(compas / 32) * 32; fiestaHasta = compas + 32; animo = 0; if (ac.state === 'running') sigT = Math.max(sigT, ac.currentTime + 0.45); }
/** La tonada de cada lugar: siempre la misma para ese lugar, así se vuelve conocida. */
function componer() {
  let s = [...(amb.id || 'x')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 99991, 7) + 3; const az = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const RIT = ['x..x..x.x.x.x...', 'x.x..x..x..x.x..', '..x.x.x...x.x.x.', 'x..x.x..x..x.x.x', 'x.xx..x.x.xx..x.'], frase = (r, v0) => { let v = v0; return [...r].map((c) => (c === 'x' ? (v = Math.max(1, Math.min(8, v + [-2, -1, -1, 0, 1, 1, 2][Math.floor(az() * 7)]))) : null)); };
  const r1 = RIT[Math.floor(az() * 5)], r2 = RIT[Math.floor(az() * 5)], a = frase(r1, 5), b = [...a.slice(0, 10), ...frase(r1, 4).slice(10)], c = frase(r2, 7);
  return { vuelta: VUELTAS[amb.menor ? 3 : Math.floor(az() * 5)], frases: [a, b, a, c] };
}
const GRADOS = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
/** Cumbia: bajo, güira y guitarra a contratiempo siempre; la melodía pasa de la marimba al acordeón y de regreso. */
function pasoAlegre(T, c, k) {
  tema = tema || componer(); const p = compas % 16, bloque = compas >> 4, fiesta = compas < fiestaHasta, parte = fiesta ? 9 : [0, 1, 2, 0, 3, 1][(bloque >> 2) % 6], [gr, men] = tema.vuelta[bloque % 4], q = p % 8, base = 131 * k * 2 ** ((gr > 6 ? gr - 12 : gr) / 12), ter = men ? 3 : 4, hz = (s) => base * 2 ** (s / 12);
  const calla = parte === 3, sube = fiesta ? 1 : animo;
  // Bajo: raíz, tercera y quinta; al final de la vuelta camina hacia el siguiente acorde.
  if (q === 0) taner('bass', hz(-12), T, 0.62, c * 2.4); if (q === 4) taner('bass', hz(ter - 12), T, 0.5, c * 1.5); if (q === 6) taner('bass', hz(-5), T, 0.54, c * 1.5); if (sube > 0.6 && q === 7) taner('bass', hz(-3), T, 0.4, c * 0.8);
  if (q % 4 === 0) golpe(118, 48, T, 0.17, calla ? 0.1 : 0.2);
  if (!calla) { if (q === 3) taner('tom', 262, T, 0.3, 0.3, 0.25); if (q === 6 || q === 7) taner('tom', q === 6 ? 196 : 220, T, 0.26, 0.25, 0.25); }
  if (q % 2 === 0) guiro(T, c * 0.95, calla ? 0.02 : 0.045); else { guiro(T, c * 0.32, 0.028); guiro(T + c * 0.5, c * 0.3, 0.022); }
  if (q % 2 === 1) [0, ter, 7, 12].forEach((s, i) => taner('guitar', hz(s + (gr > 6 ? 12 : 0)), T + i * 0.008, calla ? 0.1 : 0.17, c * 0.7, -0.35));
  // Con hilos esperando entra la campana; casi llenos, la clave.
  if (sube > 0.3 && q % 2 === 0) taner('agogo', q % 4 ? 659 : 523, T, 0.05 + 0.05 * sube, 0.2, 0.4);
  if (sube > 0.7 && [0, 3, 6, 10, 12].includes(p)) taner('woodblock', 523, T, 0.22, 0.15, -0.2);
  if (sube > 0.45 && !fiesta && q % 2 === 0) taner('marimba', hz([12, 12 + ter, 19, 12 + ter][q / 2]), T, 0.1 + 0.08 * sube, 0.3, 0.3);
  const n = tema.frases[bloque % 4][p]; if (n === null || n === undefined || (calla && bloque % 2)) return;
  const ajuste = q === 0 ? [0, ter, 7].map((x) => (gr + x) % 12) : null; let s = GRADOS[n]; if (ajuste && !ajuste.includes(s % 12)) s = [1, -1, 2, -2].map((d) => s + d).find((x) => ajuste.includes((x + 12) % 12)) ?? s;
  const f = 262 * k * 2 ** (s / 12), dos = 262 * k * 2 ** (GRADOS[Math.max(0, n - 2)] / 12);
  if (parte === 1 || fiesta) { taner('accordion', f, T, 0.2, c * 1.35, 0.1); if (bloque % 2 || fiesta) taner('accordion', dos, T, 0.12, c * 1.35, 0.1); }
  if (parte !== 1) taner('marimba', f, T, calla ? 0.3 : 0.42, 0.6); if (parte === 2 || fiesta) taner('marimba', dos, T, 0.24, 0.6, -0.15);
}
/** Tranquila: guitarra en arpegio y una calimba que contesta. */
function pasoCalma(T, c, k) {
  tema = tema || componer(); const p = compas % 16, bloque = compas >> 4, [gr, men] = tema.vuelta[bloque % 4], base = 131 * k * 2 ** ((gr > 6 ? gr - 12 : gr) / 12), ter = men ? 3 : 4;
  if (p % 2 === 0) taner('guitar', base * 2 ** ([0, 7, 12, 12 + ter, 19, 12 + ter, 12, 7][p / 2] / 12), T, p ? 0.2 : 0.28, 1.1, -0.2);
  if (p === 0) taner('bass', base / 2, T, 0.34, 1); const n = tema.frases[bloque % 4][p]; if (n !== null && n !== undefined && p % 2 === 0 && (bloque >> 2) % 3 !== 2) taner('kalimba', 262 * k * 2 ** (GRADOS[n] / 12), T, 0.3, 1.4, 0.2);
}
function planear() {
  if (!ac || ac.state !== 'running' || !conMusica) { sigT = 0; return; }
  if (!sigT || sigT < ac.currentTime) sigT = ac.currentTime + 0.1;
  const alegre = estilo === 'alegre', c = 60 / (alegre ? 100 + ((amb.vel || 76) - 76) * 0.4 : amb.vel || 76) / 2, k = 2 ** ((amb.tono > 5 ? amb.tono - 12 : amb.tono || 0) / 12);
  while (sigT < ac.currentTime + 0.6) { (alegre ? pasoAlegre : pasoCalma)(sigT, c, k); sigT += c; compas++; }
}
function prenderMusica() { if (mus) return; mus = ac.createGain(); mus.gain.value = conMusica ? 1 : 0; const co = ac.createDynamicsCompressor(); mus.connect(co); co.connect(ac.destination); cargarNotas(ac).then(() => { setInterval(planear, 200); planear(); }); }
/** Para revisar la música sin oírla: la toca en un archivo. Devuelve los dos canales. */
export async function grabar(seg, lugar, cual, animos = () => 0, golpeEn = -1) {
  const de = [ac, mus, ruido], o = new OfflineAudioContext(2, 32000 * seg, 32000); ac = o; mus = o.createGain(); mus.connect(o.destination); ruido = o.createBuffer(1, 32000, 32000); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  await cargarNotas(o); ambiente(cual, lugar); tema = null; compas = 0; fiestaHasta = -1; const c = 60 / 100 / 2, k = 2 ** ((lugar.tono || 0) / 12); for (let T = 0.05; T < seg - 1; T += c) { animo = animos(T); if (golpeEn >= 0 && T >= golpeEn) { golpeEn = -1; compas = Math.ceil(compas / 32) * 32; fiestaHasta = compas + 32; T += 0.45; } (cual === 'alegre' ? pasoAlegre : pasoCalma)(T, c, k); compas++; }
  const b = await o.startRendering(); [ac, mus, ruido] = de; return [b.getChannelData(0), b.getChannelData(1)];
}
export const regalo = () => { [0, 2, 4, 7, 9].forEach((k, i) => tocar(nota(k, 330), { t: 0.05 * i, d: 0.9, v: 0.2 })); soplo(5200, { t: 0.02, d: 0.25, v: 0.1 }); };
export const dorado = () => [5, 7, 9].forEach((k, i) => tocar(nota(k, 392), { t: 0.07 * i, d: 0.8, v: 0.16, tipo: 'sine', arm: 2.01 }));
