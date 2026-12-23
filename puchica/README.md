# ¡Púchica! 🚌

과테말라 사람들이 모였을 때 폰 한 대로 하는 파티게임. 안드로이드·iOS 겸용 Expo(React Native) 앱이고, 서버와 계정 없이 오프라인으로 돌아갑니다. 첫 출시에는 광고가 없고, 사용자가 많아지면 `node scripts/anuncios.mjs encender`로 켭니다(코드는 `src/anuncios/`와 `extras/admob/`).

| 게임 | 내용 |
|---|---|
| ¡Suban, suban! | 혼자 하는 퍼즐. 버스를 부르면 같은 색 손님이 달려와 탄다. 버스는 네 대까지만 설 수 있다. 단계가 이어지고, 하던 단계는 저장되며, 매일 모두에게 같은 퍼즐과 어려운 판이 하나씩 있다 |
| El Impostor | 한 명만 비밀 단어를 모른다. 3~12명 |
| En la Frente | 폰을 이마에 대고 맞히기. 기울여서 정답·패스 |
| ¿Qué tan chapín? | 과테말라 퀴즈 10문제, 결과 카드 공유 |
| Reto del día | 모두 같은 5문제, 연속 기록, 결과를 단톡방에 공유 |

화면은 스페인어, 영어, 한국어를 지원합니다(휴대폰 언어를 따르고, 첫 화면 오른쪽 위 "더 보기"에서 바꿈). 과테말라 단어는 번역하지 않고 영어나 한국어 뜻을 밑에 붙입니다. 새 문구를 넣을 때는 `src/data/en.ts`와 `src/data/ko.ts`를 함께 채워야 테스트가 통과합니다. 한글 글꼴은 `assets/fuentes/`에 상용 한글 2,350자만 담았고, 빠진 글자는 휴대폰 기본 글꼴로 나옵니다. 하루 20 km 목표, 레벨 5단계, 스티커 15개, 원하는 사람만 켜는 하루 한 번 알림(7일 안 열면 멈춤)이 있습니다.

## 실행

```bash
npm ci
npx expo start        # 개발
npm run score         # 100점 채점 (기준: docs/평가기준.md)
node scripts/simular.mjs      # 연령별 가상 플레이어 만 판, 고치기 전후 비교
node scripts/retencion.mjs     # 30일 재방문 시뮬레이션, 업계 평균과 비교
node scripts/ingresos.mjs      # 월 $1,000 광고 수익에 필요한 사용자 수
node scripts/textos.mjs       # Play에 붙여넣을 문구 출력
```

`npm run score`의 E7(5점)은 GitHub Actions `puchica-android`가 **현재 코드로** 성공해야 나옵니다.

## Google Play 출시 순서

1. [Play Console](https://play.google.com/console/signup) 가입 (1회 US$25, 본인 확인 필요).
2. 첫 출시에는 광고도 결제도 없습니다. 광고를 켤 때 수익 창출 답을 **예**로 바꿉니다. 그때 [AdMob](https://admob.google.com) 계정은 소유자가 직접 만들고, 전면 광고와 보상형 광고 단위 번호를 `extras/admob/ids.ts`에, 앱 번호를 `scripts/anuncios.mjs`에 넣고 켭니다. 개인정보처리방침은 `extras/admob/privacidad.html`로 바꿉니다. 개발 중에는 자기 광고를 누르면 안 됩니다.
3. **앱 만들기**: 이름 `¡Púchica! Juegos Chapines`, 언어 스페인어(라틴아메리카), 유형 **게임**, **무료**. 카테고리는 단어(Word).
   무료로 낸 앱은 유료로 못 바꿉니다. 유료판을 내려면 별도 앱이어야 합니다.
4. **비공개 테스트** 트랙에 서명된 `.aab` 업로드.
5. 스토어 등록정보: 문구는 `store/ficha.json`, 이미지는 `store/play/`.
6. 앱 콘텐츠: 첫 출시는 광고 없음·수집 데이터 없음. 광고를 켜는 업데이트에서는 광고 있음, 데이터 보안(기기 ID·대략적 위치·앱 상호작용·진단), 광고 ID 사용으로 바꿉니다. 콘텐츠 등급 설문, 타겟 연령 13세 이상, 개인정보처리방침 주소.
7. 국가는 과테말라, 미국, 캐나다, 멕시코, 중미, 한국. 미국에 사는 과테말라 사람이 광고 수익에 가장 큰 영향을 줍니다. 개인 주소 공개 의무 때문에 유럽은 뺍니다.
8. 2023-11-13 이후 만든 **개인 계정**은 [테스터 12명이 14일 연속 참여](https://support.google.com/googleplay/android-developer/answer/14151465)한 뒤에야 정식 출시를 신청할 수 있습니다.

서명 키(`.keystore`)는 저장소에 올리지 않습니다. 업데이트할 때마다 같은 키가 필요하니 따로 보관하세요.

## 나중에 App Store에도 낼 때

**직접 해야 하는 일** (Apple이 본인 확인을 요구합니다)

1. [Apple Developer Program](https://developer.apple.com/programs/enroll/) 가입 (연 US$99). 개인 계정이면 스토어에 **실명이 판매자로 공개**됩니다.
2. App Store Connect → 비즈니스: 무료 앱이면 유료 앱 계약은 필요 없습니다.
3. Certificates, Identifiers & Profiles → Identifiers: `com.yonghokvlee.puchica` 등록. 출시 후에는 못 바꿉니다.
4. App Store Connect → 앱 → **+ 신규 앱**: iOS, 기본 언어 스페인어(멕시코), 위 번들 ID, SKU `puchica`.
5. 사용자 및 액세스 → 통합 → App Store Connect API: **관리(Admin)** 권한 팀 키 생성, `.p8` 파일 다운로드(한 번만 가능).
6. GitHub 저장소 Settings → Secrets and variables → Actions에 네 개 등록. 채팅에는 붙여넣지 마세요.
   `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8`(.p8 파일 내용 전체), `APPLE_TEAM_ID`

**자동으로 되는 일**

7. `store/publicar.txt`를 바꿔 푸시하면 `puchica-publicar`가 서명, 업로드, 문구·스크린샷·카테고리 입력까지 합니다. 심사 제출은 하지 않습니다.

**마지막 확인** (App Store Connect 화면에서)

8. 가격 무료, 판매 국가 과테말라와 미국·캐나다·멕시코·중미·한국, 연령 등급 설문, 앱 개인정보 "데이터를 수집하지 않음"을 입력하고 빌드를 골라 **심사에 제출**.

7번은 인증 정보가 없어 아직 실제로 돌려보지 못했습니다. 개인정보·지원 페이지는 이 브랜치가 `main`에 합쳐져야 열립니다.

## 출시 전에 사람이 꼭 할 일

- **과테말라 현지인 2~3명에게 단어와 퀴즈 검수**받기. 자동 채점은 말맛과 사실관계를 보증하지 않습니다.
- 실제 폰에서 **기울기 인식과 소리** 확인. 에뮬레이터 센서는 흉내일 뿐입니다.
- 스토어에서 앱 이름을 쓸 수 있는지 확인.
