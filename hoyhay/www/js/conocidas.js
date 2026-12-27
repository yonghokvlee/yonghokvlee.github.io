// Más comidas de aquí. Las que no tienen foto se escogen por el nombre; paches, tamales y pizza casi siempre se compran hechos.
// Mismo formato que platos.js. `dias`: los días en que es costumbre (0 = domingo).
import { PLATOS } from './platos.js';
import { ING } from './ingredientes.js';
import { CREDITOS } from './creditos.js';

const C = {
  pepian: { t: 100, g: 'pollo', n: ['Pepián', 'Pepián (seed and chile stew)', '페피안'], i: [['pollo', 3, 'lb'], ['tomate', 6], ['miltomate', .5, 'lb'], ['guaque', 2], ['pasa', 1], ['canela', 1], ['pepitoria', .25, 'lb'], ['ajonjoli', .25, 'lb'], ['papa', 3], ['guisquil', 1], ['ejote', .5, 'lb'], ['cebolla', 1], ['ajo', 2, 'd'], ['arroz', 1.5, 't'], ['tortilla', 12]], p: [
    ["Cocé el pollo en 2 litros de agua con sal, 30 minutos. Sacalo y guardá el caldo.", "Simmer the chicken in 2 litres of salted water for 30 minutes. Take it out and keep the broth.", "닭고기를 소금물 2리터에 30분 삶아 꺼내고 국물은 남겨 둬요."],
    ["Dorá la pepitoria y el ajonjolí en una sartén seca, sin dejar de mover. Aparte, tostá la canela, la tortilla y los chiles sin semilla: los chiles, solo unos segundos. Remojalos 10 minutos en caldo.", "Toast the pumpkin and sesame seeds in a dry pan, stirring all the time. Separately, toast the cinnamon, the tortilla and the seeded chiles: the chiles for a few seconds only. Soak them in broth for 10 minutes.", "마른 팬에 호박씨와 참깨를 계속 저으며 볶아요. 계피, 토르티야 1장, 씨를 뺀 고추는 따로 구워요. 고추는 몇 초만 굽고 국물에 10분 불려요."],
    ["Asá el tomate, el miltomate, la cebolla y el ajo hasta que se manchen. Licuá todo con 2 tazas de caldo tibio, por partes, y colalo.", "Char the tomatoes, tomatillos, onion and garlic. Blend everything with 2 cups of lukewarm broth, in batches, and strain.", "토마토, 토마티요, 양파, 마늘을 거뭇하게 구워요. 모두 미지근한 국물 2컵과 나눠 갈아 체에 걸러요."],
    ["Hervilo a fuego bajo con el pollo, la papa, el güisquil y el ejote, 25 minutos. Movelo para que no se pegue. Mientras, hacé el arroz y serví.", "Simmer on low with the chicken, potatoes, chayote and green beans for 25 minutes, stirring so it doesn’t stick. Meanwhile, cook the rice. Serve with rice.", "닭고기, 감자, 차요테, 껍질콩을 넣고 약한 불에 25분 끓여요. 눌어붙지 않게 저어요. 밥과 내요."],
  ] },
  pollo_guisado: { t: 60, g: 'pollo', n: ['Pollo guisado', 'Chicken stew', '닭고기 감자 스튜 (포요 기사도)'], i: [['pollo', 3, 'lb'], ['tomate', 5], ['chile', 1], ['papa', 3], ['zanahoria', 2], ['cebolla', 1], ['ajo', 2, 'd'], ['arroz', 1.5, 't']], p: [
    ["Salá el pollo y doralo en aceite, 5 minutos por lado.", "Salt the chicken and brown it in oil, 5 minutes a side.", "닭고기에 소금을 치고 기름에 앞뒤로 5분씩 구워요."],
    ["Herví el tomate, el chile, la cebolla y el ajo 10 minutos. Licualos.", "Boil the tomatoes, pepper, onion and garlic for 10 minutes. Blend them.", "토마토, 피망, 양파, 마늘을 10분 삶아 갈아요."],
    ["Echá la salsa sobre el pollo con 1 taza de agua y sal. Tapá 15 minutos.", "Pour the sauce over the chicken with 1 cup of water and salt. Cover for 15 minutes.", "소스를 닭고기에 붓고 물 1컵과 소금을 넣어 뚜껑을 덮고 15분 익혀요."],
    ["Agregá la papa y la zanahoria, 20 minutos más. Junto al hueso no debe quedar nada rosado. Mientras, hacé el arroz para servir.", "Add the potatoes and carrots for 20 more minutes. There should be no pink at the bone. Meanwhile, cook the rice. Serve with rice.", "감자와 당근을 넣고 20분 더 익혀요. 뼈 옆에 분홍빛이 없어야 해요. 밥과 내요."],
  ] },
  volteados: { t: 30, g: 'frijol', n: ['Frijoles volteados', 'Refried black beans', '볶아 으깬 검은콩 (프리홀 볼테아도)'], i: [['frijol', 1, 'lb'], ['cebolla', 1], ['crema', .5, 't'], ['queso', .25, 'lb'], ['platano', 2], ['tortilla', 12]], p: [
    ["Licuá los frijoles cocidos con un poco de su caldo, hasta que quede una pasta. Si el frijol está crudo, primero cocelo: lleva unas 2 horas.", "Blend the cooked beans with a little of their broth into a paste. If the beans are dry, cook them first: about 2 hours.", "삶은 콩을 콩 국물 조금과 되직하게 갈아요. 마른 콩이면 먼저 2시간쯤 삶아요."],
    ["Freí la cebolla picada en 3 cucharadas de aceite hasta que dore bien. Si querés, sacala.", "Fry the chopped onion in 3 tablespoons of oil until well browned. Take it out if you like.", "다진 양파를 기름 3큰술에 진하게 볶아요. 원하면 건져 내요."],
    ["Echá el frijol y movelo a fuego medio unos 15 minutos, hasta que se despegue de la sartén y se pueda voltear.", "Add the beans and stir on medium for about 15 minutes, until they pull away from the pan and can be turned over.", "콩을 넣고 중간 불에 15분쯤 저어요. 팬에서 떨어져 뒤집을 수 있으면 다 된 거예요."],
    ["Aparte, freí el plátano en rodajas. Serví con crema, queso y tortillas.", "Separately, fry the sliced plantain. Serve with cream, cheese and tortillas.", "플라타노는 따로 썰어 튀겨요. 크림, 치즈, 토르티야와 내요."],
  ] },
  envueltos: { t: 45, g: 'verdura', n: ['Envueltos de ejote', 'Green beans in egg batter', '껍질콩 달걀말이 (엔부엘토)'], i: [['ejote', 1, 'lb'], ['huevo', 4], ['tomate', 4], ['cebolla', 1], ['tortilla', 12]], p: [
    ["Cocé los ejotes enteros en agua con sal, 10 minutos. Escurrilos y secalos bien.", "Boil the whole green beans in salted water for 10 minutes. Drain and dry them well.", "껍질콩을 통째로 소금물에 10분 삶아 물기를 잘 닦아요."],
    ["Batí las claras a punto de nieve. Mezclá las yemas y una pizca de sal con cuidado.", "Beat the egg whites until stiff. Gently fold in the yolks and a pinch of salt.", "흰자를 단단하게 거품 내고 노른자와 소금을 살살 섞어요."],
    ["Pasá manojitos de ejote por el huevo y freílos hasta que doren por los dos lados.", "Dip small bundles of beans in the egg and fry until golden on both sides.", "껍질콩을 조금씩 모아 달걀옷을 입히고 앞뒤로 노릇하게 부쳐요."],
    ["Freí la cebolla y el tomate licuado 8 minutos con sal. Serví los envueltos con la salsa y tortillas.", "Fry the onion and blended tomatoes for 8 minutes with salt. Serve with the sauce and tortillas.", "양파와 간 토마토를 소금과 8분 볶아 소스를 만들어 토르티야와 내요."],
  ] },
  tortas_carne: { t: 35, g: 'molida', n: ['Tortitas de carne', 'Beef patties', '소고기 완자전'], i: [['molida', 1.5, 'lb'], ['huevo', 1], ['pan', .5, 't'], ['cebolla', 1], ['papa', 4], ['arroz', 1.5, 't']], p: [
    ["Mezclá la carne con el huevo, el pan molido, la cebolla picada y sal.", "Mix the beef with the egg, breadcrumbs, chopped onion and salt.", "고기에 달걀, 빵가루, 다진 양파, 소금을 섞어요."],
    ["Hacé tortitas de un dedo de grueso.", "Shape into patties as thick as a finger.", "손가락 두께로 동글납작하게 빚어요."],
    ["Freílas a fuego medio, 5 minutos por lado, hasta que por dentro ya no estén rosadas.", "Fry on medium, 5 minutes a side, until no longer pink inside.", "중간 불에 앞뒤로 5분씩, 속에 분홍빛이 없을 때까지 부쳐요."],
    ["Mientras, hacé el arroz y cocé las papas con sal 15 minutos.", "Meanwhile, cook the rice and boil the potatoes in salted water for 15 minutes.", "그동안 밥을 짓고 감자를 소금물에 15분 삶아요."],
  ] },
  chuletas: { t: 30, g: 'cerdo', n: ['Chuletas de cerdo', 'Pork chops', '돼지갈비 구이'], i: [['cerdo', 2, 'lb'], ['limon', 2], ['ajo', 2, 'd'], ['papa', 4], ['arroz', 1.5, 't']], p: [
    ["Untá las chuletas con ajo machacado, limón, sal y pimienta. Dejalas 10 minutos.", "Rub the chops with crushed garlic, lime, salt and pepper. Leave 10 minutes.", "돼지갈비에 다진 마늘, 라임즙, 소금, 후추를 발라 10분 둬요."],
    ["Poné el arroz y cocé las papas en trozos con sal, 15 minutos.", "Start the rice and boil the potatoes in chunks with salt for 15 minutes.", "밥을 안치고 감자를 썰어 소금물에 15분 삶아요."],
    ["Freí las chuletas en poco aceite a fuego medio, 5 minutos por lado, hasta que por dentro no estén rosadas.", "Fry the chops in a little oil on medium, 5 minutes a side, until no longer pink inside.", "기름을 조금 두르고 중간 불에 앞뒤로 5분씩, 속에 분홍빛이 없을 때까지 구워요."],
    ["Dejalas reposar 3 minutos y serví.", "Rest them for 3 minutes and serve.", "3분 두었다가 내요."],
  ] },
  atun: { t: 20, g: 'pescado', n: ['Tortitas de atún', 'Tuna patties', '참치전'], i: [['atun', 3], ['huevo', 2], ['pan', .5, 't'], ['cebolla', 1], ['limon', 1], ['arroz', 1.5, 't']], p: [
    ["Escurrí bien el atún. Mezclalo con el huevo, el pan molido, la cebolla picada y sal.", "Drain the tuna well. Mix with the eggs, breadcrumbs, chopped onion and salt.", "참치의 물기를 꼭 짜고 달걀, 빵가루, 다진 양파, 소금을 섞어요."],
    ["Hacé tortitas. Si se desbaratan, agregá más pan molido.", "Shape into patties. If they fall apart, add more breadcrumbs.", "동글납작하게 빚어요. 부서지면 빵가루를 더 넣어요."],
    ["Freílas en poco aceite, 3 minutos por lado. Serví con arroz y limón.", "Fry in a little oil, 3 minutes a side. Serve with rice and lime.", "기름을 조금 두르고 앞뒤로 3분씩 부쳐요. 밥, 라임과 내요."],
  ] },
  panes_pollo: { t: 40, g: 'pollo', n: ['Panes con pollo', 'Chicken sandwiches', '닭고기 샌드위치'], i: [['panfr', 8], ['pechuga', 1.5, 'lb'], ['lechuga', .5], ['tomate', 3], ['zanahoria', 1], ['repollo', .25], ['limon', 1]], p: [
    ["Cocé el pollo en agua con sal, 20 minutos, y deshilachalo.", "Boil the chicken in salted water for 20 minutes and shred it.", "닭고기를 소금물에 20분 삶아 찢어요."],
    ["Licuá los tomates, freílos con sal 10 minutos y mezclá el pollo.", "Blend the tomatoes, fry with salt for 10 minutes and stir in the chicken.", "토마토를 갈아 소금과 10분 볶고 닭고기를 섞어요."],
    ["Picá fino el repollo y la zanahoria. Echales sal y un poco de limón o vinagre.", "Finely shred the cabbage and carrot. Add salt and a little lime or vinegar.", "양배추와 당근을 채 썰어 소금과 라임즙이나 식초에 무쳐요."],
    ["Abrí los panes y rellenalos con lechuga, pollo y repollo.", "Split the rolls and fill with lettuce, chicken and slaw.", "빵을 갈라 상추, 닭고기, 양배추를 채워요."],
  ] },
  hamburguesas: { t: 30, g: 'molida', n: ['Hamburguesas', 'Burgers', '햄버거'], i: [['molida', 1.5, 'lb'], ['panham', 4], ['queso', .25, 'lb'], ['tomate', 2], ['lechuga', .5], ['cebolla', 1], ['papa', 4]], p: [
    ["Salá la carne y hacé una torta delgada por pan, más ancha que el pan.", "Salt the beef and shape one thin patty per bun, a little wider than it.", "고기에 소금을 치고 빵보다 넓고 얇게, 빵 수만큼 빚어요."],
    ["Freí las papas en tiras hasta que doren.", "Fry the potatoes in sticks until golden.", "감자를 길게 썰어 노릇하게 튀겨요."],
    ["Freí la carne a fuego alto, 4 minutos por lado, hasta que por dentro no esté rosada. Poné el queso al final.", "Fry the beef on high, 4 minutes a side, until no longer pink inside. Add the cheese at the end.", "고기를 센 불에 앞뒤로 4분씩, 속에 분홍빛이 없을 때까지 굽고 끝에 치즈를 올려요."],
    ["Calentá los panes y armá con lechuga, tomate y cebolla.", "Warm the buns and build with lettuce, tomato and onion.", "빵을 데워 상추, 토마토, 양파와 쌓아요."],
  ] },
  pescado: { t: 25, g: 'pescado', n: ['Filete de pescado', 'Fish fillets', '생선살 구이'], i: [['filete', 1.5, 'lb'], ['limon', 2], ['ajo', 2, 'd'], ['arroz', 1.5, 't'], ['lechuga', .5], ['tomate', 2]], p: [
    ["Poné el arroz. Secá los filetes y untalos con ajo, limón y sal.", "Start the rice. Pat the fillets dry and rub with garlic, lime and salt.", "밥을 안쳐요. 생선살의 물기를 닦고 마늘, 라임즙, 소금을 발라요."],
    ["Freílos en poco aceite a fuego medio, 4 minutos por lado, hasta que se separen fácil con el tenedor.", "Fry in a little oil on medium, 4 minutes a side, until they flake easily with a fork.", "기름을 조금 두르고 중간 불에 앞뒤로 4분씩, 포크로 쉽게 갈라질 때까지 구워요."],
    ["Serví con arroz y ensalada de lechuga y tomate.", "Serve with rice and a lettuce and tomato salad.", "밥, 상추 토마토 샐러드와 내요."],
  ] },
  paches: { t: 10, g: 'maiz', dias: [4], n: ['Paches', 'Paches (potato tamales)', '파체 (감자 타말)'], i: [['pache', 5], ['limon', 2]] },
  tamales: { t: 10, g: 'maiz', dias: [6], n: ['Tamales', 'Tamales', '타말'], i: [['tamal', 5], ['limon', 2], ['panfr', 5]] },
  pizza: { t: 0, g: 'fuera', n: ['Pizza', 'Pizza', '피자'], i: [] },
  pedir: { t: 0, g: 'fuera', n: ['Comida comprada', 'Takeout', '사 먹는 음식'], i: [] },
};
for (const [id, p] of Object.entries(C)) PLATOS[id] = { c: 'an', p: [], ...p };
export const CONOCIDAS = Object.keys(C).filter((id) => !CREDITOS[id]);
const ANTES = ['pollo_guisado', 'hamburguesas', 'pescado', 'chuletas', 'tortas_carne', 'tamales'];
export const CON_FOTO = [...Object.keys(CREDITOS).slice(0, 9), ...ANTES, ...Object.keys(CREDITOS).slice(9)].filter((id, k, l) => l.indexOf(id) === k).filter((id) => PLATOS[id]?.c.match(/[an]/) && !['platanos', 'crema_tomate'].includes(id));

