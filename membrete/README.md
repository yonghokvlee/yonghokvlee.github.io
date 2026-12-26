# Hoja Firmada

작은 가게와 기술자가 휴대폰에서 견적서와 영수증 PDF를 만들어 WhatsApp으로 보내는 앱입니다. 스페인어, 영어, 한국어를 지원합니다(옛 이름 Membrete. 폴더와 저장 이름은 그대로 둠).

- `www/`: 앱 본체. 빌드 과정 없이 그대로 열립니다.
- `www/js/hoja.js`: 문서 배치. 같은 계산으로 화면 미리보기와 PDF를 그립니다.
- `scripts/simular.mjs`: 가상 사용자 40명이 실제 앱을 끝까지 써 보는 시험. `tests/mono.mjs`: 아무 데나 누르는 시험.
- `docs/`: 목표와 채점 기준, 개선 기록, 디자인 출처.

```bash
npm test                 # 계산과 세 언어 문구
npm run simular          # Chromium과 poppler 필요
npm run android          # android/ 생성 (Capacitor)
```

문서는 휴대폰 안에만 저장되고 앱에는 인터넷 권한이 없습니다. 세금 계산서(FEL)는 만들지 않으며, 모든 문서 아래에 그렇게 적힙니다.
