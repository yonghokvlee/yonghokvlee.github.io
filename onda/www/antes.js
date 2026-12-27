// Para los WebView viejos (Android 11 sale de fábrica con Chrome 83). En un teléfono al día no hace nada. Va antes que todo lo demás.
const pon = (P, n, value) => { if (!P[n]) Object.defineProperty(P, n, { value, configurable: true, writable: true }); };
for (const T of [Array, String]) pon(T.prototype, "at", function (i) { return this[i < 0 ? this.length + i : i]; });
pon(Array.prototype, "findLast", function (f) { for (let i = this.length; i--;) if (f(this[i], i, this)) return this[i]; });
pon(String.prototype, "replaceAll", function (a, b) { return a instanceof RegExp ? this.replace(a, b) : this.split(a).join(b); });
if (globalThis.CanvasRenderingContext2D) pon(CanvasRenderingContext2D.prototype, "roundRect", function (x, y, w, h, r = 0) {
  const k = Math.max(0, Math.min(r, w / 2, h / 2));
  this.moveTo(x + k, y); this.arcTo(x + w, y, x + w, y + h, k); this.arcTo(x + w, y + h, x, y + h, k); this.arcTo(x, y + h, x, y, k); this.arcTo(x, y, x + w, y, k); this.closePath();
});

const sabe = (p, v) => { try { return CSS.supports(p, v); } catch { return false; } };
// Hasta Chrome 122, `paint-order` no vale para texto HTML y el borde tapa la letra. light-dark() llegó en la misma versión, la 123.
const conBorde = () => sabe("color", "light-dark(red,red)");
const conHas = () => { try { return CSS.supports("selector(:has(a))"); } catch { return false; } };

// Reescribe el CSS con lo que sí entiende el navegador: inset, giros sueltos, :has(), proporciones y medidas nuevas.
function traduce(css, casos) {
  if (!sabe("inset", "0")) css = css.replace(/([{;])inset:([^;}]+)/g, (_, a, v) => { const [t, r = t, b = t, l = r] = v.trim().split(/\s+/); return `${a}top:${t};right:${r};bottom:${b};left:${l}`; });
  if (!sabe("scale", "1")) css = css.replace(/\{([^{}]*)\}/g, (todo, c) => {
    const v = {}, resto = c.replace(/(^|;)(translate|rotate|scale):([^;]+)/g, (_, a, n, x) => { v[n] = x.replace(/!important/, "").trim(); return a; }).replace(/(transition:[^;]*)/g, t => t.replace(/\b(translate|rotate|scale)\b(?!\()/g, "transform"));
    // Los espacios separan valores solo fuera de los paréntesis de calc().
    const partes = x => { const r = [""]; let n = 0; for (const c of x) { if (c === "(") n++; if (c === ")") n--; if (c === " " && !n) r.push(""); else r[r.length - 1] += c; } return r.filter(Boolean).join(","); };
    const f = ["translate", "rotate", "scale"].filter(n => v[n] && v[n] !== "none").map(n => `${n}(${partes(v[n])})`).join(" ");
    return f && !/(^|;)transform:/.test(resto) ? `{${resto};transform:${f}}` : `{${resto}}`;
  });
  if (!conBorde()) css = css.replace(/-webkit-text-stroke:([\d.]+)px ([^;}]+)/g, (_, n, color) => { const k = n / 2, v = []; for (let r = k; r > 0; r -= 2) for (let i = 0; i < 16; i++) v.push(`${(r * Math.cos(i * Math.PI / 8)).toFixed(1)}px ${(r * Math.sin(i * Math.PI / 8)).toFixed(1)}px 0 ${color}`); return "text-shadow:" + v.join(","); });
  if (!sabe("aspect-ratio", "1")) css = "*{--prop:0}" + css.replace(/aspect-ratio:([^;}]+)/g, "--prop:$1");
  if (!sabe("height", "1cqh")) css = css.replace(/([\d.]+)cqh/g, (_, n) => n * .5 + "vh").replace(/([\d.]+)cqw/g, "$1vw");
  if (!sabe("height", "1dvh")) css = css.replace(/dvh/g, "vh");
  if (!conHas()) css = css.replace(/([^{}]+)(?=\{)/g, s => {
    for (let p; (p = s.indexOf(":has(")) > -1;) {
      let n = 1, q = p + 5; for (; n; q++) n += s[q] === "(" ? 1 : s[q] === ")" ? -1 : 0;
      const antes = s.slice(0, p).split(/[,;]/).pop().trim(), k = "con" + casos.length; casos.push([antes, s.slice(p + 5, q - 1), k]); s = s.slice(0, p) + "." + k + s.slice(q);
    }
    return s;
  });
  return css;
}

