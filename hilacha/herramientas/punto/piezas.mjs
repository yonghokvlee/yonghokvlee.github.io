// Pasa los trazos de cada prenda a mapas de puntos: silueta, piezas, costuras y tipo de punto. Uso: node piezas.mjs <carpeta>
import { writeFileSync, readFileSync } from 'node:fs'; import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/')('playwright'), sal = process.argv[2], N = 640;
const cod = readFileSync(new URL('./formas.js', import.meta.url), 'utf8').replace(/^import .*$/gm, '').replace(/^export (const|function)/gm, '$1');
const nav = await chromium.launch(), p = await nav.newPage(); await p.setContent('<canvas id=c></canvas>');
const r = await p.evaluate(([cod, N]) => {
  const PR = new Function(cod + ';return [...PRENDAS, ...ACCESORIOS]')(), TIPO = { jersey: 0, sarga: 0, punto: 0, cuadro: 0, lunar: 0, canale: 1, pelo: 2 }, c = document.getElementById('c'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true });
  const lee = (f) => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, N, N); g.setTransform(N / 106, 0, 0, N / 106, (3 * N) / 106, (2 * N) / 106); f(); const d = g.getImageData(0, 0, N, N).data, o = new Uint8Array(N * N); for (let i = 0; i < o.length; i++) o[i] = d[i * 4 + 3]; let s = ''; for (let i = 0; i < o.length; i += 8192) s += String.fromCharCode(...o.subarray(i, i + 8192)); return btoa(s); };
  return PR.map((q) => ({ id: q.id, col: q.z.map((z) => z[1]), tipo: q.z.map((z) => TIPO[z[2]] ?? 0), s: lee(() => { for (const d of q.s.split(/(?=M)/)) g.fill(new Path2D(d)); if (q.hueco) { g.globalCompositeOperation = 'destination-out'; g.fill(new Path2D(q.hueco)); } }), z: q.z.map((z) => lee(() => g.fill(new Path2D(z[0])))), f: lee(() => { g.lineWidth = 1; for (const d of q.f) g.stroke(new Path2D(d)); }), c: lee(() => { g.lineWidth = 0.8; for (const d of q.c) g.stroke(new Path2D(d)); }) }));
}, [cod, N]);
// Los dibujos del mapa también: cada pieza con su color.
const { DIB: COSAS, VECINOS } = await import('./dibujos-formas.js'), DIB = { ...COSAS, ...VECINOS }, dib = await p.evaluate(([DIB, N]) => { const c = document.getElementById('c'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true });
  return Object.entries(DIB).map(([id, l]) => ({ id, p: l.map(([d, col]) => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, N, N); g.setTransform(N / 106, 0, 0, N / 106, (3 * N) / 106, (3 * N) / 106); g.fill(new Path2D(d)); const m = g.getImageData(0, 0, N, N).data; let s = ''; for (let i = 3; i < m.length; i += 4) s += String.fromCharCode(m[i]); return [btoa(s), col]; }) })); }, [DIB, 424]);
writeFileSync(sal + '/dibujos.json', JSON.stringify(dib));
writeFileSync(sal + '/piezas.json', JSON.stringify(r)); console.log(r.map((q) => q.id).join(' ')); await nav.close();
