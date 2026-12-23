# ¡Apúntemelo!

과테말라 동네 가게용 외상 장부. 말로 적고, 월급날에 맞춰 정중한 WhatsApp 문구로 알린다.

- `www/`: 앱 전체 (빌드 과정 없음). `js/parse.js`가 말을 해석하고 `js/core.js`가 장부를 계산한다.
- `npm test`: 해석과 장부 검사. `npm run pantalla`: 실제 화면 조작 검사. `npm run simular`: 가상 가게 주인 20명.
- `npm run android`: 안드로이드 프로젝트 생성. APK는 `fiado-android` 워크플로가 만든다.
- 기록: `docs/bitacora.md`.

손님 정보는 폰 안에만 저장한다. 말로 적을 때는 Google 음성 인식이 인터넷을 쓸 수 있고, 광고 SDK는 광고 ID를 쓴다. 광고는 지금 구글 테스트 광고다.
