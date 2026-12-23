// Novela por entregas, original. Una entrega por día: título, texto, pregunta y dos corazonadas.
const lista = t => t.trim().split('\n').map(l => { const [titulo, texto, pregunta, ...op] = l.split('|').map(x => x.trim()); return { titulo, texto, pregunta, op }; });
// El bordado que acompaña cada capítulo.
export const ESTAMPAS = ['margaritas', 'geranio', 'taza', 'pez', 'gato', 'gato', 'mariposa', 'olla', 'gallina', 'gato', 'limonero', 'casaMaiz', 'cipres', 'sol', 'geranio', 'sol', 'luna', 'taza', 'tulipanes', 'corazon',
  'zapato', 'sol', 'zapato', 'gato', 'mariposa', 'zapato', 'loro', 'ropa', 'zapato', 'sol', 'sobre', 'sobre', 'luna', 'pez', 'zapato', 'casaMaiz', 'taza', 'zapato', 'olla', 'gato'];
export const NOVELA = {
es: lista(`
Flores en la puerta|Doña Meche abrió la puerta para barrer y encontró un ramo de margaritas. Sin tarjeta. Miró a la izquierda, miró a la derecha. Solo estaba Canelo, su gato, con cara de saberlo todo.|¿Quién las dejó?|Un enamorado|Se equivocaron de casa
El del sombrero|Hoy hubo otro ramo. Doña Meche fue a preguntar a la floristería. «Las compró alguien de sombrero», le dijeron. Gran ayuda: en esta cuadra usan sombrero todos los señores, y también la maestra Lola.|¿Cómo está doña Meche?|Contenta|Furiosa
La vigilia|A las cinco de la mañana, doña Meche se escondió detrás de la cortina con su café. A las cinco y diez ya roncaba. Al despertar había flores nuevas en la puerta. Y su taza estaba lavada.|¿Quién lavó la taza?|El de las flores|Ella, dormida
Canelo no aparece|Hoy no hubo flores, pero nadie lo notó: Canelo no llegó a desayunar. Doña Meche lo llamó por toda la cuadra. En la pescadería juran que ellos no saben nada. Lo juraron dos veces.|¿Dónde está el gato?|En la pescadería|En otra casa
El listón azul|Canelo volvió al mediodía, más gordo y con un listón azul en el cuello. El nudo estaba tan bien hecho que doña Meche tardó un rato en deshacerlo. «Este gato tiene otra familia», dijo, muy ofendida.|¿Quién le puso el listón?|Unos niños|El de las flores
Correo con bigotes|Doña Meche amarró un papelito al listón: «¿De quién es este gato?». Canelo salió por la ventana y regresó antes de la cena. El papelito traía respuesta: «De los dos».|¿Debe contestar ella?|Claro que sí|Mejor no
Boleros y remolacha|Ya van seis cartas por gato. Doña Meche sabe tres cosas del misterioso: le gustan los boleros, se levanta temprano y no soporta la remolacha. «Lo voy a encontrar por la remolacha», dijo.|¿De quién sospecha usted?|Don Beto, el zapatero|Don Chepe, el panadero
La sopa|Doña Meche repartió sopa de remolacha en toda la cuadra. Don Beto se comió dos platos. Don Chepe dijo que era alérgico. El doctor vio la olla y se acordó de una emergencia.|¿Quién escondía algo?|El panadero|El doctor
Las apuestas|En la barbería hay un pizarrón con los nombres de los sospechosos. Se apuesta con pan dulce. Va ganando el doctor por ocho conchas. Alguien apostó doce a que es el cura.|¿Usted a quién le apuesta?|Al doctor|A otro que nadie dice
Huelga de gato|Canelo se sentó en la puerta y no quiso llevar la carta. Quería sardina. Mientras negociaban, el viento se llevó el papel hasta el patio de la maestra Lola. Y la maestra lee todo lo que le cae.|¿Guardará el secreto?|Sí, es discreta|Ya lo sabe media cuadra
La letra|La maestra Lola llegó muy seria. «No le conté a nadie. Solo a cuatro.» Y puso el dedo en el papel: «Yo conozco esta letra. Es la misma del rótulo que dice Cerrado por siesta».|¿Dónde está ese rótulo?|En la zapatería|En la panadería
Los lentes de don Beto|¡El rótulo es de la zapatería! Doña Meche entró sin tocar. Don Beto levantó las manos: «Yo no fui. Se me quebraron los lentes. Ese rótulo me lo escribió otra persona».|¿Quién se lo escribió?|Alguien de su familia|Un cliente
El hermano|«Lo escribió mi hermano Julián», dijo don Beto. «Volvió hace un mes, después de cuarenta años lejos. Vive aquí atrás. No sale mucho. Dice que le da pena.» Doña Meche tuvo que sentarse.|¿Ella conocía a Julián?|Sí, y muy bien|No, para nada
La noche de la feria|Hace cuarenta años, en la feria, un muchacho sacó a bailar a Meche. Llovió, todos corrieron y ellos siguieron bailando. Al día siguiente él se fue a trabajar lejos. Nunca escribió. Se llamaba Julián.|¿Usted lo perdonaría?|Con el tiempo|Primero, que explique
Veinte ramos|«¡Cuarenta años, y me manda margaritas!» Doña Meche juntó todas las flores y las dejó frente a la puerta de Julián. Eran tantas que él no pudo salir. Canelo se quedó en medio, sin saber a quién maullarle.|¿Qué hará Julián?|Irse otra vez|Insistir
El radio|Hoy no hubo flores. En la puerta había un radio viejo, limpio y arreglado. Doña Meche lo reconoció: era el suyo. Aquella noche él prometió componérselo. Lo prendió. Sonaba un bolero.|¿Qué hará ella?|Apagarlo|Subirle el volumen
La cocina|Doña Meche bailó sola en la cocina, con la escoba. Bailó el bolero entero. Cuando terminó, oyó aplausos: había dejado la cortina abierta y estaba toda la cuadra en la ventana.|¿Cómo reaccionó?|Hizo una reverencia|Cerró de un golpe
Pan quemado|Lo invitó a tomar café. De los nervios, se le quemó el pan. Julián llegó peinado, con sombrero y con un paraguas enorme. No había ni una nube. «Por si acaso», dijo él. «Aquella vez no traía.»|¿Se comió el pan quemado?|Todito|Se lo dio al gato
Otra vez la feria|Hoy empezó la feria. Tocaron el mismo bolero. Julián estiró la mano y en ese momento cayó la primera gota. Todos corrieron. Doña Meche miró el paraguas y miró a Julián.|¿Abrieron el paraguas?|Sí, para los dos|No, bailaron mojados
La puertita|Bailaron mojados, con el paraguas cerrado. Hoy Canelo tiene una puertita entre las dos casas y come dos veces en cada una. Y don Beto, al abrir la zapatería, encontró un solo zapato rojo con una nota: «Volveré por él el jueves».|¿De quién es el zapato?|De una desconocida|De alguien de la cuadra
El jueves|Llegó el jueves. Don Beto lustró el zapato rojo hasta verse la cara en él. Abrió temprano, cerró tarde y se peinó dos veces. No vino nadie. Solo Canelo, que no usa zapatos.|¿Por qué no vino?|Le dio pena|Se le olvidó
La plantilla|Don Beto revisó el zapato por dentro. Debajo de la plantilla había un boleto viejo, doblado en cuatro. Casi no se leía. Solo una palabra: «Circo».|¿De quién sería?|De una bailarina|De una payasa
Se busca pie|La maestra Lola propuso probarlo, como en el cuento. Todas las señoras de la cuadra hicieron fila. A ninguna le quedó. Don Chepe también quiso probar, «para descartar», y hubo que sacárselo con jabón.|¿A quién le quedará?|A alguien que ya conocemos|A alguien de lejos
Migas|Canelo se durmió dentro del zapato y amaneció lamiéndolo. Doña Meche miró de cerca: había migas de pan dulce. Y pan dulce, en esta cuadra, solo hace don Chepe.|¿Qué sabe don Chepe?|Más de lo que dice|Nada, el pobre
La clienta|Don Chepe confesó: una señora de lentes oscuros le compra dos panes todos los días. Paga exacto, no da su nombre y pregunta por la cuadra. «¿Y qué le contaste?», dijo doña Meche. «Todo», dijo don Chepe.|¿Qué buscará la señora?|A una persona|Un secreto
En la vitrina|Don Beto puso el zapato en la vitrina, sobre un cojín, con un rótulo: «Se busca dueña». Salió en el periódico. Bueno, en el de la escuela, página cuatro.|¿Funcionará?|Sí, vendrá pronto|Vendrá la persona equivocada
Once dueñas|Vinieron once señoras a reclamarlo. Don Beto les hizo una sola pregunta: «¿De qué color son las cintas?». Contestaron que rojas, que blancas, que negras. El zapato no tiene cintas.|¿Quién hizo mejor teatro?|La que llegó con un pie descalzo|La que lloró
La costura|Julián tomó el zapato, vio la costura y se puso pálido. «Beto, mirá bien. Doble puntada y nudo por dentro. Así solo cosía una persona». Los dos hermanos se quitaron el sombrero.|¿Quién hizo el zapato?|El padre de ellos|Un viejo rival
Un solo par|El papá de don Beto y Julián hizo miles de zapatos, todos negros o cafés. Rojos, un solo par en su vida. Fueron para la hija menor, Amparo. Doña Meche preguntó: «¿Cuál hija menor?». Nadie contestó.|¿Qué pasó con Amparo?|Se fue lejos|Se pelearon
La hermana|Amparo se fue con un circo a los diecisiete, con los zapatos rojos puestos. El papá dijo que ya no se hablaría de ella, y no se habló. Han pasado más de cuarenta años.|¿A quién le hizo más falta?|A Beto|A Julián
La carta del cajón|Don Beto abrió un cajón que nunca abre. Había una carta de Amparo. Llegó hace treinta años. «Nunca la leí», dijo. «Me dio miedo.» Doña Meche lo regañó dos horas, con un descanso para el café.|¿Qué dirá la carta?|Que los perdona|Que pide perdón
Treinta años después|La abrieron en la mesa de la cocina. Decía: «Si algún día me quieren de vuelta, pongan un zapato rojo en la vitrina. Yo sabré». Todos voltearon a ver. El zapato llevaba ahí una semana.|¿Ella ya lo vio?|Claro que sí|Todavía no
Tocan a la puerta|Esa noche dejaron la luz prendida. A las ocho tocaron. Don Beto corrió, tropezó con Canelo y abrió de golpe. Era el muchacho del gas.|¿Qué hizo don Beto?|Lo abrazó igual|Le cerró la puerta
Lo juraron dos veces|Doña Meche no podía dormir. De pronto se sentó: «¡La pescadería!». Cuando se perdió Canelo, juraron dos veces que no sabían nada. Nadie jura dos veces si no esconde algo.|¿Qué esconden ahí?|A una inquilina|El otro zapato
El cuarto de arriba|En la pescadería se rindieron. Hace dos meses le alquilan el cuarto de arriba a una señora de lentes oscuros. Pidió que no dijeran nada. Y en la ventana, secándose al sol, estaba el otro zapato rojo.|¿Quién sube primero?|Don Beto|Canelo
La grada|Don Beto subió la grada tres veces y tres veces la bajó. A la cuarta se abrió la puerta de arriba. «¿Vas a subir, Beto, o estás midiendo la grada?» Tenía la misma voz.|¿Qué le contestó él?|Nada, lloró|«Está floja»
Un vaso en la pared|Los tres hermanos hablaron toda la noche. Doña Meche puso un vaso en la pared para oír mejor, por si necesitaban algo. No oyó nada. Canelo entró, salió y no quiso contar.|¿De qué hablaron más?|Del papá|Del circo
El rechinido|Amparo se puso los dos zapatos rojos. Al caminar, el izquierdo rechinó. «Así ha sonado siempre», dijo ella. Don Beto sacó el martillo. Le tomó un minuto. Había esperado cuarenta años.|¿Por qué dejó solo uno?|Para probarlos|Para tener que volver
La fiesta|Hubo fiesta en la cuadra. Doña Meche hizo sopa de remolacha y Julián se la tomó sin respirar. Don Chepe pidió tres platos. «¿Y la alergia?», le dijeron. Se quedó con la cuchara en el aire.|¿Qué inventó don Chepe?|Que se curó ayer|Que era otra remolacha
Cerrado por siesta|Hoy la cuadra amaneció callada. En la zapatería, en la panadería y hasta en la pescadería colgaba el mismo rótulo: «Cerrado por siesta». Canelo revisó puerta por puerta y, cuando vio que no faltaba nadie, se durmió también.|¿Qué hará usted ahora?|Una siesta|Un cafecito
`),
en: lista(`
Flowers at the door|Miss Mabel opened her door to sweep and found a bunch of daisies. No card. She looked left, she looked right. There was only Biscuit, her cat, wearing the face of someone who knows everything.|Who left them?|An admirer|They got the wrong house
The one in the hat|Another bunch today. Miss Mabel went to ask at the flower shop. "Somebody in a hat," they told her. A great help: every man on this street wears a hat, and so does Lola, the schoolteacher.|How does Miss Mabel feel?|Delighted|Furious
The lookout|At five in the morning Miss Mabel hid behind the curtain with her coffee. By ten past five she was snoring. When she woke there were fresh flowers at the door. And her cup had been washed.|Who washed the cup?|The flower person|She did, asleep
Where is Biscuit?|No flowers today, but nobody noticed: Biscuit didn't come home for breakfast. Miss Mabel called him up and down the street. At the fish shop they swear they know nothing. They swore it twice.|Where is the cat?|At the fish shop|In another house
The blue ribbon|Biscuit came back at noon, fatter, with a blue ribbon around his neck. The knot was so well tied it took Miss Mabel a while to undo it. "This cat has another family," she said, deeply offended.|Who tied the ribbon?|Some children|The flower person
Mail with whiskers|Miss Mabel tied a note to the ribbon: "Whose cat is this?" Biscuit went out the window and was back before supper. The note had an answer on it: "Ours."|Should she write back?|Of course|Better not
Slow songs and beets|That makes six letters by cat. Miss Mabel knows three things about the stranger: he likes slow songs, he gets up early, and he can't stand beets. "I'll find him by the beets," she said.|Who do you suspect?|Walter, the shoe repairman|Joe, the baker
The soup|Miss Mabel took beet soup to the whole street. Walter ate two bowls. Joe said he was allergic. The doctor saw the pot and remembered an emergency.|Who was hiding something?|The baker|The doctor
Placing bets|There is a chalkboard at the barber shop with the names of the suspects. Bets are placed in doughnuts. The doctor leads by eight. Somebody put a dozen on the minister.|Who gets your doughnut?|The doctor|Someone nobody mentions
The cat goes on strike|Biscuit sat down at the door and would not carry the letter. He wanted a sardine. While they were negotiating, the wind took the note into Lola's yard. And Lola reads everything that lands there.|Will she keep the secret?|Yes, she's discreet|Half the street knows
The handwriting|Lola arrived looking serious. "I didn't tell anyone. Only four people." She put a finger on the note. "I know this handwriting. It's the same as the sign that says Closed for a Nap."|Where is that sign?|At the shoe repair|At the bakery
Walter's glasses|The sign is at the shoe repair! Miss Mabel walked in without knocking. Walter put up his hands. "It wasn't me. I broke my glasses. Somebody else wrote that sign for me."|Who wrote it?|Someone in his family|A customer
The brother|"My brother Henry wrote it," said Walter. "He came back a month ago, after forty years away. He lives out back. Doesn't go out much. Says he's embarrassed." Miss Mabel had to sit down.|Did she know Henry?|Yes, very well|Not at all
The night of the fair|Forty years ago, at the fair, a young man asked Mabel to dance. It rained, everyone ran, and the two of them kept dancing. The next day he left for a job far away. He never wrote. His name was Henry.|Would you forgive him?|In time|Let him explain first
Twenty bunches|"Forty years, and he sends me daisies!" Miss Mabel gathered up all the flowers and left them at Henry's door. There were so many he couldn't get out. Biscuit sat in the middle, not sure whom to meow at.|What will Henry do?|Leave again|Keep trying
The radio|No flowers today. At the door stood an old radio, cleaned and repaired. Miss Mabel knew it: it was hers. That night long ago he had promised to fix it. She switched it on. It was playing a slow song.|What will she do?|Turn it off|Turn it up
The kitchen|Miss Mabel danced alone in the kitchen with the broom. She danced the whole song. When it ended she heard clapping: she had left the curtain open and the entire street was at the window.|What did she do?|Took a bow|Slammed the shutters
Burnt toast|She asked him over for coffee. She was so nervous she burned the toast. Henry arrived with his hair combed, a hat, and an enormous umbrella. There wasn't a cloud. "Just in case," he said. "Last time I didn't have one."|Did he eat the burnt toast?|Every crumb|He slipped it to the cat
The fair again|The fair opened today. They played the same song. Henry held out his hand, and just then the first drop fell. Everyone ran. Miss Mabel looked at the umbrella and looked at Henry.|Did they open the umbrella?|Yes, for two|No, they danced in the rain
The little door|They danced in the rain, umbrella shut. Now Biscuit has a little door between the two houses and eats twice in each. And Walter, opening his shop, found a single red shoe with a note: "I'll be back for it on Thursday."|Whose shoe is it?|A stranger's|Someone on the street
Thursday|Thursday came. Walter polished the red shoe until he could see his face in it. He opened early, closed late, and combed his hair twice. Nobody came. Only Biscuit, who doesn't wear shoes.|Why didn't she come?|She felt shy|She forgot
The insole|Walter looked inside the shoe. Under the insole there was an old ticket, folded in four. You could hardly read it. Just one word: "Circus."|Whose could it be?|A dancer's|A clown's
Looking for a foot|Lola suggested trying it on, like in the fairy tale. Every lady on the street lined up. It fit no one. Joe the baker tried it too, "just to rule me out," and they needed soap to get it off.|Who will it fit?|Someone we know|Someone from far away
Crumbs|Biscuit fell asleep in the shoe and woke up licking it. Miss Mabel looked closer: cinnamon roll crumbs. And on this street only Joe makes cinnamon rolls.|What does Joe know?|More than he says|Nothing, poor man
The customer|Joe confessed. A lady in dark glasses buys two rolls every day. She pays exact change, gives no name, and asks about the street. "And what did you tell her?" said Miss Mabel. "Everything," said Joe.|What is the lady after?|A person|A secret
In the window|Walter put the shoe in his window, on a cushion, with a sign: "Owner wanted." It made the newspaper. Well, the school newspaper, page four.|Will it work?|Yes, she'll come soon|The wrong person will come
Eleven owners|Eleven ladies came to claim it. Walter asked them just one question: "What color are the laces?" They said red, white, and black. The shoe has no laces.|Who put on the best show?|The one with one bare foot|The one who cried
The stitching|Henry picked up the shoe, saw the stitching, and went pale. "Walter, look close. Double stitch, knot on the inside. Only one person ever sewed like that." The two brothers took off their hats.|Who made the shoe?|Their father|An old rival
Only one pair|Walter and Henry's father made thousands of shoes, all black or brown. Red, only one pair in his life. They were for his youngest, Rosie. "What youngest?" said Miss Mabel. Nobody answered.|What happened to Rosie?|She went far away|They quarreled
The sister|Rosie left with a circus at seventeen, wearing the red shoes. Their father said she was not to be spoken of, and she wasn't. That was more than forty years ago.|Who missed her more?|Walter|Henry
The letter in the drawer|Walter opened a drawer he never opens. There was a letter from Rosie. It came thirty years ago. "I never read it," he said. "I was afraid to." Miss Mabel scolded him for two hours, with a break for coffee.|What does it say?|That she forgives them|That she's sorry
Thirty years late|They opened it at the kitchen table. It said: "If you ever want me back, put a red shoe in the window. I'll know." They all turned to look. The shoe had been there for a week.|Has she seen it?|Of course|Not yet
A knock|That night they left the light on. At eight there was a knock. Walter ran, tripped over Biscuit, and threw the door open. It was the pizza boy, wrong address.|What did Walter do?|Hugged him anyway|Shut the door
They swore it twice|Miss Mabel couldn't sleep. Suddenly she sat up. "The fish shop!" When Biscuit went missing, they swore twice that they knew nothing. Nobody swears twice unless they're hiding something.|What are they hiding?|A lodger|The other shoe
The room upstairs|At the fish shop they gave in. For two months they've rented the upstairs room to a lady in dark glasses. She asked them to keep quiet. And in the window, drying in the sun, was the other red shoe.|Who goes up first?|Walter|Biscuit
The stairs|Walter climbed the stairs three times, and three times he came back down. On the fourth, the door at the top opened. "Are you coming up, Walter, or measuring the stairs?" It was the same voice.|What did he answer?|Nothing, he cried|"This step's loose"
A glass to the wall|The brothers and their sister talked all night. Miss Mabel held a glass to the wall so she could hear better, in case they needed anything. She heard nothing. Biscuit went in, came out, and refused to talk.|What did they talk about most?|Their father|The circus
The squeak|Rosie put on both red shoes. When she walked, the left one squeaked. "It always has," she said. Walter got out his hammer. It took one minute. It had waited forty years.|Why did she leave only one?|To test them|So she'd have to come back
The party|There was a party on the street. Miss Mabel made beet soup, and Henry drank his without breathing. Joe asked for three bowls. "What about your allergy?" they said. His spoon stopped in midair.|What did Joe come up with?|It cleared up yesterday|These were different beets
Closed for a nap|This morning the street was quiet. At the shoe repair, the bakery, even the fish shop, hung the same sign: "Closed for a Nap." Biscuit checked door by door, and when he saw that no one was missing, he went to sleep too.|And what will you do now?|Take a nap|Have some coffee
`),
ko: lista(`
문 앞의 꽃|말순 씨가 마당을 쓸려고 문을 열었더니 들국화 한 다발이 놓여 있었습니다. 쪽지는 없었어요. 왼쪽을 보고 오른쪽을 봐도 고양이 누룽지뿐. 누룽지는 다 안다는 얼굴이었습니다.|누가 두고 갔을까요?|말순 씨를 좋아하는 사람|집을 잘못 찾은 사람
모자 쓴 사람|오늘도 꽃이 왔습니다. 말순 씨가 꽃집에 가서 물었지요. "모자 쓴 분이 사 갔어요." 참 도움이 됩니다. 이 골목 영감님들은 죄다 모자를 쓰고, 김 선생님도 모자를 쓰거든요.|말순 씨 기분은 어떨까요?|좋다|화가 났다
잠복근무|새벽 다섯 시, 말순 씨는 커피를 들고 커튼 뒤에 숨었습니다. 다섯 시 십 분에는 코를 골았고요. 깨어 보니 문 앞에 새 꽃이 있었습니다. 그리고 커피잔이 깨끗이 씻겨 있었습니다.|잔은 누가 씻었을까요?|꽃을 두고 간 사람|잠결에 본인이
누룽지가 없다|오늘은 꽃이 없었지만 아무도 몰랐습니다. 누룽지가 아침을 먹으러 오지 않았거든요. 온 골목을 부르고 다녔습니다. 생선 가게는 절대 모르는 일이라고 했습니다. 두 번이나 그랬습니다.|누룽지는 어디 있을까요?|생선 가게|다른 집
파란 리본|누룽지가 점심때 돌아왔습니다. 살이 오르고 목에는 파란 리본을 맸어요. 매듭이 어찌나 야무진지 푸는 데 한참 걸렸습니다. "얘가 딴살림을 차렸네." 말순 씨는 단단히 토라졌습니다.|리본은 누가 매 줬을까요?|동네 아이들|꽃을 두고 간 사람
수염 난 우체부|말순 씨는 리본에 쪽지를 묶었습니다. "이 고양이 뉘 집 고양이요?" 누룽지는 창문으로 나가더니 저녁 전에 돌아왔습니다. 쪽지에 답이 적혀 있었어요. "우리 둘의 고양이요."|답장을 해야 할까요?|당연히 해야지|안 하는 게 낫지
옛 노래와 가지|고양이 편지가 벌써 여섯 통입니다. 말순 씨가 알아낸 것은 세 가지. 옛 노래를 좋아하고, 일찍 일어나고, 가지를 아주 싫어한다는 것. "가지로 찾아내고 말 테다."|누가 의심스러우세요?|구둣방 박 씨|빵집 최 씨
가지무침|말순 씨가 온 골목에 가지무침을 돌렸습니다. 구둣방 박 씨는 두 접시를 비웠습니다. 빵집 최 씨는 알레르기가 있다고 했고요. 한의원 원장은 반찬통을 보더니 급한 환자가 생각났답니다.|누가 숨기는 게 있을까요?|빵집 최 씨|한의원 원장
내기|이발소 칠판에 후보들 이름이 적혔습니다. 내기는 찐빵으로 합니다. 한의원 원장이 여덟 개 차이로 앞서 있어요. 누군가는 통장님한테 열두 개를 걸었습니다.|어디에 거시겠어요?|한의원 원장|아무도 말 안 한 사람
고양이 파업|누룽지가 문 앞에 주저앉아 편지를 안 나르겠답니다. 멸치를 달라는 거지요. 흥정하는 사이 바람이 쪽지를 김 선생님 댁 마당으로 날려 보냈습니다. 김 선생님은 글자라면 뭐든 읽는 분입니다.|비밀을 지켜 주실까요?|입이 무거운 분이다|벌써 골목 절반이 안다
글씨체|김 선생님이 심각한 얼굴로 왔습니다. "아무한테도 말 안 했어요. 네 명한테만." 그러고는 쪽지를 짚었습니다. "이 글씨 알아요. '낮잠 자는 중' 하고 써 붙인 그 글씨예요."|그 종이는 어디 붙어 있을까요?|구둣방|빵집
박 씨의 안경|구둣방이었습니다! 말순 씨는 노크도 없이 들어갔습니다. 박 씨가 두 손을 들었어요. "나 아니에요. 안경이 깨져서, 그건 다른 사람이 써 준 거예요."|누가 써 줬을까요?|식구 중 한 사람|손님
형님|"우리 형님이 썼어요. 사십 년 만에 돌아온 지 한 달 됐는데, 이 뒤채에 살아요. 쑥스럽다고 잘 안 나옵니다. 이름은 박영수요." 말순 씨는 의자에 털썩 앉았습니다.|아는 사람일까요?|아주 잘 아는 사람|전혀 모르는 사람
축제의 밤|사십 년 전 마을 축제에서 한 청년이 말순에게 춤을 청했습니다. 비가 쏟아져 다들 뛰어가는데 둘은 계속 춤을 췄지요. 이튿날 청년은 먼 데로 일하러 떠났습니다. 편지 한 장 없었고요. 그 이름이 영수였습니다.|용서해 주시겠어요?|시간이 지나면|변명부터 들어 보고
꽃 스무 다발|"사십 년 만에 겨우 들국화야!" 말순 씨는 꽃을 몽땅 모아 영수 씨 문 앞에 쌓았습니다. 어찌나 많은지 영수 씨가 나오질 못했어요. 누룽지는 가운데 앉아 누구한테 야옹 할지 몰랐습니다.|영수 씨는 어떻게 할까요?|다시 떠난다|포기하지 않는다
라디오|오늘은 꽃이 없었습니다. 문 앞에 낡은 라디오가 깨끗이 고쳐져 있었어요. 말순 씨의 라디오였습니다. 그날 밤 고쳐 주겠다고 가져간 바로 그것. 켜 보니 옛 노래가 흘러나왔습니다.|말순 씨는 어떻게 할까요?|꺼 버린다|소리를 키운다
부엌|말순 씨는 부엌에서 빗자루를 안고 춤을 췄습니다. 한 곡을 끝까지요. 노래가 끝나자 박수 소리가 들렸습니다. 커튼을 안 쳐서 온 골목 사람들이 창밖에 서 있었던 겁니다.|말순 씨는 어떻게 했을까요?|허리 숙여 인사했다|커튼을 확 쳤다
탄 누룽지|말순 씨가 영수 씨를 점심에 불렀습니다. 너무 떨려서 밥을 태웠어요. 영수 씨는 머리를 빗고, 모자를 쓰고, 커다란 우산을 들고 왔습니다. 구름 한 점 없는데요. "그때는 우산이 없었잖소."|영수 씨는 탄 밥을 먹었을까요?|싹싹 비웠다|고양이한테 슬쩍 줬다
다시 축제|오늘 축제가 열렸습니다. 그때 그 노래가 나왔어요. 영수 씨가 손을 내미는 순간 빗방울이 떨어졌습니다. 다들 뛰었지요. 말순 씨는 우산을 보고, 영수 씨를 보았습니다.|우산을 폈을까요?|둘이 함께 썼다|그냥 비 맞고 춤췄다
작은 문|둘은 우산을 접어 둔 채 비를 맞으며 춤을 췄습니다. 이제 두 집 사이에는 누룽지가 다니는 작은 문이 있고, 누룽지는 양쪽 집에서 두 끼씩 얻어먹습니다. 그런데 구둣방 박 씨가 문을 열어 보니 빨간 구두 한 짝과 쪽지가 있었습니다. "목요일에 찾으러 올게요."|누구 구두일까요?|낯선 사람|골목 사람
목요일|목요일이 왔습니다. 박 씨는 빨간 구두를 얼굴이 비칠 만큼 닦았습니다. 일찍 열고 늦게 닫고 머리도 두 번 빗었지요. 아무도 오지 않았습니다. 누룽지만 왔는데, 누룽지는 구두를 안 신습니다.|왜 안 왔을까요?|쑥스러워서|깜빡 잊어서
깔창 밑|박 씨가 구두 속을 들여다보았습니다. 깔창 밑에 네 번 접은 낡은 표가 있었어요. 글씨가 거의 지워졌는데 한 단어만 보였습니다. "서커스".|누구 것일까요?|무용수|어릿광대
발 주인을 찾습니다|김 선생님이 옛날이야기처럼 신겨 보자고 했습니다. 온 골목 아주머니들이 줄을 섰지만 맞는 사람이 없었어요. 빵집 최 씨도 "난 아니라는 걸 보여 줘야지" 하고 신었다가 비누칠을 하고서야 벗었습니다.|누구 발에 맞을까요?|우리가 아는 사람|먼 데서 온 사람
부스러기|누룽지가 구두 안에서 자더니 일어나 구두를 핥았습니다. 말순 씨가 자세히 보니 단팥빵 부스러기였어요. 이 골목에서 단팥빵은 최 씨네만 만듭니다.|최 씨는 무엇을 알까요?|말한 것보다 많이|아무것도 모른다
단골손님|최 씨가 털어놓았습니다. 선글라스를 쓴 부인이 날마다 빵 두 개를 사 간다고요. 돈은 딱 맞게 내고, 이름은 안 밝히고, 골목 소식을 묻는답니다. "그래서 뭐라고 했어?" "다 말했지."|그 부인은 무엇을 찾을까요?|사람|비밀
진열장|박 씨는 구두를 방석에 올려 진열장에 놓고 "주인을 찾습니다"라고 써 붙였습니다. 신문에도 났어요. 학교 신문 4면이지만요.|효과가 있을까요?|곧 주인이 온다|엉뚱한 사람이 온다
주인 열한 명|열한 명이 자기 구두라며 왔습니다. 박 씨는 한 가지만 물었어요. "끈이 무슨 색이었지요?" 빨간색, 흰색, 검은색. 답도 여러 가지였습니다. 이 구두에는 끈이 없습니다.|누구 연기가 제일 좋았을까요?|한쪽만 맨발로 온 사람|눈물을 흘린 사람
바느질|영수 씨가 구두를 들고 바느질을 보더니 얼굴이 하얘졌습니다. "잘 봐라. 두 번 박고 매듭은 안으로. 이렇게 꿰매는 사람은 딱 한 분이었다." 형제는 모자를 벗었습니다.|누가 만든 구두일까요?|형제의 아버지|옛날 경쟁자
단 한 켤레|형제의 아버지는 평생 구두를 수천 켤레 지었습니다. 모두 검정 아니면 갈색. 빨간 구두는 단 한 켤레, 막내딸 금례의 것이었습니다. "막내딸이 있었어?" 말순 씨가 물었지만 아무도 대답하지 않았습니다.|금례에게 무슨 일이 있었을까요?|멀리 떠났다|크게 다퉜다
막냇동생|금례는 열일곱에 빨간 구두를 신고 서커스단을 따라갔습니다. 아버지는 그 이름을 꺼내지 말라고 했고, 정말로 아무도 꺼내지 않았습니다. 사십 년이 넘었습니다.|누가 더 그리워했을까요?|구둣방 박 씨|영수 씨
서랍 속 편지|박 씨가 한 번도 열지 않던 서랍을 열었습니다. 삼십 년 전에 온 금례의 편지가 있었어요. "무서워서 못 읽었어요." 말순 씨는 두 시간을 야단쳤습니다. 중간에 커피도 한 잔 마시고요.|편지에 뭐라고 썼을까요?|용서한다고|미안하다고
삼십 년 늦게|부엌 식탁에서 편지를 뜯었습니다. "언젠가 내가 보고 싶으면 진열장에 빨간 구두를 놓아 줘. 그럼 알게." 모두 고개를 돌렸습니다. 구두는 벌써 일주일째 거기 있었습니다.|금례는 보았을까요?|당연히 보았다|아직 못 보았다
똑똑|그날 밤은 불을 켜 두었습니다. 여덟 시에 누가 문을 두드렸어요. 박 씨가 달려가다 누룽지에 걸려 비틀, 문을 벌컥 열었습니다. 짜장면 배달이었습니다. 옆집 거요.|박 씨는 어떻게 했을까요?|그래도 끌어안았다|문을 닫았다
두 번 맹세한 집|말순 씨가 자다가 벌떡 일어났습니다. "생선 가게!" 누룽지가 없어졌을 때, 생선 가게는 모르는 일이라고 두 번이나 말했습니다. 숨기는 게 없으면 두 번 말할 리가 없지요.|무엇을 숨길까요?|세 든 사람|나머지 구두 한 짝
이층 방|생선 가게가 손을 들었습니다. 두 달 전부터 선글라스를 쓴 부인이 이층에 세 들어 산다고요. 말하지 말아 달라고 했답니다. 그리고 이층 창가에는 빨간 구두 한 짝이 햇볕에 마르고 있었습니다.|누가 먼저 올라갈까요?|구둣방 박 씨|누룽지
계단|박 씨는 계단을 세 번 올라갔다가 세 번 내려왔습니다. 네 번째에 위층 문이 열렸습니다. "오빠, 올라올 거야, 계단을 잴 거야?" 그 목소리 그대로였습니다.|박 씨는 뭐라고 했을까요?|말없이 울었다|"계단이 삐걱대네"
벽에 댄 컵|삼 남매는 밤새 이야기했습니다. 말순 씨는 혹시 필요한 게 있을까 봐 벽에 컵을 대고 귀를 기울였어요. 아무 소리도 안 들렸습니다. 누룽지는 들어갔다 나오더니 입을 꾹 다물었습니다.|무슨 이야기를 제일 많이 했을까요?|아버지 이야기|서커스 이야기
삐걱 소리|금례 씨가 빨간 구두 두 짝을 다 신었습니다. 걸으니 왼쪽이 삐걱거렸어요. "이건 옛날부터 그랬어." 박 씨가 망치를 꺼냈습니다. 일 분이면 되는 일이었습니다. 사십 년을 기다린 일이기도 했고요.|왜 한 짝만 맡겼을까요?|오빠들을 떠보려고|꼭 다시 오려고
잔치|골목에 잔치가 열렸습니다. 말순 씨가 가지무침을 내놓자 영수 씨는 숨을 참고 삼켰습니다. 최 씨는 세 접시를 먹었어요. "알레르기는?" 하고 묻자 젓가락이 허공에서 멈췄습니다.|최 씨는 뭐라고 둘러댔을까요?|어제 다 나았다고|이건 다른 가지라고
낮잠 자는 중|오늘은 골목이 조용합니다. 구둣방에도, 빵집에도, 생선 가게에도 같은 종이가 붙었습니다. "낮잠 자는 중". 누룽지가 집집마다 들여다보고, 빠진 사람이 없는 것을 확인하더니 저도 잠이 들었습니다.|이제 무엇을 하시겠어요?|낮잠 한숨|커피 한 잔
`) };
