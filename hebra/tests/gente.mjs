// 36 personas inventadas. Los números son supuestos míos, no datos de gente real.
// ms: pausa entre toques · ve: probabilidad de leer bien un cruce · mira: cuántos colores planea · pulso: error del dedo en px
// aguante: atascos seguidos que tolera en un nudo · min: minutos que quiere jugar de una vez
const f = (nombre, edad, idioma, w, h, ms, ve, mira, pulso, aguante, min) => ({ nombre, edad, idioma, w, h, ms, ve, mira, pulso, aguante, min });
export const GENTE = [
  f('Marta, costurera', 47, 'es', 360, 740, 1500, .9, 2, 6, 6, 12), f('Kevin, estudiante', 17, 'es', 393, 852, 650, .85, 1, 4, 4, 15), f('Doña Tere, abuela', 71, 'es', 360, 640, 2900, .75, 1, 11, 5, 15), f('Luis, chofer', 38, 'es', 384, 832, 1100, .8, 1, 8, 3, 7),
  f('Andrea, oficina', 29, 'es', 412, 915, 900, .9, 2, 5, 5, 10), f('Sofi, 9 años', 9, 'es', 360, 740, 900, .7, 0, 9, 3, 8), f('Mynor, operario', 33, 'es', 360, 780, 1000, .85, 1, 7, 4, 10), f('Karla, mamá', 31, 'es', 393, 852, 1200, .85, 1, 6, 3, 6),
  f('Don Beto, tendero', 58, 'es', 320, 568, 2100, .8, 1, 10, 4, 12), f('Paola, diseñadora', 26, 'es', 430, 932, 800, .95, 2, 4, 6, 9), f('Josué, repartidor', 22, 'es', 384, 854, 700, .8, 1, 7, 3, 5), f('Lucía, maestra', 42, 'es', 360, 760, 1300, .9, 2, 5, 6, 11),
  f('Ana, enfermera', 35, 'es', 390, 844, 1000, .85, 2, 6, 4, 6), f('Diego, gamer', 20, 'es', 412, 892, 450, .95, 3, 3, 8, 20), f('Rosa, vendedora', 50, 'es', 360, 720, 1800, .75, 1, 9, 4, 13), f('Emilio, 12 años', 12, 'es', 768, 1024, 750, .8, 1, 7, 4, 12),
  f('Glenda, contadora', 40, 'es', 393, 873, 1100, .95, 3, 5, 7, 10), f('Wilson, guardia', 45, 'es', 360, 800, 1500, .8, 1, 8, 6, 25), f('Nati, univer.', 21, 'es', 375, 667, 750, .85, 1, 5, 3, 7), f('Óscar, jubilado', 66, 'es', 800, 1280, 2400, .85, 2, 10, 8, 25),
  f('Ingrid, cocinera', 37, 'es', 360, 780, 1200, .75, 0, 8, 3, 6), f('Rudy, mecánico', 28, 'es', 412, 915, 850, .85, 1, 8, 4, 8), f('Mirna, ama de casa', 54, 'es', 360, 740, 1700, .85, 1, 8, 6, 18), f('Fer, impaciente', 24, 'es', 390, 844, 400, .6, 0, 7, 2, 4),
  f('Pedro, daltónico', 34, 'es', 393, 852, 1200, .7, 1, 6, 4, 9), f('Vilma, lentes', 62, 'es', 360, 800, 2300, .65, 1, 10, 5, 14), f('Grace, nurse', 44, 'en', 393, 852, 1100, .85, 1, 6, 4, 10), f('Tyler, student', 19, 'en', 430, 932, 600, .85, 1, 5, 3, 8),
  f('Mary, retired', 69, 'en', 820, 1180, 2500, .85, 2, 9, 8, 25), f('Sam, puzzle fan', 36, 'en', 412, 915, 800, .97, 3, 4, 9, 20), f('Jess, commuter', 30, 'en', 375, 812, 850, .85, 1, 6, 3, 6), f('김지은, 회사원', 32, 'ko', 360, 780, 850, .9, 2, 5, 5, 9),
  f('박서준, 대학생', 23, 'ko', 384, 832, 600, .9, 2, 4, 5, 10), f('이영자, 할머니', 72, 'ko', 360, 740, 2700, .75, 1, 11, 6, 18), f('최민호, 공장 관리', 48, 'ko', 412, 915, 1300, .85, 2, 7, 5, 8), f('정하늘, 10살', 10, 'ko', 360, 640, 850, .7, 0, 9, 3, 9),
];
