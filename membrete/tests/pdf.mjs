// Revisa el PDF como lo vería el cliente: que diga lo que debe, dentro de los márgenes y sin letras encimadas
import { execFileSync } from 'child_process';
// Compara tinta: el PDF pintado contra la hoja de la pantalla, cuadro por cuadro. Atrapa letras que faltan aunque el texto "esté".
export function gris(buf) { const m = buf.toString('latin1', 0, 40).match(/^P5\s+(\d+)\s+(\d+)\s+255\s/); return { w: +m[1], h: +m[2], d: buf.subarray(m[0].length) }; }
export function pintar(f, pag, w) { return gris(execFileSync('pdftoppm', ['-gray', '-f', pag, '-l', pag, '-scale-to-x', w, '-scale-to-y', -1, f], { maxBuffer: 5e7 })); }
export function compararTinta(a, b, c = 10) { let peor = 0, n = 0; const W = Math.min(a.w, b.w), H = Math.min(a.h, b.h); for (let y = 0; y + c <= H; y += c) for (let x = 0; x + c <= W; x += c) { let i = 0, j = 0; for (let v = -2; v < c + 2; v++) for (let u = -2; u < c + 2; u++) { const X = Math.min(W - 1, Math.max(0, x + u)), Y = Math.min(H - 1, Math.max(0, y + v)); i += 255 - a.d[Y * a.w + X]; j += 255 - b.d[Y * b.w + X]; } const dif = Math.abs(i - j) / 255; if (dif > 17 && dif > Math.max(i, j) / 255 * .6) n++; peor = Math.max(peor, dif); } return n; }
export function revisarPdf(f, debe) {
  const o = [], txt = execFileSync('pdftotext', ['-layout', f, '-'], { encoding: 'utf8' }).normalize('NFC'), pl = txt.replace(/\s+/g, '');
  for (const s of debe) if (s && !pl.includes(String(s).replace(/\s+/g, ''))) o.push(`falta «${s}»`);
  const x = execFileSync('pdftotext', ['-bbox', f, '-'], { encoding: 'utf8' });
  for (const pg of x.split('<page ').slice(1)) {
    const W = +pg.match(/width="([\d.]+)/)[1], H = +pg.match(/height="([\d.]+)/)[1], ws = [...pg.matchAll(/xMin="([-\d.]+)" yMin="([-\d.]+)" xMax="([-\d.]+)" yMax="([-\d.]+)">([^<]*)/g)].map(m => [...m.slice(1, 5).map(Number), m[5]]);
    if (!ws.length) o.push('página vacía');
    for (const w of ws) if (w[0] < 24 || w[2] > W - 24 || w[1] < 20 || w[3] > H - 12) o.push(`fuera del margen «${w[4]}»`);
    for (let i = 0; i < ws.length; i++) for (let j = i + 1; j < ws.length; j++) { const a = ws[i], b = ws[j]; if (/^(PAGADO|PAID|완납)$/.test(a[4])) continue; /* el sello va torcido: su caja siempre toca su propia fecha */ const dx = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), dy = Math.min(a[3], b[3]) - Math.max(a[1], b[1]), h = Math.min(a[3] - a[1], b[3] - b[1]); if (dx > h * .3 && dy > h * .5) o.push(`encimado «${a[4]}» y «${b[4]}»`); }
  }
  return [...new Set(o)].slice(0, 5);
}
