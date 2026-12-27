import type { Raya } from './tipos.ts';
/** Todo el temario repartido en hojas: primero se lee la hoja y enseguida se contestan sus preguntas. */
export type Trio = [string, string, string];
export type Pieza =
  /** Lo que hay que ver de un golpe: a la izquierda el dato, a la derecha qué es. */
  | { k: 'tabla'; t?: Trio; f: [string | Trio, Trio][] }
  | { k: 'senales'; ids: string[] }
  | { k: 'rayas'; f: [Raya, Trio][] }
  | { k: 'colores'; f: [string, Trio, Trio][] }
  | { k: 'cruces'; f: [string, Trio][] }
  | { k: 'dibujos'; f: [string, Trio][] }
  /** Una frase para que se quede. */
  | { k: 'truco'; x: Trio };
export type Hoja = { id: string; t: Trio; /** señal o dibujo que la identifica en la lista */ icono: string; items: string; p: Pieza[] };
const S = (ids: string) => ids.split(' ').map((x) => `s-${x}`).join(' ');
const MANDAN = 'alto ceda noEstacionar horario silencio velMax pesoMax alturaMax anchoMax';
const GIROS = 'noDerecha noIzquierda noVuelta noAdelantar unaVia dobleVia noCamiones noVehiculos noCarretas noCiclistas noPeatones';
const CAMINO = 'curvaCerrada curva curvas curvasPron ye te cruce lateral lateralInc estrecho puente';
const PELIGRO = 'tren trenBarrera resbaloso pendiente derrumbes peatones escuela ninos ganado alturaProx anchoProx';
const GUIAN = 'hospital primeros gasolinera mecanico restaurante telefono parada aeropuerto turicentro silla destino kilometro';
export const HOJAS: Hoja[] = [
  { id: 'mandan', t: ['Señales que mandan', 'Signs that give orders', '지시·규제 표지판'], icono: 'alto', items: `${S(MANDAN)} y3 y4 y8 y10 o41`, p: [
    { k: 'senales', ids: MANDAN.split(' ') },
    { k: 'truco', x: ['Casi todas las que mandan son un rectángulo blanco de pie. ALTO va en rojo porque no hacerle caso puede causar un accidente grave. No respetar ALTO, altura o ancho cuesta Q200.', 'Most signs that give orders are upright white rectangles. The stop sign is red because ignoring it can cause a serious crash. Ignoring ALTO, height or width costs Q200.', '지시하는 표지판은 대부분 세로로 긴 흰 네모예요. ALTO가 빨간 것은 어기면 큰 사고가 날 수 있기 때문이에요. ALTO, 높이, 너비를 어기면 Q200이에요.'] },
  ] },
  { id: 'giros', t: ['Por dónde no se pasa', 'Where you can’t go', '갈 수 없는 길'], icono: 'noAdelantar', items: `y11 ${S(GIROS)} o7`, p: [
    { k: 'truco', x: ['Círculo rojo con raya: prohibido lo que está dibujado. Las flechas de UNA VÍA y DOBLE VÍA son negras y no prohíben: te dicen hacia dónde se circula.', 'Red circle with a slash: whatever’s drawn is forbidden. The UNA VÍA (one way) and DOBLE VÍA (two way) signs are black and don’t forbid: they show which way traffic goes.', '빨간 동그라미에 사선이면 그려진 것이 금지예요. 검은 UNA VÍA(일방통행)와 DOBLE VÍA(양방향)는 금지가 아니라 차가 가는 방향을 알려 줘요.'] },
    { k: 'senales', ids: GIROS.split(' ') },
  ] },
  { id: 'pintura', t: ['Lo pintado en la calle', 'What’s painted on the road', '노면 표시'], icono: 'raya', /* las de líneas van salteadas con las demás: seguidas cansaban a casi todos */ items: 'h1 h3 h9 h4 o23 h12 h7 h2 e5 h13 h8 h14 h16 h5 h11 h6 o30 h15 h10', p: [
    { k: 'rayas', f: [
      ['amarilla', ['Amarilla continua: vienen de frente y no se rebasa', 'Solid yellow: oncoming traffic, no passing', '노란 실선: 맞은편에서 차가 와요. 추월 금지']],
      ['amarillaD', ['Amarilla cortada: rebasás si el otro carril está libre', 'Broken yellow: pass if the other lane is clear', '노란 점선: 맞은편이 비면 추월할 수 있어요']],
      ['doble', ['Doble continua: no rebasa nadie', 'Double solid: nobody passes', '실선 두 줄: 양쪽 다 추월 금지']],
      ['mixtaD', ['Continua y cortada: manda la de tu lado. Aquí sí rebasás.', 'Solid and broken: go by the one on your side. Here you may pass.', '실선과 점선: 내 쪽 선을 따라요. 여기서는 추월할 수 있어요']],
      ['dobleD', ['Doble cortada: carril reversible, cambia según la hora', 'Double broken: reversible lane, changes by time of day', '점선 두 줄: 가변 차로, 시간마다 방향이 바뀜']],
      ['chevron', ['Puntas de flecha: guardá distancia', 'Arrowheads: keep your distance', '화살촉 무늬: 앞차와 거리를 둬요']],
      ['blanca', ['Blanca continua: van con vos, no cambiés de carril', 'Solid white: same direction, stay in your lane', '흰 실선: 같은 방향. 차로를 바꾸면 안 돼요']],
      ['blancaD', ['Blanca cortada: podés cambiar de carril', 'Broken white: you may change lanes', '흰 점선: 차로를 바꿔도 돼요']],
      ['alto', ['Blanca ancha: hasta aquí llegás para detenerte', 'Wide white line: stop here', '굵은 흰 선: 여기까지 와서 멈춰요']],
      ['cebra', ['Cebra: nadie se estaciona encima', 'Crosswalk: nobody parks on it', '횡단보도: 그 위에는 누구도 주차 못 해요']],
    ] },
    { k: 'rayas', f: [
      ['rojo', ['Orilla roja: no estacionar, las 24 horas', 'Red curb: no parking, 24 hours a day', '빨간 연석: 24시간 주차 금지']],
      ['azul', ['Parqueo azul: discapacidad, embarazadas y tercera edad', 'Blue parking: people with disabilities, pregnant women, the elderly', '파란 주차 칸: 장애인, 임산부, 노인 자리']],
      ['cruce', ['Cruce amarillo: no entrés si adelante no hay lugar', 'Yellow junction: don’t enter if there’s no room ahead', '노란 교차로: 앞에 자리가 없으면 들어가지 않아요']],
      ['flecha', ['Flecha en tu carril: seguila, aunque te hayás metido por error', 'Arrow in your lane: follow it, even if you got in by mistake', '차로의 화살표: 잘못 들어왔어도 화살표대로 가요']],
    ] },
    { k: 'truco', x: ['Continua no se cruza, cortada sí. Todo lo pintado en el pavimento son señales horizontales.', 'Solid: don’t cross. Broken: you can. Anything painted on the road is a “horizontal sign”.', '이어진 선은 넘지 않고, 끊긴 선은 넘어도 돼요. 길바닥에 칠한 것은 모두 “수평 표시”라고 해요.'] },
  ] },
  { id: 'alcohol', t: ['Alcohol, sueño y teléfono', 'Alcohol, sleep and phone', '술, 졸음, 휴대폰'], icono: 'bottle', items: 'f2 f1 f3 f4 f5 f6 f7 f12 f9 f8 b19 p10 f11 p9 d1 o21', p: [
    { k: 'tabla', t: ['Los 3 riesgos principales', 'The 3 main risks', '3대 위험 요인'], f: [
      ['1', ['Velocidad: la que más choques causa', 'Speed: causes the most crashes', '속도: 사고 원인 1위']], ['2', ['Alcohol', 'Alcohol', '술']], ['3', ['Distractores: lo que te quita la atención', 'Distractions: whatever takes your attention', '주의 분산: 정신을 빼앗는 것']],
    ] },
    { k: 'tabla', t: ['Distractores', 'Distractions', '주의를 빼앗는 것'], f: [
      [['Internos', 'Internal', '차 안'], ['Comer, el teléfono, platicar', 'Eating, the phone, chatting', '음식, 휴대폰, 대화']], [['Externos', 'External', '차 밖'], ['Una valla, un choque ajeno', 'A billboard, someone else’s crash', '광고판, 남의 사고']], [['Tu cuerpo', 'Your body', '내 몸'], ['Sueño y cansancio: pará y descansá', 'Sleepiness, tiredness: stop and rest', '졸음과 피로. 세우고 쉬어요']],
    ] },
    { k: 'tabla', t: ['Lo que hace el alcohol', 'What alcohol does', '술을 마시면'], f: [
      [['Vista', 'Sight', '시력'], ['Borrosa y con menos campo', 'Blurry, with a narrower field', '흐려지고 시야가 좁아져요']], [['Reacción', 'Reaction', '반응'], ['Tardás más', 'You take longer', '느려져요']], [['Euforia', 'Euphoria', '들뜸'], ['Creés que hay menos peligro', 'You think there’s less danger', '위험을 작게 느껴요']],
    ] },
    { k: 'tabla', t: ['Manejar ebrio, aunque no choqués', 'Driving drunk, even with no crash', '음주 운전 (사고가 없어도)'], f: [
      [['1 a 2', '1 to 2', '1~2년'], ['Años sin licencia', 'Years of suspension', '면허 정지 기간']], ['Q5,000', ['Multa mínima. Llega a Q25,000.', 'Minimum fine. Goes up to Q25,000.', '최소 벌금. 최고 Q25,000']], [['El doble', 'Double', '두 배'], ['Si es bus o carga: 2 a 4 años, desde Q10,000', 'For a bus or cargo: 2 to 4 years, from Q10,000', '버스나 화물차는 2~4년, Q10,000부터']], [['Todo', 'All', '전부'], ['Consignan licencia, tarjeta, vehículo y hasta al conductor', 'They take the license, registration card, vehicle and even the driver', '면허, 등록증, 차를 압수하고 운전자까지 데려가요']],
    ] },
    { k: 'tabla', t: ['Lo que distrae las manos y el oído', 'What keeps your hands and ears busy', '손과 귀를 빼앗는 것'], f: [
      [['Teléfono', 'Phone', '휴대폰'], ['En la mano, nunca. Solo con manos libres.', 'Never in your hand. Hands-free only.', '손에 들면 안 돼요. 핸즈프리만 돼요']], [['Audífonos', 'Earphones', '이어폰'], ['Prohibidos, aunque sea bajito', 'Forbidden, even at low volume', '소리가 작아도 금지']],
    ] },
  ] },
  { id: 'velocidad', t: ['Velocidad y distancia', 'Speed and distance', '속도와 거리'], icono: 'velMax', items: 'k1 k2 k3 k4 k5 k6 k7 k8 k9 k10 v2 v3 v4 v1 v7 f10 d8 v5 v6 u11', p: [
    { k: 'tabla', t: ['En la ciudad, en km/h: subí de 10 en 10', 'In town, km/h: go up by tens', '시내(km/h): 10씩 올라가요'], f: [
      ['30', ['Zona escolar', 'School zone', '학교 구역']], ['40', ['Vía local', 'Local street', '동네 길']], ['50', ['Arteria secundaria', 'Secondary arterial', '보조 간선도로']], ['60', ['Arteria principal', 'Main arterial', '주 간선도로']], ['80', ['Vía rápida (aquí salta el 70)', 'Expressway (70 is skipped)', '고속화도로 (70은 없어요)']], ['90', ['Autopista', 'Freeway', '고속도로']],
    ] },
    { k: 'tabla', t: ['Fuera de la ciudad, en km/h', 'Outside town, km/h', '시외(km/h)'], f: [
      ['40', ['Camino, como los de terracería', 'Minor road, such as a dirt road', '비포장길 같은 좁은 길']], ['60', ['Carretera secundaria', 'Secondary highway', '보조 국도']], ['80', ['Carretera principal', 'Main highway', '주요 국도']], ['90', ['Vía rápida: 10 más que en la ciudad', 'Expressway: 10 more than in town', '고속화도로: 시내보다 10 높아요']], ['100', ['Autopista: 10 más que en la ciudad', 'Freeway: 10 more than in town', '고속도로: 시내보다 10 높아요']],
    ] },
    { k: 'tabla', t: ['Para cualquier carro', 'For any car', '모든 승용차'], f: [
      ['3 s', ['Distancia con el de adelante', 'Gap to the car ahead', '앞차와의 간격']], ['60', ['km/h: la mínima en autopista y vía rápida', 'km/h: the minimum on freeways and expressways', 'km/h: 고속도로와 고속화도로의 최저 속도']], ['50', ['km/h: la máxima con gente en la palangana', 'km/h: the maximum with people in the pickup bed', 'km/h: 짐칸에 사람을 태웠을 때 최고 속도']],
    ] },
    { k: 'tabla', t: ['Pesado o con remolque', 'Heavy vehicle or towing', '대형차나 견인차'], f: [
      ['−10', ['km/h en la ciudad', 'km/h in town', 'km/h, 시내']], ['−20', ['Afuera. En carretera secundaria, solo −10.', 'Outside town. On secondary highways, only −10.', '시외. 보조 국도는 −10만']], ['7 s', ['Distancia que pide el Manual', 'Gap the Manual asks for', '교재가 권하는 간격']], ['50 m', ['Mínimo en carretera, para que otro pueda rebasar', 'Minimum on the highway, so others can pass', '국도에서 최소 거리. 다른 차가 추월할 수 있게']],
    ] },
  ] },
  { id: 'camino', t: ['Señales de curvas y cruces', 'Signs for curves and junctions', '커브와 교차로 표지판'], icono: 'curvas', items: `y1 y2 ${S(CAMINO)}`, p: [
    { k: 'senales', ids: CAMINO.split(' ') },
    { k: 'truco', x: ['Rombo amarillo con dibujo negro: te avisa. El dibujo es el camino visto desde arriba.', 'Yellow diamond, black drawing: a warning. The drawing is the road seen from above.', '노란 마름모에 검은 그림은 주의 표지예요. 그림은 위에서 본 길 모양이에요.'] },
  ] },
  { id: 'paso', t: ['¿Quién pasa primero?', 'Who goes first?', '누가 먼저 갈까?'], icono: 'ceda', items: 'x1 x15 x2 x3 x4 x5 x7 x8 x9 g1 g3 g14 g12 e14 a3 b10 r12 r22 o10', p: [
    { k: 'tabla', t: ['En este orden', 'In this order', '이 순서예요'], f: [
      ['1', ['Emergencia con sirena, aunque tenga rojo', 'Emergency vehicle with siren, even on red', '사이렌 켠 긴급 차량 (빨간불이어도)']], ['2', ['Peatón', 'Person on foot', '보행자']], ['3', ['Bicicleta', 'Bicycle', '자전거']], ['4', ['Vehículos de motor', 'Motor vehicles', '자동차와 오토바이']],
    ] },
    { k: 'colores', f: [
      ['#00853F', ['Verde', 'Green', '초록'], ['Luces de ambulancia', 'Ambulance lights', '구급차 경광등']], ['#C4161C', ['Rojo', 'Red', '빨강'], ['Luces de bomberos', 'Fire truck lights', '소방차 경광등']], ['#1B5FAA', ['Azul', 'Blue', '파랑'], ['Luces de policía', 'Police lights', '경찰차 경광등']],
    ] },
    { k: 'cruces', f: [
      ['x2', ['Sin señal, vías locales: la avenida va antes que la calle', 'No signs, local streets: the avenida goes before the calle', '표지판 없는 동네 길: avenida가 calle보다 먼저']],
      ['x3', ['Vías iguales: pasa el que viene por tu derecha', 'Equal roads: whoever comes from your right', '같은 급의 길: 내 오른쪽에서 오는 차가 먼저']],
      ['x4', ['Redondel: pasa el que ya está adentro', 'Roundabout: whoever is already inside', '회전교차로: 이미 안에 있는 차가 먼저']],
      ['x9', ['Virar a la izquierda: esperás al que viene de frente', 'Turning left: wait for oncoming traffic', '좌회전: 맞은편 차를 먼저 보내요']],
    ] },
    { k: 'truco', x: ['El que se mueve, espera: virar, cambiar de carril o salir del parqueo. El pidevías avisa, no da la vía.', 'Whoever makes a move waits: turning, changing lanes, leaving a parking spot. The turn signal informs; it doesn’t give you priority.', '움직임을 바꾸는 쪽이 기다려요. 회전, 차로 변경, 주차 자리에서 나올 때 모두요. 깜빡이는 알림일 뿐 우선권이 아니에요.'] },
  ] },
  { id: 'carretera', t: ['Carretera, puentes y cuestas', 'Highways, bridges and hills', '국도, 다리, 언덕'], icono: 'puente', items: 'o1 o2 o5 o4 o6 o3 o9 o8 o29 o19 o20 o16', p: [
    { k: 'tabla', t: ['Cuando solo cabe uno', 'When only one fits', '한 대만 지날 수 있을 때'], f: [
      [['Puente', 'Bridge', '다리'], ['Pasa el que entró primero', 'Whoever entered first goes', '먼저 들어선 차가 가요']], [['Cuesta', 'Hill', '언덕'], ['Pasa el que sube', 'The one going up goes', '올라가는 차가 가요']],
    ] },
    { k: 'tabla', t: ['En la autopista', 'On the freeway', '고속도로에서'], f: [
      [['Entrar', 'Joining', '들어갈 때'], ['Acelerá en el carril de entrada hasta ir parejo', 'Speed up in the entry lane to match traffic', '들어가는 차로에서 속도를 맞춰요']], [['Salir', 'Leaving', '나갈 때'], ['Frená ya dentro del carril de salida', 'Brake once you’re in the exit lane', '나가는 차로에 들어간 뒤 줄여요']], [['A pie', 'On foot', '걸어서'], ['Prohibido. Con animales o carreta, también.', 'Forbidden. Same with animals or carts.', '금지. 동물이나 수레도 안 돼요']],
    ] },
    { k: 'tabla', t: ['Carriles y luces', 'Lanes and lights', '차로와 불빛'], f: [
      [['Cambiar', 'Changing', '차로 변경'], ['Nunca en el cruce ni justo antes', 'Never at a junction or just before', '교차로와 바로 앞에서는 안 돼요']], [['Reversible', 'Reversible', '가변 차로'], ['Luz baja, también de día', 'Low beams, even by day', '낮에도 하향등']], [['Luz alta', 'High beams', '상향등'], ['Carretera oscura, a más de 40 y sin nadie de frente', 'Dark road, over 40, nobody coming', '어두운 길, 40 넘게, 맞은편이 비었을 때']],
    ] },
    { k: 'truco', x: ['Rápido, mojado o deslumbrado: siempre es bajar la velocidad y dejar más distancia.', 'Fast, wet or dazzled: it’s always slow down and leave more space.', '빠를 때, 젖었을 때, 눈부실 때 모두 속도를 줄이고 거리를 더 둬요.'] },
  ] },
  { id: 'averia', t: ['Equipo, averías y choques', 'Equipment, breakdowns, crashes', '장비, 고장, 사고'], icono: 'triangle', items: 'n1 c4 n2 n3 n4 n5 d6 c11 d4 d12 d5 d2 c1 c2 c3 e9 d3 d11 c16 e10 b8 o11 o32 o38 o39', p: [
    { k: 'tabla', t: ['Lo que el carro lleva por ley', 'What the car must carry', '차에 꼭 있어야 하는 것'], f: [
      ['4', ['Pidevías, uno en cada esquina', 'Turn signals, one per corner', '방향지시등, 모서리마다 하나']], ['2', ['Luces de freno atrás', 'Brake lights at the back', '뒤쪽 브레이크등']], ['2', ['Triángulos reflectivos', 'Reflective triangles', '반사 삼각대']], ['2', ['Placas: adelante y atrás. La de atrás, iluminada.', 'Plates: front and back. The back one lit.', '번호판: 앞과 뒤. 뒤쪽은 조명 필수']], ['1', ['Llanta de repuesto con su herramienta', 'Spare tire with its tools', '예비 타이어와 공구']], ['+', ['Retrovisor interior y exterior, silenciador y cinturones adelante', 'Inside and outside mirrors, muffler, front seat belts', '실내·실외 거울, 소음기, 앞좌석 벨트']], [['No', 'No', '금지'], ['Luces de patrulla ni timón a la derecha', 'Police-style lights or right-hand steering', '경광등, 오른쪽 운전대']],
    ] },
    { k: 'tabla', t: ['Si se te arruina', 'If it breaks down', '차가 고장 나면'], f: [
      ['2 h', ['Para repararlo en la ciudad', 'To fix it in town', '시내에서 고칠 수 있는 시간']], ['12 h', ['En carretera. Después, grúa.', 'On the highway. Then, tow truck.', '국도에서. 그다음은 견인']], ['Q400', ['Por fingir una avería para parquearte', 'For faking a breakdown in order to park', '고장 난 척하고 주차하면']], [['Nunca', 'Never', '금지'], ['Dejarlo en el carril de la izquierda', 'Leaving it in the left lane', '왼쪽 차로에 세워 두기']], ['2 min', ['Parado en un túnel: apagá el motor', 'Stopped in a tunnel: engine off', '터널에 멈췄을 때 시동 끄기까지']],
    ] },
    { k: 'truco', x: ['Choque: 1 parar con luces de emergencia, 2 triángulos, 3 limpiar la vía. En doble vía, un triángulo hacia cada lado.', 'Crash: 1 stop with hazards on, 2 triangles, 3 clear the road. On a two-way road, one triangle facing each way.', '사고가 나면 1 비상등 켜고 정지, 2 삼각대, 3 길 치우기. 양방향 길이면 삼각대를 양쪽에 하나씩.'] },
  ] },
  { id: 'manda', t: ['Agente, semáforo y señales', 'Officer, lights and signs', '경찰, 신호등, 표지판'], icono: 'semRojo', items: 'x14 w15 w17 w16 w18 o40 l8 l9 l10 w29 w26 w27 w28 r7 w24 w25 w30 t21', p: [
    { k: 'tabla', t: ['Si se contradicen, manda el de arriba', 'If they disagree, the top one wins', '서로 다르면 위쪽을 따라요'], f: [
      ['1', ['Agente o inspector escolar', 'Officer or school inspector', '교통경찰이나 학교 앞 지도원']], ['2', ['Señal de obras', 'Roadworks sign', '공사 표지판']], ['3', ['Semáforo', 'Traffic light', '신호등']], ['4', ['Señal vertical', 'Road sign', '세운 표지판']], ['5', ['Pintura en la calle', 'Road marking', '길바닥 표시']], ['=', ['Dos señales iguales: la más restrictiva', 'Two of the same kind: the stricter one', '같은 종류끼리는 더 엄격한 쪽']],
    ] },
    { k: 'dibujos', f: [
      ['semRojoInt', ['Rojo que parpadea: alto completo, después cedés', 'Flashing red: full stop, then yield', '빨간불 깜빡임: 완전히 멈추고 양보']], ['semAmarilloInt', ['Amarillo que parpadea: pasás con cuidado', 'Flashing amber: go with care', '노란불 깜빡임: 조심해서 통과']], ['semAmarillo', ['Amarillo fijo: parás, salvo que ya no alcancés a frenar', 'Steady amber: stop, unless you can’t brake in time', '노란불: 멈춰요. 이미 너무 가까우면 조심해서 통과']], ['semVerdeInt', ['Verde que parpadea: se acaba el tiempo', 'Flashing green: time is running out', '초록불 깜빡임: 시간이 다 됐어요']],
    ] },
    { k: 'truco', x: ['En rojo no se vira a la derecha, salvo que una señal lo permita. Si el semáforo suena, es para ayudar a cruzar a quien no ve.', 'No right turn on red, unless a sign allows it. If a light makes a sound, it’s to help people who can’t see to cross.', '빨간불에는 우회전도 안 돼요. 허용 표지판이 있을 때만 돼요. 신호등 소리는 앞을 못 보는 사람이 건너도록 돕는 거예요.'] },
  ] },
  { id: 'parqueo', t: ['Dónde no te parqueás', 'Where you can’t park', '주차하면 안 되는 곳'], icono: 'noEstacionar', items: 'e2 e1 b6 b5 b4 b3 b7 e4 e7 e8 e6 e12 q1 q2 q3 e3 a6 o33', p: [
    { k: 'tabla', t: ['Los metros que dejás libres', 'Meters to keep clear', '비워 둬야 하는 거리'], f: [
      ['5 m', ['Esquina', 'Corner', '길모퉁이']], ['10 m', ['Antes del paso de peatones', 'Before a crosswalk', '횡단보도 앞']], ['30 m', ['De otro parqueado enfrente, en doble vía', 'From a car parked across a two-way street', '왕복 2차로 건너편에 주차된 차에서']], ['50 m', ['Curvas y cuestas sin vista', 'Curves and blind hills', '커브와 안 보이는 언덕']], ['80 m', ['Antes del tren', 'Before a railway', '철길 앞']], ['100 m', ['Túneles y puentes', 'Tunnels and bridges', '터널과 다리']],
    ] },
    { k: 'tabla', t: ['Qué tan pegado a la orilla', 'How close to the curb', '인도 턱에 얼마나 붙일까'], f: [
      ['25 cm', ['Carro, como máximo', 'Car, at most', '승용차는 최대 이만큼']], ['30 cm', ['Bus, como máximo', 'Bus, at most', '버스는 최대 이만큼']],
    ] },
    { k: 'tabla', t: ['No le tapés el paso a nadie', 'Don’t block anyone’s way', '누구의 길도 막지 않아요'], f: [
      [['Al carro', 'Cars', '차'], ['Doble fila, entrada de casa', 'Double row, driveway', '이중 주차, 차고 입구']], [['Al peatón', 'People', '보행자'], ['Banqueta, rampa, cebra', 'Sidewalk, ramp, crosswalk', '인도, 경사로, 횡단보도']], [['Al bus', 'Buses', '버스'], ['Parada', 'Bus stop', '정류장']], [['Al bombero', 'Firefighters', '소방관'], ['Hidrante', 'Hydrant', '소화전']],
    ] },
    { k: 'tabla', f: [
      ['2 min', ['Menos de dos minutos es parar. Más, es estacionar.', 'Under two minutes is stopping. More is parking.', '2분 미만은 정차, 넘으면 주차예요.']], ['36 h', ['En la calle más de eso: se considera abandonado', 'Longer than that on the street: counts as abandoned', '길에 이보다 오래 두면 버린 차로 봐요']], [['Al dejarlo', 'Leaving it', '세울 때'], ['Motor apagado, freno de mano y en primera o reversa', 'Engine off, handbrake on, in first or reverse', '시동 끄고, 주차 브레이크, 기어는 1단이나 후진']],
    ] },
  ] },
  { id: 'peligro', t: ['Señales de peligro', 'Danger signs', '위험 표지판'], icono: 'ganado', items: `y5 y9 ${S(PELIGRO)} c13`, p: [
    { k: 'senales', ids: PELIGRO.split(' ') },
    { k: 'truco', x: ['Están antes del peligro, para darte tiempo. Tren sin barrera: mirás a los dos lados.', 'They stand before the danger, to give you time. Railway without a barrier: look both ways.', '위험한 곳보다 앞에 세워서 준비할 시간을 줘요. 차단기 없는 철길에서는 양쪽을 살펴요.'] },
  ] },
  { id: 'rebasar', t: ['Rebasar, virar y retroceder', 'Passing, turning, reversing', '추월, 회전, 후진'], icono: 'noIzquierda', items: 'r1 r2 b1 b2 r4 r5 r6 r15 r16 r3 r20 r18 r13 r19 r8 o36 r11 r10 c9 b11 a7', p: [
    { k: 'tabla', t: ['No se rebasa', 'No passing', '추월 금지'], f: [
      ['50 m', ['Antes y encima de un paso de peatones', 'Before and on a crosswalk', '횡단보도 앞과 그 위']], ['80 m', ['Antes y encima de la línea del tren', 'Before and on the railway', '철길 앞과 그 위']], [['Sin vista', 'No view', '안 보일 때'], ['Curvas, cuestas o detrás de un bus', 'Curves, hills or behind a bus', '커브, 언덕, 버스 뒤']], [['Cruce', 'Junction', '교차로'], ['En las esquinas, salvo con dos carriles o más por sentido', 'Unless there are two or more lanes each way', '한 방향 2차로 이상이면 예외']],
    ] },
    { k: 'tabla', t: ['Cómo se hace', 'How to do it', '하는 법'], f: [
      [['Rebasar', 'Pass', '추월'], ['Por la izquierda. Por la derecha solo en excepciones, como cuando el de adelante va a virar a la izquierda.', 'On the left. On the right only in exceptions, such as when the car ahead is turning left.', '왼쪽으로. 오른쪽은 앞차가 좌회전할 때 같은 예외에만']], [['Te rebasan', 'Being passed', '추월당할 때'], ['Pegate a la derecha y no acelerés. Si vas a 40 o menos, usá el arcén.', 'Keep right and don’t speed up. At 40 or less, use the shoulder.', '오른쪽에 붙고 속도를 내지 않아요. 40 이하면 갓길로 비켜요']], [['Derecha', 'Right turn', '우회전'], ['Desde el carril derecho, pegado al bordillo', 'From the right lane, close to the curb', '오른쪽 차로에서 인도에 붙어서']], [['Izquierda', 'Left turn', '좌회전'], ['Pegado a la línea del centro. En una sola vía, a la orilla izquierda.', 'By the center line. On a one-way street, at the left edge.', '중앙선에 붙어서. 일방통행이면 왼쪽 가장자리']], ['20 m', ['Lo más que podés retroceder', 'The farthest you can reverse', '후진할 수 있는 최대 거리']],
    ] },
  ] },
  { id: 'luces', t: ['Luces y señas con el brazo', 'Lights and arm signals', '전조등과 손 신호'], icono: 'brazoArriba', items: 'l3 a5 b9 l16 l12 a4 l13 l14 l1 l5 l4 l2 l15 l6', p: [
    { k: 'dibujos', f: [
      ['brazoArriba', ['Arriba: voy a la derecha', 'Up: turning right', '위로: 오른쪽으로 가요']], ['brazoAbajo', ['Abajo: voy a la izquierda', 'Down: turning left', '아래로: 왼쪽으로 가요']], ['brazoFreno', ['Recto, mano arriba y abajo: voy a frenar', 'Straight, hand up and down: braking', '옆으로 뻗고 손을 위아래로: 브레이크를 밟아요']], ['brazoAtras', ['Recto, palma hacia atrás: voy a retroceder', 'Straight, palm facing back: reversing', '옆으로 뻗고 손바닥을 뒤로: 후진해요']],
    ] },
    { k: 'tabla', f: [
      [['Siempre', 'Always', '항상'], ['Del ocaso al amanecer, y en túneles. En moto, también de día.', 'Sunset to sunrise, and in tunnels. Motorcycles, by day too.', '해 질 때부터 뜰 때까지, 그리고 터널. 오토바이는 낮에도']], [['Baja', 'Low beam', '하향등'], ['Si viene alguien de frente, y con lluvia fuerte', 'When someone’s coming, and in heavy rain', '맞은편에서 차가 올 때, 폭우일 때']], [['Emergencia', 'Hazards', '비상등'], ['Detenido en una vía rápida', 'Stopped on an expressway', '고속화도로에 멈췄을 때']], [['Blanca atrás', 'White, rear', '뒤쪽 흰 불'], ['Va a retroceder', 'It’s going to reverse', '후진한다는 뜻']], [['Bocina', 'Horn', '경적'], ['Para evitar un accidente. En carretera, también para avisar que rebasás.', 'To avoid an accident. Outside town, also to warn you’re passing.', '사고를 막을 때. 시외에서는 추월을 알릴 때도']],
    ] },
  ] },
  { id: 'guian', t: ['Señales que guían y colores', 'Guide signs and colors', '안내 표지판과 색깔'], icono: 'hospital', items: `y6 ${S(GUIAN)} w19 w21 w22 w23 y7 y12 b13`, p: [
    { k: 'colores', f: [
      ['#C4161C', ['Rojo', 'Red', '빨강'], ['Peligro', 'Danger', '위험']], ['#F2B51D', ['Amarillo', 'Yellow', '노랑'], ['Precaución', 'Caution', '주의']], ['#00623A', ['Verde', 'Green', '초록'], ['Seguridad', 'Safety', '안전']], ['#1B5FAA', ['Azul', 'Blue', '파랑'], ['Información', 'Information', '정보']], ['#F07C1B', ['Naranja', 'Orange', '주황'], ['Emergencia. También las obras.', 'Emergency. Roadworks too.', '비상. 공사 표지판도']],
    ] },
    { k: 'senales', ids: GUIAN.split(' ') },
    { k: 'truco', x: ['Lo que anuncia un letrero azul queda a 1 kilómetro o menos.', 'Whatever a blue sign announces is within 1 kilometer.', '파란 표지판이 알려 주는 곳은 1킬로미터 안에 있어요.'] },
  ] },
  { id: 'pie', t: ['A pie', 'On foot', '걸을 때'], icono: 'peatones', items: 'g16 b12 g2 t8 b14 t9 g9 t7 t5 t6', p: [
    { k: 'tabla', f: [
      [['Cruzar', 'Cross', '건널 때'], ['Por la cebra o la pasarela. Si no hay, en la esquina y recto. Con amarillo ya no se empieza.', 'At the crosswalk or footbridge. If there’s none, at the corner, straight across. Don’t start on amber.', '횡단보도나 육교로. 없으면 길모퉁이에서 곧게. 노란불이면 시작하지 않아요']], [['Jamás', 'Never', '금지'], ['En una curva, ni por delante o detrás de un bus', 'On a curve, or in front of or behind a bus', '커브, 그리고 버스 바로 앞이나 뒤']], [['Carretera', 'Highway', '국도'], ['Por la orilla, de frente a los carros', 'On the edge, facing traffic', '길 가장자리로, 차를 마주 보고']], [['De noche', 'At night', '밤'], ['Ropa clara o brillante', 'Light or bright clothes', '밝은 옷']],
    ] },
    { k: 'truco', x: ['Quien empuja su moto apagada o va en silla de ruedas también es peatón. El pasajero participa de forma indirecta.', 'Someone pushing a switched-off motorcycle or in a wheelchair is a pedestrian too. A passenger takes part indirectly.', '시동 끈 오토바이를 밀거나 휠체어를 탄 사람도 보행자예요. 승객은 교통에 간접적으로 참여해요.'] },
  ] },
  { id: 'adentro', t: ['Pasajeros, niños y carga', 'Passengers, children, cargo', '승객, 아이, 짐'], icono: 'users', items: 't11 t12 n11 t10 g11 g5 g6 d7 g13 b16 t13 d10 d9 c12 o12', p: [
    { k: 'tabla', f: [
      ['70 %', ['Más posibilidad de vivir con cinturón', 'Better odds of surviving with a seat belt', '안전벨트를 매면 높아지는 생존 가능성']], [['8', '8', '8살'], ['Años: hasta ahí, silla para niños', 'Years: use a child seat until then', '이때까지는 어린이 카시트']], [['12', '12', '12명'], ['Personas en palangana corta y 16 en larga, solo donde no hay buses', 'People in a short pickup bed, 16 in a long one, only where there are no buses', '짧은 짐칸에 탈 수 있는 사람. 긴 짐칸은 16명. 버스가 없는 곳에서만']], [['Rojo', 'Red', '빨강'], ['Bandera en la carga que sobresale de día', 'Flag on cargo that sticks out by day', '낮에 튀어나온 짐에 다는 깃발']],
    ] },
    { k: 'truco', x: ['¿Quién responde por los pasajeros, el cinturón y la carga? Siempre el conductor. El Reglamento deja ir sin cinturón a las embarazadas y a quien retrocede.', 'Who answers for passengers, seat belts and cargo? Always the driver. The rules let pregnant women, and drivers backing up, go without a belt.', '승객, 안전벨트, 짐은 언제나 운전자 책임이에요. 임산부와 후진 중인 운전자는 안전벨트 예외예요.'] },
  ] },
  { id: 'papeles', t: ['Licencias, multas y autoridades', 'Licenses, fines, authorities', '면허, 범칙금, 기관'], icono: 'id', items: 'p1 t19 b17 p2 t18 p3 p4 p5 p12 b18 p6 p7 p8 p13 p14 p11 t14 t16 t17 t15 o17 o18', p: [
    { k: 'tabla', t: ['Qué maneja cada licencia', 'What each license covers', '면허별로 몰 수 있는 차'], f: [
      ['A', ['Cabezales y todo lo demás, menos motos y maquinaria', 'Tractor-trailers and the rest, except motorcycles and machinery', '트레일러까지. 오토바이와 특수 기계는 제외']], ['B', ['Cobrando, menos cabezales', 'For pay, except tractor-trailers', '영업용 가능. 트레일러는 제외']], ['C', ['Hasta 3.5 toneladas, sin cobrar', 'Up to 3.5 metric tons, not for pay', '3.5톤까지, 영업용은 안 돼요']], ['M', ['Motos', 'Motorcycles', '오토바이']], ['E', ['Maquinaria agrícola e industrial', 'Farm and industrial machinery', '농업·산업용 기계']],
    ] },
    { k: 'tabla', t: ['Edad para sacarla', 'Age to get it', '면허를 딸 수 있는 나이'], f: [
      ['16', ['C y M, con autorización', 'C and M, with authorization', 'C종과 M종 (허락 필요)']], ['23', ['B, y 2 años con licencia', 'B, plus 2 years with a license', 'B종. 면허 경력 2년도 필요']], ['25', ['A, y 3 años con licencia', 'A, plus 3 years with a license', 'A종. 면허 경력 3년도 필요']],
    ] },
    { k: 'tabla', t: ['Multas de 100 en 100', 'Fines, up by 100', '100씩 올라가는 범칙금'], f: [
      ['Q200', ['La dejaste en casa', 'You left it at home', '집에 두고 옴']], ['Q300', ['Está vencida', 'It’s expired', '만료됨']], ['Q400', ['Nunca la sacaste', 'You never got one', '딴 적이 없음']],
    ] },
    { k: 'tabla', t: ['Otras multas y plazos', 'Other fines and terms', '그 밖의 범칙금과 기간'], f: [
      ['Q1,000', ['Dañar una señal o insultar al agente', 'Damaging a sign or insulting an officer', '표지판 훼손, 경찰 모욕']], [['Q25 mil', 'Q25,000', 'Q25,000'], ['Carreras en la calle, por conductor', 'Street racing, per driver', '길거리 경주, 운전자마다']],
      [['1 a 5', '1 to 5', '1~5년'], ['Años que dura la licencia', 'Years a license lasts', '면허 기간']], ['25 %', ['Descuento si pagás en 5 días hábiles', 'Discount if you pay within 5 business days', '할인: 영업일 5일 안에 내면']], [['3', '3', '3번'], ['Multas en un año: te la pueden suspender', 'Fines in a year: it can be suspended', '1년에 이만큼 걸리면 정지될 수 있어요']],
    ] },
    { k: 'truco', x: ['La licencia la da el Departamento de Tránsito de la PNC, nunca la municipalidad. La policía municipal (PMT) solo manda en su municipio.', 'Licenses come from the PNC’s Traffic Department, never the town hall. The town traffic police (PMT) only have authority in their own town.', '면허는 경찰(PNC) 교통국이 줘요. 시청은 못 줘요. 시 교통경찰(PMT)은 그 시 안에서만 권한이 있어요.'] },
  ] },
  { id: 'calle', t: ['Partes de la calle', 'Parts of the road', '도로의 각 부분'], icono: 'road', items: 'w1 w2 w3 w4 w5 w6 w7 w8 w9 w10 w11 w12 w13 w14 o34 o35 t1 t2 t3 t4 t20 o24', p: [
    { k: 'tabla', t: ['Hacia dónde van', 'Which way they run', '뻗은 방향'], f: [
      [['Avenida', 'Avenida', 'Avenida'], ['Norte a sur', 'North to south', '남북']], [['Calle', 'Calle', 'Calle'], ['Este a oeste', 'East to west', '동서']],
    ] },
    { k: 'tabla', t: ['De la orilla al centro', 'From the edge to the middle', '가장자리에서 가운데로'], f: [
      [['Acera', 'Acera', 'Acera'], ['Banqueta, para peatones', 'Sidewalk, for people on foot', '인도. 보행자용']], [['Arcén', 'Arcén', 'Arcén'], ['Hombro, para emergencias. No es un carril.', 'Shoulder, for emergencies. It’s not a lane.', '갓길. 비상용이고 차로가 아니에요']], [['Calzada', 'Calzada', 'Calzada'], ['Donde circulan los carros. Se divide en carriles.', 'Where cars travel. It’s split into lanes (carriles).', '차가 다니는 부분. 차로(carril)로 나뉘어요']], [['Mediana', 'Mediana', 'Mediana'], ['Camellón: separa las calzadas. Vas por la de la derecha.', 'Median: separates the roadways. Use the right one.', '중앙 분리대. 오른쪽 길로 가요']],
    ] },
    { k: 'tabla', t: ['Las que se confunden', 'Easily mixed up', '헷갈리는 것들'], f: [
      [['Refugio', 'Refugio', 'Refugio'], ['Para la gente: esperar a media calle', 'For people: wait mid-road', '사람용: 길 가운데서 기다리는 곳']], [['Isleta', 'Isleta', 'Isleta'], ['Para los carros: los encauza en el cruce', 'For cars: channels them at a junction', '차량용: 교차로에서 길을 잡아 줘요']], [['Bahía', 'Bahía', 'Bahía'], ['Para detenerse sin estorbar', 'To stop without blocking', '길을 막지 않고 멈추는 자리']], [['Auxiliar', 'Auxiliar', 'Auxiliar'], ['Carril al lado, para lo lento: entrar, salir, parar', 'Side lane for slow moves: enter, leave, stop', '옆에 난 보조 차로. 드나들고 설 때']],
    ] },
    { k: 'tabla', t: ['Los 4 factores del tránsito', 'The 4 factors of traffic', '교통의 4요소'], f: [
      ['80 %', ['Humano: causa la mayoría', 'Human: causes most crashes', '사람: 사고 원인의 대부분']], [['Vehicular', 'Vehicle', '차량'], ['El carro', 'The car', '자동차']], [['Vial', 'Road', '도로'], ['La calle: diseño y señales', 'The road: design and signs', '길의 설계와 표지']], [['Entorno', 'Environment', '환경'], ['Lluvia, neblina, geografía', 'Rain, fog, terrain', '비, 안개, 지형']],
    ] },
  ] },
  { id: 'motor', t: ['Cómo funciona el carro', 'How the car works', '자동차의 구조'], icono: 'engine', items: 'm4 c8 m5 m3 m17 m11 m1 m2 o37 a1 a2 m12 m13 m14 m18 o25', p: [
    { k: 'tabla', f: [
      [['Embrague', 'Clutch', '클러치'], ['Une y separa el motor y la caja', 'Joins and separates engine and gearbox', '엔진과 변속기를 잇고 끊어요']], [['Transmisión', 'Transmission', '변속 장치'], ['Lleva el movimiento a las ruedas', 'Takes the motion to the wheels', '엔진의 힘을 바퀴로 전해요']], [['Radiador', 'Radiator', '라디에이터'], ['Enfría el motor', 'Cools the engine', '엔진을 식혀요']], [['Aceite', 'Oil', '엔진 오일'], ['Reduce el desgaste', 'Reduces wear', '부품이 닳는 것을 줄여요']], [['Batería', 'Battery', '배터리'], ['Sistema eléctrico, con bujías y fusibles', 'Electrical system, with spark plugs and fuses', '전기 장치. 점화 플러그, 퓨즈도']], [['Suspensión', 'Suspension', '서스펜션'], ['Estabilidad, absorbe baches', 'Stability, absorbs bumps', '차를 안정시키고 충격을 흡수해요']], [['Llantas', 'Tires', '타이어'], ['Lo único que toca el suelo', 'The only part touching the ground', '땅에 닿는 유일한 부분']],
    ] },
    { k: 'tabla', t: ['Frenar', 'Braking', '브레이크'], f: [
      [['Pie', 'Foot', '발'], ['Freno de servicio, para ir parando', 'Service brake, to slow and stop', '달리다 멈출 때 쓰는 브레이크']], [['Mano', 'Hand', '손'], ['Con el carro ya detenido', 'Once the car has stopped', '이미 멈춘 차를 고정할 때']], [['En bajada', 'Downhill', '내리막'], ['Un cambio más bajo ayuda a frenar', 'A lower gear helps you brake', '낮은 단이 속도를 잡아 줘요']], [['Normal', 'Normal', '보통'], ['Embrague y después freno', 'Clutch, then brake', '클러치 먼저, 그다음 브레이크']], [['Rápido', 'Fast', '고속'], ['En dos tiempos', 'In two stages', '두 번에 나눠 밟아요']],
    ] },
    { k: 'truco', x: ['Hasta 3.5 toneladas es ligero. Más, como un bus, es pesado.', 'Up to 3.5 metric tons is light. More, like a bus, is heavy.', '3.5톤까지는 소형차, 버스처럼 더 무거우면 대형차예요.'] },
  ] },
  { id: 'revision', t: ['Seguridad y revisión del carro', 'Car safety and checks', '안전 장치와 점검'], icono: 'tool', items: 'm6 m7 c7 m9 m10 c5 c6 m15 m16 i1 i2 i3 i4 i5 i6 i7', p: [
    { k: 'tabla', f: [
      [['Activa', 'Active', '능동 안전'], ['Evita el choque: frenos, luces, llantas, dirección', 'Prevents the crash: brakes, lights, tires, steering', '사고를 막아요: 브레이크, 조명, 타이어, 핸들']], [['Pasiva', 'Passive', '수동 안전'], ['Reduce el daño: cinturón, bolsa de aire, apoyacabezas', 'Reduces harm: seat belt, airbag, headrest', '피해를 줄여요: 안전벨트, 에어백, 머리 받침']],
    ] },
    { k: 'tabla', t: ['Todo se revisa en frío', 'Check everything cold', '모두 식었을 때 점검해요'], f: [
      [['Llantas', 'Tires', '타이어'], ['La presión, antes de circular', 'Pressure, before driving', '운전 전에 공기압']], [['Aceite', 'Oil', '오일'], ['Motor apagado, varilla limpia. Color ámbar.', 'Engine off, clean dipstick. Amber color.', '시동을 끄고 깨끗한 막대로. 호박색이 정상']], [['Radiador', 'Radiator', '라디에이터'], ['Nunca solo agua: corroe', 'Never plain water: it corrodes', '물만 넣으면 녹슬어요']],
    ] },
    { k: 'tabla', t: ['Señales de que algo anda mal', 'Signs something is wrong', '이상이 있다는 신호'], f: [
      [['Mancha', 'Stain', '얼룩'], ['En el suelo, donde lo parqueás: hay fuga', 'On the ground where you park: a leak', '주차한 바닥에 있으면 새는 것']], [['Frenos', 'Brakes', '브레이크'], ['Si el líquido baja a cada rato, hay fuga', 'If the fluid keeps dropping, there’s a leak', '액이 자꾸 줄면 새는 것']], [['Rojizo', 'Reddish', '붉은색'], ['Así es el líquido de la dirección', 'That’s power steering fluid', '파워 스티어링 액의 색']], [['Llantas', 'Tires', '타이어'], ['Gastadas de un lado: al mecánico', 'Worn on one side: see a mechanic', '한쪽만 닳으면 정비소로']],
    ] },
    { k: 'truco', x: ['El apoyacabezas cuida el cuello. La bolsa de aire no reemplaza al cinturón.', 'The headrest protects your neck. An airbag doesn’t replace the seat belt.', '머리 받침은 목을 지켜요. 에어백이 있어도 벨트는 매야 해요.'] },
  ] },
  { id: 'moto', t: ['Lo propio de la moto', 'Motorcycle rules', '오토바이 규칙'], icono: 'helmet', items: 'g8 g7 j1 j7 j6 j2 j3 j4 j5 j10 g4 j8 j9 o22', p: [
    { k: 'tabla', f: [
      [['Casco', 'Helmet', '헬멧'], ['Vos y tu pasajero, abrochado y con el número de placa', 'Both riders, fastened, with the plate number', '두 사람 모두. 번호판 번호를 붙여요']], [['Chaleco', 'Vest', '조끼'], ['Anaranjado, franjas plateadas y la placa atrás, a la vista', 'Orange, silver bands, plate number on the back, visible', '주황색에 은색 띠, 등에 번호. 가리면 안 돼요']], [['Luz baja', 'Low beam', '하향등'], ['Siempre encendida. Si no, Q200.', 'Always on. If not, Q200.', '항상 켜요. 안 켜면 Q200']], [['Luz de freno', 'Brake light', '브레이크등'], ['Roja', 'Red', '빨강']], [['Pidevías', 'Turn signals', '방향지시등'], ['Ámbar adelante. Atrás, ámbar o rojo.', 'Amber in front. Amber or red at the back.', '앞은 주황. 뒤는 주황이나 빨강']], [['Carril', 'Lane', '차로'], ['Uno completo. Entre carriles, Q500.', 'A whole one. Between lanes, Q500.', '한 차로를 다 써요. 사이로 다니면 Q500']],
    ] },
  ] },
  { id: 'carga', t: ['Vehículos pesados y carga', 'Heavy vehicles and cargo', '대형차와 화물'], icono: 'truck', items: 'n7 n8 n9 n10 u1 u2 u3 u12 u4 u5 u6 u7 u8 u9 u10 o13 o14 o15', p: [
    { k: 'tabla', t: ['Equipo de un pesado', 'Heavy vehicle equipment', '대형차 장비'], f: [
      [['Extinguidor', 'Extinguisher', '소화기'], ['En condiciones de uso', 'Ready to use', '쓸 수 있는 상태로']], [['Cintas', 'Tape', '반사 띠'], ['Reflectivas, a los lados y atrás', 'Reflective, on the sides and back', '옆과 뒤']], [['Gálibo', 'Clearance lights', '차폭등'], ['Marcan lo más alto', 'Mark the highest parts', '가장 높은 곳을 표시해요']], [['Buses', 'Buses', '버스'], ['Intermitentes: ámbar adelante, rojas atrás', 'Flashers: amber in front, red at the back', '점멸등: 앞은 주황, 뒤는 빨강']],
    ] },
    { k: 'tabla', t: ['Carga', 'Cargo', '화물'], f: [
      [['Tara', 'Tare', '공차 중량'], ['Peso sin gente ni carga', 'Weight without people or cargo', '사람과 짐이 없는 무게']], [['Peso bruto', 'Gross weight', '총중량'], ['Tara, ocupantes y carga', 'Tare, occupants and cargo', '차, 사람, 짐을 합친 무게']], ['3 m', ['Lo que puede salir atrás. Adelante, 2. Si el vehículo mide menos de 5 m, un tercio de su largo.', 'How far it may stick out behind. In front, 2. If the vehicle is under 5 m, a third of its length.', '뒤로 나올 수 있는 길이. 앞은 2m. 차가 5m보다 짧으면 차 길이의 3분의 1']], ['40 cm', ['A cada lado', 'On each side', '양옆']], ['2 min', ['Mercancía en la calzada', 'Goods left on the road', '짐을 길에 둘 수 있는 시간']],
    ] },
    { k: 'tabla', t: ['Al manejar un pesado', 'Driving a heavy vehicle', '대형차를 몰 때'], f: [
      [['En cuesta', 'On a slope', '언덕'], ['Freno de mano y cuñas en las llantas', 'Handbrake and wheel chocks', '주차 브레이크와 고임목']], [['Al virar', 'Turning', '회전'], ['Podés abrirte más, con precaución', 'You may swing wider, with care', '조심하며 넓게 돌아도 돼요']], [['Al rebasar', 'Passing', '추월'], ['Solo el carril junto al derecho', 'Only the lane next to the right one', '맨 오른쪽 바로 옆 차로만']],
    ] },
  ] },
  { id: 'pasajeros', t: ['Manejar un bus', 'Driving a bus', '버스 운전'], icono: 'parada', items: 'z1 z2 z3 z4 z5 z6 z7 z8 z9', p: [
    { k: 'tabla', f: [
      ['30 cm', ['Lo más lejos de la banqueta al parar', 'The farthest from the curb when stopping', '정차할 때 인도와의 최대 거리']], [['Derecho', 'Right', '오른쪽'], ['Tu carril, si no hay uno exclusivo', 'Your lane, if there’s no bus lane', '전용 차로가 없으면 이 차로로']], [['Parada', 'Stop', '정류장'], ['El único lugar para subir y bajar gente. Primero el que llegó antes.', 'The only place to load and unload. First come, first served.', '승객은 여기서만 타고 내려요. 먼저 온 버스가 먼저']], [['A la vista', 'On display', '보이는 곳에'], ['Identificación del conductor y teléfono de reclamos', 'Driver’s ID and a complaints number', '운전자 신분증과 불만 접수 전화번호']], [['2 a 4', '2 to 4', '2~4'], ['Años sin licencia si vas ebrio: el doble que en carro', 'Years without a license if drunk: double a car’s', '년 면허 정지: 음주 운전. 승용차의 두 배']],
    ] },
  ] },
];
