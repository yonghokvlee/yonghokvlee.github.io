// Dibuja la hoja. acomodar() decide dónde va cada cosa y devuelve páginas con trazos simples;
// lienzo() las pinta en pantalla y pdf() las escribe en el archivo. Por eso lo que se ve es lo que llega.
import { plata, ajeno, conEste, conTodo, cant, importe, totales, letras, leeMonto, entero, normal } from './core.js';
import { HOJA, aparte, conUnidad, conMedida, plazo, impuesto, fecha, fechaCorta, pct } from './textos.js';
import { COBERTURA } from './cobertura.js';
export const TINTAS = { negro: '#15171C', azul: '#1B3C8C', verde: '#1D5740', vino: '#7B1E33', cobre: '#8F4A1E', rosa: '#A62A63', mar: '#0F6470', morado: '#53307A' };
const GRIS = '#5E646C', RAYA = '#C9CDD2', TX = '#15171C';
const esta = (k, cp) => { const r = COBERTURA[k]; let a = 0, b = r.length - 1; while (a <= b) { const m = (a + b) >> 1; if (cp < r[m][0]) b = m - 1; else if (cp > r[m][1]) a = m + 1; else return true; } return false; };
const COREANA = { R: 'KR', S: 'KS', T1: 'KS', TN: 'KS', T2: 'KR', T3: 'KS' };
// Parte el texto en tramos según qué letra tiene cada carácter. Lo que ninguna tiene (emojis) no se imprime.
export function tramos(s, f) {
  const o = []; const k = COREANA[f]; let salto = 0;
  for (const ch of String(s).normalize('NFC').replace(/[\t\u00a0\u202f]/g, ' ')) { const cp = ch.codePointAt(0), q = esta(f, cp) ? f : esta(k, cp) ? k : null; if (!q) { salto = 1; continue; } const u = o[o.length - 1]; if (salto && ch === ' ' && (!u || u.s.endsWith(' '))) continue; salto = 0; if (u && (u.f === q || ch === ' ')) u.s += ch; else o.push({ f: q, s: ch }); }
  return o;
}
export const familia = f => 'm' + f;
let cx; const ctx = () => cx ||= document.createElement('canvas').getContext('2d');
const mideTramo = (s, f, z) => { const c = ctx(); c.font = `100px ${familia(f)}`; c.fontKerning = f[0] === 'T' ? 'normal' : 'none'; return c.measureText(s).width * z / 100; };
export const medir = (s, f, z) => tramos(s, f).reduce((a, t) => a + mideTramo(t.s, t.f, z), 0);
export async function cargar(txt = '') { const co = tramos(txt, 'R').some(t => t.f === 'KR'); await Promise.all(['R', 'S', 'TN', 'T1', 'T2', 'T3', ...(co ? ['KR', 'KS'] : [])].map(f => document.fonts.load(`16px ${familia(f)}`, f[0] === 'K' ? '가' : 'a'))); }
// Lo que dice debajo de un renglón opcional: cuánto sería el total con él. Cuando el cliente ya eligió, solo que no se suma
export function opcional(d, l) { const L = HOJA[d.idioma], x = l.p == null || l.vez === undefined || d.elige || d.reci ? 0 : plata(conEste(d, d.lineas.indexOf(l)), d.mon); const u = x && l === d.lineas.filter(y => y.op && y.p != null).at(-1) ? conTodo(d) : 0; return (!x ? L.opc : l.vez && d.lineas.some(y => y.d === l.vez && !y.op) ? L.opcVez(l.vez, x) : L.opcMas(x)) + (x && +d.c?.ant > 0 && +d.c.ant < 100 ? L.antDe(plata(entero(Math.round(conEste(d, d.lineas.indexOf(l)) * +d.c.ant / 100), d.mon), d.mon)) : '') + (u ? `. ${L.opcTodo(plata(u, d.mon))}${+d.c?.ant > 0 && +d.c.ant < 100 ? L.antDe(plata(entero(Math.round(u * +d.c.ant / 100), d.mon), d.mon)) : ''}` : ''); }
function partir(s, f, z, w) {
  const o = [];
  for (const par of String(s).split('\n')) {
    let l = '';
    for (let p of par.split(/(?<=[^\S\u00a0])|(?<=[\u2e80-\u9fff])(?=[\u2e80-\u9fff])/)) {
      if (medir(l + p.trimEnd(), f, z) <= w) { l += p; continue; }
      if (l.trim()) { o.push(l.trim()); l = ''; }
      while (medir(p.trimEnd(), f, z) > w) { let n = p.length - 1; while (n > 1 && medir(p.slice(0, n), f, z) > w) n--; o.push(p.slice(0, n)); p = p.slice(n); }
      l = p;
    }
    if (l.trim()) o.push(l.trim());
  }
  return o;
}

