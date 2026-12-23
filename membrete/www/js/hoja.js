// Dibuja la hoja. acomodar() decide dónde va cada cosa y devuelve páginas con trazos simples;
// lienzo() las pinta en pantalla y pdf() las escribe en el archivo. Por eso lo que se ve es lo que llega.
import { plata, cant, importe, totales, letras, leeMonto } from './core.js';
import { HOJA, plazo, impuesto, fecha } from './textos.js';
import { COBERTURA } from './cobertura.js';
export const TINTAS = { negro: '#15171C', azul: '#1B3C8C', verde: '#1D5740', vino: '#7B1E33', cobre: '#8F4A1E' };
const GRIS = '#5E646C', RAYA = '#C9CDD2', TX = '#15171C';
export const PAPEL = { carta: [612, 792], a4: [595, 842] };
const esta = (k, cp) => { const r = COBERTURA[k]; let a = 0, b = r.length - 1; while (a <= b) { const m = (a + b) >> 1; if (cp < r[m][0]) b = m - 1; else if (cp > r[m][1]) a = m + 1; else return true; } return false; };
const COREANA = { R: 'KR', S: 'KS', T1: 'KS', TN: 'KS', T2: 'KR', T3: 'KS' };
// Parte el texto en tramos según qué letra tiene cada carácter. Lo que ninguna tiene (emojis) no se imprime.
export function tramos(s, f) {
  const o = []; const k = COREANA[f];
  for (const ch of String(s).normalize('NFC').replace(/[\t\u00a0\u202f]/g, ' ')) { const cp = ch.codePointAt(0), q = esta(f, cp) ? f : esta(k, cp) ? k : null; if (!q) continue; const u = o[o.length - 1]; if (u && (u.f === q || ch === ' ')) u.s += ch; else o.push({ f: q, s: ch }); }
  return o;
}
export const familia = f => 'm' + f;
let cx; const ctx = () => cx ||= document.createElement('canvas').getContext('2d');
const mideTramo = (s, f, z) => { const c = ctx(); c.font = `100px ${familia(f)}`; c.fontKerning = f[0] === 'T' ? 'normal' : 'none'; return c.measureText(s).width * z / 100; };
export const medir = (s, f, z) => tramos(s, f).reduce((a, t) => a + mideTramo(t.s, t.f, z), 0);
export async function cargar(txt = '') { const co = tramos(txt, 'R').some(t => t.f === 'KR'); await Promise.all(['R', 'S', 'TN', 'T1', 'T2', 'T3', ...(co ? ['KR', 'KS'] : [])].map(f => document.fonts.load(`16px ${familia(f)}`, f[0] === 'K' ? '가' : 'a'))); }
function partir(s, f, z, w) {
  const o = [];
  for (const par of String(s).split('\n')) {
    let l = '';
    for (let p of par.split(/(?<=\s)|(?<=[\u1100-\uffdc])(?=[\u1100-\uffdc])/)) {
      if (medir(l + p.trimEnd(), f, z) <= w) { l += p; continue; }
      if (l.trim()) { o.push(l.trim()); l = ''; }
      while (medir(p.trimEnd(), f, z) > w) { let n = p.length - 1; while (n > 1 && medir(p.slice(0, n), f, z) > w) n--; o.push(p.slice(0, n)); p = p.slice(n); }
      l = p;
    }
    if (l.trim()) o.push(l.trim());
  }
  return o;
}

