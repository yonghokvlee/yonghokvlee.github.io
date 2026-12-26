// Marimba y ruiditos hechos con el propio navegador; la melodía es original.
import { PIEZAS, OCTAVO, hacer } from './musica.js';
const lee = k => {
    try {
      return localStorage.getItem(k) === '1';
    } catch {
      return false;
    }
  },
  pon = (k, v) => {
    try {
      localStorage.setItem(k, v ? '1' : '0');
    } catch {}
  };
let A, sal;
export let mudo = lee('siempre.mudo');
export const callar = m => {
  mudo = m;
  pon('siempre.mudo', m);
};
export function despertar() {
  try {
    A ||= new (window.AudioContext || window.webkitAudioContext)();
    if (!sal) {
      sal = A.createDynamicsCompressor();
      sal.connect(A.destination);
    }
    if (A.state === 'suspended') A.resume();
    tocar();
  } catch {}
}
const hz = n => 440 * 2 ** ((n - 69) / 12);
function tabla(n, v = 0.22, t0 = 0) {
  if (!A || mudo) return;
  const t = A.currentTime + t0;
  for (const [k, g, d] of [
    [1, 1, 0.55],
    [3.93, 0.28, 0.12],
    [9.2, 0.1, 0.05],
  ]) {
    const o = A.createOscillator(),
      a = A.createGain();
    o.frequency.value = hz(n) * k;
    a.gain.setValueAtTime(0, t);
    a.gain.linearRampToValueAtTime(v * g, t + 0.003);
    a.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(a).connect(sal);
    o.start(t);
    o.stop(t + d + 0.02);
  }
}
// Los toques siguen el acorde que va sonando, para que siempre caigan bien con la música.
const CAM = [
  64, 67, 72, 76, 74, 72, 69, 72, 67, 64, 65, 67, 69, 72, 77, 76, 74, 72, 71, 74, 67, 69, 71, 72, 72, 76, 79, 76, 72, 69, 65, 69, 72, 74, 76, 74, 67,
  71, 74, 77, 76, 74, 72, 67, 64, 67, 72, 72,
];
export function nota(i) {
  const ac = acorde(),
    m = CAM[i % 48],
    n = ac ? ([0, -1, 1, -2, 2, -3, 3].map(d => m + d).find(x => ac.includes(x % 12)) ?? m) : m;
  tabla(n + alza, 0.24);
  tabla(n - 12 + alza, 0.09, 0.012);
}
export const adornar = () => [72, 76, 79, 84].forEach((n, i) => tabla(n, 0.16, i * 0.055));
export const moneda = () => {
  tabla(88, 0.1);
  tabla(93, 0.1, 0.06);
};
export const mal = () => {
  tabla(43, 0.25);
  tabla(42, 0.2, 0.05);
};
function ruido(d, f0, f1, v, q = 1) {
  if (!A || mudo) return;
  const b = A.createBuffer(1, A.sampleRate * d, A.sampleRate),
    x = b.getChannelData(0);
  for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length);
  const s = A.createBufferSource();
  s.buffer = b;
  const f = A.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = q;
  f.frequency.setValueAtTime(f0, A.currentTime);
  f.frequency.linearRampToValueAtTime(f1, A.currentTime + d);
  const g = A.createGain();
  g.gain.value = v;
  s.connect(f).connect(g).connect(sal);
  s.start();
}
// Chisporroteo de la parrilla: un solo ruido en bucle que sube con lo que se está asando.
let brasa = null;
export function asar(n) {
  if (!A) return;
  if (!brasa) {
    const b = A.createBuffer(1, A.sampleRate * 2, A.sampleRate),
      x = b.getChannelData(0);
    let e = 0;
    for (let i = 0; i < x.length; i++) {
      if (Math.random() < 0.0012) e = 0.4 + Math.random() * 0.6;
      e *= 0.996;
      x[i] = (Math.random() * 2 - 1) * (0.12 + e);
    }
    const s = A.createBufferSource(),
      f = A.createBiquadFilter();
    brasa = A.createGain();
    brasa.gain.value = 0;
    s.buffer = b;
    s.loop = true;
    f.type = 'highpass';
    f.frequency.value = 3200;
    s.connect(f).connect(brasa).connect(sal);
    s.start();
  }
  brasa.gain.setTargetAtTime(mudo ? 0 : Math.min(0.1, n * 0.04), A.currentTime, 0.12);
}
export const echar = () => {
  ruido(0.22, 5200, 2600, 0.5, 0.7);
}; // cae en la parrilla
export const poner = () => {
  ruido(0.07, 480, 260, 0.9, 1.6);
};
export const lista = () => {
  tabla(84, 0.13);
  tabla(91, 0.1, 0.05);
};
export const fiesta = () =>
  [60, 64, 67, 72, 76, 79, 84, 88].forEach((n, i) => {
    tabla(n, 0.2, i * 0.045);
    tabla(n - 12, 0.1, i * 0.045);
  });
