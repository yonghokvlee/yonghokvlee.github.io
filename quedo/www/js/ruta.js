// Los kilómetros de la persona, puestos sobre la Panamericana hacia el norte. Distancias por carretera, aproximadas.
export const PARADAS = [
  [0, ['Ciudad de Guatemala', 'Guatemala City', '과테말라시티'], 'agua'], [40, ['Antigua', 'Antigua', '안티구아'], 'arco'], [145, ['Panajachel', 'Panajachel', '파나하첼'], 'lago'],
  [205, ['Xela', 'Xela', '셸라'], 'xela'], [265, ['Huehuetenango', 'Huehuetenango', '우에우에테낭고'], 'pinos'], [510, ['San Cristóbal de las Casas', 'San Cristóbal de las Casas', '산크리스토발'], 'iglesia'],
  [1120, ['Oaxaca', 'Oaxaca', '오아하카'], 'agaves'], [1580, ['Ciudad de México', 'Mexico City', '멕시코시티'], 'ciudad'], [2480, ['Monterrey', 'Monterrey', '몬테레이'], 'silla'],
  [2960, ['San Antonio, Texas', 'San Antonio, Texas', '텍사스 샌안토니오'], 'mesas'], [3400, ['Dallas', 'Dallas', '댈러스'], 'ciudad'], [4680, ['Denver', 'Denver', '덴버'], 'picos'],
  [6450, ['Calgary', 'Calgary', '캘거리'], 'picos'], [7330, ['Dawson Creek', 'Dawson Creek', '도슨크리크'], 'pinos'], [9700, ['Fairbanks, Alaska', 'Fairbanks, Alaska', '알래스카 페어뱅크스'], 'picos'],
];
const FIN = PARADAS.at(-1)[0];
export function lugar(total) {
  const vuelta = Math.floor(total / FIN), k = total % FIN; let i = PARADAS.findLastIndex(p => p[0] <= k); const s = PARADAS[i + 1];
  return { vuelta, i, aqui: PARADAS[i], sig: s, falta: s[0] - k, parte: (k - PARADAS[i][0]) / (s[0] - PARADAS[i][0]) };
}
// Paradas nuevas entre dos totales; si pasó varias el mismo día, cuenta la última
export const llego = (antes, ahora) => { const n = Math.floor(ahora / FIN); for (let i = PARADAS.length - 1; i > 0; i--) for (const v of [n, n - 1]) { const p = v * FIN + PARADAS[i][0]; if (p > antes && p <= ahora) return PARADAS[i]; } return null; };

