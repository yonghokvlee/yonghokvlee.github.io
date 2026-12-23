// 36 personas inventadas. r: rapidez (s por toque), m: memoria, e: errores, dias: días de juego por visita, prob: probabilidad de abrir la app un día cualquiera al inicio, gusta: qué busca
const L = (nombre, edad, r, m, e, turnos, prob, gusta) => ({ nombre, edad, r, m, e, turnos, prob, gusta });
export const PERSONAS = [
  L('Marta, tendera, Mixco', 46, .75, .8, .03, 3, .6, 'vecinos'), L('Diego, estudiante, zona 18', 17, .48, .6, .05, 5, .55, 'velocidad'), L('Doña Rosa, jubilada, Xela', 67, 1.35, .45, .06, 2, .6, 'vecinos'),
  L('Karla, maquila, Villa Nueva', 28, .62, .65, .04, 2, .5, 'crecer'), L('Andy, 11 años, Escuintla', 11, .6, .7, .08, 5, .6, 'sorpresa'), L('Luis, piloto de bus', 39, .8, .5, .06, 2, .4, 'velocidad'),
  L('Sheny, vendedora, Cobán', 24, .58, .7, .04, 3, .5, 'coleccion'), L('Byron, guardia nocturno', 33, .7, .6, .04, 6, .6, 'crecer'), L('Seño Ana, maestra', 41, .72, .85, .02, 2, .45, 'vecinos'),
  L('Josué, repartidor', 22, .5, .55, .07, 2, .45, 'velocidad'), L('Paola, contadora', 31, .6, .8, .02, 2, .4, 'crecer'), L('Mía, 8 años', 8, .95, .5, .12, 4, .5, 'sorpresa'),
  L('Don Julio, tendero, Jutiapa', 58, 1.1, .75, .05, 2, .45, 'vecinos'), L('Gaby, universitaria', 20, .5, .75, .03, 3, .5, 'coleccion'), L('Wilmer, mecánico', 36, .78, .5, .06, 2, .35, 'velocidad'),
  L('Ingrid, ama de casa, Petén', 35, .7, .7, .04, 3, .55, 'crecer'), L('Tito, 14 años, Zacapa', 14, .45, .6, .06, 6, .6, 'velocidad'), L('Lucía, enfermera', 29, .57, .8, .02, 1, .4, 'vecinos'),
  L('Carlos, emigrado, Houston', 44, .8, .7, .04, 2, .45, 'vecinos'), L('Emily, Guatemalan-American', 19, .5, .65, .04, 3, .45, 'coleccion'), L('Jenny, Los Angeles', 27, .55, .7, .03, 2, .4, 'crecer'),
  L('Minji, 서울 직장인', 30, .5, .8, .02, 2, .4, 'coleccion'), L('영호 부장, 과테말라 공장', 45, .7, .75, .03, 2, .45, 'crecer'), L('수진, 과테말라 교민', 38, .65, .75, .03, 2, .45, 'vecinos'),
  L('Fernanda, CDMX', 25, .54, .7, .03, 3, .45, 'coleccion'), L('Kevin, San Salvador', 21, .5, .6, .05, 3, .45, 'velocidad'), L('Yessenia, Tegucigalpa', 32, .68, .65, .05, 3, .5, 'crecer'),
  L('Abuela Tencha, Antigua', 74, 1.7, .35, .08, 1, .5, 'vecinos'), L('Pedro, agricultor', 50, 1.05, .6, .07, 1, .35, 'crecer'), L('Alejandra, diseñadora', 28, .52, .75, .02, 1, .3, 'sorpresa'),
  L('Rony, gamer', 18, .38, .7, .04, 5, .45, 'velocidad'), L('Nely, comerciante, Chichi', 40, .82, .8, .04, 2, .45, 'crecer'), L('Sofía, 10 años, bilingüe', 10, .7, .65, .07, 4, .55, 'coleccion'),
  L('Mario, taxista', 52, .95, .55, .06, 3, .45, 'vecinos'), L('Tom, tourist, Lake Atitlán', 34, .6, .6, .04, 2, .3, 'sorpresa'), L('Débora, call center', 23, .47, .7, .03, 4, .5, 'velocidad'),
];