export const persiana = sube => {
  for (let i = 0; i < 9; i++) setTimeout(() => ruido(0.06, sube ? 700 + i * 120 : 1700 - i * 110, 500, 0.5, 2), i * 42);
};
export const toc = () => {
  tabla(55, 0.18);
  tabla(55, 0.18, 0.16);
};
export function miau() {
  if (!A || mudo) return;
  const t = A.currentTime,
    o = A.createOscillator(),
    g = A.createGain(),
    f = A.createBiquadFilter();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(520, t);
  o.frequency.linearRampToValueAtTime(760, t + 0.12);
  o.frequency.linearRampToValueAtTime(430, t + 0.42);
  f.type = 'bandpass';
  f.Q.value = 3;
  f.frequency.setValueAtTime(900, t);
  f.frequency.linearRampToValueAtTime(1900, t + 0.14);
  f.frequency.linearRampToValueAtTime(800, t + 0.42);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.22, t + 0.05);
  g.gain.linearRampToValueAtTime(0, t + 0.44);
  o.connect(f).connect(g).connect(sal);
  o.start();
  o.stop(t + 0.46);
}

// ---------- música de fondo ----------
export let sinMusica = lee('siempre.sinmusica');
let cual = 0,
  cinta = null,
  listas = {};
export function musica(si) {
  sinMusica = !si;
  pon('siempre.sinmusica', !si);
  si ? tocar() : parar();
}
export function pieza(n) {
  if (n === cual) return;
  cual = n;
  if (A) {
    parar();
    tocar();
  }
}
function parar() {
  const c = cinta;
  cinta = null;
  if (c?.f) {
    c.g.gain.setTargetAtTime(0, A.currentTime, 0.15);
    c.f.stop(A.currentTime + 0.8);
  }
}
async function tocar() {
  if (!A || sinMusica || cinta) return;
  const yo = (cinta = { n: cual });
  try {
    // se graba una sola vez y se repite: no cuesta nada mientras se juega
    const b = await (listas[cual] ||= hacer(A, PIEZAS[cual]));
    if (cinta !== yo) return;
    yo.g = A.createGain();
    yo.g.gain.setValueAtTime(0, A.currentTime);
    yo.g.gain.linearRampToValueAtTime(0.4, A.currentTime + 1.5);
    yo.f = A.createBufferSource();
    yo.f.buffer = b;
    yo.f.loop = true;
    yo.f.connect(yo.g).connect(sal);
    yo.t0 = A.currentTime;
    yo.ritmo = 1;
    yo.pos = 0;
    yo.f.start();
  } catch {
    if (cinta === yo) cinta = null;
  }
}
const vaEn = c => c.pos + (A.currentTime - c.t0) * c.ritmo;
export let alza = 0;
export function animar(si) {
  alza = si ? 2 : 0;
  const c = cinta;
  if (!c?.f) return;
  c.pos = vaEn(c);
  c.t0 = A.currentTime;
  c.ritmo = 2 ** (alza / 12);
  c.f.playbackRate.value = c.ritmo;
}
function acorde() {
  if (!cinta?.f) return null;
  const P = PIEZAS[cinta.n],
    c = Math.floor(vaEn(cinta) / (OCTAVO * 6)) % P.compases.length;
  return P.compases[c].ac;
}
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (A) document.hidden ? A.suspend() : A.resume();
  });
  document.addEventListener('pointerup', () => despertar());
}

