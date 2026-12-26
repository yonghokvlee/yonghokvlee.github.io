// Lo que les falta a los teléfonos con un WebView viejo (Android 11 trae Chrome 83): sin esto la pantalla se queda quieta.
for (const T of [Array, String]) if (!T.prototype.at) Object.defineProperty(T.prototype, "at", { value(i) { return this[i < 0 ? this.length + i : i]; }, configurable: true, writable: true });
for (const T of [CanvasRenderingContext2D, Path2D]) if (!T.prototype.roundRect) T.prototype.roundRect = function (x, y, w, h, r = 0) {
  if (w < 0) { x += w; w = -w; } if (h < 0) { y += h; h = -h; }
  const l = Array.isArray(r) ? r : [r], [a, b = a, c = a, d = b] = l, k = Math.min(1, w / (a + b || 1), w / (c + d || 1), h / (a + d || 1), h / (b + c || 1)), [p, q, s, z] = [a, b, c, d].map(v => v * k); // esquinas: arriba izq, arriba der, abajo der, abajo izq
  this.moveTo(x + p, y); this.lineTo(x + w - q, y); this.arcTo(x + w, y, x + w, y + q, q); this.lineTo(x + w, y + h - s); this.arcTo(x + w, y + h, x + w - s, y + h, s); this.lineTo(x + z, y + h); this.arcTo(x, y + h, x, y + h - z, z); this.lineTo(x, y + p); this.arcTo(x, y, x + p, y, p); this.closePath();
};
