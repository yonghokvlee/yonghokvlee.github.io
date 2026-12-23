# Google Play 출시용 서명

이 저장소의 모든 안드로이드 앱이 함께 쓰는 서명 도구입니다. 키는 한 번만 만들면 됩니다.

## 처음 한 번 (직접)

1. [`crear-llave.ps1`](crear-llave.ps1)을 Windows 컴퓨터에 내려받고, 그 폴더의 PowerShell에서 실행합니다. Java는 필요 없습니다.
   ```powershell
   powershell -ExecutionPolicy Bypass -File crear-llave.ps1
   ```
   12자 이상의 비밀번호를 정하면 사용자 폴더의 `clave-google-play`에 파일 두 개가 생깁니다.
2. GitHub 저장소 [Settings → Secrets and variables → Actions](https://github.com/yonghokvlee/yonghokvlee.github.io/settings/secrets/actions)에 두 개를 등록합니다.
   - `ANDROID_UPLOAD_KEY_BASE64`: `ANDROID_UPLOAD_KEY_BASE64.txt`의 내용 전체
   - `ANDROID_UPLOAD_KEY_PASSWORD`: 정한 비밀번호
3. `clave-subida.pfx`와 비밀번호를 안전한 곳에 백업하고, `.txt` 파일은 지웁니다. 키와 비밀번호를 채팅이나 저장소에 올리지 마세요.

## 앱을 올릴 때마다

1. [Actions → android-play](https://github.com/yonghokvlee/yonghokvlee.github.io/actions/workflows/android-play.yml) → **Run workflow**에서 앱이 있는 브랜치를 고르고 폴더 이름(`puchica` 등)을 적습니다.
2. 끝나면 실행 화면 아래의 `<앱>-play`를 내려받아 압축을 풀고, `.aab`를 Play Console에 올립니다.

`versionCode`는 실행 번호로 자동으로 올라갑니다. 다시 올릴 때는 Re-run이 아니라 새로 **Run workflow**를 누르세요.

## 알아둘 점

- 이 키는 **업로드 키**입니다. Play 앱 서명을 쓰면 사용자에게 가는 앱은 Google이 보관하는 키로 다시 서명되므로, 업로드 키를 잃어버려도 Play Console에서 재설정을 요청할 수 있습니다.
- 저장소가 공개라서 GitHub에 로그인한 사람은 만들어진 `.aab`를 7일 동안 내려받을 수 있습니다. 키는 들어 있지 않습니다.
- 새 앱은 `package-lock.json`이 있는 Expo 앱이면 그대로 됩니다. Capacitor 앱은 `android-extra/preparar.sh`가 `android/`를 만들어야 합니다.
- 도구를 고친 뒤 확인: `bash firma/probar.sh` (버리는 키로 시험)

## 광고: 처음에는 없이, 나중에 켜기

모든 앱은 광고 없이 출시하고, **그 앱의 매일 사용자가 100명을 넘으면** 중간이나 끝에 광고를 넣습니다(2026-12-23 결정). 기준은 앱마다 따로 봅니다.

**첫 출시 때**

- Play Console의 [광고 신고](https://support.google.com/googleplay/android-developer/answer/9859455?hl=en)는 "광고 없음". 그 버전에 광고 SDK도 없어야 합니다.
- 유료 판매와 앱 안 결제는 넣지 않습니다. 이 두 가지로 돈을 버는 계정은 [전체 주소가 공개](https://support.google.com/googleplay/android-developer/answer/13634081?hl=en)됩니다.
- 출시 국가에서 유럽 경제 지역(EEA)과 영국을 뺍니다. 그래야 [non-trader로 신고](https://support.google.com/googleplay/android-developer/answer/17594752?hl=en)할 수 있습니다. 계정의 모든 앱에 해당합니다.
- 스토어 문구에 "광고 없음"을 내세우지 않습니다. 나중에 광고를 넣으면 약속을 어기는 셈이 됩니다.

**광고를 켤 때 (같은 업데이트에서 함께)**

1. 광고 신고를 "광고 있음"으로 바꿉니다. 사실과 다르면 정책 위반입니다.
2. 데이터 보안 설문을 광고 SDK가 수집하는 항목에 맞춰 고치고, 광고 ID 사용 여부도 신고합니다.
3. 개인정보처리방침을 고치고, 앱과 스토어에 남은 "광고 없음", "데이터를 수집하지 않음" 문구를 지웁니다.
4. 인터넷 권한을 허용합니다. ¡Púchica!는 `app.json`의 `blockedPermissions`와 CI의 권한 목록이 막고 있습니다.
5. 타겟 연령을 다시 확인합니다. 어린이가 포함되면 [가족 정책](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en)에 따라 인증된 광고 SDK만 쓰고 화면을 덮는 광고도 제한됩니다.
6. non-trader 조건을 다시 확인합니다. 구글은 광고가 있는 앱도 영리로 볼 수 있으므로 EEA와 영국은 계속 뺍니다. 그때의 규정과 개발자 프로필의 공개 항목도 다시 봅니다.
7. AdMob에서 앱을 [app-ads.txt로 확인](https://support.google.com/admob/answer/14538460?hl=en)받습니다.
