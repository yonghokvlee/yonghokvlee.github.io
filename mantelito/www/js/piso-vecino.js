// Quien juega del otro lado de la mesa. Se le mira desde arriba: sombrero, hombros y brazos. Nunca la cara.
import * as T from 'three';
import { esc, PISO } from './piso-escena.js';
const lienzo = (n, f, rx = 1, ry = 1) => { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; return t; };
// Palma trenzada y tela a cuadros: tejidos pequeños, casi sin contraste
const palma = (a, b) => lienzo(64, (g, n) => { g.fillStyle = a; g.fillRect(0, 0, n, n); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const s = n / 4, x = i * s, y = j * s, q = g.createLinearGradient(x, y, (i + j) % 2 ? x + s : x, (i + j) % 2 ? y : y + s); q.addColorStop(0, b); q.addColorStop(.25, a); q.addColorStop(.75, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(x + .5, y + .5, s - 1, s - 1); } }, 34, 9);
const cuadros = (a, b) => lienzo(64, (g, n) => { g.fillStyle = a; g.fillRect(0, 0, n, n); g.fillStyle = b; g.globalAlpha = .42; g.fillRect(0, 0, n, n * .3); g.fillRect(0, 0, n * .3, n); g.globalAlpha = .5; g.fillRect(0, n * .62, n, 2); g.fillRect(n * .62, 0, 2, n); }, 7, 5);
// ala: ancho, caída y vuelta de la orilla. copa: ancho, alto. cinta: color
export const VECINOS = [
  { id: 'chepe', copa: [.98, 1.02], ala: [2.05, -.05, .34], tejido: () => palma('#e9d3a0', '#b98f52'), cinta: '#2c1a12', tela: () => cuadros('#dfe6e4', '#3f6f86'), piel: '#a56a45', hundida: 1 },
  { id: 'tere', copa: [.92, .78], ala: [2.3, -.42, 0], tejido: () => palma('#f3e3c4', '#cfa873'), cinta: '#b5273c', liso: '#c4485a', piel: '#b67a55', flor: 1, mono: '#8f8a86' },
  { id: 'beto', copa: [1.0, .98], ala: [1.72, -.12, .2], fieltro: '#6b5140', cinta: '#1d1512', liso: '#d9cdb4', piel: '#8f5a3a', hundida: 1 },
  { id: 'lucha', copa: [.96, .7], ala: [2.0, -.5, 0], fieltro: '#3f5f9c', cinta: '#f1e3c6', tela: () => cuadros('#f0d9a4', '#c77a2c'), piel: '#a56a45', mono: '#2b211d' },
];
const hechos = {}; let G = null, P = null, reposo = 0, t = 0, vy = 0, y = 0, vz = 0, z = 0, giro = 0, rie = 0, hacia = 0, piensa = 0;
function hace(k) {
  const V = VECINOS[k], g = new T.Group(), cuerpo = new T.Group(), cab = new T.Group(), M = (o, r = .9) => new T.MeshStandardMaterial({ roughness: r, envMapIntensity: .5, ...o }), mete = (en, geo, mat, x = 0, yy = 0, zz = 0) => { const o = new T.Mesh(geo, mat); o.position.set(x, yy, zz); o.castShadow = o.receiveShadow = true; en.add(o); return o; };
  const tela = M(V.liso ? { color: V.liso } : { map: V.tela() }), piel = M({ color: V.piel }, .7), tej = V.fieltro ? new T.MeshPhysicalMaterial({ color: V.fieltro, roughness: .95, sheen: 1, sheenRoughness: .5, sheenColor: new T.Color(V.fieltro).multiplyScalar(1.6), envMapIntensity: .5, side: T.DoubleSide }) : M({ map: V.tejido(), side: T.DoubleSide }, .82), cin = M({ color: V.cinta }, .6);
  // hombros y pecho
  const torso = mete(cuerpo, new T.LatheGeometry(new T.SplineCurve([[0, .75], [.55, .7], [1.25, .42], [1.72, -.15], [1.8, -1.1], [1.7, -3.4]].map(p => new T.Vector2(...p))).getPoints(30), 48), tela); torso.scale.set(1.12, 1, .72);
  for (const s of [-1, 1]) { const c = new T.CatmullRomCurve3([[1.62 * s, .05, 0], [2.12 * s, -.55, .5], [1.98 * s, -1.1, 1.5], [1.3 * s, -1.35, 2.3]].map(p => new T.Vector3(...p))); mete(cuerpo, new T.TubeGeometry(c, 24, .5, 16), tela); mete(cuerpo, new T.SphereGeometry(.62, 24, 16), tela, 1.58 * s, .02, 0); const mn = mete(cuerpo, new T.SphereGeometry(.46, 24, 16), piel, 1.12 * s, -1.38, 2.62); mn.scale.set(1, .6, 1.25); }
  mete(cuerpo, new T.CylinderGeometry(.46, .52, .7, 24), piel, 0, .95, .06); const cue = mete(cuerpo, new T.TorusGeometry(.58, .13, 12, 32), tela, 0, .78, .06); cue.rotation.x = Math.PI / 2;
  // cabeza y sombrero
  mete(cab, new T.SphereGeometry(.88, 32, 24), piel, 0, 1.75, .1); if (V.mono) mete(cab, new T.SphereGeometry(.55, 24, 16), M({ color: V.mono }), 0, 1.5, -.85);
  const [r, h] = V.copa, [w, cae, sube] = V.ala, L = [[w, cae + sube], [w * .97, cae + sube * .55], [w * .84, cae * .72], [r * 1.25, .02], [r * 1.02, .06], [r * .99, h * .3], [r * .93, h * .72], [r * .78, h * .97], [r * .5, h * (V.hundida ? .98 : 1.08)], [0, h * (V.hundida ? .8 : 1.1)]];
  const s = new T.Group(); s.position.set(0, 2.12, .1); s.rotation.x = .1; const lat = mete(s, new T.LatheGeometry(new T.SplineCurve(L.map(p => new T.Vector2(...p))).getPoints(70), 72), tej); { const q = lat.geometry.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), yy = q.getY(i), zz = q.getZ(i), d = Math.hypot(x, zz); if (d > r * 1.2) { const u = (d - r * 1.2) / (w - r * 1.2); q.setY(i, yy + (sube ? (Math.abs(x) / d) ** 2 * .34 * u : Math.sin(Math.atan2(zz, x) * 5) * .05 * u)); } else if (V.hundida && yy > h * .55) { q.setX(i, x * (zz > 0 ? 1 - .24 * zz / r : 1)); q.setY(i, yy - .2 * Math.exp(-(x * x) / .05) * (d / r < .75 ? 1 : 0)); } } lat.geometry.computeVertexNormals(); }
  const an = mete(s, new T.CylinderGeometry(r * .965, r * 1.03, h * .26, 64, 1, true), cin, 0, h * .2, 0); an.scale.set(1.012, 1, 1.012); cin.side = T.DoubleSide;
  if (V.flor) { const f = new T.Group(); f.position.set(.86, h * .26, .62); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, p = mete(f, new T.SphereGeometry(.24, 16, 10), M({ color: '#e2566a' }, .7), Math.cos(a) * .24, .05, Math.sin(a) * .24); p.scale.set(1, .45, 1); } mete(f, new T.SphereGeometry(.15, 16, 10), M({ color: '#f5c54b' }, .7), 0, .15, 0); s.add(f); }
  cab.add(s); g.add(cuerpo, cab); g.userData = { cuerpo, cab }; return g;
}
export const sitio = { x: -1.7, z: -8, rx: 2.6, rz: 1.5, hay: false };
export function sienta(k, ay) { if (G) esc.remove(G); G = null; sitio.hay = false; if (k === null) return; G = hechos[k] ||= hace(k); sitio.z = -(ay + 1.8); sitio.hay = true; reposo = sitio.z; esc.add(G); P = G.userData; y = z = vy = vz = giro = rie = piensa = 0; mueve(0); }
export const salta = (f = 1) => { vy += 5.5 * f; vz -= 5 * f; }, seRie = () => { rie = 1; }, mira = x => { hacia = x === null ? 0 : Math.max(-.5, Math.min(.5, (x - sitio.x) * .16)); piensa = x === null ? 0 : 1; };
export function mueve(dt) {
  if (!G) return; t += dt; vy += (-y * 90 - vy * 9) * dt; vz += ((piensa * .42 - z) * 60 - vz * 11) * dt; y += vy * dt; z += vz * dt; rie = Math.max(0, rie - dt * .9); giro += (hacia - giro) * Math.min(1, dt * 5);
  G.position.set(sitio.x, .1 + Math.max(-.2, y * .6), reposo + z); P.cuerpo.scale.y = 1 + Math.sin(t * 1.7) * .012; P.cab.position.y = Math.max(-.1, y * .5) + Math.sin(t * 1.7) * .02 + Math.abs(Math.sin(t * 17)) * rie * .16; P.cab.rotation.set(z * .1 - vz * .012, giro + Math.sin(t * .6) * .05, Math.sin(t * 17) * rie * .05 - giro * .12);
}
