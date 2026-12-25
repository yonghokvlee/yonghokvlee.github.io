// Figura de cuerpo con la cinta puesta donde se mide.
export function figura(k, tipo, prenda) {
  const n = tipo === 'nino', H = tipo === 'hombre';
  // mitades del contorno: hombro, pecho, cintura, cadera (el niño tiene la cabeza más grande y el cuerpo más corto)
  const Y = n ? { cb: 26, r: 17, cu: 46, ho: 53, pe: 72, ci: 94, ca: 112, en: 122, ro: 158, pi: 196 } : { cb: 19, r: 12, cu: 34, ho: 41, pe: 62, ci: 87, ca: 107, en: 116, ro: 156, pi: 200 };
  const W = n ? { cu: 6, ho: 21, pe: 17, ci: 16, ca: 18 } : H ? { cu: 7, ho: 27, pe: 21, ci: 18, ca: 19 } : { cu: 5.5, ho: 22, pe: 18, ci: 14, ca: 21 };
  const m = s => { const x = v => (60 + s * v).toFixed(1); return `M${x(W.cu)} ${Y.cu - 5}L${x(W.cu)} ${Y.cu}Q${x(W.ho * 0.8)} ${Y.ho - 3} ${x(W.ho)} ${Y.ho + 2}Q${x(W.ho + 5)} ${Y.pe} ${x(W.ho + 9)} ${Y.ci}L${x(W.ho + 13)} ${Y.en}M${x(W.ho + 8)} ${Y.en + 1}L${x(W.ho + 2)} ${Y.ci}L${x(W.pe + 1)} ${Y.pe - 4}Q${x(W.pe)} ${Y.pe + 8} ${x(W.ci)} ${Y.ci}Q${x(W.ca)} ${Y.ca - 10} ${x(W.ca)} ${Y.ca}Q${x(W.ca)} ${Y.ro - 12} ${x(W.ca * 0.62)} ${Y.ro}L${x(W.ca * 0.5)} ${Y.pi}M${x(2)} ${Y.en + 3}L${x(W.ca * 0.2)} ${Y.pi}`; };
  const vuelta = (y, w) => `M${60 - w} ${y}Q60 ${y + 7} ${60 + w} ${y}`, baja = (x, a, b) => `M${x} ${a}V${b}`;
  const arriba = ['camisa', 'playera', 'bata', 'vestidoSuelto', 'blusa', 'capucha'].includes(prenda);
  const L = { pecho: vuelta(Y.pe, W.pe), sobrePecho: vuelta(Y.pe - 9, W.pe + 1), altoBusto: baja(60 + W.cu + 3, Y.cu, Y.pe + 2), cintura: vuelta(Y.ci, W.ci), cadera: vuelta(Y.ca, W.ca), panza: vuelta(Y.ca - 8, W.ca), cuello: vuelta(Y.cu, W.cu), espalda: `M${60 - W.ho} ${Y.ho + 1}H${60 + W.ho}`, tiro: baja(60 + W.ca + 2, Y.ci, Y.en), talle: baja(60 + W.cu + 2, Y.cu, Y.ci), manga: `M${60 + W.ho} ${Y.ho + 2}Q${60 + W.ho + 6} ${Y.pe} ${60 + W.ho + 9} ${Y.ci}`, largo: prenda === 'gabacha' ? baja(60, Y.pe - 6, Y.ro) : arriba ? baja(60 + W.cu + 2, Y.cu, prenda === 'bata' || prenda === 'vestidoSuelto' ? Y.ro - 8 : Y.ca + 4) : baja(60 + W.ca + 2, Y.ci, prenda === 'pantalon' ? Y.pi : Y.ro) }[k];
  return `<svg viewBox="8 4 104 200" class="figura" aria-hidden="true"><circle cx="60" cy="${Y.cb}" r="${Y.r}"/><path d="${m(1)}${m(-1)}"/><path class="t0" d="${L}"/><path class="t1" d="${L}"/></svg>`;
}