// Mezcla dos colores: k = cuánto del segundo
const mezcla = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
// Un grabado como el de los billetes, distinto para cada nombre de negocio
function grabado(nombre, cx, cy, R) {
  let s = 7; for (const c of nombre) s = (s * 31 + c.codePointAt(0)) % 2147483647; const az = (a, b) => { s = (s * 48271) % 2147483647; return a + s % (b - a + 1); };
  const n = az(6, 13), m = n * az(2, 3) + az(0, 1) * n, K = 15, o = [];
  for (let k = 0; k < K; k++) { const f = k / K * Math.PI * 2; let d = ''; for (let i = 0; i <= 220; i++) { const a = i / 220 * Math.PI * 2, r = R * (.62 + .24 * Math.sin(n * a + f) + .13 * Math.sin(m * a - f)); d += (i ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1); } o.push(d); }
  return o;
}

// La hoja mide lo que un teléfono: 400 puntos de ancho y el alto que pida el contenido. Se lee en WhatsApp sin acercar, y al imprimirla se agranda.
const AN = 360, AL = 518, ALCOT = 360, ALMAX = 900;
// 55551234 → 5555 1234, como se dicta en Guatemala
const telef = s => String(s || '').trim().replace(/^(\d{4})(\d{4})$/, '$1 $2');
// Cómo se llama el plazo en la hoja: un tiempo, una fecha, o las palabras de la persona
export const rotulo = (v, neg, L) => v?.f || v?.t && neg.of === 'even' && /\d/.test(v.t) ? neg.of === 'even' ? L.entE : L.entF : v?.t ? L.entT : L.ent;
export function acomodar(d, neg) {
  if (ajeno(d)) d = { ...d, tot: undefined, antes: 0 };
  const L = HOJA[d.idioma], $ = c => plata(c, d.mon), color = TINTAS[neg.tinta] || TINTAS.negro, rec = d.tipo === 'rec', CLARO = mezcla(color, '#ffffff', .93), SOBRE = mezcla(color, '#ffffff', .84);
  const W = AN, M = 26, X = W - M, pies = partir(d.tipo === 'rec' ? HOJA[d.idioma].pieRec : HOJA[d.idioma].pieCot, 'R', 11.5, AN - 52), PIE = 30 + 14 * pies.length, pags = []; let p, y, zn = ''; // zn: a qué parte de la hoja pertenece cada texto, para poder tocarlo y cambiarlo
  d = { ...d, cli: { ...d.cli, n: tramos(d.cli.n || '', 'R').map(o => o.s).join('').replace(/\s+/g, ' ').trim() } }; // sin dibujitos, y sin el hueco que dejan
  const tx = (x, yy, s, f = 'R', z = 12.5, c = TX, a = 'l') => { if (s !== '' && s != null) p.push({ t: 'x', x, y: yy, s: String(s), f, z, c, a, q: zn }); };
  const ln = (x1, yy, x2, g = 0.5, c = RAYA) => p.push({ t: 'l', x1, y1: yy, x2, y2: yy, g, c }), re = (x, yy, w, alto, c) => p.push({ t: 'r', x, y: yy, w, h: alto, c });
  const una = (s, w, z = 10.5) => { const a = partir(s, 'R', z, w); return a.length > 1 ? a[0].slice(0, -1).trimEnd() + '…' : a[0] || ''; };
  const cabe = (s, f, z, w) => { while (medir(s, f, z) > w && z > 9) z -= .5; return z; };
  const numero = `${L[d.tipo]} ${L.no} ${d.num}${d.rev > 1 ? `, ${L.ver} ${d.rev}` : ''}`;
  p = []; pags.push(p); const zona = (q, x, yy, w, alto) => (p.zonas ||= []).push({ q, x, y: yy, w, h: alto });

  // ---- Membrete: una franja de su tinta con su propio grabado
  {
    const lg = neg.logo, k = lg ? Math.min(84 / lg.w, 58 / lg.h) : 0, lw = lg ? lg.w * k + 14 : 0, an = X - M - (lg ? lw + 16 : 0), kz = { T1: 1, T2: 1.16, T3: 1.18 }[neg.letra] || 1;
    let z = 30 * kz, nl; while ((nl = partir(neg.nombre || '', neg.letra, z, an)).length > (z > 23 * kz ? 1 : 2) && z > 16 * kz) z -= 1; nl = nl.slice(0, 5);
    const giro = neg.giro && !normal(neg.nombre).includes(normal(neg.giro)) ? neg.giro : '', datos = [giro, telef(neg.tel), neg.dir].filter(Boolean).flatMap(s => partir(s, 'R', 12, an).slice(0, 2));
    let q = 30 + z * .74; const base = q + Math.max(0, nl.length - 1) * z * 1.06, B = Math.max(92, base + (datos.length ? 7 + datos.length * 16 : 0) + 22, lg ? 58 + 44 : 0);
    re(0, 0, W, B, color); zona('neg', 0, 0, W, B); for (const s of grabado(neg.nombre || ' ', W - 46, B * .52, 128)) p.push({ t: 'g', d: s, g: .45, c: mezcla(color, '#ffffff', .17) }); re(0, B, W, 170, '#ffffff');
    zn = 'neg'; if (!datos.length && nl.length === 1) q = B / 2 + z * .34; nl.forEach((s, i) => tx(M, q + i * z * 1.06, s, neg.letra, z, '#ffffff'));
    let yy = (datos.length ? base : 0) + 7; for (const s of datos) { yy += 16; tx(M, yy, s, 'R', 12, SOBRE); }
    if (lg) { const w = lg.w * k, alto = lg.h * k; re(X - w - 14, B / 2 - alto / 2 - 7, w + 14, alto + 14, lg.bg || '#ffffff'); p.push({ t: 'i', x: X - w - 7, y: B / 2 - alto / 2, w, h: alto, src: lg.src }); }
    zn = 'fecha'; y = B + 27; tx(M, y, numero, 'S', 12.5); { const f = d.revF || d.fecha, l = fecha(f, d.idioma); tx(X, y, medir(numero, 'S', 12.5) + medir(l, 'R', 12.5) + 16 > X - M ? `${d.idioma === 'ko' ? f.slice(0, 4) + '년 ' : ''}${fechaCorta(f, d.idioma)}${d.idioma === 'ko' ? '' : (d.idioma === 'en' ? ', ' : ' ') + f.slice(0, 4)}` : l, 'R', 12.5, GRIS, 'r'); }
  }
  const nueva = () => { p.H = Math.max(ALMAX, Math.ceil(y + PIE + 6)); p = []; pags.push(p); zn = 'neg'; tx(M, 34, una(neg.nombre || '', X - M - medir(numero, 'S', 11.5) - 20, 11.5), 'R', 11.5, GRIS); zn = 'fecha'; tx(X, 34, numero, 'S', 11.5, TX, 'r'); zn = ''; ln(M, 46, X, 1.5, color); y = 46; };
  const tope = ALMAX - PIE, estira = 1300 - PIE; // la última hoja puede alargarse: mejor eso que otra hoja casi vacía
  const par = (et, s, z, zona, f = 'S') => { if (!s) return; zn = zona; y += 25; tx(M, y, et, 'R', 12, GRIS); y += 3; for (const r of partir(s, f, z, X - M)) { y += z * 1.28; tx(M, y, r, f, z); } };
  // Renglón de dos columnas: qué y cuánto
  const dato = (et, s, zona, x0 = M + 128) => { if (!s) return; zn = zona; const t = partir(s, 'S', 12.5, X - x0); tx(M, y + 19, et, 'R', 12, GRIS); t.forEach((r, i) => tx(x0, y + 19 + i * 16.5, r, 'S', 12.5)); y += t.length * 16.5 + 12; ln(M, y, X); };
  if (rec) recibo(); else cotizacion();

  function cotizacion() {
    par(L.para, d.cli.n, 17, 'cli'); par(L.trabajo, d.trabajo, 14, 'trabajo'); zn = '';
    const T = totales(d); y += 20; ln(M, y, X, 1, TX);
    const filas = d.lineas.map(l => { const v = l.p == null ? aparte(l) ? L.aparte : L.incluido : $(importe(l, d.mon)), w = X - M - medir(v, 'S', 13) - 20, c = l.c ?? 1, t = partir(l.d, 'R', 13.5, w), q = conMedida({ ...l, c }, d.idioma), b = [c === 1 && !l.u ? '' : l.p == null ? l.u ? q : `${L.cant} ${q}` : `${q} × ${$(l.p)}`].filter(Boolean).join('. '), op = l.op ? partir(opcional(d, l), 'R', 13, X - M - 20) : [], bs = [...(b ? [b] : []), ...op]; return { l, v, t, bs, h: Math.max(1, t.length) * 17.5 + bs.length * 17 + 15 }; });
    const fin = cierre(true), va = filas.map((f, i) => [f, i]).filter(([f]) => !(d.elige && f.l.op)), n = va.length; // lo que el cliente no eligió ya no va en su hoja
    
    va.forEach(([f, ix], i) => {
      // Los dos últimos renglones se van con el total: nunca un total solo en una hoja
      const pide = i < n - 2 ? f.h : va.slice(i).reduce((a, g) => a + g[0].h, 0) + fin; if (y + pide > (i < n - 2 ? tope : tope + 150) && y > 60) nueva();
      zn = 'r' + ix; const q = y + 21; f.t.forEach((s, k) => tx(M, q + k * 17.5, s, 'R', 13.5)); f.bs.forEach((s, k) => tx(M, q + Math.max(1, f.t.length) * 17.5 - 1 + k * 17, s, 'R', 13, GRIS));
      tx(X, q, f.v, f.l.p == null || f.l.op ? 'R' : 'S', 13, f.l.p == null || f.l.op ? GRIS : TX, 'r'); y += f.h; if (i < n - 1) ln(M, y, X);
    });
    cierre(false); zn = 'fotos';
    // Fotos: una sola va grande; si hay más, de dos en dos y a la misma altura, para que no queden huecos
    const fs = d.fotosV || [], de = fs.length === 1 ? 1 : 2, gs = []; for (let i = 0; i < fs.length; i += de) { const g = fs.slice(i, i + de); gs.push([g, Math.min(g.length > 1 ? 210 : 260, (X - M - 10 * (g.length - 1)) / g.reduce((a, f) => a + f.w / f.h, 0))]); }
    if (gs.length) { if (y + gs.reduce((a, g) => a + g[1] + 10, 32) > estira) nueva(); y += 24; tx(M, y, L.fotos, 'R', 12, GRIS); y += 8; }
    for (const [g, hh] of gs) { if (y + hh > estira) { nueva(); y += 12; } let xf = M; for (const f of g) { const w = f.w / f.h * hh; p.push({ t: 'i', x: xf, y, w, h: hh, src: f.src }); xf += w + 10; } y += hh + 10; }
    function cierre(solo) {
      const c = d.c || {}, cs = [[rotulo(c.ent, neg, L), plazo(c.ent, d.idioma), 'ent'], [L.val, plazo(c.val, d.idioma), 'val'], [L.gar, plazo(c.gar, d.idioma), 'gar'], [impuesto(d.mon, d.idioma), plazo(c.imp, d.idioma), 'imp']].filter(a => a[1]);
      const nt = d.nota?.trim() ? partir(d.nota.trim(), 'R', 12.5, X - M) : [], cu = neg.cuenta?.trim() && !(d.reci && d.reci >= T.total) ? partir(neg.cuenta.trim(), 'S', 12.5, X - M) : [], qa = d.cli.n ? `${L.acepta} ${d.cli.n}${d.acepta?.f ? `, ${fecha(d.acepta.f, d.idioma)}` : ''}` : `${L.aceptaF}${d.acepta?.f ? `, ${fecha(d.acepta.f, d.idioma)}` : ''}`, hf = neg.firma || d.acepta ? 83 + 14 * Math.max(neg.firma ? partir(neg.nombre, 'R', 12, 160).length : 1, d.acepta ? partir(qa, 'R', 12, 164).length : 1) : 0, falta = T.total - (d.reci || 0), ant = !d.reci && c.ant && T.total, resta = T.total - T.anticipo, sig = !d.acepta && !d.reci && !d.si && neg.tel ? partir(L.acuerdo(telef(neg.tel).replace(/\s+/g, '\u00a0')), 'S', 13, X - M) : [];
      const panel = 62 + (T.desc ? 44 : 0) + (ant ? resta ? 48 : 28 : 0) + (d.reci ? falta ? 48 : 28 : 0);
      if (solo) return panel + 8;
      re(0, y, W, panel, CLARO); ln(0, y, W, 1.5, color); const y0 = y; y += 6;
      if (T.desc) { zn = 'desc'; for (const [a, b] of [[L.sub, $(T.sub)], [d.descp ? `${L.descu} (${pct(d.descp, d.idioma)})` : L.descu, $(-T.desc)]]) { y += 20; tx(M, y, a, 'R', 12.5, GRIS); tx(X, y, b, 'R', 13, TX, 'r'); } y += 4; }
      zn = 'tot'; y += 38; const st = $(T.total); tx(M, y, L.total, 'S', 15); tx(X, y, st, 'TN', cabe(st, 'TN', 34, X - M - medir(L.total, 'S', 15) - 18), color, 'r');
      if (ant) { zn = 'ant'; y += 26; tx(M, y, c.ant.m ? L.ant : `${L.ant} (${pct(c.ant, d.idioma)})`, 'R', 12.5); tx(X, y, $(T.anticipo), 'S', 13.5, TX, 'r'); if (resta) { y += 20; tx(M, y, L.resto, 'R', 12.5, GRIS); tx(X, y, $(resta), 'R', 13, GRIS, 'r'); } }
      if (d.reci) { zn = 'reci'; y += 26; tx(M, y, d.reciF ? L.reciAl(fecha(d.reciF, d.idioma)) : L.antes, 'R', 12.5, GRIS); tx(X, y, $(d.reci), 'R', 13, GRIS, 'r'); if (falta) { y += 20; tx(M, y, falta > 0 ? L.saldo : L.favor, 'S', 12.5); tx(X, y, $(Math.abs(falta)), 'S', 13.5, TX, 'r'); } }
      y = y0 + panel;
      // Condiciones, nota, cuenta y firma van siempre juntas
      if (y + cs.reduce((a, k) => a + partir(k[1], 'S', 12.5, X - M - 128).length * 16.5 + 12, 0) + nt.length * 17 + cu.length * 17 + hf + sig.length * 17 + 60 > estira) nueva();
      for (const [a, b, z] of cs) dato(a, b, z);
      zn = 'nota'; if (nt.length) { y += 6; nt.forEach(s => { y += 17; tx(M, y, s, 'R', 12.5); }); y += 8; }
      zn = 'neg'; if (cu.length) { y += 21; tx(M, y, L.cuenta, 'R', 12, GRIS); cu.forEach(s => { y += 17; tx(M, y, s, 'S', 12.5); }); y += 9; }
      if (hf) { if (neg.firma) { zn = 'firma'; zona(zn, M, y + 8, 160, 74); firma(neg.firma, neg.nombre, M, y + 14, 160); } zn = ''; if (d.acepta) firma(d.acepta, qa, neg.firma ? X - 164 : M, y + 14, 164); y += hf; }
      zn = 'neg'; if (sig.length) { y += 8; sig.forEach(s => { y += 17; tx(M, y, s, 'S', 13, color); }); y += 6; }
    }
  }
  function firma(f, quien, x, yy, w) {
    const h = 48, k = Math.min(w * .9 / f.w, h / f.h), r = v => Math.round(v * 100) / 100, dy = yy + h - f.h * k; p.push({ t: 't', tr: f.tr.map(a => [...a.slice(0, 8).map((v, i) => r(i % 2 ? dy + v * k : x + 6 + v * k)), r(Math.max(.5, a[8] * k))]), c: '#1B2A55' });
    ln(x, yy + h + 5, x + w, 0.75, TX); partir(quien, 'R', 12, w).forEach((s, i) => tx(x, yy + h + 20 + i * 14, s, 'R', 12, GRIS));
  }
  function recibo() {
    par(L.recibi, d.cli.n, 17, 'cli'); zn = 'monto'; y += 18;
    const le = partir(letras(d.monto || 0, d.mon, d.idioma), 'R', 12.5, X - M), panel = 66 + le.length * 16.5, st = $(d.monto || 0), s = d.tot ? d.tot - (d.antes || 0) - d.monto : 1;
    re(0, y, W, panel, CLARO); ln(0, y, W, 1.5, color); const y0 = y; y += 44; tx(M, y, st, 'TN', cabe(st, 'TN', 38, X - M), color); y += 5; le.forEach(r => { y += 16.5; tx(M, y, r, 'R', 12.5); }); y = y0 + panel;
    dato(L.concepto, d.concepto, 'concepto');
    const det = d.lineas?.length && !d.de ? d.lineas : d.de && d.tot && !(d.hace && d.concepto === d.hace.join(', ')) && d.det || [];
    det.forEach((l, i) => { const v = l.p == null ? aparte(l) ? L.aparte : L.incluido : $(importe(l, d.mon)), c = l.c ?? 1, t = partir(l.d, 'R', 13, X - M - medir(v, 'S', 12.5) - 20), b = c === 1 && !l.u ? '' : `${conMedida({ ...l, c }, d.idioma)}${l.p == null ? '' : ` × ${$(l.p)}`}`; zn = 'l' + i; t.forEach((s, k) => tx(M, y + 19 + k * 17, s, 'R', 13)); if (b) tx(M, y + 18 + t.length * 17, b, 'R', 12.5, GRIS); tx(X, y + 19, v, l.p == null ? 'R' : 'S', 12.5, l.p == null ? GRIS : TX, 'r'); y += t.length * 17 + (b ? 17 : 0) + 11; ln(M, y, X); });
    if (d.ref && (d.refV > 1 || !String(d.concepto).includes(L.ref(d.ref)))) dato(L.cot, `${L.no} ${d.ref}${d.refV > 1 ? `, ${L.ver} ${d.refV}` : ''}`, 'ref'); dato(L.forma, d.forma ? L.formas[d.forma] : '', 'forma');
    if (d.tot) { for (const [a, b] of [[L.tot, $(d.tot)], ...(d.antes ? [[L.antes, $(d.antes)]] : []), [L.este, st], ...(s > 0 ? [[L.saldo, $(s)]] : s < 0 ? [[L.favor, $(-s)]] : [])]) { const u = a === L.saldo || a === L.favor; zn = !d.de && (a === L.tot || a === L.antes) ? 'parte' : 'monto'; tx(M, y + 19, a, u ? 'S' : 'R', 12, u ? TX : GRIS); tx(X, y + 19, b, u ? 'S' : 'R', 12.5, TX, 'r'); y += 28; ln(M, y, X); } }
    zn = 'firma'; const yf = Math.max(y + 16, AL - PIE - 94); zona(zn, M, yf - 6, 170, 80); if (neg.firma) firma(neg.firma, neg.nombre, M, yf, 160); else { ln(M, yf + 53, M + 160, 0.75, TX); partir(neg.nombre || L.firma, 'R', 12, 160).forEach((s, i) => tx(M, yf + 68 + i * 14, s, 'R', 12, GRIS)); }
    if (s <= 0) { const w = Math.max(medir(L.sello, 'T3', 30), medir(fecha(d.fecha, d.idioma), 'R', 8)) + 30; p.push({ t: 's', x: X - w / 2 - 4, y: yf + 36, w, s: L.sello, f: fecha(d.fecha, d.idioma) }); }
    y = yf + 63 + 14 * partir(neg.nombre || L.firma, 'R', 12, 160).length;
  }
  p.H = Math.ceil(Math.max(rec ? AL : ALCOT, y + PIE + 6));
  zn = null; pags.forEach((q, i) => { p = q; const b = p.H - 20 - 14 * (pies.length - 1); ln(M, b - 15, X); pies.forEach((s, k) => tx(M, b + 14 * k, s, 'R', 11.5, TX)); if (pags.length > 1) tx(X, b - 21, L.pag(i + 1, pags.length), 'R', 10, GRIS, 'r'); });
  return { W, H: pags[0].H, pags };
}

