// Textos de la interfaz. El español se escribe con "vos"; trato.js lo pasa a "tú".
const es = `
inicio Inicio
nq {n} preguntas
nq1 1 sola pregunta
minu {n} minutos
segu 20 segundos
nr {n} resultados
lmide {x}. Preguntas: {n}.
senal Lo que se te notó
caras Dos versiones de vos
fuera Lo que ven los demás
dentro Lo que casi nadie sabe
fuerte Lo que te sale bien
flojo Lo que te mete en clavos
manual Instrucciones para tratarte
pares Con quién sí y con quién no
i1 Tus amigos ya saben cómo sos. ¿Y vos?
i1s Son 30 tests cortos, solo para reírse.
i1g Yo ya sabía
i2 Siete preguntas y te cachamos
i2s Escogé sin pensarlo mucho. No hay respuestas malas.
i3 Mandáselo a un amigo
i3s Te decimos si se aguantan o no.
salta Saltar
sigi Siguiente
l_test Test para reírse. Son siete preguntas.
l_tabla Lista para reírse. Marcá lo que ya hiciste.
l_azar Solo poné el nombre y sale el resultado.
priv Privacidad
app ¡Te caché!
tests Tests
yo Mis otros yo
lengua Español
otros Más
siguiente Otro test
nuevo Nuevo hoy
manabre Mañana se abre otro.
manana Mañana hay otra pregunta.
hechos Ya te cachamos en
mandar Mandar por WhatsApp
imagen Compartir la imagen
denuevo Hacerlo otra vez
atras Volver
seguir Volver al inicio
ver Ver mi resultado
marcadas {n} de 12
espera1 Revisando tus mentiras
espera2 Preguntándole a tu mamá
espera3 Ya no hay duda
prueba Las pruebas
bien Tu media naranja
mal No los sienten juntos
gente ¿A quién conocés así?
gentesub Tocá uno y mandáselo.
eres Decírselo en la cara
sigues ¿Todavía sos "{c}"?
antes1 Antes te salió "{c}". Algo pasó.
igual1 Otra vez. Esto ya es oficial.
juego ¿De quién hablan?
juegosub Cinco cachadas. Adiviná de quién son.
juegoya Hoy sacaste {k} de 5
ronda Otra ronda
wjuego ¿De quién hablan? {k}/5\\n{m}
nombre Tu nombre
nombre2 El otro nombre
abrir A ver qué sale
firma Tu nombre, para que sepan quién lo manda
antes La última vez dijiste lo mismo. Al menos sos constante.
antesno La última vez dijiste lo contrario. ¿Cuándo mentiste?
racha {n} días seguidos
racha1 1 día
tapado Ayer no viniste. Un comodín te salvó la racha.
gano Ganaste un comodín: te cuida la racha si un día no venís.
yosub Así sos, según {n} de los 12 tests.
yonada Hacé un test y aquí aparece tu primer yo.
wyo Me cacharon {n} de 12 veces. Soy:
alguien Alguien que te conoce
es {n} ya cayó
yvos ¿Y vos? Son siete preguntas. Al final te decimos si se aguantan.
empezar Empezar
vos Vos
mandarle Mandárselo a {n}
hacer Hacer este test
p_igual Son iguales. Pobres los demás.
p_otro Se aguantan. Con comida de por medio.
p_amor Hechos el uno para el otro
p_caos No los sienten juntos
p_i Dos gotas de agua
p_o Podría ser peor
conoce ¿Quién te conoce mejor?
conocesub Contestá cinco y que adivinen.
listo Ahora sí, a ver quién te conoce
listosub Que adivinen qué contestaste. El que saque cero, invita.
adivina ¿Cuánto conocés a {n}?
adivinasub Son cinco. Elegí lo que diría.
diria {n} diría:
acerto {k} de 5
ac0 ¿Seguro que se conocen?
ac1 Se han visto. De lejos.
ac2 Se conocen bastante. Demasiado.
ac3 Le leés la mente. Qué miedo.
j0 Vos en la reunión solo comés, ¿verdad?
j1 Oís el chisme, pero no el nombre.
j2 Nada se te escapa. Casi.
j3 Trabajás en el registro civil.
mandarc Mandar
pref ¿Qué preferís?
prefsub Seis preguntas. Las dos opciones duelen.
o o
sigue Otra
preffin Ya no hay marcha atrás
preffin2 Lo que escogiste habla mucho de vos. No muy bien.
wpref ¿Qué preferís?\\nA) {a}\\nB) {b}\\nYo escogí: {x}
ir Empezar el test
real Dijo: {x}
ahora Ahora que te adivinen a vos
ajustes Ajustes
idioma Idioma
trato Cómo te hablamos
avisar Avisarme de la pregunta de hoy
noavisar No avisarme
hora A las {h}
hoy La pregunta de hoy
borrar Borrar todo lo mío
borrarsi Tocá otra vez para borrar
privado Tus respuestas se quedan en este teléfono. Los enlaces que mandás llevan tu nombre y tu resultado.
risa Es para reírse. No es una evaluación psicológica.
creditos Dibujos: Open Peeps, de Pablo Stanley (CC0). Letras: Sansita, Albert Sans y Black Han Sans (OFL). Trazos: Rough Notation (MIT).
azar Sale al azar según el nombre. El mismo nombre da siempre lo mismo.
wres Me cacharon. Soy "{c}".\\n{x}\\n¿Y vos qué sos?
wtab {t} Saqué {k} de 12: {c}. ¿Y vos?
wdia {q}\\nYo dije: {x}. ¿Y vos?
wpar {a} es "{c}" y {b} es "{d}". {x}
weres Vos sos "{c}". No lo niegues:\\n{x}\\nComprobalo:
wquiz ¿Cuánto me conocés? Son cinco preguntas. El que saque cero, invita.
wacerto Acerté {k} de 5 sobre {n}. ¿Y vos?
errorenlace Ese enlace no abre nada. Pero aquí hay de sobra:
`;
const en = `
inicio Home
nq {n} questions
nq1 Just 1 question
minu {n} min
segu 20 seconds
nr {n} results
lmide {x}. Questions: {n}.
senal What gave you away
caras Two versions of you
fuera What people see
dentro What almost nobody knows
fuerte What you're good at
flojo What gets you in trouble
manual How to handle you
pares Who to keep close, who to avoid
i1 Your friends know the real you. Do you?
i1s 30 short tests, just for laughs.
i1g I knew it
i2 Seven questions and you're caught
i2s Go with your gut. There are no wrong answers.
i3 Send it to a friend
i3s We'll tell you if you two can stand each other.
salta Skip
sigi Next
l_test A quiz for laughs. Seven questions.
l_tabla A checklist for laughs. Tap what you've done.
l_azar Just type a name and see what comes out.
priv Privacy
app Caught You!
tests Tests
yo My other selves
lengua English
otros More
siguiente Another test
nuevo New today
manabre Another one opens tomorrow.
manana There's a new question tomorrow.
hechos Already caught
mandar Send on WhatsApp
imagen Share the picture
denuevo Take it again
atras Back
seguir Back to start
ver See my result
marcadas {n} of 12
espera1 Checking your lies
espera2 Asking your mom
espera3 There's no doubt
prueba The evidence
bien Your perfect match
mal Do not seat together
gente Who do you know like this?
gentesub Tap one and send it to them.
eres Tell them it's them
sigues Are you still "{c}"?
antes1 Last time you got "{c}". Something happened.
igual1 Again. It's official now.
juego Who are they talking about?
juegosub Five clues. Guess who it is.
juegoya You got {k} out of 5 today
ronda Another round
wjuego Who are they talking about? {k}/5\\n{m}
nombre Your name
nombre2 The other name
abrir Let's see
firma Your name, so they know who sent it
antes You said the same last time. At least you're consistent.
antesno You said the opposite last time. So when did you lie?
racha {n} days in a row
racha1 1 day
tapado You missed yesterday. A wildcard saved your streak.
gano You earned a wildcard. It saves your streak if you miss a day.
yosub This is you, according to {n} of the 12 tests.
yonada Take a test and your first self shows up here.
wyo They caught me {n} out of 12 times. I am:
alguien Someone who knows you
es {n} got caught
yvos What about you? Seven questions, and we'll tell you if you two can stand each other.
empezar Start
vos You
mandarle Send it to {n}
hacer Take this test
p_igual You're the same. Poor everyone else.
p_otro You two get along. As long as there's food.
p_amor Made for each other
p_caos Do not seat together
p_i Two of a kind
p_o Could be worse
conoce Who knows you best?
conocesub Answer five and let them guess.
listo Now let's see who knows you
listosub They guess what you answered. Zero points buys lunch.
adivina How well do you know {n}?
adivinasub Five questions. Pick what they'd say.
diria {n} would say:
acerto {k} out of 5
ac0 Are you sure you've met?
ac1 You've met. From a distance.
ac2 You know them well. Too well.
ac3 You read their mind. Scary.
j0 You only come for the food, don't you?
j1 You hear the gossip but miss the name.
j2 Nothing gets past you. Almost.
j3 You should be a detective. Or an aunt.
mandarc Send
pref Would you rather?
prefsub Six questions. Both answers hurt.
o or
sigue Next
preffin No take-backs
preffin2 Your choices say a lot about you. Nothing good.
wpref Would you rather?\\nA) {a}\\nB) {b}\\nI picked: {x}
ir Start the test
real They said: {x}
ahora Now let them guess you
ajustes Settings
idioma Language
trato How we talk to you
avisar Remind me about today's question
noavisar Don't remind me
hora At {h}
hoy Today's question
borrar Delete all my data
borrarsi Tap again to delete
privado Your answers stay on this phone. Links you send carry your name and your result.
risa Just for laughs. This is not a psychological assessment.
creditos Drawings: Open Peeps by Pablo Stanley (CC0). Type: Sansita, Albert Sans and Black Han Sans (OFL). Strokes: Rough Notation (MIT).
azar Picked at random from the name. The same name always gives the same result.
wres They caught me. I'm "{c}".\\n{x}\\nWhat are you?
wtab {t} I got {k} out of 12: {c}. What about you?
wdia {q}\\nI said: {x}. What about you?
wpar {a} is "{c}" and {b} is "{d}". {x}
weres You're so "{c}". Don't deny it:\\n{x}\\nSee for yourself:
wquiz How well do you know me? Five questions. Zero points buys lunch.
wacerto I got {k} out of 5 on {n}. Can you beat that?
errorenlace That link doesn't open anything. But there's plenty here:
`;
const ko = `
inicio 처음 화면
nq 질문 {n}개
nq1 질문 딱 1개
minu {n}분
segu 20초
nr 결과 {n}가지
lmide {x} · 질문 {n}개
senal 네 답에서 보인 것
caras 너의 두 얼굴
fuera 남들이 보는 너
dentro 아무도 모르는 너
fuerte 이건 진짜 잘해
flojo 이게 발목을 잡아
manual 너를 다루는 법
pares 잘 맞는 사람, 부딪히는 사람
i1 친구들은 다 아는데 너만 모르는 너
i1s 웃자고 하는 짧은 심리테스트 30개.
i1g 난 알고 있었어
i2 질문 일곱 개면 딱 걸린다
i2s 고민하지 말고 바로 골라. 틀린 답은 없어.
i3 친구한테도 보내 봐
i3s 둘이 잘 맞는지도 알려 줄게.
salta 건너뛰기
sigi 다음
l_test 웃자고 하는 심리테스트. 질문은 일곱 개.
l_tabla 웃자고 하는 체크리스트. 해 본 것만 눌러.
l_azar 이름만 넣으면 바로 나와.
priv 개인정보처리방침
app 딱 걸렸네
tests 테스트
yo 내 부캐들
lengua 한국어
otros 더 보기
siguiente 다음 테스트
nuevo 오늘 새로 나옴
manabre 내일 하나 더 열려요.
manana 내일 새 질문이 와요.
hechos 이미 걸린 테스트
mandar WhatsApp으로 보내기
imagen 이미지로 공유하기
denuevo 다시 하기
atras 뒤로
seguir 처음으로
ver 결과 보기
marcadas 12개 중 {n}개
espera1 거짓말 확인 중
espera2 엄마한테 물어보는 중
espera3 확실해졌다
prueba 증거
bien 환상의 짝꿍
mal 같이 앉히지 마세요
gente 누가 생각나?
gentesub 딱 떠오르는 그 사람한테 보내 봐.
eres 너 이거라고 보내기
sigues 아직도 "{c}"?
antes1 지난번엔 "{c}"였는데? 무슨 일 있었지?
igual1 또 나왔다. 이제 공식이야.
juego 누구 얘기게?
juegosub 증거 다섯 개. 누군지 맞혀 봐.
juegoya 오늘 5개 중 {k}개 맞힘
ronda 한 판 더
wjuego 누구 얘기게? {k}/5\\n{m}
nombre 내 이름
nombre2 상대 이름
abrir 결과 보기
firma 보내는 사람 이름
antes 지난번에도 같은 답이었어. 한결같네.
antesno 지난번엔 반대로 답했는데. 언제가 거짓말이야?
racha {n}일 연속
racha1 1일째
tapado 어제는 안 왔지만 조커가 연속 기록을 지켰어요.
gano 조커를 얻었어요. 하루 빠져도 연속 기록을 지켜 줘요.
yosub 테스트 12개 중 {n}개가 까발린 내 모습.
yonada 테스트를 하나 하면 첫 부캐가 여기 생겨요.
wyo 12번 중 {n}번 걸렸어. 내 부캐들:
alguien 너를 아는 누군가
es {n}, 이미 걸렸다
yvos 너는? 일곱 문제야. 끝나면 둘이 잘 맞는지도 알려 줄게.
empezar 시작하기
vos 나
mandarle {n}에게 보내기
hacer 이 테스트 하기
p_igual 둘이 똑같다. 주변 사람만 고생이다.
p_otro 그럭저럭 맞는다. 먹을 게 있다면.
p_amor 환상의 짝꿍
p_caos 같이 앉히지 마세요
p_i 판박이
p_o 이만하면 됐지
conoce 나를 제일 잘 아는 사람은?
conocesub 다섯 문제 답하고 맞혀 보게 하기.
listo 이제 누가 날 아는지 보자
listosub 내 답을 맞히는 거야. 0점이면 밥 사기.
adivina {n}, 얼마나 잘 알아?
adivinasub 다섯 문제야. 뭐라고 답했을지 골라 봐.
diria {n}의 답은?
acerto 5개 중 {k}개
ac0 아는 사이 맞아?
ac1 본 적은 있네. 멀리서.
ac2 꽤 잘 아네. 너무 잘 알아.
ac3 마음을 읽었어. 무섭다.
j0 모임 가면 밥만 먹고 오지?
j1 소문은 들었는데 이름을 놓쳤네.
j2 거의 다 꿰고 있네. 거의.
j3 동네 소식통이 여기 있었네.
mandarc 보내기
pref 둘 중 뭐가 나아?
prefsub 여섯 문제. 둘 다 싫어도 골라야 함.
o vs
sigue 다음
preffin 이제 못 무른다
preffin2 고른 걸 보니 네가 어떤 사람인지 알겠다. 좋은 뜻은 아니고.
wpref 둘 중 뭐가 나아?\\nA) {a}\\nB) {b}\\n나는: {x}
ir 테스트 시작하기
real 실제 답: {x}
ahora 이번엔 나를 맞혀 보게 하기
ajustes 설정
idioma 언어
trato 말투
avisar 오늘의 질문 알림 받기
noavisar 알림 끄기
hora {h}에
hoy 오늘의 질문
borrar 내 기록 모두 지우기
borrarsi 한 번 더 누르면 지워져요
privado 답은 이 폰에만 저장돼요. 보내는 링크에는 내 이름과 결과가 들어가요.
risa 웃자고 하는 테스트예요. 심리 검사가 아니에요.
creditos 그림: Open Peeps, Pablo Stanley (CC0). 글꼴: Sansita, Albert Sans, Black Han Sans (OFL). 손그림 선: Rough Notation (MIT).
azar 이름에 따라 무작위로 나와요. 같은 이름이면 늘 같은 결과예요.
wres 나 딱 걸렸어. "{c}"래.\\n{x}\\n너는 뭐 나와?
wtab {t} 12개 중 {k}개: {c}. 너는?
wdia {q}\\n나는 "{x}". 너는?
wpar {a}: "{c}", {b}: "{d}". {x}
weres 너 이거잖아. "{c}"\\n{x}\\n아니면 직접 해 봐:
wquiz 나를 얼마나 알아? 다섯 문제야. 0점이면 밥 사기.
wacerto {n} 문제 5개 중 {k}개 맞혔어. 너는?
errorenlace 열 수 없는 링크예요. 대신 여기 많이 있어요.
`;
export const crudos = { es, en, ko };
export function textos(idioma, f = x => x) { return Object.fromEntries(f(crudos[idioma]).trim().split('\n').map(l => { const i = l.indexOf(' '); return [l.slice(0, i), l.slice(i + 1).replace(/\\n/g, '\n')]; })); }