export function acomodar(d, neg, papel = 'carta') {
  const L = HOJA[d.idioma], $ = c => plata(c, d.mon), color = TINTAS[neg.tinta] || TINTAS.negro, rec = d.tipo === 'rec';
  let [W, H] = PAPEL[papel]; if (rec) H = Math.round(H / 2);
  const M = rec ? 44 : 54, X = W - M, pie = H - (rec ? 26 : 34), pags = []; let p, y, zn = ''; // zn: a qué parte de la hoja pertenece cada texto, para poder tocarlo y cambiarlo
  const tx = (x, yy, s, f = 'R', z = 9.5, c = TX, a = 'l') => { if (s !== '' && s != null) p.push({ t: 'x', x, y: yy, s: String(s), f, z, c, a, q: zn }); };
  const ln = (x1, yy, x2, g = 0.5, c = RAYA) => p.push({ t: 'l', x1, y1: yy, x2, y2: yy, g, c });
  const una = (s, w) => { const a = partir(s, 'R', 9, w); return a.length > 1 ? a[0].slice(0, -1).trimEnd() + '…' : a[0] || ''; };
  const nueva = () => { p = []; pags.push(p); y = M; };
  nueva();

  // ---- Membrete
  const numero = `${L[d.tipo]} ${L.no} ${d.num}`, der = Math.max(medir(numero, 'S', 11), medir(fecha(d.fecha, d.idioma), 'R', 9.5)) + 24;
  let xn = M;
  if (neg.logo) { const k = Math.min(110 / neg.logo.w, (rec ? 44 : 56) / neg.logo.h), w = neg.logo.w * k, h = neg.logo.h * k; p.push({ t: 'i', x: M, y, w, h, src: neg.logo.src }); xn = M + w + 16; y += Math.max(0, (h - 44) / 2); }
  const kz = { T1: 1, T2: 1.18, T3: 1.2 }[neg.letra]; let z = (rec ? 27 : 34) * kz, nl; const an = X - xn - der;
  while ((nl = partir(neg.nombre || '', neg.letra, z, an)).length > 1 && z > (rec ? 15 : 18) * kz) z -= 1;
  nl = nl.slice(0, 3); const y0 = y;
  zn = 'fecha'; tx(X, y0 + 11, numero, 'S', 11, TX, 'r'); tx(X, y0 + 25, fecha(d.fecha, d.idioma), 'R', 9.5, GRIS, 'r'); if (d.rev > 1) tx(X, y0 + 38, `${L.ver} ${d.rev}`, 'R', 9.5, GRIS, 'r');
  zn = 'neg'; y += z * 0.78; nl.forEach((s, i) => { tx(xn, y + i * z * 1.08, s, neg.letra, z, color); }); if (nl.length) y += (nl.length - 1) * z * 1.08; else y -= z * 0.78;
  const datos = [neg.giro, [neg.tel, neg.dir].filter(Boolean).join('   ')].filter(Boolean);
  y += 4; for (const s of datos) for (const q of partir(s, 'R', 9, an + (datos.length ? 0 : der))) { y += 12.5; tx(xn, y, q, 'R', 9, GRIS); }
  y = Math.max(y, y0 + 38, neg.logo ? M + p.find(o => o.t === 'i').h : 0) + (rec ? 12 : 16);
  ln(M, y, X, 2, color);
  if (rec) recibo(); else cotizacion();

  function cotizacion() {
    y += 24; const mitad = (X - M) / 2;
    const b1 = d.cli.n ? [[L.para, 0], ...partir(d.cli.n, 'S', 12, mitad - 16).map(s => [s, 1])] : [], b2 = d.trabajo ? [[L.trabajo, 0], ...partir(d.trabajo, 'S', 12, b1.length ? mitad : X - M).map(s => [s, 1])] : [];
    const alto = (b, x) => { let q = y; b.forEach(([s, g], i) => { if (i) q += 16; tx(x, q, s, g ? 'S' : 'R', g ? 12 : 9.5, g ? TX : GRIS); }); return b.length ? q : y - 24; };
    zn = 'cli'; const y1 = alto(b1, M); zn = 'trabajo'; y = Math.max(y1, alto(b2, b1.length ? M + mitad : M)) + 30; zn = '';
    const uno = d.lineas.every(l => (l.c ?? 1) === 1), T = totales(d);
    const wi = Math.max(medir(L.imp, 'R', 9), medir(L.incluido, 'R', 10), ...d.lineas.map(l => medir($(importe(l)), 'R', 10))), wp = uno ? 0 : Math.max(medir(L.precio, 'R', 9), ...d.lineas.map(l => l.p == null ? 0 : medir($(l.p), 'R', 10))), wc = uno ? 0 : Math.max(medir(L.cant, 'R', 9), ...d.lineas.map(l => medir(cant(l.c ?? 1), 'R', 10)));
    const xp = X - wi - 22, xc = xp - wp - 22, wd = (uno ? X - wi : xc - wc) - 24 - M;
    const cab = () => { tx(M, y, L.desc, 'R', 9, GRIS); if (!uno) { tx(xc, y, L.cant, 'R', 9, GRIS, 'r'); tx(xp, y, L.precio, 'R', 9, GRIS, 'r'); } tx(X, y, L.imp, 'R', 9, GRIS, 'r'); y += 7; ln(M, y, X, 0.75, TX); };
    cab();
    const filas = d.lineas.map(l => ({ l, t: partir(l.d, 'R', 10, wd) })), altoF = f => Math.max(1, f.t.length) * 13.5 + 11, fin = cierre(true), tope = pie - 22;
    filas.forEach((f, i) => {
      // El último renglón se va con el total: nunca un total solo en una hoja
      if (y + altoF(f) + (i === filas.length - 1 ? fin : 0) > tope && y > M + 60) { zn = ''; nueva(); y += 10; cab(); }
      zn = 'r' + i;
      let q = y + 17; f.t.forEach((s, k) => tx(M, q + k * 13.5, s, 'R', 10));
      if (!uno && (f.l.p != null || (f.l.c ?? 1) !== 1)) tx(xc, q, cant(f.l.c ?? 1), 'R', 10, TX, 'r'); if (!uno && f.l.p != null) { tx(xp, q, $(f.l.p), 'R', 10, TX, 'r'); }
      tx(X, q, f.l.p == null ? L.incluido : $(importe(f.l)), 'R', 10, f.l.p == null ? GRIS : TX, 'r');
      y += altoF(f); ln(M, y, X);
    });
    zn = ''; cierre(false); zn = 'fotos';
    // Fotos: de dos en dos, después de todo lo demás
    const fs = d.fotosV || [], af = (X - M - 14) / 2;
    for (let i = 0; i < fs.length; i += 2) {
      // Si en la hoja queda un buen espacio, se achican un poco antes que gastar otra hoja
      const libre = tope - y - 40, alto = libre >= 120 ? Math.min(230, libre) : 230;
      const par = fs.slice(i, i + 2).map(f => { const k = Math.min(af / f.w, alto / f.h); return { ...f, w: f.w * k, h: f.h * k }; }), hh = Math.max(...par.map(f => f.h));
      if (y + hh + 24 > tope) nueva(); else if (!i) y += 6;
      if (!i) { tx(M, y + 4, L.fotos, 'R', 9, GRIS); y += 14; }
      par.forEach((f, k) => p.push({ t: 'i', x: M + k * (af + 14), y, w: f.w, h: f.h, src: f.src })); y += hh + 14;
    }
    function cierre(solo) {
      const c = d.c || {}, cs = [[L.ant, c.ant && T.total ? L.antx(c.ant, $(T.anticipo)) : '', 'ant'], [L.ent, plazo(c.ent, d.idioma), 'ent'], [L.val, plazo(c.val, d.idioma), 'val'], [L.gar, plazo(c.gar, d.idioma), 'gar'], [impuesto(d.mon, d.idioma), plazo(c.imp, d.idioma), 'imp']].filter(a => a[1]);
      const wcol = (X - M) / Math.max(2, cs.length), ct = cs.map(a => partir(a[1], 'S', 10, wcol - 14)), hc = cs.length ? 16 + Math.max(...ct.map(a => a.length)) * 13.5 + 24 : 0;
      const nt = d.nota?.trim() ? partir(d.nota.trim(), 'R', 10, (X - M) * 0.72) : [], ct2 = neg.cuenta?.trim() ? partir(neg.cuenta.trim(), 'S', 10, (X - M) * 0.72) : [], hf = neg.firma || d.acepta ? 78 : 0;
      if (solo) return 68 + (T.desc ? 32 : 0) + hc + (nt.length ? nt.length * 14 + 18 : 0) + (ct2.length ? ct2.length * 14 + 30 : 0) + hf;
      y += 8;
      zn = 'desc'; if (T.desc) for (const [a, b] of [[L.sub, $(T.sub)], [L.descu, $(-T.desc)]]) { y += 16; tx(X - medir($(T.total), 'TN', 26) - 14, y, a, 'R', 10, GRIS, 'r'); tx(X, y, b, 'R', 10, TX, 'r'); }
      zn = ''; y += 32; const st = $(T.total); tx(X, y, st, 'TN', 26, color, 'r'); tx(X - medir(st, 'TN', 26) - 14, y, L.total, 'R', 11, TX, 'r');
      // Doble raya bajo el total, como en los libros de cuentas
      const xt = X - medir(st, 'TN', 26) - 14 - medir(L.total, 'R', 11); ln(xt, y + 9, X, 0.6, TX); ln(xt, y + 11.5, X, 0.6, TX); y += 8;
      y += 34;
      if (cs.length) { cs.forEach((a, i) => { const x = M + i * wcol; zn = a[2]; tx(x, y, a[0], 'R', 9, GRIS); ct[i].forEach((s, k) => tx(x, y + 15 + k * 13.5, s, 'S', 10)); }); y += hc; }
      zn = 'nota'; if (nt.length) { nt.forEach(s => { tx(M, y, s, 'R', 10); y += 14; }); y += 18; }
      zn = 'neg'; if (ct2.length) { tx(M, y, L.cuenta, 'R', 9, GRIS); y += 15; ct2.forEach(s => { tx(M, y, s, 'S', 10); y += 14; }); y += 15; }
      if (neg.firma) firma(neg.firma, neg.nombre, M, y, 170, 44); zn = ''; if (d.acepta) firma(d.acepta, `${L.acepta} ${d.cli.n}`.trim(), X - 230, y, 230, 44); y += hf;
    }
  }
  function firma(f, quien, x, yy, w, h) {
    const k = Math.min(w * .9 / f.w, h / f.h);
    const r = v => Math.round(v * 100) / 100, dy = yy + h - f.h * k; p.push({ t: 't', tr: f.tr.map(a => [...a.slice(0, 8).map((v, i) => r(i % 2 ? dy + v * k : x + 6 + v * k)), r(Math.max(.5, a[8] * k))]), c: '#1B2A55' });
    ln(x, yy + h + 5, x + w, 0.75, TX); tx(x, yy + h + 18, una(quien, w), 'R', 9, GRIS);
  }
  function recibo() {
    const wl = Math.max(...[L.recibi, L.cantidad, L.concepto, L.forma].map(s => medir(s, 'R', 9.5))) + 20;
    zn = 'monto'; y += 32; tx(X, y, $(d.monto || 0), 'TN', 26, color, 'r'); tx(X - medir($(d.monto || 0), 'TN', 26) - 14, y, L.por, 'R', 11, TX, 'r');
    y += 8;
    const fila = (a, b, f = 'R') => { if (!b) return; const t = partir(b, f, 11, X - M - wl).slice(0, 2); y += 19; tx(M, y, a, 'R', 9.5, GRIS); t.forEach((s, i) => { if (i) y += 14; tx(M + wl, y, s, f, 11); }); y += 6; ln(M + wl, y, X); };
    zn = 'cli'; fila(L.recibi, d.cli.n, 'S'); zn = 'monto'; fila(L.cantidad, letras(d.monto || 0, d.mon, d.idioma)); zn = 'concepto'; fila(L.concepto, d.concepto); zn = 'forma'; fila(L.forma, d.forma ? L.formas[d.forma] : '');
    const base = pie - 30; zn = 'monto';
    if (d.tot) {
      const s = d.tot - (d.antes || 0) - d.monto, fs = [[L.tot, $(d.tot)], ...(d.antes ? [[L.antes, $(d.antes)]] : []), [L.este, $(d.monto)], s > 0 ? [L.saldo, $(s)] : [L.cancelado, '']];
      let q = base - (fs.length - 1) * 14; for (const [a, b] of fs) { const u = fs[fs.length - 1][0] === a; tx(M, q, a, u ? 'S' : 'R', 9.5, u ? TX : GRIS); tx(M + 210, q, b, u ? 'S' : 'R', 9.5, TX, 'r'); q += 14; }
    }
    zn = 'neg'; if (neg.firma) firma(neg.firma, neg.nombre, X - 170, base - 62, 170, 44); else { ln(X - 170, base - 13, X, 0.75, TX); tx(X - 170, base, una(neg.nombre || L.firma, 170), 'R', 9, GRIS); }
    if (d.tot && d.tot - (d.antes || 0) - d.monto <= 0) p.push({ t: 's', x: X - 118, y: base - 48, w: Math.max(medir(L.sello, 'T3', 30), medir(fecha(d.fecha, d.idioma), 'R', 8)) + 30, s: L.sello, f: fecha(d.fecha, d.idioma) });
  }
  zn = null; pags.forEach((q, i) => { p = q; ln(M, pie - 12, X); tx(M, pie, rec ? L.pieRec : L.pieCot, 'R', 7.5, GRIS); if (pags.length > 1) tx(X, pie, L.pag(i + 1, pags.length), 'R', 7.5, GRIS, 'r'); });
  return { W, H, pags };
}

