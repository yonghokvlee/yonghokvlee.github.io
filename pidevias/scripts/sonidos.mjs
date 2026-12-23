// Hace los tres sonidos desde cero: el tic-tac del pidevías, una bocina corta y la llegada. Uso: node scripts/sonidos.mjs
import { writeFileSync } from 'node:fs';
const R = 22050;
const wav = (nombre, dur, f) => { const n = Math.floor(R * dur), b = Buffer.alloc(44 + n * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(R, 24); b.writeUInt32LE(R * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40); for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, f(i / R))) * 32000), 44 + i * 2); writeFileSync(`assets/sonidos/${nombre}.wav`, b); };
const s = (h, t) => Math.sin(2 * Math.PI * h * t), clic = (t, h) => (t < 0 ? 0 : Math.exp(-t * 190) * (s(h, t) + 0.5 * s(h * 2.7, t)) * 0.5), nota = (t, h) => (t < 0 ? 0 : Math.exp(-t * 7) * Math.min(1, t * 200) * (s(h, t) + 0.25 * s(h * 2, t)) * 0.3);
wav('bien', 0.62, (t) => clic(t, 1500) + clic(t - 0.11, 1050) + nota(t - 0.05, 659) + nota(t - 0.16, 988));
wav('mal', 0.34, (t) => { const e = Math.min(1, t * 90) * Math.min(1, Math.max(0, (0.32 - t) * 28)); return e * 0.16 * (Math.tanh(2.2 * s(330, t)) + Math.tanh(2.2 * s(415, t))); });
wav('fin', 1.25, (t) => nota(t, 523) + nota(t - 0.13, 659) + nota(t - 0.26, 784) + nota(t - 0.42, 1047) + clic(t, 1500));
