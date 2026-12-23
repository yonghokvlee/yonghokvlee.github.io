const T = {
  calcular: ['Calcular', 'Calculate', '계산'], mezcla: ['Mezcla', 'Mix', '배합'], lista: ['Lista', 'List', '목록'],
  pared: ['Pared', 'Wall', '벽'], piso: ['Piso', 'Slab', '바닥'], columna: ['Columna', 'Column', '기둥·보'], techo: ['Techo', 'Roof', '지붕'], repello: ['Repello', 'Plaster', '미장'], ceramica: ['Cerámica', 'Tile', '타일'],
  largo: ['Largo', 'Length', '길이'], alto: ['Alto', 'Height', '높이'], ancho: ['Ancho', 'Width', '너비'], grueso: ['Grueso', 'Thickness', '두께'],
  b14: ['Block de 14', '14 cm block', '14cm 블록'], b19: ['Block de 19', '19 cm block', '19cm 블록'], b9: ['Tabique de 9', '9 cm block', '9cm 블록'],
  b14m: ['Medio block de 14', '14 cm half block', '14cm 반 블록'], b19m: ['Medio block de 19', '19 cm half block', '19cm 반 블록'], b9m: ['Medio tabique de 9', '9 cm half block', '9cm 반 블록'],
  cemento: ['Cemento', 'Cement', '시멘트'], arena: ['Arena', 'Sand', '모래'], piedrin: ['Piedrín', 'Gravel', '자갈'], agua: ['Agua', 'Water', '물'],
  v2: ['Hierro 1/4"', '1/4" rebar (#2)', '철근 1/4"'], v3: ['Hierro 3/8"', '3/8" rebar (#3)', '철근 3/8"'], v4: ['Hierro 1/2"', '1/2" rebar (#4)', '철근 1/2"'], v5: ['Hierro 5/8"', '5/8" rebar (#5)', '철근 5/8"'], v6: ['Hierro 3/4"', '3/4" rebar (#6)', '철근 3/4"'],
  lams: ['láminas de {0} pies', '{0} ft sheets', '장, {0}피트'], lam: ['Lámina de {0} pies', '{0} ft roofing sheet', '{0}피트 지붕판'], u_lam: ['láminas', 'sheets', '장'], u_lam1: ['lámina', 'sheet', '장'], tornillo: ['Tornillos para lámina', 'Roofing screws', '지붕 나사'], u_tornillo: ['', '', '개'], u_tornillo1: ['', '', '개'], d_tornillo: ['punta de broca, con empaque', 'self-drilling, with washer', '와셔 달린 직결 나사'],
  caida: ['Caída', 'Slope length', '경사 길이'], costanera: ['Costanera cada', 'Purlin every', '받침대 간격'], lamina: ['Lámina', 'Sheet', '지붕판'], ond: ['Ondulada', 'Corrugated', '물결형'], aca: ['Acanalada', 'Ribbed', '각골형'], util: ['útil {0} cm', '{0} cm cover', '유효 폭 {0}cm'], filas: ['{0} filas · {1} m²', '{0} rows · {1} m²', '{0}줄 · {1} m²'], techonota: ['Mida la caída sobre la pendiente, no en el suelo. No incluye costaneras ni capote.', 'Measure along the slope, not on the ground. Purlins and ridge cap are not included.', '바닥이 아니라 경사면을 따라 재세요. 받침대와 용마루 덮개는 들어 있지 않습니다.'],
  alambre: ['Alambre de amarre', 'Tie wire', '결속선'], pegamento: ['Pegamento para cerámica', 'Tile adhesive', '타일 접착제'],
  u_block: ['blocks', 'blocks', '장'], u_cemento: ['sacos', 'bags', '포'], u_cemento1: ['saco', 'bag', '포'], u_m3: ['m³', 'm³', 'm³'], u_m2: ['m²', 'm²', 'm²'], u_varilla: ['varillas', 'bars', '가닥'], u_varilla1: ['varilla', 'bar', '가닥'], u_alambre: ['libras', 'lb', '파운드'], u_alambre1: ['libra', 'lb', '파운드'], u_pegamento: ['bolsas', 'bags', '포'], u_pegamento1: ['bolsa', 'bag', '포'],
  d_block: ['{0} cm', '{0} cm', '{0} cm'], d_cemento: ['de {0} kg', '{0} kg each', '{0}kg'], d_varilla: ['de 6 m', '6 m each', '6m'], d_pegamento: ['de 20 kg', '20 kg each', '20kg'],
  usa: ['se usan {0}', 'uses {0}', '실제 사용 {0}'], agregar: ['Agregar a mi lista', 'Add to my list', '목록에 넣기'], guardar: ['Guardar cambios', 'Save changes', '변경 저장'],
  agregado: ['Agregado a la lista', 'Added to your list', '목록에 넣었습니다'], ver: ['Ver lista', 'See list', '목록 보기'],
  puerta: ['Puerta', 'Door', '문'], ventana: ['Ventana', 'Window', '창문'], quitar: ['Quitar', 'Remove', '빼기'], listo: ['Listo', 'Done', '완료'], cancelar: ['Cancelar', 'Cancel', '취소'],
  hilo: ['Jale el hilo para cambiar el tamaño', 'Pull the string to change the size', '실을 끌면 크기가 바뀝니다'],
  mover: ['Mover o cambiar: {0}', 'Move or edit: {0}', '옮기거나 바꾸기: {0}'],
  hiladas: ['{0} hiladas · {1} m²', '{0} courses · {1} m²', '{0}단 · {1} m²'],
  corte: ['Con {0} o {1} m de alto no hay que cortar la última hilada.', 'At {0} or {1} m high you avoid cutting the last course.', '높이를 {0}m나 {1}m로 하면 맨 윗단을 자르지 않아도 됩니다.'],
  medios: ['Comprar medios blocks para las orillas', 'Buy half blocks for the ends', '끝에 넣을 반 블록 사기'], mediosn: ['{0} medios', '{0} halves', '반 블록 {0}장'],
  noincluye: ['No incluye cimiento, soleras ni columnas.', 'Footing, beams and columns are not included.', '기초, 보, 기둥은 들어 있지 않습니다.'], ponersolera: ['Calcular una solera de {0} m', 'Calculate a {0} m beam', '{0}m 보 계산하기'],
  proporcion: ['Proporción', 'Mix', '배합비'], pr3: ['cemento, arena', 'cement, sand', '시멘트, 모래'], pr4: ['cemento, arena, piedrín', 'cement, sand, gravel', '시멘트, 모래, 자갈'],
  tipoblock: ['Block', 'Block', '블록'], merma: ['Desperdicio', 'Waste', '여유분'], nocarga: ['El de 9 cm es solo para dividir, no para cargar (NSE 4).', 'The 9 cm block is for partitions only, not load-bearing (NSE 4).', '9cm 블록은 칸막이용이며 하중을 받는 벽에는 쓰지 않습니다(NSE 4).'],
  hierrop: ['Hierro de su plano', 'Rebar from your plan', '도면의 철근'], hierrot: ['La app no decide el hierro. Copie lo que dice su plano o su ingeniero.', 'The app does not decide the rebar. Copy what your plan or engineer says.', '철근은 앱이 정하지 않습니다. 도면이나 기술자가 정한 값을 그대로 넣으세요.'],
  ejemplo: ['Las medidas son un ejemplo. Ponga las de su plano.', 'These sizes are an example. Enter the ones on your plan.', '지금 치수는 예시입니다. 도면의 치수를 넣으세요.'],
  sin: ['Sin hierro', 'No rebar', '철근 없음'], varilla: ['Varilla', 'Bar', '철근'], cuantas: ['Cuántas', 'How many', '개수'], estribo: ['Estribo', 'Stirrup', '띠철근'], cada: ['Cada', 'Every', '간격'], seccion: ['Sección', 'Section', '단면'], piezas: ['Cuántas iguales', 'How many alike', '같은 것 개수'],
  caras: ['Lados', 'Sides', '면'], uno: ['Un lado', 'One side', '한 면'], dos: ['Dos lados', 'Both sides', '양면'], sinrepello: ['Puertas y ventanas', 'Doors and windows', '문·창문 넓이'], pieza: ['Pieza', 'Tile', '타일 크기'],
  como: ['Cómo se calculó', 'How this was calculated', '계산 방법'], fuente: ['Fuente', 'Source', '출처'], estimado: ['Estimado', 'Estimate', '추정'],
  seguro: ['Esta app solo cuenta materiales. No dice si una pared, columna o losa aguanta: eso lo decide un ingeniero.', 'This app only counts materials. It does not say whether a wall, column or slab is safe: an engineer decides that.', '이 앱은 자재 양만 계산합니다. 벽, 기둥, 슬래브가 안전한지는 판단하지 않으며, 그것은 기술자가 정해야 합니다.'],
  sacos: ['Sacos de cemento', 'Bags of cement', '시멘트 포대'], cubetas: ['cubetas', 'buckets', '양동이'], cubeta1: ['cubeta', 'bucket', '양동이'], cubetade: ['Cubeta de 5 galones, llena al ras', '5-gallon bucket, level full', '5갤런 양동이, 평평하게 채움'],
  misma: ['Mida todo con la misma cubeta.', 'Measure everything with the same bucket.', '모두 같은 양동이로 재세요.'], rinde: ['Rinde para', 'Enough for', '만들 수 있는 양'], r_m13: ['unos {0} blocks de 14', 'about {0} blocks (14 cm)', '14cm 블록 약 {0}장'], r_c: ['{0} m³ de concreto', '{0} m³ of concrete', '콘크리트 {0} m³'], r_m: ['{0} m² de repello de 1.5 cm', '{0} m² of 1.5 cm plaster', '1.5cm 미장 {0} m²'],
  aguan: ['Empiece con menos agua y agregue poco a poco. Más agua, menos resistencia.', 'Start with less water and add slowly. More water, less strength.', '물은 적게 시작해 조금씩 더하세요. 물이 많으면 약해집니다.'], aguam: ['Agua: poco a poco, hasta que la sabieta se deje trabajar.', 'Water: a little at a time, until the mortar is workable.', '물은 바르기 좋을 만큼 조금씩 넣으세요.'],
  k_m13: ['Para pegar block', 'Laying block', '블록 쌓기'], k_m14: ['Para repellar', 'Plastering', '미장'], k_m15: ['Repello más pobre', 'Leaner plaster', '시멘트가 적은 미장'], k_c122: ['Columnas y soleras', 'Columns and beams', '기둥과 보'], k_c123: ['Pisos y banquetas', 'Floors and sidewalks', '바닥과 보도'], k_c133: ['Más pobre', 'Leaner', '시멘트가 적은 배합'],
  vacia: ['Su lista está vacía', 'Your list is empty', '목록이 비어 있습니다'], vacia2: ['Calcule una pared o un piso y agréguelo aquí. Todo se suma en una sola lista para la ferretería.', 'Calculate a wall or a slab and add it here. Everything adds up into one list for the hardware store.', '벽이나 바닥을 계산해 여기에 넣으세요. 모두 합쳐 철물점에 보여 줄 목록 하나가 됩니다.'], empezar: ['Calcular una pared', 'Calculate a wall', '벽 계산하기'],
  enviar: ['Enviar lista', 'Send list', '목록 보내기'], mostrar: ['Mostrar', 'Show', '크게 보기'], pais: ['País', 'Country', '나라'], gt: ['Guatemala', 'Guatemala', '과테말라'], otro: ['Otro país', 'Other', '다른 나라'], pesosaco: ['Saco de cemento', 'Cement bag', '시멘트 한 포'], trabajos: ['Trabajos', 'Jobs', '작업'], faltan: ['faltan {0}', '{0} to go', '{0} 더 필요'], comprado: ['Ya lo tengo', 'Got it', '샀음'], precio: ['Precio', 'Price', '단가'], total: ['Total con sus precios', 'Total at your prices', '입력한 가격 합계'], preciode: ['Precio de {0}, por {1}', 'Price of {0}, per {1}', '{0} 단가 ({1}당)'], sinprecio: ['faltan {0} precios', '{0} prices missing', '가격 {0}개 미입력'],
  quintales: ['El hierro son {0} quintales', 'Rebar weighs {0} quintales (100 lb)', '철근은 {0}퀸탈(100파운드)입니다'], borrar: ['Borrar lista', 'Clear list', '목록 지우기'], borrado: ['Lista borrada', 'List cleared', '목록을 지웠습니다'], quitado: ['Trabajo quitado', 'Job removed', '작업을 뺐습니다'], deshacer: ['Deshacer', 'Undo', '되돌리기'],
  s_titulo: ['Lista de materiales', 'Materials list', '자재 목록'], s_fin: ['¿Me da precio y costo de flete, por favor?', 'Could you give me a price and delivery cost, please?', '가격과 배송비를 알려 주시겠어요?'], copiado: ['Lista copiada', 'List copied', '목록을 복사했습니다'],
  ajustes: ['Ajustes', 'Settings', '설정'], idioma: ['Idioma', 'Language', '언어'], menos: ['Menos', 'Less', '줄이기'], mas: ['Más', 'More', '늘리기'], veces: ['{0} iguales', '{0} alike', '같은 것 {0}개'], cm: ['Lo tomé como {0} m', 'Read as {0} m', '{0}m로 읽었습니다'], editando: ['Cambiando un trabajo de la lista', 'Editing a job from your list', '목록에 있는 작업을 고치는 중'], licencias: ['Letras Big Shoulders y Hanken Grotesk (SIL OFL 1.1). Iconos de Tabler (MIT).', 'Big Shoulders and Hanken Grotesk typefaces (SIL OFL 1.1). Tabler icons (MIT).', '글꼴 Big Shoulders, Hanken Grotesk(SIL OFL 1.1), 아이콘 Tabler(MIT)'],
};
// Fuera de Guatemala se usan las palabras más extendidas en español
const OTRO = {
  piedrin: 'Grava', b9: 'Block de 9', b9m: 'Medio block de 9', v2: 'Varilla 1/4"', v3: 'Varilla 3/8"', v4: 'Varilla 1/2"', v5: 'Varilla 5/8"', v6: 'Varilla 3/4"',
  pr4: 'cemento, arena, grava', costanera: 'Correa cada', techonota: 'Mida la caída sobre la pendiente, no en el suelo. No incluye correas ni caballete.',
  noincluye: 'No incluye cimiento, vigas ni columnas.', ponersolera: 'Calcular una viga de {0} m', hierrop: 'Varilla de su plano', hierrot: 'La app no decide la varilla. Copie lo que dice su plano o su ingeniero.', sin: 'Sin varilla',
  aguam: 'Agua: poco a poco, hasta que la mezcla se deje trabajar.', k_c122: 'Columnas y vigas', k_c123: 'Pisos y aceras',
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
