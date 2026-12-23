// Los kilómetros de la persona, puestos sobre la Panamericana hacia el norte. Distancias por carretera, aproximadas.
export const PARADAS = [ // km desde el inicio, nombre, paisaje y algo que contar del lugar
  [0, ['Ciudad de Guatemala', 'Guatemala City', '과테말라시티'], 'agua', ['De aquí sale el viaje, a unos 1,500 metros de altura.', 'Where the trip starts, about 1,500 meters up.', '여행의 출발점. 해발 약 1,500m예요.']],
  [40, ['Antigua', 'Antigua', '안티구아'], 'arco', ['Fue la capital hasta los terremotos de 1773.', 'It was the capital until the earthquakes of 1773.', '1773년 대지진 전까지 수도였어요.']],
  [145, ['Panajachel', 'Panajachel', '파나하첼'], 'lago', ['A la orilla del lago de Atitlán, con tres volcanes enfrente.', 'On the shore of Lake Atitlán, facing three volcanoes.', '아티틀란 호숫가 마을. 맞은편에 화산이 세 개 있어요.']],
  [205, ['Xela', 'Xela', '셸라'], 'xela', ['Más de 2,300 metros de altura. Abríguese.', 'Over 2,300 meters up. Bring a jacket.', '해발 2,300m가 넘어요. 따뜻하게 입으세요.']],
  [265, ['Huehuetenango', 'Huehuetenango', '우에우에테낭고'], 'pinos', ['Aquí empieza la subida a los Cuchumatanes.', 'The climb into the Cuchumatanes starts here.', '쿠추마타네스 산맥으로 올라가는 길목이에요.']],
  [350, ['La Mesilla', 'La Mesilla', '라메시야'], 'frontera', ['La frontera. Unos metros más y ya es México.', 'The border. A few more meters and you’re in Mexico.', '국경이에요. 몇 걸음만 더 가면 멕시코예요.']],
  [430, ['Comitán', 'Comitán', '코미탄'], 'iglesia', ['Cerca están las lagunas de Montebello.', 'The Montebello lakes are close by.', '근처에 몬테베요 호수들이 있어요.']],
  [510, ['San Cristóbal de las Casas', 'San Cristóbal de las Casas', '산크리스토발'], 'catedral', ['Calles empedradas a 2,200 metros de altura.', 'Cobblestone streets at 2,200 meters.', '해발 2,200m에 있는 돌길 도시예요.']],
  [570, ['Tuxtla Gutiérrez', 'Tuxtla Gutiérrez', '툭스틀라'], 'canon', ['Al lado está el cañón del Sumidero.', 'The Sumidero Canyon is right next door.', '바로 옆에 수미데로 협곡이 있어요.']],
  [860, ['Tehuantepec', 'Tehuantepec', '테우안테펙'], 'viento', ['De las zonas con más viento de México. Agárrese.', 'One of the windiest places in Mexico. Hold on.', '멕시코에서 바람이 세기로 손꼽히는 곳이에요. 꽉 잡으세요.']],
  [1120, ['Oaxaca', 'Oaxaca', '오아하카'], 'agaves', ['Tierra de agave, mezcal y mole.', 'Land of agave, mezcal and mole.', '아가베와 메스칼, 몰레 소스의 고장이에요.']],
  [1460, ['Puebla', 'Puebla', '푸에블라'], 'xela', ['Desde aquí se ve el Popocatépetl.', 'You can see Popocatépetl from here.', '여기서 포포카테페틀 화산이 보여요.']],
  [1580, ['Ciudad de México', 'Mexico City', '멕시코시티'], 'ciudad', ['En esta ciudad y sus alrededores viven más de 20 millones.', 'More than 20 million people live in and around the city.', '도시와 그 주변에 2천만 명 넘게 살아요.']],
  [1800, ['Querétaro', 'Querétaro', '케레타로'], 'acueducto', ['Su acueducto tiene 74 arcos.', 'Its aqueduct has 74 arches.', '아치가 74개나 되는 수도교가 있어요.']],
  [2000, ['San Luis Potosí', 'San Luis Potosí', '산루이스포토시'], 'catedral', ['Creció con las minas de oro y plata.', 'It grew up on gold and silver mines.', '금광과 은광으로 커진 도시예요.']],
  [2190, ['Matehuala', 'Matehuala', '마테우알라'], 'nopal', ['Poco antes de llegar se cruza el trópico de Cáncer.', 'You cross the Tropic of Cancer just before town.', '도착하기 조금 전에 북회귀선을 넘어요.']],
  [2400, ['Saltillo', 'Saltillo', '살티요'], 'nopal', ['Famosa por sus sarapes de colores.', 'Famous for its colorful sarapes.', '알록달록한 사라페 담요로 유명해요.']],
  [2480, ['Monterrey', 'Monterrey', '몬테레이'], 'silla', ['La montaña con forma de silla es el cerro de la Silla.', 'The saddle-shaped mountain is Cerro de la Silla.', '안장처럼 생긴 산이 세로데라시야예요.']],
  [2705, ['Nuevo Laredo', 'Nuevo Laredo', '누에보라레도'], 'rio', ['Al otro lado del río ya es Texas.', 'Across the river it’s Texas.', '강 건너가 바로 텍사스예요.']],
  [2960, ['San Antonio, Texas', 'San Antonio, Texas', '샌안토니오'], 'iglesia', ['La misión de El Álamo es de 1718.', 'The Alamo mission dates from 1718.', '알라모 요새는 1718년에 선교원으로 세워졌어요.']],
  [3090, ['Austin', 'Austin', '오스틴'], 'rio', ['En verano, miles de murciélagos salen de un puente al anochecer.', 'On summer evenings, thousands of bats fly out from under a bridge.', '여름 저녁이면 다리 밑에서 박쥐 떼가 날아올라요.']],
  [3255, ['Waco', 'Waco', '웨이코'], 'rio', ['Tiene un puente colgante de 1870.', 'It has a suspension bridge from 1870.', '1870년에 놓인 현수교가 있어요.']],
  [3400, ['Dallas', 'Dallas', '댈러스'], 'ciudad', ['Rascacielos y autopistas de muchos carriles.', 'Skyscrapers and very wide highways.', '고층 빌딩과 아주 넓은 고속도로의 도시예요.']],
  [3625, ['Wichita Falls', 'Wichita Falls', '위치토폴스'], 'llano', ['De aquí en adelante, puro llano y viento.', 'From here on it’s all plains and wind.', '이제부터는 끝없는 평원과 바람이에요.']],
  [3985, ['Amarillo', 'Amarillo', '애머릴로'], 'mesas', ['Cerca está Palo Duro, uno de los cañones más grandes del país.', 'Palo Duro, one of the country’s biggest canyons, is nearby.', '미국에서 손꼽히게 큰 팔로두로 협곡이 가까워요.']],
  [4355, ['Trinidad, Colorado', 'Trinidad, Colorado', '트리니다드'], 'mesas', ['Ya se ven las montañas Rocosas.', 'You can see the Rockies now.', '이제 로키산맥이 보이기 시작해요.']],
  [4565, ['Colorado Springs', 'Colorado Springs', '콜로라도스프링스'], 'picos', ['Al pie del Pikes Peak, de 4,300 metros.', 'At the foot of Pikes Peak, 4,300 meters high.', '높이 4,300m 파이크스피크 산 아래 도시예요.']],
  [4680, ['Denver', 'Denver', '덴버'], 'picos', ['Está a una milla de altura: 1,609 metros.', 'Exactly one mile up: 1,609 meters.', '해발 1마일, 그러니까 1,609m에 있어요.']],
  [4840, ['Cheyenne', 'Cheyenne', '샤이엔'], 'llano', ['Capital de Wyoming, el estado con menos gente.', 'Capital of Wyoming, the state with the fewest people.', '미국에서 인구가 가장 적은 와이오밍주의 주도예요.']],
  [5130, ['Casper', 'Casper', '캐스퍼'], 'llano', ['Por aquí pasaban las carretas rumbo a Oregón.', 'Wagons headed for Oregon rolled through here.', '옛날 오리건으로 가던 마차들이 지나던 길이에요.']],
  [5570, ['Billings', 'Billings', '빌링스'], 'mesas', ['La ciudad más grande de Montana.', 'The biggest city in Montana.', '몬태나주에서 가장 큰 도시예요.']],
  [5920, ['Great Falls', 'Great Falls', '그레이트폴스'], 'rio', ['Se llama así por las cascadas del río Misuri.', 'Named after the falls on the Missouri River.', '미주리강 폭포에서 이름을 따왔어요.']],
  [6220, ['Lethbridge', 'Lethbridge', '레스브리지'], 'acueducto', ['Ya es Canadá. Su puente de tren mide 1.6 km.', 'You’re in Canada. The rail bridge is 1.6 km long.', '이제 캐나다예요. 길이 1.6km 철교가 있어요.']],
  [6450, ['Calgary', 'Calgary', '캘거리'], 'picos', ['Aquí fueron los Juegos de Invierno de 1988.', 'Home of the 1988 Winter Olympics.', '1988년 동계올림픽이 열린 곳이에요.']],
  [6750, ['Edmonton', 'Edmonton', '에드먼턴'], 'ciudad', ['En junio hay 17 horas de sol.', 'In June there are 17 hours of daylight.', '6월에는 해가 17시간이나 떠 있어요.']],
  [7205, ['Grande Prairie', 'Grande Prairie', '그랜드프레리'], 'llano', ['Su símbolo es un cisne.', 'Its symbol is a swan.', '이 도시의 상징은 백조예요.']],
  [7330, ['Dawson Creek', 'Dawson Creek', '도슨크리크'], 'pinos', ['Aquí empieza la carretera de Alaska.', 'The Alaska Highway starts here.', '알래스카 고속도로가 시작되는 곳이에요.']],
  [7785, ['Fort Nelson', 'Fort Nelson', '포트넬슨'], 'pinos', ['Bosque por todos lados y muy poca gente.', 'Forest everywhere and very few people.', '사방이 숲이고 사람은 아주 적어요.']],
  [8305, ['Watson Lake', 'Watson Lake', '왓슨레이크'], 'letreros', ['Los viajeros han dejado aquí decenas de miles de letreros.', 'Travelers have left tens of thousands of signs here.', '여행자들이 남긴 표지판이 수만 개나 돼요.']],
  [8755, ['Whitehorse', 'Whitehorse', '화이트호스'], 'aurora', ['Capital del Yukón. En invierno se ven auroras.', 'Capital of Yukon. In winter you can see the northern lights.', '유콘의 주도. 겨울에는 오로라를 볼 수 있어요.']],
  [9390, ['Tok, Alaska', 'Tok, Alaska', '톡'], 'nieve', ['¡Ya está en Alaska!', 'You’re in Alaska!', '드디어 알래스카예요!']],
  [9560, ['Delta Junction', 'Delta Junction', '델타정션'], 'nieve', ['Aquí termina la carretera de Alaska.', 'The Alaska Highway ends here.', '알래스카 고속도로가 끝나는 곳이에요.']],
  [9700, ['Fairbanks, Alaska', 'Fairbanks, Alaska', '페어뱅크스'], 'aurora', ['¡Llegó! En junio aquí casi no se hace de noche.', 'You made it! In June it barely gets dark here.', '도착했어요! 6월에는 밤에도 거의 어두워지지 않아요.']],
];
export const FIN = PARADAS.at(-1)[0];
export function lugar(total) {
  const vuelta = Math.floor(total / FIN), k = total % FIN; let i = PARADAS.findLastIndex(p => p[0] <= k); const s = PARADAS[i + 1];
  return { vuelta, i, aqui: PARADAS[i], sig: s, falta: s[0] - k, parte: (k - PARADAS[i][0]) / (s[0] - PARADAS[i][0]) };
}
// Paradas nuevas entre dos totales; si pasó varias el mismo día, cuenta la última
export const llego = (antes, ahora) => { const n = Math.floor(ahora / FIN); for (let i = PARADAS.length - 1; i > 0; i--) for (const v of [n, n - 1]) { const p = v * FIN + PARADAS[i][0]; if (p > antes && p <= ahora) return PARADAS[i]; } return null; };

