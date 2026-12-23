/* 가상 사용자 20명. 실제 사람이 아니다. 각자 다른 서류, 언어, 넣을 곳, 전화기, 급한 정도를 가진다.
 * doc: [서류 종류, 몇 번째], destino: nuevo(새 엑셀) | tel(폰의 엑셀) | pc(PC의 엑셀), lento: 컴퓨터 대비 전화기가 느린 배수(가정) */
module.exports = [
  { n: "Marta, 봉제공장 원단 입고 담당", lang: "es", doc: "packing", destino: "pc", lento: 3, paciencia: 120 },
  { n: "김 과장, 한국 봉제회사 자재팀", lang: "ko", doc: "ko", destino: "pc", lento: 2, paciencia: 120 },
  { n: "Luis, 공장 생산 라인 반장", lang: "es", doc: "mano-horas", destino: "tel", lento: 4, paciencia: 150 },
  { n: "박 대리, 한국 회사 회계", lang: "ko", doc: "factura", destino: "tel", lento: 2, paciencia: 90 },
  { n: "Sofía, 공장 경리", lang: "es", doc: "factura", destino: "tel", lento: 3, paciencia: 120 },
  { n: "Carlos, 철물점 주인", lang: "es", doc: "mixA", destino: "nuevo", lento: 5, paciencia: 120 },
  { n: "Ana, 약국 직원", lang: "es", doc: "ticket", destino: "nuevo", lento: 4, paciencia: 60 },
  { n: "Diego, 회계사무소 보조", lang: "es", doc: "mixB", destino: "tel", lento: 2, paciencia: 90 },
  { n: "이 부장, 한국 바이어 사무소", lang: "ko", doc: "packing", destino: "tel", lento: 2, paciencia: 120 },
  { n: "Rosa, 식당 구매 담당", lang: "es", doc: "ticket", destino: "tel", lento: 5, paciencia: 60 },
  { n: "Emily, 미국 바이어 품질 담당", lang: "en", doc: "mixC", destino: "nuevo", lento: 2, paciencia: 120 },
  { n: "최 사원, 현지 법인 총무", lang: "ko", doc: "ko-mano", destino: "nuevo", lento: 2, paciencia: 120 },
  { n: "Pedro, 창고 재고 담당", lang: "es", doc: "inventario", destino: "pc", lento: 4, paciencia: 180 },
  { n: "Lucía, 실 수입상 비서", lang: "es", doc: "mixC", destino: "tel", lento: 3, paciencia: 120 },
  { n: "Hugo, 운송 회사 서류 담당", lang: "es", doc: "packing", destino: "nuevo", lento: 3, paciencia: 120 },
  { n: "정 차장, 원단 공급사", lang: "ko", doc: "mixA", destino: "tel", lento: 2, paciencia: 120 },
  { n: "Gloria, 60세 가게 주인", lang: "es", doc: "factura", destino: "nuevo", lento: 5, paciencia: 200 },
  { n: "Kevin, 대학생 아르바이트", lang: "es", doc: "mixB", destino: "nuevo", lento: 3, paciencia: 60 },
  { n: "한 실장, 염색 공장", lang: "ko", doc: "ko", destino: "tel", lento: 2, paciencia: 120 },
  { n: "Claudia, 급여 담당", lang: "es", doc: "mano-horas", destino: "pc", lento: 3, paciencia: 150 },
];
