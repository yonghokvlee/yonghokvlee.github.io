import type { Idioma, Nivel } from './logica';
const es = {
  comb: ['Súper', 'Regular', 'Diésel'], auto: 'Autoservicio', completo: 'Servicio completo',
  pregunta: '¿Está caro el galón?', ayuda: 'Marcá el precio y te decimos',
  nivel: { bueno: 'Buen precio', normal: 'Precio normal', algo: 'Algo caro', caro: 'Está caro' } as Record<Nivel, string>,
  tanque: (n: number) => `Tanque ${n} gal`, mas: (x: string) => `Pagás ${x} de más por tanque`, menos: (x: string) => `Ahorrás ${x} por tanque`, igual: 'Pagás lo justo', parecido: 'Es parecido al promedio de la zona',
  justo: 'Referencia oficial', justoEst: 'Referencia estimada', promedio: (d: string) => `Autoservicio en ${d}`, tuyo: 'Tu precio', otro: 'Otro precio', compartir: 'Compartir',
  raro: 'Ese precio se ve raro. ¿Lo marcaste bien?', corregir: 'Corregir',
  sube: 'Subió', baja: 'Bajó', sigue: 'Sigue igual',
  lleno: (x: string, s: boolean) => `Llenar el tanque cuesta ${x} ${s ? 'más' : 'menos'}`, llenoIgual: 'Llenar el tanque cuesta lo mismo', mes: (x: string, s: boolean) => `En un mes ${s ? 'subió' : 'bajó'}: ${x} ${s ? 'más' : 'menos'} por tanque`, anual: (x: string) => `Unos ${x} al año si llenás cada semana`,
  estimado: (f: string) => `Con el dato oficial del ${f}`, ref: (f: string) => `Dato del ${f}`,
  fuente: 'Fuente: Ministerio de Energía y Minas. Esta app no es del gobierno. Los precios son por galón y cada gasolinera fija el suyo.', verFuente: 'Ver la fuente oficial',
  donde: '¿Dónde cargás?', lugar: 'Dónde cargás', buscar: 'Buscá tu municipio', nada: 'No encontramos ese municipio', tam: 'Tamaño del tanque', cerrar: 'Listo', cambiar: 'Cambiar lugar o tanque', borrar: 'Borrar', ok: 'Ver respuesta', primera: 'Solo la primera vez: ¿dónde y cómo cargás?', autos: { moto: 'Moto', carro: 'Carro', pickup: 'Pickup' }, otroLugar: 'Cambiar', espera: 'El precio está cambiando. Tomalo como aproximado.', noSe: 'No podemos decirte', siAtienden: (n: string) => `¿Te atienden? Entonces: ${n.toLowerCase()}`, siSolo: (n: string) => `¿Te servís vos? Entonces: ${n.toLowerCase()}`, viejoAviso: (n: number) => `Datos de hace ${n} días. Conectate a internet para actualizar.`, sinNuevo: 'Sin precio nuevo', gal: 'gal', manejo: 'Usala con el carro parado.',
  mensaje: (c: string, p: string, l: string, n: string, j: string) => `${c} a ${p} en ${l}: ${n}. La referencia es ${j}.`,
};
export type Textos = typeof es;
const en: Textos = {
  comb: ['Premium', 'Regular', 'Diesel'], auto: 'Self-service', completo: 'Full service',
  pregunta: 'Is the price too high?', ayuda: 'Type the pump price to find out',
  nivel: { bueno: 'Good price', normal: 'Normal price', algo: 'A bit high', caro: 'Expensive' },
  tanque: (n) => `${n} gal tank`, mas: (x) => `You pay ${x} extra per tank`, menos: (x) => `You save ${x} per tank`, igual: 'You pay a fair price', parecido: 'Close to the area average',
  justo: 'Official reference', justoEst: 'Estimated reference', promedio: (d) => `Self-service in ${d}`, tuyo: 'Your price', otro: 'Another price', compartir: 'Share',
  raro: 'That price looks off. Did you type it right?', corregir: 'Fix it',
  sube: 'Up', baja: 'Down', sigue: 'No change',
  lleno: (x, s) => `A full tank costs ${x} ${s ? 'more' : 'less'}`, llenoIgual: 'A full tank costs the same', mes: (x, s) => `${s ? 'Up' : 'Down'} over a month: ${x} ${s ? 'more' : 'less'} per tank`, anual: (x) => `About ${x} a year if you fill up weekly`,
  estimado: (f) => `From official data of ${f}`, ref: (f) => `Data from ${f}`,
  fuente: 'Source: Ministry of Energy and Mines. This is not a government app. Prices are per gallon and each station sets its own.', verFuente: 'See the official source',
  donde: 'Where do you fill up?', lugar: 'Where you fill up', buscar: 'Search your municipality', nada: 'No municipality found', tam: 'Tank size', cerrar: 'Done', cambiar: 'Change place or tank', borrar: 'Delete', ok: 'See answer', primera: 'Just this once: where and how do you fill up?', autos: { moto: 'Motorcycle', carro: 'Car', pickup: 'Pickup' }, otroLugar: 'Change', espera: 'Prices are changing. Take this as approximate.', noSe: 'We can’t tell', siAtienden: (n) => `Full service? Then: ${n.toLowerCase()}`, siSolo: (n) => `Self-service? Then: ${n.toLowerCase()}`, viejoAviso: (n) => `Data is ${n} days old. Go online to update.`, sinNuevo: 'No new price', gal: 'gal', manejo: 'Use it while parked.',
  mensaje: (c, p, l, n, j) => `${c} at ${p} in ${l}: ${n}. The reference is ${j}.`,
};
const ko: Textos = {
  comb: ['슈퍼', '레귤러', '디젤'], auto: '셀프', completo: '풀서비스',
  pregunta: '이 가격, 비싼가요?', ayuda: '1갤런 가격을 누르면 알려 드려요',
  nivel: { bueno: '좋은 가격', normal: '보통 가격', algo: '조금 비쌈', caro: '비쌈' },
  tanque: (n) => `${n}갤런`, mas: (x) => `가득 채우면 ${x} 더 내요`, menos: (x) => `가득 채우면 ${x} 아껴요`, igual: '적정한 가격이에요', parecido: '지역 평균과 비슷해요',
  justo: '공식 기준 가격', justoEst: '추정 기준 가격', promedio: (d) => `${d} 셀프 평균`, tuyo: '입력한 가격', otro: '다른 가격', compartir: '공유',
  raro: '가격이 이상해 보여요. 맞게 눌렀나요?', corregir: '고치기',
  sube: '올랐어요', baja: '내렸어요', sigue: '그대로예요',
  lleno: (x, s) => `가득 채우면 ${x} ${s ? '더 들어요' : '덜 들어요'}`, llenoIgual: '가득 채우는 값은 같아요', mes: (x, s) => `한 달 전보다 가득 채우면 ${x} ${s ? '더 들어요' : '덜 들어요'}`, anual: (x) => `매주 채우면 1년에 약 ${x}`,
  estimado: (f) => `${f} 공식 자료 기준`, ref: (f) => `${f} 자료`,
  fuente: '출처: 과테말라 에너지광업부. 정부 앱이 아닙니다. 1갤런 가격이며 주유소마다 가격을 직접 정합니다.', verFuente: '공식 자료 보기',
  donde: '어디서 주유하세요?', lugar: '주유하는 곳', buscar: '시·군 검색', nada: '찾는 시·군이 없어요', tam: '탱크 크기', cerrar: '완료', cambiar: '지역이나 탱크 바꾸기', borrar: '지우기', ok: '결과 보기', primera: '처음 한 번만: 어디서, 어떻게 주유하세요?', autos: { moto: '오토바이', carro: '승용차', pickup: '픽업' }, otroLugar: '바꾸기', espera: '가격이 바뀌는 중이에요. 대략으로 봐 주세요.', noSe: '지금은 알 수 없어요', siAtienden: (n) => `풀서비스인가요? 그러면 ${n}`, siSolo: (n) => `셀프인가요? 그러면 ${n}`, viejoAviso: (n) => `${n}일 전 자료예요. 인터넷에 연결해 주세요.`, sinNuevo: '새 가격 없음', gal: '갤런', manejo: '차를 세우고 사용하세요.',
  mensaje: (c, p, l, n, j) => `${l} ${c} ${p}: ${n}. 기준 가격은 ${j}입니다.`,
};
export const TEXTOS: Record<Idioma, Textos> = { es, en, ko };
