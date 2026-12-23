// 32 lectores inventados. Son supuestos para encontrar fallas del diseño, no datos de niños reales.
// [nombre, edad, sabe, aprende, olvida, atencion(min), torpeza, apoyo, ganas, quién es]
//  sabe: unidades que ya domina · aprende: cuánto fija por repetición · apoyo: adulto cerca · ganas: base para volver
const F = [
  ["Mateo", 4, 0, .13, .20, 4, .10, .8, .55, "preprimaria, mamá al lado"], ["Sofía", 4, 0, .16, .18, 5, .08, .5, .60, "preprimaria, le gustan los animales"],
  ["Diego", 5, 0, .15, .18, 4, .09, .3, .50, "solo con la tablet"], ["Valentina", 5, 1, .20, .15, 6, .05, .6, .65, "sabe las vocales"],
  ["Santiago", 5, 0, .10, .24, 3.5, .10, .2, .40, "se distrae rápido"], ["Camila", 5, 0, .18, .16, 6, .05, .9, .70, "lee con la abuela"],
  ["Sebastián", 6, 1, .20, .14, 7, .04, .4, .60, "primero primaria"], ["Isabella", 6, 3, .24, .12, 8, .03, .5, .70, "primero, va adelantada"],
  ["Emiliano", 6, 0, .12, .20, 5, .05, .2, .45, "primero, va atrasado"], ["Ximena", 6, 2, .20, .14, 7, .04, .7, .65, "primero, escuela pública"],
  ["Ángel", 6, 0, .08, .25, 5, .06, .6, .50, "le cuesta mucho leer"], ["Regina", 6, 4, .22, .13, 8, .03, .3, .55, "colegio privado"],
  ["Juan José", 7, 2, .13, .18, 7, .04, .2, .45, "repite primero"], ["Dulce", 7, 6, .22, .12, 9, .02, .3, .55, "segundo, lee despacio"],
  ["Kevin", 7, 1, .10, .22, 5, .04, .1, .35, "prefiere los videojuegos"], ["Marisol", 7, 3, .17, .15, 8, .03, .5, .60, "habla k'iche' en casa"],
  ["Pedro", 6, 0, .13, .18, 6, .05, .3, .55, "habla q'eqchi' en casa"], ["Lucía", 8, 8, .20, .12, 9, .02, .2, .45, "tercero, se salta letras"],
  ["Tomás", 8, 5, .11, .20, 7, .03, .5, .40, "lectura muy lenta"], ["Emma", 6, 1, .20, .14, 7, .04, .8, .65, "vive en EE. UU., familia en inglés"],
  ["Noah", 7, 4, .20, .15, 7, .03, .7, .55, "programa bilingüe en EE. UU."], ["Min-jun", 6, 0, .19, .14, 7, .04, .9, .65, "familia coreana en Guatemala"],
  ["Seo-yeon", 5, 0, .17, .16, 6, .05, .9, .65, "familia coreana, preprimaria"], ["Ji-ho", 8, 5, .22, .12, 9, .02, .5, .55, "coreano, colegio en español"],
  ["Andrea", 5, 0, .17, .17, 5, .06, .7, .60, "comparte el teléfono con dos hermanos"], ["Gael", 4, 0, .09, .26, 3, .14, .6, .45, "el más pequeño, dedos torpes"],
  ["Renata", 5, 2, .21, .14, 6, .05, .4, .65, "le encanta coleccionar"], ["Iker", 6, 1, .15, .17, 4, .05, .1, .40, "abandona si se equivoca"],
  ["Doña Marta", 48, 1, .12, .16, 12, .03, .2, .60, "adulta que no fue a la escuela"], ["Don Chepe", 61, 0, .08, .20, 12, .06, .4, .50, "adulto mayor, ve poco de cerca"],
  ["Lesly", 7, 9, .22, .12, 8, .02, .4, .50, "le faltan las sílabas trabadas"], ["Axel", 6, 0, .16, .17, 6, .05, .0, .45, "sin internet, teléfono viejo"]
];
export const PERSONAS = F.map(([n, edad, sabe, aprende, olvida, atencion, torpeza, apoyo, ganas, q], i) => ({ i, n, edad, sabe, aprende, olvida, atencion, torpeza, apoyo, ganas, q }));
