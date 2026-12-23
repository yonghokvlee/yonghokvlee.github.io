import type { Materia } from './tipos.ts';
/** Lo que aparece en el camino: una curiosidad de la materia o del volcán. `v`: qué parte de la subida hace falta. `d`: dibujo en iconos.ts. En los tres idiomas porque es premio, no pregunta. */
export type Hallazgo = { id: string; d: string; t: [string, string, string]; x: [string, string, string] };
export const ALTOS = [0.01, 0.04, 0.08, 0.13, 0.19, 0.27, 0.37, 0.5];
const L = (...l: [string, [string, string, string], [string, string, string]][]) => (m: Materia): Hallazgo[] => l.map(([d, t, x], i) => ({ id: `${m}${i}`, d, t, x }));
export const HALLAZGOS: Record<Materia, Hallazgo[]> = {
  len: L(
    ['coffee', ['Cafetal', 'Coffee field', '커피밭'], ['«Café» viene del árabe «qahwa».', '“Café” comes from the Arabic “qahwa”.', '"카페"라는 말은 아랍어 "카흐와"에서 왔어요.']],
    ['plant', ['Una milpa', 'A cornfield', '옥수수밭'], ['«Milpa» es náhuatl: junta «milli», sembrado, y «pan», encima.', '“Milpa” is Nahuatl: “milli”, planted field, plus “pan”, on top of.', '"밀파"는 나와틀어예요. "밀리"(심은 밭)와 "판"(위)을 합친 말이에요.']],
    ['food', ['Un aguacate', 'An avocado', '아보카도'], ['«Aguacate», «chocolate» y «tomate» también salieron del náhuatl. El inglés los tomó del español.', '“Avocado”, “chocolate” and “tomato” also come from Nahuatl. English took them from Spanish.', '아보카도, 초콜릿, 토마토도 나와틀어에서 나온 말이에요. 영어는 스페인어를 거쳐 받아들였어요.']],
    ['ruins', ['Una ruina', 'Some ruins', '옛터'], ['En 1541 bajó lodo de este volcán y destruyó la capital de entonces, donde hoy está Ciudad Vieja.', 'In 1541 mud from this volcano destroyed the capital of the time, where Ciudad Vieja is today.', '1541년 이 화산에서 흘러내린 진흙이 당시 수도를 무너뜨렸어요. 지금의 시우다드 비에하 자리예요.']],
    ['sign', ['Un letrero', 'A sign', '팻말'], ['Mucho antes de llamarse «de Agua», este volcán ya era Junajpú en kaqchikel.', 'Long before it was “de Agua”, this volcano was Junajpú in Kaqchikel.', '"물의 화산"이라 불리기 훨씬 전부터 칵치켈어 이름은 후나흐푸였어요.']],
    ['people', ['Mucha gente', 'A crowd', '사람들'], ['En 2012, unas 12,000 personas hicieron una cadena hasta la cumbre contra la violencia en el hogar.', 'In 2012, about 12,000 people formed a chain to the summit against domestic violence.', '2012년에 약 12,000명이 가정폭력에 반대하며 정상까지 사람 띠를 이었어요.']],
    ['wind', ['Mucho viento', 'Strong wind', '센 바람'], ['«Huracán» es palabra del taíno, una lengua del Caribe.', '“Hurricane” is a word from Taíno, a language of the Caribbean.', '"허리케인"은 카리브해의 타이노 말이에요.']],
    ['echo', ['El eco', 'An echo', '메아리'], ['«Anita lava la tina» se lee igual al revés. Probalo.', '“Anita lava la tina” reads the same backwards. Try it.', '"Anita lava la tina"는 거꾸로 읽어도 똑같아요. 한번 해 보세요.']],
  )('len'),
  mat: L(
    ['tree', ['Una piña de pino', 'A pine cone', '솔방울'], ['Contá sus espirales: casi siempre salen números de Fibonacci, como 8 y 13.', 'Count its spirals: you almost always get Fibonacci numbers, like 8 and 13.', '나선을 세어 보세요. 거의 언제나 8과 13 같은 피보나치 수가 나와요.']],
    ['plant', ['Una mazorca', 'An ear of corn', '옥수수 이삭'], ['Casi siempre tiene un número par de hileras. Contalas en el almuerzo.', 'It almost always has an even number of rows. Count them at lunch.', '알이 늘어선 줄은 거의 항상 짝수예요. 점심때 세어 보세요.']],
    ['hexagon', ['Un panal', 'A honeycomb', '벌집'], ['El hexágono cubre el espacio sin huecos y con menos cera que el cuadrado o el triángulo.', 'Hexagons fill the space with no gaps and less wax than squares or triangles.', '육각형은 빈틈없이 채우면서도 사각형이나 삼각형보다 밀랍이 덜 들어요.']],
    ['map', ['Un papel doblado', 'A folded paper', '접힌 종이'], ['Si pudieras doblar una hoja 42 veces, su grosor llegaría a la Luna.', 'If you could fold a sheet 42 times, it would be thick enough to reach the Moon.', '종이를 42번 접을 수 있다면 두께가 달까지 닿아요.']],
    ['tent', ['El campamento', 'The campsite', '야영장'], ['Con solo 23 personas, lo más probable es que dos cumplan años el mismo día.', 'With just 23 people, odds are that two share a birthday.', '23명만 모여도 생일이 같은 두 사람이 있을 확률이 절반을 넘어요.']],
    ['shell', ['Una concha', 'A shell', '조개껍데기'], ['Los mayas ya escribían el cero siglos antes de que se usara en Europa.', 'The Maya were writing zero centuries before Europe used it.', '마야 사람들은 유럽보다 수백 년 먼저 0을 썼어요.']],
    ['mountains', ['Dos cumbres', 'Two peaks', '두 봉우리'], ['Yepocapa mide 3,880 m y Pico Mayor, 3,976. Te faltan 96 metros entre una y otra.', 'Yepocapa is 3,880 m high and Pico Mayor, 3,976. There are 96 meters between them.', '예포카파는 3,880m, 피코 마요르는 3,976m예요. 둘의 차이는 96m.']],
    ['campfire', ['Fuego de vecino', 'Fuego next door', '이웃 화산'], ['Acatenango y Fuego están unidos. Al conjunto le dicen La Horqueta.', 'Acatenango and Fuego are joined. Together they are called La Horqueta.', '아카테낭고와 푸에고는 붙어 있어요. 둘을 함께 라 오르케타라고 불러요.']],
  )('mat'),
  fis: L(
    ['ear', ['Un retumbo', 'A rumble', '우르릉'], ['Contá los segundos entre ver la explosión y oírla. Cada 3 segundos son 1 km.', 'Count the seconds between seeing the blast and hearing it. Every 3 seconds is 1 km.', '폭발이 보이고 소리가 들릴 때까지 세어 보세요. 3초마다 1km예요.']],
    ['chips', ['Una bolsa de papalinas', 'A bag of chips', '감자칩 봉지'], ['Se infla sola al subir: afuera hay menos presión que adentro.', 'It puffs up as you climb: there is less pressure outside than inside.', '올라갈수록 저절로 부풀어요. 바깥 기압이 안쪽보다 낮아지거든요.']],
    ['sign', ['Un letrero viejo', 'An old sign', '오래된 팻말'], ['En kaqchikel, este volcán se llama Chi Q’aq’: donde está el fuego.', 'In Kaqchikel this volcano is Chi Q’aq’: where the fire is.', '칵치켈어 이름은 치 카크, "불이 있는 곳"이라는 뜻이에요.']],
    ['snow', ['Una chumpa', 'A jacket', '겉옷'], ['Por cada kilómetro que subís, el aire se enfría unos 6 grados.', 'For every kilometer you climb, the air gets about 6 degrees colder.', '1km 오를 때마다 기온이 약 6도씩 내려가요.']],
    ['feather', ['Una pluma', 'A feather', '깃털'], ['En 1971, un astronauta soltó una pluma y un martillo en la Luna. Cayeron juntos.', 'In 1971 an astronaut dropped a feather and a hammer on the Moon. They landed together.', '1971년 한 우주인이 달에서 깃털과 망치를 떨어뜨렸어요. 둘은 동시에 닿았어요.']],
    ['pot', ['Una olla de frijoles', 'A pot of beans', '콩 냄비'], ['Arriba de 3,000 metros el agua hierve cerca de los 90 °C. Los frijoles tardan más.', 'Above 3,000 meters water boils near 90 °C. Beans take longer.', '3,000m 위에서는 물이 90도쯤에서 끓어요. 그래서 콩이 늦게 익어요.']],
    ['lightning', ['Un rayo en la ceniza', 'Lightning in the ash', '화산재 속 번개'], ['Los granos de ceniza se cargan al rozarse, y la nube del volcán puede soltar rayos.', 'Ash grains charge up as they rub together, and a volcano’s cloud can make lightning.', '화산재 알갱이가 서로 스치며 전기를 띠어서, 화산 구름에서도 번개가 쳐요.']],
    ['sun', ['El amanecer', 'Sunrise', '해돋이'], ['La luz que te da en la cara salió del Sol hace unos 8 minutos.', 'The light on your face left the Sun about 8 minutes ago.', '지금 얼굴에 닿는 햇빛은 약 8분 전에 해를 떠났어요.']],
  )('fis'),
  qui: L(
    ['pizza', ['Una pizza', 'A pizza', '피자'], ['Aquí hornean pizza con el calor de la lava. De verdad.', 'They bake pizza here with the heat of the lava. Really.', '여기서는 용암의 열로 피자를 구워요. 진짜로요.']],
    ['rock', ['Piedras rojas', 'Red rocks', '붉은 돌'], ['Tienen hierro que se oxidó, igual que un clavo viejo.', 'They hold iron that rusted, just like an old nail.', '돌 속의 철이 낡은 못처럼 녹슨 거예요.']],
    ['egg', ['Olor a huevo', 'Smell of eggs', '달걀 냄새'], ['Es sulfuro de hidrógeno: el mismo gas que huele así en un huevo podrido.', 'It is hydrogen sulfide, the same gas that makes a rotten egg smell.', '황화수소예요. 썩은 달걀에서 나는 바로 그 기체예요.']],
    ['diamond', ['Obsidiana', 'Obsidian', '흑요석'], ['Es vidrio natural: lava que se enfrió tan rápido que no formó cristales.', 'It is natural glass: lava that cooled too fast to form crystals.', '천연 유리예요. 용암이 너무 빨리 식어서 결정이 생기지 못했어요.']],
    ['campfire', ['Un malvavisco', 'A marshmallow', '마시멜로'], ['Se pone café porque el azúcar se descompone con el calor. Eso es un cambio químico.', 'It turns brown because heat breaks the sugar down. That is a chemical change.', '열에 설탕이 분해되어 갈색이 돼요. 이게 화학 변화예요.']],
    ['water', ['Una piedra que flota', 'A stone that floats', '물에 뜨는 돌'], ['La piedra pómez está llena de burbujas de gas. Por eso pesa tan poco para su tamaño.', 'Pumice is full of gas bubbles. That is why it is so light for its size.', '부석은 기체 방울로 가득해서 크기에 비해 아주 가벼워요.']],
    ['fire', ['Lava', 'Lava', '용암'], ['Llega a unos 1,000 °C: derrite el aluminio, pero no el hierro.', 'It reaches about 1,000 °C: enough to melt aluminum, but not iron.', '약 1,000도예요. 알루미늄은 녹지만 철은 녹지 않아요.']],
    ['city', ['Las luces de la capital', 'City lights', '수도의 불빛'], ['Cuando hay lava, el brillo de este volcán se ve desde la capital.', 'When there is lava, you can see this volcano glow from the capital.', '용암이 나올 때는 수도에서도 이 화산의 빛이 보여요.']],
  )('qui'),
  bio: L(
    ['ant', ['Zompopos', 'Leafcutter ants', '잎꾼개미'], ['Cortan hojas para cultivar un hongo. Son agricultores.', 'They cut leaves to grow a fungus. They are farmers.', '잎을 잘라다 버섯을 길러요. 농사를 짓는 개미예요.']],
    ['rock', ['Una mancha en la piedra', 'A patch on the rock', '돌의 얼룩'], ['Es un liquen: un hongo y un alga que viven juntos y se ayudan.', 'It is lichen: a fungus and an alga living together and helping each other.', '지의류예요. 곰팡이와 조류가 서로 도우며 함께 살아요.']],
    ['bird', ['Un colibrí', 'A hummingbird', '벌새'], ['Al volar, su corazón puede pasar de 1,000 latidos por minuto.', 'In flight its heart can beat more than 1,000 times a minute.', '날 때는 심장이 1분에 1,000번 넘게 뛰기도 해요.']],
    ['flower', ['Una bromelia', 'A bromeliad', '브로멜리아'], ['Guarda agua entre sus hojas. Ahí viven insectos y hasta ranas.', 'It holds water between its leaves. Insects and even frogs live there.', '잎 사이에 물을 담아 둬요. 그 안에 벌레와 개구리까지 살아요.']],
    ['bird', ['Un quetzal', 'A quetzal', '케찰'], ['Su verde no es pintura: lo hace la forma de la pluma al reflejar la luz.', 'Its green is not a dye: the shape of the feather makes it by reflecting light.', '초록빛은 색소가 아니에요. 깃털의 구조가 빛을 반사해서 만들어요.']],
    ['tree', ['El pavo de cacho', 'The horned guan', '뿔관'], ['Vive en este bosque nuboso y lleva un cuerno rojo en la cabeza.', 'It lives in this cloud forest and has a red horn on its head.', '이 구름 숲에 사는 새예요. 머리에 빨간 뿔이 있어요.']],
    ['moon', ['Murciélagos', 'Bats', '박쥐'], ['Uno pequeño puede comerse cientos de insectos en una hora.', 'A small one can eat hundreds of insects in an hour.', '작은 박쥐 한 마리가 한 시간에 벌레를 수백 마리 먹기도 해요.']],
    ['water', ['El lago', 'The lake', '호수'], ['El lago de Atitlán llena el hueco que dejó una erupción gigante, hace más de 70,000 años.', 'Lake Atitlán fills the hollow left by a giant eruption more than 70,000 years ago.', '아티틀란 호수는 7만 년도 더 전에 거대한 분화가 남긴 자리에 물이 고인 거예요.']],
  )('bio'),
};
