// El vale: lo mismo en la pantalla y en la foto que se manda.
import { dinero } from './core.js';
// "3 Cocas" y al lado "3 × Q12" dice el tres dos veces: si va la operación, el nombre va sin número
export const sinNum = n => { const s = n.replace(/^(?:\d+(?:\.\d+)?|un|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|diecis[eé]is|diecisiete|dieciocho|diecinueve|veinte|veinti\p{L}+|(?:treinta|cuarenta|cincuenta)(?: y \p{L}+)?)\s+/iu, '').replace(/\s+(?:\d+|열한|열두|스무|한|두|세|네|다섯|여섯|일곱|여덟|아홉|열)\s*(?:개|병|봉지|캔|판|줄|팩|장|통|잔)$/, ''); return s ? s[0].toUpperCase() + s.slice(1) : n; };
export const may = s => s ? s[0].toUpperCase() + s.slice(1) : s;
export const cosa = x => may(x.u ? sinNum(x.n) : x.n);
const cuenta = x => x.u ? `${String(x.q).replace('.5', '½').replace(/^0½/, '½')} × ${dinero(x.u)}` : '';

// Dibuja un vale o un estado de cuenta y devuelve el lienzo. d: {tienda, titulo, no, fecha, nombre, filas:[{a, b, c}], total:[texto, cantidad], pie, sello}
export async function dibujar(d) {
  await document.fonts?.load?.('700 40px Archivo').catch(() => { });
  const W = 1080, M = 84, k = document.createElement('canvas'), x = k.getContext('2d'), F = (p, t, s = 100) => { x.font = `${p} ${t}px Archivo, sans-serif`; try { x.fontStretch = s < 90 ? 'condensed' : 'normal'; } catch { } };
  const parte = (s, ancho) => { const L = ['']; for (const w of String(s).split(' ')) { const y = (L.at(-1) + ' ' + w).trim(); if (x.measureText(y).width > ancho && L.at(-1)) L.push(w); else L[L.length - 1] = y; } return L; };
  F(500, 44); const filas = d.filas.map(f => ({ ...f, L: parte(f.a, W - 2 * M - 260) }));
  F(700, 76); const N = parte(d.nombre, W - 2 * M); F(400, 40); const pie = [...(d.corr ? parte(d.corr, W - 2 * M) : []), ...parte(d.pie || '', W - 2 * M)];
  const H = 330 + N.length * 84 + filas.reduce((s, f) => s + f.L.length * 54 + (f.b ? 46 : 0) + 40, 0) + 190 + pie.length * 50 + (d.sello ? 180 : 80);
  k.width = W; k.height = H; x.fillStyle = '#173F30'; x.fillRect(0, 0, W, H);
  // Papel con la orilla picada del talonario
  x.fillStyle = '#fff'; x.fillRect(40, 48, W - 80, H - 96); x.fillStyle = '#173F30'; for (let i = 40; i <= W - 40; i += 40) for (const y of [48, H - 48]) { x.beginPath(); x.arc(i, y, 11, 0, 7); x.fill(); }
  const T = (s, X, y, c = '#1B211E', al = 'left') => { x.fillStyle = c; x.textAlign = al; x.fillText(s, X, y); }, R = W - M;
  { let n = d.tienda || d.titulo, z = 48; const an = R - M - (d.no ? 250 : 0); do F(700, z); while (x.measureText(n).width > an && (z -= 2) > 30); if (x.measureText(n).width > an) { while (x.measureText(n + '…').width > an) n = n.slice(0, -1); n = n.trim() + '…'; } T(n, M, 148, '#173F30'); } F(600, 40); if (d.no) T(d.no, R, 148, '#B3271E', 'right');
  F(400, 36); T([d.tienda ? d.titulo : '', d.fecha].filter(Boolean).join('  ·  '), M, 204, '#5B655F');
  x.fillStyle = '#173F30'; x.fillRect(M, 236, W - 2 * M, 4); let y = 326; F(700, 76); for (const n of N) { T(n, M, y); y += 84; } y -= 14;
  for (const f of filas) { F(500, 44); f.L.forEach((l, i) => T(l, M, y + 30 + i * 54)); F(600, 46); T(f.c, R, y + 30, f.v ? '#1F6A4C' : '#1B211E', 'right'); y += 30 + (f.L.length - 1) * 54; if (f.b) { F(400, 41); y += 46; T(f.b, M, y, '#45504A'); } y += 26; x.fillStyle = '#D6E1EA'; x.fillRect(M, y, W - 2 * M, 2); y += 38; }
  y += 40; F(600, 46); T(d.total[0], M, y + 24); F(700, 92); T(d.total[1], R, y + 34, d.verde ? '#1F6A4C' : '#B3271E', 'right'); y += 116; F(400, 40); for (const l of pie) { T(l, M, y, '#5B655F'); y += 50; }
  if (d.sello) { F(800, 66); const w = x.measureText(d.sello).width; x.save(); x.translate(R - w / 2 - 22, y + 58); x.rotate(-.09); x.strokeStyle = '#1F6A4C'; x.lineWidth = 7; x.strokeRect(-w / 2 - 24, -62, w + 48, 90); T(d.sello, 0, 8, '#1F6A4C', 'center'); x.restore(); }
  return k;
}
export const operacion = cuenta;
