import type { Fila, Materia } from './tipos.ts';
/** Quinta tanda (ronda 21): preguntas más difíciles de Lenguaje, Matemática y Física para quien practica todos los días durante meses. */
type R5 = [string, string, string, string, string];
const LECTURAS: [string, [1 | 2 | 3, string, string, string, string, string, string][]][] = [
  ['Se dice que el joven de hoy no lee. Los datos de las bibliotecas públicas cuentan otra cosa: los préstamos bajaron, pero las visitas subieron. Los jóvenes van, se sientan, usan el internet y leen en pantalla. Quizá no dejaron de leer: dejamos de contar bien.', [
    [3, '¿Qué critica el autor?', 'La forma de medir la lectura', 'A los jóvenes por no leer', 'A las bibliotecas por cerrar', 'El uso de internet', 'La última oración señala que se cuenta mal.'],
    [2, '¿Qué dato usa contra la idea de que los jóvenes no leen?', 'Las visitas subieron', 'Los préstamos bajaron', 'Hay más libros', 'Cerraron las librerías', 'Las visitas muestran que siguen yendo a leer.'],
    [2, '¿Qué función tiene «Quizá» en la última oración?', 'Presentar la idea como posible', 'Negar lo anterior', 'Dar una orden', 'Indicar tiempo', 'Expresa duda: el autor propone, no asegura.']]],
  ['La abuela tejía sin mirar las manos. Cada figura del güipil tenía su nombre: el pájaro, el camino, la semilla. «Esto se lee», me dijo un día. Yo había aprendido a leer en la escuela, pero ese día supe que era analfabeta de mi propia ropa.', [
    [3, '¿Qué quiere decir «analfabeta de mi propia ropa»?', 'No entendía el sentido de su tejido', 'No sabía leer ni escribir', 'No le gustaba vestirse así', 'No sabía coser', 'Compara no entender los símbolos con no saber leer.'],
    [2, '¿Qué idea defiende el texto sobre el tejido?', 'Que también es una forma de escritura', 'Que es un trabajo fácil', 'Que ya nadie lo hace', 'Que se aprende en la escuela', 'La abuela dice «esto se lee».'],
    [2, '¿Quién narra?', 'Una persona de la familia', 'La abuela', 'Una maestra', 'Un narrador que no participa', 'Dice «me dijo» y «mi propia ropa».']]],
  ['Un pueblo decidió multar a quien tirara basura. La basura bajó un mes y luego volvió. Otro pueblo puso basureros cada cien metros y no multó a nadie. La basura bajó y no volvió. A veces la gente no necesita castigo, sino un lugar donde hacer lo correcto.', [
    [2, '¿Qué método usa el texto para convencer?', 'Comparar dos casos', 'Citar una ley', 'Dar una definición', 'Contar un sueño', 'Muestra dos pueblos y sus resultados.'],
    [3, '¿Cuál objeción debilitaría más el argumento?', 'El segundo pueblo tenía mucha menos gente', 'Los basureros eran verdes', 'La multa se pagaba en quetzales', 'El texto es corto', 'Si los pueblos eran muy distintos, la diferencia puede no deberse a los basureros.'],
    [2, '¿Cuál es la conclusión del autor?', 'Facilitar lo correcto puede servir más que castigar', 'Las multas siempre funcionan', 'La gente es sucia', 'Hay que poner multas más altas', 'Está en la última oración.']]],
  ['El colibrí gasta tanta energía al volar que, si no come, puede morir en pocas horas. Por eso, en las noches frías baja la temperatura de su cuerpo y casi detiene su corazón. No duerme: se apaga. Al amanecer tarda varios minutos en volver.', [
    [2, '¿Para qué baja su temperatura el colibrí?', 'Para gastar menos energía', 'Para volar más rápido', 'Para esconderse', 'Para enfriar el nido', 'Es la solución al problema de la primera oración.'],
    [2, '«No duerme: se apaga.» ¿Qué recurso es?', 'Una metáfora', 'Una onomatopeya', 'Una enumeración', 'Una cita', 'Trata al ave como un aparato que se apaga.'],
    [2, '¿Qué relación hay entre la primera y la segunda oración?', 'Problema y solución', 'Todo y parte', 'Opinión y dato', 'Pregunta y respuesta', '«Por eso» introduce lo que el ave hace ante el problema.']]],
  ['Señor director: Le escribo por el ruido de los camiones frente a la escuela. En mi clase contamos las veces que la maestra tuvo que callarse: veintitrés en una mañana. No pedimos que los camiones desaparezcan, solo que pasen por la otra calle entre ocho y doce.', [
    [2, '¿Qué pide la carta?', 'Que los camiones usen otra calle por la mañana', 'Que cierren la escuela', 'Que prohíban los camiones', 'Que cambien a la maestra', 'La petición está en la última oración.'],
    [2, '¿Para qué menciona el número veintitrés?', 'Para dar una prueba del problema', 'Para decir cuántos alumnos hay', 'Para contar los camiones', 'Para indicar la hora', 'Es un dato que respalda la queja.'],
    [3, '¿Por qué dice «no pedimos que los camiones desaparezcan»?', 'Para mostrar que su pedido es razonable', 'Porque le gustan los camiones', 'Porque tiene miedo', 'Para cambiar de tema', 'Se adelanta a una posible objeción.']]],
  ['Mucho antes de los relojes, los mayas medían el tiempo con dos ruedas: una de 260 días y otra de 365. Ambas volvían a coincidir cada 52 años. Para ellos el tiempo no era una línea que se aleja, sino un camino que regresa.', [
    [2, '¿Cada cuánto coincidían las dos cuentas?', 'Cada 52 años', 'Cada 260 días', 'Cada 365 días', 'Cada 105 años', 'Lo dice la segunda oración.'],
    [3, '¿Qué visión del tiempo se atribuye a los mayas?', 'Cíclica', 'Lineal', 'Sin orden', 'Imposible de medir', '«Un camino que regresa» describe un ciclo.'],
    [2, '¿A qué se refiere «Ambas»?', 'A las dos ruedas', 'A los relojes', 'A los mayas', 'A los años', 'Retoma «dos ruedas» de la oración anterior.']]],
  ['Llovió tres días. Al cuarto, Marcelino sacó las sillas al patio, puso café y esperó. «¿A quién?», preguntó su esposa. «Al sol», dijo él, «que ya debe venir cansado».', [
    [2, '¿Qué figura usa Marcelino al hablar del sol?', 'Personificación', 'Hipérbole', 'Símil', 'Anáfora', 'Le da al sol un rasgo humano: venir cansado.'],
    [2, '¿Qué se puede deducir del carácter de Marcelino?', 'Es paciente y tiene humor', 'Es enojado', 'Es miedoso', 'Es desconfiado', 'Espera tranquilo y responde con gracia.'],
    [1, '¿Cuántos días llovió?', 'Tres', 'Uno', 'Cuatro', 'Siete', 'Lo dice la primera oración.']]],
  ['La palabra «chocolate» viajó más que muchos barcos. Salió de Mesoamérica, llegó a España y de ahí pasó casi igual al inglés, al francés y al alemán. Las cosas nuevas suelen llegar con su nombre puesto, como un niño con su mochila.', [
    [2, '¿Cuál es el tema del texto?', 'Cómo viajan las palabras con las cosas', 'Cómo se prepara el chocolate', 'La historia de los barcos', 'Los niños y la escuela', 'El chocolate es el ejemplo; el tema es la palabra.'],
    [2, '¿Qué figura hay en «como un niño con su mochila»?', 'Símil', 'Ironía', 'Hipérbaton', 'Antítesis', 'Compara usando «como».'],
    [3, '¿Por qué la palabra es casi igual en varios idiomas?', 'Se adoptó junto con el producto', 'Los idiomas son iguales', 'La inventaron los franceses', 'Se tradujo muchas veces', 'Cuando algo es nuevo, se toma también su nombre.']]],
];
const SIGNIFICA: R5[] = [['ubicuo', 'que está en todas partes', 'que se ubica rápido', 'que está escondido', 'que no se mueve'], ['tácito', 'que se entiende sin decirlo', 'que se toca', 'que es muy ruidoso', 'que está escrito'], ['pertinaz', 'terco', 'perteneciente', 'delgado', 'amable'], ['sucinto', 'breve y preciso', 'sucio', 'largo y confuso', 'secreto'], ['inexorable', 'que no se puede evitar', 'que no se ve', 'que no vale', 'que no se explica'], ['disyuntiva', 'elección entre dos opciones', 'unión de dos cosas', 'pelea a gritos', 'falta de razón'], ['subyacente', 'que está debajo u oculto', 'que ya terminó', 'que brilla', 'que está encima'], ['erudito', 'que sabe mucho', 'que grita mucho', 'que está crudo', 'que comete errores'], ['veraz', 'que dice la verdad', 'que come mucho', 'que es rápido', 'que da miedo'], ['voraz', 'que come con ansia', 'que dice la verdad', 'que habla fuerte', 'que es lento'], ['mitigar', 'hacer menos grave', 'dividir en dos', 'inventar', 'empeorar'], ['prescindir', 'dejar de usar algo', 'recetar', 'presidir', 'adivinar']];
const PARONIMOS: R5[] = [['«El médico le ___ un jarabe.»', 'prescribió', 'proscribió', 'percibió', 'Prescribir es recetar; proscribir, prohibir.'], ['«El testigo cometió una ___ al dar su versión: se le olvidó un dato.»', 'omisión', 'emisión', 'misión', 'Omitir es dejar algo sin decir.'], ['«Hay que ___ el trato con la firma.»', 'ratificar', 'rectificar', 'notificar', 'Ratificar es confirmar; rectificar, corregir.'], ['«La fruta tiene mucha ___ para el paladar: es muy ácida.»', 'acidez', 'asiduidad', 'avidez', 'Acidez viene de ácido; avidez es deseo intenso.'], ['«El volcán está a punto de hacer ___.»', 'erupción', 'irrupción', 'corrupción', 'Irrupción es entrar de golpe.'], ['«Su ___ económica mejoró: ahora tiene ahorros.»', 'situación', 'citación', 'sustitución', 'Citación es un llamado oficial.'], ['«Le dieron el premio por su ___ en matemática.»', 'aptitud', 'actitud', 'altitud', 'Aptitud es capacidad; actitud, disposición; altitud, altura.'], ['«El río va a ___ en el lago.»', 'desembocar', 'desbocar', 'desvocar', 'Un río desemboca; un caballo se desboca.']];
const ANALOGIAS: R5[] = [['Pez es a cardumen como abeja es a…', 'enjambre', 'miel', 'flor', 'Relación de individuo y grupo.'], ['Médico es a hospital como maestro es a…', 'escuela', 'alumno', 'libro', 'Relación de persona y lugar de trabajo.'], ['Hambre es a comer como sueño es a…', 'dormir', 'cama', 'noche', 'Relación de necesidad y acción que la satisface.'], ['Autor es a libro como compositor es a…', 'canción', 'guitarra', 'cantante', 'Relación de creador y obra.'], ['Termómetro es a temperatura como balanza es a…', 'masa', 'mercado', 'altura', 'Relación de instrumento y lo que mide.'], ['Capítulo es a novela como estrofa es a…', 'poema', 'verso', 'rima', 'Relación de parte y todo.'], ['Avaro es a generoso como cobarde es a…', 'valiente', 'miedoso', 'débil', 'Relación de opuestos.'], ['Oruga es a mariposa como semilla es a…', 'planta', 'tierra', 'agua', 'Relación de etapa inicial y etapa final.']];
const LEN: [number, ...Fila][] = [
  [2, 2, '¿Por qué «baúl» lleva tilde?', 'Por el hiato de vocal abierta y cerrada tónica', 'Por ser esdrújula', 'Por ser grave terminada en l', 'Por ser monosílaba', 'La ú tónica se separa de la a: ba-úl.'],
  [2, 3, '¿Cuál oración usa bien «aun» o «aún»?', 'Aún no ha llegado', 'Aun no ha llegado', 'Aún así, vino igual', 'Aún cuando llueva, iré', 'Con el sentido de «todavía» lleva tilde.'],
  [2, 2, '¿Cuál oración está bien puntuada?', 'Pedro, vení a comer.', 'Pedro vení, a comer.', 'Pedro vení a, comer.', 'Pedro; vení a comer.', 'El nombre de quien se llama va separado con coma.'],
  [2, 2, '¿Cuál oración usa bien la coma?', 'Compré pan, leche y café.', 'Compré, pan leche y café.', 'Compré pan leche, y café.', 'Compré pan, leche, y, café.', 'La coma separa los elementos y no va antes de la «y» final.'],
  [2, 3, '¿Cuál oración necesita tilde en «si»?', 'Dijo que si, con una sonrisa', 'Avisá si llueve', 'No sé si irá', 'Si estudiás, ganás', 'El sí de afirmación lleva tilde.'],
  [2, 2, '¿Cuál oración usa bien «haber» o «a ver»?', 'Vamos a ver qué pasa', 'Vamos haber qué pasa', 'Debe a ver una salida', 'Tiene que a ver paz', '«A ver» es del verbo ver; «haber», existir.'],
  [3, 3, '¿Cuál oración es correcta?', 'Había muchas personas', 'Habían muchas personas', 'Hubieron muchas personas', 'Habíamos muchas personas', 'Haber, cuando indica existencia, va siempre en singular.'],
  [3, 3, '¿Cuál oración es correcta?', 'Estoy seguro de que vendrá', 'Estoy seguro en que vendrá', 'Pienso de que vendrá', 'Me dijo de que vendrá', 'Se está seguro de algo; se piensa algo.'],
  [3, 2, '¿Cuál oración es correcta?', 'La mayoría de los alumnos llegó', 'La mayoría de los alumnos llegaste', 'La mayoría de los alumnos llego', 'La mayoría de los alumnos llegás', 'El verbo concuerda con «la mayoría».'],
  [3, 3, '«Lloviendo, salieron a jugar.» ¿Qué expresa el gerundio?', 'Una acción al mismo tiempo', 'Una acción futura', 'Una orden', 'Una acción ya terminada', 'El gerundio indica simultaneidad.'],
  [3, 2, '¿Cuál oración es compuesta?', 'Llegué y me dormí', 'Mi hermana mayor canta', 'El perro negro corre rápido', 'Hoy hace mucho frío', 'Tiene dos verbos conjugados.'],
  [3, 3, '«El libro que leí es largo.» ¿Qué función cumple «que leí»?', 'Modifica a «libro», como un adjetivo', 'Es el sujeto', 'Es el objeto directo', 'Indica tiempo', 'Es una subordinada adjetiva: dice cuál libro.'],
  [3, 2, '«Quizás vaya.» ¿Qué clase de palabra es «quizás»?', 'Adverbio de duda', 'Adjetivo', 'Preposición', 'Pronombre', 'Modifica al verbo e indica duda.'],
  [4, 3, '¿Cuál orden forma un párrafo lógico? 1) Por eso, llevá sombrilla. 2) En mayo empieza la lluvia. 3) Suele caer por la tarde.', '2, 3, 1', '1, 2, 3', '3, 1, 2', '1, 3, 2', 'Primero el hecho, luego el detalle y al final la consecuencia.'],
  [4, 2, '«Estudió mucho; ___, no ganó.» ¿Qué conector va?', 'sin embargo', 'por lo tanto', 'es decir', 'además', 'El resultado contradice lo esperado.'],
  [4, 2, '«Es herbívoro, ___, come plantas.» ¿Qué conector va?', 'es decir', 'sin embargo', 'aunque', 'en cambio', 'Introduce una explicación de lo mismo.'],
  [4, 2, '¿Cuál sería la mejor tesis para un ensayo?', 'El transporte público mejora la vida en la ciudad', 'Los buses', '¿Hay buses en la ciudad?', 'Ayer tomé el bus', 'Una tesis afirma algo que se puede defender.'],
  [5, 3, '«Todos los estudiantes que ganaron habían practicado. Luis practicó.» ¿Qué se puede concluir?', 'No se sabe si Luis ganó', 'Luis ganó', 'Luis perdió', 'Nadie más practicó', 'Practicar era común a los ganadores, pero no garantiza ganar.'],
  [5, 2, 'Un autor escribe «el supuesto experto». ¿Qué actitud muestra?', 'Desconfianza', 'Admiración', 'Tristeza', 'Indiferencia', '«Supuesto» pone en duda que lo sea.'],
];
const MAT: [number, ...Fila][] = [
  [1, 3, 'p → q es verdadera y q es falsa. ¿Qué se concluye?', 'p es falsa', 'p es verdadera', 'q es verdadera', 'Nada', 'Si p fuera verdadera, q también tendría que serlo.'],
  [1, 3, '¿Cuál es equivalente a ¬(p ∧ q)?', '¬p ∨ ¬q', '¬p ∧ ¬q', 'p ∨ q', 'p → q', 'Ley de De Morgan: el «y» se vuelve «o».'],
  [1, 2, '¿Cuántos subconjuntos tiene un conjunto de 3 elementos?', '8', '6', '3', '9', '2³ = 8, con el vacío incluido.'],
  [2, 3, '¿Cuánto es i², si i es la unidad imaginaria?', '−1', '1', 'i', '0', 'Es la definición de i: su cuadrado es −1.'],
  [2, 3, '¿Cuánto es 8^(2/3)?', '4', '16/3', '64', '2', 'La raíz cúbica de 8 es 2, y 2² = 4.'],
  [2, 2, '¿Cuánto es (−2)³?', '−8', '8', '−6', '6', 'Tres factores negativos dan un resultado negativo.'],
  [3, 3, 'Un precio sube 10 % y luego baja 10 %. ¿Cómo queda?', 'Un poco menor que al inicio', 'Igual que al inicio', 'Un poco mayor que al inicio', 'A la mitad', 'De 100 sube a 110 y baja 11: queda en 99.'],
  [3, 3, 'Si 4 obreros tardan 6 días, ¿cuánto tardan 8 al mismo ritmo?', '3 días', '12 días', '4 días', '2 días', 'Es proporción inversa: 4 × 6 ÷ 8 = 3.'],
  [4, 3, '¿Cuánto es (x + 2)(x² − 2x + 4)?', 'x³ + 8', 'x³ − 8', 'x³ + 4x + 8', 'x³ + 2x² + 8', 'Es la suma de cubos: x³ + 2³.'],
  [5, 3, 'Resolvé: −2x > 6.', 'x < −3', 'x > −3', 'x < 3', 'x > 3', 'Al dividir entre un negativo, el signo se voltea.'],
  [5, 3, '¿Cuánto vale el discriminante de x² − 4x + 4 = 0?', '0', '8', '32', '−16', 'b² − 4ac = 16 − 16 = 0: una sola solución.'],
  [6, 3, 'Factorizá x³ + x² + x + 1.', '(x + 1)(x² + 1)', '(x + 1)³', '(x² + 1)²', 'x(x² + x + 1)', 'Se agrupa: x²(x + 1) + (x + 1).'],
  [7, 3, '¿Cuál es el dominio de f(x) = √(x − 2)?', 'x ≥ 2', 'x > 0', 'x ≤ 2', 'Todos los reales', 'Lo de adentro de la raíz no puede ser negativo.'],
  [7, 3, 'Una recta pasa por (1, 2) y (3, 8). ¿Cuál es su pendiente?', '3', '2', '6', '1/3', '(8 − 2) ÷ (3 − 1) = 3.'],
  [8, 3, '¿Cuánto suman los ángulos internos de un hexágono?', '720°', '540°', '360°', '1,080°', '(6 − 2) × 180° = 720°.'],
  [8, 3, 'La arista de un cubo se duplica. ¿Qué pasa con su volumen?', 'Se multiplica por 8', 'Se duplica', 'Se multiplica por 4', 'Se multiplica por 6', '(2a)³ = 8a³.'],
  [9, 3, 'En un triángulo rectángulo, sen A = 3/5. ¿Cuánto vale cos A?', '4/5', '3/4', '5/3', '2/5', 'Con lados 3, 4 y 5, el cateto que falta es 4.'],
  [10, 3, 'Sacás dos cartas de 5 distintas, sin importar el orden. ¿Cuántas parejas hay?', '10', '20', '25', '5', '5 × 4 ÷ 2 = 10.'],
  [10, 3, 'Todos los datos suben 5. ¿Qué pasa con la media y el rango?', 'La media sube 5 y el rango no cambia', 'Los dos suben 5', 'Ninguno cambia', 'El rango sube 5 y la media no cambia', 'La distancia entre el mayor y el menor sigue igual.'],
];
const FIS: [number, ...Fila][] = [
  [0, 3, '¿Cuáles son las unidades del newton en el SI?', 'kg·m/s²', 'kg·m/s', 'kg·m²/s²', 'g·cm/s', 'Fuerza = masa × aceleración.'],
  [0, 3, 'Si un lado se mide con 2 cifras significativas y otro con 3, el área debe darse con…', '2 cifras', '3 cifras', '5 cifras', '6 cifras', 'El resultado no puede ser más preciso que el dato menos preciso.'],
  [0, 2, '¿Cuántos cm² hay en 1 m²?', '10,000', '100', '1,000', '1,000,000', '100 cm × 100 cm.'],
  [1, 3, 'Dos vectores de 5 y 3 se suman. ¿Cuál magnitud NO es posible?', '9', '8', '2', '5', 'La suma va de 5 − 3 = 2 a 5 + 3 = 8.'],
  [1, 3, 'Un vector de 10 forma 60° con el eje x. ¿Cuánto mide su componente x?', '5', '8.7', '10', '6', '10 × cos 60° = 10 × 0.5.'],
  [1, 2, '¿Qué ángulo entre dos vectores da la suma más grande?', '0°', '90°', '180°', '45°', 'Con la misma dirección y sentido, se suman completos.'],
  [2, 3, 'En una gráfica de velocidad contra tiempo, el área bajo la línea es…', 'el desplazamiento', 'la aceleración', 'la fuerza', 'la rapidez', 'Velocidad × tiempo da desplazamiento.'],
  [2, 3, 'Un carro va hacia adelante y frena. Su aceleración es…', 'contraria a su velocidad', 'igual a su velocidad', 'cero', 'perpendicular a su velocidad', 'Por eso la rapidez disminuye.'],
  [2, 3, 'Vas a 40 km/h de ida y regresás por el mismo camino a 60 km/h. ¿Cuál es tu rapidez media?', '48 km/h', '50 km/h', '100 km/h', '20 km/h', 'Con 120 km de ida y 120 de vuelta: 240 km en 5 h.'],
  [2, 2, 'En una gráfica de posición contra tiempo, una línea horizontal significa que el objeto…', 'está quieto', 'acelera', 'va a velocidad constante', 'regresa', 'La posición no cambia.'],
  [3, 3, 'En el punto más alto de un tiro parabólico, la velocidad es…', 'solo horizontal', 'cero', 'solo vertical', 'máxima', 'La parte vertical es cero, pero la horizontal sigue.'],
  [3, 2, 'Sin aire, ¿qué ángulo da el mayor alcance en terreno plano?', '45°', '30°', '60°', '90°', 'Equilibra avance y tiempo en el aire.'],
  [4, 3, 'Lanzás una piedra hacia arriba. En el punto más alto, su aceleración es…', '9.8 m/s² hacia abajo', 'cero', '9.8 m/s² hacia arriba', 'cada vez mayor', 'La velocidad es cero un instante, pero la gravedad no se apaga.'],
  [4, 3, 'Un objeto se suelta. Si cae durante el doble de tiempo, ¿qué distancia recorre?', '4 veces la distancia', '2 veces la distancia', 'La misma distancia', '8 veces la distancia', 'La distancia depende del tiempo al cuadrado.'],
  [5, 3, 'Un libro está quieto sobre una mesa. La reacción al peso del libro actúa sobre…', 'la Tierra', 'la mesa', 'el libro', 'el aire', 'La Tierra atrae al libro y el libro atrae a la Tierra.'],
  [5, 3, 'Un elevador sube frenando. Una balanza bajo tus pies marca…', 'menos que tu peso', 'más que tu peso', 'tu peso', 'cero', 'La aceleración es hacia abajo, así que el piso empuja menos.'],
  [5, 3, 'Una caja se mueve a velocidad constante mientras la empujás con 30 N. ¿Cuánto vale la fricción?', '30 N', '0 N', '15 N', 'Más de 30 N', 'Sin aceleración, las fuerzas se equilibran.'],
  [5, 2, 'En la Luna, ¿qué cambia en un astronauta?', 'Su peso, no su masa', 'Su masa, no su peso', 'Los dos', 'Ninguno', 'La masa es la misma; la gravedad es menor.'],
  [6, 3, 'Si la velocidad de un carro se duplica, su energía cinética…', 'se multiplica por 4', 'se duplica', 'no cambia', 'se multiplica por 8', 'Depende de la velocidad al cuadrado.'],
  [6, 3, 'Cargás una mochila caminando en terreno plano. ¿Cuánto trabajo hace tu fuerza hacia arriba?', 'Cero', 'El peso por la distancia', 'La masa por la distancia', 'El doble del peso', 'La fuerza es perpendicular al movimiento.'],
  [6, 2, 'Dos personas suben la misma carga a la misma altura, una más rápido. ¿Qué es distinto?', 'La potencia', 'El trabajo', 'La masa', 'La energía potencial', 'La potencia es trabajo entre tiempo.'],
  [7, 3, '¿Por qué doblar las rodillas al caer duele menos?', 'La fuerza se reparte en más tiempo', 'Se pierde masa', 'Baja la gravedad', 'Aumenta el impulso', 'Con el mismo impulso y más tiempo, la fuerza es menor.'],
  [7, 3, 'Un camión y una pelota tienen la misma cantidad de movimiento. ¿Cuál va más rápido?', 'La pelota', 'El camión', 'Van igual', 'Ninguno se mueve', 'Con menos masa hace falta más velocidad.'],
  [8, 3, 'En un choque inelástico, ¿qué se conserva?', 'La cantidad de movimiento', 'La energía cinética', 'Las dos', 'Ninguna', 'Parte de la energía cinética pasa a calor y deformación.'],
  [8, 3, 'Dos carritos iguales chocan de frente con la misma rapidez y quedan pegados. Después…', 'quedan quietos', 'siguen a la derecha', 'siguen a la izquierda', 'rebotan', 'Sus cantidades de movimiento se anulan.'],
];
type Suelta = [Materia, number, ...Fila];
const fila = (m: Materia) => ([t, ...f]: [number, ...Fila]): Suelta => [m, t, ...f], extra = ['preinscribió', 'remisión', 'gratificar', 'aridez', 'interrupción', 'saturación', 'latitud', 'desembarcar'];
export const QUINTA: Suelta[] = [
  ...LECTURAS.flatMap(([l, ps]) => ps.map(([d, q, ok, a, b, c, x]): Suelta => ['len', 5, d, q, ok, a, b, c, x, l])),
  ...SIGNIFICA.map(([p, ok, a, b, c]): Suelta => ['len', 3, 3, `¿Qué significa «${p}»?`, ok, a, b, c, `«${p[0].toUpperCase()}${p.slice(1)}» quiere decir ${ok}.`]),
  ...PARONIMOS.map(([q, ok, a, b, x], i): Suelta => ['len', 3, 3, q, ok, a, b, extra[i], x]),
  ...ANALOGIAS.map(([q, ok, a, b, x], i): Suelta => ['len', 5, 2, q, ok, a, b, ['colmena', 'pizarrón', 'cansancio', 'público', 'longitud', 'canto', 'tímido', 'maceta'][i], x]),
  ...LEN.map(fila('len')), ...MAT.map(fila('mat')), ...FIS.map(fila('fis')),
];
