// Carga de imágenes: todo se junta en pocas láminas para que el teléfono dibuje rápido.
import { Texture, Rectangle, CanvasSource } from 'pixi.js';

const URLS = import.meta.glob('../../arte/**/*.webp', { eager: true, query: '?url', import: 'default' });
const DATOS = import.meta.glob('../../arte/**/*.json', { eager: true, import: 'default' });
const ruta = (k) => k.replace('../../arte/', '');
const url = Object.fromEntries(Object.entries(URLS).map(([k, v]) => [ruta(k), v]));
export const datos = Object.fromEntries(Object.entries(DATOS).map(([k, v]) => [ruta(k).replace('.json', ''), v]));
export const hay = (r) => !!url[r];

const imagen = (src) => new Promise((ok, mal) => {
  const i = new Image(); i.onload = () => ok(i); i.onerror = () => mal(new Error('imagen ' + src.slice(0, 60))); i.src = src;
});

export function texturaDe(lienzo, res, repite) {
  const source = new CanvasSource({ resource: lienzo, resolution: res, autoDetectResolution: false,
    addressMode: repite ? 'repeat' : 'clamp-to-edge', scaleMode: 'linear', autoGenerateMipmaps: !repite, alphaMode: 'premultiply-alpha-on-upload' });
  return new Texture({ source });
}

function lienzo(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// Acomoda las imágenes en estantes dentro de una lámina.
async function lamina(lista, res, tex) {
  const im = await Promise.all(lista.map(async (r) => [r, await imagen(url[r])]));
  im.sort((a, b) => b[1].height - a[1].height);
  const ANCHO = 2048; let x = 2, y = 2, fila = 0; const pos = [];
  for (const [r, i] of im) {
    if (x + i.width + 4 > ANCHO) { x = 2; y += fila + 4; fila = 0; }
    pos.push([r, i, x, y]); x += i.width + 4; fila = Math.max(fila, i.height);
  }
  const c = lienzo(ANCHO, Math.min(4096, y + fila + 4)), g = c.getContext('2d');
  for (const [, i, px, py] of pos) g.drawImage(i, px, py);
  const base = texturaDe(c, res);
  for (const [r, i, px, py] of pos) tex[r] = new Texture({ source: base.source, frame: new Rectangle(px / res, py / res, i.width / res, i.height / res) });
}

async function suelta(r, res, tex, repite) {
  const i = await imagen(url[r]); const c = lienzo(i.width, i.height); c.getContext('2d').drawImage(i, 0, 0);
  tex[r] = texturaDe(c, res, repite);
}

export const T = {};
const listos = new Set();

export async function cargarAnimal(id) {
  if (listos.has(id)) return; listos.add(id);
  const l = Object.keys(url).filter((r) => r.startsWith(id + '/') && !r.endsWith('cola.webp'));
  await Promise.all([lamina(l, 4, T), url[id + '/cola.webp'] ? suelta(id + '/cola.webp', 4, T) : null]);
}

export async function cargarBase() {
  const sueltas = ['arbol/tronco.webp', 'arbol/pasto.webp', 'arbol/tierra.webp', 'arbol/rama.webp'];
  const l = Object.keys(url).filter((r) => /^(arbol|frutas|cosas)\//.test(r) && !sueltas.includes(r));
  const g = Object.keys(url).filter((r) => /^(tuca|tortuga|pepinos)\//.test(r));
  await Promise.all([lamina(l, 2, T), lamina(g, 3, T), ...sueltas.map((r) => suelta(r, 2, T, true))]);
  palidas('arbol'); dibujitos();
}

// Hojas del fondo lejano: la misma silueta, lavada con el color del aire.
const AIRE = { arbol: '#74bfb2' };
function palidas(c) {
  for (let i = 1; i < 7; i++) {
    const t = T[`${c}/hojas${i}.webp`], f = t.frame, r = t.source.resolution, l = lienzo(f.width, f.height), g = l.getContext('2d');
    g.drawImage(t.source.resource, f.x * r, f.y * r, f.width * r, f.height * r, 0, 0, f.width, f.height);
    g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.86; g.fillStyle = AIRE[c]; g.fillRect(0, 0, f.width, f.height);
    T[`${c}/lejos${i}`] = texturaDe(l, 1);
  }
}

export async function cargarFondo(n) {
  if (listos.has('f' + n)) return; listos.add('f' + n);
  await Promise.all(Object.keys(url).filter((r) => r.startsWith(`fondo${n}/`)).map((r) => suelta(r, 1.5, T, true)));
}

export async function cargarInicio() {
  if (listos.has('inicio')) return; listos.add('inicio');
  await Promise.all([lamina(Object.keys(url).filter((r) => r.startsWith('inicio/') && !r.endsWith('cuarto.webp')), 2, T), suelta('inicio/cuarto.webp', 1.5, T)]);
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
  // Brote que queda en la rama después de cortar la fruta
  hacer('brote', 40, 44, (g) => {
    g.lineWidth = 2.6; g.strokeStyle = '#4a2618'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(20, 1); g.quadraticCurveTo(22, 14, 20, 24); g.lineWidth = 6; g.stroke(); g.strokeStyle = '#8bbf3f'; g.lineWidth = 3; g.stroke();
    g.strokeStyle = '#4a2618'; g.lineWidth = 2.4;
    for (const s of [-1, 1]) { g.fillStyle = s < 0 ? '#7ccb4a' : '#a4e05c'; g.beginPath(); g.moveTo(20, 22); g.quadraticCurveTo(20 + s * 16, 14, 20 + s * 17, 30); g.quadraticCurveTo(20 + s * 6, 36, 20, 22); g.fill(); g.stroke(); }
  });
}