// Qué parte de la hoja queda bajo el dedo (en puntos de la hoja); '' si no hay nada cerca
export function queToco(h, n, x, y) {
  let mejor = 26, z = '';
  for (const o of h.pags[n]) { if (o.t !== 'x' || o.q == null) continue; const w = medir(o.s, o.f, o.z), a = o.a === 'r' ? o.x - w : o.x, dx = Math.max(a - x, x - a - w, 0), dy = Math.max(o.y - o.z - y, y - o.y - 4, 0), k = dy + dx * .12; if (k < mejor) { mejor = k; z = o.q; } }
  return z;
}

// Sello de hule: dos marcos, un poco torcido, tinta que deja ver lo de abajo
const SELLO = '#A3202B', ANG = 7;
// Una firma es {w, h, tr}: tramos de curva [x, y, c1x, c1y, c2x, c2y, x, y, grosor]. El grosor cambia con la velocidad, como un lapicero.
export const tramoSvg = a => `M${a[0]} ${a[1]}C${a.slice(2, 8).join(' ')}`;
const imagenes = new Map();
const imagen = src => { if (!imagenes.has(src)) imagenes.set(src, new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = src; })); return imagenes.get(src); };
// soloSello: únicamente el sello, sobre transparente, para poder estamparlo con movimiento
export async function lienzo(h, n, ancho, soloSello) {
  const c = document.createElement('canvas'), k = ancho / h.W; c.width = Math.round(ancho); c.height = Math.round(h.H * k); const g = c.getContext('2d'); if (!soloSello) { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); } g.scale(k, k);
  for (const o of h.pags[n]) {
    if (soloSello != null && soloSello !== (o.t === 's')) continue;
    if (o.t === 'x') { let x = o.a === 'r' ? o.x - medir(o.s, o.f, o.z) : o.x; g.fillStyle = o.c; for (const t of tramos(o.s, o.f)) { g.font = `${o.z}px ${familia(t.f)}`; g.fontKerning = t.f[0] === 'T' ? 'normal' : 'none'; g.fillText(t.s, x, o.y); x += mideTramo(t.s, t.f, o.z); } }
    else if (o.t === 's') { g.save(); g.translate(o.x, o.y); g.rotate(-ANG * Math.PI / 180); g.globalAlpha = .8; g.strokeStyle = g.fillStyle = SELLO; g.lineWidth = 2.2; g.strokeRect(-o.w / 2, -27, o.w, 54); g.lineWidth = .7; g.strokeRect(-o.w / 2 + 4, -23, o.w - 8, 46); for (const [s, f, z, y] of [[o.s, 'T3', 30, 7], [o.f, 'R', 8, 18]]) { let x = -medir(s, f, z) / 2; for (const t of tramos(s, f)) { g.font = `${z}px ${familia(t.f)}`; g.fillText(t.s, x, y); x += mideTramo(t.s, t.f, z); } } g.restore(); }
    else if (o.t === 'i') g.drawImage(await imagen(o.src), o.x, o.y, o.w, o.h);
    else if (o.t === 't') { g.strokeStyle = o.c; g.lineCap = 'round'; for (const a of o.tr) { g.lineWidth = a[8]; g.stroke(new Path2D(tramoSvg(a))); } }
    else { g.strokeStyle = o.c; g.lineWidth = o.g; g.lineCap = 'butt'; g.beginPath(); g.moveTo(o.x1, o.y1); g.lineTo(o.x2, o.y2); g.stroke(); }
  }
  return c;
}

