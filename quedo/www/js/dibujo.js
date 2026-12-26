// La moto con su caja, dibujada a mano para esta app. El suelo está en y=92.
export const MOTO = [
  ['c', 26, 76, 16], ['c', 112, 76, 16],
  ['p', 'M4 22h31a3 3 0 0 1 3 3v25a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3V25a3 3 0 0 1 3-3Z'],
  ['p', 'M6 57h42l9 5h11l7-10c3-4 8-6 13-6h7l3 6-9 15c-3 5-7 8-13 8H51c-4-8-12-13-22-13-6 0-11 1-15 4Z'],
  ['l', 'M94 44 112 76', 6], ['l', 'M100 37 90 38', 4], ['l', 'M97 62c7-6 19-6 28 3', 4],
  ['p', 'M96 44h9c3 0 5 2 5 5s-2 5-5 5h-6Z'],
  ['p', 'M58 6a12 12 0 0 1 12-6c7 0 12 5 12 12v3l-10 2-1 5H61c-4-4-5-11-3-16Z'],
  ['p', 'M47 27c2-4 6-6 11-5l9 2 9 10 15 1c4 0 4 6 0 6l-18 1-6-6-3 13 16 1c4 0 6 3 6 6l-3 18h9c2 0 2 6 0 6H77l3-18-22-1c-8 0-13-5-12-13Z'],
];
export const svgMoto = (cls = '') => `<svg class="mt ${cls}" viewBox="0 0 130 93" aria-hidden="true">${MOTO.map(([k, a, b, c], i) => i === 2 ? `<path class="caja" d="${a}"/>` : k === 'c' ? `<circle cx="${a}" cy="${b}" r="${c - 2.5}" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="${a}" cy="${b}" r="3" fill="currentColor"/>` : k === 'l' ? `<path d="${a}" fill="none" stroke="currentColor" stroke-width="${b}" stroke-linecap="round"/>` : `<path d="${a}" fill="currentColor"/>`).join('')}</svg>`;
export function lienzoMoto(g, x, y, e, color) {
  g.save(); g.translate(x, y - 92 * e); g.scale(e, e); g.fillStyle = g.strokeStyle = color; g.lineCap = 'round';
  for (const [k, a, b, c] of MOTO) {
    if (a === MOTO[2][1]) { const q = new Path2D(a); g.save(); g.fillStyle = color === '#fff' ? '#F6D77A' : '#fff'; g.fill(q); g.lineWidth = 3.500; g.strokeStyle = '#16191C'; g.stroke(q); g.restore(); continue; }
    if (k === 'c') { g.lineWidth = 5; g.beginPath(); g.arc(a, b, c - 2.5, 0, 7); g.stroke(); g.beginPath(); g.arc(a, b, 3, 0, 7); g.fill(); }
    else if (k === 'l') { g.lineWidth = b; g.stroke(new Path2D(a)); } else g.fill(new Path2D(a));
  } g.restore();
}
// Íconos de Phosphor (MIT, github.com/phosphor-icons/core)
const ic = p => `<svg class="ic" viewBox="0 0 256 256" aria-hidden="true"><path d="${p}"/></svg>`;
export const I = {
  ajustes: ic('M40,92H70.06a36,36,0,0,0,67.88,0H216a12,12,0,0,0,0-24H137.94a36,36,0,0,0-67.88,0H40a12,12,0,0,0,0,24Zm64-24A12,12,0,1,1,92,80,12,12,0,0,1,104,68Zm112,96H201.94a36,36,0,0,0-67.88,0H40a12,12,0,0,0,0,24h94.06a36,36,0,0,0,67.88,0H216a12,12,0,0,0,0-24Zm-48,24a12,12,0,1,1,12-12A12,12,0,0,1,168,188Z'),
  ojo: ic('M251,123.13c-.37-.81-9.13-20.26-28.48-39.61C196.63,57.67,164,44,128,44S59.37,57.67,33.51,83.52C14.16,102.87,5.4,122.32,5,123.13a12.08,12.08,0,0,0,0,9.75c.37.82,9.13,20.26,28.49,39.61C59.37,198.34,92,212,128,212s68.63-13.66,94.48-39.51c19.36-19.35,28.12-38.79,28.49-39.61A12.08,12.08,0,0,0,251,123.13Zm-46.06,33C183.47,177.27,157.59,188,128,188s-55.47-10.73-76.91-31.88A130.36,130.36,0,0,1,29.52,128,130.45,130.45,0,0,1,51.09,99.89C72.54,78.73,98.41,68,128,68s55.46,10.73,76.91,31.89A130.36,130.36,0,0,1,226.48,128,130.45,130.45,0,0,1,204.91,156.12ZM128,84a44,44,0,1,0,44,44A44.05,44.05,0,0,0,128,84Zm0,64a20,20,0,1,1,20-20A20,20,0,0,1,128,148Z'),
  ojoNo: ic('M234.42,162A12,12,0,1,1,213.58,174l-16.86-29.5a127.19,127.19,0,0,1-30.17,13.86L171.84,190a12,12,0,0,1-9.87,13.8,11.22,11.22,0,0,1-2,.17,12,12,0,0,1-11.82-10L143,163.17a136.5,136.5,0,0,1-30.06,0L107.84,194A12,12,0,0,1,96,204a11.22,11.22,0,0,1-2-.17A12,12,0,0,1,84.16,190l5.29-31.72a127.19,127.19,0,0,1-30.17-13.86L42.42,174A12,12,0,1,1,21.58,162L40,129.85a159.73,159.73,0,0,1-17.31-18.31A12,12,0,0,1,41.34,96.46C57.38,116.32,85.44,140,128,140s70.62-23.68,86.66-43.54a12,12,0,0,1,18.67,15.08A159.73,159.73,0,0,1,216,129.85Z'),
  casa: ic('M222.14,105.85l-80-80a20,20,0,0,0-28.28,0l-80,80A19.86,19.86,0,0,0,28,120v96a12,12,0,0,0,12,12h64a12,12,0,0,0,12-12V164h24v52a12,12,0,0,0,12,12h64a12,12,0,0,0,12-12V120A19.86,19.86,0,0,0,222.14,105.85ZM204,204H164V152a12,12,0,0,0-12-12H104a12,12,0,0,0-12,12v52H52V121.65l76-76,76,76Z'),
  atras: ic('M168.49,199.51a12,12,0,0,1-17,17l-80-80a12,12,0,0,1,0-17l80-80a12,12,0,0,1,17,17L97,128Z'),
  sig: ic('M184.49,136.49l-80,80a12,12,0,0,1-17-17L159,128,87.51,56.49a12,12,0,1,1,17-17l80,80A12,12,0,0,1,184.49,136.49Z'),
  borrar: ic('M216,36H68.53a20.09,20.09,0,0,0-17.15,9.71L5.71,121.83a12,12,0,0,0,0,12.34l45.67,76.12A20.09,20.09,0,0,0,68.53,220H216a20,20,0,0,0,20-20V56A20,20,0,0,0,216,36Zm-4,160H70.8L30,128,70.8,60H212ZM103.51,143.51,119,128l-15.52-15.51a12,12,0,0,1,17-17L136,111l15.51-15.52a12,12,0,0,1,17,17L153,128l15.52,15.51a12,12,0,0,1-17,17L136,145l-15.51,15.52a12,12,0,0,1-17-17Z'),
};

