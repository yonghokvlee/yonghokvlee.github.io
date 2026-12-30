# Plucoco(24번) 이름과 권리 확인표

2026-12-25 밤, 24-3 작성. 법률 자문이 아니며 "못 찾음"은 문제없다는 보장이 아니다.

## 1. 이름: Plucoco / 플루코코
¡Pluc!(스페인어로 "뽁") + pluck(영어로 "따다") + coco. 세 언어에서 같은 이름을 쓴다.

| 찾은 곳 | 결과 |
|---|---|
| 구글 플레이(과테말라, 미국, 한국) | 같거나 비슷한 이름 못 찾음 |
| 앱스토어(미국, 과테말라, 멕시코, 한국) | Plucoco 못 찾음 |
| 미국 상표(USPTO) | plucoco, pluco, plucocos, pluckoko 결과 0건 |
| 과테말라 상표(RPI) | 같은 이름 0건. 발음 검색 목록에서 읽어 낸 25건 가운데 게임·앱·오락(9, 28, 41, 42류)은 없음 |
| 일반 웹 검색 | 같은 이름의 제품 못 찾음 |

**못 본 곳:** 멕시코 IMPI와 WIPO(이 작업 환경에서 접속이 막힘), 한국 KIPRIS와 다른 중남미 나라(찾아보지 않음). 출시 직전에 스토어와 함께 한 번 더 확인할 것.
- "Pluc"만 쓴 앱은 있으니 줄여 쓰지 않는다.
- 예비 이름(두 스토어에서 못 찾음, 상표는 Pepinana만 확인): Pepinana, Cocolumpio, Cocobrinco.
- 등장인물 Nuno, Bombo, Tilín, Motas, Abuela Tuca와 Isla Canasta, La Gran Merienda: 흔한 말이라 게임 안에서만 쓴다. 앞의 네 이름은 다른 앱 이름으로 쓰이므로 스토어 제목에 넣지 않는다.

## 2. 음악
모두 FreePD의 곡이며 CC0(상업용 가능, 출처 표시 의무 없음). freepd.com은 이 환경에서 막혀, 공개 사본 https://github.com/0lhi/FreePD (커밋 cf011c70, 2023-02-06)에서 2026-12-25에 받았다. 아래 글은 원본 파일 안에 작곡가 이름과 함께 적혀 있던 것이다.

| 파일 | 원곡 | 작곡 | 파일 안의 권리 표시 | 원본 SHA-256 앞자리 |
|---|---|---|---|---|
| arbol1 | Going Bananas | Bryan Teoh | dedicated to the Public Domain in 2020 | 7bc328be13de6d0c |
| arbol2 | Pickled Pink | Kevin MacLeod | Available from freepd.com. CC0 license | 3eacbde6e5322792 |
| mapa1 | My Giant Bunny Friend | Bryan Teoh | Public Domain in 2020 | 696d1e335debd934 |
| portada | Funshine | Kevin MacLeod | CC0 license | b98b226927367a97 |
| persecucion | Wakka Wakka | Bryan Teoh | Public Domain in 2020 | de261ef809e92732 |
| club | Funkeriffic | Kevin MacLeod | Dedicated to the Public Domain December 2016 | e30cdab0e7e3c0d9 |
| sueno | And Just Like That | Bryan Teoh | Public Domain in 2020 | 75e6438a8d6d1dcb |
| zona4 | Managing Mischief | Bryan Teoh | Public Domain in 2020 | bd4edf542d4875e7 |
| zona5 | Wisdom in the Sun | Kevin MacLeod | Dedicated to the Public Domain Feb 28, 2014 | 07ac4ab1f6d54893 |
| zona7 | Honor Bound | Bryan Teoh | Public Domain in 2020 | d9d592d5bc2b1bb7 |
| zona8 | Spring Chicken | Bryan Teoh | Public Domain in 2020 | cb6e536674d7cade |
| jefe | Busybody | Bryan Teoh | Public Domain in 2020 | 5170e23bc9a24f87 |
| viaje | Inventing Flight | Bryan Teoh | Public Domain in 2020 | 916e736efa3caed4 |
| zona2, zona3, zona6, victoria | 직접 지음(`sonido/fuente/propias.py`, `efectos.py`) | (이 프로젝트) | VCSL 악기 소리(CC0) 사용 | |

레이맨 곡은 쓰지도, 듣고 따라 만들지도 않았다. 고칠 때 한 일: 되풀이 구간 자르기, 이음새 겹치기, 소리 크기 맞추기(`sonido/fuente/musica.py`).
곡 이름(Wakka Wakka 등)은 게임 화면에 크게 쓰지 말고 출처 화면에만 적는다.

## 3. 효과음과 목소리
`sonido/fuente/efectos.py`로 만들었다. 동물 목소리는 사람 녹음이나 AI 목소리가 아니라 계산으로 만든 소리다.
- 악기 소리: Versilian Community Sample Library, CC0. https://github.com/sgossner/VCSL (커밋 2a79b53b)
- 부딪히는 소리와 발소리: Kenney Impact Sounds, CC0(kenney.nl). 사본 https://github.com/mge372585-png/kenney-audio-packs (커밋 72299517)
- 라이선스 원문: `sonido/licencias/`

## 4. 그림과 코드
- 그림: 24-2의 설명과 첫 묶음의 동물 그림을 봤다. 모두 코드로 직접 그렸다고 적혀 있고, 동물 네 마리에서 알려진 캐릭터와 겹치는 점은 못 찾았다. 새 묶음이 나오면 다시 본다.
- 계속 피할 것: 떠 있는 손발, 넥타이 맨 고릴라, 나무통 대포, 과일을 반으로 베는 연출을 간판으로 삼기, 마야 직물 무늬.
- PixiJS, Capacitor: MIT. 앱 안 "출처" 화면에 라이선스 글을 넣는다.
- 글꼴(2026-12-25 확인): 네 가지 모두 OFL 1.1, 상업용 가능. 구글 글꼴 저장소의 라이선스 파일과 글꼴 안의 표시를 대조했다. 저작권 줄 네 개와 OFL 원문을 앱의 출처 화면에 넣어야 한다.

