# ¡Apúntemelo!

과테말라 동네 가게용 외상 장부. 말로 적고, 월급날에 맞춰 정중한 WhatsApp 문구로 알린다.

- `www/`: 앱 전체 (빌드 과정 없음). `js/parse.js`가 말을 해석하고 `js/core.js`가 장부를 계산한다.
- `npm test`: 해석과 장부 검사. `npm run pantalla`: 실제 화면 조작 검사. `npm run simular`: 가상 가게 주인 32명. `scripts/habito.mjs`: 아하 모먼트와 사용 시간.
- `npm run android`: 안드로이드 프로젝트 생성. APK는 `fiado-android` 워크플로가 만든다.
- 기록: `docs/bitacora.md`.

손님 정보는 폰 안에만 저장한다. 말로 적을 때는 Google 음성 인식이 인터넷을 쓸 수 있고. 첫 출시에는 광고가 없다.

## Copia automática
Apagada hasta que la persona la enciende. Entonces la app escribe `respaldo/cuaderno.json` y Android sube solo esa carpeta a la cuenta de Google de la persona. Al apagarla se reemplaza por un archivo vacío. Antes de publicar en Play hay que revisar con esto la política de privacidad y la sección de seguridad de los datos.

## Material de otros
Archivo (OFL 1.1), rough-notation (MIT), Iconoir (MIT) y Capacitor (MIT). Textos completos en `www/licencias.txt`, que también se ve en Ajustes.