// Qué parte de la hoja queda bajo el dedo (en puntos de la hoja); '' si no hay nada cerca
export function queToco(h, n, x, y) {
  const dentro = h.pags[n].zonas?.find(o => x >= o.x && x <= o.x + o.w && y >= o.y && y <= o.y + o.h); if (dentro) return dentro.q;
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
  const c = document.createElement('canvas'), k = ancho / h.W; c.width = Math.round(ancho); c.height = Math.round(h.pags[n].H * k); const g = c.getContext('2d'); if (!soloSello) { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); } g.scale(k, k);
  for (const o of h.pags[n]) {
    if (soloSello != null && soloSello !== (o.t === 's')) continue;
    if (o.t === 'x') { let x = o.a === 'r' ? o.x - medir(o.s, o.f, o.z) : o.x; g.fillStyle = o.c; for (const t of tramos(o.s, o.f)) { g.font = `${o.z}px ${familia(t.f)}`; g.fontKerning = t.f[0] === 'T' ? 'normal' : 'none'; g.fillText(t.s, x, o.y); x += mideTramo(t.s, t.f, o.z); } }
    else if (o.t === 's') { g.save(); g.translate(o.x, o.y); g.rotate(-ANG * Math.PI / 180); g.globalAlpha = .8; g.strokeStyle = g.fillStyle = SELLO; g.lineWidth = 2.2; g.strokeRect(-o.w / 2, -27, o.w, 54); g.lineWidth = .7; g.strokeRect(-o.w / 2 + 4, -23, o.w - 8, 46); for (const [s, f, z, y] of [[o.s, 'T3', 30, 7], [o.f, 'R', 8, 18]]) { let x = -medir(s, f, z) / 2; for (const t of tramos(s, f)) { g.font = `${z}px ${familia(t.f)}`; g.fillText(t.s, x, y); x += mideTramo(t.s, t.f, z); } } g.restore(); }
    else if (o.t === 'r') { g.fillStyle = o.c; g.fillRect(o.x, o.y, o.w, o.h); } else if (o.t === 'g') { g.strokeStyle = o.c; g.lineWidth = o.g; g.stroke(new Path2D(o.d)); }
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
    const H = ops.H, pg = doc.addPage([h.W, H]);
    for (const o of ops) {
      if (o.t === 'x') {
        let x = o.a === 'r' ? o.x - medir(o.s, o.f, o.z) : o.x;
        for (const t of tramos(o.s, o.f)) {
          // En los títulos se respeta el espacio fino entre letras (kerning), que pdf-lib no aplica
          if (t.f[0] === 'T') { const a = [...t.s]; a.forEach((ch, i) => { if (ch !== ' ') pg.drawText(ch, { x: x + mideTramo(a.slice(0, i + 1).join(''), t.f, o.z) - mideTramo(ch, t.f, o.z), y: H - o.y, size: o.z, font: F[t.f], color: col(o.c) }); }); }
          else pg.drawText(t.s, { x, y: H - o.y, size: o.z, font: F[t.f], color: col(o.c) });
          x += mideTramo(t.s, t.f, o.z);
        }
      } else if (o.t === 's') {
        const a = ANG * Math.PI / 180, pt = (x, y) => [o.x + x * Math.cos(a) + y * Math.sin(a), H - o.y + x * Math.sin(a) - y * Math.cos(a)], c = col(SELLO);
        for (const [m, g] of [[0, 2.2], [4, .7]]) { const e = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => pt(i * (o.w / 2 - m), j * (27 - m))); e.forEach((q, i) => { const r = e[(i + 1) % 4]; pg.drawLine({ start: { x: q[0], y: q[1] }, end: { x: r[0], y: r[1] }, thickness: g, color: c, opacity: .8, lineCap: LineCapStyle.Projecting }); }); }
        for (const [s, f, z, y] of [[o.s, 'T3', 30, 7], [o.f, 'R', 8, 18]]) { let x = -medir(s, f, z) / 2; for (const t of tramos(s, f)) { const [px, py] = pt(x, y); pg.drawText(t.s, { x: px, y: py, size: z, font: F[t.f], color: c, opacity: .8, rotate: degrees(ANG) }); x += mideTramo(t.s, t.f, z); } }
      } else if (o.t === 'r') pg.drawRectangle({ x: o.x, y: H - o.y - o.h, width: o.w, height: o.h, color: col(o.c) });
      else if (o.t === 'g') pg.drawSvgPath(o.d, { x: 0, y: H, borderColor: col(o.c), borderWidth: o.g });
      else if (o.t === 'i') { const im = o.src.startsWith('data:image/png') ? await doc.embedPng(o.src) : await doc.embedJpg(o.src); pg.drawImage(im, { x: o.x, y: H - o.y - o.h, width: o.w, height: o.h }); }
      else if (o.t === 'l') pg.drawLine({ start: { x: o.x1, y: H - o.y1 }, end: { x: o.x2, y: H - o.y2 }, thickness: o.g, color: col(o.c) });
      else for (const a of o.tr) pg.drawSvgPath(tramoSvg(a), { x: 0, y: H, borderColor: col(o.c), borderWidth: a[8], borderLineCap: LineCapStyle.Round });
    }
  }
  return doc.save();
}

