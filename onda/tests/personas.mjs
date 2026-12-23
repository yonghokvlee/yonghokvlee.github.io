// 28 personas inventadas de Guatemala y alrededores. "quiere" son las cosas que le importan; cada una se comprueba en la app real.
const P = (n, quien, b, quiere, x = {}) => ({ n, quien, b, quiere: ["rapido", "nuevo", "tactil", "simple", ...quiere], lang: "es", w: 360, h: 740, falta: [], gente: [], ...x });
const g = (n, t, y, m, d) => ({ n, t, b: { y, m, d, h: null } });
const luis = g("Luis", "pareja", 1996, 11, 3), mama = g("Mamá", "familia", 1970, 2, 20), gaby = g("Gaby", "amistad", 1999, 8, 9);
export default [
  P("Andrea, 19, Mixco", "fan del K-pop, estudia", [2007, 5, 17], ["coreano", "jugar", "coleccion", "racha", "estancia", "manana", "whatsapp"], { gente: [gaby] }),
  P("Kimberly, 16, Villa Nueva", "ve K-dramas con sus amigas", [2010, 9, 2], ["coreano", "jugar", "coleccion", "whatsapp", "soltera", "estancia", "manana"]),
  P("Marvin, 27, Escuintla", "operario, descansa 10 minutos", [1999, 1, 30], ["corto", "entrada", "sinRed", "manana", "racha"], { falta: [6] }),
  P("Doña Marta, 58, Xela", "católica, lee el horóscopo del periódico", [1968, 10, 12], ["grande", "texto", "entrada", "corto", "fe", "manana"], { zoom: 1.3 }),
  P("Hermana Ruth, 41, Chimaltenango", "evangélica, desconfía de la adivinación", [1985, 3, 8], ["fe", "porque", "borrar", "priv"]),
  P("Josué, 23, zona 18", "evangélico, entra por un enlace de su novia", [2003, 7, 21], ["fe", "receptor", "priv", "porque"], { gente: [luis] }),
  P("Sofía, 24, soltera", "le gusta un compañero", [2002, 12, 1], ["soltera", "whatsapp", "nuevo2", "manana", "estancia"]),
  P("Brenda, 31, casada", "ve la onda con su esposo cada día", [1995, 6, 6], ["gente", "whatsapp", "corto", "racha"], { gente: [luis, mama] }),
  P("Carlos, 35, contador", "escéptico, quiere saber de dónde sale", [1991, 4, 14], ["porque", "fe", "nuevo2"]),
  P("Ixchel, 29, Sololá", "k'iche', cuida su calendario", [1997, 8, 8], ["nawal", "porque", "fe", "priv"]),
  P("Lesbia, 45, vende en el mercado", "teléfono pequeño y barato", [1981, 11, 23], ["chico", "corto", "sinRed", "texto", "entrada"], { w: 320, h: 568 }),
  P("Diego, 20, USAC", "abre todo en el bus sin datos", [2006, 2, 2], ["sinRed", "jugar", "estancia", "racha"], { falta: [5, 6] }),
  P("Paola, 33, Antigua", "nunca supo su hora de nacimiento", [1993, 9, 29], ["entrada", "soltera", "manana"]),
  P("Kevin, 18, gamer", "vive de rachas", [2008, 4, 4], ["racha", "coleccion", "jugar", "manana", "estancia"], { falta: [8] }),
  P("Rosa, 52, Cobán", "comparte todo en WhatsApp", [1974, 12, 24], ["whatsapp", "receptor", "grande", "texto"], { zoom: 1.3, gente: [mama] }),
  P("Emily, 22, San Salvador", "leía apps de zodiaco, odia la publicidad", [2004, 1, 9], ["sinAnuncios", "nuevo2", "soltera", "coleccion"]),
  P("Fernanda, 28, Ciudad de México", "terapia y diario", [1998, 10, 31], ["soltera", "nuevo2", "manana"]),
  P("Valeria, 26, Bogotá", "tiene 12 amigas que comparar", [2000, 2, 29], ["gente", "whatsapp", "bisiesto", "estancia"], { gente: Array.from({ length: 12 }, (_, i) => g("Amiga " + (i + 1), "amistad", 1998 + i % 5, 1 + i, 3 + i * 2)) }),
  P("Jorge, 39, chofer", "solo mira al arrancar el día", [1987, 7, 7], ["corto", "manana", "racha"], { falta: [3] }),
  P("Alejandra, 30, turno de noche", "duerme de día", [1996, 5, 5], ["corto", "coleccion"]),
  P("Mr. Kim, 54, 봉제공장 관리자", "coreano en Guatemala", [1972, 3, 15], ["idioma", "porque", "texto", "jugar"], { lang: "ko" }),
  P("민지, 25, 교환학생", "coreana, aprende español", [2001, 8, 19], ["idioma", "jugar", "coleccion", "soltera"], { lang: "ko" }),
  P("Ashley, 21, Los Ángeles", "hija de guatemaltecos", [2005, 11, 11], ["idioma", "coreano", "jugar", "whatsapp", "nawal"], { lang: "en" }),
  P("Tía Blanca, 63", "se le olvida un día y se desanima", [1963, 1, 6], ["racha", "grande", "manana", "entrada"], { zoom: 1.3, falta: [4, 10] }),
  P("Mynor, 44, divorciado", "no quiere que le hablen de pareja", [1982, 6, 18], ["soltera", "fe", "corto"]),
  P("Dulce, 17, Petén", "celular compartido con la hermana", [2009, 12, 15], ["borrar", "priv", "jugar", "coreano"]),
  P("Herber, 36, gimnasio", "se aburre a la semana", [1990, 8, 27], ["nuevo2", "racha", "coleccion", "jugar", "manana"], { falta: [7] }),
  P("Lupita, 48, costurera", "lee despacio, poca escuela", [1978, 5, 20], ["entrada", "texto", "grande", "corto", "fe"], { zoom: 1.3, w: 360, h: 640 }),
];
