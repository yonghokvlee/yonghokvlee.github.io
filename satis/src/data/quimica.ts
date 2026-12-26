import type { Fila } from './tipos.ts';
export const QUIMICA: Fila[][] = [
  [ // Conceptos básicos y método científico
    [1, '¿Qué estudia la química?', 'La materia y sus cambios', 'Solo los seres vivos', 'El movimiento de los cuerpos', 'Los planetas', 'La química estudia composición, propiedades y transformaciones de la materia.'],
    [1, '¿Qué rama estudia los compuestos del carbono?', 'La química orgánica', 'La química inorgánica', 'La fisicoquímica', 'La química nuclear', 'Orgánica: compuestos de carbono, como metano o azúcar.'],
    [1, 'Ver que un clavo se oxidó y anotarlo es la etapa de…', 'observación', 'hipótesis', 'conclusión', 'teoría', 'Todo empieza por observar y registrar.'],
    [2, 'Una explicación amplia, respaldada por muchos experimentos, es una…', 'teoría', 'hipótesis', 'observación', 'opinión', 'La hipótesis apenas se va a probar; la teoría ya tiene mucho respaldo.'],
    [2, '¿Qué rama identifica qué sustancias hay en una muestra y cuánto hay de cada una?', 'La química analítica', 'La bioquímica', 'La química orgánica', 'La termodinámica', 'Análisis cualitativo: qué hay. Cuantitativo: cuánto hay.'],
    [2, 'Para comprobar una hipótesis se hace un…', 'experimento', 'resumen', 'debate', 'modelo atómico', 'El experimento controla las variables y da datos.'],
  ],
  [ // Cálculo y medición
    [1, '¿Cuál es la unidad de masa del Sistema Internacional?', 'El kilogramo', 'La libra', 'El litro', 'El newton', 'La libra es del sistema inglés; el newton mide fuerza.'],
    [2, '¿Qué indican las cifras significativas?', 'La precisión de una medida', 'El tamaño del objeto', 'La unidad usada', 'El error de cálculo', 'Incluyen los dígitos seguros y uno estimado.'],
    [1, '¿Qué instrumento mide la masa?', 'La balanza', 'La probeta', 'El termómetro', 'La pipeta', 'La balanza compara masas y da gramos. Probeta y pipeta miden volumen.'],
    [2, '¿Qué propiedad se calcula dividiendo masa entre volumen?', 'La densidad', 'El peso', 'La presión', 'La temperatura', 'Densidad = masa ÷ volumen.'],
  ],
  [ // Materia y propiedades
    [1, '¿Cuál es un cambio químico?', 'Quemar papel', 'Derretir hielo', 'Romper un vaso', 'Disolver azúcar', 'Al quemarse, el papel se vuelve otras sustancias.'],
    [1, 'Pasar de sólido a líquido se llama…', 'fusión', 'evaporación', 'condensación', 'sublimación', 'El hielo se funde a 0 °C.'],
    [2, 'Pasar directamente de sólido a gas se llama…', 'sublimación', 'fusión', 'condensación', 'solidificación', 'Es lo que le pasa al hielo seco.'],
    [1, '¿Cuál es una mezcla homogénea?', 'Agua con sal disuelta', 'Agua con aceite', 'Una ensalada', 'Arena con piedras', 'Es homogénea porque se ve igual en todas partes.'],
    [2, '¿Cuál es un compuesto?', 'El agua (H₂O)', 'El oxígeno (O₂)', 'El aire', 'El oro (Au)', 'Un compuesto une elementos distintos. El aire es una mezcla.'],
    [2, '¿Qué método separa el alcohol del agua?', 'La destilación', 'El tamizado', 'La filtración', 'La decantación', 'Aprovecha que hierven a temperaturas distintas.'],
    [2, '¿Cuál es una propiedad química?', 'La inflamabilidad', 'El color', 'La densidad', 'El punto de fusión', 'Solo se conoce cuando la sustancia se transforma en otra.'],
    [1, '¿Qué estado tiene volumen fijo pero toma la forma del recipiente?', 'Líquido', 'Sólido', 'Gas', 'Plasma', 'Un litro de agua sigue siendo un litro en un vaso o en una olla: solo cambia su forma. El gas no tiene ni forma ni volumen fijos.'],
  ],
  [ // Teoría atómica y tabla periódica
    [1, '¿Qué partícula tiene carga negativa?', 'El electrón', 'El protón', 'El neutrón', 'El núcleo', 'El electrón es el negativo y está fuera del núcleo. El protón es positivo y el neutrón no tiene carga.'],
    [1, '¿Qué indica el número atómico?', 'La cantidad de protones', 'La cantidad de neutrones', 'La masa en gramos', 'La suma de protones y neutrones', 'Cada elemento tiene su propio número de protones: ese es el atómico. Protones más neutrones es el número de masa.'],
    [2, 'Los isótopos de un elemento tienen distinta cantidad de…', 'neutrones', 'protones', 'electrones', 'enlaces', 'Tienen los mismos protones, pero distinta masa.'],
    [2, '¿Quién descubrió el núcleo con una lámina de oro?', 'Rutherford', 'Thomson', 'Dalton', 'Bohr', 'Vio que algunas partículas alfa rebotaban.'],
    [2, '¿Qué modelo propuso que los electrones giran en niveles de energía?', 'El de Bohr', 'El de Dalton', 'El de Thomson', 'El de Demócrito', 'Bohr puso los electrones en órbitas con energía fija: saltan de una a otra, pero no se quedan en medio.'],
    [1, '¿Cómo se llaman las columnas de la tabla periódica?', 'Grupos', 'Períodos', 'Bloques', 'Niveles', 'Los grupos van de arriba abajo y sus elementos se parecen. Las filas son los períodos.'],
    [2, '¿A qué grupo pertenecen el helio, el neón y el argón?', 'Gases nobles', 'Halógenos', 'Alcalinos', 'Metales de transición', 'Son muy estables: el helio tiene 2 electrones en su última capa, y el neón y el argón, 8.'],
    [3, '¿Cuál es la configuración electrónica del oxígeno (Z = 8)?', '1s² 2s² 2p⁴', '1s² 2s² 2p⁶', '1s² 2s⁴ 2p²', '1s² 2s² 3s⁴', 'Los exponentes deben sumar 8: 2 + 2 + 4.'],
  ],
  [ // Enlace químico
    [1, 'En un enlace covalente, los átomos…', 'comparten electrones', 'transfieren electrones', 'pierden protones', 'se repelen', 'Co- es «junto»: los dos átomos usan el mismo par de electrones. En el iónico, uno se los da al otro.'],
    [1, '¿Qué enlace tiene la sal de mesa (NaCl)?', 'Iónico', 'Covalente', 'Metálico', 'De hidrógeno', 'El sodio cede un electrón al cloro.'],
    [2, '¿Cuál es el elemento más electronegativo?', 'El flúor', 'El oxígeno', 'El sodio', 'El hidrógeno', 'El flúor atrae electrones con más fuerza que ningún otro.'],
    [2, 'Según la regla del octeto, los átomos tienden a tener en su última capa…', '8 electrones', '2 protones', '6 electrones', '10 electrones', 'El hidrógeno y el helio son excepción: les bastan 2.'],
    [2, '¿Cuántos electrones de valencia tiene el carbono (Z = 6)?', '4', '6', '2', '8', 'Su configuración es 1s² 2s² 2p²: 2 + 2 en la última capa.'],
    [2, '¿Qué enlace explica que el cobre conduzca electricidad?', 'Metálico', 'Iónico', 'Covalente', 'Peptídico', 'En los metales los electrones se mueven con libertad.'],
    [3, '¿Qué tipo de reacción es 2H₂O → 2H₂ + O₂?', 'Descomposición', 'Síntesis', 'Doble sustitución', 'Neutralización', 'Un compuesto se separa en sustancias más simples.'],
    [2, '¿Qué tipo de reacción es N₂ + 3H₂ → 2NH₃?', 'Síntesis', 'Descomposición', 'Combustión', 'Sustitución simple', 'Dos sustancias se unen para formar una.'],
  ],
  [ // Estequiometría
    [1, '¿Cuántas partículas hay en un mol?', '6.022 × 10²³', '6.022 × 10³²', '3.14 × 10²³', '1.6 × 10⁻¹⁹', 'Es el número de Avogadro.'],
    [2, '¿Cuál es la fórmula empírica de C₆H₁₂O₆?', 'CH₂O', 'C₂H₄O₂', 'C₃H₆O₃', 'CHO', 'Se divide todo entre 6, el mayor divisor común.'],
    [2, '¿Qué muestra la fórmula molecular?', 'La cantidad real de átomos', 'Solo los elementos', 'El color del compuesto', 'La razón más simple', 'La molecular cuenta todos los átomos: C₆H₁₂O₆. La empírica solo da la razón más simple: CH₂O.'],
  ],
  [ // Nomenclatura
    [2, 'En el sistema clásico, ¿qué terminación usa la valencia menor?', '-oso', '-ico', '-uro', '-ato', 'Ferroso es hierro 2+ y férrico es hierro 3+.'],
  ],
  [ // Ecuaciones y ácido-base
    [1, 'En una ecuación química, ¿dónde van los reactivos?', 'A la izquierda de la flecha', 'A la derecha de la flecha', 'Encima de la flecha', 'No se escriben', 'Reactivos → productos: antes de la flecha va lo que reacciona y después, lo que se forma.'],
    [1, '¿Por qué se balancea una ecuación?', 'Porque la materia no se crea ni se destruye', 'Para que quede más corta', 'Para cambiar los productos', 'Porque los gases pesan menos', 'Debe haber los mismos átomos en ambos lados.'],
    [1, 'Una sustancia con pH 2 es…', 'ácida', 'básica', 'neutra', 'salina', 'Menor que 7 es ácida; mayor que 7, básica.'],
    [2, 'Según Arrhenius, un ácido en agua libera iones…', 'H⁺', 'OH⁻', 'Na⁺', 'Cl⁻', 'Un ácido suelta H⁺: HCl → H⁺ + Cl⁻. Las bases liberan OH⁻.'],
    [2, 'Según Brønsted-Lowry, una base es una especie que…', 'acepta protones', 'dona protones', 'dona electrones siempre', 'libera oxígeno', 'El ácido dona el protón (H⁺) y la base lo acepta.'],
    [2, 'Un ácido más un hidróxido produce…', 'sal y agua', 'oxígeno e hidrógeno', 'solo agua', 'un metal', 'Es una neutralización: HCl + NaOH → NaCl + H₂O.'],
  ],
];
/** Tablas de las que salen preguntas. */
export const ELEMENTOS: [string, string][] = [['Sodio', 'Na'], ['Potasio', 'K'], ['Hierro', 'Fe'], ['Cobre', 'Cu'], ['Plata', 'Ag'], ['Oro', 'Au'], ['Plomo', 'Pb'], ['Mercurio', 'Hg'], ['Calcio', 'Ca'], ['Magnesio', 'Mg'], ['Fósforo', 'P'], ['Azufre', 'S'], ['Cloro', 'Cl'], ['Estaño', 'Sn'], ['Zinc', 'Zn'], ['Manganeso', 'Mn'], ['Nitrógeno', 'N'], ['Aluminio', 'Al']];
/** fórmula, nombre, 3 nombres incorrectos, por qué */
export const COMPUESTOS: [string, string, string, string, string, string][] = [
  ['NaCl', 'Cloruro de sodio', 'Clorato de sodio', 'Cloruro de potasio', 'Óxido de sodio', 'Cuando un metal se une con un no metal, sin oxígeno, el nombre lleva «uro».'],
  ['Fe₂O₃', 'Óxido de hierro (III)', 'Óxido de hierro (II)', 'Hidróxido de hierro (III)', 'Sulfuro de hierro (III)', 'Tres O²⁻ suman −6; dos hierros deben sumar +6: cada uno es 3+.'],
  ['FeO', 'Óxido de hierro (II)', 'Óxido de hierro (III)', 'Hidróxido de hierro (II)', 'Peróxido de hierro (III)', 'El oxígeno es 2−, así que el hierro es 2+. También se llama óxido ferroso.'],
  ['NaOH', 'Hidróxido de sodio', 'Óxido de sodio', 'Hidruro de sodio', 'Nitrato de sodio', 'El grupo OH⁻ indica hidróxido.'],
  ['Ca(OH)₂', 'Hidróxido de calcio', 'Óxido de calcio', 'Carbonato de calcio', 'Hidruro de calcio', 'Es la cal apagada, la que se usa en el nixtamal.'],
  ['H₂SO₄', 'Ácido sulfúrico', 'Ácido sulfuroso', 'Ácido sulfhídrico', 'Ácido fosfórico', 'Con cuatro oxígenos termina en «ico»; H₂SO₃ es sulfuroso.'],
  ['HCl (en agua)', 'Ácido clorhídrico', 'Ácido clórico', 'Ácido cloroso', 'Ácido perclórico', 'Los ácidos sin oxígeno terminan en «hídrico».'],
  ['HNO₃', 'Ácido nítrico', 'Ácido nitroso', 'Amoníaco', 'Ácido carbónico', 'HNO₂ es nitroso; HNO₃ es nítrico.'],
  ['CaCO₃', 'Carbonato de calcio', 'Carburo de calcio', 'Óxido de calcio', 'Cloruro de calcio', 'CO₃²⁻ es el ion carbonato. Está en la piedra caliza y en las conchas.'],
  ['CO₂', 'Dióxido de carbono', 'Monóxido de carbono', 'Carbonato', 'Trióxido de carbono', 'El prefijo di- indica dos oxígenos.'],
  ['NH₃', 'Amoníaco', 'Ácido nítrico', 'Nitrato', 'Ion amonio', 'El amonio es NH₄⁺, con un hidrógeno más y carga.'],
  ['CuSO₄', 'Sulfato de cobre (II)', 'Sulfuro de cobre (II)', 'Sulfito de cobre (II)', 'Sulfato de cobre (I)', 'SO₄²⁻ es sulfato; SO₃²⁻, sulfito; S²⁻, sulfuro.'],
  ['K₂O', 'Óxido de potasio', 'Hidróxido de potasio', 'Peróxido de calcio', 'Cloruro de potasio', 'Un metal con oxígeno forma un óxido.'],
];
/** ecuación sin balancear, balanceada como coeficientes correctos y 3 incorrectos */
export const BALANCEOS: [string, string, string, string, string][] = [
  ['H₂ + O₂ → H₂O', '2, 1, 2', '1, 1, 1', '1, 2, 1', '2, 2, 1'],
  ['N₂ + H₂ → NH₃', '1, 3, 2', '1, 1, 1', '2, 3, 1', '1, 2, 3'],
  ['CH₄ + O₂ → CO₂ + H₂O', '1, 2, 1, 2', '1, 1, 1, 1', '2, 1, 2, 1', '1, 3, 1, 2'],
  ['Fe + O₂ → Fe₂O₃', '4, 3, 2', '2, 3, 1', '1, 1, 1', '2, 1, 2'],
  ['Al + Cl₂ → AlCl₃', '2, 3, 2', '1, 3, 1', '1, 1, 1', '2, 2, 3'],
  ['Na + Cl₂ → NaCl', '2, 1, 2', '1, 1, 1', '1, 2, 1', '2, 2, 1'],
  ['KClO₃ → KCl + O₂', '2, 2, 3', '1, 1, 1', '1, 1, 3', '2, 1, 3'],
  ['Mg + O₂ → MgO', '2, 1, 2', '1, 1, 1', '1, 2, 2', '2, 2, 1'],
];
/** fórmula, masa molar redondeada, cuenta */
export const MASAS: [string, number, string][] = [['H₂O', 18, '2(1) + 16'], ['CO₂', 44, '12 + 2(16)'], ['NH₃', 17, '14 + 3(1)'], ['CH₄', 16, '12 + 4(1)'], ['NaOH', 40, '23 + 16 + 1'], ['CaCO₃', 100, '40 + 12 + 3(16)'], ['SO₂', 64, '32 + 2(16)'], ['HNO₃', 63, '1 + 14 + 3(16)'], ['H₂SO₄', 98, '2(1) + 32 + 4(16)']];