// Segunda cuenta, aparte de totales(): suma lo que quedó escrito en la hoja, renglón por renglón, y lo compara con el total impreso.
// Si no coincide, la hoja no se muestra ni se manda.
export function cuadra(a, d) {
  const x = a.pags.flat().filter(o => o.t === 'x'), lee = s => (/^[−-]/.test(s) ? -1 : 1) * (leeMonto(s.replace(/^[−-]/, ''), 1e15) ?? NaN), grande = x.filter(o => o.f === 'TN');
  if (d.tipo === 'rec') {
    if (d.lineas?.length && !d.de) { let s = 0; for (let i = 0; i < d.lineas.length; i++) { const l = d.lineas[i], v = x.filter(o => o.q === 'l' + i).at(-1); if (!v) return false; if (l.p == null) continue; const m = Number(BigInt(Math.round((l.c ?? 1) * 1e6)) * BigInt(l.p)) / 1e6; if (!(Math.abs(lee(v.s) - m) <= (d.mon === 'KRW' ? 50.51 : 0.51) + l.p / 2e6)) return false; s += lee(v.s); } if (s !== (d.monto || 0)) return false; }
    return grande.some(o => lee(o.s) === (d.monto || 0));
  }
  let suma = 0;
  for (let i = 0; i < d.lineas.length; i++) {
    const l = d.lineas[i], v = x.filter(o => o.q === 'r' + i).at(-1); if (!v) { if (l.op && d.elige) continue; return false; }
    if (l.p == null) { if (/\d/.test(v.s)) return false; continue; }
    // cantidad × precio con enteros: millonésimas por centavos
    const m = Number(BigInt(Math.round((l.c ?? 1) * 1e6)) * BigInt(l.p)) / 1e6; if (!(Math.abs(lee(v.s) - m) <= (d.mon === 'KRW' ? 50.51 : 0.51) + l.p / 2e6)) return false; if (!l.op) suma += lee(v.s);
  }
  const de = x.filter(o => o.q === 'desc' && /^[−-]/.test(o.s)), debe = Math.min(d.descp ? entero(Math.round(suma * d.descp / 100), d.mon) : d.desc || 0, suma); if (de.length !== (debe ? 1 : 0) || debe && lee(de[0].s) !== -debe) return false; suma -= debe;
  if (d.reci) { const e = x.filter(o => o.q === 'reci' && o.a === 'r').map(o => lee(o.s)); if (e[0] !== d.reci || (e[1] ?? 0) !== Math.abs(suma - d.reci)) return false; }
  return grande.length === 1 && lee(grande[0].s) === suma;
}
