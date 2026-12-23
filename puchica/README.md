# ¡Púchica! 🚌

과테말라 사람들이 모였을 때 폰 한 대로 하는 파티게임. iOS용 Expo(React Native) 앱이고, 서버·계정·광고 없이 오프라인으로 돌아갑니다.

| 게임 | 내용 |
|---|---|
| El Impostor | 한 명만 비밀 단어를 모른다. 3~12명 |
| En la Frente | 폰을 이마에 대고 맞히기. 기울여서 정답·패스 |
| ¿Qué tan chapín? | 과테말라 퀴즈 10문제, 결과 카드 공유 |

## 실행

```bash
npm ci
npx expo start        # 개발
npm run score         # 100점 채점 (기준: docs/평가기준.md)
```

`npm run score`의 E7(5점)은 GitHub Actions `puchica-ios`가 **현재 코드로** 성공해야 나옵니다.

## 출시 순서 (Mac 불필요)

1. [Apple Developer Program](https://developer.apple.com/programs/) 가입 (연 US$99). 유료 앱이므로 App Store Connect에서 **유료 앱 계약·세금·은행 정보**까지 등록해야 판매됩니다.
2. `app.json`의 `bundleIdentifier`를 확인합니다. 한 번 출시하면 못 바꿉니다.
3. 이 브랜치를 `main`에 합칩니다. 그래야 개인정보·지원 페이지 주소가 열립니다.
4. `npx eas-cli build -p ios` → `npx eas-cli submit -p ios`
5. App Store Connect에 `store/ficha.json`의 문구와 `store/capturas/`의 스크린샷을 넣고 심사를 제출합니다.

## 출시 전에 사람이 꼭 할 일

- **과테말라 현지인 2~3명에게 단어와 퀴즈 검수**받기. 자동 채점은 말맛과 사실관계를 보증하지 않습니다.
- 실제 아이폰에서 **기울기 인식과 소리** 확인. 시뮬레이터에는 가속도 센서가 없습니다.
- App Store Connect에서 앱 이름을 쓸 수 있는지 확인.