// Lugares a los que ya llegó, con el día en que llegó. dias: los días apuntados, en orden
export function llegadas(dias) {
  const L = [{ p: PARADAS[0], i: 0, f: dias[0]?.f, n: 0, fin: dias[0]?.fin ?? 9, vuelta: 0 }]; let k = 0;
  dias.forEach((d, n) => { const a = k; k += d.km; for (let v = Math.floor(a / FIN); v <= Math.floor(k / FIN); v++) PARADAS.forEach((p, i) => { const x = v * FIN + p[0]; if (i && x > a && x <= k) L.push({ p, i, f: d.f, n: n + 1, fin: d.fin, vuelta: v }); }); });
  return L;
}

// ---- paisajes: siluetas planas en dos planos. El suelo está en y=160 y el dibujo mide 400 de ancho ----
const volcan = (x, w, h) => `M${x - w} 160C${x - w * .55} 150 ${x - w * .3} ${160 - h * .55} ${x - w * .075} ${160 - h}L${x - w * .02} ${163 - h}L${x + w * .07} ${160 - h}C${x + w * .32} ${160 - h * .5} ${x + w * .6} 150 ${x + w} 160Z`;
const pino = (x, h) => `M${x} ${160 - h}l${h * .13} ${h * .32}h-${h * .05}l${h * .12} ${h * .3}h-${h * .05}l${h * .11} ${h * .28}h-${h * .52}l${h * .11}-${h * .28}h-${h * .05}l${h * .12}-${h * .3}h-${h * .05}Z`;
const caja = (x, w, h, y = 160) => `M${x} ${y}V${y - h}H${x + w}V${y}Z`;
const agave = (x, h) => [-.9, -.55, -.2, .2, .55, .9].map(a => `M${x - 2} 160L${x + Math.sin(a) * h} ${160 - Math.cos(a) * h}L${x + 4} 160Z`).join('');
const loma = (y1, y2, y3) => `M0 160V${y1}C70 ${y1 - 22} 120 ${y2} 200 ${y2}S330 ${y3 - 20} 400 ${y3}V160Z`;
const arcos = (x, n, w, h) => { let d = `M${x} ${160 - h}H${x + n * w}V${168 - h}H${x}Z`; for (let i = 0; i <= n; i++) d += caja(x + i * w - 3, 6, h - 4); for (let i = 0; i < n; i++) d += `M${x + i * w + 3} ${168 - h}h${w - 6}v10a${(w - 6) / 2} ${(w - 6) / 2} 0 0 0-${w - 6} 0Z`; return d; };
const molino = (x, h, g = 0) => `M${x - 1.5} 160L${x - .8} ${160 - h}h1.6L${x + 1.5} 160Z` + [0, 120, 240].map(a => { const r = (a + g) * Math.PI / 180, l = h * .5, s = Math.sin(r), c = Math.cos(r); return `M${x - c * 1.6} ${160 - h - s * 1.6}L${x + s * l} ${160 - h - c * l}L${x + c * 1.6} ${160 - h + s * 1.6}Z`; }).join('');
const nopal = (x, h) => { const w = h * .17, b = (x, w, h, y) => `M${x - w / 2} ${y}V${y - h}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y}Z`, y = 160; return b(x, w, h * .9, y) + [[-1, .42], [1, .56]].map(([s, a]) => { const z = w * .75, X = x + s * h * .33; return b(X, z, h * .26, y - h * a) + `M${s < 0 ? X - z / 2 : x + w / 2} ${y - h * a}v${z}h${h * .33 + z / 2 - w / 2}v-${z}Z`; }).join(''); };
const E = {
  // Desde la capital hacia el suroeste: el Agua ancho a la izquierda; el Fuego en punta y el Acatenango, con sus dos cumbres, a la derecha
  agua: [volcan(76, 150, 118) + volcan(191, 74, 82) + volcan(230, 104, 91) + volcan(249, 90, 84), caja(0, 24, 22) + caja(24, 14, 34) + caja(42, 28, 18) + caja(74, 12, 40) + caja(86, 20, 26) + caja(110, 30, 15) + caja(144, 14, 28) + caja(160, 40, 13) + caja(262, 22, 24) + caja(290, 40, 15) + caja(340, 16, 30)],
  // El Santa María, un cono casi perfecto, con el Santiaguito al lado
  xela: [volcan(118, 158, 124) + volcan(214, 80, 50) + volcan(350, 130, 66), caja(0, 40, 18) + caja(40, 12, 40) + 'M38 120L46 106L54 120Z' + caja(56, 34, 22) + caja(96, 26, 14) + caja(128, 30, 20) + caja(170, 50, 12)],
  arco: [volcan(90, 170, 126) + volcan(300, 150, 96) + volcan(352, 110, 80), 'M150 160V84H214V160H202V118A20 20 0 0 0 162 118V160ZM170 84V70H194V84ZM176 70V60A6 6 0 0 1 188 60V70Z' + caja(0, 150, 26) + caja(214, 186, 22)],
  lago: [volcan(80, 120, 92) + volcan(210, 140, 112) + volcan(330, 110, 84), 'M0 148H400V160H0ZM40 141l28 4h-40ZM150 143l34 3h-46Z' + pino(16, 40) + pino(34, 30)],
  pinos: [loma(76, 60, 92), [8, 30, 48, 74, 96, 130, 150, 182, 204, 226, 262].map((x, i) => pino(x, 34 + i * 17 % 26)).join('')],
  iglesia: [loma(100, 78, 104), caja(70, 90, 44) + caja(62, 24, 66) + caja(144, 24, 66) + 'M62 94L74 78L86 94ZM144 94L156 78L168 94ZM92 116A23 18 0 0 1 138 116Z' + caja(0, 58, 20) + caja(172, 60, 18) + pino(250, 38)],
  agaves: [loma(110, 92, 74), 'M150 160L162 142H172L180 126H190L197 112H243L250 126H260L268 142H278L290 160Z' + agave(26, 38) + agave(70, 26) + agave(112, 34)],
  ciudad: [caja(20, 34, 58) + caja(60, 26, 84) + caja(92, 40, 66) + caja(176, 34, 74) + caja(216, 24, 104) + caja(246, 44, 60) + caja(330, 40, 50), 'M142 160V62H146V40H149V20H151V40H154V62H158V160Z' + caja(0, 44, 26) + caja(48, 60, 18) + caja(162, 46, 34) + caja(212, 60, 22)],
  silla: ['M0 160C40 140 70 96 96 62L112 74L128 52L150 88L170 78L186 46L204 64C236 104 280 136 400 150V160Z', caja(0, 40, 14) + caja(44, 20, 30) + caja(70, 50, 16) + caja(230, 18, 36) + caja(252, 50, 14)],
  mesas: ['M0 160L18 104H104L128 160ZM190 160L212 84H306L334 160Z', agave(150, 24) + 'M56 160L64 92L72 160H68L64 120L60 160ZM64 92L44 82L50 98ZM64 92L84 84L78 100ZM64 92L58 72L70 72ZM64 92L58 112L70 112Z'],
  frontera: [loma(92, 70, 104), caja(40, 8, 58) + caja(212, 8, 58) + caja(28, 204, 12, 108) + caja(120, 26, 30) + caja(262, 60, 24)],
  catedral: [loma(104, 86, 96), caja(66, 28, 74) + caja(150, 28, 74) + caja(94, 56, 48) + 'M66 86Q80 60 94 86ZM150 86Q164 60 178 86ZM98 112A24 24 0 0 1 146 112ZM120 90V76h4v14Z' + caja(0, 60, 20) + caja(184, 70, 22) + caja(270, 50, 16)],
  canon: ['M0 160V52L44 46L62 78L74 82L88 160ZM150 160L166 74L180 66L196 34L262 30L300 58L400 48V160Z', 'M0 160V104L34 98L52 128L66 160ZM178 160L194 112L226 100L400 96V160ZM60 156h124v4H60Z'],
  viento: [loma(118, 104, 112), molino(40, 74, 20) + molino(98, 92, 50) + molino(158, 70, 80) + molino(216, 88, 10) + molino(286, 64, 60) + molino(348, 78, 35)],
  acueducto: [loma(96, 84, 100), arcos(0, 12, 34, 62) + caja(0, 400, 5)],
  nopal: [loma(112, 96, 88), nopal(34, 62) + nopal(92, 40) + nopal(170, 74) + nopal(238, 46) + nopal(318, 58)],
  rio: ['M0 160V120C80 108 140 118 200 114S330 104 400 116V160Z', caja(52, 7, 84) + caja(190, 7, 84) + 'M0 128H400V134H0Z' + 'M0 126Q30 118 55 78Q122 146 193 78Q222 122 270 128L268 131Q214 126 193 86Q122 154 55 86Q34 124 0 131Z'],
  llano: ['M0 160V138Q200 128 400 136V160Z', caja(34, 18, 64) + caja(54, 18, 64) + 'M34 96a9 9 0 0 1 18 0ZM54 96a9 9 0 0 1 18 0Z' + caja(74, 36, 30) + 'M70 130L92 114L114 130Z' + molino(196, 58, 30) + caja(262, 24, 22) + 'M258 138L274 126L290 138Z'],
  letreros: [loma(84, 64, 90), [[14, 60, 26, 14], [48, 78, 34, 16], [92, 54, 28, 18], [130, 84, 30, 14], [168, 62, 36, 16], [214, 76, 26, 18], [250, 56, 34, 14]].map(([x, h, w, a]) => caja(x + w / 2 - 1.5, 3, h) + caja(x, w, a, 160 - h + a) + caja(x + 3, w - 6, a - 3, 160 - h + a * 2 + 2)).join('')],
  aurora: ['M0 160L46 96L70 118L112 74L150 122L178 100L214 138L262 88L300 126L340 98L400 140V160Z' + 'M0 40Q60 10 120 36T240 30T400 22V34Q320 44 240 48T120 56T0 66Z', [4, 26, 50, 118, 140, 166, 236, 262, 290].map((x, i) => pino(x, 32 + i * 13 % 26)).join('')],
  nieve: ['M0 160L60 70L84 98L128 46L172 104L196 86L236 134L280 78L320 116L356 92L400 130V160Z', [10, 32, 96, 120, 184, 206, 250, 310].map((x, i) => pino(x, 26 + i * 11 % 22)).join('') + 'M60 160L78 140H100L118 160Z'],
  picos: ['M0 160L40 84L62 112L104 40L134 92L156 70L196 130L236 58L268 104L296 76L348 138L400 100V160Z', [6, 24, 44, 118, 138, 160, 246, 266].map((x, i) => pino(x, 30 + i * 13 % 24)).join('')],
};
// El Fuego echa humo casi a diario, y es como se le reconoce desde la ciudad
const HUMO = '<path class="humo" d="M183 77c-6-8 4-12 0-20-5-10 6-16 14-14 2-9 16-11 20-3 9-2 14 8 8 14-6 7-16 2-22 8-5 5-6 9-9 15Z"/>';
export const paisaje = k => `<svg class="pais" viewBox="0 0 400 160" preserveAspectRatio="xMinYMax slice" aria-hidden="true"><circle class="sol" cx="${k === 'agua' ? 146 : 196}" cy="44" r="${k === 'agua' ? 19 : 23}"/>${k === 'agua' ? HUMO : ''}<path d="${E[k][0]}"/><path d="${E[k][1]}"/></svg>`;
export const trazos = k => E[k];
