import { gente, leer, figura } from './gente.js';
const caja = [31,14,872,1143];
for (const [k, f] of Object.entries({ mira:'Suspicious', rie:'SmileLol', calma:'Calm', guau:'Awe', picaro:'Cheeky', serio:'Serious' })) gente['a_' + k] = [`PointingUp MediumShade ${f} GlassRound`, caja];
export const $ = document.getElementById('app'), h = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
export const cara = (k, alto = 0) => figura(k, alto), carga = ks => Promise.all(ks.map(leer)), espera = ms => new Promise(r => setTimeout(r, ms));
let ac; const ctx = () => { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); return ac; };
const nota = (f0, f1, d, v, tipo = 'sine') => { try { const c = ctx(), o = c.createOscillator(), g = c.createGain(), t = c.currentTime; o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(c.destination); o.start(); o.stop(t + d); } catch { } };
export const son = { tic: () => nota(520, 380, .06, .12, 'triangle'), sello: () => { nota(150, 45, .28, .6); nota(900, 120, .07, .18, 'square'); navigator.vibrate?.(60); }, bien: () => { nota(520, 540, .1, .15); setTimeout(() => nota(780, 800, .16, .15), 90); }, msj: () => nota(660, 990, .09, .1), sale: () => nota(420, 620, .07, .07) };
