const D = {
  desdeEl: ['Lo juntado desde el {d}.', 'Built up since {d}.', '{d}부터 모은 금액이에요.'],
  kmPon: ['Poner los km', 'Add distance', '달린 거리 적기'],
  dias: ['días', 'days', '일'],
  faltaDia: ['Con otro día apuntado, aquí verá qué horario le conviene.', 'Log one more day and you’ll see which hours to work.', '하루만 더 적으면 언제 일하는 게 나은지 여기에 나와요.'],
  quedoEl: ['El {d} le quedaron', '{d}: you kept', '{d}에 남은 돈'],
  fueAyer: ['Hoy no trabajé: apuntar ayer', 'Haven’t worked today? Log yesterday', '오늘은 아직이에요, 어제 것 적기'],
  escojaA: ['Toque uno. Después pone cuánto hizo.', 'Tap one, then enter what you made.', '하나를 누르고 번 돈을 적으세요.'],
  qCuandoD: ['¿En qué horario trabajó ese día?', 'When did you work that day?', '그날 언제 일하셨어요?'],
  ejRinde: ['Ese día le rindió más la noche.', 'Nights paid more that day.', '이날은 밤에 더 잘 벌었어요.'],
  ejemploA: ['Ejemplo: de un día quedan {q}', 'Sample: {q} kept from one day', '예시: 하루에 {q} 남음'],
  ejemploT: ['Ejemplo de un día', 'A sample day', '하루 예시'],
  planSi: ['Es si le paga igual que otros días: {a}.', 'That’s if it pays like other days: {a}.', '다른 요일만큼 벌 때 얘기예요: {a}.'],
  horasAntes: ['Horas, igual que la vez pasada', 'Hours, same as last time', '지난번과 같은 시간이에요'],
  kmEn: ['en {h} h de trabajo', 'in {h} h of work', '{h}시간 일할 때'],
  kmUnos: ['Recorrido: unos {n} km', 'Distance: about {n} km', '달린 거리 약 {n}km'],
  deGasMas: ['Se le suman {q} que quedaban de antes.', 'Plus {q} left over from before.', '전에 넣고 남은 {q}도 더했어요.'],
  reves: ['Los {d} apuntados van al revés, pero son pocos.', 'Your logged {d} point the other way, but there are few.', '적어 두신 {d}만 보면 반대지만 아직 며칠 안 돼요.'],
  delDia: ['del día', 'daily', '하루'],
  sinGas: ['Falta la gasolina: se descuenta cuando apunte la que eche.', 'Gas isn’t in yet: it comes off once you log a fill-up.', '기름값은 아직 빠지지 않았어요. 넣은 날 적으면 계산돼요.'],
  noSeKm: ['No sé', 'Not sure', '잘 모르겠어요'],
  qKmA: ['Más o menos. Solo se pregunta hoy: es para calcular el desgaste de la moto.', 'Roughly. We only ask today, to work out bike wear.', '대략이면 돼요. 정비비 계산에 필요해서 오늘 한 번만 여쭤봐요.'],
  ayer: ['¿Trabajó ayer {d}?', 'Did you work yesterday, {d}?', '어제 {d}에도 일하셨어요?'],
  unaDe: ['Uno de los dos solo lo ha apuntado un día: todavía puede cambiar.', 'You’ve only logged one of them once, so it could still change.', '한쪽은 하루만 적어서 바뀔 수 있어요.'],
  kmSup: ['Es un supuesto. Ponga los suyos.', 'This is a guess. Enter yours.', '짐작한 값이에요. 실제 거리로 바꿔 주세요.'],
  cuandoA: ['Ponga cuántos km lleva desde el último cambio y le decimos cuándo le toca.', 'Enter the km since the last change and we’ll tell you when it’s due.', '마지막 교체 후 달린 거리를 적으면 언제 갈아야 하는지 알려 드려요.'],
  cuandoFue: ['Poner cuándo lo cambió', 'Add when you last changed it', '마지막 교체 시점 적기'],
  vaciaYa: ['Todavía no apunta nada esta semana.', 'Nothing logged yet this week.', '이번 주에는 아직 적은 기록이 없어요.'],
  porRatoSG: ['Lo que deja cada hora. Falta la gasolina: se descuenta cuando apunte la que eche.', 'What each hour pays. Gas isn’t in yet: it comes off once you log a fill-up.', '한 시간에 남는 돈. 기름값은 넣은 날 적으면 빠져요.'],
  parejoH: ['sus horarios le dejaron casi lo mismo por hora', 'your hours all paid about the same', '일한 시간대마다 비슷하게 남았어요'],
  igualSiempre: ['{a} le quedó casi lo mismo que las otras {n} veces.', '{a}, about the same as the other {n} times.', '{a}에는 지난 {n}번과 비슷하게 남았어요.'],
  mucho: ['Esa cantidad es muy grande. Revísela.', 'That number looks too big. Check it.', '숫자가 너무 커요. 다시 확인해 주세요.'],
  faltaDura: ['Toque para cuántos días le alcanza esa gasolina', 'Tap how many days that gas will last', '그 기름으로 며칠 탈지 눌러 주세요'],
  sinH: ['faltan las horas', 'hours missing', '시간을 안 적었어요'],
  cadaH: ['{a}, cada hora le deja', '{a}, each hour pays you', '{a}, 한 시간에 남는 돈'],
  noSe: ['Falta ver', 'Not yet known', '아직 몰라요'],
  cual: ['¿A qué hora le conviene salir?', 'Which hours pay you best?', '언제 나가야 더 남을까요?'],
  finde: ['De viernes a domingo:', 'Fri–Sun:', '금~일요일 기준'],
  entreS: ['De lunes a jueves:', 'Mon–Thu:', '월~목요일 기준'],
  qCuando: ['¿En qué horario trabajó hoy?', 'When did you work today?', '오늘 언제 일하셨어요?'], escoja: ['Toque primero el horario en que trabajó', 'First tap when you worked', '일한 때를 먼저 눌러 주세요'], soloTotal: ['Solo sé el total', 'I only know the total', '하루 합계만 알아요'], separar: ['Separar por horario', 'Split by time of day', '시간대로 나누기'], todoDia: ['Todo el día', 'Whole day', '하루 전체'],
  cuantasH: ['¿Cuántas horas?', 'How many hours?', '몇 시간?'], mediaH: ['Media hora más', 'Half an hour more', '30분 더하기'], faltaH: ['Falta tocar cuántas horas', 'Tap how many hours', '몇 시간 일했는지 눌러 주세요'], kmHoy: ['Recorrido: {n} km', 'Distance: {n} km', '달린 거리 {n}km'],
  unaHora: ['cada hora le dejó {q}', 'each hour left you {q}', '한 시간에 {q} 남았어요'], separeA: ['Si otro día separa por horario, verá cuál le conviene más.', 'Split a day by time and you’ll see which one pays more.', '시간대로 나눠 적으면 언제가 더 남는지 비교해 드려요.'], otroRato: ['Cuando trabaje en otro horario, aquí verá cuál le deja más.', 'Work a different time and you’ll see which one pays more.', '다른 시간대에도 일해 보면 어느 쪽이 나은지 비교해 드려요.'],
  masSiempre: ['{a}, {q} más por hora que las otras {n} veces.', '{a}, {q} more an hour than the other {n} times.', '{a}에는 지난 {n}번보다 한 시간에 {q} 더 남았어요.'], menosSiempre: ['{a}, {q} menos por hora que las otras {n} veces.', '{a}, {q} less an hour than the other {n} times.', '{a}에는 지난 {n}번보다 한 시간에 {q} 덜 남았어요.'],
  vaGanando: ['lo que mejor le ha ido', 'best so far', '지금까지 더 남은 때'], contra: ['{q}, contra {r} {b}.', '{q}, versus {r} {b}.', '{q}. {b}에는 {r}.'], una: ['Es solo un día de cada uno: todavía puede cambiar.', 'That’s just one day of each, so it could still change.', '아직 하루씩만 적어서 바뀔 수 있어요.'], pocas: ['Con lo que lleva apuntado, todavía puede cambiar.', 'It could still change with more days logged.', '기록이 더 쌓이면 바뀔 수 있어요.'], sinRatos: ['Separe un día por horario y aquí verá cuál le deja más.', 'Split a day by time and you’ll see which hours pay more.', '시간대로 나눠 적으면 언제가 더 남는지 여기에 나와요.'], 
  soloHoy: ['Hoy,', 'Today,', '오늘'], mismasH: ['mismas horas', 'same hours', '같은 시간'], planDe: ['Aproximado, con {d} apuntados.', 'Rough estimate from {d} of records.', '{d} 기록으로 어림잡은 값이에요.'],
  empezar: ['Apuntar mi día', 'Log my day', '내 하루 적기'], qHoja: ['¿Cuánto hizo hoy?', 'What did you make today?', '오늘 얼마 버셨어요?'], qHojaD: ['¿Cuánto hizo ese día?', 'What did you make that day?', '그날 얼마 버셨어요?'], gasolinaT: ['Gasolina', 'Gas', '기름값'], sigA: ['Siguiente: {x}', 'Next: {x}', '다음: {x}'],
  minT: ['Contando todos sus días, el promedio {a} es {q}. Lo sube un pedido que pague más de:', 'Over all your days, your {a} average is {q}. An order lifts it if it pays more than:', '지금까지 {a} 평균은 {q}이에요. 이보다 많이 주는 주문이면 올라가요'], minutos: ['{n} min', '{n} min', '{n}분'], minL: ['{f}un pedido de 5 km conviene desde', '{f}a 5 km order is worth it from', '{f}5km 주문은 이 금액부터 이득'], minP: ['Qué pedidos le suben el promedio', 'Which orders lift your average', '평균을 올려 주는 주문'],
  minA: ['Los pedidos que pagan más que esto le suben el promedio por hora. Los que pagan menos, lo bajan.', 'Orders that pay more than this lift your hourly average. Orders that pay less pull it down.', '이보다 많이 주는 주문은 시간당 평균을 올리고, 적게 주는 주문은 평균을 내려요.'], minDe: ['De dónde sale', 'Where this comes from', '계산 방법'], minDeA: ['Un pedido debe pagar su tiempo, según lo que ya gana por hora en ese horario, y sus km: cada uno le cuesta {k} en gasolina y desgaste. Contamos 12 minutos para recoger y entregar, y 3 por km. Si le toca esperar más, pida más.', 'An order has to cover your time, at what an hour already pays you, and your distance: each km costs {k} in gas and wear. We count 12 minutes to pick up and drop off, plus 3 per km. If you usually wait longer, aim higher.', '주문 하나가 내 시간값(그 시간대에 한 시간 남는 돈)과 거리값(1km에 기름값과 정비비 {k})을 모두 넘어야 해요. 받고 건네는 데 12분, 1km에 3분으로 계산했어요. 더 오래 기다리는 편이면 더 높게 잡으세요.'], minNo: ['Es una guía, no una regla: en algunas aplicaciones rechazar baja su calificación. Véala antes de salir y quédese con dos o tres números.', 'It’s a guide, not a rule: some apps lower your rating when you decline. Check it before you head out and remember two or three numbers.', '규칙이 아니라 참고용이에요. 거절하면 등급이 내려가는 앱도 있어요. 나가기 전에 보고 두세 개만 외워 두세요.'],
  fr_mE: ['en la mañana', 'in the morning', '아침'], fr_dE: ['al mediodía', 'at midday', '점심'], fr_tE: ['en la tarde', 'in the afternoon', '오후'], fr_nE: ['en la noche', 'at night', '밤'],
  fr_mH: ['a la mañana', 'morning ones', '아침'], fr_dH: ['al mediodía', 'midday ones', '점심'], fr_tH: ['a la tarde', 'afternoon ones', '오후'], fr_nH: ['a la noche', 'night ones', '밤'],
  
  plan: ['Arme su mejor semana', 'Plan your best week', '더 버는 한 주 짜 보기'], planT: ['Su semana', 'Your week', '한 주 계획'], quedarian: ['A la semana le quedarían', 'You’d keep each week', '한 주에 남을 돈'], planA: ['Lo que suele dejar una hora. Con ~, ese día no lo ha trabajado: sale de otros días. Los cambios llevan borde.', 'What an hour usually pays you. ~ means you haven’t worked that day: it’s from other days. Changes get an outline.', '보통 한 시간에 남는 돈이에요. ~는 그 요일에 일한 적이 없어 다른 요일로 짐작한 값이고, 바뀐 칸에는 테두리가 있어요.'],
  planYa: ['Eso le quedó en sus últimos 7 días. Toque un horario y vea qué cambia.', 'That’s what you kept in your last 7 days. Tap a time and see what changes.', '지난 7일 동안 남은 돈이에요. 시간대를 눌러 바꿔 보세요.'], planIgual: ['Queda igual: con lo apuntado no hay un cambio mejor.', 'No change: nothing you’ve logged beats this.', '지금과 같아요. 적은 기록으로는 더 나은 방법이 없어요.'], planMas: ['{q} más que esos 7 días ({h})', '{q} more than those 7 days ({h})', '지난 7일보다 {q} 더 남아요 ({h})'], planMenos: ['{q} menos que esos 7 días ({h})', '{q} less than those 7 days ({h})', '지난 7일보다 {q} 덜 남아요 ({h})'],
  planMejor: ['Cambiar a lo que más deja', 'Switch to what pays most', '더 많이 남게 바꾸기'], planUsual: ['Volver a mis últimos 7 días', 'Back to my last 7 days', '지난 7일로 되돌리기'], planNo: ['Todavía no ha trabajado {a}. Pruébelo un día y aquí sale.', 'You haven’t worked {a} yet. Try it once and it shows up here.', '{a}에는 아직 일해 보지 않으셨어요. 한 번 해 보면 여기에 나와요.'],
  fr_m: ['Mañana', 'Morning', '아침'], fr_d: ['Mediodía', 'Midday', '점심'], fr_t: ['Tarde', 'Afternoon', '오후'], fr_n: ['Noche', 'Night', '밤'],
  fr_mD: ['de la mañana', 'morning', '아침'], fr_dD: ['del mediodía', 'midday', '점심'], fr_tD: ['de la tarde', 'afternoon', '오후'], fr_nD: ['de la noche', 'night', '밤'],
  
  frh_m: ['5 a 11', '5–11 am', '5시~11시'], frh_d: ['11 a 3', '11 am–3 pm', '11시~3시'], frh_t: ['3 a 6', '3–6 pm', '3시~6시'], frh_n: ['6 en adelante', '6 pm on', '6시 이후'],
  
  porHs: ['{q} por hora', '{q} an hour', '한 시간에 {q}'],
  porRato: ['Cada hora, ya sin gasolina ni desgaste', 'What each hour pays, after gas and bike wear', '기름값과 정비비를 뺀 한 시간 수입'], verGastos: ['Ver gastos', 'See costs', '비용 보기'],
  valeMas: ['cada hora {a} le deja {q} más que {b}', 'each hour {a} pays {q} more than {b}', '{a}에는 {b}보다 한 시간에 {q} 더 남아요'], unRato: ['cada hora {a} le dejó {q}', 'each hour {a} paid {q}', '{a}에는 한 시간에 {q} 남았어요'], parejo: ['todas las horas le dejaron casi lo mismo', 'every hour paid about the same', '어느 때나 비슷하게 남았어요'],
  
  mejorRato: ['Su mejor marca {a}: {q}.', 'Your best yet {a}: {q}.', '{a} 최고 기록이에요. {q}.'], 
  manana: ['Para el {d}, ', 'Tomorrow, {d}: ', '내일 {d}, '], esteDia: ['Hoy {d}, ', 'Today, {d}: ', '오늘 {d}, '], salga: ['le conviene más', 'your best bet', '나가기 좋은 때'], 
  mapa: ['Sus horarios', 'Your hours', '내가 일한 시간'], vez: ['{n} vez', '{n} time', '{n}번'], veces: ['{n} veces', '{n} times', '{n}번'], sinProbar: ['todavía no lo ha probado', 'not tried yet', '아직 일해 보지 않았어요'], mandarR: ['Compartir', 'Share', '공유하기'], imgA: ['Mi mejor hora para trabajar', 'My best time to work', '내가 제일 잘 버는 때'], imgB: ['Vale {n} veces una hora {b}', 'Worth {n}× a {b} hour', '{b} 한 시간의 {n}배'],
  alInicio: ['Ir a Hoy', 'Go to Today', '오늘 화면으로'], sinGuardar: ['No se guardó lo que estaba apuntando.', 'What you were entering wasn’t saved.', '적던 내용은 저장되지 않았어요.'], seguir: ['Seguir', 'Keep going', '이어서 적기'],
  
  gasMucho: ['¿Seguro que echó {q}? Es más de lo que hizo. Si está bien, toque otra vez.', 'Did you really spend {q}? That’s more than you made. If so, tap again.', '기름값이 {q} 맞나요? 번 돈보다 많아요. 맞으면 한 번 더 눌러 주세요.'],
  
  enN: ['en {n} de trabajo', 'in {n} of work', '일하는 날 {n} 뒤'],
  hoy: ['Hoy', 'Today', '오늘'], semana: ['Semana', 'Week', '이번 주'], moto: ['La moto', 'Bike', '오토바이'],
  yaTengo: ['Ya la usaba: recuperar mis datos', 'Used it before? Restore my data', '전에 쓰셨나요? 기록 불러오기'], gastos: ['Gastos', 'Costs', '비용'], 
  apuntarHoy: ['Apuntar lo de hoy', 'Log today', '오늘 번 돈 적기'], apuntarOtro: ['Apuntar otro día', 'Log another day', '다른 날 적기'],
  
  
  intro: ['Cuánto le deja repartir en moto', 'What your delivery days really pay', '배달 기사 수입 장부'], introA: ['Apunte lo que hizo en el día. Verá cuánto le quedó de verdad y a qué hora le rinde más.', 'Log what you made today. See what you really kept and which hours pay you best.', '오늘 번 돈을 적으면 진짜 남은 돈과 언제 일해야 더 버는지 알려 드려요.'],
  verIntro: ['Cómo funciona', 'How it works', '앱 소개 다시 보기'], politica: ['Privacidad', 'Privacy', '개인정보처리방침'],
  qGas: ['¿Echó gasolina?', 'Did you get gas?', '기름 넣으셨어요?'], noEche: ['Hoy no eché', 'No gas today', '안 넣었어요'], dura: ['¿Para cuántos días le alcanza?', 'How many work days will it last?', '며칠 정도 탈 수 있나요?'],
  gasAntes: ['Queda de antes: {q} para hoy', 'Left from last time: {q} today', '지난번 기름에서 {q} 계산'],
  otroG: ['Tuve otro gasto', 'Add another cost', '다른 지출 추가'], qOtro: ['¿Cuánto más gastó?', 'What else did you spend?', '그 밖에 얼마 쓰셨어요?'], qOtroA: ['Comida, parqueo, una llanta pinchada…', 'Food, parking, a flat…', '밥값, 주차비, 펑크 수리비 등'],
  sig: ['Siguiente', 'Next', '다음'], listo: ['Listo', 'Done', '완료'], guardar: ['Guardar', 'Save', '저장'],
  entro: ['Hizo', 'Made', '번 돈'], quedo: ['Le quedó', 'You kept', '남은 돈'], quedoHoy: ['Hoy le quedaron', 'You kept today', '오늘 남은 돈'], puso: ['Hoy salió perdiendo', 'You lost money today', '오늘은 적자예요'], pusoDia: ['Ese día salió perdiendo', 'You lost money that day', '이날은 적자예요'],
  gas: ['Gasolina', 'Gas', '기름'], motoC: ['Desgaste de la moto', 'Bike wear', '오토바이 정비비'], fijoC: ['Cuota y pagos fijos', 'Loan and bills', '할부·고정비'], otroC: ['Otros gastos', 'Other costs', '기타 지출'],
  porHora: ['{q} por hora', '{q} an hour', '시간당 {q}'], deEntro: ['de los {q} que hizo', 'of the {q} you made', '번 돈 {q} 중에서'],
  masHora: ['{q} más por hora que en sus últimos días', '{q} an hour more than your recent days', '요즘보다 시간당 {q} 더 남았어요'], menosHora: ['{q} menos por hora que en sus últimos días', '{q} an hour less than your recent days', '요즘보다 시간당 {q} 덜 남았어요'], igualHora: ['Más o menos igual que en sus últimos días', 'About the same as your recent days', '요즘이랑 비슷해요'],
  estimado: ['estimado', 'estimated', '추정'],
  sumarCuota: ['¿Paga la moto? Agregar la cuota', 'Paying off the bike? Add the loan', '할부가 있다면 추가하기'],
  recHora: ['Su mejor día por hora hasta ahora', 'Your best day per hour so far', '시간당 가장 많이 남은 날이에요'], recDia: ['Nunca le había quedado tanto en un día', 'The most you’ve ever kept in one day', '하루에 가장 많이 남은 날이에요'], pasoSem: ['Ya le quedó más que en toda la semana pasada ({q})', 'You’ve already beaten all of last week ({q})', '벌써 지난주 전체({q})보다 많이 남았어요'],
  
  
  
  
  verMes: ['Ver el mes', 'See the month', '한 달 보기'], masMes: ['{q} más que en {m}', '{q} more than {m}', '{m}보다 {q} 많아요'], menosMes: ['{q} menos que en {m}', '{q} less than {m}', '{m}보다 {q} 적어요'], mismoDia: ['(hasta el mismo día)', '(through the same day)', '(같은 날짜까지 비교)'], mesVacio: ['No hay nada apuntado este mes.', 'Nothing logged this month.', '이 달에는 적은 기록이 없어요.'],
  calA: ['Cada cuadro es un día: arriba lo que le quedó, abajo lo que gastó.', 'Each square is a day: what you kept on top, what you spent below.', '한 칸이 하루예요. 위쪽은 남은 돈, 아래쪽은 쓴 돈이에요.'], enQue: ['En qué se fue', 'Where it went', '어디에 썼나'], mejorMes: ['El mejor día', 'Best day', '가장 많이 남은 날'], porMes: ['Mes a mes', 'Month by month', '달마다 남은 돈'],
  gasT: ['Gasolina', 'Gas', '기름'], porKm: ['Gasta por km', 'Cost per km', 'km당 기름값'], rindeFalta: ['Con {n} más de trabajo verá cuánto gasta por km.', 'After {n} more of work you’ll see your cost per km.', '{n}만 더 적으면 km당 기름값을 보여 드려요.'], rindeEsp: ['en los últimos días', 'over your recent days', '최근 며칠 기준'], rindeMas: ['{n}% más que el mes anterior', '{n}% more than the month before', '한 달 전보다 {n}% 늘었어요'], rindeMenos: ['{n}% menos que el mes anterior', '{n}% less than the month before', '한 달 전보다 {n}% 줄었어요'], rindeIgual: ['Igual que el mes anterior', 'Same as the month before', '한 달 전과 비슷해요'],
  rindeOjo: ['Si la gasolina no subió, revise la presión de las llantas, la cadena y el filtro de aire.', 'If gas prices didn’t go up, check tire pressure, the chain and the air filter.', '기름값이 오른 게 아니라면 타이어 공기압, 체인, 공기 필터를 확인해 보세요.'], rindeT: ['Rendimiento', 'Mileage', '연비'], rindeA: ['Ponga cuánto paga por {u}', 'Enter what you pay per {u}', '{u}당 가격을 적으면 계산해 드려요'], precioDe: ['con el {u} a {q}', 'at {q} per {u}', '{u}당 {q} 기준'], galon: ['galón', 'gallon', '갤런'], litro: ['litro', 'liter', '리터'], qGalon: ['¿A cuánto paga el galón?', 'What do you pay per gallon?', '갤런당 얼마에 넣으세요?'], qLitro: ['¿A cuánto paga el litro?', 'What do you pay per liter?', '리터당 얼마에 넣으세요?'], qLitroA: ['El precio de la última vez basta.', 'Your last fill-up price is fine.', '마지막으로 넣은 가격이면 충분해요.'],
  
  deGas: ['Echó {q} el {d}. Se reparten en {n} de trabajo.', 'You spent {q} on {d}, split over {n} of work.', '{d}에 넣은 {q}어치를 일하는 {n}로 나눴어요.'], deMoto: ['{n} km a {q} cada uno, según el precio y la duración de los repuestos.', '{n} km at {q} each, based on what parts cost and how long they last.', '{n} km × km당 {q}. 부품 가격과 교체 주기로 계산했어요.'], deFijo: ['{q} al mes, entre unos {n} días de trabajo.', '{q} a month, split over about {n} work days.', '한 달 {q}, 일하는 날 약 {n}일로 나눴어요.'], deOtro: ['Lo que usted apuntó como otro gasto.', 'What you entered as another cost.', '직접 적으신 다른 지출이에요.'], creditos: ['Créditos', 'Credits', '출처'],
  masSem: ['{q} más que la semana anterior a estas alturas', '{q} more than this point the week before', '한 주 전 이맘때보다 {q} 많아요'], menosSem: ['{q} menos que la semana anterior a estas alturas', '{q} less than this point the week before', '한 주 전 이맘때보다 {q} 적어요'],
  borrarTodo: ['Borrar todo', 'Delete everything', '모든 기록 지우기'], borrarTodoQ: ['¿Seguro que quiere borrar todo?', 'Delete everything?', '정말 모두 지울까요?'],
  borrarTodoA: ['Se borran sus {n} apuntados, la meta, la cuota y los datos de la moto. Si guardó una copia aparte, esa no se borra.', 'This deletes your {n} of records, your goal, loan and bike details. Any backup you saved elsewhere stays.', '{n} 동안의 기록과 목표, 할부, 오토바이 정보가 모두 지워져요. 따로 저장한 백업 파일은 지워지지 않아요.'],
  siBorrar: ['Sí, borrar todo', 'Yes, delete everything', '모두 지우기'], noBorrar: ['No, mejor no', 'No, keep it', '취소'], todoBorrado: ['Se borró todo', 'Everything deleted', '모두 지웠어요'],
  corregir: ['Corregir este día', 'Edit this day', '이날 기록 고치기'], otraSalida: ['Trabajé otro rato', 'I worked some more', '오늘 더 일했어요'],
  borrar: ['Borrar este día', 'Delete this day', '이날 지우기'], borrado: ['Se borró el día', 'Day deleted', '지웠어요'], deshacer: ['Deshacer', 'Undo', '되돌리기'], atras: ['Atrás', 'Back', '뒤로'],
  sem0: ['Esta semana', 'This week', '이번 주'], sem1: ['La semana pasada', 'Last week', '지난주'], semDe: ['Semana del {d}', 'Week of {d}', '{d}부터 한 주'], dias1: ['1 día', '1 day', '1일'], diasN: ['{n} días', '{n} days', '{n}일'], horasN: ['{n} h', '{n} h', '{n}시간'],
  vacia: ['No apuntó nada esta semana.', 'Nothing logged this week.', '이 주에는 적은 기록이 없어요.'],
  meta: ['Meta de la semana', 'Weekly goal', '이번 주 목표'], ponerMeta: ['Poner una meta', 'Set a goal', '목표 정하기'], faltan: ['Le faltan {q} para llegar a {m}', '{q} to go to reach {m}', '목표 {m}까지 {q} 남았어요'], cumplida: ['¡Llegó a su meta de {m}!', 'You hit your {m} goal!', '목표 {m} 달성!'], qMeta: ['¿Cuánto quiere que le quede a la semana?', 'How much do you want to keep each week?', '일주일에 얼마를 남기고 싶으세요?'], qMetaA: ['Ya sin gastos. Ponga cero para quitar la meta.', 'After costs. Enter zero to remove the goal.', '비용을 뺀 금액이에요. 목표를 없애려면 0을 적어 주세요.'],
  mejor: ['Los {a} le va mejor: {q} por hora. Los {b}, {r}.', '{a} is your best day at {q} an hour. {b}: {r}.', '{a}에 가장 잘 벌어요. 시간당 {q}, {b}은 {r}이에요.'],
  compartir: ['Compartir mi semana', 'Share my week', '이번 주 공유하기'], sinMontos: ['En la imagen no sale cuánto ganó.', 'Your earnings aren’t shown in the image.', '이미지에 번 금액은 나오지 않아요.'],
  cien: ['De cada {c} que hago, me quedan', 'Out of every {c} I make, I keep', '{c} 벌면 내 손에 남는 돈'], cienPie: ['Lo demás se va en gasolina y en la moto.', 'The rest goes to gas and the bike.', '나머지는 기름값이랑 오토바이에 들어가요.'],
  apartado: ['Para los gastos de la moto', 'Bike fund', '오토바이 정비비로 모을 돈'], apartadoA: ['Ya se lo descontamos cada día. Si lo va guardando, el próximo servicio no lo agarrará sin dinero.', 'Already taken out of each day. Set it aside and the next repair won’t catch you broke.', '매일 남은 돈에서 이미 뺀 금액이에요. 따로 모아 두면 정비할 때 목돈 걱정이 없어요.'],
  aceite: ['Aceite', 'Oil', '엔진오일'], trasera: ['Llanta de atrás', 'Rear tire', '뒷타이어'], delantera: ['Llanta de adelante', 'Front tire', '앞타이어'], cadena: ['Cadena y sprockets', 'Chain and sprockets', '체인과 스프라켓'], frenos: ['Frenos', 'Brakes', '브레이크'], servicio: ['Servicio', 'Tune-up', '정기 점검'],
  enDias: ['le toca en unos {n} días de trabajo', 'due in about {n} work days', '일하는 날로 약 {n}일 뒤'], yaToca: ['Ya le toca', 'Due now', '교체할 때가 됐어요'], kmDe: ['{a} de {b} km', '{a} of {b} km', '{b} km 중 {a} km'],
  yaCambie: ['Ya lo cambié', 'I changed it', '교체했어요'], qCosto: ['¿Cuánto le costó?', 'How much was it?', '얼마 드셨어요?'], qCostoA: ['De hoy en adelante usamos este precio.', 'We’ll use this price from now on.', '앞으로는 이 가격으로 계산할게요.'], precio: ['Precio', 'Cost', '가격'], cada: ['Se cambia cada (km)', 'Change every (km)', '교체 주기(km)'], lleva: ['Km desde el último cambio', 'Km since last change', '마지막 교체 후 달린 거리(km)'], ejemplo: ['precio de ejemplo', 'sample price', '예시 가격'],
  cubierto: ['Tenía apartados {a} y le costó {b}.', 'You had {a} set aside. It cost {b}.', '모아 둔 돈 {a}, 실제 비용 {b}'],
  intervalo: ['Son números de referencia. Hágale caso primero al manual o a su mecánico.', 'These are rough numbers. Go with your manual or mechanic first.', '참고용 숫자예요. 오토바이 설명서나 정비사 말을 먼저 따라 주세요.'],
  cuota: ['Cuota y pagos del mes', 'Loan and monthly bills', '매달 나가는 돈'], qFijo: ['¿Cuánto paga al mes?', 'How much do you pay a month?', '한 달에 얼마 나가세요?'], qFijoA: ['Cuota de la moto, seguro, plan del teléfono. Se reparte entre los días que trabaja.', 'Bike loan, insurance, phone plan. We split it across your work days.', '오토바이 할부, 보험료, 휴대폰 요금이요. 일하는 날에 나눠서 뺄게요.'],
  kmDia: ['Km en un día normal', 'Km on a usual day', '평소 하루에 달리는 거리(km)'], qKm: ['¿Cuántos km hizo?', 'How many km?', '몇 km 달리셨어요?'], agregar: ['Agregar', 'Add', '추가'],
  ajustes: ['Ajustes', 'Settings', '설정'], idioma: ['Idioma', 'Language', '언어'], moneda: ['Moneda', 'Currency', '통화'], 
  copia: ['Guardar una copia', 'Save a backup', '백업 저장'], traer: ['Usar una copia guardada', 'Restore a backup', '백업 불러오기'], hoja: ['Pasar a Excel', 'Export to Excel', '엑셀로 내보내기'], copiaMala: ['Ese archivo no es de Me Quedó.', 'That’s not a Me Quedó backup.', 'Me Quedó 백업 파일이 아니에요.'], copiaOk: ['Listo, se recuperaron {n} días', 'Done. {n} days restored', '{n}일 기록을 불러왔어요'], traerSeguro: ['Tiene {a} días aquí. ¿Los cambia por los {b} de la copia?', 'You have {a} days here. Replace them with the {b} in the backup?', '지금 있는 {a}일 기록을 지우고 백업의 {b}일로 바꿀까요?'], cambiarla: ['Cambiar', 'Replace', '바꾸기'],
  privado: ['Todo se queda en su teléfono. No pedimos cuenta ni ubicación.', 'Everything stays on your phone. No account, no location.', '모든 기록은 이 휴대폰에만 저장돼요. 가입도, 위치 정보도 필요 없어요.'],
  ver1: ['Mostrar cantidades', 'Show amounts', '금액 보기'], ocultar: ['Ocultar cantidades', 'Hide amounts', '금액 가리기'], qDia: ['¿Qué día fue?', 'Which day?', '언제 일하셨어요?'], nadaEnt: ['Primero ponga cuánto hizo', 'Enter what you made first', '번 돈을 먼저 적어 주세요'], guardado: ['Guardado', 'Saved', '저장했어요'], borrarNum: ['Borrar', 'Delete', '지우기'], 
  cab: ['Fecha,Hizo,Gasolina,Moto,Pagos fijos,Otros gastos,Le quedó,Horas,Km', 'Date,Made,Gas,Bike,Bills,Other costs,Kept,Hours,Km', '날짜,번 돈,기름,오토바이 정비비,고정비,기타 지출,남은 돈,시간,km'],
};
export const IDIOMAS = { es: 'Español', en: 'English', ko: '한국어' };
let L = 0, cod = 'es';
export const poner = c => { cod = c; L = { es: 0, en: 1, ko: 2 }[c] ?? 0; document.documentElement.lang = c; };
export const t = (k, v = {}) => { if (!D[k]) throw new Error('texto ' + k); return D[k][L].replace(/\{(\w+)\}/g, (_, x) => v[x]); };
export const idioma = () => cod;
const LOC = { es: 'es-GT', en: 'en-US', ko: 'ko-KR' };
export const dia = (d, o = 'short') => d.toLocaleDateString(LOC[cod], { weekday: o });
export const diaPl = n => { const x = dia(new Date(2026, 1, 1 + n), 'long'); return cod === 'es' && !x.endsWith('s') ? x + 's' : x; };
export const fechaT = d => d.toLocaleDateString(LOC[cod], { weekday: 'long', day: 'numeric', month: 'long' });
export const fechaC = d => d.toLocaleDateString(LOC[cod], { day: 'numeric', month: 'short' });
export const mesT = d => d.toLocaleDateString(LOC[cod], { month: 'long' });
export const horaT = d => d.toLocaleTimeString(LOC[cod], { hour: 'numeric', minute: '2-digit' });
export const _D = D;
