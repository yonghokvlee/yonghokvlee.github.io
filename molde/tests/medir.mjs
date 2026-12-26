// Convierte el PDF en imagen y comprueba que la línea de corte caiga en su lugar físico.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { MARGEN } from '../www/js/hojas.js';
export const DPI = 150, MM = 25.4 / DPI;
export function paginas(bytes) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'molde-')); fs.writeFileSync(d + '/a.pdf', bytes);
  execFileSync('pdftoppm', ['-r', String(DPI), '-gray', d + '/a.pdf', d + '/p'], { stdio: ['ignore', 'ignore', 'inherit'] });
  const r = fs.readdirSync(d).filter(f => f.endsWith('.pgm')).sort().map(f => { const b = fs.readFileSync(d + '/' + f), h = b.subarray(0, 40).toString('latin1').match(/^P5\s+(\d+)\s+(\d+)\s+255\s/); return { w: +h[1], h: +h[2], px: b.subarray(h[0].length) }; });
  fs.rmSync(d, { recursive: true }); return r;
}
// Para puntos de la línea de corte: ¿hay tinta en el lugar físico correcto? Devuelve el peor error en mm.
export function medirMolde(bytes, R, real) {
  const todas = paginas(bytes), guia = todas.length - R.hojas.length, pg = todas.slice(guia); let vistos = 0, faltan = 0; // una o dos hojas de guía y después el molde
  if (guia < 1 || guia > 3) throw new Error(`hojas ${todas.length} para ${R.hojas.length} del molde`);
  for (const l of R.lugares) {
    const c = l.p.corte, pos = q => l.g ? [l.p.caja.y1 - q[1] + l.x, q[0] - l.p.caja.x0 + l.y] : [q[0] - l.p.caja.x0 + l.x, q[1] - l.p.caja.y0 + l.y];
    for (let i = 0; i < c.length; i += Math.max(1, Math.floor(c.length / 60))) for (const t of [0.3, 0.7]) {
      const a = c[i], b = c[(i + 1) % c.length], [x, y] = pos([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      let f = Math.min(R.F - 1, Math.floor(y / R.th)), k = Math.min(R.C - 1, Math.floor(x / R.tw)); const en = (a, b) => R.hojas.findIndex(h => h[0] === a && h[1] === b); let n = en(f, k); vistos++;
      if (n < 0 && x - k * R.tw < 10 && en(f, k - 1) >= 0) n = en(f, --k); else if (n < 0 && y - f * R.th < 10 && en(f - 1, k) >= 0) n = en(--f, k); // está en la franja para pegar de la hoja anterior
      if (n < 0) { const fx = x - k * R.tw, fy = y - f * R.th; if (Math.min(fx, fy, R.tw - fx, R.th - fy) > 1) faltan++; continue; } // al ras de la hoja: sale en la franja de la vecina
      // punto físico en el papel -> posición en la página del PDF antes de que la impresora encoja
      const hay = (f, k) => { const n = en(f, k); if (n < 0) return false; const cx = Math.round((MARGEN + (x - k * R.tw) / real[0]) / MM), cy = Math.round((MARGEN + (y - f * R.th) / real[1]) / MM), im = pg[n]; for (let v = -4; v <= 4; v++) for (let u = -4; u <= 4; u++) if (im.px[(cy + v) * im.w + cx + u] < 140) return true; return false; };
      const ok = hay(f, k) || (x - k * R.tw < 1 && hay(f, k - 1)) || (y - f * R.th < 1 && hay(f - 1, k)); // justo en la unión: la línea sale en la franja para pegar de la hoja anterior
      if (!ok) faltan++;
    }
  }
  return { vistos, faltan, hojas: pg.length };
}
