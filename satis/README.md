# Satis

USAC 기초시험(PCB) 연습 앱. 하루 5분, 인터넷 없이. Expo / React Native, Android 우선.

- 기획, 가상 수험생, 개선 기록: [docs/개선기록.md](docs/개선기록.md)
- 채점 기준: [docs/평가기준.md](docs/평가기준.md) · 광고 계획: [docs/광고.md](docs/광고.md)

```bash
npm ci
npx expo start --web                             # 웹으로 보기
npm test                                         # 진도 계산, 문제, 정답 재확인, 문구, 스토어 글 검사
node tests/e2e.mjs 360x640 es                    # 웹으로 처음부터 끝까지 눌러 보기 (먼저 npm run build:web)
```

Google Play용 파일은 GitHub Actions `satis-android`가 만듭니다. 지금은 시험용 서명이라 업로드 전에 업로드 키로 서명해야 합니다.

공식 앱이 아닙니다. 문제는 [SUN](https://sun.usac.edu.gt)이 공개한 출제 범위를 바탕으로 새로 썼습니다.