| 글꼴 | 저작권 | 예약된 이름 |
|---|---|---|
| Titan One | 2011 Rodrigo Fuenzalida | **Titan.** 글자를 줄인 파일은 이 이름을 쓰면 안 된다. `renombra-titulo.py`로 이름을 바꾼다 |
| Baloo 2 | 2019 The Baloo 2 Project Authors | 없음 |
| Jua | 2018 The Jua Project Authors | 없음 |
| Dongle | 2021 The Dongle Project Authors | 없음 |

### 출처 화면에 넣을 글
> Music: Kevin MacLeod, Bryan Teoh (FreePD, CC0). Sounds: Versilian Community Sample Library, Kenney (CC0). Made with PixiJS and Capacitor (MIT).

## 5. 어린이용으로 분류될 때
구글 규정에서 확인한 것:
- 대상 나이를 13세 이상으로만 적어도, 스토어 그림이 어린이의 눈길을 끌면 **거절될 수 있다**. 이때는 그림을 바꾸거나 어린이를 대상에 넣고 가족 정책을 지켜야 한다. ([대상 나이 안내](https://support.google.com/googleplay/android-developer/answer/9867159?hl=en))
- 어린이가 대상에 들어가면 어린이와 나이를 모르는 사람의 광고 ID, 기기 번호를 보내면 안 되고, 광고는 구글이 인정한 가족용 광고 SDK로만, 맞춤 광고 없이 내야 한다. 켜자마자 나오는 전면 광고와 5초 뒤에 닫을 수 없는 광고는 금지다. ([가족 정책](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en))
- AdMob은 가능하다. 요청마다 어린이 취급(CHILD)과 광고 등급 G를 적는다. 채워지는 광고가 줄어든다. ([AdMob 안내](https://support.google.com/admob/answer/6223431?hl=en))

**이 게임에 대한 판단(구글의 답 아님):** 귀여운 동물 게임이라 "13세 이상만"은 거절 위험이 크다. **처음부터 어린이와 어른을 함께 대상으로 신고하고, 모든 사람을 어린이 기준으로 대하는 것**이 가장 단순하고 안전하다.
1. 첫 출시: 광고, 분석 도구, 로그인, 위치 권한 없음. 광고 ID 권한(AD_ID)도 넣지 않는다.
2. 나중에 광고(매일 100명 이후): 모든 요청에 CHILD와 G. 판이 끝난 뒤나 구역을 옮길 때만. 맞춤 광고가 없어 **수익은 일반 게임보다 낮을 것**(추정, 폭은 모름).
3. **전 세계 등수:** 가족 정책은 어린이용으로 승인되지 않은 SDK를 어린이에게 쓰지 못하게 한다. Google Play 게임즈가 여기에 걸리는지는 구글 문서에서 확실한 답을 못 찾았다. 첫 출시는 폰 안의 내 기록 1~5등으로 하고, 전 세계 등수는 구글 지원에 물은 뒤 넣는다.
4. 바깥 링크, 채팅, 이름 직접 쓰기 없음. 별명이 필요하면 정해진 말에서 고르게 한다.
5. 개인정보처리방침은 필요하다.

## 6. 출시 전에 다시 볼 것
- [ ] 이름을 스토어와 상표 등록부에서 다시 찾기(멕시코, WIPO, 한국 포함)
- [ ] 앱 안의 글꼴: 줄인 Titan One의 이름을 바꿨는지, OFL 원문이 들어갔는지
- [ ] 2구역 이후 새 그림(음악은 확인함)
- [ ] 앱 안 출처 화면
- [ ] Google Play 게임즈와 어린이 정책에 대한 구글의 답
- [ ] 사람이 음악과 효과음을 직접 들어 보기(지금까지는 파형과 소리 분류 모델로만 점검)

## 비슷한 게임과 특허 (12-30 확인)

- 가장 비슷한 게임: DK King of Swing(2005), DK Jungle Climber(2007), Sling Kong, Banana Kong. 캐릭터, 그림, 음악, 단계는 가져오지 않음.
- 황금 바나나는 동키콩의 유명한 수집품이라 황금 별 과일(카람볼라)로 바꿈.
- 특허 US 7,682,250(닌텐도, 2006-05-08 우선일, 2010-03-23 등록): 거듭 밀거나 긋는 손짓으로 철봉을 돌려 속도를 올리는 놀이. 독립 청구항은 1, 7, 8(요약으로 읽음, 전문은 못 읽음). Plucoco는 가지가 저절로 출렁이고 손을 떼면 날아가며, 밀어서 돌리는 조작이 없음. 이런 조작을 새로 넣지 말 것. 지금 유효한지는 확인 못 함.
- 특허 검색은 웹 검색으로 찾은 것까지만. 전문가 조사가 아님. US 8,651,983(Swing game)은 본문을 못 읽음.
- 비슷한 이름: PLOCO(미국 등록 6421660, Hakushitorock, 내려받는 게임과 장난감 블록, 28류). 글자와 소리가 다르지만 같은 게임 분야라 적어 둠.
- 멕시코, 한국, WIPO 상표: 아직 확인 못 함. WIPO는 사람 확인 단계에서 멈추고, 멕시코는 연결 실패, TMview는 자동 접속을 거절함("Request Rejected"). 사람이 TMview에서 직접 찾아야 함.
