// Textos para pegar en Play Console.
import { readFileSync } from 'node:fs';
const f = JSON.parse(readFileSync('store/ficha.json', 'utf8'));
const b = (t, x) => `[${t}]\n${x}\n`;
console.log([
  '===== 기본 언어: 스페인어(라틴아메리카) =====\n', b('앱 이름', f.nombre), b('간단한 설명', f.descripcionCorta), b('자세한 설명', f.descripcion),
  '===== 번역 추가: 영어(미국) =====\n', b('앱 이름', f.en.nombre), b('간단한 설명', f.en.descripcionCorta), b('자세한 설명', f.en.descripcion),
  '===== 번역 추가: 한국어 =====\n', b('앱 이름', f.ko.nombre), b('간단한 설명', f.ko.descripcionCorta), b('자세한 설명', f.ko.descripcion),
  '===== 공통 =====\n', b('개인정보처리방침 URL', f.privacidad), b('웹사이트 / 지원', f.soporte),
  b('설정', '유형: 게임 / 카테고리: 단어(Word) / 무료 / 국가: 과테말라, 미국, 캐나다, 멕시코, 엘살바도르, 온두라스, 니카라과, 코스타리카, 벨리즈, 한국 (유럽은 제외)\n첫 출시: 광고 없음 / 앱 내 구매 없음 / 수집하는 데이터 없음\n타겟 연령: 만 13세 이상 (13세 미만을 넣으면 가족 정책이 따로 적용됨)\n광고를 켠 뒤 데이터 보안: 대략적인 위치(IP), 앱 상호작용, 진단, 기기 ID를 Google AdMob이 광고·분석·부정 방지 목적으로 수집·공유 (근거: developers.google.com/admob/android/play-data-disclosure)'),
].join('\n'));
