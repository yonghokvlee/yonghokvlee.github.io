// Lo que les falta a los WebView viejos (antes de Chrome 99): sin esto el juego se queda quieto en la portada.
for (const T of [Array, String]) if (!T.prototype.at) Object.defineProperty(T.prototype, 'at', { value(i) { return this[i < 0 ? this.length + i : i]; }, configurable: true, writable: true });
if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r = 0) { const k = Math.max(0, Math.min(Array.isArray(r) ? r[0] : r, w / 2, h / 2)); this.moveTo(x + k, y); this.arcTo(x + w, y, x + w, y + h, k); this.arcTo(x + w, y + h, x, y + h, k); this.arcTo(x, y + h, x, y, k); this.arcTo(x, y, x + w, y, k); this.closePath(); };
// three.js las usa y llegaron en Chrome 84; aquí las cosas del juego viven hasta que se cierra, así que basta con guardarlas.
if (!window.WeakRef) window.WeakRef = class { constructor(o) { this.o = o; } deref() { return this.o; } };
if (!window.FinalizationRegistry) window.FinalizationRegistry = class { register() {} unregister() {} };