// Cifras que ruedan como un odómetro. La idea de animar cada dígito por separado viene de NumberFlow (MIT, github.com/barvian/number-flow).
export const odometro = (txt, desde) => { const a = desde.replace(/\D/g, ''), n = txt.replace(/\D/g, '').length; let i = a.length - n; return [...txt].map(c => /\d/.test(c) ? `<i class="od" style="--a:${a[i++] ?? 0};--b:${c}"><b>${'0123456789'.split('').join('<br>')}</b></i>` : `<span>${c}</span>`).join(''); };

// La vista desde la capital hacia el suroeste: el Agua a la izquierda; el Fuego en punta y el Acatenango a la derecha. El suelo está en y=160
const volcan = (x, w, h) => `M${x - w} 160C${x - w * .55} 150 ${x - w * .3} ${160 - h * .55} ${x - w * .075} ${160 - h}L${x - w * .02} ${163 - h}L${x + w * .07} ${160 - h}C${x + w * .32} ${160 - h * .5} ${x + w * .6} 150 ${x + w} 160Z`;
const caja = (x, w, h, y = 160) => `M${x} ${y}V${y - h}H${x + w}V${y}Z`;
const HUMO = '<path class="humo" d="M183 77c-6-8 4-12 0-20-5-10 6-16 14-14 2-9 16-11 20-3 9-2 14 8 8 14-6 7-16 2-22 8-5 5-6 9-9 15Z"/>';
export const trazos = [volcan(76, 150, 118) + volcan(191, 74, 82) + volcan(230, 104, 91) + volcan(249, 90, 84), caja(0, 24, 22) + caja(24, 14, 34) + caja(42, 28, 18) + caja(74, 12, 40) + caja(86, 20, 26) + caja(110, 30, 15) + caja(144, 14, 28) + caja(160, 40, 13) + caja(262, 22, 24) + caja(290, 40, 15) + caja(340, 16, 30)];
export const paisaje = `<svg class="pais" viewBox="0 0 400 160" preserveAspectRatio="xMinYMax slice" aria-hidden="true"><circle class="sol" cx="146" cy="44" r="19"/>${HUMO}<path d="${trazos[0]}"/><path d="${trazos[1]}"/></svg>`;
