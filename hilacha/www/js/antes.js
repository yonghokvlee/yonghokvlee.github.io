// Lo que les falta a los WebView viejos (Android 11 sale de fábrica con Chrome 83). Va antes que todo lo demás.
for (const T of [Array, String]) if (!T.prototype.at) Object.defineProperty(T.prototype, 'at', { value(i) { return this[i < 0 ? this.length + i : i]; }, configurable: true, writable: true });
const P = CanvasRenderingContext2D.prototype;
if (!P.roundRect) P.roundRect = function (x, y, w, h, r = 0) {
  const k = Math.max(0, Math.min(r, w / 2, h / 2));
  this.moveTo(x + k, y); this.arcTo(x + w, y, x + w, y + h, k); this.arcTo(x + w, y + h, x, y + h, k); this.arcTo(x, y + h, x, y, k); this.arcTo(x, y, x + w, y, k); this.closePath();
};
// Antes de Chrome 84 `gap` no separa nada en una caja flexible: app.css pone márgenes si está esta clase.
{ const d = document.createElement('div'); d.style.cssText = 'display:flex;flex-direction:column;row-gap:1px;position:absolute'; d.append(document.createElement('i'), document.createElement('i')); document.body.append(d); if (d.scrollHeight !== 1) document.documentElement.classList.add('sinhueco'); d.remove(); }
