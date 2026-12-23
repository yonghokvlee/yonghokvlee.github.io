// Tableros de bloques: las palabras se meten de una en una y empujan a las que ya estaban. Al borrar en orden, las rotas vuelven a juntarse.
export const largo = w => [...w].length;
// cols: arreglo de columnas, cada una de abajo hacia arriba: {l, p} (letra, dueño)
export const copia = c => c.map(x => x.map(t => ({ ...t })));
export function lineas(cols, w) { // dónde se lee w: → en una fila, ↓ en una columna
  const L = [...w], H = Math.max(...cols.map(c => c.length)), r = [];
  for (let x = 0; x < cols.length; x++) for (let y = 0; y < H; y++) {
    if (x + L.length <= cols.length && L.every((l, i) => cols[x + i][y]?.l === l)) r.push(L.map((_, i) => [x + i, y]));
    if (L.every((l, i) => cols[x][y - i]?.l === l)) r.push(L.map((_, i) => [x, y - i]));
  } return r;
}
export const GOMA = "■"; // un borrador: estorba, y se va cuando se borra algo a la par
export function vecinas(cols, celdas) { const s = new Set(celdas.map(c => c.join())), r = new Map(); for (const [x, y] of celdas) for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (cols[a]?.[b] && !s.has(a + "," + b)) r.set(a + "," + b, [a, b]); return [...r.values()]; }
export const gomas = (cols, celdas) => vecinas(cols, celdas).filter(([x, y]) => cols[x][y].l === GOMA);
export const quita = (cols, celdas) => { const s = new Set(celdas.map(c => c.join())); return cols.map((c, x) => c.filter((_, y) => !s.has(x + "," + y))); };
const forma = c => c.map(x => x.map(t => t.l).join("")).join("|");
// Una borrada: se va w y, en cadena, toda palabra legible con alguna letra que haya caído en esta jugada. Sin excepciones.
export function borra(cols, quedan, w, celdas) {
  const pasos = [], cayo = new Set(); let c = cols, q = quedan.filter(x => x !== w), ce = celdas, ww = w, yaEstaba = false;
  for (;;) {
    const g = gomas(c, ce), s = new Set([...ce, ...g].map(x => x.join())); c.forEach((col, x) => { let b = 0; col.forEach((t, y) => { if (s.has(x + "," + y)) b++; else if (b) cayo.add(t); }); });
    const n = quita(c, [...ce, ...g]); pasos.push({ w: ww, celdas: ce, gomas: g, antes: c, despues: n, yaEstaba }); const antes = c; c = n;
    let sig; for (const v of q) { const l = lineas(c, v).find(l => l.some(([x, y]) => cayo.has(c[x][y]))); if (l) { sig = [v, l]; yaEstaba = lineas(cols, v).length > 0; break; } } if (!sig) break; [ww, ce] = sig; q = q.filter(x => x !== ww);
  } return { cols: c, quedan: q, pasos };
}
// Lo que haría quien siempre borra la de más abajo: si eso basta, no hay nada que pensar.
export function porAbajo(cols, ws) { let n = 0, c = cols, q = ws; while (q.length && n < 20) { let m; for (const w of q) for (const l of lineas(c, w)) { const y = Math.min(...l.map(p => p[1])); if (!m || y < m.y) m = { y, w, l }; } if (!m) return 99; const r = borra(c, q, m.w, m.l); c = r.cols; q = r.quedan; n++; } return n; }
// Menor número de borradas y si hay forma de quedarse trabado.
export function resuelve(cols, ws) {
  const m = new Map(); let traba = false; const f = (c, q) => { if (!q.length) return 0; const k = forma(c) + "#" + [...q].sort(); if (m.has(k)) return m.get(k); let b = Infinity; m.set(k, b); for (const w of q) for (const l of lineas(c, w).slice(0, 2)) { const r = borra(c, q, w, l); b = Math.min(b, 1 + f(r.cols, r.quedan)); } if (b === Infinity) traba = true; m.set(k, b); return b; };
  return { par: f(cols, ws), traba };
}
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const de = (a, r) => a[Math.floor(r() * a.length)];
export function arma(lista, n, W, H, r, { par = [1, 9], vis: [v0, v1] = [1, 9], pensar = 0, gomas: ng = 0 } = {}) {
  for (let k = 0; k < 6000; k++) {
    const cols = Array.from({ length: W }, () => []), ws = [], pool = [...lista]; let mal = 0;
    while (ws.length < n && mal < 60) {
      const w = de(pool, r), L = [...w]; if (ws.some(x => x.includes(w) || w.includes(x))) { mal++; continue; }
      const hor = r() < (ws.length ? .55 : .9);
      if (hor) { if (L.length > W) { mal++; continue; } const x = Math.floor(r() * (W - L.length + 1)), hs = L.map((_, i) => cols[x + i].length), y = Math.floor(r() * (Math.min(...hs) + 1)); if (hs.some(h => h + 1 > H)) { mal++; continue; } L.forEach((l, i) => cols[x + i].splice(y, 0, { l })); }
      else { const x = Math.floor(r() * W), c = cols[x]; if (c.length + L.length > H) { mal++; continue; } const y = Math.floor(r() * (c.length + 1)); c.splice(y, 0, ...L.reverse().map(l => ({ l }))); }
      ws.push(w);
    }
    if (ws.length < n) continue; for (let g = 0; g < ng; g++) { const c = cols[Math.floor(r() * W)]; c.splice(Math.floor(r() * (c.length + 1)), 0, { l: GOMA }); }
    const hs = cols.map(c => c.length); if (Math.max(...hs) > H) continue; if (hs.some(h => !h) || Math.max(...hs) - Math.min(...hs) > 4) continue;
    const vis = ws.filter(w => lineas(cols, w).length).length; if (vis < v0 || vis > v1 || vis === n) continue; if (ws.some(w => lineas(cols, w).length > 1)) continue;
    const s = resuelve(cols, ws); if (s.traba || s.par < par[0] || s.par > par[1] || (pensar && porAbajo(cols, ws) <= s.par)) continue;
    if (pensar) { const v = ws.filter(w => lineas(cols, w).length), b = v.filter(w => { const q = borra(cols, ws, w, lineas(cols, w)[0]); return 1 + resuelve(q.cols, q.quedan).par <= s.par; }).length; if (b > Math.max(1, v.length / (s.par > 1 ? 1.4 : 3))) continue; } return { cols, ws, par: s.par, vis };
  } return null;
}
