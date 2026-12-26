import type { Fila } from './tipos.ts';
export const MATEMATICA: Fila[][] = [
  [ // Matemática maya
    [1, 'En la numeración maya, ¿cuánto vale una barra?', '5', '1', '10', '20', 'El punto vale 1, la barra 5 y la concha 0.'],
    [1, '¿Cuál es la base del sistema de numeración maya?', '20', '10', '2', '60', 'Cuenta de 20 en 20, por eso se llama vigesimal.'],
    [2, '¿Cuántos días tiene el calendario Cholq’ij?', '260', '365', '360', '300', 'Combina 13 números con 20 nahuales: 13 × 20 = 260.'],
    [2, 'El calendario Haab tiene 18 meses de 20 días más…', '5 días', '10 días', '13 días', '20 días', '18 × 20 + 5 = 365. Esos cinco días son el Wayeb.'],
  ],
  [ // Lógica
    [1, '¿Cuál es una proposición?', '5 es mayor que 3', '¿Qué hora es?', '¡Cerrá la puerta!', 'Ojalá llueva', 'Una proposición es verdadera o falsa.'],
    [2, 'p es verdadera y q es falsa. ¿Cuál es verdadera?', 'p ∨ q', 'p ∧ q', 'p → q', '¬p', 'En la disyunción (∨) basta que una sea verdadera.'],
    [2, '¿Cuándo es falsa p → q?', 'Cuando p es V y q es F', 'Cuando p es F y q es V', 'Cuando las dos son F', 'Cuando las dos son V', 'Es el único caso en que falla la condicional.'],
    [2, 'Una proposición que siempre es verdadera es una…', 'tautología', 'contradicción', 'contingencia', 'negación', 'Por ejemplo: p ∨ ¬p.'],
    [2, 'p ∧ ¬p es siempre…', 'falsa', 'verdadera', 'igual a p', 'igual a ¬p', 'Algo no puede ser verdadero y falso a la vez: es contradicción.'],
    [3, '¿Cuál es la negación de «todos los gatos son negros»?', 'Algún gato no es negro', 'Ningún gato es negro', 'Todos los gatos son blancos', 'Los perros son negros', 'Para negar «todos» basta un caso que no cumpla.'],
    [3, '¿Cuál es la contrapositiva de p → q?', '¬q → ¬p', 'q → p', '¬p → ¬q', 'p ∧ ¬q', 'La contrapositiva equivale a la original. q → p es la recíproca.'],
  ],
  [ // Conjuntos numéricos
    [1, '¿Cuál número es irracional?', '√2', '0.5', '−7', '3/4', 'No se puede escribir como fracción de enteros.'],
    [1, '¿Cuál número es primo?', '29', '27', '21', '39', '27 = 3·9, 21 = 3·7 y 39 = 3·13.'],
    [2, '¿Cuánto vale i², si i es la unidad imaginaria?', '−1', '1', 'i', '0', 'Por definición, i = √−1.'],
    [2, '¿Cuál fracción equivale a 0.75?', '3/4', '7/5', '4/3', '5/7', '75/100 se simplifica a 3/4.'],
  ],
  [ // Razones y proporciones
    [2, 'Con más trabajadores, la obra se termina en menos días. ¿Qué tipo de variación es?', 'Inversa', 'Directa', 'Constante', 'Nula', 'Si una sube, la otra baja en la misma proporción.'],
    [1, '¿Cuántos centímetros hay en 2.5 metros?', '250', '25', '2,500', '0.25', '1 m = 100 cm.'],
  ],
  [ // Terminología algebraica
    [1, '¿Cuál es el grado del polinomio 4x³ − 2x + 7?', '3', '4', '2', '7', 'El grado es el mayor exponente.'],
    [2, '(x + y)² es igual a…', 'x² + 2xy + y²', 'x² + y²', 'x² − 2xy + y²', '2x + 2y', 'No olvidés el término del medio.'],
    [2, '(a + b)(a − b) es igual a…', 'a² − b²', 'a² + b²', 'a² − 2ab + b²', '2a − 2b', 'Al multiplicar, +ab y −ab se cancelan y queda a² − b².'],
    [2, '¿Cuál fila del triángulo de Pascal da los coeficientes de (a + b)³?', '1, 3, 3, 1', '1, 2, 1', '1, 4, 6, 4, 1', '1, 3, 1', '(a + b)³ = a³ + 3a²b + 3ab² + b³.'],
  ],
  [ // Ecuaciones e inecuaciones
    [2, '¿Qué intervalo representa x > 3?', '(3, ∞)', '[3, ∞)', '(−∞, 3)', '(−∞, 3]', 'Con > el 3 no se incluye: paréntesis.'],
    [2, 'Si despejás t en v = d/t, obtenés…', 't = d/v', 't = v/d', 't = d·v', 't = d − v', 'Multiplicá por t y dividí entre v.'],
    [2, 'Al multiplicar una desigualdad por un número negativo, el signo…', 'se invierte', 'queda igual', 'se vuelve =', 'desaparece', 'Ejemplo: 2 < 5, pero −2 > −5.'],
  ],
  [ // Factorización
    [1, 'Factorizá x² + 5x.', 'x(x + 5)', '5(x + 1)', 'x(x + 5x)', '(x + 5)²', 'El factor común es x.'],
    [2, 'Factorizá x² + 6x + 9.', '(x + 3)²', '(x + 9)(x + 1)', '(x − 3)²', '(x + 3)(x − 3)', 'Es un trinomio cuadrado perfecto.'],
    [3, 'Simplificá (x² − 4)/(x − 2), con x ≠ 2.', 'x + 2', 'x − 2', 'x² − 2', '2x', 'x² − 4 = (x + 2)(x − 2) y se cancela x − 2.'],
  ],
  [ // Funciones
    [1, '¿Qué forma tiene la gráfica de y = x²?', 'Una parábola', 'Una recta', 'Una circunferencia', 'Una hipérbola', 'Toda función cuadrática da una parábola.'],
    [2, 'En y = −3x + 4, ¿dónde corta la recta al eje y?', 'En 4', 'En −3', 'En 3', 'En 0', 'En y = mx + b, b es el corte con el eje y.'],
    [2, '¿Cuál es el dominio de f(x) = 1/x?', 'Todos los reales menos 0', 'Todos los reales', 'Solo los positivos', 'Solo el 0', 'No se puede dividir entre cero.'],
    [2, '¿Hacia dónde abre la parábola y = −2x² + 1?', 'Hacia abajo', 'Hacia arriba', 'A la derecha', 'A la izquierda', 'El coeficiente de x² es negativo.'],
  ],
  [ // Geometría básica
    [1, 'Un ángulo de 120° es…', 'obtuso', 'agudo', 'recto', 'llano', 'Mide más de 90° y menos de 180°.'],
    [1, 'Dos ángulos que suman 90° son…', 'complementarios', 'suplementarios', 'opuestos', 'adyacentes', 'Los complementarios juntos hacen un ángulo recto, de 90°. Los suplementarios suman 180°.'],
    [2, '¿Qué relación da el número π?', 'Circunferencia entre diámetro', 'Área entre radio', 'Radio entre diámetro', 'Circunferencia entre radio', 'C = π·d, así que π = C/d.'],
  ],
  [ // Triángulos
    [1, 'Un triángulo con sus tres lados iguales es…', 'equilátero', 'isósceles', 'escaleno', 'rectángulo', 'Sus tres ángulos miden 60°.'],
    [2, 'En un triángulo rectángulo, el seno de un ángulo es…', 'opuesto / hipotenusa', 'adyacente / hipotenusa', 'opuesto / adyacente', 'hipotenusa / opuesto', 'SOH: seno = opuesto / hipotenusa.'],
    [2, '¿Cuánto vale sen 30°?', '1/2', '√3/2', '1', '√2/2', 'En el triángulo de 30° y 60°, el cateto opuesto a 30° es la mitad de la hipotenusa. √3/2 es el seno de 60°.'],
    [3, 'Conocés dos lados y el ángulo entre ellos. ¿Qué usás para el tercer lado?', 'La ley de cosenos', 'La ley de senos', 'Solo Pitágoras', 'La fórmula de Herón', 'c² = a² + b² − 2ab·cos C.'],
  ],
  [ // Estadística y probabilidad
    [1, 'El dato que más se repite es la…', 'moda', 'media', 'mediana', 'varianza', 'La moda es lo que más aparece. La media es el promedio; la mediana, el valor central.'],
    [1, '¿Cuál es la probabilidad de sacar cara con una moneda justa?', '1/2', '1/4', '1', '1/3', 'Un caso favorable de dos posibles.'],
    [2, '¿Cuál es la probabilidad de un evento seguro?', '1', '0', '1/2', '100', 'La probabilidad va de 0 (imposible) a 1 (seguro).'],
  ],
];
