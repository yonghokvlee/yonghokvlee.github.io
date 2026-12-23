// Dibujos planos de las prendas, hechos para esta app.
const s = p => `<svg viewBox="0 0 72 72" class="prenda" aria-hidden="true">${p}</svg>`;
export const DIB = {
  faldaElastico: s('<path class="f" d="M22 14h28l10 44q-24 6-48 0Z"/><path d="M22 14h28v6H22z"/><path class="p" d="M27 24l-5 30M33 24l-2 32M39 24l2 32M45 24l5 30"/>'),
  gabacha: s('<path class="f" d="M26 12h20c0 12 3 17 12 19v29H14V31c9-2 12-7 12-19Z"/><path d="M26 12c0-9 20-9 20 0M14 33l-7 5M58 33l7 5"/><path d="M25 38h22v11H25z"/><path class="p" d="M36 38v11"/>'),
  pantalon: s('<path class="f" d="M22 9h28l5 54H40l-4-32-4 32H17Z"/><path d="M22 9h28l.6 6H21.400Z"/><path class="p" d="M36 15v16M18 58h14.500M39.500 58H54.500"/>'),
  playera: s('<path class="f" d="M27 13c3 7 15 7 18 0l9 4 12 14-9 7-4-5v28H19V33l-4 5-9-7 12-14Z"/><path class="p" d="M19 57h34M11 29l7 8M61 29l-7 8M25 16c4 9 18 9 22 0"/>'),
  paletones: s('<path class="f" d="M21 11h30l11 48H10Z"/><path d="M21 11h30l1.400 6H19.600Z"/><path d="M25 17l-6 42M31 17l-3 42M37 17v42M43 17l3 42M48 17l7 42"/>'),
  camisa: s('<path class="f" d="M27 11l9 6 9-6 9 5 12 14-9 7-4-5v29H19V32l-4 5-9-7 12-14Z"/><path d="M27 11l3 11 6-5 6 5 3-11M36 17v44M42 32h8v8l-4 2-4-2Z"/><path class="p" d="M33.500 27h.1M33.500 36h.1M33.500 45h.1M33.500 54h.1"/>'),
  circular: s('<path class="f" d="M26 13h20c3 16 10 30 20 38-6 9-12 3-18 7-5 3-8 0-12 1-4-1-7 2-12-1-6-4-12 2-18-7 10-8 17-22 20-38Z"/><path d="M26 13h20l1 5H25Z"/><path class="p" d="M29 20c-1 14-5 26-9 36M43 20c1 14 5 26 9 36M36 20v37"/>'),
  vestido: s('<path class="f" d="M27 9c2 8 16 8 18 0l5 2c0 8 2 11 5 12l-3 10 9 29q-25 6-50 0l9-29-3-10c3-1 5-4 5-12Z"/><path d="M20 33q16 3 32 0"/><path class="p" d="M27 36l-6 25M33 37l-2 26M39 37l2 26M45 36l6 25"/>'),
  bata: s('<path class="f" d="M28 8l8 5 8-5 9 5 10 27-8 3-5-12v34H22V31l-5 12-8-3 10-27Z"/><path d="M28 8l1 10 7 8 7-8 1-10M36 26v39M24 45h8v9h-8zM40 45h8v9h-8zM41 27h6"/><path class="p" d="M33.500 32h.1M33.500 41h.1M33.500 57h.1"/>'),
  faldaRecta: s('<path class="f" d="M24 10h24c5 10 6 18 6 26l-2 26H20l-2-26c0-8 1-16 6-26Z"/><path d="M24 10h24l2 5H22Z"/><path class="p" d="M29 15l1 10M43 15l-1 10M20 57h32"/>'),
};

// Figura de cuerpo con la cinta puesta donde se mide.
export function figura(k, tipo, prenda) {
  const n = tipo === 'nino', H = tipo === 'hombre';
  // mitades del contorno: hombro, pecho, cintura, cadera (el niño tiene la cabeza más grande y el cuerpo más corto)
  const Y = n ? { cb: 26, r: 17, cu: 46, ho: 53, pe: 72, ci: 94, ca: 112, en: 122, ro: 158, pi: 196 } : { cb: 19, r: 12, cu: 34, ho: 41, pe: 62, ci: 87, ca: 107, en: 116, ro: 156, pi: 200 };
  const W = n ? { cu: 6, ho: 21, pe: 17, ci: 16, ca: 18 } : H ? { cu: 7, ho: 27, pe: 21, ci: 18, ca: 19 } : { cu: 5.5, ho: 22, pe: 18, ci: 14, ca: 21 };
  const m = s => { const x = v => (60 + s * v).toFixed(1); return `M${x(W.cu)} ${Y.cu - 5}L${x(W.cu)} ${Y.cu}Q${x(W.ho * 0.8)} ${Y.ho - 3} ${x(W.ho)} ${Y.ho + 2}Q${x(W.ho + 5)} ${Y.pe} ${x(W.ho + 9)} ${Y.ci}L${x(W.ho + 13)} ${Y.en}M${x(W.ho + 8)} ${Y.en + 1}L${x(W.ho + 2)} ${Y.ci}L${x(W.pe + 1)} ${Y.pe - 4}Q${x(W.pe)} ${Y.pe + 8} ${x(W.ci)} ${Y.ci}Q${x(W.ca)} ${Y.ca - 10} ${x(W.ca)} ${Y.ca}Q${x(W.ca)} ${Y.ro - 12} ${x(W.ca * 0.62)} ${Y.ro}L${x(W.ca * 0.5)} ${Y.pi}M${x(2)} ${Y.en + 3}L${x(W.ca * 0.2)} ${Y.pi}`; };
  const vuelta = (y, w) => `M${60 - w} ${y}Q60 ${y + 7} ${60 + w} ${y}`, baja = (x, a, b) => `M${x} ${a}V${b}`;
  const arriba = ['camisa', 'playera', 'bata'].includes(prenda);
  const L = { pecho: vuelta(Y.pe, W.pe), cintura: vuelta(Y.ci, W.ci), cadera: vuelta(Y.ca, W.ca), cuello: vuelta(Y.cu, W.cu), espalda: `M${60 - W.ho} ${Y.ho + 1}H${60 + W.ho}`, tiro: baja(60 + W.ca + 2, Y.ci, Y.en), talle: baja(60 + W.cu + 2, Y.cu, Y.ci), manga: `M${60 + W.ho} ${Y.ho + 2}Q${60 + W.ho + 6} ${Y.pe} ${60 + W.ho + 9} ${Y.ci}`, largo: prenda === 'gabacha' ? baja(60, Y.pe - 6, Y.ro) : arriba ? baja(60 + W.cu + 2, Y.cu, prenda === 'bata' ? Y.ro - 8 : Y.ca + 4) : baja(60 + W.ca + 2, Y.ci, prenda === 'pantalon' ? Y.pi : Y.ro) }[k];
  return `<svg viewBox="8 4 104 200" class="figura" aria-hidden="true"><circle cx="60" cy="${Y.cb}" r="${Y.r}"/><path d="${m(1)}${m(-1)}"/><path class="t0" d="${L}"/><path class="t1" d="${L}"/></svg>`;
}
