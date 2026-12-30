// Carga de imágenes: todo se junta en pocas láminas para que el teléfono dibuje rápido.
import { Texture, Rectangle, CanvasSource } from 'pixi.js';

import L from '../../laminas/laminas.json';

const URLS = import.meta.glob('../../laminas/*.webp', { eager: true, query: '?url', import: 'default' });
const url = (n) => URLS['../../laminas/' + n];
export const datos = L.datos;

const imagen = (src) => new Promise((ok, mal) => {
  const i = new Image(); i.onload = () => ok(i); i.onerror = () => mal(new Error('imagen ' + src.slice(0, 60))); i.src = src;
});

export function texturaDe(lienzo, res, repite) {
  const source = new CanvasSource({ resource: lienzo, resolution: res, autoDetectResolution: false,
    addressMode: repite ? 'repeat' : 'clamp-to-edge', scaleMode: 'linear', autoGenerateMipmaps: true, alphaMode: 'premultiply-alpha-on-upload' });
  return new Texture({ source });
}

function lienzo(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

export const T = {};
const pedidos = new Map();
// Cada lámina se carga una sola vez, aunque la pidan varias escenas a la vez.
const una = (n, f) => { if (!pedidos.has(n)) pedidos.set(n, f().catch((e) => { pedidos.delete(n); throw e; })); return pedidos.get(n); };

function copia(i) { const c = lienzo(i.width, i.height); c.getContext('2d').drawImage(i, 0, 0); return c; }
const lamina = (n) => una(n, async () => {
  const h = L.hojas[n], base = texturaDe(copia(await imagen(url(n + '.webp'))), h.res), r = h.res;
  for (const [k, [x, y, w, a]] of Object.entries(h.cuadros)) T[k] = new Texture({ source: base.source, frame: new Rectangle(x / r, y / r, w / r, a / r) });
});
const suelta = (k) => una(k, async () => { const s = L.sueltas[k]; T[k] = texturaDe(copia(await imagen(url(s.img))), s.res, s.repite); });
const sueltasDe = (c) => Object.keys(L.sueltas).filter((k) => k.startsWith(c + '/')).map(suelta);

export const arbolDe = (z) => (z > 1 ? 'arbol' + z : 'arbol');
export const cargarAnimal = (id) => Promise.all([lamina(id), ...sueltasDe(id)]);
export const cargarInicio = () => Promise.all([lamina('inicio'), ...sueltasDe('inicio')]);
export const cargarBase = () => una('base', async () => { await Promise.all([lamina('frutas'), lamina('gente'), lamina('cosas'), lamina('sombreros'), lamina('vecino1'), ...sueltasDe('zonas'), cargarFondo(1)]); dibujitos(); });
// Lo propio de una zona: vecino, jefe y vehículos, solo cuando hacen falta.
export const cargarZona = (z, n) => Promise.all([cargarFondo(z), lamina('vecino' + z), n?.jefe || (n?.fuga && z > 1) ? Promise.all([lamina('jefe' + z), lamina('gestos')]) : 0, n?.viaje || n?.tipo === 'arbol' || n?.tipo === 'mapa' ? lamina('viajes') : 0]);
export const cargarMesa = (z, animales) => Promise.all([cargarFondo(z), lamina('platos' + z), lamina('vecino' + z), ...animales.map(cargarAnimal)]);
// Un plato suelto como imagen, para los menús.
const iconos = new Map();
export async function iconoPlato(z, k) {
  if (iconos.has(k)) return iconos.get(k); await lamina('platos' + z); const t = T['platos/' + datos['platos/platos'].piezas[k].img], f = t.frame, r = t.source.resolution, c = lienzo(Math.round(f.width * r), Math.round(f.height * r));
  c.getContext('2d').drawImage(t.source.resource, f.x * r, f.y * r, f.width * r, f.height * r, 0, 0, c.width, c.height); const u = c.toDataURL(); iconos.set(k, u); return u;
}
// La verdura con su cara puesta, también para los menús: ojos, pupilas y boca van en piezas aparte.
export async function caraVerdura(k, boca = 'boca_contenta') {
  const id = k + boca; if (iconos.has(id)) return iconos.get(id); await cargarBase(); const I = datos['frutas/frutas'], p = I.items[k], ro = p.rostro, G = I.gestos, r = T['frutas/' + p.img].source.resolution, c = lienzo(Math.round(p.w * r), Math.round(p.h * r)), g = c.getContext('2d'); g.scale(r, r);
  const pon = (img, x, y, e) => { const t = T['frutas/' + img], f = t.frame, q = t.source.resolution; g.drawImage(t.source.resource, f.x * q, f.y * q, f.width * q, f.height * q, x, y, f.width * e, f.height * e); }, gesto = (n, [x, y]) => { const q = G[n], e = ro.escala * 1.15; pon(q.img, x + p.px - q.px * e, y + p.py - q.py * e, e); };
  pon(p.img, 0, 0, 1); if (ro) { ro.ojos.forEach((o) => gesto('ojo', o)); ro.ojos.forEach((o) => gesto('pupila', o)); gesto(G[boca] ? boca : 'boca_disimula', ro.boca); } const u = c.toDataURL(); iconos.set(id, u); return u;
}
export const cargarFinal = () => Promise.all([cargarFondo(8), ...[2, 3, 4, 5, 6, 7, 8].map((z) => lamina('vecino' + z)), ...['coati', 'capibara', 'rana', 'jaguar', 'armadillo', 'perezoso'].map(cargarAnimal)]);
export const cargarFondo = (z) => una('fondo' + z, async () => { const c = arbolDe(z); await Promise.all([lamina('zona' + z), ...sueltasDe(c), ...sueltasDe('fondo' + z)]); palidas(c, z); });

// Hojas del fondo lejano: la misma silueta, lavada con el color del aire.
const AIRE = [0, '#4a9a80', '#5a94a8', '#a87a3a', '#352c70', '#7fb09a', '#452460', '#96402f', '#86a552'];
function palidas(c, z) {
  for (let i = 1; i < 7; i++) {
    const t = T[`${c}/hojas${i}.webp`], f = t.frame, r = t.source.resolution, l = lienzo(f.width, f.height), g = l.getContext('2d');
    g.drawImage(t.source.resource, f.x * r, f.y * r, f.width * r, f.height * r, 0, 0, f.width, f.height);
    g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.7; g.fillStyle = AIRE[z]; g.fillRect(0, 0, f.width, f.height);
    T[`${c}/lejos${i}`] = texturaDe(l, 1);
  }
}

// Formas pequeñas para chispas, polvo y gotas.
function dibujitos() {
  const hacer = (n, w, h, f) => { const c = lienzo(w * 3, h * 3), g = c.getContext('2d'); g.scale(3, 3); f(g); T[n] = texturaDe(c, 3); };
  hacer('punto', 16, 16, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(8, 8, 7, 0, 7); g.fill(); });
  hacer('humo', 32, 32, (g) => { const d = g.createRadialGradient(16, 16, 2, 16, 16, 15); d.addColorStop(0, '#fff'); d.addColorStop(0.6, '#ffffffb0'); d.addColorStop(1, '#fff0'); g.fillStyle = d; g.fillRect(0, 0, 32, 32); });
  hacer('gota', 14, 18, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(7, 1); g.bezierCurveTo(14, 9, 13, 17, 7, 17); g.bezierCurveTo(1, 17, 0, 9, 7, 1); g.fill(); });
  hacer('hojita', 20, 12, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(1, 6); g.quadraticCurveTo(10, -3, 19, 6); g.quadraticCurveTo(10, 15, 1, 6); g.fill(); });
  hacer('estrella', 24, 24, (g) => { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 5 : 11.5, a = (i * Math.PI) / 5 - Math.PI / 2; g.lineTo(12 + Math.cos(a) * r, 12 + Math.sin(a) * r); } g.fill(); });
  hacer('raya', 64, 8, (g) => { const d = g.createLinearGradient(0, 0, 64, 0); d.addColorStop(0, '#fff0'); d.addColorStop(1, '#fff'); g.fillStyle = d; g.beginPath(); g.moveTo(0, 4); g.lineTo(62, 0); g.lineTo(64, 4); g.lineTo(62, 8); g.fill(); });
  hacer('luz', 128, 128, (g) => { const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, '#fff'); d.addColorStop(0.35, '#ffffff70'); d.addColorStop(1, '#fff0'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); });
  hacer('papelito', 16, 11, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(1, 3); g.quadraticCurveTo(8, -1, 15, 2); g.lineTo(14, 9); g.quadraticCurveTo(7, 7, 2, 10); g.fill(); });
  // Brote que queda en la rama después de cortar la fruta
  hacer('brote', 40, 44, (g) => {
    g.lineWidth = 2.6; g.strokeStyle = '#4a2618'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(20, 1); g.quadraticCurveTo(22, 14, 20, 24); g.lineWidth = 6; g.stroke(); g.strokeStyle = '#8bbf3f'; g.lineWidth = 3; g.stroke();
    g.strokeStyle = '#4a2618'; g.lineWidth = 2.4;
    for (const s of [-1, 1]) { g.fillStyle = s < 0 ? '#7ccb4a' : '#a4e05c'; g.beginPath(); g.moveTo(20, 22); g.quadraticCurveTo(20 + s * 16, 14, 20 + s * 17, 30); g.quadraticCurveTo(20 + s * 6, 36, 20, 22); g.fill(); g.stroke(); }
  });
}
