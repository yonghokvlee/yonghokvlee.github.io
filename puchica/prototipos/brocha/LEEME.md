# El Brocha (버스 조수), 시험판

2026-12-23 보류 상태로 저장. 사용자가 다시 시작하라고 할 때까지 멈춤.

- `juego.js`, `arma.mjs`: 평면 그림판. 동작함. AI 채점 60, 62, 63점(그 뒤에 닭, 바구니, 마림바 잔치를 더했고 다시 채점하지 않음).
- `logica.js` + `render.js` + `fin.js`, `arma3.mjs`: three.js(MIT) 입체판. 묶이기는 하지만 화면을 아직 확인하지 않음. 로봇이 6초 동안 손님을 태우지 못했으니 `salto`(첫 손님이 나오는 거리)부터 볼 것.
- `figuras.json`은 원래 `/tmp/figuras.json`에서 읽음. 만드는 파일의 경로는 `/home/user/brocha`와 `/home/user/jugar2`, `jugar3`로 적혀 있음.
- 다음 일: 입체판 화면 확인, 허접함 관문(Crossy Road, Stack, Subway Surfers와 비교), 재미와 흔한 게임 관문, 통과하면 링크 보내기.
