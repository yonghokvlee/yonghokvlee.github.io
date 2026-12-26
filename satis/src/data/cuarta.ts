import { ejemplo } from './ejemplos.ts';
import type { Fila, Materia } from './tipos.ts';
/** Cuarta tanda (ronda 12): quien empieza en diciembre y lleva una sola prueba necesita cinco meses de preguntas, no dos. */
type R5 = [string, string, string, string, string];
const LECTURAS: [string, [1 | 2 | 3, string, string, string, string, string, string][]][] = [
  ['En Chichicastenango, el mercado empieza de noche. Los vendedores llegan la tarde anterior, arman sus puestos con luz de linterna y duermen junto a la mercadería. Cuando amanece y bajan los primeros buses, todo parece haber estado allí desde siempre.', [
    [2, '¿Por qué «todo parece haber estado allí desde siempre»?', 'El trabajo se hizo mientras nadie miraba', 'El mercado nunca se desarma', 'Los puestos son de cemento', 'Los turistas llegan tarde', 'Los puestos se arman de noche y el visitante solo ve el resultado.'],
    [1, '¿Dónde duermen los vendedores?', 'Junto a la mercadería', 'En los buses', 'En un hotel', 'En la iglesia', 'Lo dice la segunda oración.'],
    [2, '¿Cuál es la idea principal?', 'Detrás del mercado hay una noche de trabajo', 'Los buses bajan muy temprano', 'Las linternas alumbran poco', 'Hay demasiados vendedores', 'Todo el texto muestra lo que pasa antes de abrir.']]],
  ['Las abejas hacen miel, pero su otro trabajo pesa más: al pasar de flor en flor llevan polen, y gracias a eso muchas plantas dan fruto. Sin abejas habría menos café, menos güisquil y menos aguacate. Cuidarlas no es un gesto de cariño: es cuidar la comida.', [
    [2, '¿Qué quiere lograr el autor?', 'Convencer de cuidar a las abejas', 'Enseñar a cosechar miel', 'Contar un cuento', 'Describir una flor', 'Da razones para llegar a una conclusión.'],
    [2, 'Según el texto, ¿por qué habría menos aguacate sin abejas?', 'Menos flores llegarían a dar fruto', 'La miel lo alimenta', 'Las abejas lo cosechan', 'Se lo comerían otros insectos', 'El polen que llevan permite que la planta dé fruto.'],
    [3, '«No es un gesto de cariño: es cuidar la comida.» ¿Qué hace el autor?', 'Cambia un motivo sentimental por uno práctico', 'Dice que no quiere a las abejas', 'Se burla del lector', 'Repite la misma idea', 'Opone cariño y necesidad para dar más fuerza al argumento.']]],
  ['Don Chepe arreglaba relojes en un cuarto sin reloj. Cuando le preguntaban la hora, miraba por la ventana. «Los relojes ajenos mienten todos distinto», decía, y volvía a su lupa.', [
    [2, '¿Qué contradicción llama la atención en el texto?', 'Repara relojes, pero no usa ninguno', 'Tiene lupa, pero no ve', 'Tiene ventana, pero está cerrada', 'Trabaja, pero no cobra', 'Es lo curioso del personaje desde la primera oración.'],
    [3, '¿Por qué dice que los relojes ajenos mienten?', 'Llegan a sus manos descompuestos', 'Sus dueños son mentirosos', 'Son relojes de juguete', 'Él los atrasa a propósito', 'Le llevan relojes que fallan, cada uno a su manera.'],
    [2, '¿Cómo sabe la hora don Chepe?', 'Por la luz de afuera', 'Por la radio', 'Por su lupa', 'Por el celular', 'El texto no lo dice, pero cuenta que mira por la ventana: se guía por la luz.']]],
  ['Para sembrar güisquil: 1. Escogé un güisquil maduro que ya tenga brote. 2. Poné tierra suelta en un lugar con sol. 3. Enterralo inclinado, con el brote hacia afuera. 4. Echale agua cada dos días. La guía necesita de dónde agarrarse, así que poné un lazo o una cerca.', [
    [1, '¿Qué tipo de texto es?', 'Instructivo', 'Narrativo', 'Argumentativo', 'Lírico', 'Da pasos en orden para hacer algo.'],
    [2, '¿Qué pasaría si no se pone lazo ni cerca?', 'La guía no tendría dónde subir', 'El brote saldría hacia abajo', 'No haría falta regarlo', 'La tierra se secaría', 'El texto dice que necesita de dónde agarrarse.'],
    [1, '¿Cada cuánto se riega?', 'Cada dos días', 'Todos los días', 'Una vez por semana', 'Solo al sembrarlo', 'Está en el paso 4.']]],
  ['En 1976, un terremoto despertó a Guatemala a las tres de la mañana. En muchos pueblos cayeron las casas de adobe, porque sus paredes pesadas no resistieron el movimiento. Después se construyó más con block y hierro. No fue una moda: fue una lección cara.', [
    [2, '¿Por qué cayeron tantas casas de adobe?', 'Sus paredes pesadas no resistieron', 'Eran demasiado altas', 'Estaban abandonadas', 'Les faltaba pintura', 'La causa está después de «porque».'],
    [3, '¿Qué significa «una lección cara»?', 'Se aprendió con mucho sufrimiento', 'El hierro subió de precio', 'Las clases eran costosas', 'Nadie quiso aprender', 'Es sentido figurado: el costo fueron las pérdidas.'],
    [2, '¿Qué relación hay entre el terremoto y el uso de block?', 'Causa y consecuencia', 'Semejanza', 'Definición', 'Ejemplo', 'Primero ocurrió el terremoto y por eso cambió la construcción.']]],
  ['Algunos dicen que leer en el teléfono no es leer. Pero las palabras son las mismas en papel o en pantalla. Lo que cambia es la atención: el teléfono interrumpe, el libro no. El problema no es la pantalla, sino las notificaciones.', [
    [2, '¿Cuál es la tesis del autor?', 'El problema son las interrupciones, no la pantalla', 'Leer en el teléfono no es leer', 'El papel siempre es mejor', 'Las palabras cambian en pantalla', 'Está en la última oración.'],
    [2, '¿Qué función cumple la primera oración?', 'Presenta la opinión que se va a discutir', 'Da la conclusión', 'Cuenta una anécdota', 'Define una palabra', 'El «pero» que sigue muestra que el autor la discute.'],
    [2, 'Según el texto, ¿qué ventaja tiene el libro?', 'No interrumpe', 'Pesa menos', 'Tiene mejores palabras', 'Es más barato', 'Lo opone al teléfono, que sí interrumpe.']]],
  ['La niña guardó la semilla en una caja, para que nadie se la robara. Todos los días abría la caja y la semilla seguía igual. Su hermano enterró la suya y la perdió de vista. En mayo, él tenía sombra.', [
    [3, '¿Qué enseña el relato?', 'Para que algo crezca hay que arriesgarlo', 'No hay que confiar en los hermanos', 'Las cajas dañan las semillas', 'Es mejor guardar que gastar', 'Quien soltó la semilla obtuvo un árbol; quien la guardó, nada.'],
    [2, '¿Qué quiere decir «él tenía sombra»?', 'Su semilla se volvió árbol', 'Se escondió del sol', 'Estaba triste', 'Compró un paraguas', 'La sombra es la del árbol que creció.'],
    [1, '¿Dónde guardó la niña su semilla?', 'En una caja', 'En la tierra', 'En un frasco', 'En su bolsillo', 'Lo dice la primera oración.']]],
  ['La camioneta de las seis va llena, pero va callada. Unos duermen parados, otros repasan apuntes con la luz del teléfono. Nadie habla porque todos saben que ese es el último rato propio del día.', [
    [2, '¿Por qué nadie habla en la camioneta?', 'Todos cuidan su último rato propio', 'El piloto lo prohíbe', 'Todos están enojados', 'Nadie se conoce', 'Lo explica la última oración.'],
    [2, '¿A qué momento del día se refiere más probablemente el texto?', 'A la mañana, antes de la jornada', 'Al mediodía', 'A la hora de almuerzo', 'A la medianoche', 'Va gente dormida y todavía les espera todo el día.'],
    [2, '¿Qué contraste presenta la primera oración?', 'Mucha gente y poco ruido', 'Mucha luz y poca gente', 'Mucho calor y poca agua', 'Mucha prisa y poco tiempo', '«Llena, pero callada».']]],
];
const DIFICILES: R5[] = [['lacónico', 'breve', 'hablador', 'lejano', 'triste'], ['perspicaz', 'agudo', 'torpe', 'persistente', 'peligroso'], ['inocuo', 'inofensivo', 'dañino', 'vacío', 'culpable'], ['exiguo', 'escaso', 'abundante', 'exigente', 'antiguo'], ['acérrimo', 'tenaz', 'débil', 'ácido', 'cercano'], ['soslayar', 'evitar', 'enfrentar', 'sospechar', 'solicitar'], ['vetusto', 'viejo', 'nuevo', 'prohibido', 'vestido'], ['idóneo', 'adecuado', 'inútil', 'idéntico', 'ideológico'], ['dilucidar', 'aclarar', 'confundir', 'diluir', 'demorar'], ['paupérrimo', 'muy pobre', 'muy rico', 'muy puro', 'muy peor'], ['fehaciente', 'que prueba algo', 'dudoso', 'que tiene fe', 'fechado'], ['reticente', 'reservado', 'entusiasta', 'repetido', 'retirado']];
const CONTRARIOS: R5[] = [['altruismo', 'egoísmo', 'generosidad', 'heroísmo', 'optimismo'], ['nocivo', 'beneficioso', 'dañino', 'nocturno', 'tóxico'], ['explícito', 'implícito', 'claro', 'exacto', 'evidente'], ['pródigo', 'tacaño', 'derrochador', 'generoso', 'famoso'], ['apático', 'entusiasta', 'indiferente', 'enfermo', 'antipático'], ['perenne', 'pasajero', 'eterno', 'continuo', 'verde'], ['frugal', 'excesivo', 'moderado', 'frutal', 'sencillo'], ['innato', 'aprendido', 'natural', 'nativo', 'propio'], ['ecuánime', 'parcial', 'justo', 'sereno', 'imparcial'], ['superfluo', 'necesario', 'sobrante', 'superficial', 'inútil']];
const BIEN: R5[] = [['Exuberante', 'Exhuberante', 'Exuverante', 'Exhuverante', 'No lleva h, aunque muchos la agregan.'], ['Prever', 'Preveer', 'Preber', 'Prevér', 'Es pre + ver, con una sola e al final.'], ['Hallazgo', 'Hayazgo', 'Allazgo', 'Hallasgo', 'Viene de hallar, que lleva h y ll.'], ['Zambullir', 'Sambullir', 'Zanbullir', 'Zambuyir', 'Antes de b va m, y se escribe con ll.'], ['Desahucio', 'Desaucio', 'Desahusio', 'Dezahucio', 'La h va en medio, aunque no suene.'], ['Escasez', 'Escacez', 'Escases', 'Excasez', 'Viene de escaso: s primero y z al final.'], ['Convalecencia', 'Convalescencia', 'Combalecencia', 'Convalecensia', 'Solo lleva c, no sc.'], ['Ha habido', 'A habido', 'Ha avido', 'Ah habido', 'Las dos son formas del verbo haber y llevan h.'], ['Inherente', 'Inerente', 'Inherénte', 'Inerénte', 'Lleva h en medio, como adherir.'], ['Enhebrar', 'Enebrar', 'Enhevrar', 'Henebrar', 'Viene de hebra: conserva la h.'], ['Raíces', 'Raices', 'Raízes', 'Ráices', 'La z cambia a c en plural y la í lleva tilde por el hiato.'], ['Alcohol', 'Alcol', 'Alchol', 'Alcohól', 'Lleva h entre las dos o.']];
const FIG: [string, string, string, string, string, string][] = [['«Pidió la mano de mi hermana.» (se quiere casar con ella)', 'sinécdoque', 'hipérbole', 'aliteración', 'antítesis', 'Nombra la parte, la mano, por el todo, la persona.'], ['«Un silencio ensordecedor llenó el aula.»', 'oxímoron', 'símil', 'anáfora', 'onomatopeya', 'Junta dos palabras que se contradicen.'], ['«Del monte en la ladera, por mi mano plantado tengo un huerto.»', 'hipérbaton', 'hipérbole', 'ironía', 'símil', 'Cambia el orden normal de la oración.'], ['«Llegué, vi, vencí.»', 'asíndeton', 'polisíndeton', 'metáfora', 'hipérbaton', 'Quita las conjunciones entre los verbos.'], ['«Y corre y salta y grita y ríe.»', 'polisíndeton', 'asíndeton', 'elipsis', 'símil', 'Repite la conjunción «y» más de lo necesario.'], ['«La blanca nieve cubría el camino.»', 'epíteto', 'antítesis', 'ironía', 'anáfora', 'El adjetivo dice una cualidad que la nieve ya tiene.']];
const LEN: [number, ...Fila][] = [
  [0, 3, '«Si no comés, te vas a enfermar.» ¿Qué dos funciones se combinan?', 'Informativa y apelativa', 'Poética y fática', 'Emotiva y metalingüística', 'Fática y poética', 'Da un dato y a la vez busca que la persona haga algo.'],
  [0, 2, '«Todos los de ese pueblo son tacaños: conocí a uno que lo era.» ¿Qué falacia es?', 'Generalización apresurada', 'Ad baculum', 'Petición de principio', 'Apelación a la piedad', 'De un solo caso saca una regla para todos.'],
  [0, 2, '«Si no votás por mí, te va a ir mal.» ¿Qué falacia es?', 'Ad baculum', 'Ad populum', 'Falsa causa', 'Generalización apresurada', 'Usa una amenaza en lugar de una razón.'],
  [0, 2, '«Póngame buena nota: mi abuelita está enferma.» ¿Qué falacia es?', 'Apelación a la piedad', 'Ad hominem', 'Ad baculum', 'Círculo vicioso', 'Busca lástima en lugar de dar razones.'],
  [1, 2, '¿Cuántos fonemas tiene la palabra «queso»?', '4', '5', '3', '2', 'La u no suena: k-e-s-o.'],
  [1, 3, '¿Cuántos morfemas tiene «niñas»?', '3', '1', '2', '5', 'niñ- (raíz), -a- (femenino) y -s (plural).'],
  [1, 2, 'En «deshacer», ¿cuál es el prefijo?', 'des-', 'hacer', '-er', 'desha-', 'Des- indica la acción contraria.'],
  [1, 2, 'La escritura es una representación de la lengua. ¿Cómo se llama cada letra como unidad escrita?', 'Grafema', 'Fonema', 'Morfema', 'Lexema', 'El fonema es sonido; el grafema, letra.'],
  [3, 2, '«El perro de mi vecino ladra.» ¿Cuál es el núcleo del sujeto?', 'perro', 'vecino', 'mi', 'ladra', 'Es el sustantivo principal; «de mi vecino» lo acompaña.'],
  [3, 2, '«Ana es doctora.» ¿Qué tipo de predicado tiene?', 'Nominal', 'Verbal', 'Tácito', 'Compuesto', 'Lleva verbo copulativo, ser, y un atributo.'],
  [3, 2, '«La cena fue preparada por Luis.» ¿En qué voz está?', 'Pasiva', 'Activa', 'Refleja', 'Imperativa', 'El sujeto, la cena, recibe la acción.'],
  [3, 3, '«Quiero que vengás.» ¿Qué función cumple «que vengás»?', 'Objeto directo', 'Sujeto', 'Objeto indirecto', 'Circunstancial de lugar', '¿Qué quiero? Que vengás.'],
  [3, 2, '«Estudia en la biblioteca.» ¿Qué es «en la biblioteca»?', 'Circunstancial de lugar', 'Objeto directo', 'Sujeto', 'Objeto indirecto', 'Responde a ¿dónde?'],
  [3, 2, '¿Cuál es un participio irregular?', 'escrito', 'cantado', 'comido', 'vivido', 'No termina en -ado ni en -ido.'],
  [3, 2, '¿Cuál verbo es impersonal?', 'llover', 'comer', 'correr', 'pensar', 'No tiene quien haga la acción: llueve.'],
  [4, 2, '¿Cuál conector expresa oposición?', 'no obstante', 'por consiguiente', 'asimismo', 'en resumen', 'Equivale a «sin embargo».'],
  [4, 2, '¿Cuál conector expresa consecuencia?', 'por consiguiente', 'aunque', 'en cambio', 'por ejemplo', 'Equivale a «por lo tanto».'],
  [4, 2, '«Trajo lo necesario___ agua, lazo y linterna.» ¿Qué signo va?', 'Dos puntos', 'Punto y coma', 'Coma', 'Punto final', 'Los dos puntos anuncian una lista.'],
  [4, 2, 'Un párrafo que empieza con la idea principal y luego la explica es…', 'deductivo', 'inductivo', 'cronológico', 'dialogado', 'Va de lo general a lo particular.'],
  [4, 2, '¿Qué trabajo breve presenta solo las ideas principales de un texto?', 'El resumen', 'La reseña', 'El ensayo', 'La entrevista', 'No agrega opinión propia.'],
  [4, 2, 'Para que un texto no se repita, «María llegó. María se sentó» se corrige con…', '«María llegó y se sentó»', '«María llegó. María sentó»', '«Llegó María María se sentó»', '«María llegó, María se sentó»', 'La conjunción une y se omite el sujeto repetido.'],
  [5, 2, 'Leer rápido un texto para encontrar una fecha es una lectura…', 'de búsqueda', 'crítica', 'recreativa', 'en voz alta', 'Solo se busca un dato específico.'],
  [5, 2, 'Una idea que el texto no dice, pero se deduce, está…', 'implícita', 'explícita', 'citada', 'omitida por error', 'Implícito es lo que se entiende sin estar escrito. Explícito es lo que se dice directamente.'],
  [5, 2, '¿Qué narrador conoce los pensamientos de todos los personajes?', 'Omnisciente', 'Testigo', 'Protagonista', 'En segunda persona', 'Omnisciente significa que todo lo sabe.'],
];
const MAT: [number, ...Fila][] = [
  [0, 2, '¿Cuántos símbolos distintos usa la numeración maya?', '3', '10', '20', '2', 'Punto, barra y concha.'],
  [0, 2, '¿Cuál es el mayor número que cabe en un solo nivel maya?', '19', '20', '9', '15', 'Tres barras y cuatro puntos: 15 + 4.'],
  [1, 2, 'p es verdadera y q es falsa. ¿Qué valor tiene p ↔ q?', 'Falsa', 'Verdadera', 'Las dos', 'No se puede saber', 'La bicondicional pide que valgan lo mismo.'],
  [1, 3, '¿Cuál es la negación de «algún estudiante faltó»?', 'Ningún estudiante faltó', 'Todos los estudiantes faltaron', 'Algún estudiante no faltó', 'Un estudiante faltó', 'Negar «al menos uno» es decir «ninguno».'],
  [1, 3, 'La negación de p → q es…', 'p ∧ ¬q', '¬p → ¬q', '¬p ∧ q', 'q → p', 'La condicional solo falla si p se cumple y q no.'],
  [1, 2, 'A = {1, 2, 3} y B = {3, 4}. ¿Cuál es A ∩ B?', '{3}', '{1, 2, 3, 4}', '{1, 2}', '{4}', 'La intersección tiene lo que está en los dos.'],
  [1, 2, 'A = {1, 2, 3} y B = {3, 4}. ¿Cuántos elementos tiene A ∪ B?', '4', '5', '1', '3', 'La unión es {1, 2, 3, 4}: el 3 se cuenta una vez.'],
  [2, 2, '¿Cuál de estos números es racional?', '0.333…', 'π', '√5', '√2', 'Es 1/3: se puede escribir como fracción.'],
  [2, 3, '¿Cuánto es (2 + 3i) + (1 − i)?', '3 + 2i', '3 + 4i', '1 + 2i', '2 − 3i', 'Se suman las partes reales y las imaginarias.'],
  [2, 2, '¿Cuánto es √50 simplificado?', '5√2', '2√5', '25√2', '10√5', '50 = 25 × 2 y √25 = 5.'],
  [3, 2, 'De 40 estudiantes ganaron 30. ¿Qué porcentaje ganó?', '75 %', '70 %', '30 %', '25 %', '30 ÷ 40 = 0.75.'],
  [4, 2, '¿Cuál es el residuo de dividir x² + 1 entre x − 1?', '2', '0', '1', '−1', 'Se evalúa en x = 1: 1 + 1 = 2.'],
  [6, 3, '(x² − 9)/(x + 3), con x ≠ −3, es igual a…', 'x − 3', 'x + 3', 'x² − 3', 'x − 9', 'x² − 9 = (x + 3)(x − 3). Se cancela x + 3, que está arriba y abajo, y queda x − 3.'],
  [5, 3, '¿Cuántas soluciones reales tiene x² + 4 = 0?', 'Ninguna', 'Una', 'Dos', 'Infinitas', 'Ningún número real al cuadrado da −4.'],
  [5, 2, 'Si |x − 2| = 3, ¿cuáles son las soluciones?', '5 y −1', '5 y 1', '3 y −3', 'Solo 5', 'x − 2 puede ser 3 o −3.'],
  [6, 3, 'Factorizá x³ − 27.', '(x − 3)(x² + 3x + 9)', '(x − 3)³', '(x + 3)(x² − 3x + 9)', '(x − 9)(x² + 3)', 'Diferencia de cubos: a³ − b³ = (a − b)(a² + ab + b²).'],
  [6, 3, 'Factorizá 2x² + 7x + 3.', '(2x + 1)(x + 3)', '(2x + 3)(x + 1)', '(x + 7)(2x + 3)', '2(x + 1)(x + 3)', '2x·3 + 1·x = 7x.'],
  [7, 2, 'log₂ 8 es igual a…', '3', '4', '16', '2', 'El 2 se multiplica 3 veces para dar 8: 2³ = 8.'],
  [7, 2, 'log 100, en base 10, es igual a…', '2', '10', '50', '1', 'Es el exponente al que se eleva 10: 10² = 100.'],
  [7, 3, 'Si f(x) = 2x y g(x) = x + 3, ¿cuánto es f(g(1))?', '8', '5', '4', '6', 'g(1) = 4 y f(4) = 8.'],
  [8, 2, 'El radio de un círculo se duplica. ¿Qué pasa con su área?', 'Se multiplica por 4', 'Se duplica', 'Se multiplica por 8', 'No cambia', 'El área depende de r²: (2r)² = 4r².'],
  [8, 2, 'Dos rectas paralelas cortadas por otra forman ángulos alternos internos…', 'iguales', 'que suman 90°', 'que suman 360°', 'siempre rectos', 'Es una propiedad de las paralelas.'],
  [9, 2, '¿Cuánto vale sen²x + cos²x?', '1', '0', '2', 'Depende de x', 'Vale 1 para cualquier ángulo: es Pitágoras con hipotenusa 1.'],
  [9, 2, '¿Cuánto vale cos 60°?', '1/2', '√3/2', '1', '√2/2', 'Es igual al seno de 30°.'],
  [9, 2, '¿Cuántos radianes son 180°?', 'π', '2π', 'π/2', '180π', 'La vuelta completa, 360°, son 2π.'],
  [10, 3, 'Lanzás dos dados. ¿Qué probabilidad hay de que sumen 7?', '1/6', '1/12', '7/36', '1/36', 'Hay 6 parejas de 36 que suman 7.'],
  [10, 2, 'La probabilidad de lluvia es 0.3. ¿Cuál es la de que no llueva?', '0.7', '0.3', '1.3', '0.5', 'Las dos suman 1.'],
];
const fila = (m: Materia) => ([t, ...f]: [number, ...Fila]): [Materia, number, ...Fila] => [m, t, ...f];
export const CUARTA: [Materia, number, ...Fila][] = [
  ...LECTURAS.flatMap(([l, ps]) => ps.map(([d, q, ok, a, b, c, x]): [Materia, number, ...Fila] => ['len', 5, d, q, ok, a, b, c, x, l])),
  ...DIFICILES.map(([p, ok, a, b, c]): [Materia, number, ...Fila] => ['len', 3, 3, `¿Qué significa «${p}»?`, ok, a, b, c, ejemplo(p)]),
  ...CONTRARIOS.map(([p, ok, a, b, c]): [Materia, number, ...Fila] => ['len', 3, 3, `¿Cuál es el antónimo de «${p}»?`, ok, a, b, c, ejemplo(p)]),
  ...BIEN.map(([ok, a, b, c, x]): [Materia, number, ...Fila] => ['len', 2, 3, '¿Cuál está bien escrita?', ok, a, b, c, x]),
  ...FIG.map(([q, ok, a, b, c, x]): [Materia, number, ...Fila] => ['len', 5, 3, `¿Qué figura literaria es? ${q}`, ok, a, b, c, x]),
  ...LEN.map(fila('len')), ...MAT.map(fila('mat')),
];
