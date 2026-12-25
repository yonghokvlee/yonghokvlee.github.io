# Pidevías

과테말라 운전면허 필기시험 앱. 공개된 학습 안내서의 주제를 그림과 표가 있는 요약 장(승용차 19장)으로 묶었다. 한 장을 읽고 그 장의 문제를 풀면 지금 100점 만점에 몇 점인지 보인다. 문제는 337개(면허 종류마다 275~317개)이고 50문제 모의시험이 있다. Expo / React Native, Android 우선, 인터넷 없이 동작. 정부 앱이 아니며 합격을 보장하지 않는다.

- 목표, 차별점, 테스트 기준: [docs/목표와기준.md](docs/목표와기준.md)
- 가상 사용자 시험과 고친 기록, 경쟁 앱 비교: [docs/개선기록.md](docs/개선기록.md)
- 광고 자리: [docs/광고.md](docs/광고.md) · 출처와 라이선스: [LICENCIAS.md](LICENCIAS.md) · 스토어 글: [store/ficha.md](store/ficha.md)

```bash
npm ci
npx expo start --web     # 웹으로 보기
npm run typecheck
npm run banco            # 문제와 번역 검사
npm run simular          # 가상 사용자 34명의 학습 결과
npm run build:web && npm run recorrer   # 34명이 실제 화면을 끝까지 쓰는 검사 (약 5분, Playwright 필요)
```
