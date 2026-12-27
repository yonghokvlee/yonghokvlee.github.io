// La lista como una sola imagen: lo que se manda por WhatsApp o se enseña en el mostrador.
const TINTA = '#1D2022', SUAVE = '#4C5254', HILO = '#FF4A1C', W = 1080, M = 64;
const foto = url => new Promise(r => { if (!url) { r(null); return; } const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = url; });
const letra = (c, t, x, y, f, color = TINTA, al = 'left') => { c.font = f; c.fillStyle = color; c.textAlign = al; c.fillText(t, x, y); };
const N = '"Big Shoulders","Noto Sans KR","Noto Sans CJK KR",sans-serif', T = '"Hanken Grotesk","Noto Sans KR","Noto Sans CJK KR",sans-serif';
// Parte un texto en renglones que caben
export function renglones(c, texto, ancho) { const o = []; let r = ''; for (const p of texto.split(' ')) { const s = r ? `${r} ${p}` : p; if (r && c.measureText(s).width > ancho) { o.push(r); r = p; } else r = s; } return r ? [...o, r] : o; }

export async function imagen({ titulo, obra, trabajos, fecha, filas, notas, grande, sello, pie, dibujo, altoDibujo = 520 }) {
  const fotos = await Promise.all(filas.map(f => foto(f.img))), k = document.createElement('canvas'), c = k.getContext('2d');
  c.font = `400 34px ${T}`; if (obra) trabajos = [obra, ...trabajos]; const tr = trabajos.flatMap(t => renglones(c, t, W - 2 * M)), nt = notas.flatMap(n => renglones(c, n, W - 2 * M)), se = [sello || []].flat().flatMap((s, i) => renglones(c, s, W - 2 * M - 56).map((x, k) => [x, k ? 0 : i ? 16 : 0])), hd = dibujo ? altoDibujo : 0; c.font = `800 62px ${N}`; const gr = grande ? renglones(c, grande, W - 2 * M) : [], hg = gr.length ? gr.length * 68 + 30 : 0;
  // El detalle baja de renglón antes de llegar al número
  for (const f of filas) { if (f.parte) { f.alto = 92; continue; } c.font = `400 34px ${T}`; f.au = f.u ? c.measureText(f.u).width + 14 : 0; f.ln = /\d/.test(f.n) ? `800 84px ${N}` : `700 34px ${T}`; c.font = f.ln; const an = c.measureText(f.n).width; c.font = `400 31px ${T}`; f.rd = f.det ? renglones(c, f.det, W - 2 * M - 124 - f.au - an - 28) : []; f.alto = 128 + Math.max(0, f.rd.length - 1) * 38; }
  const ys = M + 108 + hg, hs = se.length ? se.length * 44 + se.reduce((a, s) => a + s[1], 0) + 60 : 0, y1 = M + 96 + hg + hs + tr.length * 46 + 26; k.width = W; k.height = y1 + hd + filas.reduce((a, f) => a + f.alto, 0) + nt.length * 44 + 150;
  c.fillStyle = '#fff'; c.fillRect(0, 0, W, k.height); c.textBaseline = 'alphabetic';
  letra(c, titulo, M, M + 62, `800 78px ${N}`); letra(c, fecha, W - M, M + 56, `400 32px ${T}`, SUAVE, 'right'); c.fillStyle = HILO; c.fillRect(M, M + 82, W - 2 * M, 6);
  gr.forEach((g, i) => letra(c, g, M, M + 158 + i * 68, `800 62px ${N}`));
  if (hs) { c.strokeStyle = TINTA; c.lineWidth = 4; c.setLineDash([16, 10]); c.strokeRect(M + 2, ys + 2, W - 2 * M - 4, hs - 24); c.setLineDash([]); let ye = ys + 6; for (const [s, g] of se) letra(c, s, M + 28, ye += 44 + g, `600 32px ${T}`); }
  tr.forEach((t, i) => letra(c, t, M, M + 140 + hg + hs + i * 46, `400 34px ${T}`, TINTA));
  if (dibujo) { c.fillStyle = '#F3F3EF'; c.fillRect(0, y1, W, hd); const d = await dibujo(W, hd); c.drawImage(d, 0, y1); }
  let y = y1 + hd;
  filas.forEach((f, i) => {
    if (f.parte) { c.fillStyle = TINTA; c.fillRect(M, y + 86, W - 2 * M, 4); letra(c, f.parte, M, y + 70, `800 48px ${N}`); y += f.alto; return; }
    if (i ? !filas[i - 1].parte : !hd) { c.fillStyle = '#D5D8D3'; c.fillRect(M, y, W - 2 * M, 2); }
    if (fotos[i]) c.drawImage(fotos[i], M - 8, y + 10, 108, 108);
    letra(c, f.nom, M + 124, y + (f.det ? 58 : 76), `700 40px ${T}`); f.rd.forEach((r, q) => letra(c, r, M + 124, y + 100 + q * 38, `400 31px ${T}`, SUAVE));
    letra(c, f.u, W - M, y + 86, `400 34px ${T}`, SUAVE, 'right'); letra(c, f.n, W - M - f.au, y + (/^8/.test(f.ln) ? 88 : 76), f.ln, TINTA, 'right'); y += f.alto;
  });
  c.fillStyle = '#F3F3EF'; c.fillRect(0, y, W, k.height - y); nt.forEach((n, i) => letra(c, n, M, y + 58 + i * 44, `400 32px ${T}`, SUAVE)); letra(c, pie, M, k.height - 44, `800 38px ${N}`, TINTA);
  return k;
}
