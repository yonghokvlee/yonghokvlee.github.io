import type { Fila } from './tipos.ts';
import type { SEXTA } from './sexta.ts';
/** Una pregunta que se contesta mirando el dibujo: `f` es la figura, como la lee `Figura.tsx`. */
const g = (f: string, d: 1 | 2 | 3, q: string, ok: string, a: string, b: string, c: string, x: string): Fila => [d, q, ok, a, b, c, x, undefined, f];
/** Preguntas con figura, y los subtemas de las guías 2025 que faltaban. */
export const NOVENA: typeof SEXTA = [
  // Matemática
  ['mat', 0, 0, [
    g('maya 14', 1, '¿Qué número maya es este?', '14', '42', '6', '24', 'Dos barras son 10 y cuatro puntos son 4.'),
    g('maya 7', 1, '¿Cuánto vale este número maya?', '7', '3', '11', '52', 'La barra vale 5 y los dos puntos, 2.'),
    g('maya 18', 2, '¿Cuál es el número que sigue de este?', '19', '20', '18', '23', 'Tres barras y tres puntos son 18. El que sigue lleva un punto más.')]],
  ['mat', 0, 1, [
    g('maya 1 5', 2, '¿Cuánto vale este número maya de dos niveles?', '25', '6', '15', '105', 'Arriba 1 × 20 y abajo 5: son 25.'),
    g('maya 3 0', 2, 'Este número tiene una concha en el primer nivel. ¿Cuánto vale?', '60', '3', '30', '300', 'Son 3 veces 20, más 0.'),
    g('maya 7 12', 3, '¿Qué cantidad forman estos dos niveles?', '152', '19', '82', '712', '7 × 20 = 140, más 12.'),
    g('maya 1 0 6', 3, 'Son tres niveles. ¿Cuánto vale el número?', '406', '7', '106', '26', '1 × 400 + 0 × 20 + 6.')]],
  ['mat', 0, 4, [
    [1, 'Sumás en maya y juntás cinco puntos en un nivel. ¿Por qué los cambiás?', 'Por una barra', 'Por una concha', 'Por un punto del nivel de arriba', 'Por dos barras', 'Cinco puntos valen 5, igual que una barra.'],
    [2, 'Al sumar en maya, un nivel llega a 20. ¿Qué hacés?', 'Lo dejás en 0 y ponés un punto en el nivel de arriba', 'Ponés cuatro barras en ese nivel', 'Ponés dos puntos en el nivel de arriba', 'Borrás el nivel', 'Cada 20 de un nivel es 1 del siguiente. Es como «llevar» en los números de siempre.'],
    [2, 'Sumá 13 y 9 en maya. ¿Cómo queda?', 'Un punto arriba y dos puntos abajo', 'Dos puntos arriba y dos puntos abajo', 'Un punto arriba y dos barras abajo', 'Cuatro barras y dos puntos en un nivel', '13 + 9 = 22: un 20 arriba y sobran 2.'],
    [3, 'Un número tiene 2 arriba y 15 abajo. Le sumás 8. ¿Qué queda?', '3 arriba y 3 abajo', '2 arriba y 23 abajo', '3 arriba y 13 abajo', '10 arriba y 15 abajo', '15 + 8 = 23: quedan 3 y pasa un 20. Arriba, 2 + 1 = 3.'],
    [3, 'Tenés 2 arriba y 4 abajo, y vas a restar 9. ¿Qué hacés primero?', 'Bajar un punto de arriba, que vale 20', 'Cambiar el 4 por una barra', 'Restar 9 del nivel de arriba', 'Poner una concha abajo', 'A 4 no le podés quitar 9. Con el que baja son 24, y 24 − 9 = 15.'],
    [2, 'Un número maya tiene 1 arriba y 0 abajo. Si le restás 1, ¿cuánto queda?', '19', '9', '0', '10', '1 arriba y 0 abajo es 20, y 20 − 1 = 19.']]],
  ['mat', 2, 3, [
    g('venn Fútbol|Básquet|12|5|8|', 1, '¿Cuántos practican los dos deportes?', '5', '20', '12', '25', 'Los de los dos están donde los círculos se cruzan.'),
    g('venn Fútbol|Básquet|12|5|8|', 2, 'Mirá el diagrama. ¿Cuántos practican fútbol en total?', '17', '12', '5', '20', 'Todo el círculo de fútbol: 12 solo fútbol más 5 que hacen los dos.'),
    g('venn Café|Té|9|4|6|3', 3, 'El 3 de afuera son personas. ¿Qué toman?', 'Ni café ni té', 'Café y té', 'Solo té', 'Solo café', 'Está afuera de los dos círculos.'),
    g('vennsombra y', 2, '¿Qué parte está pintada?', 'A ∩ B', 'A ∪ B', 'A − B', 'B − A', 'Es solo lo que está en los dos: la intersección.'),
    g('vennsombra a', 3, '¿Qué operación da la parte pintada?', 'A − B', 'A ∩ B', 'B − A', 'A ∪ B', 'Lo que está en A y no está en B.')]],
  ['mat', 5, 3, [
    g('intervalo −1|4|[)', 2, '¿Qué intervalo es este?', '[−1, 4)', '(−1, 4]', '[−1, 4]', '(−1, 4)', 'El punto lleno incluye al −1. El vacío deja fuera al 4.'),
    g('intervalo inf|3|(]', 3, '¿Qué desigualdad se ve en la recta?', 'x ≤ 3', 'x < 3', 'x ≥ 3', 'x > 3', 'Va hacia la izquierda, a los menores, y el 3 está incluido.')]],
  ['mat', 7, 1, [
    g('plano para:1,0,−3', 3, '¿Cuál es el rango de esta función?', 'y ≥ −3', 'y ≤ −3', 'x ≥ −3', 'Todos los reales', 'El punto más bajo está en y = −3 y de ahí sube.')]],
  ['mat', 7, 2, [
    g('plano recta:2,1', 2, '¿Cuál es la pendiente de esta recta?', '2', '1', '−2', '1/2', 'Por cada cuadro que avanza sube dos.'),
    g('plano recta:−1,3', 2, 'Mirá la recta. ¿Dónde corta al eje y?', 'En 3', 'En −3', 'En −1', 'En 0', 'Es el punto donde x vale 0.'),
    g('plano recta:1,−2', 3, '¿Cuál es la ecuación de esta recta?', 'y = x − 2', 'y = x + 2', 'y = −x − 2', 'y = −2x', 'Sube uno por cada uno, m = 1, y corta al eje y en −2.')]],
  ['mat', 7, 3, [
    g('plano para:1,3,−2', 2, '¿Cuál es el vértice de esta parábola?', '(3, −2)', '(−2, 3)', '(−3, −2)', '(0, 0)', 'Es el punto más bajo: x = 3, y = −2.'),
    g('plano para:−1,0,4', 2, 'Esta parábola abre hacia abajo. ¿Dónde corta al eje x?', 'En −2 y 2', 'En 4', 'En 0', 'En −4 y 4', 'Son los puntos donde y vale 0.')]],
  ['mat', 7, 4, [
    g('plano circulo:0,0,4', 2, '¿Por qué esta gráfica no es una función?', 'Hay x con dos valores de y', 'No pasa por el origen', 'No es una recta', 'Tiene valores negativos', 'Una línea vertical la corta dos veces.'),
    g('plano recta:1,1 | recta:−1,3', 3, '¿Cuál es la solución del sistema que forman estas dos rectas?', 'x = 1, y = 2', 'x = 2, y = 1', 'x = 0, y = 3', 'x = 0, y = 1', 'Es el punto donde se cruzan.')]],
  ['mat', 7, 5, [
    [1, '¿Qué hace la función inversa?', 'Deshace lo que hizo la función', 'Cambia el signo del resultado', 'Multiplica la función por −1', 'Da 1 entre el resultado', 'Si f lleva el 2 al 7, la inversa lleva el 7 al 2.'],
    [2, 'Si f(3) = 10, ¿cuánto es f⁻¹(10)?', '3', '10', '1/10', '−10', 'La inversa va de regreso: f lleva 3 a 10, así que f⁻¹ lleva 10 a 3. Ese ⁻¹ no quiere decir 1 entre 10.'],
    [2, '¿Cuál es la inversa de f(x) = x + 4?', 'f⁻¹(x) = x − 4', 'f⁻¹(x) = −x − 4', 'f⁻¹(x) = 4x', 'f⁻¹(x) = 1/(x + 4)', 'Lo contrario de sumar 4 es restar 4.'],
    [3, '¿Cuál es la inversa de f(x) = 2x + 6?', 'f⁻¹(x) = (x − 6)/2', 'f⁻¹(x) = x/2 + 6', 'f⁻¹(x) = −2x − 6', 'f⁻¹(x) = (x + 6)/2', 'Se deshace al revés: primero restás 6 y después dividís entre 2.'],
    [3, '¿Qué función NO tiene inversa si x puede ser cualquier real?', 'f(x) = x²', 'f(x) = x + 1', 'f(x) = 3x', 'f(x) = −x', 'El 2 y el −2 dan 4: al regresar no se sabe a cuál.'],
    [3, 'El dominio de f va de 0 a 5 y su rango, de 2 a 12. ¿Cuál es el dominio de la inversa?', 'De 2 a 12', 'De 0 a 5', 'De −5 a 0', 'De −12 a −2', 'La inversa cambia de lugar el dominio y el rango.']]],
  ['mat', 8, 0, [
    g('paralelas 1:115°|6:x', 2, 'Las dos rectas horizontales son paralelas. ¿Cuánto mide x?', '65°', '115°', '75°', '180°', 'El que está justo arriba de x mide 115°, como el de la otra paralela. Juntos hacen 180°.'),
    g('paralelas 1:125°|4:125°', 3, 'Los dos ángulos marcados miden lo mismo. ¿Qué son las rectas horizontales?', 'Paralelas', 'Perpendiculares', 'Coincidentes', 'Curvas', 'Si los correspondientes son iguales, las rectas son paralelas.')]],
  ['mat', 8, 1, [
    g('rectangulo 12 cm|5 cm', 1, '¿Cuál es el perímetro de este rectángulo?', '34 cm', '60 cm', '17 cm', '22 cm', 'Es la vuelta completa: 12 + 5 + 12 + 5.'),
    g('ele 10 cm|8 cm|5 cm|4 cm', 3, '¿Cuál es el área de esta figura?', '60 cm²', '80 cm²', '40 cm²', '20 cm²', 'Partila en dos: 5 × 8 = 40 y 5 × 4 = 20. Juntas son 60.'),
    g('concavo', 2, '¿Cuál de las dos figuras es cóncava?', 'La 1', 'La 2', 'Las dos', 'Ninguna', 'Tiene un ángulo hacia adentro: una esquina que mide más de 180°.'),
    g('poligono 5', 2, '¿Cuánto suman los ángulos internos de este polígono?', '540°', '360°', '720°', '900°', 'Tiene 5 lados: (5 − 2) × 180°.')]],
  ['mat', 8, 2, [
    g('triangulo 55°|x|40°', 1, '¿Cuánto mide el ángulo x?', '85°', '95°', '75°', '90°', 'Los tres suman 180°: 180 − 55 − 40.')]],
  ['mat', 8, 3, [
    g('circulo d|12 cm', 2, '¿Cuánto mide la circunferencia?', '12π cm', '6π cm', '24π cm', '36π cm', 'La línea es el diámetro: la vuelta mide π por el diámetro.'),
    g('circulo sector|r = 6 cm', 3, '¿Cuál es el área de la parte amarilla?', '9π cm²', '36π cm²', '12π cm²', '6π cm²', 'Es la cuarta parte del círculo: 36π ÷ 4.'),
    g('circulo cuerda', 2, 'La línea roja une dos puntos del borde sin pasar por el centro. ¿Qué es?', 'Una cuerda', 'Un radio', 'Un diámetro', 'Una tangente', 'Si pasara por el centro sería un diámetro.'),
    g('circulo tangente', 2, 'La línea roja toca el borde en un solo punto. ¿Cómo se llama?', 'Tangente', 'Secante', 'Cuerda', 'Radio', 'La secante corta al círculo en dos puntos.')]],
  ['mat', 8, 4, [
    g('caja 5 cm|2 cm|3 cm', 1, '¿Cuál es el volumen de esta caja?', '30 cm³', '10 cm³', '62 cm³', '31 cm³', 'Largo por ancho por alto: 5 × 2 × 3.'),
    g('cilindro 3 cm|10 cm', 2, '¿Qué volumen tiene este cilindro?', '90π cm³', '30π cm³', '60π cm³', '300π cm³', 'La base mide π × 3² = 9π. Por la altura, 90π.'),
    g('cono 3 cm|8 cm', 3, 'Calculá el volumen de este cono.', '24π cm³', '72π cm³', '48π cm³', '8π cm³', 'Es la tercera parte del cilindro: π × 9 × 8 ÷ 3.')]],
  ['mat', 8, 5, [
    g('circulo dos|110°', 2, 'El ángulo del centro mide 110°. ¿Cuánto mide x, que está en el borde y abre el mismo arco?', '55°', '110°', '220°', '70°', 'El inscrito es la mitad del central que abre el mismo arco.'),
    [1, 'Un ángulo con el vértice en el centro del círculo se llama…', 'central', 'inscrito', 'llano', 'exterior', 'Mide lo mismo que su arco.'],
    [1, 'Un ángulo con el vértice en el borde del círculo, formado por dos cuerdas, es…', 'inscrito', 'central', 'recto', 'opuesto', 'Mide la mitad del arco que abre.'],
    [3, 'Un ángulo inscrito abre medio círculo. ¿Cuánto mide?', '90°', '180°', '45°', '60°', 'Medio círculo son 180° de arco, y el inscrito es la mitad.'],
    [2, '¿Cuántos radianes son 90°?', 'π/2', 'π', '2π', 'π/4', '180° son π radianes: 90° es la mitad.'],
    [2, '¿Cuántos grados son π/3 radianes?', '60°', '30°', '90°', '120°', 'Cambiá π por 180°: 180 ÷ 3.'],
    [3, 'En un círculo de radio 6 cm, ¿cuánto mide el arco de un ángulo central de 60°?', '2π cm', '12π cm', '6π cm', 'π cm', '60° es la sexta parte de la vuelta, que mide 12π.']]],
  ['mat', 9, 0, [
    g('semejantes 4|6|10|x', 2, 'Los dos triángulos son semejantes. ¿Cuánto mide x?', '15', '12', '10', '24', 'El grande es 10 ÷ 4 = 2.5 veces el pequeño, y 6 × 2.5 = 15.')]],
  ['mat', 9, 2, [
    g('recto 5|12|x', 2, '¿Cuánto mide el lado x de este triángulo?', '13', '17', '7', '60', '25 + 144 = 169, y su raíz es 13.'),
    g('recto x|8|10', 3, 'En esta figura, x es un cateto. ¿Cuánto mide?', '6', '2', '18', '12', '100 − 64 = 36, y su raíz es 6.')]],
  ['mat', 9, 3, [
    g('recto 3|4|5|θ', 2, 'Según la figura, ¿cuánto vale sen θ?', '3/5', '4/5', '3/4', '5/3', 'El seno es el lado de enfrente, 3, entre la hipotenusa, 5.'),
    g('recto 5|12|13|θ', 2, 'Con los lados de la figura, ¿cuánto vale tan θ?', '5/12', '12/5', '5/13', '12/13', 'La tangente es el lado de enfrente, 5, entre el de al lado, 12.')]],
  ['mat', 10, 2, [
    g('barras lun=8|mar=5|mié=12|jue=7', 1, 'La gráfica dice cuántos panes vendió una tienda. ¿Qué día vendió más?', 'El miércoles', 'El lunes', 'El martes', 'El jueves', 'Es la barra más alta.'),
    g('barras lun=8|mar=5|mié=12|jue=7', 2, 'Una tienda vendió estos panes. ¿Cuál es el promedio por día?', '8', '32', '12', '7.5', 'Suman 32, entre 4 días.'),
    g('pastel Bus=50|Carro=25|A pie=25', 2, 'Así llegan 200 estudiantes a clases. ¿Cuántos van en bus?', '100', '50', '25', '150', 'El bus ocupa la mitad del círculo.'),
    g('graf mes|ventas (Q)|1,200 2,400 3,300 4,600', 2, '¿Entre qué meses bajaron las ventas?', 'Entre el 2 y el 3', 'Entre el 1 y el 2', 'Entre el 3 y el 4', 'Nunca bajaron', 'Es el único tramo donde la línea va para abajo.')]],
  ['mat', 10, 7, [
    g('tabla edad personas|10–14 4|15–19 10|20–24 6', 1, '¿Cuál es la clase modal de esta tabla?', '15–19', '20–24', '10–14', '10', 'Es el grupo con más personas.'),
    g('tabla edad personas|10–14 4|15–19 10|20–24 6', 2, '¿Cuál es la marca de clase del grupo 15–19?', '17', '15', '19', '10', 'Es el punto medio: (15 + 19) ÷ 2.'),
    g('tabla nota alumnos|0–20 1|20–40 3|40–60 6', 3, 'En la tabla, ¿cuál es la media aproximada?', '40', '30', '50', '35', 'Puntos medios 10, 30 y 50: (10 × 1 + 30 × 3 + 50 × 6) ÷ 10 = 400 ÷ 10.'),
    g('tabla edad personas|10–14 4|15–19 10|20–24 6', 3, 'Son 20 personas. ¿En qué grupo cae la mediana?', '15–19', '10–14', '20–24', 'En ninguno', 'La mediana está entre la 10 y la 11. Los primeros dos grupos llegan a 14.'),
    [2, 'En datos agrupados, ¿qué número representa a todo un grupo?', 'Su punto medio', 'Su número más grande', 'Su número más pequeño', 'La cantidad de datos', 'Se llama marca de clase.'],
    [2, 'La media de datos agrupados es aproximada porque…', 'no se conoce cada dato exacto', 'se usan pocos datos', 'los grupos siempre son iguales', 'la mediana cambia', 'Se usa el punto medio en lugar de los datos.']]],
  // Física
  ['fis', 1, 1, [
    g('plano flecha:0,0,4,3', 2, 'Cada cuadro mide 1. ¿Cuál es la magnitud de este vector?', '5', '7', '4', '3', 'Avanza 4 y sube 3: 16 + 9 = 25, y su raíz es 5.')]],
  ['fis', 1, 2, [
    g('plano flecha:0,0,−3,4', 2, 'Cada cuadro mide 1. ¿Cuáles son las componentes de este vector?', '(−3, 4)', '(3, 4)', '(4, −3)', '(−3, −4)', 'Va 3 a la izquierda, negativo, y 4 hacia arriba.')]],
  ['fis', 1, 3, [
    g('plano flecha:0,0,3,0|flecha:3,0,3,4', 2, 'Sumá los dos vectores del dibujo. ¿Cuánto mide la suma?', '5', '7', '1', '12', 'Forman un ángulo recto, así que no se suman 3 + 4: se usa Pitágoras. √(3² + 4²) = √25 = 5.')]],
  ['fis', 2, 1, [
    g('graf t (s)|x (m)|0,0 4,20', 2, '¿Cuál es la velocidad de este carro?', '5 m/s', '20 m/s', '80 m/s', '4 m/s', 'Avanza 20 m en 4 s: 20 ÷ 4.')]],
  ['fis', 2, 3, [
    g('graf t (s)|v (m/s)|0,2 5,12', 3, '¿Cuál es la aceleración?', '2 m/s²', '2.4 m/s²', '12 m/s²', '10 m/s²', 'La velocidad sube de 2 a 12: 10 m/s en 5 s.')]],
  ['fis', 3, 0, [
    g('graf t (s)|x (m)|0,0 3,15 7,15 9,0', 2, '¿Entre qué segundos estuvo quieto?', 'Entre 3 y 7', 'Entre 0 y 3', 'Entre 7 y 9', 'Nunca', 'La posición no cambia: la línea es horizontal.'),
    g('graf t (s)|x (m)|0,0 3,15 7,15 9,0', 3, '¿Qué hace en los últimos dos segundos?', 'Regresa al inicio', 'Sigue avanzando', 'Cae al suelo', 'Se queda quieto', 'La posición baja de 15 m a 0: vuelve a donde empezó.'),
    g('graf t (s)|v (m/s)|0,0 4,8 10,8', 3, '¿Cuánto avanza en los 10 segundos?', '64 m', '80 m', '48 m', '16 m', 'Es el área: un triángulo de 4 × 8 ÷ 2 = 16 y un rectángulo de 6 × 8 = 48.')]],
  ['fis', 3, 1, [
    g('giro', 2, 'Una pelota gira con rapidez constante. ¿Qué flecha es su velocidad?', 'La 1', 'La 2', 'La 3', 'Ninguna', 'La velocidad va tangente al círculo, hacia donde se mueve.'),
    g('giro', 2, 'La pelota gira con rapidez constante. ¿Qué flecha es su aceleración?', 'La 2', 'La 1', 'La 3', 'Ninguna', 'Apunta al centro: por eso se llama centrípeta.')]],
  ['fis', 3, 2, [
    g('tiro', 2, 'Una pelota sale de A. ¿En qué punto su velocidad vertical es cero?', 'En C', 'En A', 'En B', 'En D', 'En lo más alto deja de subir y todavía no baja.'),
    g('tiro', 3, 'Sin aire, ¿hacia dónde apunta la aceleración de la pelota en C?', 'Hacia abajo', 'Hacia la derecha', 'Hacia arriba', 'No hay aceleración', 'La gravedad jala hacia abajo durante todo el vuelo.')]],
  ['fis', 5, 1, [
    g('fuerzas -|-|8 N|20 N|4 kg', 2, 'Sin contar la fricción, ¿cuál es la aceleración de la caja?', '3 m/s²', '7 m/s²', '5 m/s²', '12 m/s²', 'La fuerza neta es 20 − 8 = 12 N, y 12 ÷ 4 = 3.')]],
  ['fis', 5, 3, [
    g('fuerzas 30 N|30 N|10 N|10 N', 2, '¿Cuánto vale la fuerza neta sobre esta caja?', '0 N', '80 N', '40 N', '20 N', 'Las de arriba y abajo se anulan, y las de los lados también.')]],
  ['fis', 5, 6, [
    g('rampa', 2, 'Un bloque está quieto en una rampa. ¿Qué número tiene su peso?', 'El 1', 'El 2', 'El 3', 'Ninguno', 'El peso siempre va directo hacia abajo, aunque el piso esté inclinado.'),
    g('rampa', 3, 'El bloque está quieto sobre la rampa. ¿Qué fuerza es la 2?', 'La normal', 'La fricción', 'El peso', 'La tensión', 'Es perpendicular a la superficie de la rampa.'),
    g('rampa', 3, 'El bloque no se resbala. ¿Qué fuerza es la 3?', 'La fricción', 'La normal', 'El peso', 'La gravedad', 'Va por la rampa hacia arriba y evita que se resbale.')]],
  ['fis', 6, 3, [
    g('cuesta', 2, 'Un carrito sin fricción baja desde A, donde estaba quieto. ¿Dónde va más rápido?', 'En B', 'En A', 'En C', 'Igual en los tres', 'Es el punto más bajo: ahí tiene más energía cinética.'),
    g('cuesta', 3, 'El carrito sale quieto de A y no hay fricción. ¿Pasa por C?', 'Sí, porque C está más bajo que A', 'No, porque C está más alto que B', 'No, porque pierde energía en B', 'Solo si pesa más', 'Tiene energía de sobra: la de A alcanza para subir a cualquier punto más bajo que A.')]],
  ['fis', 8, 2, [
    g('graf t (s)|v (m/s)|0,6 2,6 3,4 5,4|0,0 2,0 3,4 5,4', 3, 'La gráfica muestra las velocidades de dos carritos que chocan. ¿Cómo fue el choque?', 'Quedaron pegados', 'Rebotaron', 'No se tocaron', 'Los dos se detuvieron', 'Después del choque las dos líneas son una: van a la misma velocidad.')]],
  // Química
  ['qui', 1, 4, [
    g('probeta 35|50', 1, '¿Cuántos mililitros hay en la probeta?', '35', '50', '30', '40', 'Cada rayita vale 5 mL, y el líquido llega a la séptima.'),
    g('probeta 60|100', 2, 'Metés una piedra en esta probeta y el agua sube a 85 mL. ¿Cuál es el volumen de la piedra?', '25 mL', '85 mL', '145 mL', '60 mL', 'La piedra ocupa lo que subió: 85 − 60.')]],
  ['qui', 2, 5, [
    [2, '¿Qué es una aleación?', 'Una mezcla de un metal con otros elementos', 'Un compuesto de metal y oxígeno', 'Un metal puro derretido', 'Un ácido sobre un metal', 'El bronce es cobre con estaño, y el acero, hierro con un poco de carbono.'],
    [3, 'Una amalgama es una aleación que siempre lleva…', 'mercurio', 'hierro', 'plomo', 'carbono', 'La de los empastes viejos llevaba mercurio con plata.']]],
  ['qui', 2, 6, [
    g('graf tiempo (min)|°C|0,20 3,100 8,100', 3, 'Calentás agua. ¿Qué pasa del minuto 3 al 8?', 'Hierve', 'Se congela', 'Se enfría', 'Se derrite', 'Mientras cambia de líquido a gas, la temperatura no sube.')]],
  ['qui', 3, 1, [
    g('atomo +6|2|4', 1, 'El núcleo de este átomo neutro tiene 6 protones. ¿Cuántos electrones tiene?', '6', '4', '2', '12', 'En un átomo neutro hay tantos electrones como protones.')]],
  ['qui', 3, 5, [
    g('atomo +11|2|8|1', 2, '¿En qué grupo de la tabla está este átomo?', 'En el 1', 'En el 11', 'En el 3', 'En el 18', 'Tiene un electrón en la última capa: es un alcalino, el sodio.')]],
  ['qui', 4, 2, [
    g('atomo +17|2|8|7', 2, '¿Qué hace este átomo para completar su octeto?', 'Gana un electrón', 'Pierde un electrón', 'Pierde siete electrones', 'Gana siete electrones', 'Tiene 7 en la última capa: le falta uno.')]],
  ['qui', 5, 5, [
    [2, 'El agua siempre tiene 8 g de oxígeno por cada 1 g de hidrógeno. ¿Qué ley es?', 'Proporciones definidas', 'Proporciones múltiples', 'Conservación de la energía', 'Ley de Hooke', 'Un mismo compuesto siempre tiene la misma proporción en masa.'],
    [3, 'El CO y el CO₂ tienen los mismos elementos en distinta proporción. ¿Qué ley lo explica?', 'Proporciones múltiples', 'Proporciones definidas', 'Conservación de la masa', 'Acción de masas', 'Con la misma masa de carbono, el CO₂ lleva el doble de oxígeno.'],
    [2, 'Quemás 12 g de carbono con 32 g de oxígeno y no sobra nada. ¿Cuánto CO₂ sale?', '44 g', '32 g', '20 g', '12 g', 'La masa se conserva: 12 + 32.'],
    [2, 'La ley de la conservación de la masa se le atribuye a…', 'Lavoisier', 'Proust', 'Bohr', 'Mendeléyev', 'Pesó todo antes y después de reaccionar.'],
    [3, 'El agua lleva 1 g de hidrógeno por 8 g de oxígeno. ¿Cuánto oxígeno hay con 3 g de hidrógeno?', '24 g', '8 g', '11 g', '5 g', 'La proporción no cambia: 3 × 8.'],
    [3, 'Tenés 2 g de hidrógeno y 20 g de oxígeno, y se combinan 1 a 8. ¿Qué pasa?', 'Sobran 4 g de oxígeno', 'No sobra nada', 'Sobra hidrógeno', 'Se forman 22 g de agua', 'Los 2 g de hidrógeno solo toman 16 g de oxígeno. Salen 18 g de agua.']]],
  ['qui', 6, 8, [
    [1, '¿Cuál es una sal?', 'NaCl', 'HCl', 'NaOH', 'CO₂', 'Un metal con un no metal: es la sal de mesa.'],
    [2, 'La sal que sale del ácido sulfúrico termina en…', '-ato', '-uro', '-ito', '-oso', 'Ácido -ico da sal en -ato: sulfúrico, sulfato.'],
    [2, 'La sal que sale del ácido nitroso es un…', 'nitrito', 'nitrato', 'nitruro', 'amoníaco', 'Ácido -oso da sal en -ito.'],
    [2, '¿Cómo se llama CaCO₃?', 'Carbonato de calcio', 'Carburo de calcio', 'Óxido de calcio', 'Bicarbonato de calcio', 'CO₃²⁻ es el ion carbonato. Es lo que tienen la cal de las conchas y el mármol.'],
    [3, '¿Cuál es la fórmula del bicarbonato de sodio?', 'NaHCO₃', 'Na₂CO₃', 'NaCO₃', 'NaOH', 'Es una sal ácida: todavía le queda un hidrógeno.'],
    [3, 'Un compuesto cuaternario tiene cuatro elementos distintos. ¿Cuál lo es?', 'NaHCO₃', 'CaCO₃', 'H₂SO₄', 'CCl₄', 'Sodio, hidrógeno, carbono y oxígeno. Los números pequeños no cuentan elementos.'],
    [3, '¿Cuál es la fórmula del sulfato de aluminio? (Al³⁺, SO₄²⁻)', 'Al₂(SO₄)₃', 'AlSO₄', 'Al₃(SO₄)₂', 'Al(SO₄)₃', 'Dos Al³⁺ dan +6 y tres SO₄²⁻ dan −6.']]],
  ['qui', 7, 5, [
    g('perfil exo', 2, '¿Qué tipo de reacción muestra la gráfica?', 'Exotérmica', 'Endotérmica', 'Nuclear', 'De equilibrio', 'Los productos quedan con menos energía: la diferencia salió como calor.'),
    g('perfil endo', 2, 'En esta reacción, los productos quedan con más energía. ¿Qué hizo con el calor?', 'Lo absorbió', 'Lo soltó', 'Lo destruyó', 'No usó calor', 'Es endotérmica: toma energía de afuera.'),
    [1, 'Quemar leña suelta calor. Es una reacción…', 'exotérmica', 'endotérmica', 'reversible', 'de equilibrio', 'Exo es «hacia afuera».'],
    [2, '¿Por qué la comida se arruina más despacio en la refrigeradora?', 'Con menos temperatura las reacciones van más lentas', 'El frío mata a todas las bacterias', 'El frío quita el oxígeno', 'La luz de adentro la conserva', 'Con frío, las partículas chocan menos veces y con menos fuerza.'],
    [2, '¿Qué hace un catalizador?', 'Acelera la reacción sin gastarse', 'Aumenta la cantidad de producto que se puede formar', 'Se convierte en producto', 'Enfría la mezcla', 'Baja la energía que hace falta para empezar.'],
    [2, 'Una pastilla efervescente molida se disuelve antes que una entera porque tiene…', 'más superficie en contacto', 'más masa', 'más temperatura', 'otra composición', 'Al partirla, el agua toca más partes a la vez.'],
    [3, 'Aumentás la concentración de los reactivos. ¿Qué suele pasar con la reacción?', 'Va más rápido', 'Va más lento', 'Se detiene', 'Cambia de producto', 'Hay más partículas y chocan más seguido.']]],
  // Biología
  ['bio', 2, 3, [
    g('celula', 1, '¿Qué parte de la célula es la 1?', 'El núcleo', 'La mitocondria', 'La membrana', 'El ribosoma', 'Guarda el ADN y es la parte redonda más grande.'),
    g('celula', 2, '¿Qué hace la parte 2 de esta célula?', 'Produce energía (ATP)', 'Guarda el ADN', 'Deja entrar y salir sustancias', 'Hace fotosíntesis', 'Es la mitocondria: se reconoce por los pliegues de adentro.'),
    g('celula', 2, 'Esta es una célula animal. ¿Qué parte es la 3?', 'La membrana', 'La pared celular', 'El núcleo', 'El cloroplasto', 'La célula animal no tiene pared: su borde es la membrana.')]],
  ['bio', 4, 9, [
    [1, '¿En qué parte del ojo se forma la imagen?', 'En la retina', 'En la pupila', 'En el párpado', 'En la córnea', 'Tiene las células que sienten la luz y mandan la señal por el nervio óptico.'],
    [2, 'Entrás a un cuarto oscuro. ¿Qué le pasa a la pupila?', 'Se hace más grande', 'Se hace más pequeña', 'Se cierra', 'No cambia', 'Así entra más luz.'],
    [2, '¿Qué parte del oído convierte el sonido en señales para el cerebro?', 'La cóclea', 'El tímpano', 'El pabellón', 'El yunque', 'También se llama caracol. El tímpano solo vibra.'],
    [2, '¿Qué parte del oído ayuda a mantener el equilibrio?', 'Los canales semicirculares', 'El tímpano', 'El martillo', 'La cóclea', 'Están en el oído interno y sienten cuando la cabeza gira.'],
    [2, 'Con gripe, la comida no sabe a nada porque…', 'casi no se huele', 'la lengua pierde sus papilas', 'el oído se tapa', 'la saliva desaparece', 'Buena parte del sabor es olor, y la nariz está tapada.'],
    [2, '¿Dónde están los receptores del tacto?', 'En la piel', 'En los huesos', 'En la sangre', 'En la retina', 'Sienten presión, temperatura y dolor.'],
    [3, 'La miopía hace que se vea borroso de lejos porque la imagen se forma…', 'antes de la retina', 'detrás de la retina', 'en la pupila', 'en el nervio óptico', 'Los lentes la corren hasta la retina.']]],
  ['bio', 4, 10, [
    [2, '¿Cómo se llama la formación de los gametos?', 'Gametogénesis', 'Fecundación', 'Mitosis', 'Implantación', 'Los gametos son el óvulo y el espermatozoide. Génesis es «origen».'],
    [2, 'De una célula que empieza la meiosis en el testículo salen…', 'cuatro espermatozoides', 'un espermatozoide', 'dos óvulos', 'ocho espermatozoides', 'Las cuatro células que deja la meiosis llegan a espermatozoides.'],
    [3, 'De una célula que completa la meiosis en la mujer sale…', 'un solo óvulo', 'cuatro óvulos', 'dos óvulos', 'ocho óvulos', 'Las otras células son muy pequeñas, los cuerpos polares, y no sirven de óvulo.'],
    [2, '¿Qué se desprende en la menstruación?', 'La capa interna del útero', 'El ovario', 'La trompa', 'El cuello del útero', 'Se llama endometrio. Se preparó para un embarazo que no llegó.'],
    [2, '¿Qué pasa en la ovulación?', 'El ovario suelta un óvulo', 'El útero se limpia', 'El óvulo se implanta', 'Empieza la menstruación', 'En un ciclo de 28 días es cerca del día 14.'],
    [3, '¿Qué hormona provoca la ovulación al subir de golpe?', 'La LH', 'La insulina', 'La adrenalina', 'La tiroxina', 'Es la hormona luteinizante, y sale de la hipófisis.'],
    [3, 'Después de la ovulación, ¿qué hormona mantiene lista la capa interna del útero?', 'La progesterona', 'La testosterona', 'El glucagón', 'La insulina', 'Si no hay embarazo, baja, y llega la menstruación.']]],
  ['bio', 6, 5, [
    g('punnett A a|A a|4', 1, '¿Qué va en el cuadro del signo de pregunta?', 'aa', 'Aa', 'AA', 'A', 'Se junta la letra de su columna con la de su fila: a y a.'),
    g('punnett A a|a a', 2, 'Con este cuadro, ¿qué parte de los hijos es aa?', 'La mitad', 'La cuarta parte', 'Todos', 'Ninguno', 'Los cuadros son Aa, aa, Aa y aa: dos de cuatro.')]],
  ['bio', 8, 5, [
    g('cadena pasto|conejo|coyote', 1, '¿Quién es el consumidor primario?', 'El conejo', 'El pasto', 'El coyote', 'El sol', 'Es el que come a la planta.'),
    g('cadena alga|camarón|pez|garza', 2, 'Desaparece el pez de esta cadena. ¿Qué pasa primero con los camarones?', 'Aumentan', 'Disminuyen', 'Se vuelven productores', 'No les pasa nada', 'Ya no hay quien se los coma.')]],
];
