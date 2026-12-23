// DXF R12 con las capas de ASTM D6673 / AAMA: 1 corte, 14 costura, 7 hilo, 8 líneas internas, 4 piquetes, 13 botones, 15 texto.
// Cada pieza y talla va en su propio bloque, abierta (sin doblez), en milímetros y tamaño real, con y hacia arriba.
const plano = s => String(s).normalize('NFD').replace(/[^\x20-\x7e]/g, '').trim();
// Pieza al doblez: se abre en espejo sobre x = 0
export function abrir(pol) {
  const n = pol.length; let m = -1, L = 0;
  for (let i = 0; i < n; i++) { const a = pol[i], b = pol[(i + 1) % n], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (Math.abs(a[0]) < 0.05 && Math.abs(b[0]) < 0.05 && d > L) { m = i; L = d; } }
  if (m < 0) return pol;
  const g = [...pol.slice(m + 1), ...pol.slice(0, m + 1)]; return [...g, ...g.slice(1, -1).reverse().map(([x, y]) => [-x, y])];
}
const f = n => n.toFixed(3);
const poli = (p, capa, cerrada) => [0, 'POLYLINE', 8, capa, 66, 1, 70, cerrada ? 1 : 0, 10, '0.0', 20, '0.0', 30, '0.0', ...p.flatMap(q => [0, 'VERTEX', 8, capa, 10, f(q[0]), 20, f(-q[1]), 30, '0.0']), 0, 'SEQEND', 8, capa];
const texto = (s, x, y, capa = 15, h = 8) => [0, 'TEXT', 8, capa, 10, f(x), 20, f(-y), 30, '0.0', 40, h, 1, plano(s)];
const punto = (q, capa) => [0, 'POINT', 8, capa, 10, f(q[0]), 20, f(-q[1]), 30, '0.0'];
// tallas: [{ talla, r }]; nombre(id) da el nombre de la pieza en letras simples
export function dxf(tallas, nombre, estilo, base = tallas[0].talla) {
  const bloques = [], sitio = []; let y0 = 0;
  for (const { talla, r } of tallas) {
    let x0 = 0, alto = 0;
    const piezas = [...r.piezas.map(p => { const e = a => p.doblez ? abrir(a) : a, esp = a => a.map(([x, y]) => [-x, y]); return { id: p.id, copias: p.copias, corte: e(p.corte), costura: e(p.costura), hilo: p.hilo, marcas: p.marcas.flatMap(k => p.doblez ? [k, { ...k, p: esp(k.p) }] : [k]), piq: p.doblez ? [...p.piquetes, ...esp(p.piquetes).filter(q => Math.abs(q[0]) > 0.05)] : p.piquetes }; }),
      ...r.rects.map(q => { const c = [[0, 0], [q.w, 0], [q.w, q.h], [0, q.h]], m = Math.min(r.mc, q.h / 4); return { id: q.id, copias: q.copias, corte: c, costura: [[m, m], [q.w - m, m], [q.w - m, q.h - m], [m, q.h - m]], hilo: [[q.w * 0.1, q.h / 2], [q.w * 0.9, q.h / 2]], marcas: [], piq: [] }; })];
    for (const p of piezas) {
      const xs = p.corte.map(q => q[0]), ys = p.corte.map(q => q[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys), n = plano(`${nombre(p.id)}-${talla}`).replace(/[^A-Za-z0-9]+/g, '_').toUpperCase(), [h] = p.hilo;
      bloques.push([0, 'BLOCK', 8, 0, 2, n, 70, 0, 10, '0.0', 20, '0.0', 30, '0.0', 3, n, ...poli(p.corte, 1, true), ...(r.mc ? poli(p.costura, 14, true) : []), ...[0, 'LINE', 8, 7, 10, f(p.hilo[0][0]), 20, f(-p.hilo[0][1]), 30, '0.0', 11, f(p.hilo[1][0]), 21, f(-p.hilo[1][1]), 31, '0.0'],
        ...p.marcas.flatMap(k => k.t === 'boton' ? punto(k.p[0], 13) : poli(k.p, 8, k.t === 'bolsa')), ...p.piq.flatMap(q => punto(q, 4)),
        ...[`Piece Name: ${nombre(p.id)}`, `Size: ${talla}`, `Quantity: ${p.copias}`].flatMap((s, i) => texto(s, h[0] + 6, h[1] + 12 + i * 12)), 0, 'ENDBLK', 8, 0]);
      sitio.push([0, 'INSERT', 8, 1, 2, n, 10, f(x0 - a), 20, f(y0 + c), 30, '0.0']); x0 += b - a + 30; alto = Math.max(alto, d - c);
    }
    y0 -= alto + 60;
  }
  const capas = [['0', 7], ['1', 7], ['4', 3], ['7', 5], ['8', 6], ['13', 2], ['14', 1], ['15', 8]];
  const g = [0, 'SECTION', 2, 'HEADER', 9, '$ACADVER', 1, 'AC1009', 0, 'ENDSEC', 0, 'SECTION', 2, 'TABLES', 0, 'TABLE', 2, 'LTYPE', 70, 1, 0, 'LTYPE', 2, 'CONTINUOUS', 70, 0, 3, 'Solid line', 72, 65, 73, 0, 40, '0.0', 0, 'ENDTAB', 0, 'TABLE', 2, 'LAYER', 70, capas.length, ...capas.flatMap(([n, c]) => [0, 'LAYER', 2, n, 70, 0, 62, c, 6, 'CONTINUOUS']), 0, 'ENDTAB', 0, 'ENDSEC', 0, 'SECTION', 2, 'BLOCKS', ...bloques.flat(), 0, 'ENDSEC', 0, 'SECTION', 2, 'ENTITIES', ...sitio.flat(),
    ...['ASTM/D6673', 'Units: METRIC', `Style Name: ${estilo}`, `Sample Size: ${base}`].flatMap((s, i) => texto(s, 0, -30 - i * 14, 1, 10)), 0, 'ENDSEC', 0, 'EOF'];
  const L = []; for (let i = 0; i < g.length; i += 2) L.push(String(g[i]).padStart(3), String(g[i + 1])); return new TextEncoder().encode(L.join('\r\n') + '\r\n');
}
