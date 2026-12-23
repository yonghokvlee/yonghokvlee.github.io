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
  faldaRecta: s('<path class="f" d="M24 10h24c5 10 6 18 6 26l-2 26H20l-2-26c0-8 1-16 6-26Z"/><path d="M24 10h24l2 5H22Z"/><path class="p" d="M29 15l1 10M43 15l-1 10M20 57h32"/>'),
};
