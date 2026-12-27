/**
 * El paso a paso de las preguntas que siempre traen los mismos números. Sin esto, quien fallaba una factorización dos veces leía dos veces la misma frase.
 * Una línea por pregunta: clave | cuenta :: por qué // cuenta :: por qué. El último paso termina en la respuesta.
 */
const LINEAS = `
mat-0-51cwcp|15 + 8 = 23 :: Se suma abajo. En un nivel caben hasta 19. // 23 − 20 = 3 :: Se quitan 20, que pasan arriba como un punto. // 2 + 1 = 3 :: Arriba había 2 y llega 1. // 3 arriba y 3 abajo :: Para revisar: al inicio había 2 × 20 + 15 = 55, y 55 + 8 = 63. Ahora hay 3 × 20 + 3 = 63.
mat-0-1ofua48|8, 4, 2, 1 :: Lo que vale cada lugar, de izquierda a derecha. // 8 + 0 + 2 + 1 = 11 :: Se suman los lugares donde hay un 1.
mat-0-23shwh|M = 1,000 :: Primero la letra grande. // CM = 1,000 − 100 = 900 :: C antes de M se resta. // XC = 100 − 10 = 90 :: X antes de C se resta. // IV = 5 − 1 = 4 :: I antes de V se resta. // 1,000 + 900 + 90 + 4 = 1994 :: Se suma todo.
mat-1-13undae|2 :: Cada proposición es verdadera o falsa. // 2 × 2 × 2 = 8 :: Son tres proposiciones: se multiplica una vez por cada una.
mat-1-6myorp|2 :: Cada elemento entra o no entra en el subconjunto. // 2 × 2 × 2 = 8 :: Son tres elementos. Cuenta el vacío y el conjunto entero.
mat-1-ckm5rb|3 + 2 = 5 :: Los elementos de A más los de B. // 5 − 1 = 4 :: El 3 está en los dos y se contó dos veces.
mat-2-17e8b6y|6 ÷ 3 = 2 :: Se divide un término entre el anterior. // 12 ÷ 6 = 2 :: Se revisa con otro par: da lo mismo, así que esa es la razón.
mat-2-s84hok|− (−3) = + 3 :: Restar un negativo es sumar: quitar una deuda es ganar. // −7 + 3 = −4 :: Desde −7 se avanza 3 hacia la derecha.
mat-2-27j8w4|2 + 1 = 3 :: Las partes sin i. // 3i − i = 2i :: Las partes con i. // 3 + 2i :: Se juntan.
mat-2-6oun3n|50 = 25 × 2 :: Buscá un cuadrado que divida a 50. // √25 = 5 :: Ese sale de la raíz. // 5√2 :: El 2 se queda adentro.
mat-2-1pd8u0f|(−2) × (−2) = 4 :: Menos por menos da más. // 4 × (−2) = −8 :: El tercero lo vuelve negativo.
mat-2-l9wd9j|(1 + 2i)(1 − 2i) = 1² − (2i)² :: Suma por diferencia: a² − b². // (2i)² = 4 × (−1) = −4 :: Porque i² = −1. // 1 − (−4) = 5 :: Restar un negativo es sumar.
mat-2-1y1hx0k|√−25 = √25 × √−1 :: Se separa el signo. // √25 = 5 y √−1 = i :: Cada raíz por aparte. // 5i :: Se juntan.
mat-2-jgd5ck|12 :: El menor número que está en la tabla del 6 y en la del 4. // 5/6 = 10/12 :: Por 2 arriba y abajo. // 1/4 = 3/12 :: Por 3 arriba y abajo. // 10/12 − 3/12 = 7/12 :: Con el mismo denominador se restan los de arriba.
mat-2-d7dh03|6 − 2 = 4 :: Las partes sin i. // 5i − 3i = 2i :: Las partes con i. // 4 + 2i :: Se juntan.
mat-2-a436gb|i² = −1 :: Es lo que hay que recordar de i. // i⁴ = i² × i² :: 4 es 2 + 2. // (−1) × (−1) = 1 :: Menos por menos da más.
mat-2-1actq96|5 × 5 = 25 :: Se queda corto. // 6 × 6 = 36 :: Se pasa. // 5 y 6 :: 30 está entre 25 y 36, así que su raíz está entre 5 y 6.
mat-3-2t862y|30 ÷ 40 = 0.75 :: La parte entre el total. // 0.75 × 100 = 75 % :: Por 100 para decirlo en porcentaje.
mat-3-p55a0i|1 ÷ 4 = 0.25 :: La fracción es una división. // 0.25 × 100 = 25 % :: Por 100 para decirlo en porcentaje.
mat-3-sj3h8r|4 × 6 = 24 :: El trabajo completo: 24 días de un obrero. // 24 ÷ 8 = 3 días :: Se reparte entre 8. Más obreros, menos días.
mat-3-seei9s|3 + 2 = 5 :: Cada grupo tiene 5 personas. // 35 ÷ 5 = 7 :: Hay 7 grupos. // 7 × 3 = 21 :: Cada grupo tiene 3 mujeres.
mat-3-1e56w5q|100 × 100 = 10,000 :: Los cm² de un m²: 100 por lado. // 3 × 10,000 = 30,000 :: Son 3 metros cuadrados.
mat-4-1vsv0dr|x − 1 = 0, x = 1 :: El valor que vuelve cero al divisor. // 1² + 1 = 2 :: Se pone ese valor en x² + 1: lo que da es el residuo.
mat-4-rubvrn|3x × 2x = 6x² :: Por el primer término: 3 × 2 y x × x. // 3x × 4 = 12x :: Por el segundo. // 6x² − 12x :: Se conserva el menos.
mat-4-1lfd94x|(x + y)(x + y) :: Al cuadrado es por sí mismo. // x² + xy + xy + y² :: Cada término por cada término. // x² + 2xy + y² :: Los dos xy se juntan.
mat-4-pmopwx|x³ − 2x² + 4x :: Primero x por todo el paréntesis. // 2x² − 4x + 8 :: Después 2 por todo el paréntesis. // x³ + 8 :: Se cancelan los x² y los x.
mat-4-5hs6b5|1, 4, 6, 4, 1 :: La fila de Pascal para el exponente 4. // 6 · x² · 2² :: El de x² es el tercero, y el 2 también lleva exponente 2. // 6 × 4 = 24 :: Es el número que queda delante de x².
mat-5-7r2clr|v · t = d :: La t está dividiendo: multiplicá los dos lados por t. // t = d/v :: La v multiplica a la t: dividí entre v.
mat-5-1k42g7p|2A = b·h :: Se multiplica por 2 para quitar el denominador. // 2A/b = h :: Se divide entre b.
mat-5-d0oah9|x − 2 = 3, x = 5 :: Lo de adentro puede ser 3. // x − 2 = −3, x = −1 :: O puede ser −3: su valor absoluto también es 3. // 5 y −1 :: Las dos sirven.
mat-5-nryxhb|a = 1, b = −4, c = 4 :: Los números de la ecuación, con su signo. // (−4)² = 16 :: b al cuadrado. // 4 × 1 × 4 = 16 :: 4ac. // 16 − 16 = 0 :: Cero quiere decir una sola solución.
mat-5-1es8xo7|a = 2, b = 3, c = −2 :: Los números de la ecuación, con su signo. // 3² − 4 × 2 × (−2) = 25 :: El discriminante: 9 + 16. // x = (−b ± √25) ÷ 2a :: La fórmula. √25 = 5 y 2a = 4. // (−3 + 5) ÷ 4 = 1/2 :: Con más. // (−3 − 5) ÷ 4 = −2 :: Con menos. // 1/2 y −2 :: Son las dos soluciones.
mat-5-v3tovo|−2x ÷ (−2) = x :: Hay que quitar el −2: se divide entre −2. // 6 ÷ (−2) = −3 :: Lo mismo del otro lado. // x < −3 :: Se dividió entre un negativo, así que el signo se voltea.
mat-5-1k7p8gn|3 × 4 = 12 :: Dos números que multiplicados den 12… // 3 + 4 = 7 :: …y sumados den 7. Como el del medio es −7x, los dos llevan menos. // (x − 3)(x − 4) = 0 :: Un producto da cero si uno de los dos es cero. // 3 y 4 :: Los valores que vuelven cero a cada paréntesis.
mat-5-j4vj9r|F − 32 = (9/5)C :: Primero se quita lo que está sumando. // 5(F − 32) = 9C :: Se multiplica por 5. // 5(F − 32)/9 = C :: Se divide entre 9.
mat-5-1fwt2mt|2E = m·v² :: Se multiplica por 2 para quitar el denominador. // 2E/m = v² :: Se divide entre m.
mat-5-txf1fq|2x = 10, x = 5 :: Lo de adentro puede ser 10. // 2x = −10, x = −5 :: O puede ser −10. // 5 y −5 :: Las dos sirven.
mat-5-68kgvp||−8| = 8 :: La distancia de −8 al cero. // |3| = 3 :: La de 3 al cero. // 8 + 3 = 11 :: Se suman.
mat-5-pk8cdg|De 4 a 6 :: El segundo empieza en 4 y el primero termina en 6. // ( en el 4 :: El segundo intervalo no incluye al 4. // ] en el 6 :: El 6 está en los dos. // (4, 6] :: Se juntan las dos orillas.
mat-6-15jis47|x² = x · x :: Se escribe cada término como multiplicación. // 5x = 5 · x :: La x está en los dos. // x(x + 5) :: La x sale y adentro queda lo demás.
mat-6-1jw4mbz|6 = 3 × 2 y 9 = 3 × 3 :: El mayor número que divide a los dos es 3. // x² = x · x :: 9x solo tiene una x, así que solo una es común. // 3x :: Se juntan. Queda 3x(2x + 3).
mat-6-wpk9mg|5x = 5 · x :: El 5 multiplica a la x… // 5y = 5 · y :: …y también a la y. // 5(x + y) :: Sale el 5.
mat-6-1gsbgxc|2x² = 2x · x :: Así empiezan los dos paréntesis. // 3 = 1 × 3 :: Los números del final. // 2x × 3 + 1 × x = 7x :: Se prueba dónde va cada uno hasta que el del medio dé 7x. // (2x + 1)(x + 3) :: Con el 3 junto a la x y el 1 junto a 2x.
mat-6-1iehe6m|x³ + 2³ :: 8 es 2 × 2 × 2: es una suma de cubos. // (x + 2) :: El primer paréntesis lleva las raíces cúbicas y el mismo signo. // x² − 2x + 4 :: Primero al cuadrado, menos su producto, más segundo al cuadrado. // (x + 2)(x² − 2x + 4) :: Se juntan.
mat-6-lawll5|x³ − 3³ :: 27 es 3 × 3 × 3: es una resta de cubos. // (x − 3) :: El primer paréntesis lleva las raíces cúbicas y el mismo signo. // x² + 3x + 9 :: Primero al cuadrado, más su producto, más segundo al cuadrado. // (x − 3)(x² + 3x + 9) :: Se juntan.
mat-6-1ob6oir|x³ − 2³ :: 8 es 2 × 2 × 2: es una resta de cubos. // (x − 2) :: El primer paréntesis lleva las raíces cúbicas y el mismo signo. // x² + 2x + 4 :: Primero al cuadrado, más su producto, más segundo al cuadrado. // (x − 2)(x² + 2x + 4) :: Se juntan.
mat-6-1yq87yp|x³ + x² = x²(x + 1) :: Se agrupan los dos primeros. // x + 1 = 1(x + 1) :: Los otros dos ya son x + 1. // (x + 1)(x² + 1) :: El (x + 1) se repite y sale.
mat-6-wulr40|xy + 2x = x(y + 2) :: Se agrupan los dos primeros: sale la x. // 3y + 6 = 3(y + 2) :: En los otros dos sale el 3. // (x + 3)(y + 2) :: El (y + 2) se repite y sale.
mat-6-yrnung|x² − 4 = (x + 2)(x − 2) :: Es una resta de cuadrados. // (x + 2)(x − 2) ÷ (x − 2) :: El x − 2 está arriba y abajo. // x + 2 :: Se cancela.
mat-6-w7gt94|x² − 9 = (x + 3)(x − 3) :: Es una resta de cuadrados. // (x + 3)(x − 3) ÷ (x + 3) :: El x + 3 está arriba y abajo. // x − 3 :: Se cancela.
mat-6-16wh2wn|x² − 25 = (x + 5)(x − 5) :: Es una resta de cuadrados. // (x + 5)(x − 5) ÷ (x − 5) :: El x − 5 está arriba y abajo. // x + 5 :: Se cancela.
mat-6-1l2k4lb|8x³ ÷ 4x = 2x² :: 8 ÷ 4 = 2, y los exponentes se restan: 3 − 1 = 2. // 4x² ÷ 4x = x :: 4 ÷ 4 = 1, y 2 − 1 = 1. // 2x² − x :: Se conserva el menos.
mat-6-1mketeo|3 × 4 = 12 y 3 + 4 = 7 :: Se factoriza el de arriba. // (x + 3)(x + 4) ÷ (x + 3) :: El x + 3 está arriba y abajo. // x + 4 :: Se cancela.
mat-7-7zecud|g(1) = 1 + 3 = 4 :: Primero la de adentro. // f(4) = 2 × 4 = 8 :: Lo que salió entra en f.
mat-7-fv62yd|8 − 2 = 6 :: Cuánto sube y. // 3 − 1 = 2 :: Cuánto avanza x. // 6 ÷ 2 = 3 :: Lo que sube entre lo que avanza.
mat-7-ggjr2x|x − 2 ≥ 0 :: Lo de adentro de la raíz no puede ser negativo. // x ≥ 2 :: Se suma 2 en los dos lados.
mat-7-1e68o87|x + 2 = 0 :: Se busca cuándo el denominador da cero. // x = −2 :: Se resta 2. Ese valor no se puede usar.
mat-7-1fuaug5|2 elevado a qué da 8 :: Eso pregunta el logaritmo. // 2 × 2 × 2 = 8 :: El 2 aparece 3 veces. // 3 :: Ese es el exponente.
mat-7-tqokjy|10 elevado a qué da 100 :: Eso pregunta el logaritmo. // 10 × 10 = 100 :: El 10 aparece 2 veces. // 2 :: Ese es el exponente.
mat-7-e9xq4l|y = 2x + 6 :: La x primero se multiplica por 2 y después se suma 6. // y − 6 = 2x :: Se deshace al revés: primero se resta 6. // (y − 6) ÷ 2 = x :: Después se divide entre 2. // f⁻¹(x) = (x − 6)/2 :: Se escribe con x.
mat-8-r7n855|r² = 3 × 3 = 9 :: Primero el radio al cuadrado. // 9π cm² :: Después por π.
mat-8-adwcr3|2 × 5 = 10 :: Dos veces el radio es el diámetro. // 10π cm :: La vuelta es π veces el diámetro.
mat-8-mtwxqk|6 − 2 = 4 :: Desde una esquina, el hexágono se parte en 4 triángulos. // 4 × 180 = 720° :: Cada triángulo suma 180°.
mat-8-k5hon1|2πr = 12π :: La fórmula de la vuelta. // 12 ÷ 2 = 6 :: El π se cancela. Ese es el radio. // 6 × 6 = 36 :: El radio al cuadrado. // 36π cm² :: Por π: es el área.
mat-8-1t799yl|360 ÷ 60 = 6 :: El arco es la sexta parte de la vuelta. // 2 × 6 = 12, o sea 12π :: La vuelta completa mide 2πr. // 12π ÷ 6 = 2π cm :: La sexta parte.
mat-8-1wob3wp|π radianes = 180° :: Es lo que hay que recordar. // 180 ÷ 3 = 60° :: Se cambia π radianes por 180°.
mat-9-2lyfjv|Opuesto 3, hipotenusa 5 :: El seno es opuesto entre hipotenusa. // 25 − 9 = 16 :: Pitágoras: se busca el otro cateto. // √16 = 4 :: Es el adyacente. // 4/5 :: El coseno es adyacente entre hipotenusa.
mat-9-b5jucr|25 + 64 = 89 :: Ley de cosenos: c² = a² + b² − 2ab cos C. Primero, los dos lados al cuadrado. // 2 × 5 × 8 × 1/2 = 40 :: Lo que se resta. cos 60° = 1/2. // 89 − 40 = 49 :: Es el tercer lado al cuadrado. // √49 = 7 :: Se saca la raíz.
mat-9-1x33xn2|3 + 4 = 7, más que 5 :: Se suman los dos lados cortos y se comparan con el largo: ese sí cierra. // 2 + 3 = 5, menos que 6 :: No alcanzan a juntarse. // 2, 3 y 6 :: No forman un triángulo.
mat-10-102ue8g|6 × 6 = 36 :: Todas las parejas de dos dados. // 1-6, 2-5, 3-4, 4-3, 5-2, 6-1 :: Las que suman 7: son 6. // 6 ÷ 36 = 1/6 :: Favorables entre posibles.
mat-10-1etpmtd|2 × 2 = 4 :: Cara-cara, cara-escudo, escudo-cara y escudo-escudo. // 1/4 :: Solo una es cara-cara.
mat-10-1s64iza|5 × 4 = 20 :: 5 opciones para la primera carta y 4 para la segunda. // 20 ÷ 2 = 10 :: Cada pareja se contó dos veces: A-B y B-A son la misma.
mat-10-kof1hk|72 ÷ 360 = 0.2 :: Qué parte de la vuelta es. // 0.2 × 100 = 20 % :: Por 100 para decirlo en porcentaje.
fis-0-z8fea1|2.5 + 1.23 = 3.73 :: Primero la cuenta completa. // Un decimal :: Al sumar manda el dato con menos decimales: 2.5. // 3.7 :: Se redondea.
fis-0-13pcqzs|4.0 × 2.15 = 8.6 :: Primero la cuenta completa. // 2 cifras :: Al multiplicar manda el dato con menos cifras significativas: 4.0. // 8.6 :: Ya tiene dos.
fis-0-1t7cfe1|12.48 − 3.2 = 9.28 :: Primero la cuenta completa. // Un decimal :: Al restar manda el dato con menos decimales: 3.2. // 9.3 :: Se redondea.
fis-0-1c911sz|3.0 × 1.52 = 4.56 :: Primero la cuenta completa. // 2 cifras :: Al multiplicar manda el dato con menos cifras significativas: 3.0. // 4.6 :: Se redondea.
fis-0-1e2gujt|10.28 + 0.3 = 10.58 :: Primero la cuenta completa. // Un decimal :: Al sumar manda el dato con menos decimales: 0.3. // 10.6 :: Se redondea.
fis-0-1kzvqht|6 ÷ 2 = 3 :: Los números de adelante se dividen. // 8 − 3 = 5 :: Los exponentes se restan. // 3 × 10⁵ :: Se juntan.
fis-0-13fo2ki|3 × 2 = 6 :: Los números de adelante se multiplican. // 4 + (−6) = −2 :: Los exponentes se suman, con su signo. // 6 × 10⁻² :: Se juntan.
fis-2-1d1rxs7|120 ÷ 40 = 3 h :: La ida. Inventá una distancia fácil de dividir entre 40 y entre 60: 120 km. // 120 ÷ 60 = 2 h :: El regreso. // 3 + 2 = 5 h :: Todo el tiempo. // 120 + 120 = 240 km :: Toda la distancia. // 240 ÷ 5 = 48 km/h :: Toda la distancia entre todo el tiempo. No es 50: pasaste más tiempo yendo despacio.
fis-6-15plh57|v² = 2 × g × h :: Toda la energía de altura se vuelve movimiento. La masa se cancela. // 2 × 10 × 0.2 = 4 :: Se ponen los números. // √4 = 2 m/s :: Falta sacar la raíz.
fis-8-70emnm|Área bajo la línea :: En una gráfica de fuerza y tiempo, el impulso es el área. // 50 × 0.4 = 20 N·s :: Es un rectángulo: base por altura.
qui-1-1emmexs|90 × 1,000 = 90,000 m :: Los kilómetros a metros. // 60 × 60 = 3,600 s :: Los segundos de una hora. // 90,000 ÷ 3,600 = 25 m/s :: Metros entre segundos.
qui-1-1dm2hus|2 × 3 = 6 :: Los números de adelante se multiplican. // 3 + 4 = 7 :: Los exponentes se suman. // 6 × 10⁷ :: Se juntan.
qui-1-m913l7|9 ÷ 3 = 3 :: Los números de adelante se dividen. // 6 − 2 = 4 :: Los exponentes se restan. // 3 × 10⁴ :: Se juntan.
qui-3-1hrvcmo|1s², van 2 :: Se llena primero 1s, donde caben 2. // 2s², van 4 :: Sigue 2s, con otros 2. // 8 − 4 = 4 :: Los que faltan van en 2p, donde caben 6. // 1s² 2s² 2p⁴ :: Los números de arriba suman 8.
qui-3-1jzvseq|1s² 2s², van 4 :: Se llenan 1s y 2s, con 2 cada uno. // 2p⁶, van 10 :: En 2p caben 6. // 11 − 10 = 1 :: Falta uno, y sigue 3s. // 1s² 2s² 2p⁶ 3s¹ :: Los números de arriba suman 11.
qui-3-1740t41|1s² 2s² 2p⁶, van 10 :: Se llenan los dos primeros niveles. // 3s², van 12 :: Sigue 3s, con 2. // 15 − 12 = 3 :: Los que faltan van en 3p. // 1s² 2s² 2p⁶ 3s² 3p³ :: Los números de arriba suman 15.
qui-3-1jp3ckw|35 − 17 = 18 :: Neutrones del cloro 35: masa menos protones. // 37 − 17 = 20 :: Neutrones del cloro 37. // 20 − 18 = 2 neutrones :: En eso se diferencian.
qui-3-1v8rygc|13 protones :: Los protones dicen qué elemento es: aluminio. // 13 − 10 = 3 :: Le faltan 3 electrones, así que queda positivo. // Al³⁺ :: Símbolo y carga.
qui-4-ffvfso|6 electrones :: Los de la última capa del oxígeno. // 6 − 2 = 4 :: Usa uno en cada enlace con los hidrógenos. // 4 ÷ 2 = 2 :: Los que sobran van de dos en dos.
qui-5-10hm7ip|O₄, son 4 :: Los oxígenos de un grupo SO₄. // 4 × 3 = 12 :: El 3 de afuera dice que hay tres grupos.
qui-5-16lopn8|Ca: 3 :: El subíndice del calcio. // P: 1 × 2 = 2 :: El 2 de afuera multiplica todo el paréntesis. // O: 4 × 2 = 8 :: También a los oxígenos. // 3 + 2 + 8 = 13 :: Se suman todos.
qui-5-yj363d|16 + 1 = 17 :: Un grupo OH. // 17 × 2 = 34 :: Hay dos grupos. // 40 + 34 = 74 g/mol :: Más el calcio.
qui-5-1dw40yu|16 × 2 = 32 :: La masa de los dos oxígenos. // 32 ÷ 44 ≈ 0.727 :: La parte entre el total. // 0.727 × 100 = 72.7 % :: Por 100 para decirlo en porcentaje.
qui-5-xo583j|16 × 3 = 48 :: Los tres oxígenos. // 40 + 12 + 48 = 100 :: La masa molar completa. // 40 ÷ 100 = 0.40 :: La del calcio entre el total. // 0.40 × 100 = 40 % :: Por 100 para decirlo en porcentaje.
qui-5-oahe0m|12 ÷ 16 = 0.75 :: La masa del carbono entre el total. // 0.75 × 100 = 75 % :: Por 100 para decirlo en porcentaje.
qui-5-lusu1b|2 × 8 = 16 :: Cada gramo de hidrógeno pide 8 de oxígeno. // 20 − 16 = 4 :: Lo que no encontró con quién unirse. // Sobran 4 g de oxígeno :: El hidrógeno se acaba primero.
qui-6-16wawff|H: 2 × (+1) = +2 :: El hidrógeno vale +1. // O: 4 × (−2) = −8 :: El oxígeno vale −2. // 2 + S − 8 = 0 :: En una molécula neutra todo suma cero. // S = +6 :: Lo que falta para llegar a cero.
qui-6-1jjfy5j|K: +1 :: El potasio vale +1. // O: 4 × (−2) = −8 :: El oxígeno vale −2. // 1 + Mn − 8 = 0 :: Todo suma cero. // Mn = +7 :: Lo que falta para llegar a cero.
qui-6-1ehdfd4|O: 2 × (−2) = −4 :: El oxígeno vale −2. // C − 4 = 0 :: Todo suma cero. // C = +4 :: Lo que falta para llegar a cero.
qui-6-3a7l1o|K: 2 × (+1) = +2 :: El potasio vale +1. // O: 7 × (−2) = −14 :: El oxígeno vale −2. // 2 + 2Cr − 14 = 0 :: Todo suma cero. // 2Cr = 12 :: Los dos cromos juntos. // Cr = +6 :: Cada uno.
qui-6-n1|3 × (−2) = −6 :: Los tres oxígenos. // 6 ÷ 2 = 3 :: Los dos hierros deben sumar +6: cada uno es 3+. // Óxido de hierro (III) :: El número romano dice la carga del hierro.
qui-7-b0|O: 2 y 1 :: A la derecha falta un oxígeno: va un 2 antes de H₂O. // H: 2 y 4 :: Ahora hay 4 hidrógenos a la derecha: va un 2 antes de H₂. // 2H₂ + O₂ → 2H₂O :: H: 4 y 4. O: 2 y 2. // 2, 1, 2 :: Si no hay número, es 1.
qui-7-b1|N: 2 y 1 :: A la derecha falta un nitrógeno: va un 2 antes de NH₃. // H: 2 y 6 :: Ahora hay 6 hidrógenos a la derecha: va un 3 antes de H₂. // N₂ + 3H₂ → 2NH₃ :: N: 2 y 2. H: 6 y 6. // 1, 3, 2 :: Si no hay número, es 1.
qui-7-b2|H: 4 y 2 :: El carbono ya está. Faltan hidrógenos a la derecha: va un 2 antes de H₂O. // O: 2 y 4 :: A la derecha hay 2 + 2 oxígenos: va un 2 antes de O₂. // CH₄ + 2O₂ → CO₂ + 2H₂O :: C: 1 y 1. H: 4 y 4. O: 4 y 4. // 1, 2, 1, 2 :: Si no hay número, es 1.
qui-7-b3|O: 2 y 3 :: El menor número al que llegan los dos es 6: va un 3 antes de O₂ y un 2 antes de Fe₂O₃. // Fe: 1 y 4 :: Ahora hay 4 hierros a la derecha: va un 4 antes de Fe. // 4Fe + 3O₂ → 2Fe₂O₃ :: Fe: 4 y 4. O: 6 y 6. // 4, 3, 2 :: En ese orden.
qui-7-b4|Cl: 2 y 3 :: El menor número al que llegan los dos es 6: va un 3 antes de Cl₂ y un 2 antes de AlCl₃. // Al: 1 y 2 :: Va un 2 antes de Al. // 2Al + 3Cl₂ → 2AlCl₃ :: Al: 2 y 2. Cl: 6 y 6. // 2, 3, 2 :: En ese orden.
qui-7-b5|Cl: 2 y 1 :: A la derecha falta un cloro: va un 2 antes de NaCl. // Na: 1 y 2 :: Ahora falta un sodio a la izquierda: va un 2 antes de Na. // 2Na + Cl₂ → 2NaCl :: Na: 2 y 2. Cl: 2 y 2. // 2, 1, 2 :: Si no hay número, es 1.
qui-7-b6|O: 3 y 2 :: El menor número al que llegan los dos es 6: va un 2 antes de KClO₃ y un 3 antes de O₂. // K y Cl: 2 y 1 :: Va un 2 antes de KCl. // 2KClO₃ → 2KCl + 3O₂ :: K: 2 y 2. Cl: 2 y 2. O: 6 y 6. // 2, 2, 3 :: En ese orden.
qui-7-b7|O: 2 y 1 :: A la derecha falta un oxígeno: va un 2 antes de MgO. // Mg: 1 y 2 :: Ahora falta un magnesio a la izquierda: va un 2 antes de Mg. // 2Mg + O₂ → 2MgO :: Mg: 2 y 2. O: 2 y 2. // 2, 1, 2 :: Si no hay número, es 1.
`;
export const PASOS_FIJOS: Map<string, { e: string; t: string }[]> = new Map(LINEAS.trim().split('\n').map((l) => { const i = l.indexOf('|'); return [l.slice(0, i), l.slice(i + 1).split(' // ').map((x) => { const [e, t] = x.split(' :: '); return { e: e.trim(), t: t.trim() }; })] as const; }));
