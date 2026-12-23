// Dichos de uso popular. Antes de la barra, el comienzo; después, el final que se escoge.
const lista = t => t.trim().split('\n').map(l => l.split('|').map(x => x.trim()));
export const REFRANES = {
es: lista(`
Camarón que se duerme|se lo lleva la corriente
A quien madruga|Dios lo ayuda
Más vale pájaro en mano|que cien volando
En boca cerrada|no entran moscas
Ojos que no ven|corazón que no siente
De tal palo|tal astilla
El que mucho abarca|poco aprieta
No por mucho madrugar|amanece más temprano
Dime con quién andas|y te diré quién eres
A caballo regalado|no se le mira el diente
Perro que ladra|no muerde
Más sabe el diablo por viejo|que por diablo
Al mal tiempo|buena cara
Barriga llena|corazón contento
Agua que no has de beber|déjala correr
Árbol que nace torcido|jamás su tronco endereza
Donde manda capitán|no manda marinero
Más vale tarde|que nunca
El que calla|otorga
Cuando el río suena|es que piedras trae
Aunque la mona se vista de seda|mona se queda
En casa de herrero|azadón de palo
No hay mal que dure cien años|ni cuerpo que lo aguante
El que con lobos anda|a aullar se enseña
Dios los cría|y ellos se juntan
Hijo de tigre|sale rayado
Matar dos pájaros|de un tiro
Al que le quede el guante|que se lo plante
Cría cuervos|y te sacarán los ojos
Del dicho al hecho|hay mucho trecho
Más vale prevenir|que lamentar
Al pan, pan|y al vino, vino
Quien siembra vientos|recoge tempestades
El que ríe de último|ríe mejor
Zapatero|a tus zapatos
Cada oveja|con su pareja
Amor con amor|se paga
Borrón|y cuenta nueva
Lo barato|sale caro
Candil de la calle|oscuridad de su casa
Ojo por ojo|diente por diente
No todo lo que brilla|es oro
Una golondrina|no hace verano
Quien no arriesga|no gana
A palabras necias|oídos sordos
Poderoso caballero|es don dinero
Cuentas claras|amistades largas
La mentira|tiene patas cortas
Más rápido cae un mentiroso|que un cojo
Después de la tempestad|viene la calma
Mucho ruido|y pocas nueces
El que busca|encuentra
A lo hecho|pecho
Cuando el gato no está|los ratones hacen fiesta
Ladrón que roba a ladrón|tiene cien años de perdón
No dejes para mañana|lo que puedas hacer hoy
La práctica|hace al maestro
Querer|es poder
Nadie es profeta|en su tierra
Todos los caminos|llevan a Roma
El hábito|no hace al monje
Cada loco|con su tema
De músico, poeta y loco|todos tenemos un poco
Gato con guantes|no caza ratones
Aprendiz de todo|maestro de nada
Haz el bien|sin mirar a quién
Genio y figura|hasta la sepultura
La curiosidad|mató al gato
No hay peor ciego|que el que no quiere ver
Donde hubo fuego|cenizas quedan
El que persevera|alcanza
Al que buen árbol se arrima|buena sombra lo cobija
Piensa mal|y acertarás
Quien bien te quiere|te hará llorar
Entre broma y broma|la verdad se asoma
Guarda pan para mayo|y maíz para tu caballo
La unión|hace la fuerza
Tanto va el cántaro al agua|que al fin se rompe
En tierra de ciegos|el tuerto es rey
El que tiene tienda|que la atienda
De noche|todos los gatos son pardos
Gota a gota|el agua agujerea la piedra
Vísteme despacio|que tengo prisa
El ojo del amo|engorda al caballo
Nunca digas|de esta agua no beberé
Lo prometido|es deuda
Al que nace para tamal|del cielo le caen las hojas
Más vale solo|que mal acompañado
Sobre gustos|no hay nada escrito
El tiempo|todo lo cura
Quien canta|sus males espanta
Las penas con pan|son buenas
Contigo|pan y cebolla
El que se fue a Sevilla|perdió su silla
Cada quien tiene su manera|de matar pulgas
Quien tiene boca|llega a Roma
Quien mucho se despide|pocas ganas tiene de irse
Unos nacen con estrella|y otros nacen estrellados
Agua pasada|no mueve molino
La esperanza|es lo último que se pierde
El muerto al hoyo|y el vivo al bollo
A falta de pan|buenas son tortillas
Caras vemos|corazones no sabemos
El que nada debe|nada teme
Más vale maña|que fuerza
A rey muerto|rey puesto
A mal paso|darle prisa
Cuando una puerta se cierra|otra se abre
De grano en grano|llena la gallina el buche
Divide|y vencerás
Dando y dando|pajarito volando
El amor|es ciego
El pez grande|se come al chico
El que espera|desespera
El que la hace|la paga
El que no llora|no mama
En la variedad|está el gusto
Errar|es de humanos
Hierba mala|nunca muere
Hoy por ti|mañana por mí
La ropa sucia|se lava en casa
Las paredes|oyen
Lo cortés|no quita lo valiente
Lo que no mata|engorda
Mal de muchos|consuelo de tontos
Más vale malo conocido|que bueno por conocer
Más vale paso que dure|y no trote que canse
Nadie sabe lo que tiene|hasta que lo ve perdido
No hay mal|que por bien no venga
No hay rosas|sin espinas
No se ganó Zamora|en una hora
Primero es la obligación|y luego la devoción
Recordar|es volver a vivir
Santo que no es visto|no es adorado
Tanto peca el que mata la vaca|como el que le amarra la pata
Tropezando|se aprende a caminar
Una mano|lava la otra
Vale más una imagen|que mil palabras
Ver|para creer
El sol|sale para todos
Preguntando|se llega a Roma
El que se enoja|pierde
Al buen entendedor|pocas palabras
`),
en: lista(`
The early bird|catches the worm
A stitch in time|saves nine
Don't count your chickens|before they hatch
Too many cooks|spoil the broth
Where there's smoke|there's fire
Actions speak|louder than words
A bird in the hand|is worth two in the bush
When in Rome|do as the Romans do
The apple doesn't fall|far from the tree
You can't teach an old dog|new tricks
Birds of a feather|flock together
A watched pot|never boils
An apple a day|keeps the doctor away
Don't put all your eggs|in one basket
The grass is always greener|on the other side
Absence makes|the heart grow fonder
Better late|than never
Out of sight|out of mind
Practice|makes perfect
Rome wasn't built|in a day
When the cat's away|the mice will play
You can lead a horse to water|but you can't make it drink
A penny saved|is a penny earned
All that glitters|is not gold
Beauty is in the eye|of the beholder
Curiosity|killed the cat
Don't bite the hand|that feeds you
Don't cry|over spilled milk
Early to bed|and early to rise
Every cloud|has a silver lining
Good things come|to those who wait
Home is|where the heart is
Honesty|is the best policy
If it ain't broke|don't fix it
It takes two|to tango
Laughter|is the best medicine
Let sleeping dogs|lie
Look|before you leap
Many hands|make light work
Necessity|is the mother of invention
No pain|no gain
Two heads|are better than one
Strike while|the iron is hot
Slow and steady|wins the race
The pen is mightier|than the sword
There's no place|like home
There's no time|like the present
Two wrongs|don't make a right
Variety|is the spice of life
What goes around|comes around
When it rains|it pours
Where there's a will|there's a way
You reap|what you sow
Don't judge a book|by its cover
A picture is worth|a thousand words
A rolling stone|gathers no moss
All's well|that ends well
Easy come|easy go
Haste|makes waste
If the shoe fits|wear it
Money doesn't|grow on trees
Blood is thicker|than water
Don't look a gift horse|in the mouth
Beggars can't|be choosers
Great minds|think alike
Better safe|than sorry
Time and tide|wait for no man
An ounce of prevention|is worth a pound of cure
The squeaky wheel|gets the grease
You can't have your cake|and eat it too
Cleanliness|is next to godliness
A friend in need|is a friend indeed
Make hay|while the sun shines
Still waters|run deep
Nothing ventured|nothing gained
Waste not|want not
Leave no stone|unturned
First come|first served
Live|and let live
The darkest hour|is just before the dawn
A chain is only as strong|as its weakest link
A fool and his money|are soon parted
A leopard|can't change its spots
A little bird|told me
A man's home|is his castle
A new broom|sweeps clean
All roads|lead to Rome
All work and no play|makes Jack a dull boy
April showers|bring May flowers
Ask me no questions|and I'll tell you no lies
Bad news|travels fast
Barking up|the wrong tree
Boys|will be boys
Charity|begins at home
Cross that bridge|when you come to it
Don't make a mountain|out of a molehill
Don't put off until tomorrow|what you can do today
Every dog|has its day
Familiarity|breeds contempt
Finders keepers|losers weepers
Fool me once, shame on you|fool me twice, shame on me
Forewarned|is forearmed
Give him an inch|and he'll take a mile
Good fences|make good neighbors
Half a loaf|is better than none
Hope for the best|and prepare for the worst
If at first you don't succeed|try, try again
If you can't stand the heat|get out of the kitchen
If wishes were horses|beggars would ride
Ignorance|is bliss
It never hurts|to ask
It's no use locking the barn door|after the horse is gone
Jack of all trades|master of none
Kill two birds|with one stone
Let bygones|be bygones
Like father|like son
Love|is blind
March comes in like a lion|and goes out like a lamb
Misery|loves company
No news|is good news
Old habits|die hard
One good turn|deserves another
One man's trash|is another man's treasure
Red sky at night|sailor's delight
Rob Peter|to pay Paul
Seeing|is believing
Sticks and stones|may break my bones
The best things in life|are free
The more|the merrier
The proof of the pudding|is in the eating
Truth|is stranger than fiction
Two's company|three's a crowd
Walls|have ears
You catch more flies with honey|than with vinegar
You can't make an omelet|without breaking eggs
`),
ko: lista(`
가는 말이 고와야|오는 말이 곱다
낮말은 새가 듣고|밤말은 쥐가 듣는다
세 살 버릇|여든까지 간다
원숭이도|나무에서 떨어진다
티끌 모아|태산
고래 싸움에|새우 등 터진다
발 없는 말이|천 리 간다
백지장도|맞들면 낫다
소 잃고|외양간 고친다
아니 땐 굴뚝에|연기 날까
하늘이 무너져도|솟아날 구멍이 있다
호랑이도|제 말 하면 온다
호랑이 굴에 가야|호랑이 새끼를 잡는다
천 리 길도|한 걸음부터
시작이|반이다
등잔 밑이|어둡다
개구리|올챙이 적 생각 못 한다
가재는|게 편이다
금강산도|식후경
가랑비에|옷 젖는 줄 모른다
구슬이 서 말이라도|꿰어야 보배
누워서|떡 먹기
말 한마디에|천 냥 빚도 갚는다
믿는 도끼에|발등 찍힌다
바늘 도둑이|소도둑 된다
벼는 익을수록|고개를 숙인다
비 온 뒤에|땅이 굳어진다
빈 수레가|요란하다
사공이 많으면|배가 산으로 간다
서당 개 삼 년이면|풍월을 읊는다
쇠뿔도|단김에 빼라
수박|겉 핥기
열 번 찍어|안 넘어가는 나무 없다
우물 안|개구리
윗물이 맑아야|아랫물이 맑다
작은 고추가|맵다
지렁이도|밟으면 꿈틀한다
콩 심은 데 콩 나고|팥 심은 데 팥 난다
팔은|안으로 굽는다
될성부른 나무는|떡잎부터 알아본다
고생 끝에|낙이 온다
공든 탑이|무너지랴
꿩 먹고|알 먹기
남의 떡이|커 보인다
닭 쫓던 개|지붕 쳐다본다
도둑이|제 발 저리다
돌다리도|두들겨 보고 건너라
떡 줄 사람은 생각도 않는데|김칫국부터 마신다
똥 묻은 개가|겨 묻은 개 나무란다
마른하늘에|날벼락
모로 가도|서울만 가면 된다
목마른 사람이|우물 판다
무소식이|희소식
물에 빠지면|지푸라기라도 잡는다
미꾸라지 한 마리가|온 웅덩이를 흐린다
미운 아이|떡 하나 더 준다
배보다|배꼽이 더 크다
뱁새가 황새 따라가다|가랑이가 찢어진다
번갯불에|콩 볶아 먹는다
병 주고|약 준다
보기 좋은 떡이|먹기도 좋다
부부 싸움은|칼로 물 베기
불난 집에|부채질한다
사촌이 땅을 사면|배가 아프다
선무당이|사람 잡는다
손바닥으로|하늘 가리기
식은|죽 먹기
어물전 망신은|꼴뚜기가 시킨다
얌전한 고양이가|부뚜막에 먼저 올라간다
열 길 물속은 알아도|한 길 사람 속은 모른다
열 손가락 깨물어|안 아픈 손가락 없다
오르지 못할 나무는|쳐다보지도 마라
웃는 낯에|침 뱉으랴
원수는|외나무다리에서 만난다
자라 보고 놀란 가슴|솥뚜껑 보고 놀란다
젊어서 고생은|사서도 한다
쥐구멍에도|볕 들 날 있다
첫술에|배부르랴
핑계 없는|무덤 없다
하룻강아지|범 무서운 줄 모른다
가까운 이웃이|먼 친척보다 낫다
아는 길도|물어 가라
가는 날이|장날
간에 가 붙고|쓸개에 가 붙는다
개똥도 약에 쓰려면|없다
개천에서|용 난다
계란으로|바위 치기
고양이 목에|방울 달기
구더기 무서워|장 못 담그랴
굴러온 돌이|박힌 돌 뺀다
굼벵이도|구르는 재주가 있다
귀에 걸면 귀걸이|코에 걸면 코걸이
그림의|떡
긁어|부스럼
급히 먹는 밥이|체한다
꿈보다|해몽이 좋다
꼬리가 길면|밟힌다
나무만 보고|숲을 보지 못한다
낫 놓고|기역 자도 모른다
냉수 먹고|이 쑤시기
누이 좋고|매부 좋고
다 된 밥에|재 뿌리기
달면 삼키고|쓰면 뱉는다
닭 잡아먹고|오리발 내민다
도랑 치고|가재 잡는다
도토리|키 재기
독 안에 든|쥐
돼지 목에|진주 목걸이
되로 주고|말로 받는다
뚝배기보다|장맛이 좋다
뛰는 놈 위에|나는 놈 있다
말이|씨가 된다
매도 먼저 맞는 놈이|낫다
목구멍이|포도청
바늘 가는 데|실 간다
밑 빠진 독에|물 붓기
방귀 뀐 놈이|성낸다
벼룩의 간을|내먹는다
벽에도|귀가 있다
불면 날아갈까|쥐면 꺼질까
뿌린 대로|거둔다
새 발의|피
세월이|약
소문난 잔치에|먹을 것 없다
소 뒷걸음치다|쥐 잡는다
쇠귀에|경 읽기
숭어가 뛰니|망둥이도 뛴다
십 년이면|강산도 변한다
싼 게|비지떡
약방에|감초
언 발에|오줌 누기
울며|겨자 먹기
울지 않는 아이|젖 주랴
잘되면 제 탓|못되면 조상 탓
제 눈에|안경
종로에서 뺨 맞고|한강에서 눈 흘긴다
집 떠나면|고생이다
짚신도|제짝이 있다
참새가 방앗간을|그저 지나랴
하나를 보면|열을 안다
혹 떼러 갔다가|혹 붙여 온다
`) };
