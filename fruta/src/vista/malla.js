// Cintas que se doblan: ramas, colas y bordes de pasto. Cada punto lleva su grosor.
import { Mesh, MeshGeometry } from 'pixi.js';

export class Cinta {
  constructor(textura, n, { largoTex = null, v0 = 0, v1 = 1, alReves = false } = {}) {
    this.n = n; this.largoTex = largoTex; this.alReves = alReves;
    const pos = new Float32Array(n * 4), uv = new Float32Array(n * 4), ind = new Uint32Array((n - 1) * 6);
    for (let i = 0; i < n; i++) { const u = alReves ? 1 - i / (n - 1) : i / (n - 1); uv.set([u, v0, u, v1], i * 4); }
    for (let i = 0; i < n - 1; i++) ind.set([i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2], i * 6);
    this.geo = new MeshGeometry({ positions: pos, uvs: uv, indices: ind });
    this.malla = new Mesh({ geometry: this.geo, texture: textura });
    this.pos = pos; this.uv = uv;
  }
  // puntos: [x, y, ...], arriba(i) y abajo(i): grosor a cada lado de la línea
  poner(p, arriba, abajo, recto) {
    const { n, pos } = this; let s = 0;
    for (let i = 0; i < n; i++) {
      const x = p[i * 2], y = p[i * 2 + 1], a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1);
      let nx = 0, ny = -1;
      if (!recto) { const dx = p[b * 2] - p[a * 2], dy = p[b * 2 + 1] - p[a * 2 + 1], l = Math.hypot(dx, dy) || 1; nx = dy / l; ny = -dx / l; if (this.volteado) { nx = -nx; ny = -ny; } }
      const g = arriba(i / (n - 1)), h = abajo(i / (n - 1));
      pos[i * 4] = x + nx * g; pos[i * 4 + 1] = y + ny * g; pos[i * 4 + 2] = x - nx * h; pos[i * 4 + 3] = y - ny * h;
      if (this.largoTex) { if (i) s += Math.hypot(x - p[i * 2 - 2], y - p[i * 2 - 1]); this.uv[i * 4] = this.uv[i * 4 + 2] = s / this.largoTex; }
    }
    this.geo.getBuffer('aPosition').update();
    if (this.largoTex) this.geo.getBuffer('aUV').update();
  }
}

// Relleno de tierra debajo de una línea, con la textura repetida en coordenadas del mundo.
export function relleno(textura, linea, fondo, lado) {
  const n = linea.length, pos = new Float32Array(n * 4), uv = new Float32Array(n * 4), ind = new Uint32Array((n - 1) * 6);
  linea.forEach(([x, y], i) => { pos.set([x, y, x, fondo], i * 4); uv.set([x / lado, y / lado, x / lado, fondo / lado], i * 4); });
  for (let i = 0; i < n - 1; i++) ind.set([i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2], i * 6);
  return new Mesh({ geometry: new MeshGeometry({ positions: pos, uvs: uv, indices: ind }), texture: textura });
}
