// Política de privacidad. La usan la app (Ajustes) y scripts/privacidad.mjs, que arma privacidad.html para la tienda.
// CORREO: falta el correo público que decida la persona dueña de la app.
export const CORREO = "";
export const FECHA = { es: "26 de diciembre de 2026", en: "December 26, 2026", ko: "2026년 12월 26일" };
export const PRIV = {
  es: { t: "Política de privacidad", f: "Actualizada el", c: "Contacto", falta: "Escribinos desde la ficha del juego en Google Play, en «Asistencia de la app».", s: [
    ["En pocas palabras", "No hay que crear una cuenta y no recibimos ningún dato tuyo: no tenemos un servidor que los guarde."],
    ["Lo que se guarda en tu teléfono", "Los pisos que ganaste, tus dientes, el ropero, las visitas que ganaste, los días seguidos, el idioma y los ajustes de sonido. Si tu teléfono hace copias de seguridad de las aplicaciones, Android puede incluir estos datos en la copia de tu cuenta de Google. Nosotros no tenemos acceso a esa copia."],
    ["Permisos", "Solo la vibración. La podés apagar en Ajustes. El juego funciona sin internet."],
    ["Si jugás desde el navegador", "La página está alojada en GitHub Pages. Como cualquier página web, GitHub recibe datos técnicos de la visita, por ejemplo la dirección IP."],
    ["Publicidad y medición", "Esta versión no incluye herramientas de publicidad ni de medición. Si eso cambia, vamos a actualizar esta página antes."],
    ["Cómo borrar tus datos", "En Ajustes, tocá Borrar todo. También se borran al desinstalar la app. Las copias de Google se administran en tu cuenta de Google."],
    ["Menores de edad", "No pedimos datos personales a nadie, tampoco a menores."]] },
  en: { t: "Privacy policy", f: "Updated", c: "Contact", falta: "Write to us from the game's Google Play page, under App support.", s: [
    ["The short version", "You don't need an account, and we don't receive any data about you: we don't have a server that stores it."],
    ["What's saved on your phone", "The floors you've beaten, your teeth, your closet, the visitors you beat, your streak, your language and your sound settings. If your phone backs up its apps, Android may include this in your Google account backup. We can't see that backup."],
    ["Permissions", "Only vibration, and you can turn it off in Settings. The game works offline."],
    ["If you play in a browser", "The page is hosted on GitHub Pages. As with any website, GitHub receives technical data about the visit, such as the IP address."],
    ["Ads and analytics", "This version has no advertising or analytics tools. If that changes, we'll update this page first."],
    ["Deleting your data", "Go to Settings and tap Erase everything. Uninstalling the app deletes it too. Google backups are managed in your Google account."],
    ["Children", "We don't ask anyone for personal data, children included."]] },
  ko: { t: "개인정보처리방침", f: "최종 수정일:", c: "문의", falta: "구글 플레이의 게임 페이지에 있는 '앱 지원'에서 연락할 수 있어요.", s: [
    ["간단히 말하면", "가입할 필요가 없고, 어떤 정보도 저희에게 오지 않아요. 정보를 모아 두는 서버가 없습니다."],
    ["휴대폰에 저장되는 것", "이긴 층, 모은 이빨, 옷장, 이긴 손님, 연속으로 한 날, 언어와 소리 설정이 저장돼요. 휴대폰에서 앱 백업을 쓰고 있다면 안드로이드가 이 내용을 구글 계정 백업에 넣을 수 있어요. 저희는 그 백업을 볼 수 없습니다."],
    ["권한", "진동만 써요. 설정에서 끌 수 있어요. 인터넷이 없어도 됩니다."],
    ["인터넷 브라우저로 할 때", "게임 페이지는 GitHub Pages에 있어요. 다른 웹사이트와 마찬가지로 접속할 때 IP 주소 같은 기술 정보가 GitHub에 전달됩니다."],
    ["광고와 분석", "이 버전에는 광고 도구도 분석 도구도 없어요. 달라지면 이 페이지를 먼저 고치겠습니다."],
    ["정보 지우기", "설정에서 '기록 모두 지우기'를 누르세요. 앱을 삭제해도 지워져요. 구글 백업은 구글 계정에서 관리할 수 있어요."],
    ["어린이", "어린이를 포함해 누구에게도 개인정보를 묻지 않아요."]] },
};
export const cuerpo = (i, h = "h2") => { const p = PRIV[i]; return `<p class="suave">${p.f} ${FECHA[i]}</p>` + p.s.map(([a, b]) => `<section><${h}>${a}</${h}><p>${b}</p></section>`).join("") + `<section><${h}>${p.c}</${h}><p>${CORREO || p.falta}</p></section>`; };
