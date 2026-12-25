// Voz grabada, efectos y música. Todo sale por un solo AudioContext para que la voz baje la música y no se encimen.
let c = null, voz = null, sala = null, musica = null, fuente = null, turno = 0, mudo = false;
const packs = {};
export const callado = v => { if (v !== undefined) { mudo = v; if (v) calla(), para(); } return mudo; };

// Los teléfonos solo dejan sonar después de un toque: se llama en cada toque y no cuesta nada si ya está listo.
export function despierta() {
  try {
    if (!c) {
      const A = globalThis.AudioContext || globalThis.webkitAudioContext; if (!A) return;
      c = new A(); if (navigator.audioSession) navigator.audioSession.type = "playback"; // iPhone: suena aunque el botón de silencio esté puesto
      const fin = c.createDynamicsCompressor(); fin.connect(c.destination);
      voz = c.createGain(); sala = c.createGain(); musica = c.createGain(); sala.gain.value = .5; musica.gain.value = .32;
      for (const g of [voz, sala, musica]) g.connect(fin);
    }
    if (c.state !== "running") c.resume().catch(() => {});
  } catch {}
}
addEventListener("visibilitychange", () => { if (!c) return; if (document.hidden) { calla(); c.suspend(); } else c.resume().catch(() => {}); });

/* ---------- voz ---------- */
const trae = async k => {
  if (!packs[k]) packs[k] = (async () => {
    const d = globalThis.PASITO_VOZ?.[k]; // la versión de una sola página trae la voz adentro
    const b = d ? Uint8Array.from(atob(d), x => x.charCodeAt(0)).buffer : await (await fetch(`voz/${k}.mp3`, { signal: AbortSignal.timeout?.(6000) })).arrayBuffer();
    return c.decodeAudioData(b);
  })().catch(() => { delete packs[k]; return null; });
  return packs[k];
};
export const prepara = (l, id) => { if (c && !mudo) trae(`${l}-${id}`); };
export function calla() { turno++; try { fuente?.stop(); } catch {} fuente = null; if (musica) musica.gain.value = .32; }
// Dice las frases en orden. Devuelve true si llegó al final, false si alguien la interrumpió o no hay sonido.
export async function di(indice, l, id, frases) {
  calla(); const yo = turno; if (mudo || !c) return false;
  const b = await trae(`${l}-${id}`); if (!b || yo !== turno) return false;
  musica.gain.value = .1;
  for (const f of frases) {
    const [t, d] = indice[l][id][f];
    await new Promise(ok => { const s = c.createBufferSource(); s.buffer = b; s.connect(voz); s.onended = ok; s.start(0, t, d); fuente = s; });
    if (yo !== turno) return false;
    await new Promise(ok => setTimeout(ok, 260)); if (yo !== turno) return false;
  }
  fuente = null; musica.gain.value = .32; return true;
}

