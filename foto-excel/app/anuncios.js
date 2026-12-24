/* anuncios.js: 광고 자리. 첫 출시에는 꺼져 있고, 사용자가 많아지면 ACTIVO만 바꿔서 켠다.
 * 규칙: 촬영, 확인, 저장 중에는 절대 나오지 않는다. 저장이 끝난 뒤에만 나온다. 서류 내용은 광고에 넘기지 않는다. */
(function (root) {
  "use strict";
  const ACTIVO = false;           // 출시 초기: 끔
  const GRACIA = 3;               // 처음 저장 3번은 광고 없이
  const CADA = 3;                 // 그 뒤로는 저장 3번마다 한 번
  const ESPERA = 4 * 60 * 1000;   // 최소 4분 간격
  const POR_DIA = 4;
  let red = null;                 // 실제 광고 SDK 연결: {intermedio(): Promise, premiado(): Promise<boolean>}
  const leer = () => { try { return JSON.parse(localStorage.getItem("fe.anuncios")) || {}; } catch { return {}; } };
  const poner = (x) => { try { localStorage.setItem("fe.anuncios", JSON.stringify(x)); } catch { /* 저장이 막힌 기기 */ } };
  function toca(e, ahora = Date.now()) {
    const hoy = new Date(ahora).toDateString(), n = e.guardados || 0;
    if (n <= GRACIA || (n - GRACIA) % CADA !== 0) return false;
    if (e.ultimo && ahora - e.ultimo < ESPERA) return false;
    return !(e.dia === hoy && e.hoy >= POR_DIA);
  }
  // 저장이 끝난 화면에서 "다음"을 누를 때 부른다. 광고가 없으면 바로 지나간다.
  async function despuesDeGuardar(ahora = Date.now()) {
    const e = leer(); if (!ACTIVO || !red || !toca(e, ahora)) return false;
    try { await red.intermedio(); } catch { return false; }
    const hoy = new Date(ahora).toDateString(); poner({ ...e, ultimo: ahora, hoy: e.dia === hoy ? e.hoy + 1 : 1, dia: hoy }); return true;
  }
  const contar = () => { const e = leer(); e.guardados = (e.guardados || 0) + 1; poner(e); };
  const conectar = (x) => { red = x; };
  const api = { ACTIVO, toca, contar, despuesDeGuardar, conectar };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.ANUNCIOS = api;
})(typeof self !== "undefined" ? self : globalThis);
