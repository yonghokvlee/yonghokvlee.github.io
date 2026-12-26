// Recorta cada dibujo a su tinta y lo devuelve como WebP con su posicion.
export function recorta(pintar, W, H, ox, oy, esc, q = .92) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true });
  g.lineCap = g.lineJoin = 'round'; g.translate(ox, oy); pintar(g);
  const d = g.getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 2) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  x0 -= 2; y0 -= 2; x1 += 3; y1 += 3; const f = 1 / esc; // alinear al paso de salida
  x0 = Math.floor(x0 / f) * f; y0 = Math.floor(y0 / f) * f; const w = Math.ceil((x1 - x0) / f), h = Math.ceil((y1 - y0) / f);
  const o = document.createElement('canvas'); o.width = w; o.height = h; const k = o.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(c, x0, y0, w * f, h * f, 0, 0, w, h);
  return { x: x0 - ox, y: y0 - oy, w: w * f, h: h * f, data: o.toDataURL('image/webp', q) }; // x,y,w,h en px de dibujo (4 = 1 unidad)
}
