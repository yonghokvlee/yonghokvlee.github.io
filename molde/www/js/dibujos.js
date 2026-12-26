import { DEL_CUELLO } from './moldes.js';
// Figura de cuerpo con la cinta puesta donde se mide.
export function figura(k, tipo, prenda) {
  const n = tipo === 'nino', H = tipo === 'hombre';
  // mitades del contorno: hombro, pecho, cintura, cadera (el niño tiene la cabeza más grande y el cuerpo más corto)
  const Y = n ? { cb: 26, r: 17, cu: 46, ho: 53, pe: 72, ci: 94, ca: 112, en: 122, ro: 158, pi: 196 } : { cb: 19, r: 12, cu: 34, ho: 41, pe: 62, ci: 87, ca: 107, en: 116, ro: 156, pi: 200 };
  const W = n ? { cu: 6, ho: 21, pe: 17, ci: 16, ca: 18 } : H ? { cu: 7, ho: 27, pe: 21, ci: 18, ca: 19 } : { cu: 5.5, ho: 22, pe: 18, ci: 14, ca: 21 };
  const X = (s, v) => (60 + s * v).toFixed(1), en = W.ca * 0.1;
  // tronco y piernas en una sola silueta; los brazos, un poco separados para que se vea el costado
  const mitad = s => [`${X(s, W.cu)} ${Y.cu - 8}`, `L${X(s, W.cu)} ${Y.cu - 1}Q${X(s, W.cu + 1)} ${Y.cu + 3} ${X(s, W.ho * 0.72)} ${Y.ho - 1}Q${X(s, W.ho + 1)} ${Y.ho} ${X(s, W.ho)} ${Y.ho + 7}L${X(s, W.pe)} ${Y.pe - 5}Q${X(s, W.pe + 0.5)} ${Y.pe + 6} ${X(s, W.ci)} ${Y.ci}Q${X(s, W.ca)} ${Y.ca - 10} ${X(s, W.ca)} ${Y.ca}Q${X(s, W.ca)} ${Y.ro - 14} ${X(s, W.ca * 0.7)} ${Y.ro}Q${X(s, W.ca * 0.74)} ${Y.ro + 14} ${X(s, W.ca * 0.5)} ${Y.pi}L${X(s, W.ca * 0.18)} ${Y.pi}L${X(s, en)} ${Y.en + 2}L60 ${Y.en}`];
  const brazo = s => `M${X(s, W.ho * 0.86)} ${Y.ho}Q${X(s, W.ho + 4)} ${Y.ho} ${X(s, W.ho + 5)} ${Y.ho + 10}L${X(s, W.ho + 10)} ${Y.ci}L${X(s, W.ho + 13)} ${Y.en - 2}Q${X(s, W.ho + 11)} ${Y.en + 6} ${X(s, W.ho + 8)} ${Y.en - 1}L${X(s, W.ho + 4)} ${Y.ci + 1}L${X(s, W.pe + 1)} ${Y.pe - 6}Z`;
  const cuerpo = [1, -1].map(s => `M60 ${Y.cu - 8}L${mitad(s)[0]}${mitad(s)[1]}Z`).join(''), borde = [1, -1].map(s => 'M' + mitad(s).join('')).join('');
  const vuelta = (y, w) => `M${60 - w} ${y}Q60 ${y + 7} ${60 + w} ${y}`, baja = (x, a, b) => `M${x} ${a}V${b}`;
  const arriba = DEL_CUELLO.includes(prenda);
  const L = { pecho: vuelta(Y.pe, W.pe), sobrePecho: vuelta(Y.pe - 9, W.pe + 1), altoBusto: baja(60 + W.cu + 3, Y.cu, Y.pe + 2), cintura: vuelta(Y.ci, W.ci), cadera: vuelta(Y.ca, W.ca), panza: vuelta(Y.ca - 8, W.ca), cuello: vuelta(Y.cu, W.cu), espalda: `M${60 - W.ho} ${Y.ho + 1}H${60 + W.ho}`, estatura: baja(60 + W.ho + 20, Y.cb - Y.r, Y.pi), tiro: baja(60 + W.ca + 2, Y.ci, Y.en), talle: baja(60 + W.cu + 2, Y.cu, Y.ci), manga: `M${60 + W.ho} ${Y.ho + 2}Q${60 + W.ho + 6} ${Y.pe} ${60 + W.ho + 9} ${Y.ci}`, largo: prenda === 'gabacha' ? baja(60, Y.pe - 6, Y.ro) : arriba ? baja(60 + W.cu + 2, Y.cu, prenda === 'bata' || prenda === 'vestidoSuelto' ? Y.ro - 8 : Y.ca + 4) : baja(60 + W.ca + 2, Y.ci, prenda === 'pantalon' ? Y.pi : Y.ro) }[k];
  // se acerca a la parte que se mide
  const [a, b] = { estatura: [Y.cb - Y.r - 4, Y.pi + 5], largo: arriba || prenda === 'gabacha' ? [Y.cu - 14, Y.ro] : [Y.ci - 12, Y.pi + 3], manga: [Y.cu - 8, Y.en + 8], tiro: [Y.ci - 22, Y.ro - 12], cadera: [Y.ci - 26, Y.ro - 12], panza: [Y.ci - 26, Y.ro - 12], cintura: [Y.pe - 14, Y.en + 10], talle: [Y.cu - 12, Y.en] }[k] || [Y.cu - 20, Y.ci + 10], h = Math.max(b - a, 72), w = h * 0.86;
  return `<svg viewBox="${(60 - w / 2).toFixed(0)} ${a.toFixed(0)} ${w.toFixed(0)} ${h.toFixed(0)}" class="figura" aria-hidden="true"><circle cx="60" cy="${Y.cb}" r="${Y.r}"/><path class="cu" d="${brazo(1)}${brazo(-1)}"/><path class="cu sin" d="${cuerpo}"/><path d="${borde}"/><path class="t0" d="${L}"/><path class="t1" d="${L}"/></svg>`;
}
