import { orilla } from './geom.js';
import { deForro, rectPieza } from './moldes.js';
// DXF R12 con las capas de ASTM D6673 / AAMA: 1 corte, 2 y 3 esquinas y curvas, 14 costura, 7 hilo, 8 líneas internas, 4 piquetes (sobre la línea de corte), 13 perforaciones, 15 texto.
// Cada pieza y talla va en su propio bloque, abierta (sin doblez), en milímetros y tamaño real, con y hacia arriba.
const plano = s => String(s).normalize('NFD').replace(/[^\x20-\x7e]/g, '').trim();
// Pieza al doblez: se abre en espejo sobre x = 0
export function abrir(pol0) {
  const z = q => Math.abs(q[0]) < 0.05, pol = pol0.filter((q, i) => !(z(q) && z(pol0.at(i - 1)) && z(pol0[(i + 1) % pol0.length]))), n = pol.length; let m = -1, L = 0;
  for (let i = 0; i < n; i++) { const a = pol[i], b = pol[(i + 1) % n], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (Math.abs(a[0]) < 0.05 && Math.abs(b[0]) < 0.05 && d > L) { m = i; L = d; } }
  if (m < 0) return pol0;
  const g = [...pol.slice(m + 1), ...pol.slice(0, m + 1)]; return [...g, ...g.slice(1, -1).reverse().map(([x, y]) => [-x, y])];
}
// las dos orillas de cada pinza llevan piquete en el corte
const bocas = p => p.marcas.filter(k => k.t === 'pinza').flatMap(k => [k.p[0], k.p[2]].map(q => alCorte(p.corte, k.p[1], q) || q));
const centros = p => { const y = p.corte.filter(q => Math.abs(q[0]) < 0.05).map(q => q[1]); return y.length ? [[0, Math.min(...y)], [0, Math.max(...y)]] : []; }; // al abrir una pieza, el doblez queda marcado arriba y abajo
// la perforación va 1 cm antes de la punta, para que el hoyo quede dentro de la pinza
const dentro = ([a, z, b]) => { const m = [(a[0] + b[0]) / 2 - z[0], (a[1] + b[1]) / 2 - z[1]], l = Math.hypot(...m) || 1; return [z[0] + m[0] / l * 10, z[1] + m[1] / l * 10]; };
// El piquete de una pinza va donde su línea de coser, alargada, llega al corte: así los dos casan al doblarla
const alCorte = (P, z, q) => { const d = [q[0] - z[0], q[1] - z[1]]; let m = null; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], e = [b[0] - a[0], b[1] - a[1]], k = d[0] * e[1] - d[1] * e[0]; if (Math.abs(k) < 1e-9) continue; const t = ((a[0] - z[0]) * e[1] - (a[1] - z[1]) * e[0]) / k, u = ((a[0] - z[0]) * d[1] - (a[1] - z[1]) * d[0]) / k; if (t > 0.99 && u >= 0 && u <= 1 && (!m || t < m.t)) m = { t, q: [z[0] + d[0] * t, z[1] + d[1] * t] }; } return m && m.t < 1.6 ? m.q : null; };
const f = n => n.toFixed(3);
const poli = (p, capa, cerrada) => [0, 'POLYLINE', 8, capa, 66, 1, 70, cerrada ? 1 : 0, 10, '0.0', 20, '0.0', 30, '0.0', ...p.flatMap(q => [0, 'VERTEX', 8, capa, 10, f(q[0]), 20, f(-q[1]), 30, '0.0']), 0, 'SEQEND', 8, capa];
const texto = (s, x, y, capa = 15, h = 8) => [0, 'TEXT', 8, capa, 10, f(x), 20, f(-y), 30, '0.0', 40, h, 1, plano(s)];
const punto = (q, capa) => [0, 'POINT', 8, capa, 10, f(q[0]), 20, f(-q[1]), 30, '0.0'];
// tallas: [{ talla, r }]; nombre(id) da el nombre de la pieza en letras simples
// Mismo número de puntos en todas las tallas: se juntan las posiciones de los puntos de cada tramo entre esquinas. Se agregan puntos sobre la línea, así que la forma no cambia.
const giro = (P, i) => { const A = P.at(i - 1), q = P[i], B = P[(i + 1) % P.length]; return Math.abs(((Math.atan2(B[1] - q[1], B[0] - q[0]) - Math.atan2(q[1] - A[1], q[0] - A[0])) * 180 / Math.PI + 540) % 360 - 180); };
const tramos = (P, g) => { const E = P.map((_, i) => i).filter(i => giro(P, i) > g); return E.map((i, k) => { const j = E[(k + 1) % E.length]; return j > i ? P.slice(i, j + 1) : [...P.slice(i), ...P.slice(0, j + 1)]; }); };
export function parejas(contornos) {
  let S, n = 0; for (const g of [20, 26, 34, 42, 14]) { S = contornos.map(P => tramos(P, g)); if (S.every(s => s.length === S[0].length)) { n = S[0].length; break; } } if (!n) return null; // una esquina de casi 20° en una talla y en otra no: se prueba con otro ángulo
  const sale = contornos.map(() => []), esq = [];
  for (let k = 0; k < n; k++) {
    const pos = S.map(s => { let a = 0; const r = s[k].map((q, i) => i ? a += Math.hypot(q[0] - s[k][i - 1][0], q[1] - s[k][i - 1][1]) : 0); return r.map(x => x / (a || 1)); }), todas = []; for (const u of pos.flat().sort((a, b) => a - b)) if (!todas.length || u - todas.at(-1) > 1e-6) todas.push(u); if (todas.at(-1) > 1 - 1e-6) todas.pop();
    S.forEach((s, j) => { let i = 1; for (const u of todas) { while (i < pos[j].length - 1 && pos[j][i] < u - 1e-9) i++; const a = pos[j][i - 1], b = pos[j][i], z = b > a ? Math.min(1, Math.max(0, (u - a) / (b - a))) : 0; sale[j].push([0, 1].map(c => s[k][i - 1][c] + (s[k][i][c] - s[k][i - 1][c]) * z)); } });
    todas.forEach((_, i) => esq.push(!i));
  }
  return { sale, esq };
}
const FUSION = /^(cuello|punoCamisa|pretina|vistaEscote|vistaEscoteAtras|vistaBragueta)$/; // piezas que además se cortan una vez en entretela
export function dxf(tallas, nombre, estilo, base = tallas[0].talla, de = '', es = false, fecha = '', notas = []) { // de: la persona, para no confundir dos archivos
  if (!tallas.some(x => x.talla === base || x.talla === base + '*')) base = tallas[0].talla;
  const bloques = [], sitio = [], usados = new Set(); let y0 = 0;
  const limpio = s => '_' + plano(s).replace(/[^A-Za-z0-9]+/g, '_').replace(/_+$/, '').toUpperCase(), quien = de ? limpio(de).slice(0, 9) : '', sufijo = Math.max(...tallas.map(x => limpio(x.talla).length)) + quien.length;
  // R12 admite 31 letras por nombre de bloque; el recorte es el mismo en todas las tallas
  const unico = (a, b) => { let n = a.slice(0, 29 - sufijo).replace(/_+$/, '') + b; for (let i = 2; usados.has(n); i++) n = a.slice(0, 29 - sufijo).replace(/_+$/, '') + i + b; usados.add(n); return n; };
  const listas = tallas.map(({ r }) => [...r.piezas.flatMap(p => p.yForro ? [p, { ...p, forro: true }] : [p]).map(p => { const e = a => p.doblez ? abrir(a) : a, esp = a => a.map(([x, y]) => [-x, y]); return { id: p.id, forro: p.forro, copias: p.copias, abierta: p.doblez, par: p.copias === 2 && (!p.doblez || p.marcas.some(k => k.solo)), corte: e(p.corte), costura: e(p.costura), hilo: p.hilo, marcas: p.marcas.flatMap(k => p.doblez && !k.solo ? [k, { ...k, p: esp(k.p) }] : [k]), piq: (z => p.doblez ? [...z, ...esp(z).filter(q => Math.abs(q[0]) > 0.05)] : z)([...p.piquetes, ...bocas(p), ...(p.doblez ? centros(p) : [])]) }; }),
      ...r.rects.flatMap(q => { if (!q.panos) return [q]; let va = 0; return q.panos.map((w, i) => { const x = { ...q, id: `${q.id}-${i + 1}`, w, va, pal: 1, orillas: { ...(i ? {} : { izq: r.pal.orilla }), ...(i < q.panos.length - 1 ? {} : { der: r.pal.orilla }) } }; va += w - 2 * r.mc; return x; }); }).map(q => { const z = rectPieza(q, r.mc), m = Math.min(r.mc, q.h / 4), n = q.pal ? r.pal.n : 0; /* los paños salen por separado, como caben en la tela */ return { id: q.id, copias: q.copias, abierta: true, elastica: q.nota === 'elastica' && q.aparte, corte: z.corte, costura: z.costura, hilo: z.hilo, marcas: [...z.marcas, ...Array.from({ length: n }, (_, i) => [r.pal.orilla + i * r.pal.paso + r.pal.vis, r.pal.orilla + (i + 1) * r.pal.paso]).flat().map(x => x - (q.va || 0)).filter(x => x > m && x < q.w - m).map(x => ({ t: 'raya', p: [[x, m], [x, q.h - m]] }))], piq: z.piquetes }; })]);
  // las tallas de una misma pieza llevan los mismos puntos y las mismas esquinas, para escalar entre ellas
  listas[0].forEach((p, i) => { const k = listas.map(l => l.find(x => x.id === p.id && x.forro === p.forro)), j = k.every(Boolean) && parejas(k.map(x => x.corte)); if (j) k.forEach((x, n) => { x.corte = j.sale[n]; x.esq = j.esq; }); });
  const forroTxt = es ? ' forro' : ' lining', cortos = {}, corto = p => cortos[p.id + (p.forro ? 1 : 0)] ??= (() => { const w = plano(nombre(p.id) + (p.forro ? forroTxt : '')).toUpperCase().split(/[^A-Z0-9]+/).filter(x => x && !/^(DE|DEL|LA|EL|LOS|LAS|PARA|THE|OF|FOR)$/.test(x)), a = z => w.map(x => x.slice(0, z)).join('_'); let z = 12; while (z > 3 && a(z).length > 16) z--; let s = a(z).slice(0, 16), n = 2; const u = s; while (Object.values(cortos).includes(s)) s = u.slice(0, 15) + n++; return s; })();
  for (const [k, { talla, r }] of tallas.entries()) {
    let x0 = 0, alto = 0; const piezas = listas[k];
    for (const p of piezas) {
      const xs = p.corte.map(q => q[0]), ys = p.corte.map(q => q[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys), n = unico(corto(p), limpio(talla) + quien), [h] = p.hilo, corteDe = q => { const e = orilla(p.corte, q); return [e[0], e[1]]; };
      bloques.push([0, 'BLOCK', 8, 0, 2, n, 70, 0, 10, '0.0', 20, '0.0', 30, '0.0', 3, n, ...poli(p.corte, 1, true), ...p.corte.flatMap((q, i) => punto(q, (p.esq ? p.esq[i] : giro(p.corte, i) > 20) ? 2 : 3)), ...(r.mc ? poli(p.costura, 14, true) : []), ...[0, 'LINE', 8, 7, 10, f(p.hilo[0][0]), 20, f(-p.hilo[0][1]), 30, '0.0', 11, f(p.hilo[1][0]), 21, f(-p.hilo[1][1]), 31, '0.0'],
        ...p.marcas.flatMap(k => k.t === 'boton' ? punto(k.p[0], 13) : [...poli(k.p, 8, k.t === 'bolsa'), ...(k.t === 'pinza' ? punto(dentro(k.p), 13) : [])]), ...p.piq.map(corteDe).filter((q, i, a) => !a.slice(0, i).some(z => Math.hypot(z[0] - q[0], z[1] - q[1]) < 3)).flatMap(q => punto(q, 4)), ...p.marcas.filter(z => z.t === 'abertura').slice(0, 1).flatMap(z => texto(`SLIT ${Math.round(Math.abs(z.p[1][1] - z.p[0][1]))} MM`, z.p[0][0] + 4, z.p[0][1] + 12)),
        ...[`Piece Name: ${corto(p)}`, `Description: ${nombre(p.id)}${p.forro ? forroTxt : ''}`, `Size: ${talla}`, `Quantity: ${p.par ? '1,1' : p.copias}`, `Material: ${p.forro || p.id === 'forroDelantero' ? 'LINING' : deForro(p) ? 'POCKETING' : p.elastica ? 'RIB' : 'SHELL'}`, ...(p.par ? ['Annotation: 1 LEFT + 1 RIGHT'] : []), `Annotation: ${r.mc ? `SEAM ${r.mc} MM INCLUDED` : 'NET, NO SEAM ALLOWANCE'}`, ...(FUSION.test(p.id) ? ['Annotation: + 1 FUSIBLE'] : [])].flatMap((s, i) => texto(s, h[0] + 6, h[1] + 12 + i * 12)), 0, 'ENDBLK', 8, 0]);
      sitio.push([0, 'INSERT', 8, 1, 2, n, 10, f(x0 - a), 20, f(y0 + c), 30, '0.0']); x0 += b - a + 30; alto = Math.max(alto, d - c);
    }
    y0 -= alto + 60;
  }
  const capas = [['0', 7], ['1', 7], ['2', 7], ['3', 7], ['4', 3], ['7', 5], ['8', 6], ['13', 2], ['14', 1], ['15', 8]];
  const g = [0, 'SECTION', 2, 'HEADER', 9, '$ACADVER', 1, 'AC1009', 0, 'ENDSEC', 0, 'SECTION', 2, 'TABLES', 0, 'TABLE', 2, 'LTYPE', 70, 1, 0, 'LTYPE', 2, 'CONTINUOUS', 70, 0, 3, 'Solid line', 72, 65, 73, 0, 40, '0.0', 0, 'ENDTAB', 0, 'TABLE', 2, 'LAYER', 70, capas.length, ...capas.flatMap(([n, c]) => [0, 'LAYER', 2, n, 70, 0, 62, c, 6, 'CONTINUOUS']), 0, 'ENDTAB', 0, 'ENDSEC', 0, 'SECTION', 2, 'BLOCKS', ...bloques.flat(), 0, 'ENDSEC', 0, 'SECTION', 2, 'ENTITIES', ...sitio.flat(),
    ...['ASTM/D6673', 'Units: METRIC', `Style Name: ${estilo}${de ? ' ' + de : ''}`, `Sample Size: ${base}`, 'Author: Molde Cabal', ...(fecha ? [`Creation Date: ${fecha}`] : []), ...notas.map(x => `Annotation: ${x}`)].flatMap((s, i) => texto(s, 0, -30 - i * 14, 1, 10)), 0, 'ENDSEC', 0, 'EOF'];
  const L = []; for (let i = 0; i < g.length; i += 2) L.push(String(g[i]).padStart(3), String(g[i + 1])); return new TextEncoder().encode(L.join('\r\n') + '\r\n');
}
