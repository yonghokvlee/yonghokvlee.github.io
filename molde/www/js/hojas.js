// Reparte el molde en hojas de casa y compensa la impresora.
// Si la impresora encoge todo al 94 %, el molde se dibuja 1/0.94 más grande y sale del tamaño correcto.
import { PDF } from './pdf.js';
import { bocas, caja, lineaDeCoser, orilla } from './geom.js';
import { deForro, entretelaDe } from './moldes.js';
export const PAPEL = { carta: [215.9, 279.4], a4: [210, 297], oficio: [215.9, 330.2] };
export const MARGEN = 13, TRASLAPE = 10, PT = 72 / 25.4;
export const PRUEBA = { cm: [150, 200], in: [152.4, 203.2] }; // largo de las dos líneas de la hoja de prueba, mm
// Lo que midió la persona (en cm) contra lo que se mandó a imprimir
export const escalaDe = (medX, medY, un = 'cm') => [medX * 10 / PRUEBA[un][0], medY * 10 / PRUEBA[un][1]];
export const escalaValida = s => s.every(k => k >= 0.85 && k <= 1.12) && Math.abs(s[0] / s[1] - 1) <= 0.02; // una impresora cambia parejo a lo ancho y a lo alto

const util = (papel, s) => { const [W, H] = PAPEL[papel]; return [(W - 2 * MARGEN) * s[0], (H - 2 * MARGEN) * s[1]]; };
const girar = ([x, y], p) => [p.caja.y1 - y, x - p.caja.x0];
const mover = p => p.g ? q => { const [a, b] = girar(q, p.p); return [a + p.x, b + p.y]; } : q => [q[0] - p.p.caja.x0 + p.x, q[1] - p.p.caja.y0 + p.y];

// ¿La silueta toca la hoja (c,f)?
function toca(pol, x0, y0, x1, y1) {
  let dentro = false; const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) {
    const a = pol[j], b = pol[i];
    if ((a[1] > cy) !== (b[1] > cy) && cx < (b[0] - a[0]) * (cy - a[1]) / (b[1] - a[1]) + a[0]) dentro = !dentro;
    let t0 = 0, t1 = 1, ok = true; const d = [b[0] - a[0], b[1] - a[1]];
    for (const [p, q] of [[-d[0], a[0] - x0], [d[0], x1 - a[0]], [-d[1], a[1] - y0], [d[1], y1 - a[1]]]) {
      if (Math.abs(p) < 1e-9) { if (q < 0) ok = false; } else { const r = q / p; if (p < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r); }
    }
    if (ok && t0 <= t1) return true;
  }
  return dentro;
}
function celdas(lugares, tw, th) {
  const pol = lugares.flatMap(l => (l.p.capas || [l.p]).map(k => k.corte.map(mover(l)))), b = caja(pol.flat()), C = Math.ceil((b.x1 - 0.5) / tw), F = Math.ceil((b.y1 - 0.5) / th), r = [];
  for (let f = 0; f < F; f++) for (let c = 0; c < C; c++) { const ya = (y, x) => r.some(q => q[0] === y && q[1] === x) ? TRASLAPE - 1 : 0.5; /* lo que ya salió en la franja de la hoja vecina no pide otra hoja */ if (pol.some(p => toca(p, c * tw + ya(f, c - 1), f * th + ya(f - 1, c), (c + 1) * tw - 0.5, (f + 1) * th - 0.5))) r.push([f, c]); }
  return { hojas: r, C, F, w: b.x1, h: b.y1 };
}
function estantes(piezas, ancho, giros) {
  const it = piezas.map((p, i) => ({ p, g: giros >> i & 1 })).map(o => ({ ...o, w: o.g ? o.p.caja.h : o.p.caja.w, h: o.g ? o.p.caja.w : o.p.caja.h }));
  const A = 3; ancho -= A; // la línea de corte no cae sobre la orilla de la hoja
  if (it.some(o => o.w > ancho)) return null;
  it.sort((a, b) => b.h - a.h); const fil = []; let y = 0;
  for (const o of it) {
    let f = fil.find(f => f.x + o.w <= ancho && o.h <= f.h);
    if (!f) { f = { x: 0, y, h: o.h }; fil.push(f); y += o.h + 4; }
    o.x = f.x + A; o.y = f.y + A; f.x += o.w + 4;
  }
  return it;
}
export function repartir(piezas, papel, s = [1, 1]) {
  if (!piezas.length) return { hojas: [], C: 0, F: 0, lugares: [] };
  const [uw, uh] = util(papel, s), tw = uw - TRASLAPE, th = uh - TRASLAPE; let mejor = null;
  const probar = l => { if (!l) return; const k = celdas(l, tw, th); const n = k.hojas.length + (k.C * k.F) * 0.001 + Math.max(0, Math.max(k.C / k.F, k.F / k.C) - 3) * 0.6; /* una tira larguísima de hojas es difícil de pegar */ if (!mejor || n < mejor.n) mejor = { ...k, n, lugares: l }; };
  for (let c = 1; c <= 9; c++) for (let g = 0; g < 1 << Math.min(piezas.length, 7); g++) probar(estantes(piezas, c * tw, g)); // más de 7 giros no ahorra hojas y tarda
  return { ...mejor, tw, th, uw, uh };
}
const LETRA = i => String.fromCharCode(65 + i);
// Dibujo de cómo quedan las hojas, para verlo antes de imprimir
export function mapa(R) {
  const d = a => 'M' + a.map(q => q.map(n => n.toFixed(0)).join(' ')).join('L') + 'Z', f = R.tw * 0.24;
  return `<svg class="mapah" viewBox="-6 -6 ${(R.C * R.tw + 12).toFixed(0)} ${(R.F * R.th + 12).toFixed(0)}" aria-hidden="true">${R.hojas.map(([y, x]) => `<rect x="${(x * R.tw).toFixed(0)}" y="${(y * R.th).toFixed(0)}" width="${R.tw.toFixed(0)}" height="${R.th.toFixed(0)}"/>`).join('')}${R.lugares.map(l => (l.p.capas ? [...l.p.capas].sort((a, b) => b.caja.w * b.caja.h - a.caja.w * a.caja.h) : [l.p]).map((c, i) => `<path${i ? ' class="otra"' : ''} d="${d(c.corte.map(mover(l)))}"/>`).join('')).join('')}${R.hojas.map(c => `<text x="${((c[1] + 0.06) * R.tw).toFixed(0)}" y="${(c[0] * R.th + f).toFixed(0)}" font-size="${f.toFixed(0)}">${nombreHoja(c)}</text>`).join('')}</svg>`;
}
export const nombreHoja = ([f, c]) => LETRA(f) + (c + 1);

