// Lo que les falta a los teléfonos con un WebView viejo (antes de Chrome 99): sin esto la pantalla se queda quieta.
for (const T of [Array, String])
  T.prototype.at ||
    Object.defineProperty(T.prototype, 'at', {
      value(i) {
        return this[i < 0 ? this.length + i : i];
      },
      configurable: true,
      writable: true,
    });
const P = CanvasRenderingContext2D.prototype;
P.roundRect ||= function (x, y, w, h, r = 0) {
  const k = Math.max(0, Math.min(r, w / 2, h / 2));
  this.moveTo(x + k, y);
  this.arcTo(x + w, y, x + w, y + h, k);
  this.arcTo(x + w, y + h, x, y + h, k);
  this.arcTo(x, y + h, x, y, k);
  this.arcTo(x, y, x + w, y, k);
  this.closePath();
};
