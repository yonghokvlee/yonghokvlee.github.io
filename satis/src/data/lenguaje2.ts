import { ejemplo } from './ejemplos.ts';
import type { Fila } from './tipos.ts';
/** Preguntas de Lenguaje que salen de tablas revisables a simple vista: cada renglón es una pregunta. */
const ACENTO: Record<string, string[]> = {
  Aguda: ['café', 'pared', 'compás', 'feliz', 'corazón', 'reloj', 'cantar'],
  Grave: ['azúcar', 'lápiz', 'ventana', 'joven', 'difícil', 'tortilla', 'cárcel'],
  Esdrújula: ['música', 'brújula', 'página', 'sábado', 'matemática', 'cálido'],
  Sobresdrújula: ['cómpramelo', 'dígaselo', 'entrégueselo'],
};
const REGLA: Record<string, string> = { Aguda: 'La fuerza va en la última sílaba.', Grave: 'La fuerza va en la penúltima sílaba.', Esdrújula: 'La fuerza va en la antepenúltima sílaba y siempre lleva tilde.', Sobresdrújula: 'La fuerza va cuatro sílabas atrás o más, contando desde el final, y siempre lleva tilde.' };
type R5 = [string, string, string, string, string];
const SINONIMOS: R5[] = [['efímero', 'pasajero', 'eterno', 'pesado', 'alegre'], ['cauto', 'prudente', 'atrevido', 'cansado', 'rápido'], ['locuaz', 'hablador', 'callado', 'loco', 'veloz'], ['arduo', 'difícil', 'sencillo', 'ardiente', 'corto'], ['ambiguo', 'confuso', 'antiguo', 'claro', 'amplio'], ['conciso', 'breve', 'extenso', 'conocido', 'confuso'], ['próspero', 'floreciente', 'pobre', 'cercano', 'áspero'], ['tenaz', 'persistente', 'débil', 'tenso', 'inconstante'], ['veraz', 'sincero', 'mentiroso', 'veloz', 'verde'], ['obsoleto', 'anticuado', 'moderno', 'absoluto', 'obligado'], ['escaso', 'insuficiente', 'abundante', 'escapado', 'costoso'], ['refutar', 'rebatir', 'aceptar', 'repetir', 'refugiar'], ['mitigar', 'aliviar', 'agravar', 'migrar', 'imitar'], ['exhausto', 'agotado', 'descansado', 'exigente', 'exacto'], ['hostil', 'enemigo', 'amistoso', 'hospitalario', 'útil'], ['ineludible', 'inevitable', 'evitable', 'invisible', 'increíble'], ['altruista', 'generoso', 'egoísta', 'alto', 'artista'], ['minucioso', 'detallado', 'descuidado', 'diminuto', 'lento']];
const ANTONIMOS: R5[] = [['optimista', 'pesimista', 'alegre', 'animado', 'positivo'], ['humilde', 'soberbio', 'modesto', 'pobre', 'sencillo'], ['fértil', 'estéril', 'productivo', 'húmedo', 'verde'], ['escasez', 'abundancia', 'falta', 'pobreza', 'carencia'], ['avaro', 'generoso', 'tacaño', 'ambicioso', 'mezquino'], ['dócil', 'rebelde', 'obediente', 'manso', 'suave'], ['cobarde', 'valiente', 'miedoso', 'tímido', 'débil'], ['opaco', 'transparente', 'oscuro', 'turbio', 'apagado'], ['efímero', 'duradero', 'breve', 'fugaz', 'pasajero'], ['ascender', 'descender', 'subir', 'trepar', 'crecer'], ['aceptar', 'rechazar', 'admitir', 'recibir', 'aprobar'], ['unánime', 'dividido', 'total', 'general', 'común'], ['novato', 'experto', 'principiante', 'aprendiz', 'joven'], ['sutil', 'evidente', 'delicado', 'fino', 'leve'], ['ficticio', 'real', 'falso', 'inventado', 'imaginario'], ['homogéneo', 'heterogéneo', 'uniforme', 'igual', 'parejo']];
const RAICES: [string, string, string, string, string, string][] = [['bio-', 'vida', 'tierra', 'agua', 'luz', 'biología, biografía'], ['geo-', 'tierra', 'vida', 'cielo', 'tiempo', 'geografía, geología'], ['hidro-', 'agua', 'aire', 'fuego', 'tierra', 'hidratar, hidráulico'], ['crono-', 'tiempo', 'color', 'peso', 'orden', 'cronómetro, cronología'], ['filo-', 'amor o afición', 'miedo', 'odio', 'estudio', 'filosofía, bibliófilo'], ['-fobia', 'miedo', 'amor', 'gobierno', 'dolor', 'claustrofobia'], ['-logía', 'estudio', 'gobierno', 'miedo', 'escritura', 'zoología, sociología'], ['poli-', 'muchos', 'uno', 'ninguno', 'pequeño', 'polígono, polisílabo'], ['mono-', 'uno solo', 'muchos', 'la mitad', 'cien', 'monólogo, monosílabo'], ['anti-', 'contra', 'antes', 'después', 'entre', 'antibiótico, antídoto'], ['sub-', 'debajo', 'encima', 'fuera', 'a través', 'subsuelo, submarino'], ['inter-', 'entre', 'dentro', 'sin', 'contra', 'internacional, interacción'], ['pre-', 'antes', 'después', 'contra', 'debajo', 'prever, prehistoria'], ['hemi-', 'medio, mitad', 'doble', 'sangre', 'todo', 'hemisferio, hemiciclo'], ['demo-', 'pueblo', 'dinero', 'demonio', 'rey', 'democracia, demografía'], ['orto-', 'correcto, recto', 'torcido', 'escrito', 'antiguo', 'ortografía, ortopedia'], ['-cracia', 'gobierno, poder', 'enfermedad', 'estudio', 'amor', 'democracia, aristocracia'], ['micro-', 'pequeño', 'grande', 'lejano', 'nuevo', 'microbio, microscopio']];
const ESCRITURA: R5[] = [['Absorber', 'Absorver', 'Abzorber', 'Apsorver', 'Lleva b las dos veces: ab-sor-ber, igual que absorbente.'], ['Exhibir', 'Exibir', 'Exhivir', 'Ecsibir', 'Lleva h después de la x, como exhausto y exhortar.'], ['Garaje', 'Garage', 'Garague', 'Jaraje', 'Las palabras terminadas en «aje» van con j.'], ['Conciencia', 'Consciencía', 'Conciensia', 'Consiencia', 'Conciencia y consciente: una sin s y la otra con s.'], ['Hervir', 'Herbir', 'Ervir', 'Hervír', 'Va con v, como servir y vivir, y sin tilde, como todos los verbos terminados en -vir.'], ['Ambición', 'Anbición', 'Ambisión', 'Ambicion', 'Antes de b y p siempre va m.'], ['Vergüenza', 'Verguenza', 'Berguenza', 'Vergüensa', 'La diéresis hace sonar la u en güe y güi.'], ['Zanahoria', 'Sanahoria', 'Zanaoria', 'Zanahoría', 'Lleva h entre las vocales a y o.'], ['Dirigir', 'Dirijir', 'Dirigír', 'Dirijír', 'Los verbos en «ger» y «gir» van con g, menos tejer, crujir y pocos más.'], ['Excelente', 'Exelente', 'Ecselente', 'Exselente', 'Lleva xc, como excepción y exceso.'], ['Decisión', 'Desición', 'Decición', 'Desisión', 'Primero c y luego s: viene de decidir.'], ['Iba', 'Iva', 'Hiba', 'Hiva', 'El pasado del verbo ir se escribe con b y sin h.'], ['Hacer', 'Aser', 'Haser', 'Acer', 'Con h y con c: hacer, hago, hizo.'], ['Raíz', 'Raiz', 'Rráiz', 'Raís', 'La tilde marca el hiato: ra-íz.'], ['Pararrayos', 'Pararayos', 'Para-rayos', 'Pararraios', 'El sonido fuerte entre vocales se escribe rr.'], ['Boxeo', 'Bocseo', 'Voxeo', 'Boseo', 'El sonido «ks» entre vocales suele escribirse con x.'], ['Ortografía', 'Hortografía', 'Ortografia', 'Ortográfia', 'Sin h y con tilde en la í: or-to-gra-FÍ-a.'], ['Buzón', 'Busón', 'Vuzón', 'Buzon', 'Aguda terminada en n: lleva tilde.']];
const FRASES: R5[] = [['«No sé ___ llegaste tarde.»', 'por qué', 'porque', 'porqué', 'por que'], ['«Llegué tarde ___ había tráfico.»', 'porque', 'por qué', 'porqué', 'por que'], ['«Nadie entiende el ___ de su enojo.»', 'porqué', 'porque', 'por qué', 'por que'], ['«No quiero café, ___ té.»', 'sino', 'si no', 'sí no', 'sinó'], ['«___ estudiás, no vas a pasar.»', 'Si no', 'Sino', 'Sí no', 'Sinó'], ['«___, dejame pensar un momento.»', 'A ver', 'Haber', 'Aver', 'A haber'], ['«Tiene que ___ otra salida, aunque nadie la encuentre.»', 'haber', 'a ver', 'ver', 'aver'], ['«___ está el libro que buscabas.»', 'Ahí', 'Hay', 'Ay', 'Ahy'], ['«¡___, me golpeé!»', 'Ay', 'Ahí', 'Hay', 'Ai'], ['«¿Vos ___ hecho la tarea?»', 'has', 'haz', 'as', 'az'], ['«___ dijo que no.»', 'Él', 'El', 'Le', 'Lo'], ['«Quiero ___ azúcar, por favor.»', 'más', 'mas', 'más de', 'demás'], ['«Todavía no ___ la respuesta.» (yo)', 'sé', 'se', 'sepo', 'sabo'], ['«Esperame, solo voy a ___ mis cosas.»', 'recoger', 'recojer', 'recogér', 'rrecoger'], ['«Ayer ___ mucho frío.»', 'hizo', 'hiso', 'izo', 'iso']];
const PORQUE = ['Separado y con tilde: pregunta, aunque sea indirecta.', 'Junto y sin tilde: da la causa.', 'Junto y con tilde: es un sustantivo, «el motivo».', 'Junto, porque corrige: no quiere café, quiere té.', 'Separado: es una condición, si + no.', '«A ver» quiere decir «veamos». «Haber» es otro verbo.', 'Es el verbo haber: que exista una solución.', '«Ahí» indica lugar; «hay» es de haber.', '«Ay» expresa dolor o sorpresa.', '«Has» es de haber; «haz» es de hacer.', 'Con tilde es la persona; sin tilde es artículo.', 'Con tilde indica cantidad; sin tilde equivale a «pero».', 'Con tilde es del verbo saber.', 'Se escribe con g, aunque se dice «recojo» con j.', 'Es del verbo hacer. «Izo» es de izar la bandera.'];
const FIGURAS: R5[] = [['«Tengo un hambre que me comería una vaca entera.»', 'hipérbole', 'metonimia', 'aliteración', 'Exagera a propósito.'], ['«Tus ojos son dos luceros.»', 'metáfora', 'símil', 'onomatopeya', 'Identifica una cosa con otra sin usar «como».'], ['«Es valiente como un león.»', 'símil', 'metáfora', 'hipérbole', 'Compara usando la palabra «como».'], ['«El viento susurraba mi nombre.»', 'personificación', 'símil', 'antítesis', 'Le da al viento una acción humana.'], ['«El tic tac del reloj.»', 'onomatopeya', 'metáfora', 'paradoja', 'La palabra imita un sonido.'], ['«Tres tristes tigres tragaban trigo.»', 'aliteración', 'hipérbole', 'ironía', 'Repite sonidos parecidos.'], ['«Solo sé que no sé nada.»', 'paradoja', 'símil', 'onomatopeya', 'Une ideas que parecen contradecirse.'], ['«¡Qué puntual!», le dice al que llegó dos horas tarde.', 'ironía', 'aliteración', 'metonimia', 'Dice lo contrario de lo que piensa.'], ['«Me tomé una taza entera.» (por el café)', 'metonimia', 'hipérbole', 'antítesis', 'Nombra el recipiente en lugar del contenido.'], ['«Aquí nací, aquí crecí, aquí me quedo.»', 'anáfora', 'onomatopeya', 'ironía', 'Repite la misma palabra al inicio de cada parte.'], ['«Ayer tan lejos y hoy tan cerca.»', 'antítesis', 'aliteración', 'onomatopeya', 'Contrapone dos ideas: ayer y hoy, lejos y cerca.']];
const LECTURAS: [string, [1 | 2 | 3, string, string, string, string, string, string][]][] = [
  ['El quetzal macho puede medir más de un metro con su cola. Para no maltratarla, sale del nido de espaldas y se deja caer. Hace su nido en troncos viejos, por eso la tala lo afecta tanto: sin árboles viejos no tiene dónde criar.', [
    [1, '¿Dónde hace su nido el quetzal?', 'En troncos viejos', 'En el suelo', 'En cuevas', 'En ramas nuevas', 'Lo dice la tercera oración.'],
    [2, '¿Por qué el quetzal sale de espaldas?', 'Para cuidar su cola', 'Para ver a sus crías', 'Porque no puede volar', 'Para esconderse', 'El texto dice que es para no maltratarla.'],
    [2, '¿Qué relación hay entre la tala y el quetzal?', 'De causa y efecto', 'De comparación', 'De orden en el tiempo', 'De ejemplo', 'La tala es la causa; quedarse sin nidos, el efecto.']]],
  ['Mi abuelo no sabía leer, pero conocía el cielo. «Va a llover», decía, y nosotros mirábamos el sol y nos reíamos. A las dos horas corríamos a meter la ropa. Con los años dejamos de reírnos.', [
    [2, '¿Por qué los nietos dejaron de reírse?', 'El abuelo casi siempre acertaba', 'El abuelo se enojó', 'Ya no les gustaba la lluvia', 'Se fueron de la casa', 'Se deduce: cada vez que lo decía, llovía.'],
    [1, '¿Quién cuenta la historia?', 'Un nieto', 'El abuelo', 'Un vecino', 'Un meteorólogo', 'Dice «mi abuelo» y «nosotros».'],
    [3, '¿Cuál es el tema del texto?', 'El saber que da la experiencia', 'Los peligros de la lluvia', 'La importancia de leer', 'El miedo a los abuelos', 'Contrasta no saber leer con saber mucho del cielo.']]],
  ['En un colegio compararon a 200 estudiantes. Los que repasaron un poco cada día recordaron más, un mes después, que los que estudiaron todo la noche anterior. Los dos grupos estudiaron la misma cantidad de horas.', [
    [2, '¿Qué fue diferente entre los grupos?', 'Cómo repartieron el tiempo', 'Cuántas horas estudiaron', 'El tema que estudiaron', 'La edad de los estudiantes', 'Las horas fueron iguales; cambió el reparto.'],
    [2, '¿Cuál conclusión permite el texto?', 'Conviene repartir el estudio', 'Hay que estudiar más horas', 'Estudiar de noche es inútil', 'La memoria no se entrena', 'Con las mismas horas, repartirlas dio mejor resultado.'],
    [1, '¿Cuántos estudiantes participaron?', '200', '2', '100', '30', 'Está en la primera oración.']]],
  ['AVISO: La clínica atenderá únicamente emergencias el lunes 3. Las citas de ese día pasan automáticamente al jueves 6, a la misma hora. Si no puede asistir el jueves, llame antes del viernes 31.', [
    [2, 'Tenías cita el lunes 3 a las 10 y podés ir el jueves. ¿Qué hacés?', 'Llegar el jueves a las 10', 'Llamar antes del viernes', 'Llegar el lunes a las 10', 'Pedir otra cita', 'El cambio es automático; solo llama quien no puede el jueves.'],
    [1, '¿Qué tipo de texto es?', 'Informativo', 'Narrativo', 'Poético', 'Argumentativo', 'Da datos prácticos, sin historia ni opinión.'],
    [2, '¿A quién se le pide llamar?', 'A quien no puede ir el jueves', 'A todos los pacientes', 'A quien tiene una emergencia', 'A quien no tiene cita', 'Lo indica la última oración.']]],
  ['El maíz que comemos no existía en la naturaleza. Hace miles de años, los pueblos de Mesoamérica escogieron, cosecha tras cosecha, las mejores semillas de una hierba llamada teocinte. Poco a poco la mazorca creció. En cierto modo, el maíz es un invento.', [
    [2, '¿Por qué dice el autor que el maíz es un invento?', 'Las personas lo transformaron', 'Se fabrica en laboratorios', 'Nadie sabe de dónde viene', 'Lo trajeron de otro continente', 'Resultó de escoger semillas por generaciones.'],
    [1, '¿De qué planta viene el maíz?', 'Del teocinte', 'Del trigo', 'Del arroz', 'Del amaranto', 'Es la hierba que menciona el texto.'],
    [2, '¿Qué significa «cosecha tras cosecha» aquí?', 'Durante muchas generaciones de siembra', 'En una sola temporada', 'Sin sembrar nunca', 'Con mucha prisa', 'El contexto habla de miles de años y de un cambio lento.']]],
  ['Todos los días Tomás cruzaba el puente contando sus pasos: ciento doce. Ese martes contó ciento trece. Se detuvo, miró hacia atrás y sintió que algo, o alguien, había dado un paso de más.', [
    [2, '¿Qué ambiente crea el texto?', 'De misterio', 'De alegría', 'De enojo', 'De burla', 'Un detalle extraño deja la duda abierta.'],
    [1, '¿Qué tipo de narrador tiene?', 'En tercera persona', 'En primera persona', 'En segunda persona', 'No tiene narrador', 'Habla de Tomás desde afuera.'],
    [3, '¿Qué función tiene el primer dato, «ciento doce»?', 'Hacer notable el cambio', 'Medir el puente', 'Mostrar que Tomás es rápido', 'Dar un dato científico', 'Sin conocer lo normal no se notaría lo raro.']]],
];
const MAS: Record<number, Fila[]> = {
  0: [
    [1, 'Hablás por teléfono y pasa una moto que no deja oír. Eso es un…', 'ruido', 'código', 'contexto', 'canal', 'Ruido es todo lo que estorba el mensaje.'],
    [1, 'Si dos personas conversan en k’iche’, el k’iche’ es el…', 'código', 'canal', 'emisor', 'ruido', 'El código es el sistema de signos que comparten.'],
    [1, '«El tren sale a las 8:15.» ¿Qué función del lenguaje predomina?', 'Referencial', 'Poética', 'Fática', 'Emotiva', 'Da un dato sobre la realidad.'],
    [2, '«La luna se peinaba en el espejo del lago.» ¿Qué función predomina?', 'Poética', 'Fática', 'Metalingüística', 'Apelativa', 'Importa la belleza de cómo se dice.'],
    [2, 'En un silogismo, las dos afirmaciones de las que se parte se llaman…', 'premisas', 'conclusiones', 'falacias', 'tesis', 'De las premisas se obtiene la conclusión.'],
    [2, '«Lo dijo un actor famoso, así que esa medicina sirve.» ¿Qué falacia es?', 'Apelación a la autoridad', 'Falsa causa', 'Ad hominem', 'Círculo vicioso', 'Ser famoso no lo hace experto en medicina.'],
    [3, '«Dice la verdad porque no miente.» ¿Qué falacia es?', 'Petición de principio', 'Ad populum', 'Ad hominem', 'Falsa causa', 'Repite como prueba lo mismo que quiere demostrar.'],
    [2, 'Decir «semos» en lugar de «somos» es un vicio llamado…', 'barbarismo', 'pleonasmo', 'cacofonía', 'hiato', 'Es una palabra mal dicha: lo correcto es «somos».'],
    [2, '«Parece que perece Pérez» suena mal por la repetición de sonidos. Eso es…', 'cacofonía', 'pleonasmo', 'solecismo', 'arcaísmo', 'Cacofonía significa sonido desagradable.'],
    [1, '¿Qué parte de un discurso presenta el tema y capta la atención?', 'La introducción', 'El desarrollo', 'La conclusión', 'La bibliografía', 'Introducir es abrir: ahí se dice el tema y se gana la atención. Después vienen el desarrollo y la conclusión.'],
    [3, '«Se venden zapatos para niños de cuero.» ¿Qué vicio tiene?', 'Anfibología', 'Pleonasmo', 'Cacofonía', 'Neologismo', 'Tiene doble sentido: ¿los zapatos o los niños son de cuero?'],
  ],
  1: [
    [1, 'El humo que indica que hay fuego es un…', 'indicio', 'símbolo', 'fonema', 'código', 'Tiene relación natural con lo que indica.'],
    [2, 'La fotografía de una persona es un ejemplo de…', 'ícono', 'símbolo', 'indicio', 'grafema', 'El ícono se parece a lo que representa.'],
    [1, 'Encogerse de hombros para decir «no sé» es lenguaje…', 'gestual', 'escrito', 'oral', 'musical', 'Comunica con un movimiento del cuerpo.'],
    [1, '¿Qué estudia la fonología?', 'Los sonidos que distinguen palabras', 'El origen de las palabras', 'El orden de las oraciones', 'La belleza del texto', 'Por ejemplo, la diferencia entre «pato» y «gato».'],
    [2, '¿Qué disciplina estudia la forma y estructura de las palabras?', 'La morfología', 'La semántica', 'La sintaxis', 'La fonética', 'Estudia raíces, prefijos y sufijos.'],
    [2, '«Las palabras van una detrás de otra en el tiempo.» ¿Qué rasgo del signo es?', 'Linealidad', 'Arbitrariedad', 'Mutabilidad', 'Doble articulación', 'No se pueden decir dos palabras a la vez.'],
    [2, 'Las lenguas cambian con los siglos. ¿Qué rasgo del signo lo explica?', 'Mutabilidad', 'Linealidad', 'Arbitrariedad', 'Denotación', 'Con el tiempo, los signos cambian.'],
    [1, '¿Cuál oración usa «chispa» en sentido figurado?', 'Ese niño es una chispa', 'Saltó una chispa del cable', 'La chispa quemó la hoja', 'Vi una chispa en la fogata', 'Quiere decir que es vivaz, no fuego.'],
    [2, '«Solicito a usted se sirva autorizar mi permiso.» ¿Qué registro usa?', 'Formal', 'Coloquial', 'Vulgar', 'Jerga', 'Es el lenguaje cuidado de una carta oficial.'],
    [2, 'Las palabras propias de un grupo, como las de los que andan en patineta, forman una…', 'jerga', 'lengua', 'sílaba', 'norma culta', 'La jerga identifica a un grupo o un oficio.'],
  ],
  3: [
    [2, '«Compré un regalo para mi mamá.» ¿Cuál es el objeto directo?', 'un regalo', 'para mi mamá', 'mi mamá', 'compré', '¿Qué compré? Un regalo.'],
    [2, '«Le di las llaves a Pedro.» ¿Cuál es el objeto indirecto?', 'a Pedro', 'las llaves', 'di', 'yo', '¿A quién se las di? A Pedro.'],
    [2, 'En «Comimos temprano», el sujeto es…', 'tácito: nosotros', 'temprano', 'comimos', 'no tiene sujeto', 'No se escribe, pero el verbo lo indica.'],
    [2, '«Ojalá apruebe.» ¿En qué modo está el verbo?', 'Subjuntivo', 'Indicativo', 'Imperativo', 'Infinitivo', 'El subjuntivo expresa deseo o duda.'],
    [1, '«Estudiá hoy.» ¿En qué modo está el verbo?', 'Imperativo', 'Indicativo', 'Subjuntivo', 'Gerundio', 'El imperativo da una orden o un consejo.'],
    [1, '«Mañana viajaré a Xela.» ¿En qué tiempo está el verbo?', 'Futuro', 'Pretérito', 'Presente', 'Copretérito', 'Todavía no ocurre.'],
    [1, 'En «Ella llegó», la palabra «ella» es…', 'pronombre', 'artículo', 'adjetivo', 'sustantivo', 'Reemplaza el nombre de una persona.'],
    [2, '¿Cuál es un sustantivo colectivo?', 'enjambre', 'abeja', 'miel', 'abejas', 'En singular nombra a un grupo.'],
    [2, '¿Cuál es un sustantivo abstracto?', 'libertad', 'mesa', 'Guatemala', 'perro', 'Es una idea: no se ve ni se toca. Guatemala, una mesa y un perro sí están en el mundo.'],
    [2, '¿Cuál oración está bien escrita, según la norma culta?', 'Se sentó detrás de mí', 'Se sentó detrás mío', 'Se sentó atrás mío', 'Se sentó detrás mía', 'Con adverbios se usa «de mí», no «mío».'],
  ],
  4: [
    [2, '¿Qué elemento de la narración es el conflicto que mueve la historia?', 'El nudo', 'El desenlace', 'El narrador', 'El ambiente', 'La historia tiene inicio, nudo y desenlace.'],
    [1, 'Contar la vida de uno mismo es una…', 'autobiografía', 'biografía', 'crónica', 'leyenda', 'Auto- quiere decir «uno mismo». La biografía la escribe otra persona.'],
    [2, 'La Llorona y el Cadejo son ejemplos de…', 'leyendas', 'fábulas', 'crónicas', 'ensayos', 'Mezclan hechos y lugares reales con lo fantástico.'],
    [2, 'Un relato sagrado que explica el origen del mundo es un…', 'mito', 'cuento', 'ensayo', 'reportaje', 'El Popol Wuj contiene mitos del origen.'],
    [2, 'Contar hechos en el orden exacto en que ocurrieron es propio de la…', 'crónica', 'fábula', 'reseña', 'lírica', 'Viene de cronos, tiempo.'],
    [2, 'Un texto en que el autor reflexiona con libertad sobre un tema es un…', 'ensayo', 'cuento', 'instructivo', 'acta', 'Combina argumentos y punto de vista personal.'],
    [2, 'Describir un lugar o paisaje se llama…', 'topografía', 'etopeya', 'prosopografía', 'cronografía', 'Topos significa lugar.'],
    [1, '¿Dónde se anotan los libros consultados en un informe?', 'En la bibliografía', 'En la introducción', 'En la carátula', 'En las conclusiones', 'Va al final, con autor, título y año.'],
    [2, '«___, podemos decir que el plan funcionó.» ¿Qué conector cierra el texto?', 'En conclusión', 'Por ejemplo', 'En primer lugar', 'En cambio', 'Sirve para anunciar el cierre.'],
    [2, 'Decir con tus palabras lo que dijo un autor es hacer una…', 'paráfrasis', 'cita textual', 'copia', 'reseña', 'También hay que mencionar al autor.'],
    [2, '¿Quién da la palabra y controla el tiempo en un panel?', 'El moderador', 'El público', 'El panelista', 'El relator', 'Moderar es poner orden: da turnos y cuida el tiempo. El relator toma nota y resume.'],
    [2, 'Un esquema que ordena hechos por fecha es una…', 'línea de tiempo', 'red conceptual', 'ficha textual', 'infografía de barras', 'Va de lo más antiguo a lo más reciente.'],
    [2, 'La cualidad de un párrafo cuyas ideas se conectan con lógica es la…', 'coherencia', 'ortografía', 'extensión', 'rima', 'La cohesión une con palabras; la coherencia, con sentido.'],
  ],
  5: [
    [1, '¿A qué género pertenece un poema que expresa sentimientos?', 'Lírico', 'Dramático', 'Narrativo', 'Didáctico', 'Lo lírico expresa lo que siente quien escribe. Lo narrativo cuenta algo y lo dramático se actúa.'],
    [1, '¿A qué género pertenece una obra de teatro?', 'Dramático', 'Lírico', 'Narrativo', 'Épico', 'Está escrita en diálogos para actuarse.'],
    [2, '¿Cuál es una opinión y no un hecho?', 'Atitlán es el lago más bello', 'Atitlán está en Sololá', 'Atitlán tiene volcanes cerca', 'Atitlán es un lago', '«Más bello» es un juicio personal; lo demás se comprueba.'],
    [2, '«Se durmió porque estaba cansado.» ¿Cuál es la causa?', 'Estaba cansado', 'Se durmió', 'Porque', 'No hay causa', 'La causa responde a «¿por qué?».'],
    [2, 'Un texto que va de casos particulares a una regla general usa el método…', 'inductivo', 'deductivo', 'descriptivo', 'narrativo', 'Inductivo: junta casos y saca una regla. El deductivo va al revés, de la regla al caso.'],
    [2, '¿Qué libro cuenta la creación del mundo según el pueblo k’iche’?', 'El Popol Wuj', 'El Quijote', 'Hombres de maíz', 'El Memorial de Sololá', 'El Popol Wuj es el libro de los k’iche’s y empieza con la creación. El Memorial de Sololá es de los kaqchikeles.'],
    [3, '¿Quién escribió el microrrelato «El dinosaurio»?', 'Augusto Monterroso', 'Miguel Ángel Asturias', 'Luis Cardoza y Aragón', 'José Milla', '«Cuando despertó, el dinosaurio todavía estaba allí.»'],
  ],
};
const ops = Object.keys(ACENTO);
export const LENGUAJE_TABLAS: Fila[][] = [0, 1, 2, 3, 4, 5].map((t) => {
  const f: Fila[] = [...(MAS[t] ?? [])];
  if (t === 2) {
    for (const [k, ps] of Object.entries(ACENTO)) for (const p of ps) { const o = ops.filter((x) => x !== k); f.push([k === 'Sobresdrújula' ? 2 : 1, `¿Qué tipo de palabra es «${p}», según su acento?`, k, o[0], o[1], o[2], REGLA[k]]); }
    for (const [ok, a, b, c, x] of ESCRITURA) f.push([2, `¿Cuál está bien escrita?`, ok, a, b, c, x]);
    FRASES.forEach(([q, ok, a, b, c], i) => f.push([i < 5 ? 2 : 1, q, ok, a, b, c, PORQUE[i]]));
  }
  if (t === 3) {
    for (const [p, ok, a, b, c] of SINONIMOS) f.push([2, `¿Cuál es un sinónimo de «${p}»?`, ok, a, b, c, ejemplo(p)]);
    for (const [p, ok, a, b, c] of ANTONIMOS) f.push([2, `¿Cuál es el antónimo de «${p}»?`, ok, a, b, c, `Antónimo es la palabra contraria. ${ejemplo(p)}`]);
    for (const [p, ok, a, b, c, x] of RAICES) f.push([2, `¿Qué significa «${p}»?`, ok, a, b, c, `Aparece en ${x}.`]);
  }
  if (t === 5) {
    const resto = ['epíteto', 'hipérbaton', 'elipsis'];
    FIGURAS.forEach(([q, ok, a, b, x], i) => f.push([2, `¿Qué figura literaria es? ${q}`, ok, a, b, resto[i % 3], x]));
    for (const [l, ps] of LECTURAS) for (const [d, q, ok, a, b, c, x] of ps) f.push([d, q, ok, a, b, c, x, l]);
  }
  return f;
});
