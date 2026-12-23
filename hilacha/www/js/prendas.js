// Prendas dibujadas para Hilacha. Silueta + zonas recortadas por la silueta (caja 100x100).
// Cada zona recibe un color del nudo. det: costuras y detalles que van encima.
const r = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`;
export const PRENDAS = [
  { id: 'camisa', s: 'M34 12Q50 24 66 12L93 28L83 48L74 43V90H26V43L17 48L7 28z',
    z: [r(0, 0, 100, 100), r(26, 54, 48, 13), 'M0 0H26V100H0z', 'M74 0H100V100H74z', r(26, 40, 48, 14), r(26, 80, 48, 12), r(26, 67, 48, 13), 'M32 10Q50 28 68 10L72 15Q50 36 28 15z'],
    det: 'M26 43V34M74 43V34M26 85H74M12 40L22 45M88 40L78 45' },
  { id: 'pantalon', s: 'M28 8H72L80 92H57L50 42L43 92H20z',
    z: [r(0, 0, 50, 100), r(50, 0, 50, 100), r(0, 0, 100, 18), 'M0 58H47V74H0z', 'M52 58H100V74H52z', 'M27 18H40Q38 31 26 32z', 'M73 18H60Q62 31 74 32z', r(0, 84, 100, 16)],
    det: 'M50 18V42M28 18H72M50 18Q58 24 55 34' },
  { id: 'vestido', s: 'M36 8L40 8Q50 26 60 8L64 8L67 40L88 90Q50 98 12 90L33 40z',
    z: [r(0, 0, 100, 100), 'M0 58H100V72H0z', r(0, 0, 100, 38), r(0, 38, 100, 8), 'M0 80H100V100H0z', 'M0 72H100V80H0z', 'M50 0H100V38H50z', 'M0 46H100V58H0z'],
    det: 'M33 40H67M33 45H67M42 48L36 90M58 48L64 90' },
  { id: 'gorra', s: 'M12 74Q10 26 50 22Q90 26 88 74V86Q50 92 12 86zM50 8a8.500 8.500 0 1 0 .01 0z',
    z: [r(0, 0, 100, 100), 'M0 70H100V100H0z', 'M38 0H62V24H38z', 'M0 56H100V70H0z', 'M0 42H100V50H0z', 'M0 32H100V38H0z', 'M36 70H64V100H36z', 'M0 50H100V56H0z'],
    det: 'M12 72Q50 78 88 72M24 74V88M36 76V89M50 76V90M64 76V89M76 74V88' },
  { id: 'calcetin', s: 'M34 8H66V52Q66 58 74 63L86 71Q95 78 88 87Q82 93 70 91L44 86Q33 82 34 70z',
    z: [r(0, 0, 100, 100), r(0, 0, 100, 17), 'M70 58L100 60V100H66z', 'M30 58L52 72L42 92H20z', r(0, 26, 100, 9), r(0, 43, 100, 9), r(0, 35, 100, 8), r(0, 17, 100, 9)],
    det: 'M34 17H66M40 9V16M46 9V16M54 9V16M60 9V16M36 60Q48 66 45 85M72 62Q66 76 71 90' },
  { id: 'chaqueta', s: 'M36 10H64L80 18L93 72L80 76L74 48V90H26V48L20 76L7 72L20 18z',
    z: [r(0, 0, 100, 100), r(50, 20, 24, 72), 'M0 0H26V100H0z', 'M74 0H100V100H74z', r(26, 80, 48, 12), 'M34 6H66L62 22H38z', r(26, 48, 24, 15), 'M0 62L30 70V84H0zM100 62L70 70V84H100z'],
    det: 'M50 22V90M31 34H45V46H31zM55 34H69V46H55zM26 80H74M26 48V30M74 48V30' },
  { id: 'miton', s: 'M34 90V66Q14 56 12 42Q14 32 24 38L36 48V26Q38 8 56 8Q74 10 75 30V66L72 90z',
    z: [r(0, 0, 100, 100), r(0, 76, 100, 20), 'M0 28H36V72H0z', r(36, 0, 45, 22), r(36, 34, 45, 10), r(36, 54, 45, 10), r(36, 44, 45, 10), r(0, 70, 100, 6)],
    det: 'M34 76H74M42 78V89M50 78V89M58 78V89M66 78V89M36 48V60' },
  { id: 'bufanda', s: 'M24 14Q50 4 76 14Q82 26 72 34L70 40V88H50V42Q32 40 24 32Q18 22 24 14z',
    z: [r(0, 0, 100, 100), r(50, 76, 24, 14), r(50, 46, 24, 10), 'M0 0H40V44H0z', r(50, 56, 24, 10), 'M62 0H100V40H62z', r(50, 66, 24, 10), 'M50 36H72V46H50z'],
    det: 'M50 42Q62 40 72 34M53 88V95M57 88V95M61 88V95M65 88V95M68 88V95' },
  { id: 'delantal', s: 'M34 26Q34 6 50 6Q66 6 66 26H72Q74 44 86 48V88Q50 96 14 88V48Q26 44 28 26z',
    z: [r(0, 0, 100, 100), 'M32 58H68V80H32z', r(0, 26, 100, 22), 'M20 0H80V26H20z', r(0, 84, 100, 14), 'M50 58H68V80H50z', r(0, 48, 100, 6), r(32, 58, 36, 6)],
    det: 'M32 58H68V80H32zM50 58V80M28 26H72M14 50H86' },
  { id: 'mochila', s: 'M38 14Q38 5 50 5Q62 5 62 14Q80 18 80 40V84Q80 92 72 92H28Q20 92 20 84V40Q20 18 38 14z',
    z: [r(0, 0, 100, 100), 'M27 56H73V84H27z', 'M0 0H100V34H0z', r(0, 34, 100, 9), r(27, 56, 46, 8), r(0, 86, 100, 8), 'M36 0H64V15H36z', 'M43 34H57V52H43z'],
    det: 'M27 56H73V84H27zM27 64H73M20 43H80M43 34H57V52H43zM44 14Q44 10 50 10Q56 10 56 14' },
  { id: 'tenis', s: 'M12 30L34 26Q38 40 52 42L78 56Q94 60 94 74V82H8V62Q14 48 12 30z',
    z: [r(0, 0, 100, 100), r(0, 73, 100, 12), 'M74 48L100 56V73H70z', 'M0 20H26L24 73H0z', 'M36 34L62 46L50 60L30 46z', 'M40 56L58 58L50 73H34z', r(0, 79, 100, 8), 'M8 22L38 20L36 34L12 38z'],
    det: 'M8 73H94M36 40L44 34M42 46L51 39M49 51L58 44M74 56Q68 64 70 73M24 40Q26 58 22 73' },
  { id: 'falda', s: 'M30 14H70L92 84Q50 98 8 84z',
    z: [r(0, 0, 100, 100), r(0, 0, 100, 24), 'M38 24H50L50 100H26z', 'M0 74H100V100H0z', 'M62 24H80L100 90H74z', 'M0 58H100V66H0z', 'M0 66H100V74H0z', 'M50 24H62L74 100H50z'],
    det: 'M28 24H72M38 24L26 88M50 24V91M62 24L74 88' },
];

const cache = new Map();
const P = (d) => { if (!cache.has(d)) cache.set(d, new Path2D(d)); return cache.get(d); };

/**
 * Pinta una prenda en una caja de lado `t` con esquina en x,y.
 * avance[c] de 0 a 1 dice cuánto se ha cosido de cada color.
 */
export function pintarPrenda(g, prenda, x, y, t, colores, tono, avance, { tiza = true } = {}) {
  const e = t / 100, S = P(prenda.s), K = colores.length;
  g.save(); g.translate(x, y); g.scale(e, e); g.lineJoin = 'round'; g.lineCap = 'round';
  const alguno = colores.some((c, i) => avance[i] > 0);
  if (alguno && avance.every((a) => a >= 1)) { g.save(); g.translate(2, 3.5); g.fillStyle = 'rgba(4,10,24,.42)'; g.fill(S, 'evenodd'); g.restore(); }
  g.save(); g.clip(S);
  prenda.z.forEach((d, i) => {
    const k = i % K, a = avance[k]; if (!a) { return; }
    g.save();
    if (a < 1) { g.beginPath(); g.rect(0, 0, 100, 100 * a); g.clip(); }
    g.clip(P(d)); g.fillStyle = tono(colores[k]).base; g.fillRect(0, 0, 100, 100);
    g.strokeStyle = tono(colores[k]).oscuro; g.globalAlpha = 0.16; g.lineWidth = 0.7; g.beginPath();
    for (let q = -100; q < 100; q += 3) { g.moveTo(q, 0); g.lineTo(q + 100, 100); } g.stroke();
    g.globalAlpha = 0.5; g.lineWidth = 1.2; g.stroke(P(d));
    g.restore();
  });
  // Lo que falta de coser se vuelve a dejar en tela, para que las zonas de encima no se confundan.
  prenda.z.forEach((d, i) => { if (!avance[i % K] && alguno) { g.save(); g.clip(P(d)); g.fillStyle = '#1d3154'; g.fillRect(0, 0, 100, 100); g.restore(); } });
  g.restore();
  const hecho = avance.every((a) => a >= 1);
  if (hecho) { g.strokeStyle = 'rgba(8,16,34,.75)'; g.lineWidth = 1.5; g.stroke(S); g.strokeStyle = 'rgba(8,16,34,.5)'; g.lineWidth = 1; g.setLineDash([2.4, 1.8]); g.stroke(P(prenda.det)); }
  else if (tiza) { g.strokeStyle = 'rgba(240,244,250,.85)'; g.lineWidth = 1.5; g.setLineDash([4, 3]); g.stroke(S); g.globalAlpha = 0.4; g.lineWidth = 1; g.setLineDash([2, 3]); g.stroke(P(prenda.det)); }
  g.restore();
}
