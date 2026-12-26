// Dibujos propios en líneas rectas: las 22 cartas, la mano y la cara. No se basan en ninguna baraja publicada.
// f: relleno; l: trazo; a: acento; p: pliegue (del color del fondo). Coordenadas de 0 a 100.
const rayos = (n, r1, r2, g = 0) => Array.from({ length: n }, (_, i) => { const a = (i / n * 360 + g) * Math.PI / 180, q = r => `${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`; return `M${q(r1)}L${q(r2)}`; }).join("");
const poli = (n, r, g = 0, x = 50, y = 50, r2 = r) => "M" + Array.from({ length: n }, (_, i) => { const a = (i / n * 360 + g) * Math.PI / 180, k = i % 2 ? r2 : r; return `${(x + k * Math.cos(a)).toFixed(1)} ${(y + k * Math.sin(a)).toFixed(1)}`; }).join("L") + "z";
const CARTAS = [
  { l: "M22 88L72 30", f: "M56 20L74 12L90 22L92 42L76 50L60 42z", a: poli(8, 5, 0, 75, 31), p: "M60 42L74 33M92 42L78 33" },                     // hatillo al hombro
  { l: "M24 84L62 38", a: poli(10, 24, -90, 70, 28, 10), f: poli(8, 4, 0, 30, 36, 2) + poli(8, 4, 0, 50, 72, 2) },                         // varita
  { f: "M12 14H30V22H27V78H30V86H12V78H15V22H12zM70 14H88V22H85V78H88V86H70V78H73V22H70z", a: "M56 28L46 34L42 48L46 62L56 68L62 66L54 58L52 48L54 38L62 30z" }, // luna entre columnas
  { l: "M50 92V44M50 74L30 62M50 74L70 62", f: poli(10, 30, -90, 50, 32, 20), a: poli(8, 8, 0, 50, 32) },                                   // flor
  { f: "M14 76L10 30L32 50L50 18L68 50L90 30L86 76zM16 80H84V90H16z", a: poli(4, 7, 0, 50, 62) + poli(4, 5, 0, 28, 64) + poli(4, 5, 0, 72, 64) }, // corona
  { f: "M10 30L30 24L50 32L70 24L90 30V80L70 74L50 82L30 74L10 80z", p: "M50 34V80M20 42L40 40M20 54L40 52M60 40L80 42M60 52L80 54", a: poli(10, 9, -90, 50, 14, 4) }, // libro
  { f: "M34 74L10 48L12 32L24 24L34 32L44 24L52 30L46 52z", a: "M66 82L42 56L44 40L56 32L66 40L76 32L88 40L90 56z" },                        // dos corazones
  { f: "M16 24H26L32 50H78L88 30V64H22z", l: poli(10, 13, 0, 36, 76) + poli(10, 13, 0, 72, 76), a: poli(6, 4, 0, 36, 76) + poli(6, 4, 0, 72, 76) },   // carro
  { f: poli(20, 40, -90, 50, 50, 31), p: "M50 58V68M50 68L40 74M50 68L60 74M30 44L40 40M70 44L60 40", a: poli(6, 4, 0, 37, 50) + poli(6, 4, 0, 63, 50) + "M43 56H57L50 64z" }, // león
  { l: "M50 6V18M36 22L50 8L64 22", f: "M32 22H68L74 32V80L68 90H32L26 80V32z", p: "M34 34H66V78H34z", a: "M50 42L60 58L56 70H44L40 58z" },         // farol
  { l: poli(16, 38, 11.25) + rayos(8, 10, 38), f: poli(8, 12, 22.5), a: poli(8, 5, 0, 50, 12) },                                         // rueda
  { l: "M50 14V84M18 28L82 22M18 28L8 56M18 28L28 56M82 22L72 50M82 22L92 50", f: "M6 56H30L24 66H12zM70 50H94L88 60H76zM32 84H68V91H32z", a: poli(8, 6, 0, 50, 16) }, // balanza
  { l: "M20 12H80M50 12V36", f: "M50 34L60 38L78 30L92 44L80 46L74 60L62 56L56 74L50 70L44 74L38 56L26 60L20 46L8 44L22 30L40 38z", a: poli(6, 3, 0, 46, 64) + poli(6, 3, 0, 54, 64) }, // murciélago de cabeza
  { f: "M50 40L30 14L10 18L12 42L30 52L16 66L26 86L44 74L50 58L56 74L74 86L84 66L70 52L88 42L90 18L70 14z", p: "M50 36V76", a: poli(6, 6, 0, 26, 30) + poli(6, 6, 0, 74, 30) }, // mariposa
  { f: "M12 14H44L40 40L28 46L16 40zM56 56H88L84 80L72 88L60 80z", l: "M28 46V58M20 58H36", a: "M46 20L66 40L72 52L64 52L58 42L44 28z" },              // dos copas
  { l: "M52 28L56 10", f: "M50 30L68 22L84 32L88 52L76 78L60 88L50 84L40 88L24 78L12 52L16 32L32 22z", a: "M58 18L76 8L74 18L62 24z", p: "M70 34L76 44" }, // manzana
  { f: "M32 90L36 40H30V26H38V32H46V26H54V32H62V26H70V40H64L68 90z", a: "M78 6L62 34L74 34L62 58L90 26L78 26L88 6z", p: "M50 90V76M46 54H54" },          // torre y rayo
  { f: poli(16, 40, -90, 50, 50, 14), a: poli(8, 7, 22.5) },                                                                                // estrella
  { f: "M66 10L40 14L20 34L16 58L30 80L54 90L76 82L58 74L46 58L46 38L54 20z", a: poli(8, 7, -90, 74, 34, 3) + poli(8, 5, -90, 84, 56, 2) },               // luna
  { f: poli(12, 24, 15), l: rayos(12, 32, 44), a: poli(6, 4, 0, 42, 47) + poli(6, 4, 0, 58, 47), p: "M42 58L50 62L58 58" },                        // sol
  { l: "M50 8V18", f: "M50 16L66 24L72 44L76 66L86 76H14L24 66L28 44L34 24z", a: "M42 80H58L54 90H46z", p: "M26 62H74" },                              // campana
  { l: poli(12, 42, 15), f: "M30 26L46 20L52 30L44 40L46 52L36 60L28 48L20 44zM58 24L74 30L82 48L76 64L64 78L58 66L62 54L54 44z", a: "M36 72L46 70L48 80L40 82z" }, // mundo
];
const svg = ({ f = "", l = "", a = "", p = "" }, c) => `<svg class="an ${c}" viewBox="-3 -1 106 100" aria-hidden="true"><path class="li" d="${l}"/><path class="velo" d="${f}"/><path class="ple" d="${p}"/><path class="h2" d="${a}"/></svg>`;
export const arcano = i => svg(CARTAS[i], "arc");
export const dorso = () => svg({ l: poli(12, 26, 15), a: poli(8, 14, -90, 50, 50, 5) }, "arc");
// Mano: palma y dedos; se marca lo que se pregunta. Cara: cejas, ojos y boca.
const PALMA = "M30 94L26 74L12 58L16 50L28 58V24L33 20L38 24V46H41V14L46 10L51 14V46H54V20L59 16L64 20V48H67V32L72 28L77 32V66L70 82V94z";
const LINEA = [["M32 66H66", "M32 62L44 66L56 72L64 80", "M32 66L40 62L48 68L56 63L66 68"], ["M74 58L54 56L42 52L36 48", "M74 58L56 57L46 53L40 48", "M74 58L60 57L52 54L48 50"]];
const DEDOS = [["M30 94L26 74L12 58L16 50L28 58V14L33 10L38 14V46H41V8L46 4L51 8V46H54V26L59 22L64 26V48H67V32L72 28L77 32V66L70 82V94z", "M28 48V14L33 10L38 14V46z"], ["M30 94L26 74L12 58L16 50L28 58V26L33 22L38 26V46H41V8L46 4L51 8V46H54V14L59 10L64 14V48H67V32L72 28L77 32V66L70 82V94z", "M54 46V14L59 10L64 14V48z"], ["M30 94L26 74L12 58L16 50L28 58V20L33 16L38 20V46H41V8L46 4L51 8V46H54V20L59 16L64 20V48H67V32L72 28L77 32V66L70 82V94z", "M28 48V20L33 16L38 20V46zM54 46V20L59 16L64 20V48z"]];
const mano = (q, o) => q < 2 ? `<path class="velo" d="${PALMA}"/><path class="raya" d="${LINEA[q][o]}"/>` : `<path class="velo" d="${DEDOS[o][0]}"/><path class="h2" d="${DEDOS[o][1]}"/>`;
const CARA = [["M8 52H44M56 52H92", "M8 60L20 46L32 44L44 52M56 52L68 44L80 46L92 60", "M6 62L18 40L45 42V56L22 55zM94 62L82 40L55 42V56L78 55z"], ["M10 50L18 38L34 38L42 50L34 62L18 62zM58 50L66 38L82 38L90 50L82 62L66 62z", "M4 52L20 42L36 44L44 52L34 58L18 58zM56 52L64 44L80 42L96 52L82 58L66 58z", "M6 60L16 46L34 42L44 48L36 58L18 64zM56 48L66 42L84 46L94 60L82 64L64 58z"], ["M14 50L36 34L50 40L64 34L86 50L64 70L50 74L36 70z", "M12 50L36 44L50 47L64 44L88 50L64 56L50 58L36 56z", "M12 38L30 52L50 57L70 52L88 38L74 62L50 70L26 62z"]];
const cara = (q, o) => q === 0 ? `<path class="${o === 2 ? "velo" : "li"}" style="stroke-width:7" d="${CARA[0][o]}"/>` : q === 1 ? `<path class="velo" d="${CARA[1][o]}"/><path class="h2" d="${poli(8, 7, 0, 26, 51) + poli(8, 7, 0, 74, 51)}"/>` : `<path class="velo" d="${CARA[2][o]}"/><path class="ple" d="${["M14 50L36 52L50 50L64 52L86 50", "M12 50L88 50", "M12 38L30 54L50 60L70 54L88 38"][o]}"/>`;
export const forma = (cual, q, o) => `<svg class="an" viewBox="-3 -1 106 100" aria-hidden="true">${cual === "mano" ? mano(q, o) : cara(q, o)}</svg>`;
