// Prendas de Hilacha, cortadas por piezas como una prenda de verdad (caja 100x100).
// Cada pieza [trazo, color, tejido] toma un color del nivel: 0 es la tela principal y los últimos son detalles.
// f: pliegues suaves. c: costuras. bot: botones [x, y, r].
const r = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`;
const o = (x, y, a, b = a) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0z`;
const flor = (x, y, t) => [0, 1, 2, 3, 4].map((k) => { const a = k * 1.2566 - 1.57; return o(+(x + Math.cos(a) * t).toFixed(2), +(y + Math.sin(a) * t).toFixed(2), +(t * 0.72).toFixed(2)); }).join('');
const corazon = (x, y, t) => `M${x} ${y + t}C${x - t * 1.7} ${y - t * 0.2} ${x - t * 0.8} ${y - t * 1.3} ${x} ${y - t * 0.4}C${x + t * 0.8} ${y - t * 1.3} ${x + t * 1.7} ${y - t * 0.2} ${x} ${y + t}z`;
export const PRENDAS = [
  { id: 'camisa', s: 'M35 12C40 20 60 20 65 12C72 14 79 17 84 22C89 28 93 36 96 45L81 52L75 43C75 58 75 74 77 89C60 93 40 93 23 89C25 74 25 58 25 43L19 52L4 45C7 36 11 28 16 22C21 17 28 14 35 12z',
    z: [[r(0, 0, 100, 100), 0, 'jersey'], ['M0 0H25C22 20 24 40 25 100H0z', 1, 'jersey'], ['M100 0H75C78 20 76 40 75 100H100z', 1, 'jersey'], ['M33 8C36 27 64 27 67 8L74 10C68 34 32 34 26 10z', 2, 'canale'], ['M22 50C40 54 60 54 78 50V60C60 64 40 64 22 60z', 3, 'jersey'], ['M57 32H69V44C69 46 63 49 63 49C63 49 57 46 57 44z', 4, 'sarga'], ['M0 40L22 50L18 56L0 48zM100 40L78 50L82 56L100 48z', 5, 'canale'], [corazon(63, 38, 3.4), 6], ['M22 64C40 68 60 68 78 64V67C60 71 40 71 22 67z', 7, 'jersey']],
    f: ['M29 44C33 60 30 74 34 88', 'M71 46C67 62 71 74 66 88', 'M27 40C36 46 40 44 46 48', 'M18 26C20 34 18 40 20 48', 'M82 26C80 34 82 40 80 48'], c: ['M25 85C42 88.500 58 88.500 75 85', 'M27 24C24 32 25 38 25 44', 'M73 24C76 32 75 38 75 44'] },
  { id: 'pantalon', s: 'M29 7C42 9 58 9 71 7C75 22 77 38 79 56L82 92C75 95 65 95 59 93L52 42C51 40 49 40 48 42L41 93C35 95 25 95 18 92L21 56C23 38 25 22 29 7z',
    z: [[r(0, 0, 100, 100), 0, 'sarga'], ['M0 0H100V15C70 18 30 18 0 15z', 1, 'sarga'], ['M0 82H100V100H0z', 2, 'sarga'], ['M26 16C27 25 32 29 39 29L41 16z', 3, 'sarga'], ['M74 16C73 25 68 29 61 29L59 16z', 3, 'sarga'], ['M23 54L38 53L36 69L22 69z', 4, 'cuadro'], ['M22 14L18 100H21L26 14zM78 14L82 100H79L74 14z', 5], [flor(69, 62, 3.4), 6], [o(69, 62, 2), 7]],
    f: ['M48 40C42 46 34 46 28 52', 'M52 40C58 46 66 46 72 52', 'M33 30C30 50 33 64 29 84', 'M68 30C71 50 66 72 71 86', 'M38 66C34 72 30 72 25 74'], c: ['M27 15.500C40 17.500 60 17.500 73 15.500', 'M50 16V40', 'M50 34C56 33 58 28 58 17', 'M20 83H41M59 83H81', 'M34 8V15M66 8V15'], bot: [[50, 11.5, 2.3]] },
  { id: 'vestido', s: 'M36 8C38 6 41 6 42 8C44 20 56 20 58 8C59 6 62 6 64 8C64 18 66 28 68 38C74 54 82 72 90 86C76 95 24 95 10 86C18 72 26 54 32 38C34 28 36 18 36 8z',
    z: [[r(0, 0, 100, 100), 0, 'lunar'], ['M0 0H100V37C70 41 30 41 0 37z', 1, 'jersey'], ['M0 36C30 40 70 40 100 36V44C70 48 30 48 0 44z', 2, 'canale'], ['M0 78C25 90 75 90 100 78V100H0z', 3, 'jersey'], ['M0 71C25 83 75 83 100 71V76C75 88 25 88 0 76z', 4], ['M38 5C40 27 60 27 62 5L68 8C64 34 36 34 32 8z', 5, 'canale'], ['M50 42C44 36 38 38 39 42C38 46 44 48 50 42C56 36 62 38 61 42C62 46 56 48 50 42z', 6], [o(50, 42, 2.2), 7]],
    f: ['M38 46C34 62 26 74 24 88', 'M46 48C44 64 40 78 41 92', 'M55 48C57 64 60 78 59 92', 'M63 46C68 60 74 74 77 88', 'M38 28C44 33 56 33 62 28'], c: ['M33 36.500C42 39 58 39 67 36.500', 'M31 45C42 48 58 48 69 45'] },
  { id: 'gorra', s: 'M50 4C56 2 62 7 61 13C61 17 58 20 56 21C76 24 87 42 88 66C90 72 90 80 88 86C66 93 34 93 12 86C10 80 10 72 12 66C13 42 24 24 44 21C41 20 39 17 39 13C38 7 44 2 50 4z',
    z: [[r(0, 0, 100, 100), 0, 'punto'], ['M0 64C30 71 70 71 100 64V100H0z', 1, 'canale'], [o(50, 12.500, 13), 2, 'pelo'], ['M0 51C30 57 70 57 100 51V60C70 66 30 66 0 60z', 3, 'punto'], ['M0 39C30 45 70 45 100 39V44C70 50 30 50 0 44z', 4, 'punto'], ['M12 30C35 36 65 36 88 30V33C65 39 35 39 12 33z', 5, 'punto'], ['M58 70L74 68V80L58 82z', 6, 'sarga'], [corazon(66, 74.500, 2.6), 7]],
    f: ['M30 28C24 40 21 52 20 64', 'M50 23C49 38 50 52 50 66', 'M70 28C76 40 79 52 80 64'], c: ['M12 66.500C34 72.500 66 72.500 88 66.500'] },
  { id: 'calcetin', s: 'M35 6C45 8 57 8 66 6C67 22 66 36 67 50C68 57 74 60 81 64C89 69 93 76 90 84C87 92 77 94 67 92C57 90 47 88 41 84C34 79 33 70 34 60C35 42 34 24 35 6z',
    z: [[r(0, 0, 100, 100), 0, 'punto'], ['M0 0H100V17C70 20 40 20 0 17z', 1, 'canale'], ['M78 58C70 66 69 82 74 98H100V50z', 2, 'punto'], ['M30 58C42 60 50 70 48 92H20V56z', 3, 'punto'], ['M30 24H70V31H30z', 4, 'punto'], ['M30 38H70V42H30z', 5, 'punto'], ['M30 33.500H70V35.500H30z', 6], ['M30 44.500H70V46.500H30z', 7]],
    f: ['M40 20C43 36 39 48 41 60', 'M60 20C58 34 62 46 60 56', 'M52 62C60 66 66 74 66 88'], c: ['M35 17.500C46 19.500 56 19.500 66 17.500'] },
  { id: 'chaqueta', s: 'M38 8C46 12 54 12 62 8C70 11 77 14 82 20C88 34 93 54 96 74L82 78L75 48C75 62 75 78 77 91C60 94 40 94 23 91C25 78 25 62 25 48L18 78L4 74C7 54 12 34 18 20C23 14 30 11 38 8z',
    z: [[r(0, 0, 100, 100), 0, 'sarga'], ['M0 0H25C21 20 25 40 25 100H0z', 1, 'sarga'], ['M100 0H75C79 20 75 40 75 100H100z', 1, 'sarga'], ['M36 6C42 14 58 14 64 6L74 18L60 32L50 18L40 32L26 18z', 2, 'pelo'], ['M22 83C40 86 60 86 78 83V96H22z', 3, 'canale'], ['M0 66L22 73L18 82L0 76zM100 66L78 73L82 82L100 76z', 3, 'canale'], ['M29 58H44V72H29zM56 58H71V72H56z', 4, 'sarga'], ['M29 58H44V62H29zM56 58H71V62H56z', 5], [flor(64, 42, 3.4), 6], [o(64, 42, 2), 7]],
    f: ['M31 36C35 48 31 56 34 82', 'M69 48C66 60 69 70 66 82', 'M14 34C18 44 13 54 16 68', 'M86 34C82 44 87 54 84 68'], c: ['M27 24C23 34 25 42 25 50', 'M73 24C77 34 75 42 75 50', 'M49 20V91', 'M52 20V91'], bot: [[50.5, 38, 2.5], [50.5, 50, 2.5], [50.5, 62, 2.5], [50.5, 74, 2.5]] },
  { id: 'miton', s: 'M35 91C34 80 35 72 34 66C24 62 14 54 11 45C9 37 18 32 25 38C30 42 33 46 36 48C36 38 35 28 39 19C44 5 68 5 73 20C78 36 76 52 73 66C73 74 74 82 74 91C62 94 47 94 35 91z',
    z: [[r(0, 0, 100, 100), 0, 'punto'], ['M0 72C30 75 70 75 100 72V100H0z', 1, 'canale'], ['M0 28H36C35 48 38 58 34 70H0z', 2, 'punto'], ['M36 18H80V26H36z', 3, 'punto'], ['M36 54H80V61H36z', 4, 'punto'], [corazon(56, 39, 8), 5, 'punto'], ['M36 29H80V31.500H36z', 6], ['M36 49H80V51.500H36z', 7]],
    f: ['M44 20C42 36 46 52 43 68', 'M66 20C69 36 64 52 67 68', 'M16 44C22 50 28 52 33 58'], c: ['M35 73.500C48 75.500 62 75.500 74 73.500'] },
  { id: 'bufanda', s: 'M22 15C38 6 62 6 78 15C85 22 83 32 74 37C73 38 72 39 71 40C73 56 72 72 74 90L51 92C50 76 51 60 48 44C38 43 28 40 23 34C16 28 16 20 22 15z',
    z: [[r(0, 0, 100, 100), 0, 'punto'], ['M46 74L76 73V81L46 82z', 1, 'punto'], ['M46 56L76 55V63L46 64z', 2, 'punto'], ['M28 4C24 20 28 34 32 46L42 46C36 34 34 20 38 4z', 1, 'punto'], ['M60 4C64 18 60 32 56 44L66 40C70 30 72 18 70 4z', 2, 'punto'], ['M46 67L76 66V70L46 71z', 3, 'punto'], ['M46 48L76 47V51L46 52z', 4, 'punto'], ['M46 85L76 84V94H46z', 5, 'canale'], ['M46 53L76 52V54L46 55z', 6], ['M46 82.500L76 81.500V83.500L46 84.500z', 7]],
    f: ['M24 24C40 32 60 32 76 24', 'M26 32C40 38 54 38 66 34', 'M57 46C59 60 56 74 58 90', 'M67 44C66 60 69 74 67 88'], c: ['M48 44C58 43 66 41 73 37'], flecos: [51, 74, 91] },
  { id: 'delantal', s: 'M35 27C33 12 42 5 50 5C58 5 67 12 65 27L70 27C71 40 76 47 87 50C88 63 88 76 86 89C62 95 38 95 14 89C12 76 12 63 13 50C24 47 29 40 30 27z', hueco: 'M39.500 27C38 15 44 9.500 50 9.500C56 9.500 62 15 60.500 27z',
    z: [[r(0, 0, 100, 100), 0, 'cuadro'], ['M29 60H71V79C71 82 69 83 67 83H33C31 83 29 82 29 79z', 1, 'sarga'], ['M0 0H100V26H0z', 2, 'canale'], ['M26 26H74V33C60 35 40 35 26 33z', 3, 'sarga'], ['M0 86C30 93 70 93 100 86V100H0z', 4, 'canale'], ['M29 60H71V65H29z', 5, 'sarga'], [flor(50, 45, 4), 6], [o(50, 45, 2.4), 7]],
    f: ['M30 48C28 62 31 76 27 90', 'M70 48C73 62 69 76 73 90', 'M44 34C43 42 45 50 43 58', 'M58 34C59 42 57 50 58 58'], c: ['M50 66V83', 'M31 34C40 36 60 36 69 34', 'M15 52C27 49 32 42 33 34', 'M85 52C73 49 68 42 67 34'] },
  { id: 'mochila', s: 'M39 14C39 5 61 5 61 14C74 16 81 26 81 42C82 56 82 72 80 86C80 91 76 94 71 94H29C24 94 20 91 20 86C18 72 18 56 19 42C19 26 26 16 39 14z',
    z: [[r(0, 0, 100, 100), 0, 'sarga'], ['M27 58H73V84C73 87 71 88 69 88H31C29 88 27 87 27 84z', 1, 'sarga'], ['M14 12H86V38C86 46 70 50 50 50C30 50 14 46 14 38z', 2, 'sarga'], ['M27 58H73V65H27z', 3, 'canale'], ['M37 2H63V15H37z', 4], ['M33 36H40V60H33zM60 36H67V60H60z', 5], [estrellaP(50, 76, 6), 6], ['M44 24H56V32H44z', 7, 'sarga']],
    f: ['M24 52C26 66 23 78 25 90', 'M76 52C74 66 77 78 75 90', 'M30 22C40 27 60 27 70 22', 'M36 70C40 76 38 82 40 87'], c: ['M20 41C30 47 70 47 80 41', 'M29 86H71M29 60V84M71 60V84', 'M44 14C44 9 56 9 56 14'], bot: [[36.5, 54, 2], [63.5, 54, 2]] },
  { id: 'tenis', s: 'M13 31C20 27 28 25 35 25C37 34 42 40 50 42C60 47 70 52 80 56C92 59 96 66 95 76C95 82 92 85 87 85H15C10 85 7 82 7 77C7 72 8 68 10 64C15 52 15 42 13 31z',
    z: [[r(0, 0, 100, 100), 0, 'sarga'], ['M0 73C30 76 70 76 100 73V100H0z', 1], ['M74 50C68 58 67 68 69 78H100V50z', 2, 'sarga'], ['M0 20H25C20 40 24 60 26 78H0z', 3, 'sarga'], ['M37 28C42 40 52 42 66 48L56 62C46 56 38 50 33 42z', 4, 'sarga'], ['M32 60C44 62 50 56 60 60C54 66 46 72 36 73z', 5], ['M0 79H100V81H0z', 6], [estrellaP(17, 55, 4.500), 7]],
    f: ['M30 44C34 54 30 62 32 72', 'M62 54C58 62 62 68 60 73', 'M80 58C76 64 78 70 77 73'], c: ['M8 74C30 76.500 70 76.500 94 74', 'M26 28C21 42 25 58 27 73', 'M74 55C69 61 68 68 69 74'], cordon: [[36, 38, 47, 31], [41, 44, 52, 36], [47, 50, 58, 42], [53, 55, 64, 47]] },
  { id: 'falda', s: 'M32 12C44 14 56 14 68 12C75 34 84 60 92 82C78 94 22 94 8 82C16 60 25 34 32 12z',
    z: [[r(0, 0, 100, 100), 0, 'cuadro'], ['M0 0H100V21C70 24 30 24 0 21z', 1, 'canale'], ['M0 72C25 85 75 85 100 72V100H0z', 2, 'jersey'], ['M0 65C25 78 75 78 100 65V69C75 82 25 82 0 69z', 3], ['M58 32L71 30L75 45C70 50 63 50 60 47z', 4, 'sarga'], ['M58 32L71 30L72 34L59 36z', 5], [flor(29, 58, 4), 6], [o(29, 58, 2.4), 7]],
    f: ['M37 22C32 44 24 64 20 86', 'M44 23C42 48 38 70 38 90', 'M50 23V91', 'M57 23C59 48 62 70 62 90', 'M64 22C69 44 76 64 80 86'], c: ['M30 21C43 23.500 57 23.500 70 21'], bot: [[50, 17, 2.2]] },
];
function estrellaP(x, y, R) { let s = ''; for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, k = i % 2 ? R * 0.45 : R; s += `${i ? 'L' : 'M'}${(x + Math.cos(a) * k).toFixed(2)} ${(y + Math.sin(a) * k).toFixed(2)}`; } return s + 'z'; }

