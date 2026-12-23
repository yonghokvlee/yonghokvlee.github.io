// Treinta y seis personas inventadas. OJO: nadie de esta lista existe; edad, minutos libres, maña y gusto son SUPUESTOS.
// libre: minutos al día. reunion: chance diaria de estar en grupo. ruido: qué tan seguido juega sin pensar (4 experto, 24 torpe). seg: segundos por jugada.
// solo: gusto por jugar solo. sabe: cuánto le sirve la trivia chapina. avisa: chance de aceptar avisos.
export const PERSONAS = [
  ['Andrea', 22, 'zona 18, capital; camina y va en bus', 25, 0.12, 12, 2.5, 1.2, 1, 0.3], ['Kevin', 17, 'Mixco; colegio, juega Free Fire', 40, 0.2, 9, 2, 0.8, 0.7, 0.2],
  ['Mayra', 34, 'Villa Nueva; dos hijos y maquila', 12, 0.15, 14, 3, 1.1, 1, 0.2], ['Don Beto', 58, 'Xela; tienda propia', 20, 0.12, 22, 5, 0.9, 1.2, 0.1],
  ['Lucía', 27, 'zona 10; call center, bilingüe', 18, 0.1, 9, 2.2, 1.2, 0.9, 0.3], ['Josué', 24, 'Escuintla; motorista de entregas', 15, 0.1, 13, 2.6, 1, 0.9, 0.15],
  ['Doña Tere', 66, 'Antigua; abuela, letra grande', 30, 0.16, 26, 6, 1, 1.3, 0.05], ['Marvin', 31, 'Cobán; maestro de primaria', 14, 0.25, 12, 3, 0.9, 1.3, 0.25],
  ['Ximena', 15, 'San Cristóbal; TikTok', 35, 0.22, 11, 2, 0.7, 0.6, 0.15], ['Wendy', 29, 'Huehue; ventas, datos contados', 16, 0.15, 14, 3, 1.1, 1, 0.2],
  ['Carlos', 42, 'Zacapa; contador', 12, 0.12, 10, 2.8, 1, 1, 0.15], ['Sheny', 20, 'USAC; estudia y trabaja', 14, 0.14, 11, 2.4, 1.1, 1, 0.35],
  ['Edwin', 38, 'Los Ángeles, EE. UU.; de San Marcos', 22, 0.1, 14, 3, 1.1, 1.3, 0.25], ['Heidy', 26, 'Houston, EE. UU.; hija de chapines', 20, 0.1, 11, 2.4, 1.1, 0.8, 0.25],
  ['Minjun', 33, 'capital; coreano, gerente', 15, 0.06, 9, 2.4, 1.1, 0.4, 0.2], ['Elías', 19, 'Sololá; español de segunda lengua', 24, 0.15, 13, 2.8, 1.1, 0.7, 0.2],
  ['Paola', 36, 'Mazate; enfermera de turnos', 18, 0.1, 14, 3, 1.2, 1, 0.2], ['Rodrigo', 28, 'zona 15; gamer de Block Blast', 25, 0.08, 4, 2, 1.4, 0.6, 0.1],
  ['Irma', 49, 'Jutiapa; cocina, familia grande', 14, 0.25, 20, 4, 0.9, 1.2, 0.1], ['Gustavo', 53, 'Puerto Barrios; pescador, poca señal', 25, 0.15, 22, 4.5, 0.9, 1.1, 0.05],
  ['Diego', 13, 'Chimaltenango; usa el teléfono de su mamá', 30, 0.2, 13, 2.2, 1, 0.7, 0.05], ['Fátima', 18, 'Xela; recién graduada, busca trabajo', 35, 0.16, 11, 2.3, 1.1, 1, 0.35],
  ['Brandon', 21, 'Villa Nueva; mecánico, juega en el bus', 20, 0.16, 12, 2.4, 1, 0.9, 0.15], ['Gaby', 25, 'Carretera a El Salvador; diseñadora', 15, 0.18, 10, 2.4, 0.9, 0.9, 0.25],
  ['Marlon', 27, 'Jalapa; policía, turnos largos', 28, 0.1, 13, 2.8, 1.1, 1.1, 0.2], ['Estefany', 30, 'Amatitlán; ama de casa con bebé', 22, 0.12, 15, 3, 1.2, 1, 0.3],
  ['Pablo', 32, 'capital; programador, se aburre rápido', 14, 0.1, 6, 2, 0.7, 0.8, 0.15], ['Rosa', 35, 'Totonicapán; tejedora, poco español escrito', 18, 0.14, 19, 4, 1, 0.6, 0.1],
  ['Nery', 37, 'Petén; guía de turistas', 16, 0.2, 14, 3, 0.9, 1.4, 0.15], ['Claudia', 40, 'Mixco; tres hijos adolescentes', 12, 0.28, 15, 3.2, 1, 1.1, 0.2],
  ['Byron', 44, 'Boston, EE. UU.; construcción, de Chiquimula', 20, 0.1, 16, 3.2, 1.1, 1.3, 0.2], ['Sandra', 47, 'San Marcos; maestra, manda todo por WhatsApp', 18, 0.2, 17, 3.6, 1, 1.3, 0.2],
  ['Don Chepe', 61, 'Escuintla; jubilado, vista cansada', 45, 0.12, 24, 5.5, 1.1, 1.3, 0.05], ['Camila', 16, 'zona 14; colegio bilingüe', 25, 0.2, 9, 2, 0.7, 0.6, 0.25],
  ['Kenia', 23, 'Izabal; trabaja en hotel', 18, 0.15, 13, 2.6, 1.1, 1, 0.25], ['Óscar', 50, 'Quiché; bus extraurbano, espera pasaje', 30, 0.1, 18, 3.8, 1.1, 1.3, 0.1],
].map(([n, edad, de, libre, reunion, ruido, seg, solo, sabe, avisa]) => ({ n, edad, de, libre, reunion, ruido, seg, solo, sabe, avisa }));
