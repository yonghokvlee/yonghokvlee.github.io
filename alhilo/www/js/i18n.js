// Español de Guatemala, siempre de usted. Coreano en 해요체. Cada idioma se escribe como se habla, no palabra por palabra.
const T = {
  privacidad: ['Privacidad', 'Privacy', '개인정보'], priv1: ['Al Hilo no pide registro, no usa internet y no recoge ningún dato suyo. Sus medidas, su lista y sus precios se guardan solo en este teléfono.', 'Al Hilo needs no account, doesn’t use the internet and collects no data. Your sizes, list and prices stay on this phone.', 'Al Hilo는 가입이 필요 없고 인터넷을 쓰지 않으며 어떤 정보도 모으지 않아요. 입력한 크기와 목록, 가격은 이 휴대폰에만 저장돼요.'], priv2: ['Si envía su lista, usted elige la app y la persona. Para borrar todo, desinstale la app o borre sus datos en los ajustes del teléfono.', 'When you send your list, you choose the app and the person. To erase everything, uninstall the app or clear its data in your phone’s settings.', '목록을 보낼 때 어떤 앱으로 누구에게 보낼지는 직접 고르세요. 모두 지우려면 앱을 삭제하거나 휴대폰 설정에서 앱 데이터를 지우면 돼요.'],
  // Inicio
  c_techo: ['Techo', 'Roof', '지붕'], c_repello: ['Repello', 'Plaster', '미장'], c_ceramica: ['Cerámica', 'Tile', '타일'], c_piso: ['Piso', 'Slab', '바닥'], c_mezcla: ['Mezcla', 'Mix', '섞기'], 
  que: ['¿Qué va a hacer?', 'What are you building?', '무엇을 만드세요?'],
  que2: ['¿Qué va a hacer?', 'What are you building?', '무엇을 하세요?'],
  calcular: ['Calcular', 'Calculate', '계산'], lista: ['Mi lista', 'My list', '자재 목록'], volver: ['Regresar', 'Back', '뒤로'],
  pared: ['Pared de block', 'Block wall', '블록 벽'], piso: ['Piso de concreto', 'Concrete slab', '콘크리트 바닥'], columna: ['Columna, solera o cimiento', 'Column, beam or footing', '기둥·보·기초'], techo: ['Techo de lámina', 'Metal roof', '함석 지붕'], repello: ['Repello de pared', 'Wall plaster', '벽 미장'], ceramica: ['Piso cerámico', 'Floor tile', '바닥 타일'], mezcla: ['Hacer la mezcla', 'Mixing cement', '모르타르·콘크리트 섞기'],
  // El cuarto a la medida
  m_cuarto: ['Cuarto', 'Room', '작은 건물'], m_pared: ['Pared', 'Wall', '벽'], m_otro: ['Otro trabajo', 'Other jobs', '다른 작업'], cuarto: ['Cuarto', 'Room', '작은 건물'],
  jale: ['Jale las medidas o tóquelas para escribirlas', 'Drag a measurement, or tap to type it', '치수를 끌거나 눌러서 바꾸세요'],
  lleva: ['¿Qué lleva?', 'What’s included?', '포함할 공사'], p_piso: ['Piso de concreto', 'Concrete floor', '콘크리트 바닥'], p_techo: ['Techo de lámina', 'Metal roof', '함석 지붕'], p_repello: ['Repello por los dos lados', 'Plaster, both sides', '벽 미장(양쪽)'], p_ceramica: ['Piso cerámico', 'Floor tile', '바닥 타일'],
  puertas: ['Puertas', 'Doors', '문'], ventanas: ['Ventanas', 'Windows', '창문'],
  
  hacerlista: ['Hacer mi lista', 'Make my list', '자재 목록 만들기'], verlista: ['Ver mi lista', 'See my list', '자재 목록 보기'], aparte: ['Calcular otro', 'New one', '하나 더 계산'], 
  
  noentra: ['No incluye: {0}.', 'Not included: {0}.', '빠진 자재: {0}.'],
  segunplano: ['Eso va según su plano.', 'Those depend on your plan.', '도면에 따라 달라요.'],
  f_cimiento: ['cimiento', 'footing', '기초'],
  f_columnas: ['columnas', 'columns', '기둥'],
  f_soleras: ['soleras', 'beams', '보(solera)'],
  f_hierrof: ['hierro', 'rebar', '철근'],
  
  f_vanos: ['puertas y ventanas', 'doors and windows', '문과 창문'],
  q_columna: ['Columna', 'Column', '기둥'],
  q_solera: ['Solera', 'Beam', '보(solera)'],
  q_cimiento: ['Cimiento', 'Footing', '기초'],
  estribocada: ['Un estribo cada', 'Tie spacing', '띠철근 간격'],
  faltavar: ['Falta poner cuántas varillas', 'Enter how many bars', '철근 개수를 넣어 주세요'],
  faltacada: ['Falta poner cada cuánto van', 'Enter the spacing', '간격을 넣어 주세요'],
  maximo: ['El máximo es {0} m. Calculamos con {0} m.', 'The maximum is {0} m, so we used {0} m.', '최대 {0}m까지예요. {0}m로 계산했어요.'],
  minimo: ['El mínimo es {0} m. Calculamos con {0} m.', 'The minimum is {0} m, so we used {0} m.', '최소 {0}m부터예요. {0}m로 계산했어요.'],
  sigueigual: ['No se entendió. Sigue en {0}.', 'Couldn’t read that. Still {0}.', '읽지 못했어요. 그대로 {0}이에요.'],
  caben: ['En este tamaño caben: puertas {0}, ventanas {1}. Calculamos con esas.', 'At this size only this many fit: doors {0}, windows {1}. We used those.', '이 크기에는 문 {0}개, 창문 {1}개까지만 들어가요. 그 수로 계산했어요.'],
  alta: ['Por la caída del techo, la pared alta llega a {0} m.', 'Because the roof slopes, the tall wall reaches {0} m.', '지붕이 기울어져 있어 높은 쪽 벽은 {0}m예요.'],
  solo: ['Ya está en su lista. Si cambia algo, la lista también cambia.', 'It’s on your list. Changes here update the list too.', '목록에 담겨 있어요. 여기서 바꾸면 목록도 바뀌어요.'],
  totalsin: ['Total de esta lista', 'Total for this list', '이 목록의 합계'],
  faltapagar: ['Le falta comprar {0}', '{0} still to buy', '아직 살 것 {0}'],
  comparar: ['¿Ya le dieron una lista? Compárela', 'Already have a list? Compare it', '받아 둔 수량이 있나요? 비교해 보세요'],
  sincomparar: ['Quitar la comparación', 'Hide the comparison', '비교 숨기기'],
  lepidieron: ['Le pidieron', 'You were told', '받은 수량'],
  parecido: ['Parecido', 'About the same', '비슷해요'],
  demas: ['{0} más que la cuenta', '{0} more than needed', '계산보다 {0} 많아요'],
  demenos: ['{0} menos que la cuenta', '{0} less than needed', '계산보다 {0} 적어요'],
  marque: ['Marque lo que ya compró', 'Tick what you’ve already bought', '이미 산 자재는 네모를 눌러 표시하세요'],
  idiomalista: ['Idioma de la lista', 'List language', '목록 언어'],
  nuevo: ['Este es otro. El anterior sigue en su lista.', 'This is a new one. The last one is still on your list.', '새로 시작해요. 앞의 것은 목록에 남아 있어요.'],
  sinesto: ['Falta sumar: {0}', 'Still to add: {0}', '아직 빠진 것: {0}'],
  
  nocaben: ['Por falta de espacio, sin contar: {0}.', 'Not enough room, not counted: {0}.', '{0}개는 이 벽에 들어가지 않아 계산에서 뺐어요.'],
  sintraslape: ['No incluye los traslapes.', 'Overlaps are not included.', '겹쳐 잇는 길이는 빠져 있어요.'],
  quedo: ['{0}: ya quedó en su lista', '{0}: saved to your list', '{0}: 목록에 담아 두었어요'],
  nosabe: ['¿No sabe cuánto lleva? Eso lo dice el plano o el ingeniero.', 'Not sure? Your plan or engineer has this.', '잘 모르시면 도면이나 기술자에게 확인하세요.'],
  sinhierro: ['Seguir sin hierro', 'Skip rebar', '철근 빼고 계속'],
  ojopide: ['Escriba lo que le pidieron. La diferencia suele venir de lo que incluye cada cuenta.', 'Type what you were told. Gaps usually come from what each count includes.', '받은 수량을 넣어 보세요. 차이는 보통 무엇까지 넣었는지에서 나와요.'],
  conmensaje: ['Va con este mensaje:', 'Sent with this message:', '함께 보내는 말:'],
  faltacomprar: ['Falta comprar:', 'Still to buy:', '아직 살 것:'],
  hierrode: ['hierro de {0}', 'rebar for {0}', '{0} 철근'],
  g_paredes: ['paredes', 'walls', '벽'],
  g_piso: ['piso', 'floor', '바닥'],
  g_repello: ['repello', 'plaster', '미장'],
  silleva: ['Con {0}: +{1}.', 'With {0}: +{1}.', '{0} 포함하면 +{1}포.'],
  conhierro: ['con {0} varillas de {1}', '{0} × {1} bars', '{1} 철근 {0}개'],
  varias_columna: ['{0} columnas de', '{0} columns', '기둥 {0}개'],
  varias_solera: ['{0} soleras de', '{0} beams', '보 {0}개'],
  varias_cimiento: ['{0} cimientos de', '{0} footings', '기초 {0}개'],
  degrueso: ['{0} cm de grueso', '{0} cm thick', '두께 {0}cm'],
  hierrocada: ['hierro de {0} cada {1} cm', '{0} rebar every {1} cm', '{0} 철근 {1}cm 간격'],
  parcial: ['Van {0} de {1} precios', '{0} of {1} prices in', '가격 {1}개 중 {0}개 합계'],
  u_costanera: ['piezas', 'pieces', '개'],
  u_costanera1: ['pieza', 'piece', '개'],
  d_costanera: ['de 6 metros, medida según su plano', '6 m each, size per plan', '6m짜리, 굵기는 도면대로'],
  costaneras: ['Costaneras', 'Purlins', '지붕 받침대(costanera)'],
  misobras: ['Mis obras', 'My projects', '내 공사'],
  obra: ['Obra {0}', 'Project {0}', '공사 {0}'],
  nombreobra: ['Nombre de esta obra', 'Name of this project', '이 공사 이름'],
  nuevaobra: ['Empezar otra obra', 'Start another project', '새 공사 시작하기'],
  copiaobra: ['Copiar esta', 'Copy this one', '이 공사 복사'],
  quitaobra: ['Borrar esta', 'Delete this one', '이 공사 지우기'],
  copiade: ['{0} (copia)', '{0} (copy)', '{0} 복사본'],
  obraquitada: ['{0}: borrada', '{0}: deleted', '{0}: 지웠어요'],
  sintrabajos: ['Sin trabajos todavía', 'No jobs yet', '아직 작업이 없어요'],
  // Medidas
  mide: ['¿Cuánto mide?', 'How big is it?', '크기를 입력하세요'], largo: ['Largo', 'Length', '길이'], alto: ['Alto', 'Height', '높이'], ancho: ['Ancho', 'Width', '폭'], grueso: ['Grosor', 'Thickness', '두께'],
  hilo: ['Jale el punto naranja', 'Drag the orange dot', '주황 점을 끌어 보세요'], cm: ['Lo leímos en centímetros: {0} m', 'Read as centimetres: {0} m', 'cm로 읽었어요: {0}m'], menos: ['Menos', 'Less', '줄이기'], mas: ['Más', 'More', '늘리기'],
  corte: ['Si la hace de {0} o {1} m de alto, no tiene que cortar la última fila de blocks.', 'Make it {0} or {1} m high and you won’t have to cut the top row.', '높이를 {0}m나 {1}m로 맞추면 맨 윗줄 블록을 자르지 않아도 돼요.'],
  comprar: ['Tiene que comprar', 'What to buy', '필요한 자재'], masop: ['Más opciones', 'More options', '더 자세히 정하기'],
  // Materiales
  b14: ['Block de 14', '14 cm block', '14cm 블록'], b19: ['Block de 19', '19 cm block', '19cm 블록'], b9: ['Tabique de 9', '9 cm block', '9cm 블록'],
  b14m: ['Medio block de 14', '14 cm half block', '14cm 반 블록'], b19m: ['Medio block de 19', '19 cm half block', '19cm 반 블록'], b9m: ['Medio tabique de 9', '9 cm half block', '9cm 반 블록'],
  cemento: ['Cemento', 'Cement', '시멘트'], arena: ['Arena de río', 'Sand', '모래'], piedrin: ['Piedrín', 'Gravel', '자갈'], agua: ['Agua', 'Water', '물'],
  v2: ['Hierro de 1/4"', '1/4" rebar (#2)', '1/4인치 철근'], v3: ['Hierro de 3/8"', '3/8" rebar (#3)', '3/8인치 철근'], v4: ['Hierro de 1/2"', '1/2" rebar (#4)', '1/2인치 철근'], v5: ['Hierro de 5/8"', '5/8" rebar (#5)', '5/8인치 철근'], v6: ['Hierro de 3/4"', '3/4" rebar (#6)', '3/4인치 철근'],
  alambre: ['Alambre de amarre', 'Tie wire', '철근 묶는 철사'], lam: ['Lámina de {0} pies', '{0} ft roofing sheet', '{0}피트 함석판'], tornillo: ['Tornillos para lámina', 'Roofing screws', '지붕용 나사'], pegamento: ['Pegamento para piso', 'Tile adhesive', '타일 접착제'],
  u_block: ['blocks', 'blocks', '장'], u_block1: ['block', 'block', '장'], u_cemento: ['sacos', 'bags', '포'], u_cemento1: ['saco', 'bag', '포'], u_m3: ['m³', 'm³', 'm³'], u_m2: ['m²', 'm²', 'm²'], u_varilla: ['varillas', 'bars', '가닥'], u_varilla1: ['varilla', 'bar', '가닥'], u_alambre: ['libras', 'lb', '파운드'], u_alambre1: ['libra', 'lb', '파운드'], u_pegamento: ['bolsas', 'bags', '포'], u_pegamento1: ['bolsa', 'bag', '포'], u_lam: ['láminas', 'sheets', '장'], u_lam1: ['lámina', 'sheet', '장'], u_tornillo: ['', '', '개'], u_tornillo1: ['', '', '개'],
  d_piezas: ['unas {0} piezas de {1} × {1}', 'about {0} tiles, {1} × {1} cm', '{1}×{1}cm 약 {0}장'], pieza1: ['pieza', 'piece', '개'], d_block: ['{0} cm', '{0} cm', '{0}cm'], d_cemento: ['de {0} kg', '{0} kg each', '{0}kg짜리'], d_varilla: ['de 6 metros', '6 m each', '6m짜리'], d_pegamento: ['de 20 kg', '20 kg each', '20kg짜리'], d_tornillo: ['punta de broca, con empaque', 'self-drilling, with washer', '고무 와셔 포함'],
  usa: ['{0}: se necesitan {1}; compre {2} {3}', '{0}: you need {1}; buy {2} {3}', '{0}: {1}{3}가 필요해서 {2}{3}로 올렸어요'],
  // Opciones de cada trabajo
  puerta: ['Puerta', 'Door', '문'], ventana: ['Ventana', 'Window', '창문'], quitar: ['Quitar', 'Remove', '빼기'], mover: ['Mover o cambiar: {0}', 'Move or edit: {0}', '옮기거나 바꾸기: {0}'],
  tipoblock: ['Grosor del block', 'Block thickness', '블록 두께'], nocarga: ['El de 9 cm solo sirve para dividir cuartos. No es para paredes que cargan (norma NSE 4).', 'The 9 cm block is only for dividing rooms, not for load-bearing walls (NSE 4 code).', '9cm 블록은 방을 나누는 벽에만 써요. 무게를 받는 벽에는 쓰지 않아요(과테말라 기준 NSE 4).'],
  medios: ['Comprar medios blocks para las orillas', 'Buy half blocks for the ends', '양 끝에 넣을 반 블록 따로 사기'],
  repellarla: ['Repellar esta pared', 'Plaster this wall', '이 벽 미장하기'], 
  proporcion: ['Mezcla', 'Mix', '섞는 비율'], pr3: ['cemento : arena', 'cement : sand', '시멘트 : 모래'], pr4: ['cemento : arena : piedrín', 'cement : sand : gravel', '시멘트 : 모래 : 자갈'],
  hierrop: ['Hierro', 'Rebar', '철근'], hierrot: ['Ponga el que dice su plano o su ingeniero. La app no lo decide.', 'Enter what your plan or engineer calls for. The app doesn’t choose it.', '도면이나 기술자가 정한 대로 넣어 주세요. 앱은 철근을 정하지 않아요.'],
  ejemplo: ['Estas medidas son solo un ejemplo. Ponga las de su plano.', 'These sizes are only an example. Use the ones on your plan.', '지금 크기는 예시예요. 도면에 있는 크기로 바꿔 주세요.'],
  sin: ['Sin hierro', 'None', '없음'], cuantas: ['Varillas a lo largo de cada una', 'Long bars in each one', '한 개에 들어가는 긴 철근 수'], estribo: ['Estribos', 'Ties (stirrups)', '띠철근(estribo)'], cada: ['Un hierro cada', 'Spacing', '간격'], piezas: ['Cuántas va a hacer', 'How many', '몇 개'],
  caras: ['¿Qué lados?', 'Which sides?', '어느 쪽을 발라요?'], uno: ['Un lado', 'One side', '한쪽만'], dos: ['Los dos lados', 'Both sides', '양쪽 다'], sinrepello: ['Quitar puertas y ventanas', 'Subtract doors and windows', '빼야 할 문과 창문'], pieza: ['Tamaño del piso', 'Tile size', '타일 크기'],
  caida: ['Largo de la caída', 'Slope length', '경사 길이'], costanera: ['Una costanera cada', 'Purlin spacing', '지붕 받침대(costanera) 간격'], lamina: ['Tipo de lámina', 'Sheet type', '함석판 종류'], ond: ['Ondulada', 'Corrugated', '물결 모양'], aca: ['Acanalada', 'Ribbed', '각진 골'], util: ['cubre {0} cm', 'covers {0} cm', '덮는 폭 {0}cm'], techonota: ['Mida la caída por encima del techo, no en el suelo. No incluye capote.', 'Measure along the slope, not on the ground. Ridge cap not included.', '바닥이 아니라 지붕 경사를 따라 재 주세요. 꼭대기 덮개는 빠져 있어요.'],
  // Cómo se calculó
  como: ['¿De dónde salen estos números?', 'Where do these numbers come from?', '어떻게 계산했나요?'], estimado: ['Cálculo aproximado', 'Our estimate', '어림값'], merma: ['Extra por lo que se quiebra o se pierde', 'Extra for breakage and waste', '깨지거나 버리는 양'],
  seguro: ['Esta app solo cuenta materiales. No dice si una pared, columna o techo va a aguantar: eso lo decide un ingeniero.', 'This app only counts materials. It can’t tell you whether a wall, column or roof is strong enough. Ask an engineer.', '이 앱은 자재 양만 계산해요. 벽이나 기둥, 지붕이 튼튼한지는 알려 드리지 않으니 꼭 기술자에게 확인하세요.'],
  // Mezcla
  parque: ['¿Para qué es?', 'What is it for?', '어디에 쓰세요?'], sacos: ['Sacos de cemento', 'Bags of cement', '시멘트'], cubetas: ['cubetas', 'buckets', '양동이'], cubeta1: ['cubeta', 'bucket', '양동이'],
  misma: ['Mida todo con la misma cubeta de 5 galones, llena al ras.', 'Measure everything with the same 5-gallon bucket, filled level.', '모두 같은 양동이(5갤런, 약 19L)로 재고 윗면을 평평하게 깎아 주세요.'],
  rinde: ['Le alcanza para', 'Makes enough for', '이만큼 만들 수 있어요'], r_m13: ['pegar unos {0} blocks', 'laying about {0} blocks', '블록 약 {0}장 쌓기'], r_c: ['{0} m³ de concreto', '{0} m³ of concrete', '콘크리트 {0}m³'], r_m: ['{0} m² de repello', '{0} m² of plaster', '미장 {0}m²'],
  aguan: ['Empiece con menos agua y vaya agregando poco a poco. Si se pasa de agua, el concreto queda débil.', 'Start with less water and add it little by little. Too much water makes weak concrete.', '물은 조금 적게 넣고 보면서 더해 주세요. 물이 많으면 콘크리트가 약해져요.'], aguam: ['El agua, poco a poco, hasta que la sabieta quede manejable.', 'Add water little by little until the mortar is easy to work.', '물은 반죽이 바르기 좋아질 때까지 조금씩 넣어 주세요.'],
  k_m13: ['Pegar block', 'Laying block', '블록 쌓기'], k_m14: ['Repellar', 'Plastering', '벽 미장'], k_m15: ['Repello con menos cemento', 'Plaster, less cement', '미장, 시멘트 적게'], k_c122: ['Columnas, soleras y cimientos', 'Columns, beams, footings', '기둥, 보, 기초'], k_c123: ['Pisos y banquetas', 'Floors and sidewalks', '바닥과 보도'], k_c133: ['Con menos cemento', 'Less cement', '시멘트 적게'],
  // Lista
  listo: ['Listo', 'Done', '완료'],
  vacia: ['Todavía no hay nada', 'Nothing here yet', '아직 담은 것이 없어요'], vacia2: ['Ponga el tamaño de su cuarto o su pared y aquí sale la lista para la ferretería.', 'Set the size of your room or wall and the list for the hardware store shows up here.', '방이나 벽 크기를 정하면 철물점에 보여 줄 목록이 여기에 나와요.'], empezar: ['Empezar', 'Get started', '계산하러 가기'],
  enviar: ['Enviar lista', 'Send list', '보내기'], faltan: ['faltan {0}', '{0} more', '{0} 더 필요'], comprado: ['Ya lo compré', 'Bought', '샀어요'],
  conprecio: ['Poner precios', 'Add prices', '가격 넣고 합계 보기'], sinprecios: ['Ocultar precios', 'Hide prices', '가격 숨기기'], total: ['Total', 'Total', '합계'], preciode: ['Precio por {0}', 'Price per {0}', '1{0} 가격'], 
  quintales: ['El hierro pesa {0} quintales en total.', 'The rebar weighs {0} quintales (100 lb each).', '철근은 모두 {0}퀸탈이에요. 1퀸탈은 100파운드예요.'], borrar: ['Borrar toda la lista', 'Clear the list', '모두 지우기'], borrado: ['Lista borrada', 'List cleared', '모두 지웠어요'], quitado: ['Trabajo quitado', 'Job removed', '작업을 뺐어요'], deshacer: ['Deshacer', 'Undo', '되돌리기'],
  otrotrabajo: ['Agregar otro trabajo', 'Add another job', '다른 작업 더하기'], asisale: ['Así la recibe la ferretería', 'What the store will get', '자재상에 보낼 목록'], mandar: ['Mandar', 'Send', '보내기'], copiar: ['Copiar texto', 'Copy text', '텍스트 복사'], bajar: ['Guardar imagen', 'Save image', '그림 저장'], nocopia: ['No se pudo copiar', 'Couldn’t copy', '복사하지 못했어요'], todocomprado: ['Ya compró todo lo de la lista', 'Everything on the list is bought', '목록에 있는 것을 다 사셨어요'],
  s_titulo: ['Lista de materiales', 'Materials list', '자재 목록'], s_fin: ['Buen día, ¿me puede cotizar esto con el flete, por favor?', 'Hi, could you give me a price for this, including delivery?', '안녕하세요. 이 자재들 가격과 배송비 좀 알려 주세요.'], copiado: ['Lista copiada', 'List copied', '목록을 복사했어요'],
  // Ajustes
  ajustes: ['Ajustes', 'Settings', '설정'], idioma: ['Idioma', 'Language', '언어'], pais: ['País', 'Country', '나라'], gt: ['Guatemala', 'Guatemala', '과테말라'], otro: ['Otro país', 'Other', '다른 나라'], pesosaco: ['¿De cuánto es el saco de cemento?', 'Cement bag size', '시멘트 한 포 무게'], licencias: ['Letras Big Shoulders y Hanken Grotesk (SIL OFL 1.1). Iconos de Tabler (MIT).', 'Fonts: Big Shoulders and Hanken Grotesk (SIL OFL 1.1). Icons: Tabler (MIT).', '글꼴 Big Shoulders, Hanken Grotesk(SIL OFL 1.1), 아이콘 Tabler(MIT)'],
};
// Fuera de Guatemala se usan las palabras más extendidas en español
const OTRO = {
  columna: 'Columna o viga', arena: 'Arena', piedrin: 'Grava', b9: 'Block de 9', b9m: 'Medio block de 9', v2: 'Varilla de 1/4"', v3: 'Varilla de 3/8"', v4: 'Varilla de 1/2"', v5: 'Varilla de 5/8"', v6: 'Varilla de 3/4"',
  pr4: 'cemento : arena : grava', costanera: 'Una correa cada', techonota: 'Mida la caída por encima del techo, no en el suelo. No incluye caballete.', costaneras: 'Correas',
  f_columnas: 'columnas', f_soleras: 'vigas', q_solera: 'Viga', f_hierrof: 'varilla', hierrop: 'Varilla', hierrot: 'Ponga la que dice su plano o su ingeniero. La app no la decide.', sin: 'Sin varilla', sinhierro: 'Seguir sin varilla', cada: 'Una varilla cada',
  aguam: 'El agua, poco a poco, hasta que la mezcla quede manejable.', k_c122: 'Columnas, vigas y cimientos', faltavar: 'Falta poner cuántas varillas', k_c123: 'Pisos y aceras', s_fin: 'Buen día, ¿me puede cotizar esto con el envío, por favor?',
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
