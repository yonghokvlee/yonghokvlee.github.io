/* 확인 화면을 사람처럼 끝까지 넘긴다: 의심되는 칸과 물음에 답하고, 표를 끝까지 본다. 저장 버튼은 누르지 않는다. */
const ORDEN = ["[data-duda] .fichas button.si", "[data-duda] .fichas button", "#b-otratabla", "#avisos .fichas button", "#b-sin", ".fila.abierta .ok:enabled"];
module.exports = async (p, toca = async (z) => z && p.click(z), antes) => {
  for (let g = 0; g < 120; g++) {
    const paso = await p.getAttribute("#b-guardar", "data-paso").catch(async (e) => { console.log("저장 버튼이 없음:", (await p.innerText("main")).slice(0, 300)); if (process.env.VER) await p.screenshot({ path: process.env.VER }); throw e; }); if (paso === "listo") { await p.waitForSelector("#b-guardar:enabled"); return true; }
    let z = null; if (paso === "duda") { for (const x of ORDEN) if (await p.$(x)) { z = x; break; } if (!z) { console.log("막힌 의심:", await p.evaluate(() => document.querySelector("[data-duda],#avisos .nota,.fila.abierta")?.innerText)); if (process.env.VER) await p.screenshot({ path: process.env.VER, fullPage: true }); return false; } } else z = "#b-guardar";
    if (z !== "#b-guardar") await toca(z); else { await p.evaluate((x) => { const b = document.getElementById("b-guardar"); if (b.dataset.paso === x) b.click(); }, paso); await toca(null); } if (antes) await antes(z); await p.waitForTimeout(z === "#b-guardar" ? 450 : 20);
  }
  console.log("120번 눌러도 안 끝남"); if (process.env.VER) await p.screenshot({ path: process.env.VER, fullPage: true }); return false;
};
