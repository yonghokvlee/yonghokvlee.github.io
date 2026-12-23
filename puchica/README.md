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

**직접 해야 하는 일** (Apple이 본인 확인을 요구합니다)

1. [Apple Developer Program](https://developer.apple.com/programs/enroll/) 가입 (연 US$99). 개인 계정이면 스토어에 **실명이 판매자로 공개**됩니다.
2. App Store Connect → 비즈니스: **유료 앱 계약, 세금, 은행 정보** 등록. 이게 없으면 유료 앱을 팔 수 없습니다.
3. Certificates, Identifiers & Profiles → Identifiers: `com.yonghokvlee.puchica` 등록. 출시 후에는 못 바꿉니다.
4. App Store Connect → 앱 → **+ 신규 앱**: iOS, 기본 언어 스페인어(멕시코), 위 번들 ID, SKU `puchica`.
5. 사용자 및 액세스 → 통합 → App Store Connect API: **관리(Admin)** 권한 팀 키 생성, `.p8` 파일 다운로드(한 번만 가능).
6. GitHub 저장소 Settings → Secrets and variables → Actions에 네 개 등록. 채팅에는 붙여넣지 마세요.
   `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8`(.p8 파일 내용 전체), `APPLE_TEAM_ID`

**자동으로 되는 일**

7. `store/publicar.txt`를 바꿔 푸시하면 `puchica-publicar`가 서명, 업로드, 문구·스크린샷·카테고리 입력까지 합니다. 심사 제출은 하지 않습니다.

**마지막 확인** (App Store Connect 화면에서)

8. 가격 US$0.99, 판매 국가 과테말라, 연령 등급 설문, 앱 개인정보 "데이터를 수집하지 않음"을 입력하고 빌드를 골라 **심사에 제출**.

7번은 인증 정보가 없어 아직 실제로 돌려보지 못했습니다. 개인정보·지원 페이지는 이 브랜치가 `main`에 합쳐져야 열립니다.

## 출시 전에 사람이 꼭 할 일

- **과테말라 현지인 2~3명에게 단어와 퀴즈 검수**받기. 자동 채점은 말맛과 사실관계를 보증하지 않습니다.
- 실제 아이폰에서 **기울기 인식과 소리** 확인. 시뮬레이터에는 가속도 센서가 없습니다.
- App Store Connect에서 앱 이름을 쓸 수 있는지 확인.
