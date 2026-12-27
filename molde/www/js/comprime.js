// zlib con Huffman fijo, para las letras dibujadas dentro del PDF: casi todo es blanco y se repite de una fila a otra.
const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
export function comprime(d) {
  const o = [0x78, 0x01]; let a = 0, n = 0;
  const bits = (v, k) => { a |= v << n; n += k; while (n >= 8) { o.push(a & 255); a >>>= 8; n -= 8; } };
  const huff = (v, k) => { let r = 0; for (let i = 0; i < k; i++) r |= ((v >> i) & 1) << (k - 1 - i); bits(r, k); };
  const simbolo = s => s < 144 ? huff(48 + s, 8) : s < 256 ? huff(256 + s, 9) : s < 280 ? huff(s - 256, 7) : huff(s - 88, 8);
  const cab = new Int32Array(32768).fill(-1), N = d.length, clave = i => ((d[i] << 10) ^ (d[i + 1] << 5) ^ d[i + 2]) & 32767;
  bits(1, 1); bits(1, 2);
  for (let i = 0; i < N;) {
    let l = 0, dist = 0;
    if (i + 2 < N) { const p = cab[clave(i)]; if (p >= 0 && i - p <= 32768) { const m = Math.min(258, N - i); while (l < m && d[p + l] === d[i + l]) l++; dist = i - p; } }
    if (l < 3) l = 1;
    if (l === 1) simbolo(d[i]);
    else {
      let c = 28; while (LB[c] > l) c--; simbolo(257 + c); bits(l - LB[c], LE[c]);
      let q = 29; while (DB[q] > dist) q--; huff(q, 5); bits(dist - DB[q], q < 4 ? 0 : (q >> 1) - 1);
    }
    for (const f = i + l; i < f; i++) if (i + 2 < N) cab[clave(i)] = i;
  }
  simbolo(256); if (n) o.push(a & 255);
  let x = 1, y = 0; for (const b of d) { x = (x + b) % 65521; y = (y + x) % 65521; }
  o.push(y >> 8, y & 255, x >> 8, x & 255);
  return Uint8Array.from(o);
}
