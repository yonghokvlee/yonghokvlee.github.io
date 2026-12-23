// Textos para pegar en Play Console.
import { readFileSync } from 'node:fs';
const f = JSON.parse(readFileSync('store/ficha.json', 'utf8'));
const b = (t, x) => `[${t}]\n${x}\n`;
console.log([
  '===== 기본 언어: 스페인어(라틴아메리카) =====\n', b('앱 이름', f.nombre), b('간단한 설명', f.descripcionCorta), b('자세한 설명', f.descripcion),
  '===== 번역 추가: 영어(미국) =====\n', b('앱 이름', f.en.nombre), b('간단한 설명', f.en.descripcionCorta), b('자세한 설명', f.en.descripcion),
  '===== 번역 추가: 한국어 =====\n', b('앱 이름', f.ko.nombre), b('간단한 설명', f.ko.descripcionCorta), b('자세한 설명', f.ko.descripcion),
  '===== 공통 =====\n', b('개인정보처리방침 URL', f.privacidad), b('웹사이트 / 지원', f.soporte),
  b('설정', '유형: 게임 / 카테고리: 단어(Word) / 무료 / 국가: 과테말라\n가입할 때 수익 창출 질문: 아니요\n광고: 없음 / 앱 내 구매: 없음 / 수집하는 데이터: 없음'),
].join('\n'));
