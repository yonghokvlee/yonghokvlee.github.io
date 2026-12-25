/* 확인 화면을 사람처럼 끝까지 넘긴다: 의심되는 칸과 물음에 답하고, 표를 끝까지 본다. 저장 버튼은 누르지 않는다. */
const ORDEN = ["[data-duda] .fichas button.si", "[data-duda] .fichas button", "#avisos .fichas button", "#b-sin", ".fila.abierta .ok:enabled"];
module.exports = async (p, toca = (z) => p.click(z), antes) => {
  for (let g = 0; g < 120; g++) {
    const paso = await p.getAttribute("#b-guardar", "data-paso"); if (paso === "listo") return true;
    let z = null; if (paso === "duda") { for (const x of ORDEN) if (await p.$(x)) { z = x; break; } if (!z) return false; } else z = "#b-guardar";
    await toca(z); if (antes) await antes(z); await p.waitForTimeout(z === "#b-guardar" ? 450 : 20);
  }
  return false;
};
