# Maicito

과테말라 가족을 위한 로테리아·빙고 불러 주기 앱입니다. 이름은 임시입니다. 스페인어, 영어, 한국어를 지원하고 인터넷 없이 됩니다.

- `www/`: 앱 전체(빌드 과정 없음). `motor.js`는 부르는 규칙, `juego.js`는 혼자 하는 장터의 규칙, `sonido.js`는 소리
- `herramientas/`: 카드 그림, 인쇄 질감, 음성을 다시 만드는 도구
- `docs/`: [목표와 기준](docs/기준.md), [개선 기록](docs/개선기록.md), [출처와 라이선스](docs/출처.md), [광고 자리](docs/anuncios.md)

```
npm test                                  # 규칙
node tests/personas.mjs 18 7              # 가상 사용자 36명, 결과는 docs/rondas/ronda-7.txt
node tests/aguante.mjs 120                # 두 시간 연속 부르기
npm ci && android-extra/preparar.sh       # 안드로이드 프로젝트
```
