// Tests a fondo: con presentación, señales sacadas de tus respuestas y un resultado largo. Formato, una línea por dato:
// T título | globo | qué muestra · I presentación · E extremo positivo | extremo negativo (solo si puntúa por ejes)
// Q pregunta (Q0, Q1, Q2 = eje) · "- a opción | lo que dice de uno" o "+2 opción | lo que dice de uno"
// R letra | apodo | lo que siempre dice · D explicación · B dato | valor · F cómo te ven | cómo sos · S virtudes · W defectos
// M cómo tratarte · A con quién sí | por qué · C con quién no | por qué
export const hondo = `
## persona
T ¿Cómo sos en realidad? | Ya estuvo de bromas. Ahora sí te vamos a ver bien. | Tu personalidad de verdad
I Cuando hay prisa, cuando algo te duele, cuando te piden un favor. Son doce momentos de todos los días y en cada uno se ve cómo te movés. Vemos qué tan rápido reaccionás, cuánto dejás ver lo que sentís y a quién cuidás primero. Con eso sale una de ocho personalidades.
E Te movés ya | Lo dejás reposar
E Se te nota todo | Te lo guardás
E Primero los demás | Primero vos
Q0 En el grupo escriben: "¿Y si nos vamos de viaje?"
+2 Ya mandaste tres opciones de hotel | Mientras otros hablan, vos ya empezaste. Esperar te cansa más que hacer.
+1 "¡Yo voy!" y después ves cómo
-1 Esperás a ver cuántos van
-2 Lo leés y lo pensás dos días | Tardás en contestar porque lo que decís lo cumplís, no porque no te importe.
Q1 A tu amigo se le olvidó tu cumpleaños.
+2 "Vos, ayer cumplí años, ¿sabías?" | No guardás lo que te duele. Por eso casi nunca le tenés cólera a alguien mucho tiempo.
+1 No dijiste nada, pero la cara habló sola
-1 "No tengás pena", y cambiás de tema
-2 No le contás a nadie. Solo vos sabés | Lo que te duele no lo decís, lo anotás. El otro ni sabe qué hizo.
Q2 Tu día de descanso. Te llaman para ayudar con una mudanza.
+2 Ya te estás poniendo los zapatos | Cuando alguien pide algo, tus planes se hacen a un lado solitos.
+1 Vas, pero quejándote
-1 "Te ayudo dos horas"
-2 "Hoy no puedo. La próxima, seguro" | Tu descanso lo tratás como una cita. Sabés que decir que no no rompe una amistad.
Q0 Te dan el menú en el restaurante.
+2 Ya sabías qué pedir antes de sentarte | No gastás energía en decisiones chiquitas. Si sale mal, la próxima pedís otra cosa.
+1 Lo primero que se te antojó
-1 Lo leés todo, aunque sea una vez
-2 El mesero ya vino tres veces | Odiás arrepentirte después, así que te arrepentís de todo antes de escoger.
Q1 La película se puso triste.
+2 Llorás con ruido. ¿Alguien tiene papel? | Lo que sentís entra y sale en el momento. Nadie tiene que preguntarte cómo estás.
+1 Te cacharon con los ojos rojos
-1 Hacés como que bostezaste
-2 Llorás en tu casa, en la regadera | No cualquiera te ve llorar. Si alguien ya te vio, esa persona es de las tuyas.
Q2 Queda un pedazo de pizza.
+2 "Dénselo a él, que casi no comió" | Te fijás en quién comió menos y en quién está callado antes que en lo tuyo.
+1 "¿Alguien lo quiere?" Siempre preguntás
-1 Contás hasta cinco y te lo comés
-2 Ya te lo comiste. Estaba rico | Cuando querés algo, lo decís. No jugás a que los demás adivinen.
Q0 Te llega un mensaje que te da cólera.
+2 Hasta en el otro cuarto se oye cómo tecleás | Con cólera, las manos te ganan. Eso sí, a la media hora ya se te pasó.
+1 Escribís dos líneas, borrás una y mandás
-1 Volteás el teléfono y seguís en lo tuyo
-2 A los tres días mandás un párrafo tranquilo | Primero se te enfría y después hablás. Por eso tus palabras dan más miedo.
Q1 "¿Te pasa algo?"
+2 "Sentate. Es largo" | Cuando algo te pesa, lo hablás. Hablando es como lo entendés.
+1 "No, nada..." y la voz ya te delató
-1 "Es que estoy cansado"
-2 "No, ¿y a vos?" | Tenés un talento para devolver la pregunta. El otro llega a su casa y se da cuenta de que solo habló él.
Q2 Dos amigos se pelearon. Los dos te llamaron.
+2 Los sentás a los dos a comer | El pleito es de ellos y quien no duerme sos vos. No descansás hasta verlos en paz.
+1 Escuchás a los dos hasta el final
-1 Escuchás, pero no te metés con ninguno
-2 "Háblenlo ustedes", y seguís en lo tuyo | Sabés cuál problema es tuyo y cuál no. Eso no es frialdad, es puntería.
Q0 Necesitás otro teléfono.
+2 Pasaste por la tienda y lo compraste | Para vos, mientras uno lo piensa la batería se sigue acabando.
+1 Comprás el mismo que tiene tu amigo
-1 Leés unas cuantas opiniones
-2 Hiciste una tabla. Hace dos meses | Lo que vos recomendás se puede comprar con los ojos cerrados. Ya viste todo lo que puede salir mal.
Q1 Te regalaron algo feo.
+2 "Ah... ¿y esto qué es?" La cara habló primero | No es que no sepás mentir. Es que la cara no te ayuda.
+1 Das las gracias con una voz más aguda
-1 Das las gracias como si nada
-2 Hasta te emocionaste. Nadie sospechó | Escogés qué cara poner. A lo mejor ni tu gente sabe qué te gusta de verdad.
Q2 Tenés el día entero libre.
+2 Llamaste a todos los que tenías pendientes y ya es de noche | En tu descanso siempre hay alguien más.
+1 Si alguien te llama, salís
-1 Hacés un mandado y después descansás
-2 Apagás el teléfono y no vas a ningún lado | A solas te cargás. Si pasan dos días sin eso, te ponés de mal humor.
R a | Quien junta a todos | Bajen ya. En el camino les cuento.
D Cuando entrás, el cuarto se despierta. Decidís rápido, se te nota lo que sentís y toda esa velocidad la usás para los demás. Si el grupo se sigue juntando es porque casi siempre fuiste vos quien llamó primero. El problema es que cuidás a tanta gente que sos la última persona en enterarse de que ya no podés más.
F Alguien con energía de sobra y sin penas | El día que nadie te llama primero, pensás: "¿Será que solo yo los busco?"
S En cinco minutos le quitás lo incómodo a cualquier reunión | No guardás rencor. El pleito de ayer ya se te olvidó
W Hacés favores que nadie te pidió y después te duele que no los noten | Creés que todos van a tu velocidad
M Llamala vos primero, sin motivo. Un "¿ya comiste?" le dura una semana.
A g | Vos los sacás a todos, y esa persona recoge en silencio lo que se te olvidó.
C h | La llamaste tres veces, y esa persona apagó la luz cuando te oyó.
R b | Cohete de Año Nuevo | Hoy estoy feliz. En cinco minutos, quién sabe.
D Si algo te gusta, lo decís. Si no, también. Lo que querés hacer tiene que ser hoy, y no lo dejás para después por quedar bien. A tu lado nadie se aburre, y por eso todos tienen una historia donde salís vos. Solo que así como prendés, te apagás, y tu casa está llena de cosas que empezaste.
F Alguien sin miedo que vive como quiere | Mientras más valiente te hiciste, más le das vueltas en la noche a lo que dijiste.
S Decís claro lo que querés y eso les facilita la vida a todos | Te aventás cuando los demás todavía lo están pensando
W Se te va el interés y con él se te van los mensajes | Lo que decís con cólera solo a vos se te olvida
M No tratés de frenarla. Solo preguntale: "¿Y hasta cuándo?" Ella sola se ordena.
A e | Vos explotás y esa persona se ríe. Esa persona llora y vos te enojás por ella.
C g | Que esa persona no diga nada es lo más ruidoso que has oído.
R c | Ya está arreglado | Ah, eso ya lo hice.
D Tus manos llegan antes que tus palabras. Si alguien la está pasando mal, no le das consejos: aparecés con la solución y te vas antes de que te den las gracias. Por eso confían en vos, pero casi nadie sabe cuándo la estás pasando mal vos. Si preguntan, decís "todo bien", y lo decís tan bien que te creen.
F Alguien que puede con todo y no se complica | Llevás mucho tiempo esperando que alguien diga: "Dejá, esta vez me toca a mí".
S Sos el primer nombre que se les ocurre en una emergencia | No andás cobrando los favores
W No sabés pedir ayuda. Ni lo has practicado | Aguantás callando hasta que un día explotás y nadie sabe por qué
M No le preguntés "¿te ayudo?", porque va a decir que no. Agarrá una tarea y hacela.
A f | A esa persona se le lee todo en la cara. No tenés que adivinar nada.
C b | Esa persona desordena más rápido de lo que vos arreglás.
R d | Ya se fue | Me adelanto. Bueno, ya llegué.
D Decidís a solas, te movés a solas y avisás cuando ya pasó. Tus amigos se enteraron por una foto de que cambiaste de trabajo, y de peinado también. No es que tengás secretos, es que te da pereza explicar. Así nadie te maneja la vida, pero la gente que te quiere a veces siente que la ve desde la gradería.
F Alguien independiente que no necesita a nadie | Cuando decís "ya me voy" y alguien te pide que te quedés, caminás más despacio.
S No le echás la culpa a nadie, porque lo decidiste vos | En una crisis sos la persona más tranquila
W Lo importante siempre lo contás de último | Cuando ya no querés estar, te vas sin despedirte
M No le reclamés que no te contó. Preguntale "¿y cómo te fue?" y te va a contestar más de lo que creés.
A h | No se preguntan nada. Los dos creen que eso es cariño, y tienen razón.
C a | Esa persona quiere que vayan todos juntos. Vos ya llegaste.
R e | Cobija que llora | Qué duro lo que te pasó. ¿Y por qué estoy llorando yo?
D Te acercás despacio, pero cuando alguien entra en tu corazón lo tapás bien para que no le dé frío. Llorás con las historias de otros y tres meses después preguntás: "¿Y en qué quedó aquello?" Si no lográs decidir, no es por falta de carácter. Es que buscás una respuesta que no le duela a nadie, y esa casi nunca existe.
F Alguien noble y sensible que todo lo aguanta | Sabés perfecto quién se aprovechó de vos. Solo que no lo decís.
S La gente te cuenta sus secretos | Te acordás de los detalles que todos olvidaron
W Decís "lo que ustedes quieran" y por dentro no es cierto | Te llevás a tu casa las penas de los demás
M En vez de "¿qué querés comer?", preguntale "¿esto o esto?". La vas a hacer muy feliz.
A b | Esa persona dice "no" por vos. Llevabas toda la vida esperando eso.
C d | Esa persona se fue como si nada, y vos seguís en esa conversación.
R f | La cara no ayuda | Yo no he dicho nada.
D Hablás poco, pero la cara lo cuenta todo. Vos creés que disimulaste, y todos en la reunión se dieron cuenta. No te apurás ni hacés a la fuerza lo que no te gusta. Por eso, cuando decís que algo está bueno, está bueno. Tu gente ya aprendió a leerte las cejas.
F Alguien difícil de contentar | Después de poner mala cara, a quien más le preocupa es a vos.
S No regalás halagos, así que los tuyos valen | Te das cuenta rápido de lo que no es para vos
W No decís por qué estás de malas, solo lo enseñás | Lo nuevo no te gusta. A la semana es lo que más te gusta
M No te asustés de la cara. Preguntale primero si tiene hambre. La mitad de las veces es eso.
A c | Te ve la cara y te trae un vaso de agua. No hubo que hablar.
C e | Una mueca tuya y esa persona pasa una semana pensando qué te hizo.
R g | Pared que oye todo | Mmm... yo mejor no digo nada.
D Casi no hablás y lo sabés todo. Quién quiere con quién, quién la está pasando mal, quién se comió el pastel. No te ponés al frente: cuidás desde atrás, como quien trae una silla más sin que nadie se la pida. Muchas veces el otro ni se entera de lo que hiciste por él, y vos no lo aclarás. Aunque a veces sí te dan ganas.
F Alguien callado que no da problemas | En tu cabeza hay una radio prendida todo el día. Nadie conoce la estación.
S De tu boca no ha salido ni un secreto | Hablás una sola vez, cuando hace falta, y todos te escuchan
W Nadie sabe todo lo que hacés, y te duele que no lo sepan | La respuesta perfecta se te ocurre cuando ya llegaste a tu casa
M Preguntale "¿y vos qué pensás?" y esperá diez segundos. Todos se rinden a los cinco.
A a | Mientras esa persona habla, vos descansás. Y cuando vos hablás, se queda callada.
C f | Vos sabés y no decís. Esa persona no dice y se le nota.
R h | Gaveta con llave | Todo bien. De verdad.
D Adentro tenés un cuarto más, y los que han entrado se cuentan con los dedos. Mirás despacio, confiás despacio, y cuidás tu tiempo y tu espacio. Por eso no te mueve cualquier cosa. Solo que escondiste tan bien la llave que a veces ni te enterás de que hay alguien parado en la puerta, queriendo entrar.
F Alguien frío que no se sabe qué piensa | Con quien te gusta hablás muchísimo. Solo esa persona lo sabe.
S Podés estar a solas y estar bien. De verdad | Casi nunca te has arrepentido de algo por seguir a los demás
W Necesitás ayuda y decís "ya casi termino" | Agarrar confianza te toma dos temporadas de lluvia
M No la interrogués. Ponete a hacer lo tuyo a la par, y en un rato habla sola.
A d | Pasaron una hora sin hablar y los dos dicen que estuvo buenísimo.
C a | Te hizo una fiesta sorpresa. Todavía hablás de ese día, y no con cariño.

## zombi
T Llegaron los zombis: ¿cuánto durás? | ¡Corré! Ay, el cargador. | Cómo sos en una crisis
I Lunes, siete de la mañana, y hay zombis en la calle. Con siete decisiones vemos cuánto aguantás y qué clase de persona sos cuando todo se complica. Ojo: sobrevivir no siempre es lo mejor.
Q Siete de la mañana. Se oyen gritos afuera. ¿Qué hacés primero?
- a Empujás la refri contra la puerta | Cuando sentís peligro, primero cerrás y después pensás.
- b Abrís la ventana: "¿Qué pasó?" | No saber te molesta más que el peligro.
- c Escribís en el grupo de la familia: "¿Dónde están todos?" | En una crisis, lo primero que contás es a tu gente.
- d Apagás la alarma y te volvés a dormir | Estás convencido de que, si es urgente, alguien te va a despertar.
Q Solo podés llevar una mochila. ¿Qué metés?
- a Agua, latas, linterna y lazo | Te preparás para el peor día en los días normales.
- b Un bate. Las manos, libres | Preferís ir ligero. Lo que falte se consigue en el camino.
- c Medicinas, y de una vez para los demás | La mochila es tuya y lo tuyo es lo que menos espacio ocupa.
- d Cargador, chucherías y almohada | Se puede acabar el mundo, pero no la comodidad.
Q Llegaste al súper. Hay tres zombis en la entrada.
- a Buscás la puerta de atrás. Siempre hay una | Aunque podás pelear, primero buscás cómo no pelear.
- b Agarrás una carreta y te les vas encima | Tu cuerpo sale antes que tus dudas. Y muchas veces funciona.
- c "Yo los distraigo, entren ustedes" | Agarrás lo más peligroso sin que nadie te lo pida.
- d Entrás caminando como zombi | No peleás con el problema. Te le mezclás y pasás.
Q Alguien del grupo se baja la manga a cada rato. Parece mordida.
- a "Enseñame el brazo." Ya | No dejás para después las preguntas incómodas. Sabés que crecen.
- b "¡Vos, te mordieron!" Que oigan todos | No soportás que escondan cosas. Con vos los secretos duran poco.
- c Le hablás aparte y le preguntás si está bien | Hasta en una emergencia cuidás que el otro no pase vergüenza.
- d Hacés como que no viste. Ojalá sea zancudo | Una mala noticia que nadie confirma, para vos, todavía no existe.
Q Encontraron una casa vacía. ¿Qué te toca esta noche?
- a Ponés llave a todo y hacés los turnos | Las reglas te dan paz. Y los demás descansan en tus reglas.
- b Te subís a la terraza a vigilar | Quedarte quieto te pone nervioso. Descansás haciendo algo.
- c Con lo que hay, cocinás para todos | Calmás a la gente dándole de comer. El ánimo del grupo depende de vos.
- d Encontraste unas cartas. ¿Quién juega? | En la noche más fea hacés reír. Así es como aguantás.
Q En la radio dicen: "Hay un lugar seguro al norte." Son tres días a pie.
- a Calculás mapa, clima y agua | Hasta la esperanza la revisás antes de creerle.
- b "¡Vámonos!" Ya te amarraste los zapatos | Mejor ir y equivocarse que quedarse y perderla.
- c Ves si alguien no puede caminar | Te movés al paso de quien va más despacio.
- d "¿Y si aquí no se está tan mal?" | Si ahora está bien, para qué moverle.
Q Llegaron al lugar seguro. La puerta deja pasar de uno en uno.
- a Revisás si de verdad es seguro | Ni al final bajás la guardia. A lo mejor ya se te olvidó cómo descansar.
- b Entrás primero a ver qué hay | Ir adelante ya es costumbre. A los de atrás los contás después.
- c Detenés la puerta hasta que pasen todos | Siempre te ponés de último. Nadie te dijo que ese era tu lugar.
- d "Disculpe, ¿hay wifi?" | Pasa lo grave y volvés a lo de siempre. Demasiado rápido, dicen.
R a | Quien quedó de último | Les dije que compraran agua.
D Vos sobrevivís. Pasa un año y ahí estás, revisando la fecha de las latas. En la vida normal también cargás dos sombrillas y buscás la dirección desde un día antes. Dicen que te preocupás demasiado, pero cuando pasa algo todos se paran detrás de vos. Eso sí, los días buenos los disfrutás a medias, porque ya estás pensando en el próximo desastre.
B Aguantaste | 412 días
F Alguien con calma y sin miedo | Sos quien más miedo tiene. Por eso venías con todo listo.
S Ni la cólera te nubla la cabeza | Lo que llevaste "por si acaso" siempre termina haciendo falta
W Si cambian el plan, se te arruina el día | Lo que hizo otro, lo revisás otra vez
M No le digás "todo va a salir bien". Decile "entonces hagamos esto".
A b | Esa persona abre camino y vos recogés la mochila que dejó botada. Gran equipo.
C d | Vos repartiste la comida para tres días. Esa persona se la acabó la primera noche.
R b | Leyenda de los primeros días | ¡Síganme! ¿Y dónde estamos?
D Vivís 63 días y después te hacen una canción. Fuiste vos quien salvó a todos el primer día, y también vos quien salió corriendo sin ver el mapa. En la vida normal te cuesta esperar: empezás, y si está mal lo arreglás en el camino. Muchas cosas existen gracias a que vos empezaste. Un día preguntá quién se quedó a terminarlas.
B Aguantaste | 63 días
F Alguien valiente y sin complicaciones | Lo que más miedo te da es quedarte quieto. Por eso no parás.
S Te movés cuando todos se congelan | Te caés y te levantás rápido
W Botás el instructivo y después lo buscás | No te das cuenta de que los de atrás ya no pueden
M No la detengás. Decile "treinta segundos y nos vamos". Treinta sí te los da.
A a | Todo lo que no viste, esa persona lo vio. Así 63 días se vuelven 412.
C c | Vos ya cruzaste el puente, y esa persona sigue curando un pajarito.
R c | Quien detuvo la puerta | Pasen ustedes. Yo estoy bien.
D El día 118 llegás tarde por dejar pasar a los demás. Pero la mitad de los que están adentro están vivos por vos. En la vida normal detenés el elevador para todos, ya no cabés y te vas por las gradas. No es solo que tengás buen corazón. Es que no podés estar en paz si falta alguien.
B Aguantaste | 118 días
F Alguien bueno que se sacrifica | Te acordás exactamente de las veces que no te dieron las gracias. Hasta las has contado.
S Hacés equipo con gente que acaba de conocerse | Te das cuenta antes que nadie de quién ya no puede
W Lo que te pesa lo contás cuando ya pasó | Le seguís dando vueltas a la única persona que no pudiste ayudar
M Empujala: "ya te toca a vos". Si solo se lo decís, no entra.
A d | Cuando te ponés serio todo, esa persona te hace reír. Así llegaste al día 118.
C b | Esa persona grita que corran, y vos seguís contando a ver si están todos.
R d | Nadie sabe cómo sigue aquí | ¿Ah? ¿Ya se acabó?
D Nadie se lo explica, pero vivís 300 días. No peleaste, no tenías plan y una vez dormiste la siesta a la par de un zombi. En la vida normal, cuando todos corren vos estás en paz, y las cosas se arreglan solas. Creen que no pensás en nada, y la verdad es que no gastás fuerzas en lo que no podés cambiar. A veces tampoco en lo que sí, y ahí está el clavo.
B Aguantaste | 300 días
F Alguien con pereza y con suerte | Sí te preocupás. Pero si lo decís en serio se vuelve real, así que lo hacés chiste.
S Cuando estás vos, los demás respiran | Sabés ahorrar energía. Hasta de más
W Tus "después lo hago" ya necesitan su propio cuarto | Cuando toca hablar en serio, ofrecés galletas
M Dale una sola tarea y con hora. Te vas a sorprender.
A c | Esa persona te guarda comida y vos la hacés reír. Ninguno se muere.
C a | Que sigás vivo es lo que más cólera le da.

## casa
T Llueve de noche y hay una casa abierta | Está abierto. ¿Entrás o no? | Cómo abrís tu corazón
I La casa del cuento sos vos por dentro. Entrás a refugiarte de la lluvia, y lo que hacés ahí muestra cómo confiás y cómo te acercás a alguien. No busqués la respuesta correcta: escogé lo que harías de verdad.
Q Se vino el agua. Ves una casa con luz y la puerta medio abierta.
- a "¿Buenas?", y ya estás adentro | Una puerta abierta, para vos, es una invitación. Con la gente también pensás bien primero.
- b Primero te asomás por la ventana | Antes de querer a alguien lo observás un buen rato. El otro ni se entera.
- c Levantás la maceta que se cayó en la entrada | Tu manera de saludar es hacer algo por el otro.
- d Te quedás bajo el techito. Aquí está bien | Te acercás lo necesario. Si te da curiosidad lo de adentro, no se te nota.
Q No hay nadie. En la mesa hay dos platos de caldo, todavía humeando.
- a Te sentás y probás. Si se enfría, qué desperdicio | Recibís el cariño sin sospechar. Saber recibir también es un talento.
- b Lo olés, ves debajo del plato y no comés | Para vos, si alguien es amable sin motivo, hay motivo.
- c Tapás un plato, para cuando venga el dueño | Pensás hasta en quien no está. Por eso se te olvida tu plato.
- d Tenés hambre, pero "así estoy bien" | No te gusta deberle a nadie. Te quedás a la distancia donde no se debe nada.
Q En la pared hay una foto de familia. ¿Qué ves primero?
- a Todos se están riendo. Ha de ser una casa alegre | De la gente te llega primero el ambiente. Tu primera impresión dura mucho.
- b A uno le taparon la cara. ¿Quién será? | Oís lo que no te dicen. Lo que el otro calla es lo que más se te nota.
- c Está torcida. La enderezás | A quien querés le querés enderezar algo. Nadie te lo ha pedido.
- d La ventana de la foto no es la de este cuarto | Antes de encariñarte revisás que todo cuadre.
Q Arriba se oyen pasos. Alguien baja despacio.
- a "¡Buenas noches! ¡Es que está lloviendo!" | No aguantás un silencio incómodo. Primero das la mano y después ves.
- b Aguantás la respiración y contás los pasos | Cuando algo va a cambiar con alguien, te quedás callando. No es frialdad, es atención.
- c Le jalás una silla para que se siente | Con nervios atendés más. Si no te sentás, es que estás temblando.
- d Contás cuántos pasos hay a la puerta | Hasta en lo bueno calculás el final. Es costumbre de quien ya salió con golpes.
Q Una abuelita te sonríe: "Tanto que te esperé."
- a "¿A mí? ¿Por qué? ¡Cuénteme todo!" | Te dicen que sos especial y se te abren todas las puertas. Es tu punto débil y tu encanto.
- b "¿Y usted cómo me conoce?" | Para acercarte necesitás que te expliquen. Con una buena razón, vas rápido.
- c "¿Me esperó mucho? Qué pena con usted" | Pedís perdón hasta por lo que no hiciste. Sentís lo del otro antes que lo tuyo.
- d "Creo que me está confundiendo" | Un halago lo devolvés antes de recibirlo. Creértelo y que no fuera te daría vergüenza.
Q Te da una llave: "Solo podés abrir un cuarto."
- a Donde se oye música | Te vas para donde hay alegría. Quien te hace reír ya ganó.
- b Donde dice "No abrir" | Te atrae la gente que esconde algo. Lo sabés, y vas igual.
- c Donde parece que alguien llora | No podés pasar de largo si alguien sufre. A lo mejor algún amor te empezó así.
- d Ninguno. Te guardás la llave | Con saber que podés abrir te basta. El problema es que el otro no sabe que la tenés.
Q Ya no llueve. En la puerta te pregunta: "¿Vas a volver?"
- a "¿Mañana puedo traer a mis amigos?" | Lo bueno lo compartís de una vez. Metés gente a tu mundo bien rápido.
- b "Lo voy a pensar." Ya sabés qué día venís | Lo decidiste, pero no lo decís. El otro cree que no te interesa.
- c "Tiene una gotera. Vengo a arreglársela" | Buscás un favor como excusa para regresar. Así decís te quiero.
- d Le decís adiós con la mano. Volteaste una vez | Te sabés ir, pero siempre volteás una vez. En esa vez está todo.
R a | Quien abre de una vez | ¡Qué va a pasar! Se ve buena gente.
D Vos empezás confiando. No juntás pruebas para creerle a alguien: le creés, y si te falla, ahí llorás y te enojás. Por eso te han dolido más cosas que a otros, pero nunca te falta gente. Tu especialidad es contar un secreto el primer día y después pensar "¿y yo por qué le conté eso?" Fue ese día cuando le empezaste a caer bien.
F Alguien que quiere a cualquiera bien rápido | Le abrís a todos, pero hasta el fondo han llegado muy pocos. Y ellos no saben que son especiales.
S En tres minutos alguien ya se siente en confianza con vos | Sabés decir "me gustás" de primero
W Ves algo raro y decís "ha de ser idea mía" | Si el otro no se abre tan rápido como vos, creés que le caés mal
M Si te vas a tardar en contestarle, avisale. Aguanta todo menos el silencio.
A c | Vos abrís la puerta y esa persona les sirve agua a los que entran.
C d | Vos decís "¡pasá!" y esa persona sigue desamarrándose los zapatos. Ya va un mes.
R b | Quien ve por la ventana | Dejame ver un poquito más y te digo.
D Antes de dar el corazón, leés a la persona. Cuándo cambia de tono, cómo trata al mesero, si lo de hoy cuadra con lo de la otra vez. El otro cree que solo salieron a comer, y en realidad fue una entrevista. Pero quien pasa ya no tiene dudas tuyas. Cuando decidís confiar, no te mueve lo que digan los demás.
F Alguien desconfiado que pone distancia | Tenés más ganas de confiar que nadie. Mirás tanto porque no querés equivocarte.
S Las mentiras te huelen | La gente que escogés casi siempre se queda
W Ya pasó la prueba y no le avisás. El otro sigue en entrevista | Con una pista chiquita te armás una novela entera
M No le escondás nada, contaselo de una vez. Hasta lo malo. Lo que no perdona es enterarse después.
A d | Los dos van despacio. Nadie apura a nadie, y son los que llegan más lejos.
C a | Esa persona contó todo el primer día, y a vos justo eso te pareció raro.
R c | Quien se va a la cocina | ¿Ya comiste?
D En vez de decir te quiero, hacés algo. Llevás el cargador, comprás la medicina, te acordás de lo que el otro dijo de pasada y aparecés con eso. Mientras más ocupado se te ve, más querés a esa persona. Tu problema es recibir. Si alguien quiere hacer algo por vos, te parás de un brinco: "¡Dejá, yo lo hago!"
F Alguien como una mamá, que hace todo por todos | A veces quisieras no hacer nada, a ver si igual te quieren.
S Sabés qué hace falta sin que te lo digan | Cuando estás vos, la casa se siente casa
W Das, das y das hasta que explotás: "¿y yo qué?" | Te enamorás de quien está sufriendo porque lo querés arreglar
M Decile que se siente. Y lavá los platos, pero de verdad, no solo ofrecido.
A a | Esa persona sí sabe recibir y da las gracias en voz alta. Con eso vivís un mes.
C b | Vos le ayudaste, y esa persona está investigando por qué.
R d | No se quita los zapatos | Es que ya casi me voy.
D Ya estás adentro, pero dejás todo listo para irte. Si sale el tema de "¿y nosotros qué somos?", te da sed y vas por agua. No es que no querás. Mientras más te gusta alguien, más cuidado tenés. Por eso la gente cree que te vas a ir en cualquier momento, y la verdad es que cuando te quedás, no hay quien te mueva.
F Alguien sin apego, listo para irse | Ya lo decidiste todo por dentro, y hacés chistes para que no te cachen.
S No amarrás a nadie. Con vos se respira bien | Podés con lo tuyo sin apoyarte en nadie
W En el momento más bonito salís con un chiste | Te animás a decirlo cuando el otro ya se cansó de esperar
M No la detengás, dejale la puerta abierta. Si sabe que puede salir, no se va.
A b | No se hacen preguntas. Al año ya están viviendo juntos.
C c | Esa persona te compró un cepillo de dientes, y por ese cepillo no dormiste.

## mesa
T En este café, ¿dónde te sentás? | Con ver tu mesa ya te sabemos la vida. | Tu distancia con la gente
I La mesa que uno escoge dice qué tan cerca le gusta tener a la gente. Es una sola pregunta. No lo pensés mucho: escogé la mesa a donde se te van los pies.
Q Es la primera vez que venís a este café. Está medio lleno. ¿Para dónde agarrás?
- a La mesa grande del centro
- b La esquina, con la espalda contra la pared
- c El banquito de la ventana, para una persona
- d La barra, frente a quien atiende
R a | En el mero centro | ¿Me puedo sentar aquí?
D Quien escoge una mesa abierta por los cuatro lados no le tiene miedo a que lo vean. Para vos las voces no son ruido, son música de fondo. A solas se te baja la energía, y entre la gente hasta pensás mejor. Eso sí, como siempre estás en el centro, a veces se te olvida que a quien está en la esquina le podés resultar demasiado.
F Alguien que se siente bien en cualquier lado | Si el café está vacío, te vas a otro. Con tanto silencio se piensan demasiadas cosas.
M Si le vas a cancelar, ponele otra fecha de una vez. Lo que más odia es el "ahí nos vemos".
A d | Esa persona se hace amiga de quien atiende, y vos de todos los clientes.
C b | Tu "¡vénganse para acá!" fue su pesadilla del día.
R b | Quien dirige desde la esquina | Desde aquí se ve todo.
D Con la espalda cubierta uno se relaja. Apenas entrás, ves dónde está la puerta y quiénes están. No es timidez, es que primero querés entender el lugar. Cuando ya lo tenés claro, la pasás mejor que nadie. Pero si te llevan a algo sin explicarte, a los diez minutos ya te cansaste.
F Alguien callado que no se está divirtiendo | Por dentro ya les pusiste apodo a todos. Si los oyeran, se caen.
M Avisale quién más va a llegar. Un invitado sorpresa no es un regalo.
A c | El mismo café, otra mesa, y platican por mensaje. Perfecto.
C a | Llegó con tres personas más a tu mesa.
R c | Isla con vista a la calle | Ay, no te vi. ¿Hace cuánto llegaste?
D En la ventana uno puede estar entre la gente y a solas al mismo tiempo. No es que te caiga mal la gente: querés decidir vos cuándo entrar y cuándo salir. Aunque estés con alguien, tu cabeza sale seguido a dar una vuelta, y casi todas tus buenas ideas vienen de ahí. Por eso los demás te preguntan dos veces si los estás oyendo.
F Alguien que vive en su propio mundo | Te gusta bastante que alguien se siente a la par sin hablar. Lo importante es sin hablar.
M Si no contesta, tocale el hombro. No te ignoró, andaba lejos.
A b | Cada quien en su lugar, viendo lo mismo. Después lo platican y se mueren de risa.
C d | Vos ves por la ventana, y esa persona te pregunta qué estás viendo. Va por la tercera vez.
R d | Cliente de toda la vida | Lo de siempre, por favor. Es mi primera vez aquí.
D En la barra no se habla con todos, se habla con una persona. No te interesa conocer a medio mundo, te interesa encontrar a alguien con quien hacer clic. Y lo encontrás rápido: a la media hora ya te atienden como cliente de años. A cambio, si ves que tu persona se lleva mejor con otro, no pensás en otra cosa en todo el día.
F Alguien que se lleva bien con todos | Tenés trescientos contactos, y para llorar llamás a dos.
M Acordate de su nombre. Con que se lo digás, ya es de los tuyos.
A a | Vos llevás a uno y esa persona a diez. Se arma la fiesta.
C c | Cada vez que le hablás, se pone el otro audífono.

## bosque
T Algo no te deja pasar en el bosque | ¿Te da miedo? Pues eso es tu estrés. | Cómo aguantás el estrés
I El animal que te cierra el paso es lo que te está pesando en estos días. Según cuál se te viene a la mente, se ve cómo aguantás el estrés. Es una sola pregunta: escogé lo primero que viste.
Q Vas por el bosque a solas y hay algo en el camino. ¿Qué es?
- a Un oso enorme. Te está viendo directo
- b Una culebra. Solo se oye entre el monte
- c Un perrito perdido. Te viene siguiendo
- d Un montón de monos. Quieren tu mochila
R a | De frente | Va, vení pues.
D Quien ve un oso sabe exactamente de qué tamaño es su problema. Para vos el estrés es una sola cosa, grande y clara: el examen, el dinero, esa persona. No le huís, le hacés frente, pero hasta que se acabe no podés hacer nada más. Mientras tanto la ropa sucia ya parece volcán. Y cuando por fin termina, te enfermás un día. No es debilidad: es que llevabas semanas sin respirar.
F Alguien fuerte que no se dobla | Dormís con los dientes apretados y amanecés con la quijada adolorida.
M No le llevés soluciones, llevale comida. Cuando está peleando se le olvida comer.
A c | Mientras vos ves al oso, esa persona se acuerda de tu agua.
C b | Vos querés hablarlo ya, y esa persona todavía no dice si hay algo que hablar.
R b | Quien oyó algo | Esperate, ¿oíste eso?
D La culebra no se ve, solo se oye. A vos no te cansa lo que pasó, te cansa lo que puede pasar. Con un "¿podemos hablar?" ya te imaginaste doce tragedias, y once nunca pasan. Pero cuando pasa algo de verdad, te da una calma rara. Claro, si ya lo habías vivido todo en la cabeza.
F Alguien nervioso que se preocupa de más | Cuando todos salen corriendo, vos sos quien saca las curitas y la linterna.
M No le mandés solo "tenemos que hablar". Escribile una línea más y decile de qué.
A a | Vos lo oís y esa persona se pone enfrente. Entre los dos salen del bosque.
C d | Te dijo "¡qué va a pasar!" riéndose. Eso te asustó más que la culebra.
R c | Con carga ajena | ¿Venís solito? Seguime.
D Lo que te cerró el paso es justo alguien que necesita ayuda. La mitad de tu estrés es de otras personas. No sabés decir que no, y hasta cargás con lo que nadie te pidió. En tus peores días cuidás más a los demás, porque así no tenés que ver lo tuyo. Vas a dejar al perrito a su casa, regresás a las once de la noche, y tu pendiente sigue ahí, esperándote.
F Alguien generoso y con tiempo para todos | Alguna vez, en el carro y sin nadie, gritaste "¡déjenme en paz!"
M Preguntale "¿y vos cómo estás?" dos veces. La primera respuesta es mentira.
A a | Esa persona dice "no se puede" por vos. Eso no se compra con nada.
C d | Esa persona hace el desorden y vos lo recogés. Ni cuenta se da.
R d | Risa nerviosa | Ja, ja, ya nos llevó. En serio, ya nos llevó.
D Los monos no son grandes, pero son un montón. Tu estrés no es una tragedia, son treinta cositas al mismo tiempo: contestar, el recibo, la ropa que se quedó en la lavadora, la batería al 3%. Vos lo aguantás haciendo chistes, y como das risa, todos creen que estás bien. Tus días malos de verdad son cuando no hacés ninguno. Quien te quiere ya lo sabe.
F Alguien que siempre está de buenas | En tu lista de pendientes anotás cosas que ya hiciste, solo para tacharlas.
M Quitale una sola cosa, la más chiquita. Lo demás se le va destrabando.
A b | Esa persona se preocupa antes y vos hacés el chiste después. Así sale el día.
C a | Esa persona quiere ir de una en una, y vos ya abriste la treinta y uno.
`;
export const presenta = `
tarde | Cómo cumplís tus citas | La hora de salir de la casa saca la verdad. Desde alistarte hasta la excusa y la llegada, siete momentos muestran qué hacés cuando alguien te está esperando.
familia | Tu lugar en la familia | En todo grupo de familia hay papeles que nunca faltan. Según cuándo hablás y cuándo solo leés, sale el que te tocó a vos.
toxico | Tu mala costumbre en el amor | En el amor, todos nos ponemos raros con algo. Vemos qué hacés con los mensajes, las fotos viejas y los celos.
amor | Cómo demostrás cariño | El cariño se nota primero en lo que uno hace y después en lo que dice. Vemos cómo se te sale a vos.
vida | Qué género es tu vida hoy | El mismo día, para unos es comedia y para otros es suspenso. Vemos qué clase de historia estás viviendo.
espantos | Quién sos cuando hay miedo | Cuando se oye algo raro en la oscuridad, no da tiempo de fingir. Lo que hacés ahí se parece mucho a quien sos.
boda | Tu papel en las reuniones | En toda boda cada quien termina haciendo lo suyo. Entre la comida, el baile y las fotos, vemos dónde estás vos.
pisto | Qué hacés con el pisto | El día de pago y el día antes sos dos personas distintas. Vemos qué hacés cuando hay y cuando no hay.
buenagente | Qué tan buena gente sos | No siempre hacemos lo mismo cuando nos ven y cuando no. Vemos de dónde te sale lo amable.
dicen | Qué dicen cuando no estás | Cuando te levantás de la mesa, tus amigos siempre dicen algo. Con lo que hacés a diario, lo adivinamos.
ex | Vos después de terminar | Cómo termina alguien dice mucho de quién es. Vemos qué hacés con los mensajes, los recuerdos y la gente nueva.
senora | Tu edad por dentro | Una cosa dice tu documento y otra dicen tus rodillas. Empezamos por el ruido que hacés al levantarte del sillón.
`;
