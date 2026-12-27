// Cosas de todos los días, paso a paso. El orden no debe dejar dudas.
const lista = t => t.trim().split('\n').map(l => { const [titulo, ...pasos] = l.split('|').map(x => x.trim()); return { titulo, pasos }; });
export const PASOS = {
es: lista(`
Café de olla|Llenar la olla de agua|Esperar a que hierva|Echar el café|Colarlo|Servirlo en la taza
Sembrar maíz|Limpiar el terreno|Hacer el hoyo|Echar la semilla|Tapar con tierra|Cosechar la mazorca
Mandar una carta|Escribir la carta|Meterla en el sobre|Cerrar el sobre|Llevarla al correo
Lavar la ropa|Juntar la ropa sucia|Enjabonarla|Enjuagarla|Tenderla al sol|Doblarla
Hacer tortillas|Moler el maíz cocido|Hacer una bolita de masa|Aplanar la masa|Ponerla en el comal|Guardarla en la servilleta
Pegar un botón|Escoger el hilo|Enhebrar la aguja|Coser el botón|Hacer el nudo|Cortar el hilo
Viajar en bus|Ir a la parada|Subir al bus|Buscar asiento|Pedir la bajada|Bajar del bus
Huevo duro|Poner el agua al fuego|Cocer el huevo|Sacarlo del agua|Quitarle la cáscara|Echarle sal
Una visita|Tocan a la puerta|Abrir la puerta|Saludar|Ofrecer café|Despedirse
Día de mercado|Hacer la lista|Salir de la casa|Escoger la fruta|Pagar|Guardar las compras en casa
Un pastel|Batir la masa|Echarla en el molde|Hornearla|Dejar enfriar el pastel|Partirlo
La noche|Cenar|Lavarse los dientes|Acostarse|Quedarse dormido|Despertar con el gallo
Una foto familiar|Juntar a la familia|Decir «sonrían»|Tomar la foto|Ponerla en un marco
Limonada|Partir los limones|Exprimirlos|Agregar agua y azúcar|Revolver|Servir en el vaso
Barrer el patio|Buscar la escoba|Barrer las hojas|Juntarlas en un montón|Echarlas en la bolsa|Sacar la bolsa a la calle
Lustrar zapatos|Quitarles el polvo|Untar la pasta|Dejarla secar|Sacar brillo con el cepillo
Pescar|Poner la carnada|Lanzar el anzuelo|Esperar el tirón|Sacar el pez|Freírlo
Tejer una bufanda|Comprar la lana|Montar los puntos|Tejer hasta el largo|Rematar|Estrenarla en el frío
Una llamada|Buscar el número|Marcarlo|Oír que timbra|Decir «¿aló?»|Colgar
Cumpleaños|Encender las velas|Cantar|Soplar las velas|Partir el pastel
Regar las plantas|Llenar la regadera|Echar agua a las macetas|Guardar la regadera vacía|Ver salir la flor
Ir a misa|Oír las campanas|Entrar a la iglesia|Sentarse en la banca|Salir a saludar a los vecinos
Frijoles|Limpiar los frijoles|Lavarlos|Ponerlos en la olla|Cocerlos|Servirlos en el plato
Chocolate caliente|Calentar la leche|Echar el chocolate|Batirlo|Servirlo|Tomarlo a sorbos
Cambiar un foco|Apagar la luz|Subirse al banco|Quitar el foco viejo|Poner el foco nuevo|Encender la luz
Poner la mesa|Limpiar la mesa|Extender el mantel|Poner los platos|Servir la comida|Sentarse a comer
Lavar los platos|Recoger la mesa|Enjabonar los platos|Enjuagarlos|Secarlos|Guardarlos
Un regalo|Escoger el regalo|Meterlo en la caja|Envolver la caja|Ponerle el moño|Entregarlo
Bañar al perro|Llenar la tina|Mojar al perro|Enjabonarlo|Enjuagarlo|Secarlo con la toalla
Pintar la pared|Lijar la pared|Abrir el bote de pintura|Mojar la brocha|Pintar|Dejar secar
Huevos de la gallina|Entrar al gallinero|Juntar los huevos|Llevarlos a la cocina|Quebrarlos en la sartén|Comerlos
Una siesta|Cerrar la cortina|Acostarse|Quedarse dormido|Despertar|Estirarse
Planchar una camisa|Conectar la plancha|Esperar a que caliente|Planchar la camisa|Colgarla en el ropero
Hacer la maleta|Bajar la maleta|Abrirla|Meter la ropa|Cerrarla|Salir de viaje
Un día de campo|Preparar la canasta|Caminar al río|Tender la manta|Comer|Recoger todo
Ponerse los zapatos|Ponerse los calcetines|Meter el pie en el zapato|Amarrar las cintas|Salir a caminar
Nacen los pollitos|La gallina pone el huevo|Lo empolla|Se rompe el cascarón|Sale el pollito
De la oruga a la mariposa|Nace la oruga|Come hojas|Se encierra en el capullo|Sale la mariposa
Atole de elote|Pelar los elotes|Desgranarlos|Molerlos|Cocer el atole|Servirlo
Cortarse el pelo|Entrar a la barbería|Sentarse en la silla|Que le corten el pelo|Verse en el espejo|Pagar
`),
en: lista(`
A cup of tea|Fill the kettle|Wait for it to boil|Pour it over the tea bag|Take out the tea bag|Drink the tea
Growing corn|Clear the ground|Dig a hole|Drop in the seed|Cover it with soil|Pick the ears of corn
Mailing a letter|Write the letter|Put it in the envelope|Seal the envelope|Take it to the post office
Doing laundry|Gather the dirty clothes|Wash them|Hang them up wet|Take them down dry|Fold them
Baking bread|Mix flour and water|Knead the dough|Shape the loaf|Bake it|Slice the bread
Sewing on a button|Choose the thread|Thread the needle|Sew the button|Tie a knot|Snip the thread
Taking the bus|Walk to the stop|Get on the bus|Find a seat|Ring the bell|Get off
Boiled egg|Heat the water|Boil the egg|Take it out|Peel it|Add salt
A visitor|Someone knocks|Open the door|Say hello|Offer coffee|Say goodbye
Market day|Write the list|Leave the house|Pick the fruit|Pay|Put it away at home
A birthday cake|Mix the batter|Pour it in the pan|Bake it|Let the cake cool|Cut a slice
Nighttime|Eat supper|Brush your teeth|Get into bed|Fall asleep|Wake up with the rooster
A family photo|Gather the family|Say "cheese"|Take the picture|Put it in a frame
Lemonade|Cut the lemons|Squeeze them|Add water and sugar|Stir|Pour it in a glass
Raking leaves|Find the rake|Rake the leaves|Make a big pile|Put the pile in a bag|Take the bag to the curb
Shining shoes|Wipe off the dust|Rub in the polish|Let it dry|Brush until they shine
Going fishing|Bait the hook|Cast the line|Wait for a tug|Reel in the fish|Fry it
Knitting a scarf|Buy the yarn|Cast on|Knit until it's long|Bind off|Wear it on a cold day
A phone call|Look up the number|Dial it|Hear it ring|Say "hello?"|Hang up
Birthday|Light the candles|Sing|Blow out the candles|Cut the cake
Watering plants|Fill the watering can|Water the pots|Put the empty can away|See the flower open
Going to church|Hear the bells|Walk in|Sit in the pew|Greet the neighbors outside
A pot of soup|Peel the vegetables|Chop them up|Put them in the pot|Simmer the soup|Ladle it into bowls
Hot chocolate|Warm the milk|Add the chocolate|Stir it|Pour it into a mug|Sip it slowly
Changing a light bulb|Switch off the lamp|Take out the old bulb|Put in the new bulb|Switch on the lamp
Setting the table|Wipe the table|Spread the tablecloth|Lay the plates|Serve the food|Sit down to eat
Washing dishes|Clear the table|Scrub the plates|Rinse them|Dry them|Put them away
A present|Choose the gift|Put it in a box|Wrap the box|Tie the ribbon|Hand it over
Washing the dog|Fill the tub|Wet the dog|Lather him up|Rinse him off|Towel him dry
Painting a wall|Sand the wall|Open the paint can|Dip the brush|Paint the wall|Let it dry
Eggs for breakfast|Go into the henhouse|Gather the eggs|Carry them to the kitchen|Crack them into the pan|Eat them
A nap|Draw the curtains|Lie down|Fall asleep|Wake up|Stretch
Ironing a shirt|Plug in the iron|Wait for it to heat|Iron the shirt|Hang it in the closet
Packing a suitcase|Take down the suitcase|Open it|Put in the clothes|Close it|Leave on the trip
A picnic|Pack the basket|Walk to the river|Spread the blanket|Eat lunch|Pick everything up
Putting on shoes|Pull on your socks|Slip your foot in the shoe|Tie the laces|Go for a walk
Chicks hatching|The hen lays an egg|She sits on it|The shell cracks|Out comes the chick
Caterpillar to butterfly|The caterpillar hatches|It eats leaves|It spins its cocoon|Out comes the butterfly
Apple pie|Pick the apples|Peel them|Fill the crust|Bake the pie|Cut a slice
A haircut|Walk into the barbershop|Sit in the chair|Get your hair cut|Look in the mirror|Pay the barber
`),
ko: lista(`
밥 짓기|쌀을 씻는다|밥물을 맞춘다|불에 올린다|뜸을 들인다|밥을 푼다
옥수수 농사|밭을 간다|구멍을 판다|씨를 넣는다|흙을 덮는다|옥수수를 딴다
편지 부치기|편지를 쓴다|봉투에 넣는다|봉투를 붙인다|우체국에 가져간다
빨래하기|빨랫감을 모은다|비누칠을 한다|물에 헹군다|햇볕에 넌다|개어 놓는다
배추김치|배추를 절인다|물에 씻는다|양념을 바른다|항아리에 담는다|익은 김치를 꺼낸다
단추 달기|실을 고른다|바늘에 실을 꿴다|단추를 꿰맨다|매듭을 짓는다|실을 자른다
버스 타기|정류장에 간다|버스에 탄다|자리에 앉는다|벨을 누른다|버스에서 내린다
삶은 달걀|물을 불에 올린다|달걀을 삶는다|물에서 꺼낸다|껍질을 깐다|소금을 찍는다
손님 맞기|초인종이 울린다|문을 연다|인사를 한다|차를 대접한다|배웅한다
장 보는 날|목록을 적는다|집을 나선다|과일을 고른다|돈을 낸다|집에 와서 정리한다
생일 케이크|반죽을 섞는다|틀에 붓는다|오븐에 굽는다|케이크를 식힌다|잘라서 나눈다
저녁부터 아침까지|저녁을 먹는다|이를 닦는다|자리에 눕는다|잠이 든다|닭 소리에 깬다
가족사진|식구들을 모은다|"김치!" 한다|사진을 찍는다|액자에 넣는다
레몬차|레몬을 썬다|유리병에 담는다|설탕을 붓는다|며칠 재운다|뜨거운 물에 탄다
마당 쓸기|빗자루를 찾는다|낙엽을 쓴다|한곳에 모은다|봉지에 담는다|봉지를 내놓는다
구두 닦기|먼지를 턴다|구두약을 바른다|잠시 말린다|솔로 광을 낸다
낚시|미끼를 꿴다|낚싯줄을 던진다|입질을 기다린다|물고기를 건진다|매운탕을 끓인다
목도리 뜨기|털실을 산다|코를 잡는다|길게 뜬다|코를 마무리한다|추운 날 두른다
전화 걸기|번호를 찾는다|번호를 누른다|신호가 간다|"여보세요?" 한다|전화를 끊는다
생일|초에 불을 붙인다|노래를 부른다|촛불을 끈다|케이크를 자른다
화분에 물 주기|물뿌리개를 채운다|화분에 물을 준다|빈 물뿌리개를 치운다|꽃이 피는 것을 본다
송편 빚기|쌀가루를 반죽한다|반죽을 조금 떼어 낸다|소를 넣고 오므린다|찜통에 찐다|식구들과 먹는다
된장찌개|채소를 씻는다|먹기 좋게 썬다|뚝배기에 넣는다|보글보글 끓인다|상에 올린다
코코아 한 잔|우유를 데운다|코코아를 넣는다|잘 젓는다|잔에 따른다|호호 불어 마신다
전구 갈기|불을 끈다|헌 전구를 뺀다|새 전구를 끼운다|불을 켠다
밥상 차리기|상을 닦는다|식탁보를 편다|그릇을 놓는다|밥을 푼다|둘러앉아 먹는다
설거지|상을 치운다|그릇에 비누칠을 한다|물로 헹군다|마른행주로 닦는다|찬장에 넣는다
선물하기|선물을 고른다|상자에 넣는다|포장지로 싼다|리본을 묶는다|건네준다
강아지 목욕|대야에 물을 받는다|강아지를 적신다|비누칠을 한다|물로 헹군다|수건으로 말린다
벽 칠하기|벽을 사포로 민다|페인트 뚜껑을 연다|붓에 페인트를 묻힌다|벽을 칠한다|말린다
달걀 반찬|닭장에 들어간다|달걀을 꺼낸다|부엌으로 가져온다|프라이팬에 깨 넣는다|맛있게 먹는다
낮잠|커튼을 친다|자리에 눕는다|잠이 든다|잠에서 깬다|기지개를 켠다
다림질|다리미를 꽂는다|뜨거워지기를 기다린다|셔츠를 다린다|옷장에 건다
여행 가방 싸기|가방을 꺼낸다|가방을 연다|옷을 넣는다|가방을 닫는다|길을 떠난다
소풍|도시락을 싼다|강가로 걸어간다|돗자리를 편다|도시락을 먹는다|자리를 치운다
신발 신기|양말을 신는다|신발에 발을 넣는다|끈을 묶는다|산책을 나간다
병아리|암탉이 알을 낳는다|알을 품는다|껍데기에 금이 간다|병아리가 나온다
나비가 되기까지|애벌레가 나온다|잎을 갉아 먹는다|고치를 짓는다|나비가 날아오른다
팥죽|팥을 씻는다|푹 삶는다|체에 거른다|새알심을 넣고 끓인다|그릇에 담는다
머리 자르기|이발소에 들어간다|의자에 앉는다|머리를 자른다|거울을 본다|돈을 낸다
`) };
