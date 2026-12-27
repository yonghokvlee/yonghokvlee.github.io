// Lo que les falta a los WebView viejos (Android 11 sale de fábrica con Chrome 83). Va antes que todo lo demás y no hace nada en los nuevos.
(function () {
  function pon(o, n, f) { if (o && !o[n]) Object.defineProperty(o, n, { value: f, configurable: true, writable: true }); }
  var A = Array.prototype, S = String.prototype;
  function at(i) { i = Math.trunc(i) || 0; return this[i < 0 ? this.length + i : i]; }
  pon(A, 'at', at); pon(S, 'at', at); if (window.Uint8Array) pon(Object.getPrototypeOf(Uint8Array.prototype), 'at', at);
  pon(A, 'findLastIndex', function (f, t) { for (var i = this.length - 1; i >= 0; i--) if (f.call(t, this[i], i, this)) return i; return -1; });
  pon(A, 'findLast', function (f, t) { var i = this.findLastIndex(f, t); return i < 0 ? undefined : this[i]; });
  pon(A, 'toSorted', function (f) { return this.slice().sort(f); }); pon(A, 'toReversed', function () { return this.slice().reverse(); });
  pon(A, 'with', function (i, v) { var c = this.slice(); c[i < 0 ? c.length + i : i] = v; return c; });
  pon(S, 'replaceAll', function (a, b) { if (a instanceof RegExp) return this.replace(a, b); return this.replace(new RegExp(String(a).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), b); });
  pon(Object, 'hasOwn', function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); });
  pon(Promise, 'any', function (l) { return new Promise(function (si, no) { var n = 0, l2 = Array.from(l); if (!l2.length) no(new Error('vacío')); l2.forEach(function (p) { Promise.resolve(p).then(si, function (e) { if (++n === l2.length) no(e); }); }); }); });
  // Copia datos sencillos: objetos, listas, fechas, Map, Set y binarios. Con ciclos, falla como la de verdad con lo que no sabe copiar.
  pon(window, 'structuredClone', function copia(v) {
    if (v === null || typeof v !== 'object') return v; if (v instanceof Date) return new Date(+v); if (Array.isArray(v)) return v.map(copia);
    if (v instanceof Map) return new Map(Array.from(v, function (x) { return [copia(x[0]), copia(x[1])]; })); if (v instanceof Set) return new Set(Array.from(v, copia));
    if (v instanceof ArrayBuffer) return v.slice(0); if (ArrayBuffer.isView(v)) return v.slice ? v.slice() : new DataView(v.buffer.slice(0)); if (v instanceof Blob) return v;
    var o = {}; Object.keys(v).forEach(function (k) { o[k] = copia(v[k]); }); return o;
  });
  [Element, Document, DocumentFragment].forEach(function (C) { pon(C.prototype, 'replaceChildren', function () { while (this.firstChild) this.removeChild(this.firstChild); this.append.apply(this, arguments); }); });
  pon(window, 'WeakRef', function (o) { this.deref = function () { return o; }; }); pon(window, 'FinalizationRegistry', function () { this.register = this.unregister = function () {}; }); // three.js los pide (Chrome 84)
  // element.animate(): antes de Chrome 84 falla si el primer cuadro y el último no traen las mismas propiedades, y no existen `finished` ni getAnimations. translate/rotate/scale sueltos (104) se pasan a transform.
  if (window.Animation && Element.prototype.animate && !('finished' in Animation.prototype)) {
    var anima = Element.prototype.animate, vivas = [], NO = { offset: 1, easing: 1, composite: 1 }, suelto = !CSS.supports('translate', '0'), GIRO = ['translate', 'rotate', 'scale'];
    var guion = function (p) { return p === 'cssFloat' ? 'float' : p.indexOf('--') === 0 ? p : p.replace(/[A-Z]/g, function (x) { return '-' + x.toLowerCase(); }); };
    var lista = function (k) { // {opacity: [0, 1]} se escribe como lista de cuadros
      if (Array.isArray(k) || typeof k[Symbol.iterator] === 'function') return Array.from(k, function (c) { return Object.assign({}, c); });
      var m = {}; Object.keys(k).forEach(function (p) { if (NO[p]) return; var v = Array.isArray(k[p]) ? k[p] : [k[p]]; v.forEach(function (x, i) { var o = v.length === 1 ? 1 : i / (v.length - 1); if (Array.isArray(k.offset) && k.offset[i] != null) o = k.offset[i]; (m[o] = m[o] || { offset: o })[p] = x; }); });
      var l = Object.keys(m).map(Number).sort(function (a, b) { return a - b; }).map(function (o) { return m[o]; }), e = k.easing; if (e) l.forEach(function (c, i) { c.easing = Array.isArray(e) ? e[i % e.length] : e; }); return l;
    };
    var une = function (c) { // translate, rotate y scale de un cuadro van juntos en transform
      var t = GIRO.filter(function (p) { return c[p] != null && c[p] !== 'none'; }).map(function (p) { return p + '(' + String(c[p]).trim().replace(/\s+(?![^(]*\))/g, ', ') + ')'; }).join(' '), hay = GIRO.some(function (p) { return p in c; });
      if (hay) { c.transform = [t, c.transform && c.transform !== 'none' ? c.transform : ''].filter(Boolean).join(' ') || 'none'; GIRO.forEach(function (p) { delete c[p]; }); }
    };
    Element.prototype.animate = function (k, o) {
      var l = k ? lista(k) : []; if (suelto) l.forEach(une);
      if (l.length) {
        var pone = {}, s = getComputedStyle(this); l.forEach(function (c) { Object.keys(c).forEach(function (p) { if (!NO[p]) pone[p] = 1; }); });
        if (l.length === 1 && !(l[0].offset === 0)) l.unshift({ offset: 0 }); if (l[0].offset > 0) l.unshift({ offset: 0 }); var u = l[l.length - 1]; if (l.length === 1 || u.offset != null && u.offset < 1) l.push({ offset: 1 });
        [l[0], l[l.length - 1]].forEach(function (c) { Object.keys(pone).forEach(function (p) { if (c[p] == null) c[p] = s.getPropertyValue(guion(p)); }); });
      }
      var a = anima.call(this, l.length ? l : k, o); vivas = vivas.filter(function (x) { return x[1].playState !== 'finished' && x[1].playState !== 'idle'; }); vivas.push([this, a, l]); return a;
    };
    Object.defineProperty(Animation.prototype, 'finished', { configurable: true, get: function () {
      var a = this; if (a.__fin && !(a.__fin.hecho && a.playState === 'running')) return a.__fin.p;
      var f = { hecho: false }; f.p = new Promise(function (si, no) { if (a.playState === 'finished') { f.hecho = true; return si(a); } a.addEventListener('finish', function () { f.hecho = true; si(a); }); a.addEventListener('cancel', function () { f.hecho = true; no(new DOMException('The user aborted a request.', 'AbortError')); }); }); a.__fin = f; return f.p;
    } });
    pon(Element.prototype, 'getAnimations', function (o) { var e = this; return vivas.filter(function (x) { return (x[0] === e || o && o.subtree && e.contains(x[0])) && x[1].playState !== 'finished' && x[1].playState !== 'idle'; }).map(function (x) { return x[1]; }); });
    pon(Document.prototype, 'getAnimations', function () { return this.documentElement.getAnimations({ subtree: true }); });
    pon(Animation.prototype, 'commitStyles', function () { var a = this, x = vivas.find(function (v) { return v[1] === a; }); if (!x) return; var s = getComputedStyle(x[0]); x[2].forEach(function (c) { Object.keys(c).forEach(function (p) { if (!NO[p]) x[0].style.setProperty(guion(p), s.getPropertyValue(guion(p))); }); }); });
  }
  if (window.crypto) pon(crypto, 'randomUUID', function () { var b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128; var h = Array.from(b, function (x) { return (x + 256).toString(16).slice(1); }).join(''); return [h.slice(0, 8), h.slice(8, 12), h.slice(12, 16), h.slice(16, 20), h.slice(20)].join('-'); });
  [window.CanvasRenderingContext2D, window.OffscreenCanvasRenderingContext2D, window.Path2D].forEach(function (C) {
    if (C) pon(C.prototype, 'roundRect', function (x, y, w, h, r) {
      var l = r == null ? [0] : Array.isArray(r) ? r : [r]; l = l.map(function (q) { return typeof q === 'object' ? q.x : +q; });
      var a = l[0], b = l.length > 1 ? l[1] : a, c = l.length > 2 ? l[2] : a, d = l.length > 3 ? l[3] : b, m = Math.min(1, w / ((a + b) || 1), w / ((c + d) || 1), h / ((a + d) || 1), h / ((b + c) || 1)); a *= m; b *= m; c *= m; d *= m;
      this.moveTo(x + a, y); this.lineTo(x + w - b, y); this.arcTo(x + w, y, x + w, y + b, b); this.lineTo(x + w, y + h - c); this.arcTo(x + w, y + h, x + w - c, y + h, c); this.lineTo(x + d, y + h); this.arcTo(x, y + h, x, y + h - d, d); this.lineTo(x, y + a); this.arcTo(x, y, x + a, y, a); this.closePath();
    });
  });
  // Lo que CSS no sabe hacer en esos teléfonos: `gap` en cajas flexibles (84), `aspect-ratio` (88) y las medidas cqw/cqh (105). viejo.mjs deja las listas en window.__viejo.
  var V = window.__viejo || {};
  function ajusta() {
    var d = document.createElement('div'); d.style.cssText = 'display:flex;flex-direction:column;row-gap:1px;position:absolute'; d.appendChild(document.createElement('i')); d.appendChild(document.createElement('i'));
    document.body.appendChild(d); var huecos = d.scrollHeight !== 1, razones = V.razon && V.razon.length && !CSS.supports('aspect-ratio', '1'), cajas = V.cajas && V.cajas.length && !CSS.supports('width', '1cqw'); d.remove();
    if (!huecos && !razones && !cajas) return;
    var pend = false, obs = new MutationObserver(pide);
    function mide() { document.querySelectorAll(V.cajas.join(',')).forEach(function (c) { var s = getComputedStyle(c), w = c.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight), h = c.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom); if (!w) return; c.style.setProperty('--cqw', w / 100 + 'px'); c.style.setProperty('--cqh', h / 100 + 'px'); }); }
    function proporciona() {
      var m = new Map();
      V.razon.forEach(function (r) { if (r[2] && !matchMedia(r[2]).matches) return; var l; try { l = document.querySelectorAll(r[0]); } catch (e) { return; } l.forEach(function (e) { var a = m.get(e); if (!a || r[3] >= a[3]) m.set(e, r); }); });
      m.forEach(function (r, e) { if (e.__razon) { e.style[e.__razon[0]] = e.__razon[1]; e.__razon = null; } if (!r[1] || !e.computedStyleMap) m.delete(e); });
      m.forEach(function (r, e) { // de afuera hacia adentro, porque el tamaño de uno puede salir del otro
        var c = e.computedStyleMap(), alto = String(c.get('height')) === 'auto', ancho = String(c.get('width')) === 'auto', s = getComputedStyle(e), b = e.getBoundingClientRect(), eje; if (s.display === 'none' || s.display === 'inline' && e.tagName !== 'IMG' || !e.offsetWidth && !e.offsetHeight) return;
        var fuera = s.boxSizing === 'border-box' ? [0, 0] : [e.offsetWidth - parseFloat(s.width), e.offsetHeight - parseFloat(s.height)], v;
        if (alto && e.offsetWidth) { eje = 'height'; v = e.offsetWidth / r[1] - fuera[1]; } else if (!alto && ancho && e.offsetHeight) { eje = 'width'; v = e.offsetHeight * r[1] - fuera[0]; } else return;
        e.__razon = [eje, e.style[eje]]; e.style[eje] = v + 'px'; if (eje === 'height' && e.tagName !== 'IMG' && s.overflowY === 'visible' && e.scrollHeight > e.offsetHeight + 1) { e.style.height = e.__razon[1]; e.__razon = null; }
      });
    }
    function letra(n) { return n && n.nodeType === 3 && /\S/.test(n.data); }
    function separa() {
      var l = document.body.querySelectorAll('*'), tarea = [];
      for (var i = -1; i < l.length; i++) {
        var e = i < 0 ? document.body : l[i], s = getComputedStyle(e); if (s.display !== 'flex' && s.display !== 'inline-flex') continue;
        var gx = parseFloat(s.columnGap) || 0, gy = parseFloat(s.rowGap) || 0; if (!gx && !gy) continue;
        var col = s.flexDirection.indexOf('column') === 0, rev = s.flexDirection.indexOf('reverse') > 0, h = [];
        (function mete(x) { for (var k = 0; k < x.children.length; k++) { var c = x.children[k], q = getComputedStyle(c); if (q.display === 'contents') mete(c); else if (q.display !== 'none' && q.position !== 'absolute' && q.position !== 'fixed') h.push(c); } })(e); // lo que va dentro de `display: contents` también es hijo de la caja
        tarea.push([h, col, rev, gx, gy, s.flexWrap !== 'nowrap' && !col]);
      }
      tarea.forEach(function (t) {
        var h = t[0], lado = t[1] ? (t[2] ? 'marginBottom' : 'marginTop') : (t[2] ? 'marginRight' : 'marginLeft'), g = t[1] ? t[4] : t[3];
        h.forEach(function (c, i) {
          if (c.__hueco) { c.style[c.__hueco[0]] = c.__hueco[1]; if (c.__hueco[2] !== undefined) c.style.marginTop = c.__hueco[2]; c.__hueco = null; }
          if (c.__letra) { c.style[c.__letra[0]] = c.__letra[1]; c.__letra = null; }
        });
        var base = h.map(function (c) { return parseFloat(getComputedStyle(c)[lado]) || 0; }), auto = h.map(function (c) { return c.style[lado] === 'auto'; });
        h.forEach(function (c, i) { if ((i || letra(c.previousSibling)) && !auto[i] && g) { c.__hueco = [lado, c.style[lado]]; c.style[lado] = base[i] + g + 'px'; } });
        if (!t[1] && g) h.forEach(function (c) { if (!letra(c.nextSibling)) return; var o = t[2] ? 'marginLeft' : 'marginRight'; c.__letra = [o, c.style[o]]; c.style[o] = (parseFloat(getComputedStyle(c)[o]) || 0) + g + 'px'; }); // ícono seguido de texto suelto
        if (t[5] && h.length) { // con renglones: sin margen al empezar cada renglón, y espacio arriba desde el segundo
          var y0 = h[0].getBoundingClientRect(), top = y0.top, fila = 0;
          h.forEach(function (c, i) { var r = c.getBoundingClientRect(); if (i && r.top >= top + Math.max(4, y0.height * .6)) { fila++; top = r.top; y0 = r; if (c.__hueco) c.style[lado] = base[i] + 'px'; } if (fila && t[4]) { c.__hueco = c.__hueco || [lado, c.style[lado]]; c.__hueco[2] = c.style.marginTop; } });
          h.forEach(function (c) { if (c.__hueco && c.__hueco[2] !== undefined) c.style.marginTop = (parseFloat(getComputedStyle(c).marginTop) || 0) + t[4] + 'px'; });
        }
      });
    }
    function todo() { pend = false; obs.disconnect(); if (cajas) mide(); if (huecos) { separa(); if (cajas) mide(); } if (razones) proporciona(); mira(); }
    function pide() { if (!pend) { pend = true; requestAnimationFrame(todo); } }
    function mira() { obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'open'] }); }
    mira(); addEventListener('resize', pide); addEventListener('load', pide, true); pide();
  }
  if (document.body) ajusta(); else document.addEventListener('DOMContentLoaded', ajusta);
})();