// ---- paisajes: siluetas planas en dos planos. El suelo está en y=160 y el dibujo mide 400 de ancho ----
const volcan = (x, w, h) => `M${x - w} 160C${x - w * .55} 150 ${x - w * .3} ${160 - h * .55} ${x - w * .075} ${160 - h}L${x - w * .02} ${163 - h}L${x + w * .07} ${160 - h}C${x + w * .32} ${160 - h * .5} ${x + w * .6} 150 ${x + w} 160Z`;
const pino = (x, h) => `M${x} ${160 - h}l${h * .13} ${h * .32}h-${h * .05}l${h * .12} ${h * .3}h-${h * .05}l${h * .11} ${h * .28}h-${h * .52}l${h * .11}-${h * .28}h-${h * .05}l${h * .12}-${h * .3}h-${h * .05}Z`;
const caja = (x, w, h, y = 160) => `M${x} ${y}V${y - h}H${x + w}V${y}Z`;
const agave = (x, h) => [-.9, -.55, -.2, .2, .55, .9].map(a => `M${x - 2} 160L${x + Math.sin(a) * h} ${160 - Math.cos(a) * h}L${x + 4} 160Z`).join('');
const loma = (y1, y2, y3) => `M0 160V${y1}C70 ${y1 - 22} 120 ${y2} 200 ${y2}S330 ${y3 - 20} 400 ${y3}V160Z`;
const E = {
  // Desde la capital hacia el suroeste: el Agua ancho a la izquierda; el Fuego en punta y el Acatenango, con sus dos cumbres, a la derecha
  agua: [volcan(76, 150, 118) + volcan(191, 74, 82) + volcan(230, 104, 91) + volcan(249, 90, 84), caja(0, 24, 22) + caja(24, 14, 34) + caja(42, 28, 18) + caja(74, 12, 40) + caja(86, 20, 26) + caja(110, 30, 15) + caja(144, 14, 28) + caja(160, 40, 13) + caja(262, 22, 24) + caja(290, 40, 15) + caja(340, 16, 30)],
  // El Santa María, un cono casi perfecto, con el Santiaguito al lado
  xela: [volcan(118, 158, 124) + volcan(214, 80, 50) + volcan(350, 130, 66), caja(0, 40, 18) + caja(40, 12, 40) + 'M38 120L46 106L54 120Z' + caja(56, 34, 22) + caja(96, 26, 14) + caja(128, 30, 20) + caja(170, 50, 12)],
  arco: [volcan(90, 170, 126) + volcan(300, 150, 96) + volcan(352, 110, 80), 'M150 160V84H214V160H202V118A20 20 0 0 0 162 118V160ZM170 84V70H194V84ZM176 70V60A6 6 0 0 1 188 60V70Z' + caja(0, 150, 26) + caja(214, 186, 22)],
  lago: [volcan(80, 120, 92) + volcan(210, 140, 112) + volcan(330, 110, 84), 'M0 148H400V160H0ZM40 141l28 4h-40ZM150 143l34 3h-46Z' + pino(16, 40) + pino(34, 30)],
  pinos: [loma(76, 60, 92), [8, 30, 48, 74, 96, 130, 150, 182, 204, 226, 262].map((x, i) => pino(x, 34 + i * 17 % 26)).join('')],
  iglesia: [loma(100, 78, 104), caja(70, 90, 44) + caja(62, 24, 66) + caja(144, 24, 66) + 'M62 94L74 78L86 94ZM144 94L156 78L168 94ZM92 116A23 18 0 0 1 138 116Z' + caja(0, 58, 20) + caja(172, 60, 18) + pino(250, 38)],
  agaves: [loma(110, 92, 74), 'M150 160L162 142H172L180 126H190L197 112H243L250 126H260L268 142H278L290 160Z' + agave(26, 38) + agave(70, 26) + agave(112, 34)],
  ciudad: [caja(20, 34, 58) + caja(60, 26, 84) + caja(92, 40, 66) + caja(176, 34, 74) + caja(216, 24, 104) + caja(246, 44, 60) + caja(330, 40, 50), 'M142 160V62H146V40H149V20H151V40H154V62H158V160Z' + caja(0, 44, 26) + caja(48, 60, 18) + caja(162, 46, 34) + caja(212, 60, 22)],
  silla: ['M0 160C40 140 70 96 96 62L112 74L128 52L150 88L170 78L186 46L204 64C236 104 280 136 400 150V160Z', caja(0, 40, 14) + caja(44, 20, 30) + caja(70, 50, 16) + caja(230, 18, 36) + caja(252, 50, 14)],
  mesas: ['M0 160L18 104H104L128 160ZM190 160L212 84H306L334 160Z', agave(150, 24) + 'M56 160L64 92L72 160H68L64 120L60 160ZM64 92L44 82L50 98ZM64 92L84 84L78 100ZM64 92L58 72L70 72ZM64 92L58 112L70 112Z'],
  picos: ['M0 160L40 84L62 112L104 40L134 92L156 70L196 130L236 58L268 104L296 76L348 138L400 100V160Z', [6, 24, 44, 118, 138, 160, 246, 266].map((x, i) => pino(x, 30 + i * 13 % 24)).join('')],
};
// El Fuego echa humo casi a diario, y es como se le reconoce desde la ciudad
const HUMO = '<path class="humo" d="M183 77c-6-8 4-12 0-20-5-10 6-16 14-14 2-9 16-11 20-3 9-2 14 8 8 14-6 7-16 2-22 8-5 5-6 9-9 15Z"/>';
export const paisaje = k => `<svg class="pais" viewBox="0 0 400 160" preserveAspectRatio="xMinYMax slice" aria-hidden="true"><circle class="sol" cx="${k === 'agua' ? 146 : 196}" cy="44" r="${k === 'agua' ? 19 : 23}"/>${k === 'agua' ? HUMO : ''}<path d="${E[k][0]}"/><path d="${E[k][1]}"/></svg>`;
export const trazos = k => E[k];