/* ---------- efectos ---------- */
function tono(f, t, d, v, { tipo = "sine", a = f, sale = sala, ataque = .006 } = {}) {
  const o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (a !== f) o.frequency.exponentialRampToValueAtTime(a, t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + ataque); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(sale); o.start(t); o.stop(t + d + .02);
}
let ruidoB = null;
function ruido(t, d, v, f, q = 1, ataque = .004, a = f, sale = sala) {
  if (!ruidoB) { ruidoB = c.createBuffer(1, c.sampleRate, c.sampleRate); const x = ruidoB.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
  const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = ruidoB; s.loop = true; b.type = "bandpass"; b.frequency.setValueAtTime(f, t); if (a !== f) b.frequency.exponentialRampToValueAtTime(a, t + d); b.Q.value = q;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + ataque); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b).connect(g).connect(sale); s.start(t, Math.random() * .5); s.stop(t + d + .02);
}
const madera = (f, t, v = .5, sale = sala) => { tono(f, t, .5, v, { sale }); tono(f * 3.93, t, .09, v * .4, { sale }); };
const EF = {
  toc: t => { ruido(t, .05, .9, 1700, 2); tono(210, t, .09, .8, { a: 120 }); },
  pop: t => tono(320, t, .12, .5, { a: 760 }),
  roce: t => ruido(t, .3, .22, 2600, .7, .1, 3800),
  paso: t => { tono(120, t, .09, .5, { a: 70 }); ruido(t, .05, .15, 500); },
  cae: t => { for (const [i, f] of [900, 640, 800, 520].entries()) { ruido(t + i * .07, .06, .5, f, 5); tono(f * .6, t + i * .07, .07, .25); } },
  palma: t => ruido(t, .09, .9, 1300, 1.1), tic: t => ruido(t, .03, .5, 2600, 6), alto: t => { tono(392, t, .22, .35, { tipo: "triangle" }); tono(262, t + .16, .3, .35, { tipo: "triangle" }); },
  soplo: t => ruido(t, 1.3, .3, 700, .8, .35, 420), rueda: t => { for (let i = 0; i < 7; i++) ruido(t + i * .12, .09, .16, 380 + i % 2 * 120, 2, .03); },
  gallina: t => { for (const [d, f] of [[0, 420], [.17, 430], [.34, 440], [.52, 640]]) tono(f, t + d, d > .5 ? .34 : .1, .3, { tipo: "sawtooth", a: f * (d > .5 ? .8 : .9) }); },
  pollito: t => { for (const d of [0, .16, .32]) tono(2100, t + d, .09, .25, { a: 3000 }); }, rana: t => { for (let i = 0; i < 9; i++) tono(150, t + i * .035, .035, .4, { tipo: "square", a: 110 }); },
  clin: t => { tono(1046, t, .5, .3); tono(1568, t + .09, .7, .26); }, cucu: t => { tono(660, t, .2, .4, { tipo: "triangle" }); tono(523, t + .26, .32, .4, { tipo: "triangle" }); },
  mm: t => tono(220, t, .5, .3, { tipo: "triangle", a: 262, ataque: .08 }), risa: t => { for (let i = 0; i < 5; i++) tono(560 - i * 26, t + i * .13, .1, .24, { tipo: "triangle", a: 440 - i * 20 }); },
  nota1: t => madera(392, t), nota2: t => madera(494, t), nota3: t => madera(587, t),
};
export function suena(k) { if (!c || mudo || c.state !== "running") return; EF[k]?.(c.currentTime + .01); }

/* ---------- música: una marimba para bailar y una para arrullar ---------- */
const PIEZA = {
  baile: { bpm: 104, m: [67, 0, 71, 74, 0, 74, 71, 0, 69, 0, 72, 76, 0, 76, 72, 0, 74, 0, 78, 81, 0, 78, 74, 0, 79, 0, 74, 71, 67, 0, 0, 0], b: [43, 50, 45, 52, 50, 57, 43, 50] },
  cuna: { bpm: 62, m: [67, 0, 0, 64, 0, 0, 65, 0, 64, 62, 0, 0, 62, 0, 0, 65, 0, 0, 64, 0, 62, 60, 0, 0], b: [48, 52, 43, 47, 43, 50, 48, 43], tres: 1 },
};
let reloj = null;
export function toca(k) {
  if (!c || mudo) return; if (reloj && reloj.k === k) return; para();
  const P = PIEZA[k], paso = 60 / P.bpm / (P.tres ? 1.5 : 2), hz = n => 440 * 2 ** ((n - 69) / 12); let i = 0, t = c.currentTime + .1;
  const llena = () => { while (t < c.currentTime + .4) { const n = P.m[i % P.m.length], cada = P.tres ? 3 : 4; if (n) madera(hz(n), t, k === "cuna" ? .32 : .5, musica); if (i % cada === 0) tono(hz(P.b[Math.floor(i / cada) % P.b.length]), t, paso * 2.4, .4, { tipo: "triangle", sale: musica }); if (k === "baile" && i % 2) ruido(t, .035, .14, 5200, 2, .004, 5200, musica); i++; t += paso; } };
  llena(); reloj = { k, id: setInterval(llena, 120) };
}
export function para() { if (reloj) clearInterval(reloj.id); reloj = null; }