// ---------- la torre ----------
const silbo = (f0, f1, d, v, tipo = 'sine') => {
  if (!A || mudo) return;
  const t = A.currentTime,
    o = A.createOscillator(),
    g = A.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + d);
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(sal);
  o.start();
  o.stop(t + d + 0.02);
};
export const caer = n => {
  silbo(190, 70, 0.13, 0.5);
  ruido(0.08, 900 - n * 12, 300, 0.7, 1.2);
}; // golpe blando de cada piso
export const crujir = () => {
  for (let i = 0; i < 4; i++) setTimeout(() => ruido(0.03, 420 + i * 60, 300, 0.7, 9), i * 55);
};
export const nam = i => {
  ruido(0.05, 1500 + i * 30, 700, 0.5, 2);
  silbo(150 + i * 6, 95, 0.07, 0.3, 'triangle');
};
export const derrumbe = () => {
  silbo(420, 90, 0.7, 0.25, 'triangle');
  for (let i = 0; i < 9; i++) setTimeout(() => ruido(0.12, 700 - i * 40, 160, 0.9, 1), 420 + i * 75);
};
export const llamarada = () => ruido(0.8, 500, 1600, 0.9, 0.6);
export const eructo = () => {
  silbo(130, 62, 0.42, 0.35, 'sawtooth');
};
export const claxon = () => {
  silbo(392, 380, 0.16, 0.3, 'square');
  setTimeout(() => silbo(392, 380, 0.24, 0.3, 'square'), 210);
};

// ---------- lo que hace cada cosa cuando se aprieta ----------
export const aplastar = () => {
  ruido(0.16, 900, 180, 1, 0.8);
  silbo(220, 60, 0.14, 0.4);
  setTimeout(() => ruido(0.1, 1600, 400, 0.5, 1.4), 40);
};
export const partir = () => {
  ruido(0.05, 2600, 900, 1, 0.8);
  silbo(300, 50, 0.22, 0.6, 'triangle');
  setTimeout(aplastar, 60);
};
export const chorro = () => {
  ruido(0.55, 2400, 5200, 0.55, 0.6);
  silbo(300, 1100, 0.18, 0.18);
};
export const cuerdas = () =>
  [52, 59, 64, 68, 71, 76].forEach((n, i) => {
    tabla(n, 0.24, i * 0.035);
    setTimeout(() => silbo(hz(n), hz(n) * 0.995, 0.7, 0.1, 'sawtooth'), i * 35);
  });
export const motor = () => {
  for (let i = 0; i < 7; i++) setTimeout(() => silbo(70 + i * 16, 48 + i * 12, 0.11, 0.35, 'sawtooth'), i * 85);
};
export const pito = () => {
  silbo(700, 1500, 0.09, 0.22, 'square');
  setTimeout(() => silbo(1400, 520, 0.22, 0.2, 'square'), 100);
};
export const desinfla = () => {
  ruido(0.7, 2600, 500, 0.5, 2.5);
  silbo(520, 110, 0.7, 0.18, 'sawtooth');
};
export const reventar = () => {
  for (let i = 0; i < 14; i++)
    setTimeout(
      () => {
        ruido(0.03, 1400 + Math.random() * 1500, 500, 0.8, 3);
        silbo(500 + Math.random() * 500, 200, 0.04, 0.2);
      },
      i * 45 + Math.random() * 30,
    );
};
export const lata = () => {
  for (const f of [820, 1310, 2140]) silbo(f, f * 0.99, 0.4, 0.13, 'triangle');
};
export const resorte = () => {
  for (let i = 0; i < 5; i++) setTimeout(() => silbo(190 + (i % 2) * 130, 260 + (i % 2) * 150, 0.08, 0.25 - i * 0.04), i * 75);
};

export const cuac = () => {
  silbo(620, 430, 0.09, 0.3, 'square');
  setTimeout(() => silbo(560, 330, 0.14, 0.3, 'square'), 90);
};
export const cloc = () => {
  silbo(520, 760, 0.06, 0.25, 'triangle');
  setTimeout(() => silbo(760, 480, 0.16, 0.3, 'triangle'), 80);
};
export const mecha = () => ruido(1.05, 6200, 7400, 0.35, 0.6);
export const trueno = () => {
  ruido(0.5, 900, 70, 1.2, 0.6);
  silbo(150, 34, 0.5, 0.6);
  for (let i = 0; i < 6; i++) setTimeout(() => ruido(0.05, 2600, 700, 0.6, 1), 60 + i * 70);
};
export const campana = () => {
  for (const [f, v] of [
    [523, 0.3],
    [1046, 0.2],
    [1396, 0.12],
    [2093, 0.08],
  ])
    silbo(f, f * 0.995, 1.5, v, 'sine');
};
export const baile = () =>
  [64, 67, 71, 72, 71, 67, 64, 67, 72, 76, 72, 67].forEach((n, i) => {
    tabla(n, 0.24, i * 0.21);
    tabla(n - 12, 0.14, i * 0.21);
  });

// clic de la cámara
export const foto = () => {
  ruido(0.05, 5200, 2600, 0.4, 1.5);
  setTimeout(() => ruido(0.07, 2600, 900, 0.32, 1.5), 90);
};
export const piezas = PIEZAS.length;
