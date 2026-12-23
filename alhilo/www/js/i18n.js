// Español de Guatemala, siempre de usted. Coreano en 해요체. Cada idioma se escribe como se habla, no palabra por palabra.
const T = {
  // Presentación
  i1: ['¿Va a construir o a reparar?', 'Building or fixing something?', '집을 짓거나 고치세요?'], i1b: ['Al Hilo le dice cuánto block, cemento, hierro y lámina necesita, para que no le falte ni le sobre.', 'Al Hilo tells you how much block, cement, rebar and roofing you need, so you don’t run short or overbuy.', '블록, 시멘트, 철근, 지붕재가 얼마나 드는지 알려 드려요. 모자라거나 남지 않게 살 수 있어요.'],
  i2: ['Solo ponga las medidas', 'Just enter the size', '크기만 넣으면 끝'], i2b: ['Toque lo que va a hacer, ponga el largo y el alto, y verá lo que tiene que comprar.', 'Tap what you’re building, enter length and height, and see what to buy.', '만들 곳을 누르고 길이와 높이를 넣으면 살 자재가 바로 나와요.'],
  i3: ['Una sola lista para la ferretería', 'One list for the hardware store', '철물점에 보낼 목록 하나로'], i3b: ['Junte todos sus trabajos y mande la lista por WhatsApp para pedir precio.', 'Put all your jobs together and send the list to ask for a price.', '여러 작업의 자재를 하나로 모아 메신저로 보내고 가격을 물어보세요.'],
  sigue: ['Siguiente', 'Next', '다음'], saltar: ['Saltar', 'Skip', '건너뛰기'], verintro: ['Ver la presentación otra vez', 'Show the intro again', '처음 소개 다시 보기'],
  privacidad: ['Privacidad', 'Privacy', '개인정보'], priv1: ['Al Hilo no pide registro, no usa internet y no recoge ningún dato suyo. Sus medidas, su lista y sus precios se guardan solo en este teléfono.', 'Al Hilo needs no account, doesn’t use the internet and collects no data. Your sizes, list and prices stay on this phone.', 'Al Hilo는 가입이 필요 없고 인터넷을 쓰지 않으며 어떤 정보도 모으지 않아요. 입력한 크기와 목록, 가격은 이 휴대폰에만 저장돼요.'], priv2: ['Si envía su lista, usted elige la app y la persona. Para borrar todo, desinstale la app o borre sus datos en los ajustes del teléfono.', 'When you send your list, you choose the app and the person. To erase everything, uninstall the app or clear its data in your phone’s settings.', '목록을 보낼 때 어떤 앱으로 누구에게 보낼지는 직접 고르세요. 모두 지우려면 앱을 삭제하거나 휴대폰 설정에서 앱 데이터를 지우면 돼요.'],
  // Inicio
  c_techo: ['Techo', 'Roof', '지붕'], c_repello: ['Repello', 'Plaster', '미장'], c_ceramica: ['Cerámica', 'Tile', '타일'], c_pared: ['Pared', 'Wall', '벽'], c_columna: ['Columna', 'Column', '기둥'], c_piso: ['Piso', 'Slab', '바닥'], c_mezcla: ['Mezcla', 'Mix', '시멘트 섞기'], sigo: ['Seguir con mi lista', 'Back to my list', '담아 둔 목록 보기'],
  que: ['¿Qué va a hacer?', 'What are you building?', '무엇을 만드세요?'],
  que2: ['Toque la parte que va a trabajar.', 'Tap the part of the house you’re working on.', '집에서 만들 곳을 눌러 보세요.'],
  calcular: ['Calcular', 'Calculate', '계산'], lista: ['Mi lista', 'My list', '살 것'], volver: ['Regresar', 'Back', '뒤로'],
  pared: ['Pared de block', 'Block wall', '블록 벽'], piso: ['Piso de concreto', 'Concrete slab', '콘크리트 바닥'], columna: ['Columna o solera', 'Column or beam', '기둥이나 보'], techo: ['Techo de lámina', 'Metal roof', '함석 지붕'], repello: ['Repello de pared', 'Wall plaster', '벽 미장'], ceramica: ['Piso cerámico', 'Floor tile', '바닥 타일'], mezcla: ['Hacer la mezcla', 'Mixing cement', '시멘트 섞기'],
  // Medidas
  mide: ['¿Cuánto mide?', 'How big is it?', '크기가 얼마예요?'], largo: ['Largo', 'Length', '길이'], alto: ['Alto', 'Height', '높이'], ancho: ['Ancho', 'Width', '폭'], grueso: ['Grosor', 'Thickness', '두께'],
  hilo: ['O arrastre el punto naranja', 'Or drag the orange dot', '주황 점을 끌어도 돼요'], cm: ['Lo tomamos como {0} m', 'We read that as {0} m', '{0}m로 계산했어요'], menos: ['Menos', 'Less', '줄이기'], mas: ['Más', 'More', '늘리기'],
  corte: ['Si la hace de {0} o {1} m de alto, no tiene que cortar la última fila de blocks.', 'Make it {0} or {1} m high and you won’t have to cut the top row.', '높이를 {0}m나 {1}m로 맞추면 맨 윗줄 블록을 자르지 않아도 돼요.'],
  comprar: ['Tiene que comprar', 'What to buy', '이만큼 사세요'], masop: ['Más opciones', 'More options', '더 자세히 정하기'],
  // Materiales
  b14: ['Block de 14', '14 cm block', '14cm 블록'], b19: ['Block de 19', '19 cm block', '19cm 블록'], b9: ['Tabique de 9', '9 cm block', '9cm 블록'],
  b14m: ['Medio block de 14', '14 cm half block', '14cm 반 블록'], b19m: ['Medio block de 19', '19 cm half block', '19cm 반 블록'], b9m: ['Medio tabique de 9', '9 cm half block', '9cm 반 블록'],
  cemento: ['Cemento', 'Cement', '시멘트'], arena: ['Arena de río', 'Sand', '모래'], piedrin: ['Piedrín', 'Gravel', '자갈'], agua: ['Agua', 'Water', '물'],
  v2: ['Hierro de 1/4"', '1/4" rebar (#2)', '1/4인치 철근'], v3: ['Hierro de 3/8"', '3/8" rebar (#3)', '3/8인치 철근'], v4: ['Hierro de 1/2"', '1/2" rebar (#4)', '1/2인치 철근'], v5: ['Hierro de 5/8"', '5/8" rebar (#5)', '5/8인치 철근'], v6: ['Hierro de 3/4"', '3/4" rebar (#6)', '3/4인치 철근'],
  alambre: ['Alambre de amarre', 'Tie wire', '철근 묶는 철사'], lam: ['Lámina de {0} pies', '{0} ft roofing sheet', '{0}피트 함석판'], tornillo: ['Tornillos para lámina', 'Roofing screws', '지붕용 나사'], pegamento: ['Pegamento para piso', 'Tile adhesive', '타일 접착제'],
  u_block: ['blocks', 'blocks', '장'], u_cemento: ['sacos', 'bags', '포'], u_cemento1: ['saco', 'bag', '포'], u_m3: ['m³', 'm³', 'm³'], u_m2: ['m²', 'm²', 'm²'], u_varilla: ['varillas', 'bars', '가닥'], u_varilla1: ['varilla', 'bar', '가닥'], u_alambre: ['libras', 'lb', '파운드'], u_alambre1: ['libra', 'lb', '파운드'], u_pegamento: ['bolsas', 'bags', '포'], u_pegamento1: ['bolsa', 'bag', '포'], u_lam: ['láminas', 'sheets', '장'], u_lam1: ['lámina', 'sheet', '장'], u_tornillo: ['', '', '개'], u_tornillo1: ['', '', '개'],
  d_block: ['{0} cm', '{0} cm', '{0}cm'], d_cemento: ['de {0} kg', '{0} kg each', '{0}kg짜리'], d_varilla: ['de 6 metros', '6 m each', '6m짜리'], d_pegamento: ['de 20 kg', '20 kg each', '20kg짜리'], d_tornillo: ['punta de broca, con empaque', 'self-drilling, with washer', '고무 와셔가 달린 것'],
  usa: ['{0}: de {2} {3} se gastan {1}', '{0}: you’ll use {1} of {2} {3}', '{0}: {2}{3} 중 {1}{3} 사용'],
  // Opciones de cada trabajo
  puerta: ['Puerta', 'Door', '문'], ventana: ['Ventana', 'Window', '창문'], quitar: ['Quitar', 'Remove', '빼기'], mover: ['Mover o cambiar: {0}', 'Move or edit: {0}', '옮기거나 바꾸기: {0}'],
  tipoblock: ['Grosor del block', 'Block thickness', '블록 두께'], nocarga: ['El de 9 cm solo sirve para dividir cuartos. No es para paredes que cargan (norma NSE 4).', 'The 9 cm block is only for dividing rooms, not for load-bearing walls (NSE 4 code).', '9cm 블록은 방을 나누는 벽에만 써요. 무게를 받는 벽에는 쓰지 않아요(과테말라 기준 NSE 4).'],
  medios: ['Comprar medios blocks para las orillas', 'Buy half blocks for the ends', '양 끝에 넣을 반 블록 따로 사기'],
  noincluye: ['No incluye el cimiento, las soleras ni las columnas.', 'Footings, beams and columns are not included.', '기초와 기둥, 보는 들어 있지 않아요.'], ponersolera: ['Calcular una solera de {0} m', 'Calculate a {0} m beam', '{0}m 보도 계산하기'],
  proporcion: ['Mezcla', 'Mix', '섞는 비율'], pr3: ['cemento : arena', 'cement : sand', '시멘트 : 모래'], pr4: ['cemento : arena : piedrín', 'cement : sand : gravel', '시멘트 : 모래 : 자갈'],
  hierrop: ['Hierro', 'Rebar', '철근'], hierrot: ['Ponga el que dice su plano o su ingeniero. La app no lo decide.', 'Enter what your plan or engineer calls for. The app doesn’t choose it.', '도면이나 기술자가 정한 대로 넣어 주세요. 앱이 정해 드리지는 않아요.'],
  ejemplo: ['Estas medidas son solo un ejemplo. Ponga las de su plano.', 'These sizes are only an example. Use the ones on your plan.', '지금 크기는 예시예요. 도면에 있는 크기로 바꿔 주세요.'],
  sin: ['Sin hierro', 'None', '없음'], cuantas: ['Cuántas varillas', 'Number of bars', '철근 개수'], estribo: ['Estribos', 'Ties (stirrups)', '띠철근'], cada: ['Un hierro cada', 'Spacing', '간격'], piezas: ['Cuántas va a hacer', 'How many', '몇 개'],
  caras: ['¿Qué lados?', 'Which sides?', '어느 쪽을 발라요?'], uno: ['Un lado', 'One side', '한쪽만'], dos: ['Los dos lados', 'Both sides', '양쪽 다'], sinrepello: ['Quitar puertas y ventanas', 'Subtract doors and windows', '빼야 할 문과 창문'], pieza: ['Tamaño del piso', 'Tile size', '타일 크기'],
  caida: ['Largo de la caída', 'Slope length', '경사 길이'], costanera: ['Una costanera cada', 'Purlin spacing', '받침대 간격'], lamina: ['Tipo de lámina', 'Sheet type', '함석판 종류'], ond: ['Ondulada', 'Corrugated', '물결 모양'], aca: ['Acanalada', 'Ribbed', '각진 골'], util: ['cubre {0} cm', 'covers {0} cm', '{0}cm 덮음'], techonota: ['Mida la caída por encima del techo, no en el suelo. No incluye costaneras ni capote.', 'Measure along the slope, not on the ground. Purlins and ridge cap are not included.', '바닥이 아니라 지붕 경사를 따라 재 주세요. 받침대와 꼭대기 덮개는 들어 있지 않아요.'],
  // Cómo se calculó
  como: ['¿De dónde salen estos números?', 'Where do these numbers come from?', '어떻게 계산했나요?'], estimado: ['Cálculo aproximado', 'Our estimate', '어림값'], merma: ['Extra por lo que se quiebra o se pierde', 'Extra for breakage and waste', '깨지거나 버리는 양'],
  seguro: ['Esta app solo cuenta materiales. No dice si una pared, columna o techo va a aguantar: eso lo decide un ingeniero.', 'This app only counts materials. It can’t tell you whether a wall, column or roof is strong enough. Ask an engineer.', '이 앱은 자재 양만 계산해요. 벽이나 기둥, 지붕이 튼튼한지는 알려 드리지 않으니 꼭 기술자에게 확인하세요.'],
  // Mezcla
  parque: ['¿Para qué es?', 'What is it for?', '어디에 쓰세요?'], sacos: ['Sacos de cemento', 'Bags of cement', '시멘트'], cubetas: ['cubetas', 'buckets', '양동이'], cubeta1: ['cubeta', 'bucket', '양동이'],
  misma: ['Mida todo con la misma cubeta de 5 galones, llena al ras.', 'Measure everything with the same 5-gallon bucket, filled level.', '모두 같은 양동이(5갤런, 약 19L)로 재고 윗면을 평평하게 깎아 주세요.'],
  rinde: ['Le alcanza para', 'Makes enough for', '이만큼 만들 수 있어요'], r_m13: ['pegar unos {0} blocks', 'laying about {0} blocks', '블록 약 {0}장 쌓기'], r_c: ['{0} m³ de concreto', '{0} m³ of concrete', '콘크리트 {0}m³'], r_m: ['{0} m² de repello', '{0} m² of plaster', '미장 {0}m²'],
  aguan: ['Empiece con menos agua y vaya agregando poco a poco. Si se pasa de agua, el concreto queda débil.', 'Start with less water and add it little by little. Too much water makes weak concrete.', '물은 조금 적게 넣고 보면서 더해 주세요. 물이 많으면 콘크리트가 약해져요.'], aguam: ['El agua, poco a poco, hasta que la sabieta quede manejable.', 'Add water little by little until the mortar is easy to work.', '물은 반죽이 바르기 좋아질 때까지 조금씩 넣어 주세요.'],
  k_m13: ['Pegar block', 'Laying block', '블록 쌓기'], k_m14: ['Repellar', 'Plastering', '벽 미장'], k_m15: ['Repello con menos cemento', 'Plaster, less cement', '미장, 시멘트 적게'], k_c122: ['Columnas y soleras', 'Columns and beams', '기둥과 보'], k_c123: ['Pisos y banquetas', 'Floors and sidewalks', '바닥과 보도'], k_c133: ['Con menos cemento', 'Less cement', '시멘트 적게'],
  // Lista
  agregar: ['Agregar a mi lista', 'Add to my list', '살 것에 담기'], agregado: ['Ya está en su lista', 'Added to your list', '살 것에 담았어요'], ver: ['Ver lista', 'See list', '보러 가기'], guardar: ['Guardar cambios', 'Save changes', '바꾼 내용 저장'], editando: ['Está cambiando un trabajo de su lista', 'Editing a job on your list', '담아 둔 작업을 고치고 있어요'], cancelar: ['Cancelar', 'Cancel', '취소'], listo: ['Listo', 'Done', '완료'],
  vacia: ['Todavía no hay nada', 'Nothing here yet', '아직 담은 것이 없어요'], vacia2: ['Calcule una pared, un piso o un techo y agréguelo. Aquí se suma todo en una sola lista para la ferretería.', 'Work out a wall, slab or roof and add it. Everything adds up here in one list for the hardware store.', '벽이나 바닥, 지붕을 계산해서 담아 보세요. 여러 작업에 드는 자재를 하나로 합쳐 드려요.'], empezar: ['Empezar', 'Get started', '계산하러 가기'],
  enviar: ['Enviar lista', 'Send list', '보내기'], mostrar: ['Ver en grande', 'Large view', '크게 보기'], trabajos: ['Lo que va a hacer', 'Your jobs', '담은 작업'], faltan: ['faltan {0}', '{0} more', '{0} 더 필요'], comprado: ['Ya lo compré', 'Bought', '샀어요'],
  conprecio: ['Poner precios', 'Add prices', '가격 넣고 합계 보기'], sinprecios: ['Ocultar precios', 'Hide prices', '가격 숨기기'], precio: ['Precio', 'Price', '가격'], total: ['Total', 'Total', '합계'], preciode: ['¿Cuánto cuesta 1 {1}? {0}', 'Price per {1}: {0}', '{0} 1{1} 가격'], sinprecio: ['faltan {0} precios', '{0} prices missing', '가격 {0}개가 비어 있어요'],
  quintales: ['El hierro pesa {0} quintales en total.', 'The rebar weighs {0} quintales (100 lb each).', '철근은 모두 {0}퀸탈이에요. 1퀸탈은 100파운드예요.'], borrar: ['Borrar toda la lista', 'Clear the list', '모두 지우기'], borrado: ['Lista borrada', 'List cleared', '모두 지웠어요'], quitado: ['Trabajo quitado', 'Job removed', '작업을 뺐어요'], deshacer: ['Deshacer', 'Undo', '되돌리기'],
  s_titulo: ['Lista de materiales', 'Materials list', '자재 목록'], s_fin: ['Buen día, ¿me puede cotizar esto con el flete, por favor?', 'Hi, could you give me a price for this, including delivery?', '안녕하세요. 이 자재들 가격과 배송비 좀 알려 주세요.'], copiado: ['Lista copiada', 'List copied', '목록을 복사했어요'],
  // Ajustes
  ajustes: ['Ajustes', 'Settings', '설정'], idioma: ['Idioma', 'Language', '언어'], pais: ['País', 'Country', '나라'], gt: ['Guatemala', 'Guatemala', '과테말라'], otro: ['Otro país', 'Other', '다른 나라'], pesosaco: ['¿De cuánto es el saco de cemento?', 'Cement bag size', '시멘트 한 포 무게'], licencias: ['Letras Big Shoulders y Hanken Grotesk (SIL OFL 1.1). Iconos de Tabler (MIT).', 'Fonts: Big Shoulders and Hanken Grotesk (SIL OFL 1.1). Icons: Tabler (MIT).', '글꼴 Big Shoulders, Hanken Grotesk(SIL OFL 1.1), 아이콘 Tabler(MIT)'],
};
// Fuera de Guatemala se usan las palabras más extendidas en español
const OTRO = {
  columna: 'Columna o viga', arena: 'Arena', piedrin: 'Grava', b9: 'Block de 9', b9m: 'Medio block de 9', v2: 'Varilla de 1/4"', v3: 'Varilla de 3/8"', v4: 'Varilla de 1/2"', v5: 'Varilla de 5/8"', v6: 'Varilla de 3/4"',
  pr4: 'cemento : arena : grava', costanera: 'Una correa cada', techonota: 'Mida la caída por encima del techo, no en el suelo. No incluye correas ni caballete.',
  noincluye: 'No incluye el cimiento, las vigas ni las columnas.', ponersolera: 'Calcular una viga de {0} m', hierrop: 'Varilla', hierrot: 'Ponga la que dice su plano o su ingeniero. La app no la decide.', sin: 'Sin varilla', cada: 'Una varilla cada',
  aguam: 'El agua, poco a poco, hasta que la mezcla quede manejable.', k_c122: 'Columnas y vigas', k_c123: 'Pisos y aceras', s_fin: 'Buen día, ¿me puede cotizar esto con el envío, por favor?',
};
const CAMBIOS = [['piedrín', 'grava'], ['Sabieta', 'Mezcla'], ['sabieta', 'mezcla'], ['para levantado', 'para pegar block'], ['Peso del hierro', 'Peso de la varilla'], ['Hierro 1/4"', 'Varilla 1/4"'], ['Costaneras', 'Correas'], ['costanera', 'correa']];
let gt = true;
export const ponerPais = p => { gt = p !== 'otro'; };
export const palabras = s => (gt || i ? s : CAMBIOS.reduce((r, [a, b]) => r.replaceAll(a, b), s));
export const LENGUAS = ['es', 'en', 'ko'];
let i = 0;
export const poner = l => { i = Math.max(0, LENGUAS.indexOf(l)); document.documentElement.lang = LENGUAS[i]; };
export const t = (k, ...a) => { if (!T[k]) throw new Error('Falta el texto ' + k); return ((!gt && !i && OTRO[k]) || T[k][i]).replace(/\{(\d)\}/g, (_, n) => a[n]); };
export const textos = T;
