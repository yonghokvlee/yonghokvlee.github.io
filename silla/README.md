# Silla Llena

네일·미용실·바버·속눈썹 가게의 예약 장부. 인터넷과 계정 없이 쓰고, 스페인어·영어·한국어를 지원한다.

- 목표, 차별점, 채점 기준: [docs/기준.md](docs/기준.md)
- 시뮬레이션과 고친 기록: [docs/기록.md](docs/기록.md)
- 외부 자료: [LICENCIAS.md](LICENCIAS.md)

```
npm ci
npm test                              # 규칙, 문구, 저장 도중 끊김
npm run pantalla                      # 실제 화면 시험(Chromium)
node scripts/simular.mjs 28 1         # 36명, 28일
node tests/mono.mjs 1 1               # 1분 동안 무작위 누르기
npm run android                       # android/ 만들기. APK는 silla-android 워크플로가 만든다
```