const cache = new Map();
const P = (d) => { if (!cache.has(d)) cache.set(d, new Path2D(d)); return cache.get(d); };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mez = (a, b, u) => { const x = rgb(a), y = rgb(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * u)).join()})`; };

/** Tejido de una pieza, ya recortada. t: tono del color; k: tono compañero para cuadros y lunares. */
const TEJIDO = {
  jersey(g, t) { g.strokeStyle = t.oscuro; g.globalAlpha = 0.13; g.lineWidth = 0.35; g.beginPath(); for (let x = 0; x < 100; x += 1.5) { g.moveTo(x, 0); g.lineTo(x, 100); } g.stroke(); },
  sarga(g, t) { g.lineWidth = 0.55; g.globalAlpha = 0.2; for (const [c, d] of [[t.oscuro, 0], [t.claro, 0.9]]) { g.strokeStyle = c; g.beginPath(); for (let q = -100; q < 100; q += 1.9) { g.moveTo(q + d, 100); g.lineTo(q + d + 60, 0); } g.stroke(); } },
  canale(g, t) { g.lineWidth = 1.1; g.globalAlpha = 0.32; g.strokeStyle = t.oscuro; g.beginPath(); for (let x = 0; x < 101; x += 3) { g.moveTo(x, 0); g.lineTo(x, 100); } g.stroke(); g.globalAlpha = 0.3; g.lineWidth = 0.7; g.strokeStyle = t.claro; g.beginPath(); for (let x = 1.3; x < 101; x += 3) { g.moveTo(x, 0); g.lineTo(x, 100); } g.stroke(); },
  punto(g, t) { g.lineCap = 'round'; for (const [c, a, w, d] of [[t.oscuro, 0.4, 0.75, 0], [t.claro, 0.4, 0.55, -0.6]]) { g.strokeStyle = c; g.globalAlpha = a; g.lineWidth = w; g.beginPath(); for (let x = 0; x < 100; x += 3.4) for (let y = -2; y < 100; y += 2.7) { g.moveTo(x, y + d); g.lineTo(x + 1.55, y + 2.2 + d); g.lineTo(x + 3.1, y + d); } g.stroke(); } },
  pelo(g, t) { g.lineCap = 'round'; let a = 5; const az = () => (a = (a * 16807) % 2147483647) / 2147483647; for (const c of [t.oscuro, t.claro, t.claro]) { g.strokeStyle = c; g.globalAlpha = 0.34; g.lineWidth = 0.6; g.beginPath(); for (let i = 0; i < 420; i++) { const x = 20 + az() * 60, y = az() * 38, q = az() * 6.3; g.moveTo(x, y); g.lineTo(x + Math.cos(q) * 2.4, y + Math.sin(q) * 2.4); } g.stroke(); } },
  cuadro(g, t, k) { TEJIDO.sarga(g, t); for (const [c, a, w, d] of [[k.base, 0.5, 4.6, 0], [k.oscuro, 0.35, 1, 4.6], ['#FFFFFF', 0.4, 0.7, -4.6]]) { g.strokeStyle = c; g.globalAlpha = a; g.lineWidth = w; g.beginPath(); for (let x = 5; x < 104; x += 14) { g.moveTo(x + d, 0); g.lineTo(x + d, 100); g.moveTo(0, x + d); g.lineTo(100, x + d); } g.stroke(); } },
  lunar(g, t) { TEJIDO.jersey(g, t); g.fillStyle = '#FFF8EA'; g.globalAlpha = 0.85; g.beginPath(); for (let y = 0, f = 0; y < 100; y += 6.5, f++) for (let x = f % 2 ? 3.8 : 0; x < 100; x += 7.6) { g.moveTo(x + 1.15, y); g.arc(x, y, 1.15, 0, 7); } g.fill(); },
};
const suave = (g, f, color, a, w) => { g.strokeStyle = color; g.lineCap = 'round'; for (const k of [1, 0.66, 0.36]) { g.globalAlpha = a; g.lineWidth = w * k; g.stroke(f); } };

/** Dibuja la prenda terminada (caja de 100 con la escala ya puesta). colores: tonos del nivel. */
function entera(g, p, col, tono) {
  const S = P(p.s), K = col.length, T = (i) => tono(col[i % K]), hueco = p.hueco && P(p.hueco); g.lineJoin = 'round';
  g.save(); if (hueco) { const m = new Path2D(p.hueco); m.rect(-20, -20, 140, 140); g.clip(m, 'evenodd'); }
  if (p.flecos) { const [a, b, y] = p.flecos; g.strokeStyle = T(5).base; g.lineCap = 'round'; g.lineWidth = 1.5; for (let x = a + 1.4; x < b; x += 2.9) { g.beginPath(); g.moveTo(x, y - 1); g.quadraticCurveTo(x + 0.8, y + 4, x - 0.3, y + 8); g.stroke(); } }
  g.save(); g.clip(S);
  p.z.forEach(([d, c, tej], n) => {
    if (c >= K && c > 4) return; // con pocos colores, los adornos chicos sobran
    const f = P(d), t = T(c); g.save(); g.clip(f); g.globalAlpha = 1; g.fillStyle = mez(t.base, t.oscuro, 0.1); g.fillRect(-5, -5, 110, 110);
    if (tej) { g.save(); TEJIDO[tej](g, t, T(c + 1)); g.restore(); }
    // Canto de la pieza: una sombra fina abajo y una luz arriba dan el grueso de la tela.
    if (n) { g.globalAlpha = 0.5; g.lineWidth = 0.9; g.strokeStyle = t.oscuro; g.stroke(f); g.restore(); g.save(); g.globalAlpha = 0.22; g.lineWidth = 1.6; g.strokeStyle = '#0b1020'; g.save(); g.translate(0.3, 0.9); const m = new Path2D(d); m.rect(-20, -20, 140, 140); g.clip(m, 'evenodd'); g.stroke(f); g.restore(); }
    g.restore();
  });
  // Volumen: pliegues, luz desde arriba a la izquierda y orilla que se da la vuelta.
  g.save(); for (const d of p.f) { suave(g, P(d), '#0b1026', 0.085, 6.5); g.save(); g.translate(-2.6, -0.6); suave(g, P(d), '#FFFFFF', 0.075, 4); g.restore(); } g.restore();
  const l = g.createLinearGradient(12, 0, 92, 60); l.addColorStop(0, 'rgba(255,250,235,.26)'); l.addColorStop(0.42, 'rgba(255,255,255,0)'); l.addColorStop(1, 'rgba(8,12,34,.30)'); g.globalAlpha = 1; g.fillStyle = l; g.fillRect(-5, -5, 110, 110);
  g.save(); g.translate(-1.1, -1.5); suave(g, S, '#0b1026', 0.1, 8.5); g.restore(); g.globalAlpha = 1;
  // Costuras con hilo claro.
  for (const d of p.c) { g.setLineDash([]); g.strokeStyle = 'rgba(8,12,30,.34)'; g.lineWidth = 0.9; g.stroke(P(d)); g.save(); g.translate(0, -1.3); g.setLineDash([1.7, 1.15]); g.lineCap = 'butt'; g.strokeStyle = 'rgba(255,240,205,.85)'; g.lineWidth = 0.62; g.stroke(P(d)); g.restore(); }
  g.restore();
  g.globalAlpha = 1; g.strokeStyle = mez(T(0).oscuro, '#10131f', 0.45); g.lineWidth = 1.05; g.stroke(S); if (hueco) { g.lineWidth = 2; g.stroke(hueco); }
  g.restore();
  for (const [x1, y1, x2, y2] of p.cordon || []) { g.lineCap = 'round'; g.strokeStyle = 'rgba(8,12,30,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x1 + 0.3, y1 + 0.8); g.lineTo(x2 + 0.3, y2 + 0.8); g.stroke(); g.strokeStyle = '#FBF6EA'; g.lineWidth = 2.1; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
  for (const [x, y, q] of p.bot || []) { g.fillStyle = 'rgba(8,12,30,.45)'; g.beginPath(); g.arc(x + 0.4, y + 0.8, q, 0, 7); g.fill(); g.fillStyle = '#F6EBD2'; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); g.strokeStyle = '#B79C6B'; g.lineWidth = 0.4; g.beginPath(); g.arc(x, y, q * 0.72, 0, 7); g.stroke(); g.fillStyle = '#6E5630'; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.beginPath(); g.arc(x + a * q * 0.26, y + b * q * 0.26, q * 0.13, 0, 7); g.fill(); } }
}

/** Guarda dibujos terminados para no repetir el trabajo: la misma prenda sale en el nivel, el ropero y la gata. */
const hechas = new Map();
function lamina(p, col, tono, px) {
  const n = Math.min(900, Math.max(48, Math.ceil(px / 32) * 32)), k = p.id + col.join() + '|' + n; let l = hechas.get(k);
  if (!l) { l = document.createElement('canvas'); l.width = l.height = Math.round(n * 1.06); const g = l.getContext('2d'); g.scale(n / 100, n / 100); g.translate(3, 2); entera(g, p, col, tono); hechas.set(k, l); if (hechas.size > 60) hechas.delete(hechas.keys().next().value); } else { hechas.delete(k); hechas.set(k, l); }
  return l;
}

/**
 * Pinta una prenda en una caja de lado `t` con esquina en x,y.
 * avance[c] de 0 a 1 dice cuánto se ha cosido de cada color.
 */
const filas = {};
/** De qué altura a qué altura va una pieza, para que cada una se llene completa y a su ritmo. */
function filasDe(d) {
  if (!filas[d]) { const v = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), q = document.createElementNS('http://www.w3.org/2000/svg', 'path'); v.style.cssText = 'position:absolute;width:0;height:0'; q.setAttribute('d', d); v.append(q); document.body.append(v); const b = q.getBBox(); v.remove(); filas[d] = [Math.max(0, b.y), Math.min(100, b.y + b.height)]; }
  return filas[d];
}
export function pintarPrenda(g, prenda, x, y, t, colores, tono, avance, { tiza = true, sombra = true } = {}) {
  const e = t / 100, S = P(prenda.s), K = colores.length, m = g.getTransform(), l = lamina(prenda, colores, tono, t * Math.max(Math.hypot(m.a, m.b), Math.hypot(m.c, m.d)));
  const poner = () => g.drawImage(l, -3, -2, 106, 106), hecho = avance.every((a) => a >= 1);
  g.save(); g.translate(x, y); g.scale(e, e); g.lineJoin = 'round'; g.lineCap = 'round';
  if (hecho) { if (sombra) { g.save(); g.translate(1.6, 3); g.fillStyle = 'rgba(4,10,24,.36)'; g.fill(S); g.restore(); } poner(); g.restore(); return; }
  g.save(); g.globalAlpha = 0.24; poner(); g.restore(); // se adivina lo que va a salir
  if (avance.some((a) => a > 0)) {
    // Primero la tela marcada; encima, cada color hasta donde va cosido.
    g.save(); g.clip(S); 
    prenda.z.forEach(([d, c], i) => {
      const a = avance[c % K]; if (c >= K && c > 4) return; g.save(); g.clip(P(d));
      if (i) { g.clearRect(-5, -5, 110, 110); g.globalAlpha = 0.24; poner(); g.globalAlpha = 1; }
      if (a > 0) { if (a < 1) { const [y0, y1] = filasDe(d); g.beginPath(); g.rect(-5, y0 - 1, 110, 1 + (y1 - y0) * a); g.clip(); } poner(); }
      g.restore();
    });
    g.restore();
  }
  if (tiza) { g.strokeStyle = 'rgba(240,244,250,.85)'; g.lineWidth = 1.5; g.setLineDash([4, 3]); g.stroke(S); g.globalAlpha = 0.4; g.lineWidth = 1; g.setLineDash([2, 3]); for (const d of prenda.c) g.stroke(P(d)); }
  g.restore();
}