// Varias tallas en una pieza: una línea distinta por talla, todas alineadas en el mismo origen
export const TRAZOS = [null, [9, 3], [2.2, 2.2], [10, 2.5, 2, 2.5], [5, 5]];
const SUELTAS = ['pretina', 'pretinaElastico', 'guiaPaletones']; // tiras con marcas: encimadas no se entiende de qué talla es cada una
export function juntar(tallas) {
  return tallas[0].r.piezas.flatMap(({ id }) => {
    if (SUELTAS.includes(id)) return tallas.map(({ talla, r }) => ({ ...r.piezas.find(p => p.id === id), talla }));
    const capas = tallas.map(({ talla, r }) => ({ ...r.piezas.find(p => p.id === id), talla })), base = capas[0], mayor = capas.reduce((a, b) => b.caja.w * b.caja.h > a.caja.w * a.caja.h ? b : a);
    return { ...base, corte: mayor.corte, letras: mayor.letras?.filter(z => z.v), vista: mayor.lados.find(z => z.n === 'vista')?.p, caja: caja(capas.flatMap(c => c.corte)), capas };
  });
}
export function leyenda(D, tallas, x, y, ancho) { const a = Math.min(42, (ancho || 1e9) / tallas.length), l = a * 0.48; tallas.forEach((s, i) => { D.linea([[x + i * a, y], [x + i * a + l, y]], { g: 0.8, tr: TRAZOS[i] }); D.texto(s, x + i * a + l + 2, y + 1.6, 4.5, { negrita: true }); }); }
// Renglón doble donde se alarga o se acorta la pieza sin cambiarle la forma: a media pierna, media manga o medio costado
function dondeAlargar(p) {
  const es = n => p.lados.filter(l => l.n === n).at(-1)?.p, piel = es('entrepierna'), s = piel || es('lado') || es('costado'); if (!s || p.sobre) return [];
  const y0 = Math.min(s[0][1], s.at(-1)[1]), y1 = Math.max(s[0][1], s.at(-1)[1]); if (y1 - y0 < 90) return [];
  const en = y => { const xs = [], P = p.costura; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if ((a[1] > y) !== (b[1] > y)) xs.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])); } return [[Math.min(...xs), y], [Math.max(...xs), y]]; };
  const tope = Math.min(1e9, ...p.marcas.filter(k => ['abertura', 'pliegue'].includes(k.t)).flatMap(k => k.p.map(q => q[1]))) - 12; // sobre la abertura del puño, nunca a media abertura
  return (piel ? [0.28, 0.72, 0.8, 0.2] : [0.5, 0.62, 0.72, 0.38, 0.8, 0.3, 0.2, 0.1]).map(k => y0 + (y1 - y0) * k).filter(y => y < tope).map(en);
}
const dentroDe = (q, P) => { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > q[1]) !== (P[j][1] > q[1]) && q[0] < (P[j][0] - P[i][0]) * (q[1] - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) d = !d; return d; };
function dibujarPieza(D, l, T, datos, cel, cual) {
  const info = l.p.capas ? '' : l.p.talla || datos.info, mv = mover(l), p = l.p, M = a => a.map(mv);
  const fle = (a, b) => { const an = Math.atan2(b[1] - a[1], b[0] - a[0]); for (const k of [2.7, -2.7]) D.linea([b, [b[0] + 5 * Math.cos(an + k), b[1] + 5 * Math.sin(an + k)]], { g: 0.5 }); };
  const dichas = []; if (p.capas) p.capas.forEach((c, i) => {
    D.linea(M(c.corte), { g: 0.8, tr: TRAZOS[i], cerrar: true });
    const e = c.corte.reduce((a, q) => q[0] * 0.6 + q[1] > a[0] * 0.6 + a[1] ? q : a), z = mv([e[0] - 14, e[1] - 2.5]), y = z[1]; let x = z[0]; while (dichas.some(d => Math.hypot(d[0] - x, d[1] - y) < 8)) x -= 8; dichas.push([x, y]); D.texto(c.talla, x, y, 5.5, { negrita: true, centro: true });
  });
  else { D.linea(M(p.corte), { g: 0.9, cerrar: true }); for (const c of p.sinCoser ? [] : lineaDeCoser(p)) D.linea(M(c.p), c.dobla ? { g: 0.4, tr: [0.8, 1.8] } : { g: 0.35, tr: [4, 2.5], gris: 0.35, cerrar: c.cerrada }); }
  for (const k of p.capas ? p.capas.flatMap((c, i) => c.marcas.map(k => ({ ...k, i }))) : p.marcas) {
    if (k.t === 'boton' && p.capas) { const x = k.p[0][0] + 6 + k.i * 9, y = k.p[0][1]; /* una columna por talla: encimadas no se leen */ D.linea([mv([x - 3.2, y]), mv([x + 3.2, y])], { g: 0.6 }); const c = mv(l.g ? [x, y - 4.6] : [x, y - 1.4]); D.texto(p.capas[k.i].talla, c[0], c[1] + (l.g ? 0.9 : 0), 2.4, { centro: true, negrita: true }); }
    else if (k.t === 'boton') { const [q] = M(k.p); D.circulo(q[0], q[1], 3).linea([[q[0] - 3, q[1]], [q[0] + 3, q[1]]], { g: 0.3 }).linea([[q[0], q[1] - 3], [q[0], q[1] + 3]], { g: 0.3 }); }
    else if (k.t === 'flecha') { const [a, b] = M(k.p); D.linea([a, b], { g: 0.7 }); fle(a, b); }
    else D.linea(M(k.p), { g: k.t === 'doble' ? 0.9 : 0.4, tr: k.t === 'doble' ? null : k.i !== undefined ? TRAZOS[k.i] : k.t === 'pinza' ? null : [0.8, 1.8], cerrar: k.t === 'bolsa' });
    if (k.t === 'raya' && p.capas) { const b = k.p.at(-1), c = mv([b[0] + 4, b[1] - 8 - k.i * 6]); D.texto(p.capas[k.i].talla, c[0], c[1], 2.8, { centro: true, negrita: true }); }
  }
  if (!p.capas) for (const k of p.marcas) if (k.t === 'bolsa' && p.lados.length > 4) { // el lugar de la bolsa se dice ahí mismo
    const b = caja(k.p), c = mv([(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2]), g = l.g ? Math.PI / 2 : 0, ls = p.marcas.some(z => z.t === 'corteVivo') ? [] : [T.t('k_bolsa'), datos.izq && !k.baja ? T.t('soloIzq') : ''].filter(Boolean), w = b.w; if (b.h > 25) ls.forEach((s, i) => { const z = Math.min(3.6, 3.6 * (w - 8) / Math.max(1, D.d.ancho(s, 3.6, false))), e = (i - (ls.length - 1) / 2) * 5; D.texto(s, c[0] - Math.sin(g) * e, c[1] + Math.cos(g) * e, z, { centro: true, ang: g }); });
  }
  if (p.vista) D.linea(M(p.vista), { g: 0.4, tr: [0.8, 1.8] }); // por aquí se dobla el frente
  // piquete: rayita en la línea de corte, frente a su cruz en la de coser
  for (const c of p.capas || [p]) for (const q of c.piquetes) {
    const [x, y] = mv(q); if (!p.capas) D.linea([[x - 3, y], [x + 3, y]], { g: 0.5 }).linea([[x, y - 3], [x, y + 3]], { g: 0.5 });
    const e = orilla(c.corte, q), d = Math.hypot(e[0] - q[0], e[1] - q[1]); if (d < 45) { const n = d > 1 ? [(q[0] - e[0]) / d, (q[1] - e[1]) / d] : e[2]; D.linea(M([e.slice(0, 2), [e[0] + n[0] * 6, e[1] + n[1] * 6]]), { g: 1 }); }
  }
  if (!p.capas) { // pinza: piquetes en el corte, punto donde termina y su nombre
    for (const b of bocas(p)) { const e = orilla(p.corte, b), c = [(p.caja.x0 + p.caja.x1) / 2, (p.caja.y0 + p.caja.y1) / 2]; let n = e[2] || [0, 1]; if (dentroDe([e[0] - n[0] * 4, e[1] - n[1] * 4], p.corte)) n = [-n[0], -n[1]]; D.linea(M([b, [b[0] + n[0] * 6, b[1] + n[1] * 6]]), { g: 1 }); }
    for (const k of p.marcas) if (k.t === 'pinza') { const [a, z, b] = k.p, c = mv(z), m = mv([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), u = Math.hypot(m[0] - c[0], m[1] - c[1]) || 1; D.circulo(c[0], c[1], 1.1); const e = 7; D.texto(T.t('pinzaP'), c[0] - (m[0] - c[0]) / u * e, c[1] - (m[1] - c[1]) / u * e + 1.2, 3.2, { centro: true }); }
  }
  { // la costura que no es la normal se dice en su propia franja: "2 cm" en el ruedo, en el cierre, en la vista
    const c = p.capas ? p.capas.find(c => c.corte === p.corte) || p.capas[0] : p, mc = p.m || datos.mc || 0; if (mc) for (const z of c.lados) if (z.m0 || (z.m >= 6 && Math.abs(z.m - mc) > 0.5)) { const s = z.m0 ? { ...z, m: z.m0 } : z;
      let largoS = 0; for (let i = 1; i < s.p.length; i++) largoS += Math.hypot(s.p[i][0] - s.p[i - 1][0], s.p[i][1] - s.p[i - 1][1]); if (largoS < 60) continue;
      for (const k of s.m0 ? [22 / largoS] : largoS > 420 ? [0.2, 0.7] : [0.42]) { let d = largoS * k, i = 1, h = 0; for (; i < s.p.length - 1 && d > (h = Math.hypot(s.p[i][0] - s.p[i - 1][0], s.p[i][1] - s.p[i - 1][1])); i++) d -= h;
        const a = s.p[i - 1], b = s.p[i], u = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = [a[0] + (b[0] - a[0]) * d / u, a[1] + (b[1] - a[1]) * d / u]; let n = [(b[1] - a[1]) / u, (a[0] - b[0]) / u]; if (dentroDe([q[0] + n[0] * 3, q[1] + n[1] * 3], c.costura)) n = [-n[0], -n[1]];
        const [x, y] = mv([q[0] + n[0] * s.m / 2, q[1] + n[1] * s.m / 2]), A = M([a, b]); let an = Math.atan2(A[1][1] - A[0][1], A[1][0] - A[0][0]); if (an > Math.PI / 2 + 0.01) an -= Math.PI; else if (an < -Math.PI / 2 + 0.01) an += Math.PI; D.texto(datos.medida?.(s.m) || `${s.m / 10} cm`, x - Math.sin(an) * 1.2, y + Math.cos(an) * 1.2, Math.min(3.4, s.m * 0.4), { centro: true, ang: an }); } }
  }
  for (const { q, t, v } of p.letras || []) { // el letrero no se sale de la pieza: se corre hacia adentro y, si no basta, se achica
    const s = T.t(t), P = p.costura, w0 = D.d.ancho(s, 3.6, false) / 2, dx = w => [0, 4, -4, 8, -8, 14, -14, 20, -20, 28, -28, 36, -36].find(d => [-w, 0, w].every(a => dentroDe(v ? [q[0] + 5, q[1] + d + a] : [q[0] + d + a, q[1] + 9], P)));
    let z = 3.6, d = dx(w0); while (d === undefined && z > 2.6) { z -= 0.25; d = dx(w0 * z / 3.6); }
    const [x, y] = mv(v ? [q[0] + 5, q[1] + (d || 0)] : [q[0] + (d || 0), q[1] + 9]); D.texto(s, x, y, z, { centro: true, ang: !l.g === !v ? 0 : Math.PI / 2 });
  }
  const [h0, h1] = M(p.hilo); D.linea([h0, h1], { g: 0.5 }); fle(h0, h1); fle(h1, h0);
  // Rótulo junto al hilo, siempre dentro de la pieza
  let an = Math.atan2(h1[1] - h0[1], h1[0] - h0[0]); if (Math.abs(an) > Math.PI / 2 + 0.01) an += Math.PI; if (p.centro) an = l.g ? Math.PI / 2 : 0;
  const len = Math.min(p.centro ? 110 : 1e9, Math.hypot(h1[0] - h0[0], h1[1] - h0[1]));
  const lin = [T.pieza(p.id), `${T.t('cortarRot', { n: p.copias })}${p.yForro ? ` + ${p.copias} ${T.t('deForroF')}` : deForro(p) ? ' ' + T.t(p.id === 'forroDelantero' ? 'deForroF' : 'deForro') : ''}${p.doblez ? ' · ' + T.t('enDoblez') : p.copias === 1 ? ' · ' + T.t('unaCapa') : ''}${entretelaDe(p) ? ' ' + T.t('masEntretela', { n: entretelaDe(p) }) : p.id === 'punoCamisa' ? ' · ' + T.t('entMitad') : ''}`, p.id === 'bolsa' && datos.izq ? T.t('soloIzq') : '', p.id === 'vistaBragueta' ? T.t('sobreDerecho') : '', datos.entVista && p.lados.some(z => z.n === 'vista') ? T.t('entVista') : '', info, ].filter(Boolean), sobre = [datos.prenda, cual && T.t('piezaDe').replace('{a}', cual[0]).replace('{b}', cual[1])].filter(Boolean).join(' · '), cose = [p.id === 'guiaPaletones' ? '' : p.sinCoser ? T.t('vivoCose') : datos.costuraDe?.(p.m, p) || datos.costura, datos.fecha].filter(Boolean).join(' · ');
  const tira = Math.min(p.caja.w, p.caja.h) < 45 || p.id === 'guiaPaletones'; let datosR = 0; if (tira) { lin.splice(0, lin.length, p.id === 'guiaPaletones' ? `${lin[0]}. ${T.t('guiaNo')}` : lin.join(' · '), [sobre, cose].join(' · ')); } // en una tira angosta, dos renglones
  let tam = Math.min(tira ? 3.4 : 7, len / 6); for (const s of lin) tam = Math.min(tam, tam * Math.max(len, 60) * 0.94 / Math.max(D.d.ancho(s, tam, true), 1)); tam = Math.max(2.6, tam);
  if (!tira) { const van = [sobre, cose], entra = s => tam * 0.8 * Math.min(1, Math.max(len, 60) * 0.94 / Math.max(D.d.ancho(s, tam * 0.8, false), 1)); datosR = Math.max(2.6, Math.min(...van.map(entra))); lin.push(...van); datosR = [lin.length - van.length, datosR]; }
  const alt = i => !i ? tam : datosR && i >= datosR[0] ? Math.min(datosR[1], tam * 0.8) : tira ? tam * 0.9 : tam * 0.8; // los datos van más chicos y, si no caben en un renglón, en dos
  let fuera = [0, 0], limpio = () => true;
  { // el rótulo no debe pisar la línea de coser: en piezas angostas o inclinadas se corre a un lado y, si no basta, se achica
    const P = M(p.costura), u = [Math.cos(an), Math.sin(an)], v = [-u[1], u[0]], c = p.centro ? mv(p.centro) : [(h0[0] + h1[0]) / 2, (h0[1] + h1[1]) / 2], dentro = q => dentroDe(q, P);
    // lo ya dibujado que el rótulo no debe cruzar: marcas, cruces, letreros y la propia flecha
    const seg = [...p.marcas.filter(k => k.t !== 'boton' && k.t !== 'flecha').flatMap(k => k.p.map((q, i) => [q, k.p[i + 1] || (k.t === 'bolsa' ? k.p[0] : null)]).filter(x => x[1])), ...[...p.piquetes, ...p.marcas.filter(k => k.t === 'boton').map(k => k.p[0])].flatMap(q => [[[q[0] - 3, q[1]], [q[0] + 3, q[1]]], [[q[0], q[1] - 3], [q[0], q[1] + 3]]]), ...(p.letras || []).filter(z => !z.v).map(({ q, t }) => { const w = D.d.ancho(T.t(t), 3.4, false) / 2; return [[q[0] - w, q[1] + 8], [q[0] + w, q[1] + 8]]; }), p.hilo, ...(p.doblez ? (d => [3, 7, 12].map(k => d.map(q => [q[0] + k, q[1]])))(p.lados.find(z => z.n === 'doblez').p) : [])].map(s => s.map(mv)); // el doblez, con su letrero
    const pisa = o => seg.some(([a, b]) => { const f = q => [(q[0] - o[0]) * u[0] + (q[1] - o[1]) * u[1], (q[0] - o[0]) * v[0] + (q[1] - o[1]) * v[1]], A = f(a), B = f(b); return lin.some((s, i) => { const g = D.d.ancho(s, alt(i), !i) / 2 + 0.8, k = i ? tam * (0.55 + i * 0.95) : -tam * 0.45; let t0 = 0, t1 = 1; for (const [j, lo, hi] of [[0, -g, g], [1, k - alt(i) * 0.78, k + alt(i) * 0.2]]) { const d = B[j] - A[j]; if (Math.abs(d) < 1e-9) { if (A[j] < lo || A[j] > hi) return false; } else { const x = (lo - A[j]) / d, y = (hi - A[j]) / d; t0 = Math.max(t0, Math.min(x, y)); t1 = Math.min(t1, Math.max(x, y)); } } return t0 < t1; }); });
    let libre = true; const entra = o => (!libre || !pisa(o)) && lin.every((s, i) => { const g = D.d.ancho(s, alt(i), !i) / 2, k = i ? tam * (0.55 + i * 0.95) : -tam * 0.45; return [-g, 0, g].every(a => [k - tam * 0.7, k].every(b => dentro([o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b]))); }), cabe = () => entra([c[0] + fuera[0], c[1] + fuera[1]]); limpio = entra;
    const halla = () => [0, ...(p.centro ? [1.6, -1.6] : []), 3.2, -3.2, 4.5, -4.5, 6, -6, 8, -8].some(k => [0, 12, -12, 24, -24, 40, -40, 60, -60, 85, -85, 110, -110].some(d => { fuera = [u[0] * d + v[0] * k * tam, u[1] * d + v[1] * k * tam]; return cabe(); }));
    const t0 = tam; while (!halla() && tam > Math.min(t0, tira ? 2.6 : 3)) tam *= 0.92; if (!cabe()) { libre = false; tam = t0; }
    while (!halla() && tam > 2.6) tam *= 0.92;
    if (tam <= 2.6 && !cabe()) fuera = [0, 0];
  }
  // el rótulo se corre a lo largo del hilo para caer completo en una sola hoja
  const n = [-Math.sin(an), Math.cos(an)], ancho = () => Math.max(...lin.map((s, i) => D.d.ancho(s, alt(i), !i))) / 2 + 2; let lg = ancho(); const en = k => [h0[0] + (h1[0] - h0[0]) * k, h0[1] + (h1[1] - h0[1]) * k], junto = q => { const e = [-lg, lg].flatMap(a => [-tam * 1.5, tam * 3].map(b => [q[0] + Math.cos(an) * a + n[0] * b, q[1] + Math.sin(an) * a + n[1] * b])); return [0, 1].every(j => { const v = e.map(z => Math.floor(z[j] / cel[j])); return v.every(x => x === v[0]); }); };
  let m = p.centro ? mv(p.centro) : en(0.5); 
  // completo en una hoja, sin pisar nada: primero sobre la flecha, luego a un lado y, si hace falta, un poco más chico
  const enHoja = q => junto([q[0] + fuera[0], q[1] + fuera[1]]) && limpio([q[0] + fuera[0], q[1] + fuera[1]]);
  if (cel && !enHoja(m)) { const c0 = m, punto = d => p.centro ? [c0[0] + Math.cos(an) * d * 250, c0[1] + Math.sin(an) * d * 250] : en(0.5 + d); const t0 = tam, f0 = fuera; busca: for (const z of tira ? [1] : [1, 0.85, 0.7]) { if (t0 * z < 2.8 && z < 1) break; tam = t0 * z; lg = ancho(); for (const [k, f] of [[0, f0], ...[0, 14, -14, 25, -25, 45, -45, 65, -65, 85, -85, 110, -110].map(k => [k, [0, 0]])]) for (const d of [0, 0.06, -0.06, 0.12, -0.12, 0.18, -0.18, 0.24, -0.24, 0.3, -0.3, 0.38, -0.38, 0.46, -0.46, 0.56, -0.56]) { const e = punto(d), q = [e[0] + n[0] * k, e[1] + n[1] * k]; fuera = f; if (enHoja(q)) { m = q; break busca; } } tam = t0; fuera = f0; lg = ancho(); } }
  m = [m[0] + fuera[0], m[1] + fuera[1]]; lin.forEach((s, i) => { const k = i === 0 ? -Math.max(tam * 0.45, 1.8) : tam * (0.55 + i * 0.95); D.texto(s, m[0] + n[0] * k, m[1] + n[1] * k, alt(i), { negrita: !i, centro: true, ang: an }); });
  if (!tira && !p.centro) { // el renglón de alargar no cruza el rótulo
    const y0 = l.g ? m[0] : m[1], hechos = [], pants = p.lados.some(z => z.n === 'entrepierna'), alto = lg + 7;
    for (const s of dondeAlargar(p)) { const [a, b] = M(s), c = l.g ? a[0] : a[1]; if (hechos.length >= (pants ? 2 : 1) || Math.abs(c - y0) < alto || hechos.some(h => Math.abs(h - c) < 60)) continue; hechos.push(c); for (const d of [0, 2.5]) D.linea(M(s.map(q => [q[0], q[1] + d])), { g: 0.25, gris: 0.3 }); const e = mv([(s[0][0] + s[1][0]) / 2, s[0][1] - 1.6]); D.texto(T.t('alargar'), e[0], e[1], Math.min(3.2, (s[1][0] - s[0][0]) / 14), { centro: true, ang: l.g ? Math.PI / 2 : 0 }); }
  }
  if (p.doblez) {
    const d0 = p.lados.find(k => k.n === 'doblez').p, ab = p.marcas.find(k => k.t === 'corteTapeta'), y1 = ab && Math.max(...ab.p.map(q => q[1])) + 20, d = ab ? (d0[0][1] < d0.at(-1)[1] ? [[0, y1], d0.at(-1)] : [d0[0], [0, y1]]) : d0 /* la abertura del frente queda libre */, a = mv(d[0]), b = mv(d[d.length - 1]), A = Math.atan2(b[1] - a[1], b[0] - a[0]), c = caja(M(p.corte)), cen = [(c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2];
    const mm = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let N = [-Math.sin(A), Math.cos(A)]; if ((cen[0] - mm[0]) * N[0] + (cen[1] - mm[1]) * N[1] < 0) N = [-N[0], -N[1]];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [Math.cos(A), Math.sin(A)], en = (t, k) => [a[0] + u[0] * t + N[0] * k, a[1] + u[1] * t + N[1] * k], q = Math.min(18, L * 0.15);
    D.linea([en(q, 0.5), en(q, 6), en(L - q, 6), en(L - q, 0.5)], { g: 0.5 }); fle(en(q, 6), en(q, 0.5)); fle(en(L - q, 6), en(L - q, 0.5));
    const flip = Math.abs(A) > Math.PI / 2 + 0.01 ? A + Math.PI : A, t = Math.min(4, L / 14), sg = (-Math.sin(flip)) * N[0] + Math.cos(flip) * N[1] > 0;
    for (const z of L > 380 ? [0.22, 0.78] : [0.5]) { const e = en(L * z, sg ? 7.5 + t * 0.8 : 7.5); D.texto(T.t('doblezTela'), e[0], e[1], t, { centro: true, ang: flip }); }
  }
}
const sinNombre = d => d.nombre && d.titulo.includes(d.nombre) && d.info.startsWith(d.nombre + ' · ') ? d.info.slice(d.nombre.length + 3) : d.info; // el título ya lleva el nombre
const nuevaPagina = (doc, papel) => { const [W, H] = PAPEL[papel], D = doc.dibujo(); D.guardar().matriz(PT, 0, 0, -PT, 0, H * PT); return { W, H, D }; };
const cerrar = (doc, g, formas) => { g.D.volver(); doc.pagina(g.W * PT, g.H * PT, g.D, formas); };

export function pdfPrueba(papel, T, letras, un = 'cm') {
  const doc = new PDF({ letras }), g = nuevaPagina(doc, papel), D = g.D, x = MARGEN + 12, y = MARGEN + 38, [w, h] = PRUEBA[un], paso = un === 'in' ? 25.4 : 10, may = un === 'in' ? 1 : 5;
  D.texto(T.t('hojaPrueba'), MARGEN, MARGEN + 9, 9, { negrita: true }); D.texto(T.t('hojaPruebaSub'), MARGEN, MARGEN + 18, 4.2);
  const reg = (a, b, r, vert) => { D.linea([a, b], { g: 0.5 }); for (let i = 0; i <= Math.round(r / paso); i++) { const k = i * paso, l = i === 0 || i === Math.round(r / paso) ? 9 : i % may ? 3 : 5; D.linea(vert ? [[a[0], a[1] + k], [a[0] + l, a[1] + k]] : [[a[0] + k, a[1]], [a[0] + k, a[1] + l]], { g: l === 9 ? 0.7 : 0.3 }); } };
  reg([x, y], [x + w, y], w, false); reg([x, y], [x, y + h], h, true);
  D.texto('1', x + w / 2, y - 3, 11, { negrita: true, centro: true }); D.texto('2', x - 7, y + h / 2, 11, { negrita: true, centro: true });
  let yy = y + 32; for (const s of [T.t('prueba1'), T.t('prueba2'), T.t('prueba3')]) for (const r of partir(doc, s, 5, w - 30)) { D.texto(r, x + 20, yy, 5); yy += 8; }
  cerrar(doc, g, []); return doc.salida();
}
export function partir(doc, s, t, ancho) { if (s.includes('\n')) return s.split('\n').flatMap(x => partir(doc, x, t, ancho)); const r = []; let a = ''; for (const p of s.split(' ')) { const k = a ? a + ' ' + p : p; if (a && doc.ancho(k, t) > ancho) { r.push(a); a = p; } else a = k; } if (a) r.push(a); return r; }

// La letra se achica hasta donde todavía se lee en la mesa (3.6 mm); si aun así no cabe, sigue en otra hoja
function escribir(doc, g, bloques, y, A, numerados, otra) {
  let { D } = g; const alto = z => bloques.reduce((h, [, ls]) => h + z * 2.7 + ls.reduce((q, x) => q + partir(doc, x, z, A - 5).length * z * 1.4 + (numerados ? z * 0.35 : 0), 0), 0), z = [4.6, 4.3, 4, 3.8, 3.6, 3.45].find(z => y + alto(z) <= g.H - MARGEN) || 3.9, cabe = h => { if (y + h > g.H - MARGEN) { g = otra(g); D = g.D; y = MARGEN + 18; } };
  for (const [tit, ls] of bloques) {
    cabe(z * 5); D.texto(tit, MARGEN, y, z * 1.25, { negrita: true }); y += z * 1.7;
    for (const x of ls) { cabe((partir(doc, x, z, A - 5).length - 1) * z * 1.4 + 2); if (!numerados) D.texto('-', MARGEN, y, z); for (const l of partir(doc, x, z, A - 5)) { D.texto(l, MARGEN + (numerados ? 0 : 4), y, z); y += z * 1.4; } if (numerados) y += z * 0.35; } y += z;
  }
  g.y = y; return g;
}
// Medidas de la prenda cosida: una fila por medida; con una sola talla queda una columna en blanco para anotar lo que salió
function tabla(g, c, A, otra, doc, y, x0 = MARGEN) {
  const z = 4, h = 6.8, n = c.cab.length - 1, w0 = Math.max(A - n * (n < 3 ? (A < 150 ? 32 : 40) : A < 160 ? 30 : 32), A * 0.36), w = (A - w0) / n, nota = partir(doc, c.nota, 3.8, A), alto = 9 + nota.length * 5.2 + h * (c.filas.length + 1);
  if (y + alto > g.H - MARGEN) { if (!otra) return null; g = otra(g); y = MARGEN + 18; } const { D } = g;
  D.texto(c.tit, x0, y, z * 1.25, { negrita: true }); y += 6.5; for (const l of nota) { D.texto(l, x0, y, 3.8); y += 5.2; }
  const y0 = y - 1; [c.cab, ...c.filas].forEach((f, i) => { y += h; f.forEach((x, j) => x && D.texto(x, j ? x0 + w0 + (j - 0.5) * w : x0 + 1.5, y - 3.2, z * Math.min(1, ((j ? w : w0) - 2.5) / Math.max(1, doc.ancho(x, z, !i))), { negrita: !i, centro: j > 0 })); D.linea([[x0, y - 1], [x0 + A, y - 1]], { g: i ? 0.2 : 0.5 }); });
  for (let j = 0; j <= n; j++) D.linea([[x0 + w0 + j * w, y0], [x0 + w0 + j * w, y - 1]], { g: 0.2 });
  g.y = y; return g;
}
// Las piezas sobre la tela doblada, a escala; el doblez va con línea gruesa y la orilla con rayitas
function dibujarTela(D, E, x, y, k) {
  const P = p => p.map(q => [x + q[0] * k, y + q[1] * k]);
  for (const l of E.lin) D.linea(P(l.p), l.t === 'pieza' ? { g: 0.4, relleno: 0.9, cerrar: true } : l.t === 'doblez' ? { g: 1.6 } : l.t === 'doblezF' ? { g: 0.4 } : l.t === 'orilla' ? { g: 0.4, tr: [2, 1.5] } : { g: 0.2, gris: 0.6, cerrar: true });
  for (const c of E.cotas || []) D.texto(c.txt, x + c.x * k + 1, y + c.y * k + 4, 3);
  for (const n of E.num) D.texto(String(n.n), x + (n.fuera || n.x) * k, y + n.y * k + 1.2, Math.max(2.2, Math.min(4, n.f * k * 1.6)), { negrita: true, centro: true });
}
// datos: {titulo, sub, info, bloques, tela}
export function pdfMolde(r, papel, s, T, datos, letras) {
  const doc = new PDF({ letras }), R = repartir(r.piezas, papel, s), n = R.hojas.length; let guia = 0;
  { // Portada: mapa, medidas y piezas que se cortan con regla
    let nG = 1, control = datos.control; const otra = x => { cerrar(doc, x, []); const q = nuevaPagina(doc, papel); q.D.texto(`${datos.titulo} · ${++nG}`, MARGEN, MARGEN + 8, 6, { negrita: true }); return q; };
    let g = nuevaPagina(doc, papel); const D = g.D; let y = MARGEN + 9; const A = g.W - 2 * MARGEN;
    D.texto(datos.titulo, MARGEN, y, 9, { negrita: true }); y += 8;
    for (const l of partir(doc, datos.sub, 4.2, A)) { D.texto(l, MARGEN, y, 4.2); y += 6; }
    if (n) {
      y += 3; const k = Math.min(1 / 4, A * 0.55 / R.w, 88 / R.h), x0 = MARGEN; const tope = y;
      for (const c of R.hojas) { const X = x0 + c[1] * R.tw * k, Y = y + c[0] * R.th * k; D.linea([[X, Y], [X + R.tw * k, Y], [X + R.tw * k, Y + R.th * k], [X, Y + R.th * k]], { g: 0.4, gris: 0.45, cerrar: true }); }
      for (const l of R.lugares) D.linea(l.p.corte.map(mover(l)).map(q => [x0 + q[0] * k, y + q[1] * k]), { g: 0.8, cerrar: true });
      for (const c of R.hojas) { const X = x0 + (c[1] + 0.5) * R.tw * k, Y = y + (c[0] + 0.5) * R.th * k, t = Math.min(6, R.tw * k * 0.3), a = t * 0.85, b = t * 0.62; D.linea([[X - a, Y - b], [X + a, Y - b], [X + a, Y + b], [X - a, Y + b]], { g: 0, relleno: 1 }); D.texto(nombreHoja(c), X, Y + t * 0.35, t, { negrita: true, centro: true }); }
      let yy = y + 4; const xt = x0 + R.C * R.tw * k + 8;
      for (const t of R.hojas.length > 1 ? [T.t('pegar1'), T.t('pegar2'), T.t('pegar3')] : []) { for (const l of partir(doc, t, 4, MARGEN + A - xt)) { D.texto(l, xt, yy, 4); yy += 5.6; } yy += 2; }
      const xl = MARGEN + A - xt; if (control && (xl > (control.cab.length < 4 ? 105 : 24 + 30 * control.cab.length)) && tabla(g, control, xl, null, doc, yy + 4, xt)) { yy = g.y; control = null; } // junto al mapa casi siempre sobra lugar
      // comprobación de 10 cm ya corregida
      yy += 4; const c10 = 100 / s[0]; const xc = MARGEN + A - c10; y = Math.max(tope + R.F * R.th * k, yy) + 12;
      D.linea([[MARGEN, y], [MARGEN + c10, y]], { g: 0.6 }).linea([[MARGEN, y - 4], [MARGEN, y + 4]], { g: 0.6 }).linea([[MARGEN + c10, y - 4], [MARGEN + c10, y + 4]], { g: 0.6 }); D.texto(T.t('diez'), MARGEN + c10 + 4, y + 1.5, 4); y += 9; D.texto(T.t('al100'), MARGEN, y, 4.4, { negrita: true }); y += 9;
      if (datos.tallas) { leyenda(D, datos.tallas, MARGEN, y, A); y += 12; }
    } else y += 5;
    // Primera hoja: medidas, armado y piezas de regla. Segunda: cómo va en la tela y los pasos, con letra que se lee en la mesa.
    const sep = n && datos.tela ? datos.bloques.length - 2 : datos.bloques.length; g = escribir(doc, g, datos.bloques.slice(0, sep), y, A, false, otra); if (control && n && datos.tela && tabla(g, control, A, null, doc, g.y + 4)) control = null; // si cabe, en la primera hoja
    if (!(n && datos.tela)) cerrar(doc, control ? tabla(g, control, A, otra, doc, g.y + 4) : g, []);
    if (n && datos.tela) {
      const q = otra(g), E = datos.tela, [an, ps] = datos.bloques.slice(sep), y = MARGEN + 14;
      const k = Math.min(A * 0.52 / E.W, (ps[1].length > 9 ? 66 : 92) / E.H), ancho = E.W * k; dibujarTela(q.D, E, MARGEN + 2, y, k, T); const xt = MARGEN + ancho + 9; let yy = y + 4;
      q.D.texto(an[0], xt, yy, 5, { negrita: true }); yy += 7; for (const x of an[1]) { for (const l of partir(doc, x, 3.8, MARGEN + A - xt)) { q.D.texto(l, xt, yy, 3.8); yy += 5.1; } yy += 1.6; }
      const ley = [...E.ley, ...E.otras].map(x => `${x.n}\u00a0${x.txt.replace(/ /g, '\u00a0')}`); // muchas piezas: van seguidas, para que los pasos quepan en la misma hoja
      (ley.length > 7 ? partir(doc, ley.join('   '), 3.8, MARGEN + A - xt) : ley).forEach(x => { q.D.texto(x.replace(/\u00a0/g, ' '), xt, yy, 3.8); yy += 5.1; });
      const u = escribir(doc, q, [[ps[0], ps[1].map((x, i) => `${i + 1}. ${x}`)]], Math.max(y + E.H * k, yy) + 9, A, true, otra); cerrar(doc, control ? tabla(u, control, A, otra, doc, u.y + 4) : u, []);
    }
    guia = nG;
  }
  if (n) {
    const F = doc.dibujo(); R.lugares.forEach(l => dibujarPieza(F, l, T, datos, [R.tw, R.th], [r.piezas.indexOf(l.p) + 1, r.piezas.length + (datos.total || 0)]));
    const X = doc.forma(F, -5, -5, R.w + 5, R.h + 5);
    R.hojas.forEach((c, i) => {
      const g = nuevaPagina(doc, papel), D = g.D, ex = 1 / s[0], ey = 1 / s[1], hay = (f, k) => R.hojas.some(q => q[0] === f && q[1] === k);
      const [f, k] = c, ox = k * R.tw, oy = f * R.th;
      D.guardar().recorte(MARGEN, MARGEN, R.uw * ex, R.uh * ey).matriz(ex, 0, 0, ey, MARGEN - ox * ex, MARGEN - oy * ey);
      const der = hay(f, k + 1), aba = hay(f + 1, k), x1 = ox + R.tw, y1 = oy + R.th;
      // franja para pegar
      if (der) D.linea([[x1, oy], [x1 + TRASLAPE, oy], [x1 + TRASLAPE, y1], [x1, y1]], { g: 0, relleno: 0.9 });
      if (aba) D.linea([[ox, y1], [x1, y1], [x1, y1 + TRASLAPE], [ox, y1 + TRASLAPE]], { g: 0, relleno: 0.9 });
      // rombos debajo del dibujo, para no tapar la línea de corte
      const rom = (x, y) => D.linea([[x - 4, y], [x, y - 4], [x + 4, y], [x, y + 4]], { g: 0.4, relleno: 0.55 });
      if (der) rom(x1, oy + R.th / 2); if (hay(f, k - 1)) rom(ox, oy + R.th / 2); if (aba) rom(ox + R.tw / 2, y1); if (hay(f - 1, k)) rom(ox + R.tw / 2, oy);
      D.op(`/X${X} Do`);
      D.linea([[ox, oy], [x1, oy], [x1, y1], [ox, y1]], { g: 0.25, gris: 0.5, cerrar: true });
      D.volver();
      D.texto(nombreHoja(c), MARGEN + 3, MARGEN + 11, 9, { negrita: true, gris: 0.5 });
      D.texto(`${datos.titulo}${datos.info && datos.info !== datos.nombre ? ' · ' + sinNombre(datos) : ''} · ${i + 1}/${n}`, MARGEN + 19, MARGEN + 5, 3, { gris: 0.5 });
      cerrar(doc, g, [X]);
    });
  }
  return { bytes: doc.salida(), hojas: n, guia, total: n + guia, plan: R };
}
// Pliego único a tamaño real, para plotter o centro de copiado
export function pdfPliego(r, T, datos, letras, ancho = 900) {
  const doc = new PDF({ letras }); let l = null, tam = 0;
  for (let g = 0; g < 1 << Math.min(r.piezas.length, 10); g++) { const e = estantes(r.piezas, ancho - 40, g); if (!e) continue; const h = Math.max(...e.map(o => o.y + o.h)); if (!l || h < tam) { l = e; tam = h; } }
  if (!l) return null;
  // Al pie va lo que hace falta para usar la hoja sola: medidas, costura, piezas que se cortan con regla y tela
  const E = datos.tela, kt = E ? Math.min(230 / E.W, 230 / E.H) : 0, at = ancho - 60 - (E ? E.W * kt + 20 : 0), ren = [...partir(doc, datos.sub, 5, at), ...(datos.pie || []).flatMap(x => partir(doc, x, 5, at))], W = ancho, H = tam + 92 + Math.max(ren.length * 7.5, E ? E.H * kt + 12 + E.ley.length * 7 : 0), D = doc.dibujo(); D.guardar().matriz(PT, 0, 0, -PT, 20 * PT, (H - 52) * PT); ren.forEach((x, i) => D.texto(x, 0, tam + 14 + i * 7.5, 5));
  if (E) { dibujarTela(D, E, at + 20, tam + 10, kt); E.ley.forEach((z, i) => D.texto(`${z.n}  ${z.txt}`, at + 20, tam + 20 + E.H * kt + i * 7, 5)); }
  D.texto(`${T.t('al100')}  ${T.t('hojaDe').replace('{a}', Math.round(W / 10)).replace('{b}', Math.round(H / 10))}`, 0, -30, 7, { negrita: true }); D.linea([[-12, 0], [-12, 100]], { g: 0.6 }).linea([[-15, 0], [-9, 0]], { g: 0.6 }).linea([[-15, 100], [-9, 100]], { g: 0.6 }); D.texto('10 cm', -14, 50, 4, { centro: true, ang: -Math.PI / 2 });
  l.forEach(o => dibujarPieza(D, o, T, datos, null, [r.piezas.indexOf(o.p) + 1, r.piezas.length + (datos.total || 0)])); D.linea([[0, -20], [100, -20]], { g: 0.6 }).linea([[0, -24], [0, -16]], { g: 0.6 }).linea([[100, -24], [100, -16]], { g: 0.6 }); D.texto(`${T.t('diez')}  ·  ${datos.titulo}${datos.info && datos.info !== datos.nombre ? ' · ' + sinNombre(datos) : ''}`, 106, -18, 5); if (datos.tallas) leyenda(D, datos.tallas, 330, -8); D.volver();
  doc.pagina(W * PT, H * PT, D); return { bytes: doc.salida(), W, H };
}
