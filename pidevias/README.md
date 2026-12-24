# Pidevías

과테말라 운전면허 필기시험 앱. 공개된 학습 안내서의 주제와 배분에 맞춘 문제 325개(면허 종류마다 263~306개)를 외우고, 75점까지 몇 문제가 남았는지 본다. 8문제씩 외우기, 정답이 적힌 전체 목록, 50문제 모의시험이 있다. Expo / React Native, Android 우선, 인터넷 없이 동작. 정부 앱이 아니며 합격을 보장하지 않는다.

- 목표, 차별점, 테스트 기준: [docs/목표와기준.md](docs/목표와기준.md)
- 가상 사용자 시험과 고친 기록, 경쟁 앱 비교: [docs/개선기록.md](docs/개선기록.md)
- 광고 자리: [docs/광고.md](docs/광고.md) · 출처와 라이선스: [LICENCIAS.md](LICENCIAS.md) · 스토어 글: [store/ficha.md](store/ficha.md)

```bash
npm ci
npx expo start --web     # 웹으로 보기
npm run typecheck
npm run banco            # 문제와 번역 검사
npm run simular          # 가상 사용자 34명의 학습 결과
npm run build:web && npm run recorrer   # 34명이 실제 화면을 끝까지 쓰는 검사 (약 2분, Playwright 필요)
node --no-warnings scripts/semanas.mjs 0 1   # 34명이 시험 날까지 매일 쓰는 검사 (약 1시간 반. 0 3, 1 3, 2 3으로 나눠 동시에 돌릴 수 있음)
```
