import type { Fila, Materia } from './tipos.ts';
/** Sexta tanda: los subtemas de la guía del SUN que no tenían ninguna pregunta, o solo una. [materia, tema, subtema, preguntas]; el subtema es su lugar en `alcance.ts`. */
export const SEXTA: [Materia, number, number, Fila[]][] = [
  // Biología
  ['bio', 0, 0, [[2, '¿Cuál pregunta puede responder la biología?', '¿Cómo respira un pez?', '¿Qué es la justicia?', '¿Cuánto cuesta el oro?', '¿Quién fundó Xela?', 'La biología estudia los seres vivos y cómo funcionan.']]],
  ['bio', 1, 0, [[2, 'Varios tejidos que trabajan juntos forman un…', 'órgano', 'átomo', 'organelo', 'ecosistema', 'El corazón, por ejemplo, tiene tejido muscular, nervioso y conectivo.']]],
  ['bio', 1, 2, [[2, '¿Qué carbohidrato guardan las plantas como reserva?', 'Almidón', 'Glucógeno', 'Quitina', 'Lactosa', 'La papa y el maíz guardan almidón. Los animales guardan glucógeno.']]],
  ['bio', 1, 3, [[2, '¿Qué lípidos forman la base de la membrana celular?', 'Los fosfolípidos', 'Las ceras', 'Los triglicéridos', 'Los esteroides sexuales', 'Se ordenan en dos capas, con las colas hacia adentro.']]],
  ['bio', 1, 5, [[2, '¿Cuáles son las unidades que forman los ácidos nucleicos?', 'Los nucleótidos', 'Los aminoácidos', 'Los ácidos grasos', 'Los monosacáridos', 'Cada nucleótido tiene un azúcar, un fosfato y una base.']]],
  ['bio', 2, 0, [[2, '¿De qué está hecha la cápside de un virus?', 'De proteínas', 'De celulosa', 'De almidón', 'De calcio', 'Es la cubierta de proteína que protege el material genético.']]],
  ['bio', 2, 1, [[3, 'En el ciclo lisogénico, el ADN del virus…', 'se integra al de la célula', 'se destruye al entrar', 'se queda fuera de la célula', 'rompe la célula enseguida', 'Queda dentro del ADN de la célula y se copia con ella.']]],
  ['bio', 2, 2, [
    [1, 'Según la teoría celular, todos los seres vivos están formados por…', 'células', 'virus', 'tejidos', 'órganos', 'Es la primera idea de la teoría: la célula es la unidad de la vida.'],
    [2, '¿De dónde viene una célula nueva, según la teoría celular?', 'De otra célula', 'Del agua estancada', 'De un virus', 'De minerales del suelo', 'Virchow lo resumió así: toda célula viene de otra célula.'],
    [3, '¿Quiénes propusieron que plantas y animales están hechos de células?', 'Schleiden y Schwann', 'Watson y Crick', 'Darwin y Wallace', 'Oparin y Haldane', 'Schleiden estudió plantas y Schwann, animales.']]],
  ['bio', 2, 3, [[2, '¿Cuál de estos organismos tiene células procariotas?', 'Una bacteria', 'Un hongo', 'Un helecho', 'Una lombriz', 'Bacterias y arqueas no tienen núcleo definido.']]],
  ['bio', 2, 5, [[2, 'En la respiración celular con oxígeno, la glucosa se convierte en…', 'dióxido de carbono y agua', 'almidón y oxígeno', 'proteínas y agua', 'oxígeno y nitrógeno', 'La energía que se libera queda guardada en ATP.']]],
  ['bio', 3, 1, [[2, '¿Qué tejido cubre la superficie del cuerpo y sus cavidades?', 'Epitelial', 'Muscular', 'Nervioso', 'Óseo', 'La piel y el interior de la boca tienen tejido epitelial.']]],
  ['bio', 3, 4, [
    [1, '¿Cuál de estos animales es invertebrado?', 'La araña', 'La iguana', 'El sapo', 'El quetzal', 'No tiene columna vertebral. Los otros tres sí.'],
    [2, '¿Qué órgano usan los peces para tomar oxígeno del agua?', 'Las branquias', 'Los pulmones', 'Las tráqueas', 'La vejiga natatoria', 'El agua pasa por las branquias y el oxígeno entra a la sangre.'],
    [3, '¿Cuál grupo tiene exoesqueleto de quitina?', 'Los artrópodos', 'Los moluscos', 'Los anélidos', 'Los equinodermos', 'Insectos, arañas y cangrejos son artrópodos.']]],
  ['bio', 3, 5, [
    [1, 'Huevo, oruga, crisálida y mariposa son etapas de una…', 'metamorfosis', 'fotosíntesis', 'mutación', 'clonación', 'El cuerpo cambia mucho entre una etapa y otra.'],
    [2, '¿Qué etapa sigue al renacuajo en la vida de una rana?', 'Rana joven con patas', 'Huevo', 'Crisálida', 'Larva sin cola ni patas', 'Al renacuajo le salen patas y luego pierde la cola.'],
    [3, 'El ciclo de vida de los musgos y helechos alterna dos generaciones:', 'gametofito y esporofito', 'larva y pupa', 'polen y semilla', 'raíz y tallo', 'El gametofito produce gametos y el esporofito, esporas.']]],
  ['bio', 4, 3, [[2, '¿Qué conductos llevan la orina de los riñones a la vejiga?', 'Los uréteres', 'La uretra', 'Las venas renales', 'Los bronquios', 'La uretra viene después: saca la orina de la vejiga.']]],
  ['bio', 4, 4, [
    [1, '¿Qué huesos protegen el corazón y los pulmones?', 'Las costillas', 'Las vértebras del cuello', 'Los fémures', 'Las falanges', 'Con el esternón forman la caja torácica.'],
    [2, '¿Cuál es el hueso más largo del cuerpo humano?', 'El fémur', 'El húmero', 'La tibia', 'El radio', 'Está en el muslo, entre la cadera y la rodilla.'],
    [3, '¿Dónde se producen las células de la sangre en un adulto?', 'En la médula ósea roja', 'En la médula espinal', 'En los cartílagos', 'En los tendones', 'Está dentro de huesos como la pelvis y el esternón.']]],
  ['bio', 4, 5, [[2, '¿Qué tejido une el músculo con el hueso?', 'El tendón', 'El ligamento', 'El cartílago', 'El nervio', 'El tendón jala el hueso cuando el músculo se contrae. El ligamento une hueso con hueso.']]],
  ['bio', 4, 6, [[2, '¿Qué parte de la neurona lleva el impulso hacia otra célula?', 'El axón', 'La dendrita', 'El núcleo', 'La vaina de mielina', 'Las dendritas reciben la señal y el axón la envía.']]],
  ['bio', 4, 7, [[2, '¿Qué glándula produce la hormona tiroxina?', 'La tiroides', 'La hipófisis', 'El páncreas', 'Las suprarrenales', 'La tiroxina regula qué tan rápido trabaja el metabolismo.']]],
  ['bio', 4, 8, [[2, '¿Dónde se producen los espermatozoides?', 'En los testículos', 'En la próstata', 'En la vejiga', 'En la uretra', 'La próstata solo aporta parte del líquido del semen.']]],
  ['bio', 5, 0, [
    [1, '¿Qué etapa de la vida sigue a la niñez?', 'La adolescencia', 'La vejez', 'La lactancia', 'La adultez', 'Es el paso de la niñez a la vida adulta.'],
    [2, '¿Cómo se llama el conjunto de cambios físicos que permiten la reproducción?', 'Pubertad', 'Senectud', 'Gestación', 'Lactancia', 'Ocurre al inicio de la adolescencia, por acción de las hormonas.'],
    [3, 'Desde la novena semana después de la fecundación, el embrión se llama…', 'feto', 'cigoto', 'mórula', 'neonato', 'Para entonces ya empezaron a formarse los órganos principales.']]],
  ['bio', 5, 4, [[3, '¿Qué tipo de inmunidad da una vacuna?', 'Activa y artificial', 'Pasiva y natural', 'Activa y natural', 'Pasiva y artificial', 'El cuerpo fabrica sus defensas, pero el estímulo se aplicó a propósito.']]],
  ['bio', 5, 5, [
    [1, '¿Qué método anticonceptivo también ayuda a evitar infecciones de transmisión sexual?', 'El condón', 'La píldora', 'El ritmo', 'La vasectomía', 'Hace de barrera. Los otros no protegen de infecciones.'],
    [2, '¿Cómo evita el embarazo la píldora anticonceptiva, sobre todo?', 'Impide la ovulación', 'Destruye los óvulos', 'Corta las trompas', 'Mata los espermatozoides', 'Sus hormonas evitan que el ovario libere un óvulo.'],
    [3, 'En una vasectomía se cortan o cierran…', 'los conductos deferentes', 'las trompas de Falopio', 'los uréteres', 'los testículos', 'Los espermatozoides ya no llegan al semen.']]],
  ['bio', 5, 6, [
    [1, '¿Qué sustancia del tabaco causa adicción?', 'La nicotina', 'La cafeína', 'El alcohol', 'El alquitrán', 'El alquitrán daña los pulmones, pero la que crea dependencia es la nicotina.'],
    [2, '¿Qué órgano se daña más con el consumo excesivo de alcohol durante años?', 'El hígado', 'El bazo', 'El apéndice', 'La vejiga', 'El hígado procesa el alcohol y puede llegar a tener cirrosis.'],
    [3, 'Necesitar cada vez más cantidad de una droga para sentir lo mismo se llama…', 'tolerancia', 'abstinencia', 'inmunidad', 'alergia', 'La abstinencia es el malestar al dejar de consumir.']]],
  ['bio', 6, 1, [[2, '¿Qué forma tiene la molécula de ADN?', 'Doble hélice', 'Cadena sencilla', 'Anillo plano', 'Esfera hueca', 'Son dos cadenas enrolladas, unidas por sus bases.']]],
  ['bio', 6, 2, [
    [1, '¿Para qué se copia el ADN antes de que la célula se divida?', 'Para que cada célula reciba una copia', 'Para producir energía', 'Para formar la membrana', 'Para eliminar los errores de la madre', 'Cada célula hija necesita la información completa.'],
    [2, 'La replicación del ADN es semiconservativa porque cada molécula nueva tiene…', 'una cadena vieja y una nueva', 'dos cadenas nuevas', 'dos cadenas viejas', 'la mitad de los genes', 'Cada cadena original sirve de molde para la otra.'],
    [3, '¿Qué enzima agrega nucleótidos a la cadena nueva de ADN?', 'La ADN polimerasa', 'La helicasa', 'La amilasa', 'La lipasa', 'La polimerasa arma el polímero: pone un nucleótido tras otro. La helicasa solo separa las dos cadenas.']]],
  ['bio', 6, 4, [
    [1, '¿Qué es una mutación?', 'Un cambio en el ADN', 'Un tipo de célula', 'Una enfermedad contagiosa', 'La unión de dos gametos', 'Puede ser dañina, útil o no tener efecto.'],
    [2, '¿Cuál de estos puede causar mutaciones?', 'La radiación ultravioleta', 'El agua potable', 'El ejercicio', 'La vitamina C', 'Por eso conviene protegerse del sol.'],
    [3, '¿Cuándo puede heredarse una mutación?', 'Cuando está en un gameto', 'Cuando está en la piel', 'Cuando está en un músculo', 'Cuando está en el hígado', 'Solo óvulos y espermatozoides pasan su ADN a los hijos.']]],
  ['bio', 6, 6, [
    [1, '¿Qué es el genoma?', 'Todo el material genético de un organismo', 'Una sola proteína', 'Un cromosoma sexual', 'El conjunto de células de un tejido', 'Incluye todos los genes y también el ADN que no forma genes.'],
    [2, '¿Cuántos pares de cromosomas tiene normalmente una célula del cuerpo humano?', '23', '46', '22', '48', 'Son 46 cromosomas en total: 23 pares.'],
    [3, '¿Qué buscaba el Proyecto Genoma Humano?', 'Leer la secuencia del ADN humano', 'Clonar personas', 'Crear una vacuna universal', 'Contar las células del cuerpo', 'Se anunció como terminado en 2003.']]],
  ['bio', 6, 7, [
    [1, 'Un organismo que recibió un gen de otra especie se llama…', 'transgénico', 'híbrido', 'mutante natural', 'homocigoto', 'El gen se introduce en el laboratorio.'],
    [2, '¿Qué hormona para tratar la diabetes se produce con bacterias modificadas?', 'La insulina', 'La adrenalina', 'La melatonina', 'La testosterona', 'A la bacteria se le agrega el gen humano y ella fabrica la hormona.'],
    [3, '¿Para qué se usan las enzimas de restricción?', 'Para cortar el ADN en puntos específicos', 'Para copiar proteínas', 'Para teñir las células', 'Para digerir grasas', 'Reconocen una secuencia corta y cortan ahí.']]],
  ['bio', 7, 3, [
    [1, 'El pelaje blanco de un oso polar, que lo ayuda a esconderse en la nieve, es una…', 'adaptación', 'enfermedad', 'extinción', 'mutación reciente', 'Es un rasgo heredado que ayuda a sobrevivir en ese ambiente.'],
    [2, '¿Cuál es una adaptación del cactus al desierto?', 'Hojas en forma de espina', 'Hojas anchas y delgadas', 'Raíces que flotan', 'Flores sin polen', 'Las espinas pierden menos agua que una hoja ancha.'],
    [3, 'Una mosca inofensiva que se parece a una avispa se beneficia del…', 'mimetismo', 'mutualismo', 'parasitismo', 'geotropismo', 'Los depredadores la evitan porque la confunden.']]],
  ['bio', 7, 4, [
    [1, 'Una especie está extinta cuando…', 'ya no queda ningún individuo', 'quedan pocos individuos', 'cambia de lugar', 'solo vive en zoológicos', 'Si quedan pocos, está en peligro de extinción.'],
    [2, '¿Cuál es hoy una de las principales causas de extinción de especies?', 'La pérdida de su hábitat', 'El exceso de alimento', 'La lluvia normal', 'La fotosíntesis', 'Al talar un bosque desaparece la casa de muchas especies.'],
    [3, '¿Qué hipótesis explica mejor la extinción de los dinosaurios no aviares?', 'El impacto de un asteroide', 'La caza humana', 'Una gran inundación', 'La falta de oxígeno en el mar', 'Pasó hace unos 66 millones de años, mucho antes de los humanos.']]],
  ['bio', 8, 0, [[2, '¿Cuál es el orden de menor a mayor?', 'Población, comunidad, ecosistema', 'Comunidad, población, ecosistema', 'Ecosistema, comunidad, población', 'Población, ecosistema, comunidad', 'La comunidad reúne varias poblaciones. El ecosistema suma el ambiente.']]],
  ['bio', 8, 1, [[2, '¿Cuál es un factor biótico de un lago?', 'Los peces', 'La luz', 'La sal del agua', 'La profundidad', 'Biótico quiere decir vivo.']]],
  ['bio', 8, 2, [
    [1, '¿Qué parte de la Tierra incluye mares, ríos y lagos?', 'La hidrosfera', 'La atmósfera', 'La litosfera', 'La estratosfera', 'Hidro quiere decir agua.'],
    [2, 'La zona de la Tierra donde existe vida se llama…', 'biosfera', 'litosfera', 'ionosfera', 'mesosfera', 'Abarca partes del aire, del agua y del suelo.'],
    [2, '¿Qué gas es el más abundante de la atmósfera?', 'El nitrógeno', 'El oxígeno', 'El dióxido de carbono', 'El vapor de agua', 'Es cerca del 78 %. El oxígeno es cerca del 21 %.']]],
  ['bio', 8, 3, [
    [1, '¿Cuál es la diferencia entre clima y tiempo atmosférico?', 'El clima se mide en muchos años', 'El clima cambia cada hora', 'El tiempo dura siglos', 'Son lo mismo', 'El tiempo es lo de hoy. El clima es el promedio de décadas.'],
    [2, 'Al subir una montaña, la temperatura normalmente…', 'baja', 'sube', 'queda igual', 'se duplica', 'Baja unos 6 °C por cada 1,000 metros.'],
    [3, '¿Por qué hace más calor cerca del ecuador?', 'Los rayos del sol llegan más directos', 'La Tierra está más cerca de la Luna', 'Hay menos océano', 'El día dura 20 horas', 'En los polos los rayos llegan inclinados y se reparten más.']]],
  ['bio', 8, 4, [
    [1, '¿Qué bioma tiene mucha lluvia y la mayor variedad de especies terrestres?', 'La selva tropical', 'La tundra', 'El desierto', 'La taiga', 'Petén tiene selva tropical.'],
    [2, '¿Qué bioma tiene el subsuelo congelado todo el año?', 'La tundra', 'La sabana', 'El chaparral', 'La pradera', 'A ese suelo congelado se le llama permafrost.'],
    [3, '¿Qué bioma está formado sobre todo por coníferas y tiene inviernos largos y fríos?', 'La taiga', 'La sabana', 'La selva tropical', 'El desierto', 'También se le llama bosque boreal.']]],
  ['bio', 8, 7, [
    [1, 'En el ciclo del agua, el paso de vapor a gotas en las nubes se llama…', 'condensación', 'evaporación', 'infiltración', 'transpiración', 'El vapor se enfría y vuelve a ser líquido.'],
    [2, '¿Qué proceso saca dióxido de carbono del aire?', 'La fotosíntesis', 'La respiración', 'La combustión', 'La descomposición', 'La planta toma CO₂ y lo guarda en azúcares. Los otros tres devuelven carbono al aire.'],
    [3, '¿Qué organismos convierten el nitrógeno del aire en formas que usan las plantas?', 'Algunas bacterias', 'Los mamíferos', 'Los musgos', 'Los virus', 'Muchas viven en las raíces del frijol.']]],
  ['bio', 8, 9, [[2, '¿Qué pasa cuando muchos fertilizantes llegan a un lago?', 'Crecen demasiadas algas', 'El agua se vuelve potable', 'Aumenta el oxígeno del fondo', 'Baja la temperatura', 'Al morir las algas se gasta el oxígeno y los peces mueren.']]],
  ['bio', 8, 10, [[1, '¿Cuál es un recurso no renovable?', 'El petróleo', 'La luz solar', 'El viento', 'La madera', 'Tarda millones de años en formarse.']]],
  // Química
  ['qui', 0, 0, [[2, '¿Cuál de estos temas estudia la química?', 'Por qué se oxida un clavo', 'Por qué cae una piedra', 'Cómo se mueve un planeta', 'Cómo se forma una palabra', 'Al oxidarse, el hierro se convierte en otra sustancia.']]],
  ['qui', 0, 2, [
    [1, '¿Cuál es una aplicación de la química en la salud?', 'Fabricar medicinas', 'Medir la estatura', 'Contar pacientes', 'Construir camillas', 'Los medicamentos son sustancias diseñadas y producidas con química.'],
    [2, '¿Para qué se agrega cloro al agua potable?', 'Para matar microbios', 'Para darle color', 'Para quitarle el calcio', 'Para enfriarla', 'El cloro destruye bacterias y otros microbios.'],
    [2, '¿Para qué usan cal muchos agricultores?', 'Para bajar la acidez del suelo', 'Para subir la acidez del suelo', 'Para enfriar la tierra', 'Para atraer la lluvia', 'La cal es básica y neutraliza parte del ácido.']]],
  ['qui', 1, 1, [[2, '¿Cuántas cifras significativas tiene 0.00520?', '3', '2', '5', '6', 'Los ceros de la izquierda no cuentan. El último cero sí.']]],
  ['qui', 1, 2, [
    [1, '¿Cuánto representa el prefijo kilo?', '1,000 veces la unidad', '100 veces la unidad', 'Una milésima', 'Un millón de veces la unidad', 'Un kilogramo son 1,000 gramos.'],
    [2, '¿Qué prefijo significa una millonésima parte (10⁻⁶)?', 'micro', 'mili', 'nano', 'mega', 'Micro es 10⁻⁶, una parte de un millón. Mili es 10⁻³ y nano, 10⁻⁹.'],
    [3, '¿Cuántos nanómetros hay en 1 micrómetro?', '1,000', '100', '1,000,000', '0.001', 'De 10⁻⁶ a 10⁻⁹ hay tres ceros.']]],
  ['qui', 1, 3, [[2, '¿Cuánto es (2 × 10³)(3 × 10⁴)?', '6 × 10⁷', '6 × 10¹²', '5 × 10⁷', '6 × 10¹', 'Se multiplican 2 × 3 y se suman los exponentes: 3 + 4 = 7.']]],
  ['qui', 2, 0, [[2, '¿Cuál es una propiedad física?', 'El punto de ebullición', 'La capacidad de oxidarse', 'La reacción con ácidos', 'La combustibilidad', 'Se mide sin convertir la sustancia en otra.']]],
  ['qui', 2, 1, [
    [1, 'Una propiedad que NO depende de la cantidad de materia es…', 'intensiva', 'extensiva', 'variable', 'acumulativa', 'La densidad del agua es la misma en un vaso que en un tonel.'],
    [2, '¿Cuál es una propiedad extensiva?', 'La masa', 'La densidad', 'El punto de fusión', 'El color', 'Si hay más materia, hay más masa.'],
    [3, 'Partís una barra de hierro a la mitad. ¿Qué queda igual en cada pedazo?', 'La densidad', 'La masa', 'El volumen', 'La longitud', 'La densidad es intensiva. Las otras tres se reducen.']]],
  ['qui', 2, 3, [
    [1, '¿Cuál es la partícula más pequeña que conserva las propiedades de un elemento?', 'El átomo', 'La molécula de agua', 'El electrón', 'La mezcla', 'Un átomo de oro todavía es oro. Un electrón suelto ya no.'],
    [2, 'Dos o más átomos unidos por enlaces covalentes forman…', 'una molécula', 'un ion simple', 'un protón', 'una mezcla', 'El agua es una molécula de dos hidrógenos y un oxígeno.'],
    [2, '¿Cuántos átomos hay en una molécula de H₂SO₄?', '7', '6', '3', '8', 'Son 2 de H, 1 de S y 4 de O: 2 + 1 + 4 = 7.']]],
  ['qui', 2, 4, [[2, '¿Cuál es un elemento?', 'El hierro', 'La sal', 'El aire', 'El azúcar', 'Tiene un solo tipo de átomo. La sal y el azúcar son compuestos.']]],
  ['qui', 3, 2, [[2, 'El carbono 12 y el carbono 14 son…', 'isótopos', 'iones', 'moléculas', 'elementos distintos', 'Tienen 6 protones los dos, pero 6 y 8 neutrones.']]],
  ['qui', 3, 3, [[2, 'Un átomo que pierde electrones se convierte en un…', 'catión', 'anión', 'isótopo', 'neutrón', 'Queda con más protones que electrones: carga positiva.']]],
  ['qui', 3, 4, [[3, '¿Cuál es la configuración electrónica del sodio (Z = 11)?', '1s² 2s² 2p⁶ 3s¹', '1s² 2s² 2p⁷', '1s² 2s² 2p⁵ 3s²', '1s² 2s² 3s² 3p⁵', 'Los 10 primeros llenan hasta 2p⁶ y el último va en 3s.']]],
  ['qui', 4, 0, [
    [1, '¿Qué indica el número cuántico principal, n?', 'El nivel de energía', 'La masa del átomo', 'La cantidad de protones', 'El sentido de giro', 'n puede valer 1, 2, 3 y así en adelante.'],
    [2, '¿Qué valores puede tener el número cuántico de espín?', '+1/2 y −1/2', '0 y 1', '1 y 2', '−1, 0 y +1', 'Representa los dos sentidos posibles del electrón.'],
    [3, 'Si n = 2, ¿qué valores puede tener el número cuántico l?', '0 y 1', '1 y 2', '0, 1 y 2', 'Solo 2', 'l va de 0 a n − 1. Aquí son los subniveles s y p.']]],
  ['qui', 4, 1, [
    [1, 'En una estructura de Lewis, los puntos representan…', 'electrones de valencia', 'protones', 'neutrones', 'átomos', 'Solo se dibujan los electrones de la última capa.'],
    [2, '¿Cuántos puntos lleva el símbolo de Lewis del oxígeno (Z = 8)?', '6', '8', '2', '4', 'Tiene 6 electrones en la última capa: 2s² 2p⁴.'],
    [3, '¿Cuántos pares de electrones sin compartir tiene el oxígeno en el agua?', '2', '1', '3', '4', 'De sus 6 electrones usa 2 en los enlaces. Quedan 4: dos pares.']]],
  ['qui', 4, 3, [[2, 'En una fila (período) de la tabla periódica, la electronegatividad aumenta…', 'hacia la derecha', 'hacia la izquierda', 'solo en los metales', 'al azar', 'Sube hacia el flúor. Los gases nobles casi no forman enlaces.']]],
  ['qui', 5, 1, [[2, 'En la fórmula Al₂(SO₄)₃, ¿cuántos átomos de oxígeno hay?', '12', '4', '7', '3', 'El 3 de afuera multiplica todo el paréntesis: 4 × 3 = 12.']]],
  ['qui', 5, 2, [[2, 'La masa molar de una sustancia se expresa en…', 'g/mol', 'mol/g', 'g/mL', 'mol/L', 'Dice cuántos gramos pesa un mol.']]],
  ['qui', 5, 3, [
    [1, 'La composición porcentual de un compuesto indica…', 'el porcentaje en masa de cada elemento', 'la temperatura a la que hierve', 'la cantidad de enlaces', 'el porcentaje de pureza del agua', 'Los porcentajes de todos los elementos suman 100 %.'],
    [2, 'El CO₂ tiene masa molar 44 g/mol (C = 12, O = 16). ¿Qué porcentaje de su masa es oxígeno?', '72.7 %', '27.3 %', '36.4 %', '66.7 %', 'Son 32 g de oxígeno de cada 44: 32 ÷ 44 = 0.727.'],
    [3, '¿Qué porcentaje de la masa de CaCO₃ es calcio? (Ca = 40, C = 12, O = 16)', '40 %', '12 %', '48 %', '20 %', 'La masa molar es 40 + 12 + 48 = 100. El calcio es 40 de 100.']]],
  ['qui', 6, 0, [
    [1, '¿Qué número de oxidación tiene un elemento sin combinar, como el O₂?', '0', '−2', '+2', '+1', 'Si no está combinado con otro elemento, siempre es cero.'],
    [2, '¿Qué número de oxidación tiene el azufre en H₂SO₄?', '+6', '+4', '−2', '+2', 'H da +2 y O da −8. Para sumar cero, S debe ser +6.'],
    [3, '¿Qué número de oxidación tiene el manganeso en KMnO₄?', '+7', '+4', '+2', '+5', 'K es +1 y los oxígenos suman −8. Falta +7 para llegar a cero.']]],
  ['qui', 6, 1, [[3, 'En el sistema clásico, ¿cómo se llama FeCl₃?', 'Cloruro férrico', 'Cloruro ferroso', 'Clorato férrico', 'Tricloruro de fósforo', 'El hierro usa aquí su valencia mayor, +3: terminación -ico.']]],
  ['qui', 6, 2, [
    [1, 'En el sistema estequiométrico, ¿cómo se llama CO?', 'Monóxido de carbono', 'Dióxido de carbono', 'Óxido carbónico', 'Carburo de oxígeno', 'Mono quiere decir uno: un átomo de oxígeno.'],
    [2, 'En el sistema estequiométrico, ¿cómo se llama N₂O₅?', 'Pentóxido de dinitrógeno', 'Dióxido de nitrógeno', 'Pentanitruro de oxígeno', 'Óxido de nitrógeno (II)', 'Di son dos nitrógenos y penta, cinco oxígenos.'],
    [3, '¿Cuál es la fórmula del trióxido de dihierro?', 'Fe₂O₃', 'Fe₃O₂', 'FeO₃', 'Fe₃O₄', 'Tri son tres oxígenos y di son dos hierros.']]],
  ['qui', 6, 7, [
    [1, 'Un hidruro metálico está formado por hidrógeno y…', 'un metal', 'oxígeno', 'un gas noble', 'agua', 'Un ejemplo es el hidruro de sodio, NaH.'],
    [2, '¿Cómo se llama CaH₂?', 'Hidruro de calcio', 'Hidróxido de calcio', 'Óxido de calcio', 'Ácido cálcico', 'Calcio con hidrógeno, sin oxígeno, es un hidruro.'],
    [3, '¿Qué número de oxidación tiene el hidrógeno en los hidruros metálicos?', '−1', '+1', '0', '−2', 'Con los metales gana un electrón. Con los no metales suele ser +1.']]],
  ['qui', 7, 0, [[1, 'En una ecuación química, ¿qué significa la flecha?', 'Se transforma en', 'Es menor que', 'Se suma con', 'Es igual en color a', 'Los reactivos se transforman en productos.']]],
  ['qui', 7, 2, [[2, 'Según N₂ + 3H₂ → 2NH₃, ¿cuántos moles de NH₃ salen de 6 moles de H₂ con N₂ de sobra?', '4', '2', '6', '9', 'Cada 3 de H₂ dan 2 de NH₃, así que 6 dan 4.']]],
  ['qui', 7, 4, [
    [2, 'Según Lewis, un ácido es una especie que…', 'acepta un par de electrones', 'dona un par de electrones', 'libera OH⁻', 'dona neutrones', 'El ácido de Lewis tiene espacio y recibe el par de electrones. La base es la que lo dona.'],
    [3, 'En la reacción BF₃ + NH₃, ¿cuál es el ácido de Lewis?', 'BF₃', 'NH₃', 'Los dos', 'Ninguno', 'Al boro le falta un par de electrones y el nitrógeno se lo da.'],
    [2, 'Según Lewis, el NH₃ es una base porque…', 'dona un par de electrones', 'acepta un par de electrones', 'no tiene electrones libres', 'contiene un metal', 'El nitrógeno tiene un par sin compartir.']]],
  // Matemática
  ['mat', 0, 3, [
    [1, 'En números romanos, ¿cuánto vale XL?', '40', '60', '90', '15', 'X antes de L se resta: 50 − 10 = 40.'],
    [2, '¿Qué base usaba el sistema de numeración de Babilonia?', '60', '10', '20', '2', 'Por eso una hora tiene 60 minutos.'],
    [3, '¿Cuánto vale MCMXCIV en números romanos?', '1994', '2016', '1996', '2194', 'M = 1000, CM = 900, XC = 90, IV = 4.']]],
  ['mat', 1, 4, [
    [2, 'Una proposición compuesta que a veces es verdadera y a veces falsa es una…', 'contingencia', 'tautología', 'contradicción', 'premisa', 'Depende del valor de sus partes.'],
    [3, '¿Cuál es una contingencia?', 'p ∧ q', 'p ∨ ¬p', 'p ∧ ¬p', 'p → p', 'p ∧ q cambia según p y q. Las otras dan siempre lo mismo.'],
    [2, 'La tabla de verdad de una contingencia termina con…', 'valores V y F', 'solo V', 'solo F', 'ningún valor', 'Si fuera solo V sería tautología. Si fuera solo F, contradicción.']]],
  ['mat', 2, 3, [
    [1, 'En un diagrama de Venn, la zona donde se cruzan dos círculos es la…', 'intersección', 'unión', 'diferencia', 'negación', 'Ahí están los elementos que pertenecen a los dos.'],
    [2, 'De 30 estudiantes, 18 juegan fútbol, 12 baloncesto y 5 los dos. ¿Cuántos juegan al menos uno?', '25', '30', '35', '20', 'Los 5 se contaron dos veces: 18 + 12 − 5 = 25.'],
    [3, 'De 40 personas, 25 toman café, 20 toman té y 8 no toman nada. ¿Cuántas toman los dos?', '13', '5', '8', '17', 'Toman algo 40 − 8 = 32. Entonces 25 + 20 − 32 = 13.']]],
  ['mat', 3, 3, [[2, '¿Cuántos mililitros hay en 0.75 litros?', '750', '75', '7.5', '7,500', 'Un litro son 1,000 mL: 0.75 × 1,000 = 750.']]],
  ['mat', 3, 4, [[2, '¿Cuántas pulgadas hay en 3 pies?', '36', '30', '12', '33', 'Un pie tiene 12 pulgadas: 3 × 12 = 36.']]],
  ['mat', 4, 2, [
    [1, '¿Cuántos términos tiene el desarrollo de (a + b)⁵?', '6', '5', '10', '7', 'Siempre es uno más que el exponente.'],
    [2, '(x + 1)³ es igual a…', 'x³ + 3x² + 3x + 1', 'x³ + 1', 'x³ + x² + x + 1', 'x³ + 3x + 1', 'Los coeficientes son 1, 3, 3, 1.'],
    [3, '¿Cuál es el coeficiente de x² en (x + 2)⁴?', '24', '6', '12', '16', 'Es 6 · x² · 2²: 6 × 4 = 24.']]],
  ['mat', 4, 3, [[2, 'En el triángulo de Pascal, después de la fila 1, 3, 3, 1 sigue…', '1, 4, 6, 4, 1', '1, 4, 4, 1', '1, 3, 6, 3, 1', '1, 5, 10, 5, 1', 'Cada número es la suma de los dos de arriba.']]],
  ['mat', 6, 1, [
    [1, '(8x³ − 4x²) ÷ 4x es igual a…', '2x² − x', '2x² − 4x', '2x³ − x²', '4x² − x', 'Se divide cada término: 8x³ ÷ 4x y 4x² ÷ 4x.'],
    [2, '(x² + 7x + 12) ÷ (x + 3) es igual a…', 'x + 4', 'x + 3', 'x − 4', 'x + 9', 'Porque (x + 3)(x + 4) = x² + 7x + 12.'],
    [3, '¿Cuál es el residuo de dividir x³ − 2x + 5 entre x − 2?', '9', '5', '1', '−9', 'Por el teorema del residuo, se evalúa en 2: 8 − 4 + 5 = 9.']]],
  ['mat', 7, 4, [[2, '¿Qué prueba usás para saber si una gráfica es de una función?', 'La recta vertical', 'La recta horizontal', 'La regla de tres', 'El teorema de Pitágoras', 'Si una vertical corta la gráfica dos veces, no es función.']]],
  ['mat', 8, 0, [[1, 'Dos rectas que se cortan formando ángulos de 90° son…', 'perpendiculares', 'paralelas', 'curvas', 'coincidentes', 'Perpendiculares quiere decir que forman ángulos rectos. Las paralelas nunca se cortan.']]],
  ['mat', 9, 1, [
    [1, 'Dos triángulos congruentes tienen…', 'la misma forma y el mismo tamaño', 'solo la misma forma', 'solo un ángulo igual', 'distinta área', 'Si solo comparten la forma, son semejantes.'],
    [2, '¿Cuál NO es un criterio de congruencia de triángulos?', 'Ángulo, ángulo, ángulo', 'Lado, lado, lado', 'Lado, ángulo, lado', 'Ángulo, lado, ángulo', 'Con tres ángulos iguales pueden tener distinto tamaño.'],
    [3, 'ABC y DEF son congruentes, en ese orden. Si AB = 7 y el ángulo C = 50°, entonces…', 'DE = 7 y F = 50°', 'EF = 7 y D = 50°', 'DF = 7 y E = 50°', 'DE = 7 y D = 50°', 'A va con D, B con E y C con F.']]],
  ['mat', 9, 4, [[3, 'En un triángulo, a = 10, el ángulo A = 30° y el ángulo B = 90°. ¿Cuánto mide b?', '20', '5', '10', '30', 'Ley de senos: b = 10 · sen 90° / sen 30° = 10 / 0.5.']]],
  ['mat', 10, 0, [[2, '¿Cuál es una variable cualitativa?', 'El color favorito', 'La edad', 'El peso', 'La cantidad de hermanos', 'Describe una cualidad y no se mide con números.']]],
  ['mat', 10, 2, [[2, '¿Qué gráfica conviene para mostrar cómo cambia la temperatura durante el día?', 'De líneas', 'Circular', 'Un pictograma', 'Un diagrama de Venn', 'La línea muestra cómo sube y baja con el tiempo.']]],
  ['mat', 10, 3, [
    [1, '¿Cuál es el espacio muestral al lanzar una moneda?', '{cara, escudo}', '{cara}', '{1, 2}', '{1, 2, 3, 4, 5, 6}', 'Son todos los resultados posibles.'],
    [2, '¿Cuántos resultados tiene el espacio muestral al lanzar tres monedas?', '8', '6', '3', '9', 'Cada moneda tiene 2: 2 × 2 × 2 = 8.'],
    [3, 'Lanzás una moneda y un dado. ¿Cuántos resultados distintos hay?', '12', '8', '36', '6', 'Son 2 de la moneda por 6 del dado.']]],
  // Física
  ['fis', 0, 1, [[2, '¿Cuánto es 2.5 + 1.23 con las cifras significativas correctas?', '3.7', '3.73', '4', '3.730', 'Al sumar, manda el dato con menos decimales: uno.']]],
  ['fis', 0, 2, [[2, '¿Cuánto es (6 × 10⁸) ÷ (2 × 10³)?', '3 × 10⁵', '3 × 10¹¹', '4 × 10⁵', '3 × 10²', 'Se divide 6 entre 2 y se restan los exponentes: 8 − 3 = 5.']]],
  ['fis', 1, 1, [
    [1, 'En el dibujo de un vector, el largo de la flecha representa…', 'la magnitud', 'el color', 'el tiempo', 'la unidad', 'Más larga la flecha, más grande la magnitud. La punta muestra hacia dónde va.'],
    [2, 'Con escala de 1 cm = 5 N, ¿cuánto mide la flecha de una fuerza de 20 N?', '4 cm', '20 cm', '5 cm', '100 cm', 'Se divide la fuerza entre la escala: 20 ÷ 5 = 4.'],
    [3, 'En el método del polígono, el segundo vector se dibuja…', 'desde la punta del primero', 'desde el origen siempre', 'encima del primero', 'en sentido contrario', 'La resultante va del inicio del primero a la punta del último.']]],
  ['fis', 2, 0, [[2, 'Caminás 6 m al norte y 8 m al este. ¿Cuánto mide tu desplazamiento?', '10 m', '14 m', '2 m', '48 m', 'Es la línea recta: √(36 + 64) = 10. La distancia sí es 14 m.']]],
  ['fis', 2, 2, [
    [1, '¿Qué muestra el velocímetro de un carro?', 'La rapidez en ese instante', 'La rapidez promedio del viaje', 'La distancia total', 'La aceleración', 'Cambia en cada momento.'],
    [2, 'En una gráfica de posición contra tiempo, la velocidad instantánea es…', 'la pendiente en ese punto', 'el área bajo la curva', 'la altura del punto', 'el largo de la curva', 'Se usa la recta tangente en ese punto.'],
    [3, 'Un carro parte del reposo y acelera a 3 m/s². ¿Qué velocidad lleva justo a los 4 s?', '12 m/s', '6 m/s', '7 m/s', '24 m/s', 'v = a·t = 3 × 4. La velocidad media sería 6 m/s.']]],
  ['fis', 3, 0, [[2, 'En una gráfica de velocidad contra tiempo, una línea horizontal arriba del cero significa…', 'velocidad constante', 'carro detenido', 'aceleración creciente', 'caída libre', 'La velocidad no cambia, así que la aceleración es cero.']]],
  ['fis', 3, 3, [
    [1, 'Vas sentado en un bus que avanza. Respecto al bus, tu velocidad es…', 'cero', 'la misma del bus', 'el doble', 'negativa', 'Para alguien parado en la calle sí te movés.'],
    [2, 'Dos carros van uno hacia el otro a 40 km/h y 50 km/h. ¿Con qué rapidez se acercan?', '90 km/h', '10 km/h', '45 km/h', '50 km/h', 'Como van uno hacia el otro, se suman.'],
    [3, 'Una lancha cruza un río a 4 m/s y la corriente la empuja de lado a 3 m/s. ¿Qué rapidez ve alguien en la orilla?', '5 m/s', '7 m/s', '1 m/s', '12 m/s', 'Son perpendiculares: √(16 + 9) = 5.']]],
  ['fis', 5, 4, [
    [1, 'Vas dentro de un carro apagado y empujás el tablero. Para el sistema carro y persona, esa fuerza es…', 'interna', 'externa', 'de fricción', 'gravitacional', 'Es entre partes del mismo sistema, por eso no hace avanzar el carro.'],
    [2, 'El sistema es un carro con su pasajero. ¿Cuál es una fuerza externa?', 'La fricción del suelo con las llantas', 'El motor sobre el eje', 'El pasajero sobre el asiento', 'El timón sobre su barra', 'El suelo no es parte del sistema.'],
    [3, 'Dos bloques unidos por una cuerda son el sistema. La tensión de la cuerda es una fuerza…', 'interna', 'externa', 'gravitacional', 'de fricción', 'Actúa entre partes del sistema. Si solo mirás un bloque, es externa.']]],
  ['fis', 5, 6, [
    [1, 'Un diagrama de cuerpo libre muestra…', 'las fuerzas que actúan sobre un cuerpo', 'las fuerzas que el cuerpo ejerce', 'el camino recorrido', 'solo el peso', 'Se dibuja el cuerpo solo, con una flecha por fuerza.'],
    [2, 'Un libro está quieto en una mesa horizontal. ¿Qué fuerzas lleva su diagrama?', 'Peso y normal', 'Solo peso', 'Peso y fricción', 'Normal y tensión', 'El peso hacia abajo y la normal de la mesa hacia arriba.'],
    [3, 'Una caja está quieta en una rampa. ¿Hacia dónde apunta la fricción en su diagrama?', 'Hacia arriba de la rampa', 'Hacia abajo de la rampa', 'Vertical hacia abajo', 'Perpendicular a la rampa', 'Evita que la caja se deslice hacia abajo.']]],
  ['fis', 7, 2, [[3, 'Una patinadora de 50 kg empuja a otra de 25 kg. Estaban quietas. Si la primera sale a 1 m/s, la segunda sale a…', '2 m/s', '1 m/s', '0.5 m/s', '4 m/s', 'El total sigue siendo cero: 50 × 1 = 25 × 2.']]],
  ['fis', 8, 2, [
    [2, 'En una gráfica de velocidad contra tiempo, un choque se ve como…', 'un cambio brusco de velocidad', 'una línea horizontal sin cambios', 'un círculo', 'una línea siempre en cero', 'El choque dura muy poco y la velocidad cambia de golpe.'],
    [2, 'Dos carritos chocan. Después, sus líneas en la gráfica de velocidad son una sola. El choque fue…', 'perfectamente inelástico', 'elástico', 'imposible', 'sin contacto', 'Si llevan la misma velocidad, quedaron pegados.'],
    [3, 'En una gráfica de fuerza contra tiempo de un choque, el área bajo la curva es…', 'el impulso', 'la energía', 'la masa', 'la distancia', 'Fuerza por tiempo es impulso.']]],
  // Lenguaje
  ['len', 0, 5, [[2, '¿Qué parte del discurso resume lo dicho y cierra?', 'La conclusión', 'El saludo', 'El desarrollo', 'El título', 'Es lo último que oye el público y lo que más recuerda.']]],
  ['len', 2, 6, [[2, '¿Qué significa la abreviatura «etc.»?', 'etcétera', 'este', 'edición', 'en todo caso', 'Quiere decir «y lo demás». Siempre lleva punto.']]],
  ['len', 2, 7, [
    [1, '«ONU» es una…', 'sigla', 'abreviatura', 'onomatopeya', 'interjección', 'Se forma con las iniciales de Organización de las Naciones Unidas.'],
    [2, '¿Cómo se escribe el plural de «ONG»?', 'las ONG', 'las ONGs', 'las ONG’s', 'las ONGes', 'La sigla no cambia al escribirla. El plural lo marca el artículo.'],
    [3, '¿Cuál es una sigla que ya se escribe como palabra común?', 'ovni', 'kg', 'Sra.', 'EE. UU.', 'Viene de «objeto volador no identificado».']]],
  ['len', 2, 8, [
    [1, '¿Cómo se escribe 22 con letras?', 'veintidós', 'veinte y dos', 'veintidos', 'ventidós', 'Va en una sola palabra y con tilde.'],
    [2, '¿Cuál es el ordinal de 11?', 'undécimo', 'onceavo', 'décimo uno', 'once', '«Onceavo» es una parte de once. También se acepta «decimoprimero».'],
    [3, '«Le tocó la ___ parte de la herencia (1/12).»', 'doceava', 'docena', 'doce', 'doceño', 'Una parte de doce iguales es un doceavo o una doceava parte.']]],
  ['len', 3, 5, [
    [1, 'Decir «este…, este…» a cada rato al hablar es usar una…', 'muletilla', 'metáfora', 'sigla', 'rima', 'Es una palabra de relleno que se repite por costumbre.'],
    [2, '¿En cuál oración hay una muletilla?', 'Fui, o sea, a la tienda, o sea, ayer', 'Fui a la tienda ayer', 'Ayer fui a la tienda y compré pan', 'La tienda abre mañana', '«O sea» no aclara nada ahí. Solo rellena.'],
    [2, '¿Qué ayuda más a evitar las muletillas al exponer?', 'Hacer pausas en silencio', 'Hablar más rápido', 'Repetir cada idea', 'Leer sin ver al público', 'La pausa da tiempo de pensar sin rellenar.']]],
  ['len', 3, 9, [
    [1, 'Olla, sartén, cucharón y colador pertenecen al campo semántico de…', 'la cocina', 'la escuela', 'el mar', 'la ropa', 'Todas son cosas que se usan para cocinar.'],
    [2, '¿Cuál palabra NO pertenece al mismo campo semántico?', 'martillo', 'violín', 'marimba', 'guitarra', 'Las otras tres son instrumentos musicales.'],
    [3, 'Pan, panadero, panadería y panecillo forman…', 'una familia de palabras', 'un campo semántico', 'una lista de sinónimos', 'un grupo de parónimos', 'Comparten la raíz. Un campo semántico comparte solo el tema.']]],
  ['len', 4, 0, [
    [1, '¿Cuál saludo es adecuado para una carta a una directora?', 'Estimada directora:', '¡Hola, vos!', 'Querida seño:', 'A quien lea esto:', 'La carta es formal y va para una autoridad.'],
    [2, 'Un texto es adecuado cuando…', 'se ajusta al lector y a la situación', 'es muy largo', 'usa palabras difíciles', 'no tiene título', 'No se escribe igual a un amigo que a un juez.'],
    [2, 'En un informe científico, ¿cuál frase es adecuada?', 'La muestra pesó 12 g', 'La cosa esa pesó un montón', '¡Qué pesadota estaba!', 'Pesaba como un elefante', 'Un informe pide datos exactos y lenguaje neutral.']]],
  ['len', 4, 4, [
    [1, '¿Qué busca un texto expositivo?', 'Explicar un tema', 'Contar una aventura', 'Convencer de comprar', 'Expresar amor', 'Da información clara y ordenada.'],
    [2, '¿Cuál es un texto expositivo?', 'Un artículo de enciclopedia', 'Un cuento de terror', 'Un poema', 'Un anuncio de zapatos', 'Informa sobre un tema sin tratar de convencer.'],
    [3, '«El café llegó a ser el principal producto de exportación debido a tres factores.» El texto sigue un orden de…', 'causa y efecto', 'diálogo', 'descripción física', 'comparación', '«Debido a» anuncia las causas de un hecho.']]],
  ['len', 5, 2, [[2, '«Lavá el maíz, cocelo con cal, dejalo reposar y molelo.» ¿Qué se hace justo antes de moler?', 'Dejarlo reposar', 'Lavarlo', 'Cocerlo con cal', 'Hacer tortillas', 'El orden es lavar, cocer, reposar y moler.']]],
  ['len', 5, 9, [
    [1, '¿Quién escribió «Cien años de soledad»?', 'Gabriel García Márquez', 'Pablo Neruda', 'Jorge Luis Borges', 'Octavio Paz', 'La novela cuenta la historia de la familia Buendía, en Macondo.'],
    [2, '¿Qué poeta chilena ganó el Nobel de Literatura en 1945?', 'Gabriela Mistral', 'Alfonsina Storni', 'Juana de Ibarbourou', 'Rosario Castellanos', 'Fue la primera persona de América Latina en ganarlo.'],
    [3, '¿A qué movimiento pertenece Rubén Darío, autor de «Azul…»?', 'Modernismo', 'Romanticismo', 'Realismo', 'Barroco', '«Azul…», de 1888, se considera el punto de partida del modernismo.']]],
  // Para que ningún subtema se quede con una sola pregunta.
  ['mat', 6, 2, [
    [2, 'Simplificá (x² − 25) ÷ (x − 5).', 'x + 5', 'x − 5', 'x² − 5', 'x + 25', 'x² − 25 = (x + 5)(x − 5), y se cancela x − 5.'],
    [2, 'Simplificá (6x²) ÷ (3x).', '2x', '2x²', '3x', '18x³', '6 ÷ 3 = 2 y x² ÷ x = x.'],
    [3, '¿Para qué valor de x no existe (x + 1) ÷ (x − 7)?', '7', '−7', '1', '−1', 'Con x = 7 el denominador es 0, y no se divide entre 0.'],
    [3, '¿Cuánto es 1/x + 2/x?', '3/x', '3/(2x)', '3/x²', '2/x²', 'Con el mismo denominador se suman solo los numeradores.']]],
  ['bio', 3, 3, [
    [2, '¿Qué plantas tienen flor y fruto?', 'Las angiospermas', 'Las gimnospermas', 'Los helechos', 'Los musgos', 'El fruto protege la semilla, como en el mango.'],
    [2, '¿Por qué los musgos son bajitos?', 'No tienen vasos que suban el agua', 'No hacen fotosíntesis', 'No tienen células', 'No necesitan agua', 'Sin xilema ni floema, el agua pasa de célula en célula.'],
    [3, 'Un pino da semillas, pero no fruto. ¿Qué es?', 'Gimnosperma', 'Angiosperma', 'Helecho', 'Musgo', 'Gimnosperma quiere decir «semilla desnuda».']]],
  ['bio', 4, 1, [
    [2, '¿Por dónde pasa el aire entre la laringe y los bronquios?', 'Por la tráquea', 'Por el esófago', 'Por los alvéolos', 'Por la aorta', 'La tráquea es un tubo con anillos de cartílago, que la mantienen abierta.'],
    [2, '¿Qué hace el diafragma cuando inhalás?', 'Se contrae y baja', 'Se relaja y sube', 'Se queda quieto', 'Se llena de aire', 'Al bajar deja más espacio y el aire entra a los pulmones.']]],
  ['bio', 8, 8, [
    [3, 'Las plantas de un lugar guardan 20,000 kcal. ¿Cuántas llegan, más o menos, a quien se come al herbívoro?', '200', '2,000', '20', '10,000', 'Pasa cerca del 10 % en cada nivel: 20,000, 2,000 y 200.'],
    [2, '¿Por qué hay menos gavilanes que ratones?', 'Se pierde energía en cada nivel', 'Los gavilanes comen plantas', 'Los ratones viven más años', 'Los gavilanes hacen fotosíntesis', 'Arriba de la cadena queda poca energía y alcanza para menos animales.']]],
];