const libreria = src => new Promise((ok, mal) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); mal(new Error(src)); }; document.head.append(s); });
const bytes = {}; let libs;
export async function pdf(h, d, neg) {
  if (!window.PDFLib) await (libs ||= Promise.all([libreria('vendor/pdf-lib.min.js'), libreria('vendor/fontkit.umd.min.js')]).catch(e => { libs = null; throw e; }));
  const { PDFDocument, rgb, degrees, LineCapStyle } = window.PDFLib, doc = await PDFDocument.create(); doc.registerFontkit(window.fontkit);
  const L = HOJA[d.idioma]; doc.setTitle(`${L[d.tipo]} ${d.num}${d.cli.n ? ' - ' + d.cli.n : ''}`); doc.setAuthor(neg.nombre || ''); doc.setLanguage(d.idioma); doc.setCreator('Hoja Firmada'); doc.setProducer('Hoja Firmada');
  const col = c => rgb(...[1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255)), F = {};
  for (const f of new Set(h.pags.flat().flatMap(o => o.t === 'x' ? tramos(o.s, o.f) : o.t === 's' ? [...tramos(o.s, 'T3'), ...tramos(o.f, 'R')] : []).map(t => t.f))) { bytes[f] ||= await (await fetch(`fonts/${f}.ttf`)).arrayBuffer(); F[f] = await doc.embedFont(bytes[f], { subset: true, features: { liga: false, calt: false } }); }
  for (const ops of h.pags) {
    const pg = doc.addPage([h.W, h.H]);
    for (const o of ops) {
      if (o.t === 'x') {
        let x = o.a === 'r' ? o.x - medir(o.s, o.f, o.z) : o.x;
        for (const t of tramos(o.s, o.f)) {
          // En los títulos se respeta el espacio fino entre letras (kerning), que pdf-lib no aplica
          if (t.f[0] === 'T') { const a = [...t.s]; a.forEach((ch, i) => { if (ch !== ' ') pg.drawText(ch, { x: x + mideTramo(a.slice(0, i + 1).join(''), t.f, o.z) - mideTramo(ch, t.f, o.z), y: h.H - o.y, size: o.z, font: F[t.f], color: col(o.c) }); }); }
          else pg.drawText(t.s, { x, y: h.H - o.y, size: o.z, font: F[t.f], color: col(o.c) });
          x += mideTramo(t.s, t.f, o.z);
        }
      } else if (o.t === 's') {
        const a = ANG * Math.PI / 180, pt = (x, y) => [o.x + x * Math.cos(a) + y * Math.sin(a), h.H - o.y + x * Math.sin(a) - y * Math.cos(a)], c = col(SELLO);
        for (const [m, g] of [[0, 2.2], [4, .7]]) { const e = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => pt(i * (o.w / 2 - m), j * (27 - m))); e.forEach((q, i) => { const r = e[(i + 1) % 4]; pg.drawLine({ start: { x: q[0], y: q[1] }, end: { x: r[0], y: r[1] }, thickness: g, color: c, opacity: .8, lineCap: LineCapStyle.Projecting }); }); }
        for (const [s, f, z, y] of [[o.s, 'T3', 30, 7], [o.f, 'R', 8, 18]]) { let x = -medir(s, f, z) / 2; for (const t of tramos(s, f)) { const [px, py] = pt(x, y); pg.drawText(t.s, { x: px, y: py, size: z, font: F[t.f], color: c, opacity: .8, rotate: degrees(ANG) }); x += mideTramo(t.s, t.f, z); } }
      } else if (o.t === 'i') { const im = o.src.startsWith('data:image/png') ? await doc.embedPng(o.src) : await doc.embedJpg(o.src); pg.drawImage(im, { x: o.x, y: h.H - o.y - o.h, width: o.w, height: o.h }); }
      else if (o.t === 'l') pg.drawLine({ start: { x: o.x1, y: h.H - o.y1 }, end: { x: o.x2, y: h.H - o.y2 }, thickness: o.g, color: col(o.c) });
      else for (const a of o.tr) pg.drawSvgPath(tramoSvg(a), { x: 0, y: h.H, borderColor: col(o.c), borderWidth: a[8], borderLineCap: LineCapStyle.Round });
    }
  }
  return doc.save();
}

