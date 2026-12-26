/**
 * Por qué no era la opción que la persona escogió, escrito a mano para las trampas que un término solo no explica.
 * Cada línea es `id | nota de no[0] / nota de no[1] / nota de no[2]`, en el orden de `no` en el banco. «-» es sin nota.
 * En comprensión lectora, casi todas las equivocaciones son de uno de estos cinco tipos y van con su letra:
 * n el texto no lo dice, r dice lo contrario, o lo dice pero contesta otra cosa, d es un detalle, e exagera.
 */
const TIPO: Record<string, string> = {
  n: 'El texto no dice eso',
  r: 'El texto dice lo contrario',
  o: 'Eso sí está en el texto, pero contesta otra pregunta',
  d: 'Eso sale en el texto, pero es solo un detalle',
  e: 'El texto no llega a decir tanto',
};
const LINEAS = `
len-5-j2n4y9|n/El camión llegó después: antes las traía en burro/A las cinco abre el puesto, no empezó a vender hoy
len-5-3z09zg|r/n/Cuenta cómo era antes, pero no dice que le gustara más
len-5-1d6ve8j|n/r/r
len-5-1xf4ldz|r/r/La grasa importa porque ahí se pegan los microbios, no porque dañe la piel
len-5-10653nj|Dice que ni el agua limpia basta/n/n
len-5-hbbcr3|No cuenta algo que le pasó a alguien/No hay ningún chiste/Aconseja jabón, pero no nombra ninguna marca
len-5-13q2scb|El viento llegó a media mañana, no de noche/n/r
len-5-n39gw6|Pide más carriles para buses, no quitar los carros/Lo usa para comparar, no es lo que defiende/n
len-5-1qvxjn|Es un dato a favor del autor/Es la respuesta del autor/Es la tesis, lo que el autor defiende
len-5-1mo42yk|Eso fue después, al ver el estante vacío/Eso fue antes: lo primero/Lo devolvió otra persona
len-5-1vhzge6|n/n/n
len-5-ho4vxa|n/n/r
len-5-qyjvqc|n/El texto no dice eso: lo hace para no maltratar la cola/n
len-5-1wvetu1|No pone dos cosas lado a lado/No cuenta qué fue primero, sino qué provoca qué/La tala no es un ejemplo de quetzal
len-5-1hkmyas|n/n/n
len-5-2i2h65|Del abuelo se habla: «mi abuelo»/Dice «mi abuelo», así que es de la familia/El abuelo miraba el cielo, pero no era su oficio
len-5-1hnk0xb|d/El abuelo no leía y aun así sabía/n
len-5-c4jjou|Las horas fueron las mismas/n/n
len-5-wthf5q|Los dos grupos estudiaron las mismas horas/e/n
len-5-1uhrr57|Eran dos grupos, no dos estudiantes/n/n
len-5-1xfuku2|Eso es para quien no puede ir el jueves/Ese lunes solo atienden emergencias/La cita ya pasó sola al jueves
len-5-2g1ltf|Las citas cambian solas; no hace falta que todos llamen/A esas las atienden el lunes/n
len-5-1yro2nz|Fue en el campo, escogiendo semillas/Sí se sabe: del teocinte/Nació en Mesoamérica
len-5-i4u7ze|n/n/n
len-5-x12dda|«Tras» quiere decir una después de otra/r/r
len-5-tk0jda|n/n/n
len-5-ksbro4|Sería «yo cruzaba el puente»/Sería «vos cruzabas el puente»/Alguien cuenta la historia, aunque no salga en ella
len-5-1go4zji|Cuenta pasos, no metros/n/Es una costumbre del personaje, no ciencia
len-5-1xr6xo3|Lo arman cada vez, la tarde anterior/n/n
len-5-sxvetd|En los buses bajan los que llegan al amanecer/n/n
len-5-g2ys80|d/n/n
len-5-1duz7ov|La miel sale, pero no explica cómo sacarla/No hay personajes ni historia/n
len-5-1tovg5t|n/n/n
len-5-1fa71mr|Pide cuidarlas; solo cambia la razón/n/Son dos razones distintas: cariño y comida
len-5-13kt00c|n/Al revés: mira por ella/n
len-5-u66iuk|Los que fallan son los relojes, no las personas/n/n
len-5-1tmdim3|n/La lupa es para arreglar, no para ver la hora/n
len-5-1x4j4s1|n/n/n
len-5-kaxct4|n/n/n
len-5-60o0va|n/n/n
len-5-9ktyd8|«Cara» no habla de dinero aquí/«Lección» no es una clase aquí/r
len-5-x93nka|No dice en qué se parecen/No explica qué es el block/El block no es un ejemplo de terremoto
len-5-dqbb4t|Eso lo dicen otros, y el autor lo discute/e/r
len-5-1k22ift|La conclusión está al final/n/n
len-5-bdmvy5|n/Dice que las palabras son las mismas/n
len-5-9e4pw7|n/La caja no la dañó: solo no la dejó crecer/r
len-5-1lffk28|La sombra es la de su propio árbol/n/n
len-5-1xihbl8|Eso lo hizo el hermano/n/n
len-5-8sli3k|n/n/n
len-5-93oo50|Todavía no ha empezado la jornada/Repasan antes de llegar a clases/Va llena y es la de las seis
len-5-hjezfx|Al contrario: va llena de gente/n/n
len-5-tfygby|Al contrario: los defiende/n/Lo cuenta como otra forma de leer
len-5-1hl9j1r|Ese dato es verdad, pero va en contra de su idea/n/n
len-5-1vg796b|No niega: suaviza lo que propone/No le manda nada a nadie/No habla de cuándo
len-5-gshlyb|Sí leía letras: aprendió en la escuela/n/n
len-5-1974gvi|n/n/En la escuela aprendió otras letras, no estas
len-5-1yq1l44|La abuela es de quien se habla/n/Dice «me dijo un día»: sí participa
len-5-9j8zwb|Habla de multas, pero no cita ninguna ley/n/n
len-5-4gjpwg|El color no cambia el resultado/La moneda no cambia el resultado/Un texto corto puede tener razón
len-5-1xhs3l1|En el primer pueblo la basura volvió/n/r
len-5-1qv1lfk|El texto no dice eso: de noche casi se apaga, no vuela/n/n
len-5-15ve805|La segunda no habla de una parte de la primera/Las dos oraciones dan datos/Ninguna pregunta nada
len-5-6272h1|n/Dice claro que no pide eso/n
len-5-1mhpqqo|n/Cuenta las veces que la maestra se calló/La hora que da es de ocho a doce
len-5-12snsxr|El ruido le molesta/n/Sigue en el mismo tema
len-5-19l2wvg|Es lo que dura una de las ruedas/Es lo que dura la otra rueda/n
len-5-1cav0h6|Dice que no era una línea/r/r
len-5-1al0t94|Los relojes llegaron mucho después/«Ambas» es femenino y son dos cosas/«Ambas» es femenino: años no puede ser
len-5-djt8vg|n/n/n
len-5-1ffq1c4|n/Al cuarto día sacó las sillas/n
len-5-13kfah1|n/Los barcos solo sirven para comparar/El niño con su mochila es una comparación
len-5-ovn19k|e/Salió de Mesoamérica/r
len-0-1qpzyld|Es el emisor/Es la receptora/Es el código
len-0-13zcnr1|Es el emisor/Es el mensaje/Es el canal
len-0-1c5ricw|Que todos los delfines respiren no hace delfín a todo lo que respira/Las premisas dicen «todos»/Una premisa dice que sí lo es
len-0-h3w0ke|Ahí van las ideas y las pruebas/Ahí se cierra/Es la lista de fuentes
len-0-yiytwu|Es cierto, pero no sale de esas dos afirmaciones/Contradice la primera/Es cierto, pero de las aves no se dijo nada
len-0-4vcdu4|Puede ser, pero «algunos» no asegura que sea Leo/Puede ser, pero nadie lo dijo/Se dijo que sí es alumno
len-0-13pthg5|Marte es un planeta: solo gira alrededor de una/Le da vuelta a lo que se dijo/Se dijo que todos los planetas giran
len-1-1ukq41w|Eso es el habla/Eso es el lenguaje/Eso es una señal, no una lengua
len-1-hq6f7y|Eso es la connotación/Eso es la connotación/Eso es la ironía
len-1-2nna56|Las dos son español/Las dos están bien escritas/El código es el mismo: el español
len-3-cif4jy|Está bien: uno se alegra DE algo/Está bien: uno está seguro DE algo/Está bien: uno se acuerda DE algo
len-3-1j0lz45|Está bien: uno cree algo/Está bien: uno dice algo/Está bien: aquí sí está el «de»
len-3-1zj276|Eso es voraz/Eso es veloz/Eso es feroz
len-3-1rhs8zq|Eso es veraz/-/-
len-3-1frca54|Comparte el tema, pero no la raíz: pan, leche, queso/Los sinónimos significan lo mismo/Los parónimos solo se parecen: veraz, voraz
len-3-lto8or|Quien lo dijo es «él» o «ella»/Sería «le dijo a Ana»/Sería «dijo en la casa»
len-4-i1zh49|Es para cerrar/Es para oponer/Es para agregar
len-4-1kfgwhn|Es para sacar una consecuencia/Es para agregar/Es para cerrar
len-4-s1d44t|Es para dar un caso/Es para empezar una lista/Es para oponer
len-4-1829ks3|Es un tema: no afirma nada/Es una pregunta: no afirma nada/Es algo que pasó: nadie lo discute
len-4-1d9q6rv|Sí sirve: alguien puede no estar de acuerdo/Sí sirve: alguien puede no estar de acuerdo/Sí sirve: hay que defenderla con pruebas
len-4-srzy1d|Es una opinión y no da razón para abrir/Es un dato, pero no tiene que ver con abrir los sábados/Repite la tesis con otras palabras
len-4-11lzgut|Es la razón que da/Es parte de la razón/Es parte de la razón
len-4-181ibf2|Es el final, cuando se resuelve/Es quien cuenta/Es dónde y cuándo pasa
len-4-awo0y3|Lo dice con palabras propias/Acorta las ideas/Solo guarda los datos del libro
len-4-tith44|Escucha y pregunta/Expone su parte/Toma nota y resume
len-5-15s6b38|Practicaron los que ganaron, pero no todo el que practica gana/Nada dice que perdiera/De los demás no se dijo nada
mat-0-1iy5twn|Arriba van las veintenas/En maya los niveles van uno sobre otro, no de lado/Así es en nuestros números, no en los mayas
mat-0-af3swr|La concha es cero/Eso pasa al juntar 20, no 5/Dos barras son 10
mat-0-2b511r|En un nivel caben hasta 19: tres barras y cuatro puntos/Dos puntos arriba son 40/Los 20 no se pierden: pasan arriba
mat-0-1yuj7wl|Eso es 42/Eso es 30/Eso no se escribe: un nivel llega hasta 19
mat-0-51cwcp|Abajo no caben 23: hay que pasar 20 arriba/Quedan 3 abajo: 23 − 20/-
mat-1-1m23an4|Una pregunta no es verdadera ni falsa/Una orden no es verdadera ni falsa/Un deseo no es verdadero ni falso
mat-1-1pmwj7h|Si p es falsa, no se rompió ninguna promesa: es V/Si p es falsa, no se rompió ninguna promesa: es V/Prometió y cumplió: es V
mat-1-f4au9y|Es demasiado: basta con uno que no lo sea/Solo hay que negar «todos», no cambiar de color/Cambia de animal
mat-1-1a4sytg|Eso no contradice que alguno faltara/Los dos pueden ser ciertos a la vez/Dice lo mismo, no lo niega
mat-1-1jb979x|Es otra cosa, no el contrario/Puede no llover y estar nublado/-
mat-1-1ehv4yf|Puede no ser lunes y tampoco martes/Habla de ayer/Habla de mañana
mat-1-1u4e139|Si p fuera verdadera, q también tendría que serlo/Se dijo que q es falsa/Sí se puede, por la contrapositiva: si q es falsa, p también
mat-1-1yi1m56|Siempre es verdadera: es tautología/A veces es verdadera, como con el 6/Siempre es verdadera: es tautología
mat-3-i35d0q|El segundo 10 % se quita de un número más grande/Baja más de lo que subió/-
mat-7-188lqjs|Con x = 0 habría que dividir entre 0/Con negativos sí se puede: 1/(−2)/Es justo el único que no se puede
mat-7-as07fh|Eso pasa cuando el número de x² es positivo/Eso sería con y²/Eso sería con y²
mat-7-ef7s06|Sería x² − 5/Sería (x − 5)²/Sería (x + 5)²
mat-7-1n9s2eq|Una función puede no pasar por el origen/Una función puede ser curva/Una función puede dar negativos
mat-8-1ijc6o|El radio va al cuadrado: 2 × 2 = 4/Eso pasa con el volumen de una esfera/-
mat-8-1hq1p30|La arista va al cubo: 2 × 2 × 2 = 8/Eso le pasa al área de cada cara/6 son las caras, no lo que crece
mat-8-1r4dqz4|π = área entre radio al cuadrado/Eso siempre da 1/2/Eso da 2π
mat-9-1bhns6c|Para esa hace falta un ángulo con su lado opuesto/Solo sirve si el ángulo es de 90°/Da el área, y pide los tres lados
mat-9-1hdjne1|Para esa hacen falta dos lados y el ángulo entre ellos, o los tres lados/Solo sirve en triángulos rectángulos/Es para ecuaciones de segundo grado
mat-9-x002tr|Sí lo es: tres lados fijan el triángulo/Sí lo es: el ángulo está entre los dos lados/Sí lo es: el lado está entre los dos ángulos
mat-9-1qn8ige|Los lados no miden igual/Los lados están todos al doble/Los tres lados son distintos
mat-10-pfwy29|El rango es una resta: los dos extremos suben igual/La media sí sube/Es al revés
mat-10-fe1zpe|Esos son la muestra/Eso es el cuestionario/Los 200 también son parte de la facultad
mat-10-1vfugbp|Se cuenta: es discreta/Es cualitativa: no es un número/Se cuenta: es discreta
mat-10-nkwzzm|Primero y segundo no es lo mismo/1234 y 4321 son claves distintas/Cambiar de asiento es otra fila
mat-10-17ptntx|Tus amigos se parecen a vos/Los otros grados quedan fuera/Quien llega temprano no representa a todos
fis-1-1ihqkal|Un número da el producto punto/Es perpendicular, no paralelo/Solo da cero si son paralelos
fis-1-g1dkhr|La fuerza es vector/La velocidad es vector/El peso es una fuerza: es vector
fis-1-y6deb6|Toda su magnitud está en y/Eso pasa si forma 60° con el eje x/-
fis-1-mpmb8h|El máximo es cuando son perpendiculares/Eso es con vectores perpendiculares/-
fis-2-hg9mok|Así aceleraría, no frenaría/-/Si fuera cero no cambiaría la velocidad
fis-2-1yb0p2a|Así aceleraría, no frenaría/Si fuera cero no cambiaría la velocidad/Así daría la vuelta, no frenaría
fis-2-1pt3eu6|Para eso hay que dividir toda la distancia entre todo el tiempo/Eso lo da el cuentakilómetros/-
fis-2-11gk6ba|El área sirve en la gráfica de velocidad/La altura es la posición/-
fis-3-1i4212c|Esa es la sensación de quien va dentro/Así cambiaría la rapidez, y es constante/La dirección cambia, así que sí hay aceleración
fis-3-1ptrdzr|Detenido sería la línea en cero/Creciente sería una curva hacia arriba/En caída libre la línea es inclinada
fis-3-1a5rkeu|Al frenar sería una curva/Quieto sería horizontal/Adelante iría hacia arriba
fis-3-16qojs4|A la derecha va la velocidad, no la aceleración/La gravedad jala hacia abajo/La gravedad no se apaga nunca
fis-4-gy8ifc|Lo que es cero ahí es la velocidad/La gravedad siempre jala hacia abajo/La velocidad ahí es cero
fis-4-n17g4r|El tiempo va al cuadrado: 2 × 2 = 4/-/-
fis-4-j3a1xw|Es la misma hoja: pesa igual/La gravedad es igual para las dos/Es la misma hoja: tiene la misma masa
fis-4-cmjpyp|Sin aire, la masa no cambia la caída/Sin aire, la masa no cambia la caída/Sin aire, la masa no cambia la caída
fis-5-ktk6ua|Siempre son del mismo tamaño/Siempre van en direcciones contrarias/Siempre pasan al mismo tiempo
fis-5-1ydt4ao|La masa es la misma en la Luna/Uno cambia con la gravedad y la otra no/En kilogramos va la masa; el peso, en newtons
fis-5-1xpokxh|Eso pasa si se duplica la masa/Más fuerza, más aceleración/Crece igual que la fuerza, no al cuadrado
fis-5-19847ga|Eso pasa si se duplica la fuerza/Más masa cuesta más acelerar/Baja, pero la fuerza sigue empujando
fis-5-10mmkoj|Tiene la misma cantidad de materia/La masa no cambia/El peso baja a la sexta parte
fis-5-1itecd|Algo lo sostiene: la mesa/Nada lo empuja de lado, así que no hay fricción/No hay ninguna cuerda
fis-5-4cve78|La caja quiere bajar: la fricción se opone/Ese es el peso/Esa es la normal
fis-5-cqupb0|En la curva cambia la dirección/Al arrancar cambia la rapidez/Cae cada vez más rápido
fis-5-ewur6j|Siempre son iguales; la bicicleta se daña más porque tiene menos masa/Siempre son iguales/La bicicleta también empuja al camión
fis-5-ry0kcn|Esa mueve el agua, no a vos/-/-
fis-5-5ndlwi|La patada terminó cuando se soltó del pie/La patada terminó cuando se soltó del pie/En el aire nada la sostiene
fis-6-1svjuha|La velocidad va al cuadrado: 2 × 2 = 4/-/-
fis-6-5ztp1b|La altura no va al cuadrado/Más alto, más energía/-
fis-6-1a8a2wp|La energía no desaparece: cambia de forma/-/-
fis-7-uboeq9|Eso es la fuerza/Eso es el trabajo/Eso es la presión
fis-7-dk9kxr|Tu masa es la misma/-/El impulso es el mismo, pero repartido en más tiempo
fis-7-1er5fz3|-/-/El impulso es el mismo, pero repartido en más tiempo
fis-8-1qlzxl6|Eso es un choque elástico/A veces siguen moviéndose juntos/-
fis-8-1r1tlzo|La cantidad de movimiento también se conserva/Eso pasa en el inelástico/-
fis-8-1jm48jh|Lo que uno trae a la derecha lo anula el otro/Lo que uno trae a la izquierda lo anula el otro/Quedaron pegados
qui-0-iu0g5h|La luz es energía: no tiene masa/Una idea no ocupa espacio/El sonido es una vibración, no una sustancia
qui-0-1kx5ca8|Son objetos distintos: no sabrías si fue la sal/Falta uno sin sal para comparar/Falta uno sin sal para comparar
qui-0-1jo32l9|Es un dato medido/Es la pregunta/Es un dato medido
qui-2-1ala1hw|Sigue siendo agua/Sigue siendo vidrio/Sigue siendo azúcar: si evaporás el agua, vuelve
qui-2-1wdpvcc|Se ven dos capas/Se ven sus partes/Se ven sus partes
qui-2-9ptciz|Al oxidarse se vuelve otra sustancia/Al reaccionar se vuelve otra sustancia/Al quemarse se vuelve otra sustancia
qui-2-ljuua8|El agua es un compuesto/La sal es un compuesto/El aire es una mezcla
qui-2-to6z4q|Medir la densidad no la cambia/Su fórmula sigue igual/Vale para cualquier líquido
qui-2-q8yec7|La temperatura no se suma/No se reparte: los dos estaban igual/-
qui-2-400sce|Se ve igual en todas partes/Se ve igual en todas partes/Se ve igual en todas partes
qui-2-17a4clg|La sal disuelta pasa por el papel/La sal no es magnética/La sal disuelta no se asienta
qui-2-1omlk9y|Eso separa mezclas, no compuestos/Eso separa mezclas, no compuestos/Eso separa mezclas, no compuestos
qui-3-1x2tjcg|Los neutrones son el número de masa menos Z/-/Eso es el número de masa
qui-3-1jp3ckw|Con otros protones sería otro elemento/Los dos neutros tienen 17 electrones/Los dos se escriben Cl
qui-3-buj49i|Justo eso los diferencia/Justo eso los diferencia/Con otros neutrones pesan distinto
qui-4-1bo187h|Cuesta mucho menos soltar uno/Tendría 2, y le faltarían 6/Los protones no se mueven del núcleo
qui-4-1ibvpde|Es el segundo/Es de los que menos jalan/-
qui-4-zvqvkd|Un par libre se dibuja en un solo átomo/Las líneas son electrones compartidos/Cada línea ya son 2: son 4
qui-4-1xl1on8|Tiene 10/Es un gas noble/Su capa está llena
qui-5-12wnwyd|Eso sería 2CO₂, con el 2 adelante/El 2 va después de la O, no de la C/La carga se escribe arriba
qui-5-iu95uv|-/-/Esa es la fórmula empírica
qui-5-863uuw|Esa habla de un solo compuesto, y aquí hay dos/Esa habla de la masa antes y después/Esa habla de la rapidez
qui-5-irs0xw|Esa compara dos compuestos distintos/-/-
qui-5-lusu1b|2 g de hidrógeno solo usan 16 g/El hidrógeno se acaba primero/Se forman 18 g: 2 + 16
qui-6-1oldk43|Ferroso es con +2: FeCl₂/El clorato lleva oxígeno: ClO₃/Fe es hierro; fósforo es P
qui-6-10hfzgw|Dióxido es con dos oxígenos: CO₂/-/-
qui-6-1klddp1|El hidróxido lleva OH: Ca(OH)₂/El óxido lleva oxígeno: CaO/-
qui-6-u13wwf|Cúprico es con +2: CuO/Ese nombre cuenta los átomos: es del sistema estequiométrico, no del clásico/Cu es cobre; cobalto es Co
qui-6-1nppsfm|Estánnico es con +4: SnO₂/-/El hidróxido lleva OH
qui-6-1s55bli|El hidróxido lleva OH: LiOH/-/El óxido lleva oxígeno: Li₂O
qui-6-eeq79g|El carburo no lleva oxígeno: CaC₂/El óxido no lleva carbono: CaO/El bicarbonato lleva H: Ca(HCO₃)₂
qui-7-1b4l562|Ahí van los productos/Ahí van las condiciones, como calor o un catalizador/-
qui-7-1av4crk|Eso hace un ácido/Los electrones son de la teoría de Lewis/-
qui-7-1155xrb|Eso hace una base/Eso hace una base, según Arrhenius/-
qui-7-pmduwm|Eso hace un ácido/El nitrógeno tiene un par libre/-
qui-7-viv5sr|No es de ácido: es de acuoso/El gas se escribe (g)/El calor se escribe sobre la flecha
qui-7-1sg093v|Al soltarlo terminaría más abajo/La energía no se destruye/-
qui-7-bm4t5u|Solo las hace más lentas/-/-
qui-7-1cz3gq|Se llega antes, pero sale lo mismo/Queda igual al final/-
bio-0-1l6k1jl|Eso lo decidís vos: es la independiente/Se deja igual para todas/Se deja igual para todas
bio-0-mch6pg|Eso es lo que medís: es la dependiente/Se deja igual para todos/Se deja igual para todos
bio-0-hhyi6u|Va al final/Va después de tener datos/Va después de tener un experimento
bio-0-v8lzuk|Los datos se respetan, aunque no gusten/También sirve lo que no salió/Los datos dicen que no
bio-1-pn3xm8|Los tejidos están hechos de células/Los órganos están hechos de tejidos/Va al revés, de mayor a menor
bio-1-70ytz4|Por eso basta muy poca/-/El producto sale de lo que ella rompe o une
bio-1-1icjp05|Catabólica es romper, y aquí se une/Unir gasta energía/Catabólica es romper, y aquí se une
bio-1-1a79xdr|Los dos son ácidos nucleicos/Los dos tienen fosfato/Los dos están hechos de nucleótidos
bio-2-11y1xmz|Eso es lo que usa, no lo que produce/-/El dióxido de carbono entra, no sale
bio-2-vei0rg|Eso va en camino contrario, el de la fotosíntesis/-/El oxígeno se gasta, no sale
bio-2-1s8a43p|Sí tienen: ADN o ARN/Son mucho más pequeños/También atacan animales y bacterias
bio-2-46j0j6|-/Eso pasa en el lisogénico/-
bio-2-bw1io2|-/-/Eso pasa en el lítico
bio-2-1rarkuy|Copian su ADN con el del virus adentro/Eso pasa en el lítico/-
bio-2-cqnfin|Eso pasa en agua muy salada/Eso pasa si hay la misma sal dentro y fuera/La ósmosis no gasta ATP
bio-2-g9q525|Eso pasa en agua sin sal/La ósmosis no gasta ATP/-
bio-2-wl9dtt|Eso es mitosis/La meiosis deja la mitad/La meiosis tiene dos divisiones: salen 4
bio-2-1cx8qth|Las células de animal no tienen pared/Las bacterias no tienen cloroplastos/Las células humanas no tienen pared
bio-3-iefo86|Es al revés: la mayúscula va en la primera/La segunda palabra va en minúscula/La primera palabra lleva mayúscula
bio-3-s9av87|-/Son reinos, no dominios/Los virus no entran en los dominios
bio-3-rixqxe|Es reptil: tiene escamas y huevos con cáscara/Es pez: respira por branquias toda la vida/Es reptil: tiene escamas y huevos con cáscara
bio-4-hwfj9f|Esa es de nervios, no de sangre/-/-
bio-4-1vkeh70|El uréter va antes de la vejiga y la uretra, después/La orina se forma en el riñón/El uréter lleva la orina a la vejiga
bio-4-15ghita|Es estriado, pero lo movés cuando querés/Es involuntario, pero liso/Es estriado, pero lo movés cuando querés
bio-4-gl0u26|El bíceps lo dobla/Uno se contrae y el otro se relaja/Ese levanta el brazo desde el hombro
bio-4-m0wzxx|-/Los nervios son del sistema periférico/La médula ósea hace sangre
bio-4-1nt255l|Eso es al exhalar/-/El aire va a los pulmones
bio-4-1ckkpbn|Eso es al inhalar/-/Eso lo hacen los alvéolos
bio-4-1hkzi9f|Regula hambre, sed y temperatura/Controla respiración y latido/Es el de la vista
bio-4-1abu48q|Eso es del cerebelo/Eso es del cerebro/Eso es del cerebro
bio-4-1woivd6|Eso es la hipermetropía/Por la pupila solo entra la luz/-
bio-4-1u6pby8|Por ahí entra la luz/-/Es la capa transparente de adelante
bio-4-i7r10s|Vibra con el sonido, pero no manda señales/Junta el sonido, por fuera/Es un huesito que pasa la vibración
bio-5-1jdgje9|Los virus no son células: el antibiótico no les hace nada/A los virus no les hace nada/A los virus no les hace nada
bio-5-18m1kej|El sida no es un virus/El virus es el VIH, y todavía no hay vacuna/Se puede tener el virus sin llegar a sida
bio-5-195j6ue|El virus está en su cuerpo aunque no sienta nada/No va por el aire/No se transmite por tocarse
bio-5-11km1bo|Eso hace un antibiótico/-/-
bio-6-1qop397|Eso es AA/Eso es aa/Haploide es tener un solo juego de cromosomas
bio-6-hmrix4|Cada cadena vieja sirve de molde y se queda/Las viejas se separan/-
bio-6-v5oqks|Es distinto: Aa y AA/Una lleva a y la otra no/Solo Aa lo lleva
bio-6-rfb64p|Solo se heredan los cambios del óvulo o el espermatozoide/Solo se heredan los cambios del óvulo o el espermatozoide/Solo se heredan los cambios del óvulo o el espermatozoide
bio-7-lrsg8q|A veces ser pequeño ayuda más/-/El esfuerzo no se hereda
bio-7-1o5wck9|Eso es en peligro de extinción/-/Eso es extinta en vida silvestre
bio-7-10isbn8|No venimos de él: compartimos un antepasado/-/-
bio-7-102yq9o|El insecticida no los cambia: escoge a los que ya resistían/-/-
bio-7-zw394a|Eso decía Lamarck/Eso es la selección natural/-
bio-7-1qqgnr0|Tenía: al romper el cuello sí se echó a perder/-/El aire entraba; los microbios se quedaban en la curva
bio-7-49mgzc|Los pájaros las ven más y se las comen/Una polilla no puede cambiar de color porque quiera/-
bio-7-1ar80jw|Eso es del cuerpo, no de conducta/Eso es del cuerpo, no de conducta/Eso es de cómo funciona el cuerpo
bio-8-1m3914s|La comunidad tiene varias poblaciones/Va al revés, de mayor a menor/El ecosistema incluye a la comunidad
bio-8-n80lg1|El 90 % es lo que se pierde/La mayor parte se gasta en vivir o se pierde como calor/-
bio-8-qqtump|La respiración lo devuelve al aire/La combustión lo devuelve al aire/La descomposición lo devuelve al aire
bio-8-srq89i|Los árboles lo sacan del aire/La fotosíntesis lo saca del aire/-
bio-8-18sgtrj|Es el segundo: cerca del 21 %/Es menos del 1 %/Cambia de un lugar a otro, pero es poco
bio-8-bfgdej|Los hongos están vivos/El musgo está vivo/Las bacterias están vivas
bio-8-jukzm|Eso es el tiempo/El tiempo cambia en horas o en días/-
bio-8-vt5pa7|Recicla basura que ya existe/Ayuda, pero la bolsa ya existe/Solo la esconde
bio-8-1ygpl6l|Al revés: sin serpientes, menos animales se los comen/-/-
bio-8-192bhvq|Al revés: sin el pez, menos animales se los comen/-/-
len-4-tb94zx|-/Es la lista de temas con su número de página/-
len-4-1mb8kbl|-/Es la lista de temas con su número de página/-
mat-8-1tr6i9q|-/Sigue sin fin hacia los dos lados/-
bio-2-1276gvg|Las dos la tienen/Las dos lo tienen: es lo que llena la célula/Las dos lo tienen
mat-5-1ucq3l3|-/-/Tendría que cumplirse con cualquier x, y con x = 0 ya no se cumple
mat-5-1mcclff|-/-/Tendría que cumplirse con cualquier x, y un valor absoluto nunca da negativo
mat-2-6ocam4|-/-/También lo incluyen, pero hay un conjunto más pequeño
len-5-7kf500|-/Es la palabra que anuncia la causa, no la causa/-
len-3-1yavbjl|-/-/Sería el nombre: «Ana llegó»
bio-3-4jm9bl|-/-/Es un reino, no un dominio
mat-3-sj3h8r|Eso sale si más obreros tardaran más, y es al revés/-/-
mat-7-7zecud|Eso es g(f(1)): primero va g/-/-
fis-1-ko8csp|Sí es posible: cuando van hacia el mismo lado/Sí es posible: cuando van en contra/-
mat-2-10ao5an|El 7 sí es natural/-/-
mat-8-19b9crw|Con −4 bajaría, y la otra sube: no serían paralelas/-/-
mat-7-1e68o87|Con 2 el denominador da 4, y sí se puede/-/-
mat-7-lnay6u|-/Con −2 la recta bajaría/-
qui-7-dhfs04|-/-/Es el producto: se forma, no se acaba
qui-4-6vwztc|Es covalente polar: el cloro jala más/Es iónico: el sodio le da un electrón al cloro/Es covalente polar: el oxígeno jala más
qui-2-v1vxnk|-/Tiene dos elementos: hidrógeno y oxígeno/Tiene dos elementos: nitrógeno e hidrógeno
qui-5-hobkdd|Suma 18/Suma 17/-
qui-5-1moktlw|Esa es otra sustancia: el agua/-/-
qui-2-1g5rzf3|-/Es física: se mide sin cambiar la sustancia/-
qui-2-e1sai5|Sí es física: se mide sin cambiar la sustancia/-/-
qui-2-oi4ea6|Es intensiva: no depende de cuánto hay/-/-
qui-2-15t4ano|Cada pedazo tiene la mitad/Cada pedazo tiene la mitad/-
qui-2-165hbc5|Es extensivo: depende de cuánto hay/Es extensiva: depende de cuánto hay/Es extensivo: depende de cuánto hay
qui-2-el0dep|Absorbe calor, no lo libera/Absorbe calor, no lo libera/Absorbe calor, no lo libera
qui-3-1er8px5|Todos los átomos de un elemento tienen los mismos/Si son neutros, tienen los mismos/-
fis-1-wilmkx|Es escalar: no tiene dirección/Es escalar: no tiene dirección/Es escalar: no tiene dirección
fis-1-tw66sg|-/Es vector: tiene dirección/Es vector: tiene dirección
fis-6-jkmnrc|Es el mismo: igual peso e igual altura/Es la misma carga/Es la misma: llegan a la misma altura
fis-8-1n7k14|Una parte se vuelve calor y deformación/-/-
bio-2-1bznbpu|Solo las tiene la eucariota/Solo lo tiene la eucariota/Solo lo tiene la eucariota
bio-2-1l1om9n|Sus células tienen núcleo: son eucariotas/Sus células tienen núcleo: son eucariotas/-
bio-2-gxb571|-/Ahí ocurre lo que sigue, como el ciclo de Krebs/-
bio-1-xgdo1c|Lleva timina en lugar de uracilo/-/-
bio-3-ztso1p|La especie se nombra con las dos palabras: Quercus robur/-/-
bio-3-2jj8vi|Dentro de una familia hay varias especies/Dentro de una familia hay varios géneros/-
bio-8-nclvd9|Está vivo: es un factor biótico/Está viva: es un factor biótico/-
bio-5-ryqxje|Evita el embarazo, pero no las infecciones/-/Evita el embarazo, pero no las infecciones
bio-5-1syrde3|-/Deja de actuar cuando se deja de tomar/-
len-3-9fca9b|Es conjunción: une y opone ideas/Es conjunción: une y opone ideas/-
bio-8-1nks82k|-/-/No son células: necesitan una para copiarse
bio-2-tebzzp|No son células: necesitan una para copiarse/-/-
len-5-t95w3c|Las fotos son de la inauguración, no de los años siguientes/r/n
len-5-1gjp2gg|Dice que buscamos culpable cuando lo que falta es revisar/n/La lluvia es uno de los culpables que la gente busca, no lo que él defiende
len-5-18d1kli|Venden la casa, pero el precio no se menciona/El carpintero solo aparece un momento/r
len-5-mwp84k|Eso fue después: se lo pidió el maestro/Eso fue después: se lo pidió el maestro/Eso fue al principio, dos semanas antes
len-5-1jupcqe|El texto dice que todas recibieron la misma agua/Crecieron con la reserva de la semilla, y por eso pesaban menos/El texto dice que la tierra era la misma
len-5-erwe0c|La luz fue lo único que cambiaron/Unas quedaron verdes y otras pálidas/Las del armario pesaban menos
len-5-4xzz8p|n/Torcida era una raya del marco viejo/El que está en el apartamento es el viejo
len-5-f0ggoi|Dice lo contrario: las señales están a la vista durante años/El texto dice que casi nadie pregunta si se revisaron/Dice que no fallan de un día para otro
len-5-1d34brf|Ya se sabía cuáles eran más altas; faltaba otra medida/El peso mostró lo contrario/n
len-5-2gjjim|Toca las rayas despacio: lo recuerda muy bien/Si quisiera presumir, contaría la historia/Ella pidió el marco por las rayas: sabe bien qué es
len-5-1w5vg26|Habla de «mi madre», así que no es ella/El comprador pensó que era una broma: se habla de él desde afuera/Se habla de él desde afuera
len-5-u9ljop|El resultado ya lo dio: pesaban menos/El maestro tenía razón/Es una comparación, no dice que las plantas sientan
len-5-fdioh|Dice «es cierto»: lo acepta/Sigue con el dinero: reparar cuesta menos/n
len-5-g9002x|n/Habla de quién se luce, no del costo/Las fotos importan por quien sale en ellas, no por el puente
len-5-1rd9p9z|Lo niega: «muchas no lo son»/n/Lo niega: «no lo sabían, ni hacía falta»
len-5-e9hrfe|Esa era una de las explicaciones equivocadas/Esa era una de las explicaciones equivocadas/Al revés: enfermaban donde no se usaba cal
len-5-1mu49|n/n/n
len-5-9fbs7v|Sigue defendiendo la cal; solo aclara que no toda costumbre acierta/n/Dice que la receta sí funcionaba
len-5-16qpxy9|n/La cal afloja la cáscara, pero no dice que la vitamina esté solo ahí/La cal la libera; ya estaba en el grano
mat-6-wulr40|Multiplicá para revisar: da xy + 3x + 2y + 6/Multiplicá para revisar: da xy + x + 6y + 6/Multiplicá para revisar: da xy + 6x + 3y + 18
mat-6-1ob6oir|El del medio va con signo contrario al primer paréntesis: + 2x/Eso es (x − 2) tres veces y da más términos/Da x³ + 8
`;
export const NOTAS: Map<string, string[]> = new Map(LINEAS.trim().split('\n').map((l) => {
  const [id, r] = l.split('|');
  return [id, r.replace(/(\d|x)\/(\(|\d|x)/g, '$1⁄$2').split('/').map((s) => (s = s.trim()) === '-' ? '' : (TIPO[s] ?? s).replace(/⁄/g, '/'))] as const;
}));
