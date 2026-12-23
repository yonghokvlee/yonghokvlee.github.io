# Pidevías

과테말라 운전면허 필기시험 연습 앱. 앱을 열면 바로 도로를 운전하며 규칙을 익힌다(누르면 달리고, 떼면 멈추고, 밀면 차선을 바꿈). 문제 연습에서는 교차로의 차를 누르고, 속도계를 돌리고, 주차할 자리를 고른다. Expo / React Native, Android 우선, 인터넷 없이 동작. 정부 앱이 아니다.

- 목표, 차별점, 테스트 기준: [docs/목표와기준.md](docs/목표와기준.md)
- 가상 사용자 시험과 고친 기록, 경쟁 앱 비교: [docs/개선기록.md](docs/개선기록.md)
- 광고 자리: [docs/광고.md](docs/광고.md) · 출처와 라이선스: [LICENCIAS.md](LICENCIAS.md) · 스토어 글: [store/ficha.md](store/ficha.md)

```bash
npm ci
npx expo start --web     # 웹으로 보기
npm run typecheck
npm run banco            # 문제와 번역 검사
npm run horapico         # 만들어 내는 교차로 2만 개의 정답 검사
npm run volante          # 네 가지 운전 습관으로 운전 놀이를 돌려 보는 검사
npm run simular          # 가상 사용자 34명의 학습 결과
npm run build:web && npm run recorrer   # 34명이 실제 화면을 끝까지 쓰는 검사 (약 2분, Playwright 필요)
node --no-warnings scripts/semanas.mjs 0 1   # 34명이 시험 날까지 매일 쓰는 검사 (약 1시간 반. 0 3, 1 3, 2 3으로 나눠 동시에 돌릴 수 있음)
```
