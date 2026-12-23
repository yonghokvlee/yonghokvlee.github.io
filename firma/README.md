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