async function arregla() {
  const casos = [], raiz = document.documentElement;
  for (const e of document.querySelectorAll("style,link[rel=stylesheet]")) {
    const css = e.tagName === "STYLE" ? e.textContent : await fetch(e.href).then(r => r.text()), base = e.href || location.href;
    const s = document.createElement("style"); s.textContent = traduce(css.replace(/\/\*[^]*?\*\//g, "").replace(/url\((?!data:|["'])([^)]+)\)/g, (_, u) => `url(${new URL(u, base).href})`), casos); e.replaceWith(s);
  }
  // Antes de Chrome 84, `gap` no separa nada en una caja flexible.
  const d = document.createElement("div"); d.style.cssText = "display:flex;flex-direction:column;row-gap:1px;position:absolute"; d.append(document.createElement("i"), document.createElement("i")); document.body.append(d); const sinHueco = d.scrollHeight !== 1; d.remove();
  const sinProp = !sabe("aspect-ratio", "1"); let pedido = 0;
  const repasa = () => {
    pedido = 0;
    for (const [a, b, k] of casos) for (const e of document.querySelectorAll(a)) { const si = !!e.querySelector(b.replace(/^>/, ":scope>")); if (e.classList.contains(k) !== si) e.classList.toggle(k, si); }
    for (const e of document.body.querySelectorAll("*")) {
      if (e.ownerSVGElement) continue;
      const c = getComputedStyle(e);
      if (sinProp && e.tagName !== "svg") {
        const [w, h = 1] = c.getPropertyValue("--prop").split("/").map(Number), alto = w > 0 && e.offsetWidth ? e.offsetWidth * h / w + "px" : "";
        if (alto && e.style.height !== alto) { e.style.height = alto; e.__alto = 1; } else if (!alto && e.__alto && !(w > 0)) { e.style.height = ""; e.__alto = 0; }
      }
      if (sinHueco && /flex/.test(c.display) && (parseFloat(c.columnGap) || parseFloat(c.rowGap) || e.__hueco)) {
        e.__hueco = 1; const col = c.flexDirection.startsWith("column"), lado = col ? "marginTop" : "marginLeft", g = parseFloat(col ? c.rowGap : c.columnGap) || 0; let primero = true;
        for (const h of e.children) {
          const p = getComputedStyle(h); if (/absolute|fixed/.test(p.position) || p.display === "none") continue;
          const firma = lado + (primero ? 0 : g);
          if (h.__firma !== firma) { if (h.__firma) h.style.marginTop = h.style.marginLeft = ""; if (!primero && g && !/auto/.test(h.computedStyleMap().get(lado === "marginTop" ? "margin-top" : "margin-left"))) h.style[lado] = parseFloat(getComputedStyle(h)[lado]) + g + "px"; h.__firma = firma; }
          primero = false;
        }
      }
    }
  };
  const pide = () => { pedido = pedido || requestAnimationFrame(repasa); };
  new MutationObserver(pide).observe(raiz, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] }); addEventListener("resize", pide); repasa();
}
if (globalThis.document && !(conHas() && sabe("scale", "1") && conBorde())) document.body ? arregla() : addEventListener("DOMContentLoaded", arregla);
