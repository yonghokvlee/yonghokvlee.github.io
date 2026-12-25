# Calenturita (15번 앱)

과테말라 부모가 아이 열을 기록하고, 약을 겹쳐 먹이지 않고, 언제 병원에 갈지 아는 웹앱. 빌드 과정 없이 `www/`가 그대로 앱이다. main에 병합하면 `https://yonghokvlee.github.io/calenturita/`에서 열린다.

- `www/core.js` 판단 규칙(화면 없음) · `www/i18n.js` 세 언어 문구 · `www/app.js` 화면
- `node --test tests/core.test.mjs` 규칙 시험
- `node tests/simular.mjs` 가상 부모 36명이 실제 화면을 사용
- `node tests/azar.mjs 분 시드 언어` 무작위 가족, 따로 만든 판정기와 대조
- `node tests/corregir.mjs` 고치기, 메모, 언어 · `node tests/pantallas.mjs es 폴더` 화면 캡처와 넘침·작은 버튼 검사(뒤에 `300 650`은 130%, `195 422`는 200% 확대) · `node tests/unico.mjs 파일.html` 한 파일로 합치기

`www/`를 고치면 `www/sw.js`의 버전 번호를 올린다. 문서: [기준](docs/기준.md), [출처](docs/fuentes.md), [개선기록](docs/개선기록.md)

## 공개 전에 할 일
- 소아과 의사가 `docs/fuentes.md`를 검토
- 개인정보처리방침의 연락 이메일 넣기(`www/i18n.js`의 `privP` 마지막 항목). 방침 주소는 `www/#privacidad`
