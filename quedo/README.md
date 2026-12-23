# Me Quedó

오토바이 배달 기사가 하루에 진짜 남긴 돈을 보여 주는 앱. 스페인어·영어·한국어, 오프라인, 가입 없음.

- `www/` 앱 전체 (빌드 과정 없음). 계산은 `js/cuentas.js`, 화면은 `js/app.js`
- `npm test` 계산과 번역 검사
- `node scripts/simular.mjs [분] [일수] [시드]` 가상 기사 40명 시뮬레이션 (Playwright 필요)
- `npm run android` 안드로이드 프로젝트 생성 (Capacitor)
- 기준과 회차 기록: [docs/기준과-기록.md](docs/기준과-기록.md) · 출처: [CREDITOS.md](CREDITOS.md)
- 개인정보처리방침: `www/js/privacidad.js`를 고친 뒤 `node scripts/privacidad.mjs`. **출시 전에 `CORREO`에 공개 이메일을 넣어야 한다.**
- 스토어 문구: [docs/tienda.md](docs/tienda.md)

첫 출시에는 광고 SDK가 없다. 매일 사용자가 100명을 넘으면 하루 결과를 본 뒤 "완료"를 누른 다음에 넣는다. 일을 시작하거나 적는 도중에는 넣지 않는다.
