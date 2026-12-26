# Galón Justo: 플레이 콘솔에 넣을 답

2026-12-26의 앱(버전 1.0.0) 기준 초안입니다. 앱이 바뀌면 여기도 고칩니다. 제출은 사용자가 합니다.

## 앱 만들기
| 항목 | 넣을 값 |
|---|---|
| 앱 이름, 짧은 설명, 자세한 설명 | [`ficha.json`](ficha.json) (스페인어 기본, 영어, 한국어) |
| 패키지 이름 | `com.yonghokvlee.galonjusto`. **처음 올린 뒤에는 바꿀 수 없고 주소에 공개됩니다** |
| 유형, 가격 | 앱, 무료 |
| 카테고리 | 자동차(Auto & Vehicles) |
| 개인정보처리방침 | https://yonghokvlee.github.io/galon/tienda/privacidad.html (PR 8을 병합해야 열립니다) |
| 그림 | [`play/`](play) 아이콘 512, 언어별 대표 그림 1024×500, 휴대전화 화면 1080×1920 여섯 장 |
| 출시 국가 | 과테말라부터. 유럽 경제 지역과 영국은 빼기 |

## 앱 콘텐츠
| 질문 | 답 | 근거 |
|---|---|---|
| 앱 액세스 | 모든 기능을 제한 없이 쓸 수 있음 | 로그인이 없음 |
| 광고 | 아니요 | 광고 도구가 없음. 나중에 넣으면 같은 업데이트에서 바꿈 |
| 정부 앱 | 정부가 만들었거나 정부를 대신하는 앱이 아님 | 가격은 에너지광업부가 공개한 자료. 앱 첫 소개, 첫 화면 아래, 설정, 스토어 설명에 "정부 앱이 아님"과 공식 자료 주소가 있음 |
| 금융 기능 | 없음 | 결제, 대출, 투자, 송금이 없음 |
| 건강 | 없음 | |
| 뉴스 앱 | 아니요 | |
| 광고 ID | 사용 안 함 | 권한이 없음 |
| 타겟 연령 | 18세 이상만 | 운전자용. 어린이에게 끌리는 그림이나 놀이가 없음 |

## 콘텐츠 등급 (IARC 설문)
분류는 "유틸리티, 생산성, 커뮤니케이션 또는 기타". 폭력, 성적 내용, 욕설, 약물, 도박은 모두 "아니요".
- 사용자끼리 대화하거나 내용을 주고받음: 아니요
- 사용자의 현재 위치를 다른 사용자에게 공유함: 아니요
- 디지털 상품 구매: 아니요

## 데이터 보안
**수집하거나 공유하는 사용자 데이터가 있나요? 아니요.**

구글은 데이터를 휴대전화 밖으로 보낼 때 "수집"으로 봅니다. 앱이 하는 일은 다음과 같습니다.
| 데이터 | 쓰는 곳 | 밖으로 나가나 |
|---|---|---|
| 대략적인 위치 | "¿Cuál me queda cerca?"를 누를 때만, 휴대전화 안에서 거리를 계산. 저장하지 않음 | 아니요 |
| 적은 가격, 주유 기록, 설정 | 휴대전화에만 저장. 구글 백업도 꺼 둠 | 아니요 |
| 알림 | 휴대전화가 스스로 가격 파일을 확인. 푸시 서버 없음 | 아니요 |

확인할 점 하나: 가격 파일을 GitHub Pages에서 내려받을 때 GitHub가 접속 IP를 볼 수 있습니다. 앱이 사용자 정보를 보내는 것은 아니어서 "수집 안 함"으로 적었고, 개인정보처리방침에는 밝혀 두었습니다. 이 해석은 구글이 확인해 준 것이 아닙니다.

## 권한
자동 검사가 이 목록과 다르면 실패합니다.
| 권한 | 이유 |
|---|---|
| 대략적인 위치 | 가까운 주유소. 정밀 위치와 백그라운드 위치는 요청하지 않음. 위치를 계속 따라가는 서비스도 앱에서 뺌 |
| 알림 | 가격 알림을 켤 때만 물음 |
| 인터넷, 네트워크 상태 | 가격 파일 내려받기 |
| 부팅 뒤 실행, 절전 해제, 포그라운드 서비스 | 알림을 켰을 때 정기 확인(안드로이드 WorkManager)이 쓰는 권한 |

## 비공개 테스트에 올리는 순서
1. PR 8을 병합합니다. 가격 갱신과 개인정보처리방침 주소가 이때 살아납니다.
2. [Actions → android-play](https://github.com/yonghokvlee/yonghokvlee.github.io/actions/workflows/android-play.yml)에서 `main`과 `galon`을 골라 실행하고 `galon-play`를 내려받습니다.
3. 플레이 콘솔의 비공개 테스트에 `.aab`를 올리고 위의 답을 넣습니다.
4. 테스터 12명 이상이 14일 연속 참여해야 정식 출시를 신청할 수 있습니다.

버전 이름은 `app.json`의 `version`, 버전 번호는 실행할 때 자동으로 올라갑니다.

## 테스터에게 보낼 말
> Galón Justo te dice hasta cuánto pagar por el galón en tu municipio. Probá esto: 1) elegí tu municipio, 2) cuando pasés por una gasolinera, marcá el precio del rótulo en “¿Está caro?”, 3) contanos si el precio que da la app coincide con lo que ves en la calle. No la usés manejando.

## 출시 노트 (1.0.0)
- es-419: Primera versión: hasta cuánto pagar por el galón, dónde conviene llenar y avisos cuando cambia el precio.
- en-US: First release: the most to pay for a gallon, where to fill up, and alerts when prices change.
- ko-KR: 첫 버전이에요. 얼마까지 내도 되는지, 어디서 넣으면 좋은지 보고 가격이 바뀌면 알림을 받아 보세요.