// Segunda cuenta, aparte de totales(): suma lo que quedó escrito en la hoja, renglón por renglón, y lo compara con el total impreso.
// Si no coincide, la hoja no se muestra ni se manda.
export function cuadra(a, d) {
  const x = a.pags.flat().filter(o => o.t === 'x'), lee = s => (/^[−-]/.test(s) ? -1 : 1) * (leeMonto(s) ?? NaN), grande = x.filter(o => o.f === 'TN');
  if (d.tipo === 'rec') return grande.some(o => lee(o.s) === (d.monto || 0));
  let suma = 0;
  for (let i = 0; i < d.lineas.length; i++) {
    const l = d.lineas[i], v = x.filter(o => o.q === 'r' + i).at(-1); if (!v) return false;
    if (l.p == null) { if (/\d/.test(v.s)) return false; continue; }
    // cantidad × precio con enteros: milésimas por centavos
    const m = Number(BigInt(Math.round((l.c ?? 1) * 1000)) * BigInt(l.p)) / 1000; if (!(Math.abs(lee(v.s) - m) <= 0.51)) return false; suma += lee(v.s);
  }
  const de = x.filter(o => o.q === 'desc' && /^[−-]/.test(o.s)); if (d.desc && suma && de.length !== 1) return false; if (de.length) suma += lee(de[0].s);
  return grande.length === 1 && lee(grande[0].s) === suma;
}
