// PDF mínimo: líneas, texto Helvetica e imágenes de 1 bit para letras que Helvetica no tiene (coreano).
import { comprime } from './comprime.js';
const AN = '278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584'.split(' ').map(Number);
const base = c => c.normalize('NFD')[0];
export const anchoTexto = (s, t) => [...s].reduce((a, c) => { const k = base(c).charCodeAt(0); return a + (k > 0x2e80 ? 1000 : AN[k - 32] ?? 556); }, 0) * t / 1000;
const latino = s => [...s].every(c => c.charCodeAt(0) < 256);
const f = n => { const r = n.toFixed(3); return r.includes('.') ? r.replace(/\.?0+$/, '') : r; };
export class Dibujo {
  constructor(doc) { this.d = doc; this.o = []; }
  op(s) { this.o.push(s); return this; }
  guardar() { return this.op('q'); } volver() { return this.op('Q'); }
  matriz(a, b, c, d, e, g) { return this.op([a, b, c, d, e, g].map(f).join(' ') + ' cm'); }
  linea(p, { g = 0.8, tr = null, gris = 0, cerrar = false, relleno = null } = {}) {
    if (!p.length) return this;
    this.op(`${f(g)} w ${f(gris)} G [${tr ? tr.map(f).join(' ') : ''}] 0 d` + (relleno !== null ? ` ${f(relleno)} g` : ''));
    this.op(p.map((q, i) => `${f(q[0])} ${f(q[1])} ${i ? 'l' : 'm'}`).join(' ') + (relleno !== null ? (g ? ' b' : ' h f') : cerrar ? ' s' : ' S'));
    return this;
  }
  recorte(x, y, w, h) { return this.op(`${[x, y, w, h].map(f).join(' ')} re W n`); }
  circulo(x, y, r) { const p = []; for (let i = 0; i <= 16; i++) p.push([x + r * Math.cos(i * Math.PI / 8), y + r * Math.sin(i * Math.PI / 8)]); return this.linea(p, { g: 0.6 }); }
  // y hacia abajo: el texto se voltea para que se lea derecho
  texto(s, x, y, t, { negrita = false, centro = false, ang = 0, gris = 0 } = {}) {
    s = String(s); const w = this.d.ancho(s, t, negrita), c = Math.cos(ang), n = Math.sin(ang);
    const x0 = centro ? x - c * w / 2 : x, y0 = centro ? y - n * w / 2 : y;
    if (latino(s)) {
      const e = [...s].map(k => { const v = k.charCodeAt(0); return k === '(' || k === ')' || k === '\\' ? '\\' + k : v > 126 ? '\\' + v.toString(8).padStart(3, '0') : k; }).join('');
      return this.op(`BT ${f(gris)} g /${negrita ? 'F2' : 'F1'} ${f(t)} Tf ${f(c)} ${f(n)} ${f(n)} ${f(-c)} ${f(x0)} ${f(y0)} Tm (${e}) Tj ET`);
    }
    const im = this.d.imagen(s, negrita), h = t * im.alto;
    return this.op(`q ${f(gris)} g ${f(c * w)} ${f(n * w)} ${f(n * h)} ${f(-c * h)} ${f(x0 - n * t * im.baja)} ${f(y0 + c * t * im.baja)} cm /${im.id} Do Q`);
  }
}
export class PDF {
  // letras(texto, negrita) -> {w,h,bits,razon,alto,baja}: solo hace falta con texto fuera de Latin-1
  constructor({ letras = null, titulo = '' } = {}) { this.letras = letras; this.titulo = titulo; this.obj = [null, null, null, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>']; this.pag = []; this.im = new Map(); this.med = new Map(); }
  nuevo(s) { this.obj.push(s); return this.obj.length; }
  ancho(s, t, neg) { return latino(s) ? anchoTexto(s, t) * (neg ? 1.06 : 1) : this.razon(s, neg) * t; }
  razon(s, neg) { const k = (neg ? 'b' : 'n') + s; if (this.im.has(k) || !this.letras?.mide) return this.imagen(s, neg).razon; let r = this.med.get(k); if (r === undefined) this.med.set(k, r = this.letras.mide(s, neg)); return r; } // medir no dibuja: al partir renglones se mide cada pedazo
  imagen(s, neg) {
    const k = (neg ? 'b' : 'n') + s; if (this.im.has(k)) return this.im.get(k);
    const m = this.letras ? this.letras(s, neg) : { w: 8, h: 1, bits: new Uint8Array(1), razon: s.length, alto: 1, baja: 0.2 };
    let z = ''; for (const b of comprime(m.bits)) z += String.fromCharCode(b);
    const n = this.nuevo(`<</Type/XObject/Subtype/Image/ImageMask true/Width ${m.w}/Height ${m.h}/BitsPerComponent 1/Decode[1 0]/Filter/FlateDecode/Length ${z.length}>>stream\n${z}\nendstream`);
    const r = { ...m, id: 'I' + n, n }; this.im.set(k, r); return r;
  }
  dibujo() { return new Dibujo(this); }
  forma(d, x0, y0, x1, y1) { const n = this.obj.length + 1; this.obj.push({ d, bb: [x0, y0, x1, y1] }); return n; }
  pagina(w, h, d, formas = []) { const s = d.o.join('\n'); const c = this.nuevo(`<</Length ${s.length}>>stream\n${s}\nendstream`); this.pag.push(this.nuevo({ pag: [w, h, c, formas] })); }
  salida() {
    const im = [...this.im.values()].map(i => `/${i.id} ${i.n} 0 R`).join(' '), fu = '/Font<</F1 3 0 R/F2 4 0 R>>';
    const res = fs => `/Resources<<${fu}/XObject<<${im} ${fs.map(n => `/X${n} ${n} 0 R`).join(' ')}>>>>`;
    const o = this.obj; const N = o.length; // 1 catálogo, 2 páginas, 3 y 4 fuentes
    const fijo = { 1: '<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</PrintScaling/None>>>>', 2: `<</Type/Pages/Count ${this.pag.length}/Kids[${this.pag.map(n => n + ' 0 R').join(' ')}]>>`, 3: '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>' };
    let s = '%PDF-1.4\n'; const pos = [];
    for (let i = 1; i <= N; i++) {
      let b = fijo[i] ?? o[i - 1];
      if (b?.d) { const t = b.d.o.join('\n'); b = `<</Type/XObject/Subtype/Form/BBox[${b.bb.map(f).join(' ')}]${res([])}/Length ${t.length}>>stream\n${t}\nendstream`; }
      else if (b?.pag) { const [w, h, c, fs] = b.pag; b = `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${f(w)} ${f(h)}]${res(fs)}/Contents ${c} 0 R>>`; }
      pos.push(s.length); s += `${i} 0 obj\n${b}\nendobj\n`;
    }
    const x = s.length;
    s += `xref\n0 ${N + 1}\n0000000000 65535 f \n${pos.map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${N + 1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`;
    const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u;
  }
}
