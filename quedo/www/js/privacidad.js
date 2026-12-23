// Política de privacidad: una sola fuente para la pantalla de la app y para privacidad.html (scripts/privacidad.mjs)
export const CORREO = ''; // correo público, pendiente de que el dueño lo elija
export const FECHA = '2026-12-23';
export const POLITICA = {
  es: { tit: 'Privacidad', pie: 'Vigente desde el {f}', contacto: 'Dudas sobre privacidad: {c}', falta: '[correo público pendiente]', P: [
    ['En corto', 'Me Quedó no recoge ni recibe sus datos. Lo que usted apunta se guarda en su teléfono.'],
    ['Qué guarda la app', 'Lo que hizo cada día, la gasolina, otros gastos, las horas y los km, su meta, su cuota mensual, los precios y cambios de la moto, el idioma y la moneda. No pide su nombre, su correo ni su número.'],
    ['Copia de seguridad de Android', 'Si tiene activada la copia de seguridad de Google en su teléfono, Android puede incluir los datos de la app en la copia de su propia cuenta. Eso lo maneja Google y se apaga en los ajustes del teléfono. Nosotros no vemos esa copia.'],
    ['Lo que usted comparte', 'Si guarda una copia, pasa sus datos a Excel o comparte la imagen de la semana, usted escoge a dónde va ese archivo. La imagen no lleva cuánto ganó. La copia y el Excel sí llevan sus cantidades.'],
    ['Permisos', 'Solo las notificaciones, y solo si usted acepta el aviso para cuando se le olvida terminar el día. La app no usa su ubicación, sus contactos, la cámara ni el micrófono.'],
    ['Anuncios y seguimiento', 'Esta versión no tiene anuncios ni herramientas que midan lo que usted hace. Si algún día ponemos anuncios, cambiaremos esta política antes.'],
    ['Cómo borrar todo', 'En Ajustes, toque Borrar todo. También se borra al desinstalar la app. Los archivos que usted haya guardado o mandado los tiene que borrar usted.'],
  ] },
  en: { tit: 'Privacy', pie: 'In effect since {f}', contacto: 'Privacy questions: {c}', falta: '[public email pending]', P: [
    ['In short', 'Me Quedó doesn’t collect or receive your data. What you enter is stored on your phone.'],
    ['What the app stores', 'What you made each day, gas, other costs, hours and distance, your goal, your monthly bills, bike prices and part changes, your language and currency. It doesn’t ask for your name, email or phone number.'],
    ['Android backup', 'If Google backup is turned on, Android may include the app’s data in the backup of your own account. Google handles that, and you can turn it off in your phone’s settings. We can’t see that backup.'],
    ['What you share', 'If you save a backup, export to Excel or share your weekly image, you choose where the file goes. The image doesn’t show how much you made. The backup and the Excel file do include your amounts.'],
    ['Permissions', 'Notifications only, and only if you say yes to a reminder for shifts you forget to end. The app doesn’t use your location, contacts, camera or microphone.'],
    ['Ads and tracking', 'This version has no ads and nothing that tracks how you use it. If we ever add ads, we’ll update this policy first.'],
    ['Deleting everything', 'Go to Settings and tap Delete everything. Uninstalling the app also deletes it. Files you saved or sent yourself are yours to delete.'],
  ] },
  ko: { tit: '개인정보처리방침', pie: '{f}부터 적용', contacto: '개인정보 문의: {c}', falta: '[공개 이메일 미정]', P: [
    ['요약', 'Me Quedó는 개인정보를 수집하거나 전송받지 않습니다. 적으신 내용은 휴대폰에 저장됩니다.'],
    ['앱에 저장되는 내용', '하루에 번 돈, 기름값, 기타 지출, 일한 시간과 거리, 목표 금액, 매달 나가는 돈, 오토바이 부품 가격과 교체 기록, 언어와 통화입니다. 이름, 이메일, 전화번호는 묻지 않습니다.'],
    ['안드로이드 백업', '휴대폰에서 Google 백업을 켜 두셨다면 안드로이드가 앱 기록을 본인 계정의 백업에 넣을 수 있습니다. 이 백업은 Google이 관리하며 휴대폰 설정에서 끌 수 있습니다. 저희는 그 내용을 볼 수 없습니다.'],
    ['직접 공유하는 파일', '백업을 저장하거나, 엑셀로 내보내거나, 이번 주 이미지를 공유할 때 파일을 어디로 보낼지는 본인이 정합니다. 이미지에는 번 금액이 나오지 않습니다. 백업과 엑셀 파일에는 금액이 들어 있습니다.'],
    ['권한', '알림 권한만 씁니다. 일 끝내기를 잊었을 때 알려 달라고 하신 경우에만 요청합니다. 위치, 연락처, 카메라, 마이크는 쓰지 않습니다.'],
    ['광고와 추적', '이 버전에는 광고도, 사용 기록을 추적하는 도구도 없습니다. 나중에 광고를 넣게 되면 이 방침을 먼저 고치겠습니다.'],
    ['기록 지우기', '설정에서 "모든 기록 지우기"를 누르면 지워집니다. 앱을 삭제해도 지워집니다. 직접 저장하거나 보낸 파일은 본인이 지우셔야 합니다.'],
  ] },
};
