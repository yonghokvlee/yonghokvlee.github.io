/* privacidad.js: 개인정보처리방침. 앱이 실제로 하는 일만 적는다. 저장하거나 보내는 것이 바뀌면(광고를 켤 때 포함) 여기도 함께 고친다. */
(function (root) {
  "use strict";
  const CORREO = ""; // 공개 이메일: 사용자가 정하면 넣는다. 스토어에 내기 전에 꼭 필요하다
  const FECHA = "2026-12-23";
  // 앱을 그냥 연 사람에게는 Claude 연결이 없다. 없는 기능의 설명은 보여 주지 않는다
  const sinCuenta = (b) => b.split(/ También se puede conectar con una cuenta| You can also connect with a Claude| Claude 계정으로 연결할 수도/)[0];
  const P = {
    es: ["Privacidad", "Vigente desde el 23 de diciembre de 2026", [
      ["En pocas palabras", "Hoja Lista lee sus documentos dentro de su teléfono. No tenemos un servidor que reciba sus fotos ni lo que dicen. Tampoco pedimos nombre, teléfono ni contactos."],
      ["Fotos y archivos", "La app usa solo la foto que usted toma o los archivos que elige. Las fotos y los PDF no se envían a ningún lado."],
      ["Lo que se guarda en su teléfono", "Los Excel que abre o crea en la app, los nombres de los últimos archivos guardados, sus preferencias y las correcciones que hace, para leer mejor la próxima vez. También los documentos que ya guardó, con su foto, para que pueda buscarlos después. Si no quiere guardar las fotos, puede apagarlo en \"Mis documentos\". Si deja un documento a medias, también se guardan su foto y sus datos hasta que lo termine o lo descarte."],
      ["Si conecta su computadora", "Es opcional. Si elige un Excel desde Chrome o Edge, la app guarda directo en ese archivo, con su permiso, y nada sale de su computadora. Antes de cada cambio guarda en el navegador una copia de cómo estaba. También se puede conectar con una cuenta de Claude. En ese caso, por su espacio privado en Claude pasan el nombre y la ubicación del archivo, los títulos, algunos datos de ejemplo y las filas que usted confirma. Las filas se borran de ahí cuando ya están en su Excel. Las fotos nunca pasan por ahí. Claude es un servicio de Anthropic y tiene su propia política de privacidad."],
      ["Conexión a internet", "La primera vez, la app descarga lo que necesita para leer documentos. Después puede leer y guardar documentos sin internet. La página está alojada en GitHub Pages, que registra la dirección IP de quien la abre, como cualquier sitio web. Ese registro no incluye sus fotos ni sus datos."],
      ["Anuncios y estadísticas", "Hoy la app no tiene anuncios ni mide lo que usted hace. Si eso cambia, actualizaremos esta página antes."],
      ["Cómo borrar sus datos", "Borre un documento, o todos, en \"Mis documentos\". Quite un Excel de la lista en \"Guardar en\", o borre los datos de la app o del navegador para eliminar todo. En la computadora, toque \"Desconectar\". Las copias de respaldo de su Excel quedan en su computadora y usted puede borrarlas."],
      ["Menores de edad", "La app es para uso de trabajo y no está dirigida a niños."],
    ], "Contacto", "Esta es una versión de prueba. Si tiene una duda, hable con la persona que le compartió el enlace."],
    en: ["Privacy", "Effective December 23, 2026", [
      ["The short version", "Hoja Lista reads your documents right on your phone. We don't have a server that receives your photos or what's in them. We don't ask for your name, phone number or contacts."],
      ["Photos and files", "The app only uses the photo you take or the files you choose. Photos and PDFs aren't sent anywhere."],
      ["What's stored on your phone", "Excel files you open or create in the app, the names of recently saved files, your settings, and the corrections you make so it reads better next time. Documents you've saved are kept too, with their photo, so you can find them later. If you'd rather not keep photos, turn that off in \"My documents\". If you leave a document unfinished, its photo and data are kept until you finish or discard it."],
      ["If you connect your computer", "This is optional. If you choose an Excel file in Chrome or Edge, the app saves straight into that file, with your permission, and nothing leaves your computer. Before each change it keeps a copy of the previous version in the browser. You can also connect with a Claude account. In that case, the file's name and location, column headers, a few sample values and the rows you confirm go through your private Claude storage. The rows are removed from there once they're in your Excel file. Photos never go through it. Claude is an Anthropic service with its own privacy policy."],
      ["Internet connection", "The first time, the app downloads what it needs to read documents. After that it can read and save documents without internet. The page is hosted on GitHub Pages, which logs the IP address of anyone who opens it, as any website does. That log doesn't include your photos or data."],
      ["Ads and analytics", "Right now the app has no ads and doesn't track what you do. If that changes, we'll update this page first."],
      ["Deleting your data", "Delete one document, or all of them, in \"My documents\". Remove an Excel file from the list under \"Save to\", or clear the app or browser data to delete everything. On your computer, click \"Disconnect\". Backup copies of your Excel file stay on your computer, and you can delete them yourself."],
      ["Children", "The app is meant for work and isn't directed at children."],
    ], "Contact", "This is a trial version. If you have a question, ask the person who shared the link with you."],
    ko: ["개인정보처리방침", "2026년 12월 23일부터 적용", [
      ["간단히 말하면", "Hoja Lista는 휴대폰 안에서 서류를 읽어요. 사진이나 서류 내용을 받는 서버가 없고, 이름이나 전화번호, 연락처도 묻지 않아요."],
      ["사진과 파일", "직접 찍은 사진과 직접 고른 파일만 사용해요. 사진과 PDF는 어디에도 보내지 않아요."],
      ["휴대폰에 저장하는 것", "앱에서 열거나 만든 엑셀 파일, 최근 저장한 파일 이름, 설정, 그리고 다음에 더 잘 읽기 위해 직접 고친 내용을 저장해요. 저장을 마친 서류도 나중에 찾아볼 수 있게 사진과 함께 보관해요. 사진을 보관하고 싶지 않으면 '내 서류'에서 끌 수 있어요. 확인을 마치지 않은 서류는 끝내거나 삭제할 때까지 사진과 내용을 함께 보관해요."],
      ["PC를 연결할 때", "원할 때만 쓰는 기능이에요. 크롬이나 엣지에서 엑셀 파일을 고르면 허용을 받아 그 파일에 바로 저장하고, 아무것도 PC 밖으로 나가지 않아요. 바꾸기 전 파일은 브라우저에 하나 보관해요. Claude 계정으로 연결할 수도 있어요. 이때는 파일 이름과 위치, 열 제목, 예시 값 일부, 확인한 행이 내 Claude 비공개 공간을 거쳐요. 확인한 행은 엑셀에 저장되면 그곳에서 지워져요. 사진은 거치지 않아요. Claude는 Anthropic의 서비스이고 별도의 개인정보처리방침이 있어요."],
      ["인터넷 연결", "처음 한 번 서류를 읽는 데 필요한 파일을 받아요. 그다음부터는 인터넷 없이도 서류를 읽고 저장할 수 있어요. 이 페이지는 GitHub Pages에 있어서, 다른 웹사이트처럼 접속한 사람의 IP 주소가 GitHub에 기록돼요. 사진과 서류 내용은 그 기록에 들어가지 않아요."],
      ["광고와 통계", "지금은 광고가 없고 사용 기록도 수집하지 않아요. 바뀌게 되면 이 내용을 먼저 고칠게요."],
      ["데이터 삭제", "'내 서류'에서 서류를 한 장씩, 또는 모두 삭제할 수 있어요. '저장 위치'에서 엑셀을 목록에서 삭제하거나, 앱이나 브라우저의 데이터를 지우면 모두 삭제돼요. PC에서는 '연결 끊기'를 눌러 주세요. 엑셀의 보관용 사본은 PC에 남고 직접 지울 수 있어요."],
      ["어린이", "업무용 앱이며 어린이를 대상으로 하지 않아요."],
    ], "문의", "지금은 시험판이에요. 궁금한 점은 링크를 보내 준 분께 물어보세요."],
  };
  const api = { sinCuenta, P, CORREO, FECHA };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.PRIVACIDAD = api;
})(typeof self !== "undefined" ? self : globalThis);
