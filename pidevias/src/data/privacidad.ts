import type { Idioma } from './tipos.ts';
/** Falta que el dueño de la app escoja un correo público. Mientras esté vacío no se muestra. */
export const CORREO = '';
/** Lo que la app hace de verdad con los datos. Si cambia el funcionamiento, hay que cambiar esto antes de publicar. `scripts/privacidad.mjs` hace la página web con el mismo texto. */
export const PRIVACIDAD: Record<Idioma, { titulo: string; fecha: string; contacto: string; partes: [string, string][] }> = {
  es: { titulo: 'Privacidad de Pidevías', fecha: 'Vigente desde el 26 de diciembre de 2026.', contacto: 'Contacto', partes: [
    ['No recopilamos datos', 'Pidevías no pide cuenta, no usa analítica y no manda nada a ningún servidor. La app ni siquiera tiene permiso para conectarse a internet.'],
    ['Lo que se guarda en tu teléfono', 'Tus respuestas, tus notas, las tarjetas que ya sabés, el tipo de licencia, la fecha de tu examen, la fecha en que vence tu licencia y tus ajustes. Nadie más los ve. Se quedan ahí mientras tengás la app; si la borrás, se borran.'],
    ['Lectura en voz alta', 'El botón de la bocina usa la voz del propio teléfono. Pidevías no graba nada ni usa el micrófono; esa voz es del sistema y la configurás en los ajustes del teléfono.'],
    ['Avisos', 'Los programa tu propio teléfono y solo si das permiso. Los podés apagar en Ajustes o en la configuración del teléfono.'],
    ['Llamadas de emergencia', 'Si tocás un número en “Choqué, ¿qué hago?”, se abre el teléfono con el número marcado. La app no llama sola ni guarda la llamada.'],
    ['Enlaces', 'En “Fuentes y aviso” hay un botón que abre la página del Departamento de Tránsito en tu navegador. Esa página tiene sus propias reglas de privacidad.'],
    ['Anuncios', 'Esta versión no tiene anuncios. Si algún día los tiene, primero vamos a actualizar esta página.'],
    ['Menores de edad', 'La app no recopila datos de nadie, tampoco de menores.'],
    ['No es una app del gobierno', 'Pidevías es independiente. No representa al Departamento de Tránsito ni a ninguna entidad del gobierno. La información sale de la Ley de Tránsito, su Reglamento y el Manual del Conductor que publica transito.gob.gt.'],
  ] },
  en: { titulo: 'Pidevías privacy policy', fecha: 'In effect since December 26, 2026.', contacto: 'Contact', partes: [
    ['We don’t collect any data', 'Pidevías has no accounts and no analytics, and it sends nothing to any server. The app doesn’t even have permission to use the internet.'],
    ['What stays on your phone', 'Your answers and scores, the cards you already know, your license type, your test date, the date your license expires and your settings. Nobody else sees them. They stay there as long as you keep the app; if you delete it, they’re gone.'],
    ['Reading aloud', 'The speaker button uses your phone’s own voice. Pidevías doesn’t record anything or use the microphone; that voice belongs to the system and you manage it in your phone’s settings.'],
    ['Reminders', 'Your own phone schedules them, and only if you allow it. You can turn them off in Settings or in your phone’s settings.'],
    ['Emergency calls', 'If you tap a number under “I had a crash. What now?”, your phone app opens with that number. The app never calls by itself and keeps no record of the call.'],
    ['Links', 'A button in “Sources and notice” opens the Traffic Department’s website in your browser. That site has its own privacy rules.'],
    ['Ads', 'This version has no ads. If that ever changes, we’ll update this page first.'],
    ['Children', 'The app collects no data from anyone, including children.'],
    ['Not a government app', 'Pidevías is independent. It doesn’t represent the Traffic Department or any government body. The information comes from the Traffic Law, its Regulation and the Driver’s Manual published at transito.gob.gt.'],
  ] },
  ko: { titulo: 'Pidevías 개인정보처리방침', fecha: '2026년 12월 26일부터 적용돼요.', contacto: '문의', partes: [
    ['정보를 모으지 않아요', '회원 가입도 분석 도구도 없고, 어떤 서버로도 정보를 보내지 않아요. 이 앱에는 인터넷을 쓰는 권한조차 없어요.'],
    ['휴대폰에만 저장되는 것', '푼 답과 점수, 외운 카드, 면허 종류, 시험 날짜, 면허 만료일, 설정이에요. 다른 사람은 볼 수 없어요. 앱이 있는 동안 남아 있고, 앱을 지우면 함께 지워져요.'],
    ['소리로 읽기', '스피커 버튼은 휴대폰에 들어 있는 음성을 써요. 이 앱은 녹음하지 않고 마이크도 쓰지 않아요. 음성은 휴대폰 설정에서 관리할 수 있어요.'],
    ['알림', '허락하신 경우에만 휴대폰이 직접 알림을 띄워요. 앱 설정이나 휴대폰 설정에서 끌 수 있어요.'],
    ['긴급 전화', '“사고가 났어요”에서 번호를 누르면 그 번호가 입력된 전화 앱이 열려요. 앱이 스스로 전화를 걸거나 기록을 남기지 않아요.'],
    ['링크', '“출처와 안내”의 버튼을 누르면 교통국 홈페이지가 브라우저에서 열려요. 그 홈페이지에는 따로 정한 개인정보 규칙이 있어요.'],
    ['광고', '이 버전에는 광고가 없어요. 나중에 광고가 생기면 이 내용을 먼저 고칠게요.'],
    ['어린이', '어린이를 포함해 누구의 정보도 모으지 않아요.'],
    ['정부 앱이 아니에요', 'Pidevías는 독립 앱이며 교통국을 비롯한 어떤 정부 기관도 대표하지 않아요. 내용은 transito.gob.gt에 공개된 교통법, 시행령, 운전자 교재를 바탕으로 했어요.'],
  ] },
};