// Lo que escriben ellos: con el nombre basta para saber más o menos de qué es.
const PISTAS = [['pollo', /pollo|pechuga|gallina|chicken|닭/i], ['res', /\bpata\b|panza|mondongo|lengua|salpic|\bcaldo de res/i], ['cerdo', /cerdo|chicharr|lomo|costilla|pork|돼지|삼겹/i], ['pescado', /pescad|at[uú]n|camar|marisc|ceviche|fish|tuna|shrimp|생선|참치|새우/i], ['molida', /molida|alb[oó]nd|hambur|burger|ground/i], ['res', /\bres\b|carne|bistec|beef|steak|소고기|불고기/i], ['huevo', /huevo|egg|달걀|계란/i], ['frijol', /frijol|beans/i], ['pasta', /pasta|espag|fideo|lasa|noodle|면|파스타/i], ['verdura', /ensalada|verdura|vegeta|salad|채소|나물/i], ['fuera', /pizza|comprad|takeout|피자|배달/i]];
// "Hilachas con arroz y ensalada" son hilachas: manda lo de antes del "con", y si ya conocemos el plato, su carne.
export function adivinar(nombre) {
  const x = llano(nombre), antes = x.replace(/ (con|y|with|and) .*/, '');
  const id = Object.keys(PLATOS).find((y) => !PLATOS[y].propio && PLATOS[y].n.slice(0, 2).some((z) => llano(z.replace(/ \(.*\)/, '')) === antes));
  return (id && PLATOS[id].g) || [antes, x.replace(/con verduras?/, '')].map((y) => PISTAS.find(([, r]) => r.test(y))?.[0]).find(Boolean) || 'otro';
}
// "2 libras de tomate" se suma con el tomate de los demás platos; lo que no se entiende queda como lo escribieron.
const llano = (x) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').toLowerCase().trim();
const UNIDAD = { libra: 'lb', libras: 'lb', lb: 'lb', lbs: 'lb', cucharada: 'c', cucharadas: 'c', tablespoon: 'c', tablespoons: 'c', tbsp: 'c', docena: 'doc', docenas: 'doc', dozen: 'doc', '큰술': 'c', '스푼': 'c', '판': 'pan', '통': '', '모': '', taza: 't', tazas: 't', cup: 't', cups: 't', manojo: 'm', manojos: 'm', bunch: 'm', bunches: 'm', diente: 'd', dientes: 'd', clove: 'd', cloves: 'd', '컵': 't', '쪽': 'd', '단': 'm', '개': '', '마리': '', '장': '', gramo: 'g', gramos: 'g', gr: 'g', grs: 'g', gram: 'g', grams: 'g', kilo: 'kg', kilos: 'kg', kgs: 'kg', kilogramo: 'kg', kilogramos: 'kg', 'g': 'g', 'kg': 'kg', '그램': 'g', '킬로': 'kg' };
// Cuántos vienen en una libra, más o menos: para sumar "2 libras de papas" con las papas contadas.
export const POR_PESO = { tomate: 4.5, papa: 3, cebolla: 3, zanahoria: 5, guisquil: 2, chile: 3.5, guicoyito: 3, remolacha: 3.5, arroz: 2.25, harina: 3.5, pan: 4, fideo: 4 };
const U = Object.keys(UNIDAD).sort((a, b) => b.length - a.length).join('|');
const MEDIDA = {}; for (const p of Object.values(PLATOS)) for (const [x, , u] of p.i) if (!(x in MEDIDA)) MEDIDA[x] = u || '';
const N = '(\\d+ \\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:\\.\\d+)?|medi[ao]|half an?|half|una?)';
const valor = (x) => (/^(medi|half)/.test(x) ? .5 : /^una?$/.test(x) ? 1 : x.split(' ').reduce((s, y) => { const [a, b] = y.split('/'); return s + a / (b || 1); }, 0));
const TAMBIEN = { 'harina de trigo': 'harina', soya: 'soya', 'salsa soya': 'soya', 'salsa de soja': 'soya', cilantro: 'culantro', frijol: 'frijol', frijoles: 'frijol', beans: 'frijol', '콩': 'frijol', '검은콩': 'frijol', 'huevos de gallina': 'huevo', '계란': 'huevo', '파': 'cebollin', '소고기': 'res' };
const ING_DE = (x) => TAMBIEN[x] || Object.keys(ING).find((y) => ING[y].slice(0, 5).some((z) => llano(z) === x));
// Separa lo escrito en renglones. La coma de "1,5 libras" no separa.
// "miltomate y 3 güisquiles" son dos cosas; "sal y pimienta" se queda como está.
const sabida = (x) => /^\d/.test(x) || !!puestoDe(x);
const separar = (x) => {
  const p = x.split(/(\s+(?:y|e|and|및)\s+|(?:와|과|이랑|랑|하고)\s+)/i), l = [p[0]];
  for (let k = 1; k < p.length; k += 2) {
    const a = l[l.length - 1].trim(), b = p[k + 1], suelta = /^\s/.test(p[k]); // en coreano va pegada: "사과" no es "사" y otra cosa
    const dos = suelta ? sabida(b) && (sabida(a) || /^\d/.test(b)) || leerCosa(a).id && /^\S+( \S+)?$/.test(b) || /^\d/.test(a) && /^\S+$/.test(b) : puestoDe(a) && !/^\d/.test(b) && puestoDe(b);
    if (dos && !/(libras?|tazas?|cups?|\d)$/i.test(a)) l.push(b); else l[l.length - 1] += p[k] + b;
  }
  return l;
};
export const partir = (x) => x.replace(/(\d)\.(\d{3})(?=\s*(?:g|grs?|gramos?|grams?|ml)(?![a-z]))/gi, '$1$2').replace(/(\d),(\d{3})(?!\d)/g, (m, a, b) => (a === '0' ? `0.${b}` : a + b)).replace(/(\d),(\d)/g, '$1.$2').replace(/,\s*(\d+ (?:garraf[oó]n|bolsa|libra|paquete|caja|botella|lata|unidad|docena|litro|manojo|bag|pack|box|bottle|can)(?:e?s)?)\s*(?=$|[,;\n])/gi, '\u0001 $1').replace(/,\s*(Q\.?\s?\d|\d+\s*(?=$|[,;\n]))/g, '\u0001 $1').split(/[,;\n]/).flatMap(separar).map((y) => y.replace(/\u0001/g, ',').trim().replace(/^-\s*(?=\d)/, '').replace(/^(?:y|e|and)\s+/i, '')).filter((y, k, l) => y && !/^0+(\.0+)?(\s|$)|\s0+(개|g|kg|컵|큰술|마리|장|단)$/.test(y) && l.findIndex((z) => llano(z) === llano(y)) === k);
// { id, q, u, forma }: qué es, cuánto y en qué medida. Vale "1 1/2 libras de papas", "3 tomates" y "tomates 3".
// `forma` es el renglón con {} donde va el número, para poder cambiarlo con las personas.
export function leerCosa(txt) {
  const orig = txt.normalize('NFC').replace(/\s*([½¼¾])/g, (_, c) => ` ${{ '½': '1/2', '¼': '1/4', '¾': '3/4' }[c]}`).trim().replace(/^(libra|taza) y media/i, '1.5 $1').replace(/(\d+)\s*(컵|큰술|개)\s*반/, (_, n, u) => `${+n + .5}${u}`).replace(/반\s*(컵|큰술|개|통|단)/, '0.5$1').replace(/(^|\s)(한|두|세|네)\s*(컵|큰술|개|통|단|판|마리|쪽|장|모)(?=\s|$)/, (_, e, n, u) => `${e}${'한두세네'.indexOf(n) + 1}${u}`);
  const x = llano(orig).replace(/,(?= \d)/, ' '), fin = x.match(new RegExp(`^(\\D+?)\\s*${N}\\s*(${U}|[^\\s\\d]{1,9})?$`)), precio = /(^|\s)q\.?$/.test(fin?.[1] || '');
  const m = fin ? [0, fin[2], fin[3], fin[1].trim()] : x.match(new RegExp(`^${N}\\s*(?:(${U})(?=\\s))?\\s*(?:de |of )?\\s*(.+)$`));
  if (!m || precio) return { id: ING_DE(x) };
  const q = valor(m[1]), corte = fin && fin[1].length + x.slice(fin[1].length).indexOf(m[1]);
  return { id: ING_DE(m[3]), q: q > 0 ? q : undefined, u: m[2] ? UNIDAD[m[2]] ?? '?' : '', forma: fin ? `${orig.slice(0, corte)}{}${orig.slice(corte + m[1].length)}` : `{}${orig.slice(m[1].length)}` };
}
export function entender(txt) {
  let { id, q, u } = leerCosa(txt);
  if (id === 'frijol' && u && !/cocid|cooked|삶은/i.test(txt)) return null; // casi siempre es crudo: no se suma con el cocido de las recetas
  if (!id || !(q > 0)) return null;
  if (u === 'doc' || u === 'pan') { q *= u === 'doc' ? 12 : 30; u = ''; }
  if (u === 'kg') { q *= 1000; u = 'g'; }
  const gramos = u === 'g';
  if (gramos) { q = q / 450; u = 'lb'; }
  if (u === 'lb' && MEDIDA[id] !== 'lb' && POR_PESO[id]) { q = Math.round(q * POR_PESO[id] * 4) / 4; u = MEDIDA[id]; }
  return u === MEDIDA[id] ? [id, q, u || undefined, ...(gramos && u === 'lb' ? [true] : [])] : null;
}
// En qué puesto se compra algo que no está en las recetas: por lo que dice el nombre.
const PUESTO = [['t', /salsa|sopa de sobre|consome|en polvo|\blatas?\b|enlatad|mayonesa|mostaza|ketchup|mayonnaise|mustard|마요네즈|케첩/], ['c', /carne|pollo|gallina|\bres\b|cerdo|marrano|chompipe|chunto|\bpavo\b|\bpato\b|conejo|turkey|칠면조|오리고기|costilla|lomo|chorizo|salchich|jamon|huevo|pescado|camaron|mojarra|meat|chicken|beef|pork|egg|fish|고기|달걀|계란|생선|햄/], ['m', /yuca|\bcocos?\b|platano|camote|pepino|rabano|espinaca|hongo|pina\b|mango|naranja|sandia|melon|papaya|berro|bledo|tomate|papa|cebolla|zanahoria|chile|aguacate|limon|fruta|verdura|hierba|guisquil|ejote|elote|banano|manzana|loroco|chaya|culantro|perejil|samat|hierbabuena|apazote|albahaca|laurel|tomillo|oregano|fruit|vegetab|채소|과일|감자|양파|당근/], ['t', /leche|azucar|cafe|aceite|\bsal\b|\bpan(es)?\b|arroz|pasta|queso|crema|harina|frijol|tortilla|avena|cereal|milk|sugar|coffee|\boil\b|\bsalt\b|bread|rice|우유|설탕|커피|기름|소금|빵|쌀/]];
export const puestoDe = (txt) => { const id = leerCosa(txt).id; return id ? ING[id][5] : PUESTO.find(([, r]) => r.test(llano(txt)))?.[0]; };
// `compra`: lo que no se pudo sumar. { k: como lo escribieron, ing, q, forma, gente }
export const propio = (o) => {
  const NADA = /^(nada|ninguno|nothing|none|없음|없어요|(?:ya )?(?:se compran? |vienen? )?(?:hech|comprad)[oa]s?)$/i, g = o.gente || 4, c = (o.compra || []).filter((x) => !NADA.test(x.trim())).map((x) => [x, entender(x)]);
  PLATOS[o.id] = { t: 0, c: 'an', g: o.g, n: [o.n, o.n, o.n], i: c.filter((x) => x[1]).map(([, [id, q, ...u]]) => [id, q * 4 / g, ...u]), p: [], compra: c.filter((x) => !x[1]).map(([k]) => { const { id, q, u, forma } = leerCosa(k); return { k, ing: id, q, u, forma, gente: g }; }), nada: (o.compra || []).some((x) => NADA.test(x.trim())), foto: o.foto, propio: true, fue: o.fue };
};
