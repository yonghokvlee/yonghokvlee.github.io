// Política de privacidad en los tres idiomas. La app la muestra en Ajustes y scripts/privacidad.mjs arma con ella la página web.
// CORREO queda vacío hasta que se decida la dirección pública. Mientras esté vacío no se debe publicar en Play.
export const CORREO = '', FECHA = '2026-12-23';
const correo = s => CORREO || s;
export const privado = {
  es: [
    ['En pocas palabras', 'Tus respuestas se quedan en tu teléfono. No pedimos cuenta, no tenemos servidor y no vendemos ni compartimos tus datos.'],
    ['Qué se guarda en el teléfono', 'Tus respuestas y resultados, los nombres que escribiste, los días que entraste, el idioma y la hora del recordatorio. Si tenés activada la copia de seguridad de Android, puede incluir estos datos en tu propia cuenta de Google.'],
    ['Qué sale del teléfono', 'Solo lo que mandás. Al tocar "Mandar" o "Compartir" se abre WhatsApp u otra app con el texto o la imagen. El enlace lleva dentro tu resultado o tus respuestas a esas preguntas, y tu nombre si lo escribiste. Quien tenga el enlace puede verlo.'],
    ['La versión web', 'Los enlaces abren una página alojada en GitHub Pages. GitHub puede registrar datos técnicos de la visita, como la dirección IP, según su propia política.'],
    ['Anuncios y medición', 'Esta versión no tiene anuncios ni herramientas de medición. Si eso cambia, actualizamos esta página antes.'],
    ['El recordatorio', 'Es opcional. Lo programa tu propio teléfono y se apaga en Ajustes.'],
    ['Cómo borrar todo', 'En la app, al final de esta página, tocá "Borrar todo lo mío". También se borra al desinstalar la app. Lo que ya mandaste a otras personas no lo podemos borrar.'],
    ['Edad', 'La app es para mayores de 13 años.'],
    ['Contacto', correo('Correo pendiente de publicar.')],
    ['Fecha', FECHA],
  ],
  en: [
    ['The short version', "Your answers stay on your phone. There's no account, we don't run a server, and we don't sell or share your data."],
    ['What is stored on your phone', "Your answers and results, any names you type, the days you opened the app, your language and your reminder time. If Android backup is on, it may include this data in your own Google account."],
    ['What leaves your phone', "Nothing, until you tap Send or Share. Then WhatsApp, or the app you choose, opens with the text or picture. The link contains your result or your answers to those questions, and your name if you typed it. Anyone who has the link can see that."],
    ['The web version', "Links open a page hosted on GitHub Pages. GitHub may log technical details of the visit, such as the IP address, under its own policy."],
    ['Ads and analytics', "This version has no ads and no analytics. If that changes, we'll update this page first."],
    ['The reminder', "It's optional. Your own phone schedules it, and you can turn it off in Settings."],
    ['Deleting everything', 'In the app, tap "Delete all my data" at the bottom of this page. Uninstalling the app deletes it too. We can\'t delete what you already sent to other people.'],
    ['Age', 'The app is for people aged 13 and over.'],
    ['Contact', correo('Email address to be announced.')],
    ['Date', FECHA],
  ],
  ko: [
    ['한마디로', '답은 휴대폰 안에만 저장됩니다. 가입이 없고, 저희가 운영하는 서버도 없으며, 정보를 팔거나 넘기지 않습니다.'],
    ['휴대폰에 저장되는 것', '답과 결과, 직접 입력한 이름, 앱을 연 날짜, 언어, 알림 시각입니다. 안드로이드 백업을 켜 두었다면 이 정보가 본인의 구글 계정에 함께 백업될 수 있습니다.'],
    ['휴대폰 밖으로 나가는 것', '"보내기"나 "공유"를 누르기 전에는 아무것도 나가지 않습니다. 누르면 WhatsApp이나 고른 앱이 열리고 글이나 그림이 담깁니다. 링크에는 결과나 그 질문에 한 답이 들어가고, 이름을 적었다면 이름도 들어갑니다. 링크를 가진 사람은 누구나 볼 수 있습니다.'],
    ['웹 버전', '링크를 누르면 GitHub Pages에 올린 페이지가 열립니다. GitHub는 자체 방침에 따라 IP 주소 같은 접속 정보를 기록할 수 있습니다.'],
    ['광고와 이용 분석', '이 버전에는 광고도 이용 분석 도구도 없습니다. 바뀌면 이 글을 먼저 고칩니다.'],
    ['알림', '원할 때만 켭니다. 휴대폰이 직접 예약하며 설정에서 끌 수 있습니다.'],
    ['모두 지우기', '앱에서 이 글 맨 아래의 "내 기록 모두 지우기"를 누르세요. 앱을 지워도 함께 지워집니다. 이미 다른 사람에게 보낸 내용은 저희가 지울 수 없습니다.'],
    ['나이', '만 13세 이상을 위한 앱입니다.'],
    ['문의', correo('이메일 주소는 곧 적겠습니다.')],
    ['날짜', FECHA],
  ],
};
