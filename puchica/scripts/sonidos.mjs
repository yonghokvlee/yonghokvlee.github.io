// Genera los efectos de sonido (WAV mono 16 bits, 22.05 kHz). Sin material de terceros.
import { writeFileSync, mkdirSync } from 'node:fs';
const R = 22050;
mkdirSync('assets/sonidos', { recursive: true });
function wav(nombre, seg, f) {
  const n = Math.floor(R * seg), b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(R, 24); b.writeUInt32LE(R * 2, 28);
  b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, f(i / R))) * 30000), 44 + i * 2);
  writeFileSync(`assets/sonidos/${nombre}.wav`, b);
}
const s = (f, t) => Math.sin(2 * Math.PI * f * t);
const env = (t, a, d) => (t < 0 ? 0 : Math.min(1, t / a) * Math.exp(-t / d));
// Bocina de camioneta: acorde áspero, dos toques.
const bocina = (t, d) => (t < 0 || t > d ? 0 : Math.min(1, t / 0.02, (d - t) / 0.04) *
  [233, 294, 349].reduce((a, f) => a + 0.16 * (s(f, t) + 0.5 * s(2 * f, t) + 0.35 * s(3 * f, t) + 0.2 * s(5 * f, t)), 0));
wav('bocina', 0.75, (t) => bocina(t, 0.18) + bocina(t - 0.26, 0.45));
// Marimba: fundamental con armónico 4x.
const tecla = (f, t) => env(t, 0.003, 0.16) * (0.6 * s(f, t) + 0.25 * s(4 * f, t) * Math.exp(-t / 0.04));
wav('cabal', 0.5, (t) => tecla(659, t) + tecla(988, t - 0.09));
wav('paso', 0.4, (t) => tecla(330, t) + tecla(262, t - 0.1));
wav('tic', 0.12, (t) => tecla(880, t) * 0.6);
wav('fin', 1.3, (t) => [523, 659, 784, 1047, 784, 1047].reduce((a, f, i) => a + tecla(f, t - i * 0.13), 0) * 0.9);
// Récord: una frase corta de marimba en seis por ocho, a dos voces y con el bajo marcando.
const larga = (f, t) => env(t, 0.003, 0.3) * (0.55 * s(f, t) + 0.2 * s(4 * f, t) * Math.exp(-t / 0.05) + 0.05 * s(10 * f, t) * Math.exp(-t / 0.015));
const FRASE = [[0, 784, 659], [1, 880, 698], [2, 988, 784], [3, 1047, 880], [5, 988, 784], [6, 1047, 659]], BAJO = [[0, 262], [3, 196], [6, 262]];
wav('marimba', 1.9, (t) => 0.58 * (FRASE.reduce((a, [k, f, g]) => a + larga(f, t - k * 0.14) + 0.6 * larga(g, t - k * 0.14), 0) + BAJO.reduce((a, [k, f]) => a + 0.9 * larga(f, t - k * 0.14), 0)));
