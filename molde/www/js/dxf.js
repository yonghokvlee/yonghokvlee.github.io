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
const bocas = p => p.marcas.filter(k => k.t === 'pinza').flatMap(k => [k.p[0], k.p[2]]);
// la perforación va 1 cm antes de la punta, para que el hoyo quede dentro de la pinza
const dentro = ([a, z, b]) => { const m = [(a[0] + b[0]) / 2 - z[0], (a[1] + b[1]) / 2 - z[1]], l = Math.hypot(...m) || 1; return [z[0] + m[0] / l * 10, z[1] + m[1] / l * 10]; };
const f = n => n.toFixed(3);
const poli = (p, capa, cerrada) => [0, 'POLYLINE', 8, capa, 66, 1, 70, cerrada ? 1 : 0, 10, '0.0', 20, '0.0', 30, '0.0', ...p.flatMap(q => [0, 'VERTEX', 8, capa, 10, f(q[0]), 20, f(-q[1]), 30, '0.0']), 0, 'SEQEND', 8, capa];
const texto = (s, x, y, capa = 15, h = 8) => [0, 'TEXT', 8, capa, 10, f(x), 20, f(-y), 30, '0.0', 40, h, 1, plano(s)];
const punto = (q, capa) => [0, 'POINT', 8, capa, 10, f(q[0]), 20, f(-q[1]), 30, '0.0'];
// tallas: [{ talla, r }]; nombre(id) da el nombre de la pieza en letras simples
export function dxf(tallas, nombre, estilo, base = tallas[0].talla, de = '') { // de: la persona, para no confundir dos archivos
  if (!tallas.some(x => x.talla === base || x.talla === base + '*')) base = tallas[0].talla;
  const bloques = [], sitio = [], usados = new Set(); let y0 = 0;
  const limpio = s => '_' + plano(s).replace(/[^A-Za-z0-9]+/g, '_').replace(/_+$/, '').toUpperCase(), quien = de ? limpio(de).slice(0, 9) : '', sufijo = Math.max(...tallas.map(x => limpio(x.talla).length)) + quien.length;
  // R12 admite 31 letras por nombre de bloque; el recorte es el mismo en todas las tallas
  const unico = (a, b) => { let n = a.slice(0, 29 - sufijo).replace(/_+$/, '') + b; for (let i = 2; usados.has(n); i++) n = a.slice(0, 29 - sufijo).replace(/_+$/, '') + i + b; usados.add(n); return n; };
  for (const { talla, r } of tallas) {
    let x0 = 0, alto = 0;
    const piezas = [...r.piezas.map(p => { const e = a => p.doblez ? abrir(a) : a, esp = a => a.map(([x, y]) => [-x, y]); return { id: p.id, copias: p.copias, abierta: p.doblez, corte: e(p.corte), costura: e(p.costura), hilo: p.hilo, marcas: p.marcas.flatMap(k => p.doblez ? [k, { ...k, p: esp(k.p) }] : [k]), piq: (z => p.doblez ? [...z, ...esp(z).filter(q => Math.abs(q[0]) > 0.05)] : z)([...p.piquetes, ...bocas(p)]) }; }),
      ...r.rects.map(q => { const z = rectPieza(q, r.mc), m = Math.min(r.mc, q.h / 4), n = q.id === 'telaPaletones' ? r.pal.n : 0; return { id: q.id, copias: q.copias, abierta: true, elastica: q.nota === 'elastica', corte: z.corte, costura: z.costura, hilo: z.hilo, marcas: [...z.marcas, ...Array.from({ length: n }, (_, i) => [m + i * r.pal.paso + r.pal.vis, m + (i + 1) * r.pal.paso]).flat().map(x => ({ t: 'raya', p: [[x, m], [x, q.h - m]] }))], piq: z.piquetes }; })];
    for (const p of piezas) {
      const xs = p.corte.map(q => q[0]), ys = p.corte.map(q => q[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys), n = unico(plano(nombre(p.id)).replace(/[^A-Za-z0-9]+/g, '_').toUpperCase(), limpio(talla) + quien), [h] = p.hilo, corteDe = q => { const e = orilla(p.corte, q); return [e[0], e[1]]; };
      bloques.push([0, 'BLOCK', 8, 0, 2, n, 70, 0, 10, '0.0', 20, '0.0', 30, '0.0', 3, n, ...poli(p.corte, 1, true), ...p.corte.flatMap((q, i) => { const A = p.corte.at(i - 1), B = p.corte[(i + 1) % p.corte.length], g = Math.abs(((Math.atan2(B[1] - q[1], B[0] - q[0]) - Math.atan2(q[1] - A[1], q[0] - A[0])) * 180 / Math.PI + 540) % 360 - 180); return punto(q, g > 20 ? 2 : 3); }), ...(r.mc ? poli(p.costura, 14, true) : []), ...[0, 'LINE', 8, 7, 10, f(p.hilo[0][0]), 20, f(-p.hilo[0][1]), 30, '0.0', 11, f(p.hilo[1][0]), 21, f(-p.hilo[1][1]), 31, '0.0'],
        ...p.marcas.flatMap(k => k.t === 'boton' ? punto(k.p[0], 13) : [...poli(k.p, 8, k.t === 'bolsa'), ...(k.t === 'pinza' ? punto(dentro(k.p), 13) : [])]), ...p.piq.flatMap(q => punto(corteDe(q), 4)),
        ...[`Piece Name: ${nombre(p.id)}`, `Size: ${talla}`, `Quantity: ${p.copias === 2 && !p.abierta ? '1,1' : p.copias}`, `Material: ${p.id === 'forroDelantero' ? 'LINING' : deForro(p) ? 'POCKETING' : p.elastica ? 'RIB' : 'SHELL'}`, ...(p.copias === 2 && !p.abierta ? ['Annotation: 1 LEFT + 1 RIGHT'] : [])].flatMap((s, i) => texto(s, h[0] + 6, h[1] + 12 + i * 12)), 0, 'ENDBLK', 8, 0]);
      sitio.push([0, 'INSERT', 8, 1, 2, n, 10, f(x0 - a), 20, f(y0 + c), 30, '0.0']); x0 += b - a + 30; alto = Math.max(alto, d - c);
    }
    y0 -= alto + 60;
  }
  const capas = [['0', 7], ['1', 7], ['2', 7], ['3', 7], ['4', 3], ['7', 5], ['8', 6], ['13', 2], ['14', 1], ['15', 8]];
  const g = [0, 'SECTION', 2, 'HEADER', 9, '$ACADVER', 1, 'AC1009', 0, 'ENDSEC', 0, 'SECTION', 2, 'TABLES', 0, 'TABLE', 2, 'LTYPE', 70, 1, 0, 'LTYPE', 2, 'CONTINUOUS', 70, 0, 3, 'Solid line', 72, 65, 73, 0, 40, '0.0', 0, 'ENDTAB', 0, 'TABLE', 2, 'LAYER', 70, capas.length, ...capas.flatMap(([n, c]) => [0, 'LAYER', 2, n, 70, 0, 62, c, 6, 'CONTINUOUS']), 0, 'ENDTAB', 0, 'ENDSEC', 0, 'SECTION', 2, 'BLOCKS', ...bloques.flat(), 0, 'ENDSEC', 0, 'SECTION', 2, 'ENTITIES', ...sitio.flat(),
    ...['ASTM/D6673', 'Units: METRIC', `Style Name: ${estilo}${de ? ' ' + de : ''}`, `Sample Size: ${base}`].flatMap((s, i) => texto(s, 0, -30 - i * 14, 1, 10)), 0, 'ENDSEC', 0, 'EOF'];
  const L = []; for (let i = 0; i < g.length; i += 2) L.push(String(g[i]).padStart(3), String(g[i + 1])); return new TextEncoder().encode(L.join('\r\n') + '\r\n');
}
