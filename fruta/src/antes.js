// Lo que usan el juego y PixiJS y que no existe en el WebView 83 (Android 11 sin actualizar).
const pon = (o, k, f) => { if (!o[k]) Object.defineProperty(o, k, { value: f, writable: true, configurable: true }); };
function at(i) { i = Math.trunc(i) || 0; return this[i < 0 ? this.length + i : i]; }
for (const C of [Array, String, Int8Array, Uint8Array, Uint8ClampedArray, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, Float64Array]) pon(C.prototype, 'at', at);
pon(String.prototype, 'replaceAll', function (a, b) { return a instanceof RegExp ? this.replace(a, b) : this.split(a).join(typeof b === 'function' ? b(a) : b); });
pon(Object, 'hasOwn', (o, k) => Object.prototype.hasOwnProperty.call(o, k));
pon(Element.prototype, 'replaceChildren', function (...l) { while (this.firstChild) this.removeChild(this.firstChild); this.append(...l); });
pon(Promise, 'any', (l) => new Promise((si, no) => { let n = 0; const e = []; for (const p of l) Promise.resolve(p).then(si, (x) => { e.push(x); if (e.length === n) no(e[0]); }), n++; }));
if (!globalThis.structuredClone) globalThis.structuredClone = (v) => JSON.parse(JSON.stringify(v));
if (!globalThis.WeakRef) globalThis.WeakRef = class { constructor(o) { this.o = o; } deref() { return this.o; } };
if (!globalThis.crypto?.randomUUID && globalThis.crypto) crypto.randomUUID = () => 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2);

// Las letras se dibujan en un lienzo aparte y se pasan a la tarjeta gráfica. Con ese lienzo también en la tarjeta,
// Android espera a que termine toda la cola antes de copiarlo: segundos, en un teléfono lento. En memoria, la copia es inmediata.
for (const C of [globalThis.HTMLCanvasElement, globalThis.OffscreenCanvas]) if (C) { const de = C.prototype.getContext; C.prototype.getContext = function (t, o) { return de.call(this, t, t === '2d' ? { willReadFrequently: true, ...o } : o); }; }
// PixiJS junta hasta 16 dibujos por tanda con un programa enorme, y en las tarjetas gráficas sencillas cada combinación nueva lo compila otra vez:
// la primera vez que el animal se colgaba, el cuadro tardaba cuatro veces más. Con cuatro por tanda el programa es chico y todo va más parejo.
for (const P of [globalThis.WebGLRenderingContext, globalThis.WebGL2RenderingContext]) if (P) { const de = P.prototype.getParameter; P.prototype.getParameter = function (k) { const v = de.call(this, k); return k === 0x8872 ? Math.min(4, v) : v; }; }
