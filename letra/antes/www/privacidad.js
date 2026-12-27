// Política de privacidad. La usan la app (Ajustes) y scripts/privacidad.mjs, que arma privacidad.html para la tienda.
// CORREO: falta el correo público que decida la persona dueña de la app.
export const CORREO = "";
export const FECHA = { es: "23 de diciembre de 2026", en: "December 23, 2026", ko: "2026년 12월 23일" };
export const PRIV = {
  es: { t: "Política de privacidad", f: "Actualizada el", c: "Contacto", falta: "[correo por definir]", s: [
    ["En pocas palabras", "No hay que crear una cuenta. No recibimos tus palabras, tus puntos ni ningún otro dato tuyo: no tenemos un servidor que los guarde."],
    ["Lo que se guarda en tu teléfono", "Tus palabras y puntos, tu racha, las palabras que agregaste, los ajustes y el nombre que ponés al retar a alguien. Si tu teléfono hace copias de seguridad de las aplicaciones, Android puede incluir estos datos en la copia de tu cuenta de Google. Nosotros no tenemos acceso a esa copia."],
    ["Cuando retás a alguien", "Se arma un enlace con tu nombre, el día y las palabras que escribiste. Vos elegís a quién mandarlo por WhatsApp o por otra app. Cualquiera que tenga el enlace puede ver eso, así que podés usar un apodo."],
    ["Recordatorios", "Solo si los activás. Los programa tu propio teléfono y los podés apagar en Ajustes."],
    ["Si jugás desde el navegador", "La página está alojada en GitHub Pages. Como cualquier página web, GitHub recibe datos técnicos de la visita, por ejemplo la dirección IP."],
    ["Publicidad y medición", "Esta versión no incluye herramientas de publicidad ni de medición. Si eso cambia, vamos a actualizar esta página antes."],
    ["Cómo borrar tus datos", "En Ajustes, tocá Borrar todo mi progreso. También se borran al desinstalar la app. Las copias de Google se administran en tu cuenta de Google."],
    ["Menores de edad", "No pedimos datos personales a nadie, tampoco a menores."]] },
  en: { t: "Privacy policy", f: "Updated", c: "Contact", falta: "[email to be added]", s: [
    ["The short version", "You don't need an account. We don't receive your words, your scores or any other data about you: we don't have a server that stores them."],
    ["What's saved on your phone", "Your words and scores, your streak, the words you add, your settings and the name you type when you challenge someone. If your phone backs up its apps, Android may include this in your Google account backup. We can't see that backup."],
    ["When you challenge someone", "The app makes a link with your name, the date and the words you wrote. You choose who gets it, through WhatsApp or another app. Anyone with the link can see those details, so feel free to use a nickname."],
    ["Reminders", "Only if you turn them on. Your own phone schedules them, and you can turn them off in Settings."],
    ["If you play in a browser", "The page is hosted on GitHub Pages. As with any website, GitHub receives technical data about the visit, such as the IP address."],
    ["Ads and analytics", "This version has no advertising or analytics tools. If that changes, we'll update this page first."],
    ["Deleting your data", "Go to Settings and tap Erase all my progress. Uninstalling the app deletes it too. Google backups are managed in your Google account."],
    ["Children", "We don't ask anyone for personal data, children included."]] },
  ko: { t: "개인정보처리방침", f: "최종 수정일:", c: "문의", falta: "[이메일 추가 예정]", s: [
    ["간단히 말하면", "가입할 필요가 없어요. 쓴 단어, 점수를 비롯해 어떤 정보도 저희에게 오지 않아요. 정보를 모아 두는 서버가 없습니다."],
    ["휴대폰에 저장되는 것", "쓴 단어와 점수, 연속 기록, 직접 추가한 단어, 설정, 친구에게 도전할 때 적은 이름이 저장돼요. 휴대폰에서 앱 백업을 쓰고 있다면 안드로이드가 이 내용을 구글 계정 백업에 넣을 수 있어요. 저희는 그 백업을 볼 수 없습니다."],
    ["친구에게 도전할 때", "이름, 날짜, 내가 쓴 단어가 담긴 링크가 만들어져요. 누구에게 보낼지는 직접 고릅니다. 링크를 받은 사람은 누구나 이 내용을 볼 수 있으니 별명을 써도 좋아요."],
    ["알림", "직접 켰을 때만 와요. 휴대폰이 스스로 알려 주는 방식이고, 설정에서 언제든 끌 수 있어요."],
    ["인터넷 브라우저로 할 때", "게임 페이지는 GitHub Pages에 있어요. 다른 웹사이트와 마찬가지로 접속할 때 IP 주소 같은 기술 정보가 GitHub에 전달됩니다."],
    ["광고와 분석", "이 버전에는 광고 도구도 분석 도구도 없어요. 달라지면 이 페이지를 먼저 고치겠습니다."],
    ["정보 지우기", "설정에서 '내 기록 모두 지우기'를 누르세요. 앱을 삭제해도 지워져요. 구글 백업은 구글 계정에서 관리할 수 있어요."],
    ["어린이", "어린이를 포함해 누구에게도 개인정보를 묻지 않아요."]] },
};
export const cuerpo = (i, h = "h2") => { const p = PRIV[i]; return `<p class="suave">${p.f} ${FECHA[i]}</p>` + p.s.map(([a, b]) => `<section><${h}>${a}</${h}><p>${b}</p></section>`).join("") + `<section><${h}>${p.c}</${h}><p>${CORREO || p.falta}</p></section>`; };
