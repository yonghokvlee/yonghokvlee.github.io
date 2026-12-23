// Textos de la interfaz. El español se escribe con "vos"; trato.js lo pasa a "tú".
const es = `
ronda Otra ronda
otro Otro: {t}
quien ¿Quién lo dijo?
quiensub El reto de hoy: 5 frases
quienya Hoy sacaste {k} de 5
wquien ¿Quién lo dijo? {k}/5\\n{m}
sigues ¿Seguís siendo {c}?
antes1 Antes te salió {c}.
igual1 Seguís siendo {c}.
app ¿Qué carta sos?
tests Tests
mazo Mi mazo
hoy La carta de hoy
manana Mañana sale otra carta
mandar Mandar por WhatsApp
imagen Compartir la imagen
seguir Seguir
manabre Mañana se abren {n} más
hechos Ya los hiciste
atras Volver
ver Ver mi resultado
marcadas {n} de 12
porque Se nota porque dijiste
bien Lo bueno
ojo Ojo con esto
casi Te faltó un pelo para ser
denuevo Hacerlo otra vez
nombre Tu nombre
nombre2 El otro nombre
abrir A ver qué sale
firma Tu nombre, para que sepan quién lo manda
antes La última vez dijiste lo mismo.
antesno La última vez dijiste lo contrario. ¿Qué cambió?
racha {n} días seguidos
racha1 1 día
tapado Ayer no viniste. Un comodín guardó tu racha.
gano Ganaste un comodín: te cuida la racha si un día no venís.
retrato Tu retrato
retfalta Contestá {n} cartas más y sale tu retrato.
semana Esta semana: más {x}.
falta Sale su día, o en un test
salio La sacaste el {f}
dijiste Dijiste: {x}
alguien Alguien que te conoce
es {n} es
yvos ¿Y vos? Hacelo y mirá si combinan.
empezar Empezar
juntos {a} y {b}
vos Vos
mandarle Mandárselo a {n}
hacer Hacer este test
conoce ¿Quién te conoce mejor?
conocesub Contestá 5 preguntas y que adivinen.
listo ¡Listo! Ahora mandáselo a tu gente
listosub Cada quien adivina qué contestaste.
adivina ¿Cuánto conocés a {n}?
adivinasub 5 preguntas. Elegí lo que diría.
diria {n} diría...
acerto {k} de 5
ac0 ¿Seguro que se conocen?
ac1 Se han visto. De lejos.
ac2 Se conocen bastante bien.
ac3 Le leés la mente.
real Dijo: {x}
ahora Ahora que te adivinen a vos
ajustes Ajustes
idioma Idioma
trato Cómo te hablamos
avisar Avisarme de la carta de hoy
noavisar No avisarme
hora A las {h}
borrar Borrar todo lo mío
borrarsi Tocá otra vez para borrar
privado Tus respuestas se quedan en este teléfono. Los enlaces que mandás llevan tu nombre y tu resultado.
juego Es solo para divertirse. No es una evaluación psicológica.
azar Sale al azar según el nombre. El mismo nombre da siempre lo mismo.
wres Me salió {c} en "{t}". {f} ¿Y a vos?
wtab Saqué {k} de 12 en "{t}": {c}. ¿Y vos?
wazar {t}
wdia La carta de hoy es {c}. {q}\\nYo dije: {x}. ¿Y vos?
wpar {a} y {b} en "{t}": {c} con {d}. {x}
wquiz ¿Cuánto me conocés? Son 5 preguntas y te digo cuántas acertás.
wacerto Acerté {k} de 5 sobre {n}. ¿Y vos?
wretrato Mi retrato: {x}
errorenlace Ese enlace no abre nada. Pero aquí hay de sobra:
gente gente
cueva mi cueva
corazon corazón
cabeza cabeza
plan plan
improvisa improvisar
directo ir directo
suave ir con tacto
rA0 Escuchás primero al corazón.
rA1 Corazón y cabeza se turnan.
rA2 Pensás antes de sentir.
rB0 La gente te da energía.
rB1 Te gusta la gente, con hora de salida.
rB2 Tu cueva te recarga.
rC0 Dormís mejor con un plan.
rC1 Planeás lo justo.
rC2 Lo mejor te pasa sin plan.
rD0 Decís las cosas de frente.
rD1 Escogés cuándo hablar claro.
rD2 Envolvés la verdad con cuidado.
`;
const en = `
ronda Another round
otro Next: {t}
quien Who said it?
quiensub Today's challenge: 5 lines
quienya You got {k} out of 5 today
wquien Who said it? {k}/5\\n{m}
sigues Are you still {c}?
antes1 Last time you were {c}.
igual1 You're still {c}.
app Which Card Are You?
tests Tests
mazo My deck
hoy Today's card
manana A new card comes tomorrow
mandar Send on WhatsApp
imagen Share the picture
seguir Continue
manabre {n} more open tomorrow
hechos Already done
atras Back
ver See my result
marcadas {n} of 12
porque It shows, because you said
bien The good part
ojo Watch out
casi You were a hair away from
denuevo Do it again
nombre Your name
nombre2 The other name
abrir Let's see
firma Your name, so they know who sent it
antes You said the same last time.
antesno You said the opposite last time. What changed?
racha {n} days in a row
racha1 1 day
tapado You missed yesterday. A wildcard saved your streak.
gano You earned a wildcard: it saves your streak if you miss a day.
retrato Your portrait
retfalta Answer {n} more cards to see your portrait.
semana This week: more {x}.
falta Comes on its day, or in a test
salio You got it on {f}
dijiste You said: {x}
alguien Someone who knows you
es {n} is
yvos And you? Take it and see if you match.
empezar Start
juntos {a} and {b}
vos You
mandarle Send it to {n}
hacer Take this test
conoce Who knows you best?
conocesub Answer 5 questions and let them guess.
listo Done! Now send it to your people
listosub Everyone guesses what you answered.
adivina How well do you know {n}?
adivinasub 5 questions. Pick what they'd say.
diria {n} would say...
acerto {k} out of 5
ac0 Are you sure you've met?
ac1 You've met. From a distance.
ac2 You know each other pretty well.
ac3 You read minds.
real They said: {x}
ahora Now let them guess you
ajustes Settings
idioma Language
trato How we talk to you
avisar Remind me about today's card
noavisar Don't remind me
hora At {h}
borrar Delete all my data
borrarsi Tap again to delete
privado Your answers stay on this phone. Links you send carry your name and your result.
juego Just for fun. This is not a psychological assessment.
azar Picked at random from the name. The same name always gives the same result.
wres I got {c} in "{t}". {f} What about you?
wtab I scored {k} out of 12 in "{t}": {c}. And you?
wazar {t}
wdia Today's card is {c}. {q}\\nI said: {x}. And you?
wpar {a} and {b} in "{t}": {c} with {d}. {x}
wquiz How well do you know me? 5 questions, and it tells you how many you got.
wacerto I got {k} out of 5 about {n}. And you?
wretrato My portrait: {x}
errorenlace That link doesn't open anything. But there's plenty here:
gente people
cueva my cave
corazon heart
cabeza head
plan planning
improvisa improvising
directo straight talk
suave tact
rA0 You listen to your heart first.
rA1 Heart and head take turns.
rA2 You think before you feel.
rB0 People give you energy.
rB1 You like people, with an exit time.
rB2 Your cave recharges you.
rC0 You sleep better with a plan.
rC1 You plan just enough.
rC2 Your best moments have no plan.
rD0 You say things straight.
rD1 You choose when to be blunt.
rD2 You wrap the truth with care.
`;
const ko = `
ronda 한 판 더
otro 다음: {t}
quien 누가 한 말일까?
quiensub 오늘의 도전, 5문제
quienya 오늘 5개 중 {k}개 맞혔어요
wquien 누가 한 말일까? {k}/5\\n{m}
sigues 아직도 {c}일까요?
antes1 지난번 카드는 {c}.
igual1 여전히 {c}.
app 나는 어떤 카드?
tests 테스트
mazo 내 카드
hoy 오늘의 카드
manana 내일 새 카드가 나와요
mandar WhatsApp으로 보내기
imagen 이미지 공유하기
seguir 계속하기
manabre 내일 {n}개 더 열려요
hechos 이미 한 테스트
atras 뒤로
ver 결과 보기
marcadas 12개 중 {n}개
porque 이렇게 답했으니까요
bien 좋은 점
ojo 조심할 점
casi 한 끗 차이로 놓친 카드
denuevo 다시 하기
nombre 내 이름
nombre2 상대 이름
abrir 결과 보기
firma 보내는 사람 이름
antes 지난번에도 같은 답이었어요.
antesno 지난번엔 반대로 답했어요. 뭐가 달라졌을까요?
racha {n}일 연속
racha1 1일째
tapado 어제는 안 왔지만 조커가 연속 기록을 지켰어요.
gano 조커를 얻었어요. 하루 빠져도 연속 기록을 지켜 줘요.
retrato 나의 초상
retfalta 카드 {n}장만 더 답하면 초상이 나와요.
semana 이번 주에는 {x} 쪽이 늘었어요.
falta 그날이 오거나 테스트에서 나와요
salio {f}에 얻었어요
dijiste 내 답: {x}
alguien 나를 아는 누군가
es {n}의 카드
yvos 나는? 해 보고 둘이 맞는지 확인해요.
empezar 시작하기
juntos {a} + {b}
vos 나
mandarle {n}에게 보내기
hacer 이 테스트 하기
conoce 나를 제일 잘 아는 사람은?
conocesub 5문제에 답하고 맞혀 보게 해요.
listo 완성! 이제 친구들에게 보내요
listosub 내가 뭐라고 답했는지 맞히는 거예요.
adivina {n}, 얼마나 잘 알아요?
adivinasub 5문제. 그 사람이 고를 답을 골라요.
diria {n}의 답은?
acerto 5개 중 {k}개
ac0 아는 사이 맞죠?
ac1 멀리서 본 사이네요.
ac2 꽤 잘 아는 사이예요.
ac3 마음을 읽는군요.
real 실제 답: {x}
ahora 이번엔 나를 맞혀 보게 하기
ajustes 설정
idioma 언어
trato 말투
avisar 오늘의 카드 알림 받기
noavisar 알림 끄기
hora {h}에
borrar 내 기록 모두 지우기
borrarsi 한 번 더 누르면 지워져요
privado 답은 이 폰에만 저장돼요. 보내는 링크에는 내 이름과 결과가 들어가요.
juego 재미로 하는 테스트예요. 심리 검사가 아니에요.
azar 이름에 따라 무작위로 나와요. 같은 이름이면 늘 같은 결과예요.
wres "{t}" 내 결과는 {c}! {f} 너는?
wtab "{t}" 12개 중 {k}개: {c}. 너는?
wazar {t}
wdia 오늘의 카드는 {c}. {q}\\n나는 "{x}". 너는?
wpar "{t}" {a} + {b}: {c} 그리고 {d}. {x}
wquiz 나를 얼마나 알아? 5문제야. 몇 개 맞혔는지 바로 나와.
wacerto {n} 문제 5개 중 {k}개 맞혔어. 너는?
wretrato 나의 초상: {x}
errorenlace 열 수 없는 링크예요. 대신 여기 많이 있어요.
gente 사람들
cueva 혼자만의 동굴
corazon 마음
cabeza 머리
plan 계획
improvisa 즉흥
directo 직진
suave 배려하는 말
rA0 마음의 소리를 먼저 들어요.
rA1 마음과 머리가 번갈아 나서요.
rA2 느끼기 전에 생각해요.
rB0 사람들에게서 힘을 얻어요.
rB1 사람은 좋지만 갈 시간은 정해 둬요.
rB2 나만의 동굴에서 충전돼요.
rC0 계획이 있어야 잠이 와요.
rC1 딱 필요한 만큼만 계획해요.
rC2 제일 좋은 일은 계획 없이 와요.
rD0 할 말은 똑바로 해요.
rD1 솔직할 때를 골라서 말해요.
rD2 진실을 조심히 포장해서 건네요.
`;
export const crudos = { es, en, ko };
export function textos(idioma, f = x => x) { return Object.fromEntries(f(crudos[idioma]).trim().split('\n').map(l => { const i = l.indexOf(' '); return [l.slice(0, i), l.slice(i + 1).replace(/\\n/g, '\n')]; })); }
export const EJE = { A: ['corazon', 'cabeza'], B: ['gente', 'cueva'], C: ['plan', 'improvisa'], D: ['directo', 'suave'] };
