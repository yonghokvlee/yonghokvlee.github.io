// El final: con los doce descubiertos, se les toma una foto juntos. Y alguien aprovecha para llevarse el martillo.
import { cara, PUESTO } from "./cara.js"; import * as Son from "./sfx.js"; import { A, $, azar, revuelve, FUERA, COL, MAZO, vista, escena, chichon, vib } from "./escena.js"; import TF from "./txt-foto.js";
// Atrás los altos, adelante los bajitos. Cada lugar va en por cientos del marco.
const FILAS = [[6, 4, 1, 5], [2, 7, 8, 11], [3, 9, 10, 0]], LUGAR = FILAS.flatMap((f, r) => f.map((i, c) => ({ i, x: c * 23 + [-1, 1, -1][r], y: [3, 31, 60][r] })));
const may = s => s[0].toUpperCase() + s.slice(1);
export function laFoto({ G, guarda, T, lang, pon, arriba, casa, cabeza, comparte, viste, lista }) {
  const t = () => TF[lang()], grupo = (l, cls = "") => `<div class="grupo ${cls}">${LUGAR.map(({ i, x, y }) => `<button data-${cls === "hogar" ? "s" : "g"}="${i}" style="left:${x}%;top:${y}%" aria-label="${T().animales[i]}">${i === l ? MAZO : ""}${cara(i)}</button>`).join("")}${l === undefined ? MAZO : ""}</div>`;
  async function final() {
    A.dataset.i = "f"; const E = escena(4, arriba()), prueba = new URLSearchParams(location.search).has("prueba");
    try {
      $("#e").innerHTML = grupo(); E.di(t().a); await E.botones([t().dale]); E.di(t().regla);
      const bs = [...A.querySelectorAll(".grupo button")], pone = (b, k) => { b.className = ["", "", "agacha", "brinca"][k] ?? ""; b.querySelector(".cara").setAttribute("class", `cara ${["duerme", "td", "", "rie"][k] ?? ""}`); b.querySelector(".cara").style.setProperty("--g", k === 1 ? 1.7 : 0); };
      let malos = [], corre = true, seguidas = 0; E.ab.innerHTML = `<div class="bts"><button class="go" data-tira>${t().dispara}</button></div>`;
      (async () => { while (corre) { const bien = seguidas > 1 && (seguidas > 3 || Math.random() < .45); malos.forEach(([b]) => pone(b)); malos = bien ? [] : revuelve(bs).slice(0, azar([1, 2, 3])).map(b => [b, azar([0, 1, 2, 3])]); malos.forEach(([b, k]) => pone(b, k)); seguidas = bien ? 0 : seguidas + 1; if (prueba) window.__bien = bien; await E.espera(E.lento ? 7000 : bien ? 1150 : 850); while (corre && A.dataset.pausa) await E.espera(80); } })().catch(() => {});
      for (;;) {
        await E.toca(E.ab, "[data-tira]"); A.dataset.pausa = "1"; A.insertAdjacentHTML("beforeend", `<div class="flash"></div>`); Son.papel(); vib(20); const m = malos[0]; if (!m) { corre = false; A.dataset.pausa = ""; break; }
        const g = $(".grupo"); g.classList.add("quieta2"); m[0].classList.add("fue"); Son.burla(); E.di(may(pon(t().mal[m[1]], { x: T().animales[m[0].dataset.g] }))); await E.espera(E.lento ? 4000 : 1700); m[0].classList.remove("fue"); g.classList.remove("quieta2"); $(".flash")?.remove(); A.dataset.pausa = "";
      }
      // En la foto buena, el martillo ya no está enfrente: lo tiene alguien de las filas de atrás.
      const l = azar([...FILAS[0], ...FILAS[1]]); E.ab.innerHTML = ""; $("#e").innerHTML = grupo(l, "quieta2"); Son.triunfo(true); E.di(t().bien); await E.espera(1700); E.di(t().mira); let halla = false; E.espera(E.lento ? 20000 : 7000).then(() => { if (!halla) { E.di(t().guia); $(".grupo").classList.remove("quieta2"); $(`.grupo [data-g="${l}"]`).classList.add("guino"); } }).catch(() => {});
      let en = null; $(".grupo").addEventListener("click", e => { const r = $(`.grupo [data-g="${l}"] .mazo`).getBoundingClientRect(); en = e.clientX > r.left - 8 && e.clientX < r.right + 8 && e.clientY > r.top - 8 && e.clientY < r.bottom + 8; }, true); // Vale tocar a quien lo tiene o el martillo mismo, aunque otro lo tape.
      for (;;) { let b = await E.toca($(".grupo"), "button"); if (en) b = $(`.grupo [data-g="${l}"]`); if (+b.dataset.g === l) { halla = true; $(".grupo").classList.remove("quieta2"); b.className = ""; b.querySelector(".cara").setAttribute("class", "cara asusta"); chichon(b.querySelector(".cara"), 0); Son.pio(); vib([30, 20, 60]); break; } E.di(azar(t().nada)); }
      E.di(t().halla); await E.espera(1700); G.foto = { l, dia: new Date().toLocaleDateString("sv") }; guarda(); Son.triunfo(true); album();
    } catch (e) { A.dataset.pausa = ""; if (e !== FUERA) throw e; }
  }
  // La foto ya tomada, para verla o mandarla.
  function album() { A.dataset.i = "f"; vista(`${arriba()}<div class="esc marco">${grupo(G.foto.l, "quieta2")}</div><div class="papel secreto fin retrato"><strong>${t().fin}</strong><p>${t().cuenta}</p></div><div class="ab"><div class="bts"><button class="go" ${lista() ? "data-noche" : "data-casa"}>${t().sigue}</button><button class="seg" data-mandafoto>${t().manda}</button></div></div>`, 4); A.querySelectorAll(".grupo button").forEach(b => { b.disabled = true; }); }
  // La misma foto como imagen, sin ningún dato de la persona.
  async function manda() {
    const W = 1080, H = 1230, c = document.createElement("canvas"), x = c.getContext("2d"), L = 960, X0 = 60, Y0 = 60, alto = 940; c.width = W; c.height = H; x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); x.save(); x.beginPath(); x.rect(X0, Y0, L, alto); x.clip();
    ["#1F9E8F", "#2F7DC9", "#E5437A", "#F07F3C", "#5B3E99"].forEach((k, n) => { x.fillStyle = k; x.fillRect(X0 + n * L / 5, Y0, L / 5 + 1, alto); }); const mz = new Image(); mz.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(MAZO.replace("<svg", `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"`)); await mz.decode();
    for (const { i, x: px, y } of LUGAR) { const a = X0 + px / 100 * L, b = Y0 + y / 100 * alto, w = L * .32; if (i === G.foto.l) { x.save(); x.translate(a + w * .8, b + w * .25); x.rotate(.45); x.drawImage(mz, -w * .37, -w * .37, w * .74, w * .74); x.restore(); } x.drawImage(await cabeza(i, ""), a, b, w, w * 285 / 260); }
    x.restore(); const letra = getComputedStyle($(".papel strong") ?? A).fontFamily; x.fillStyle = "#16181A"; x.textAlign = "center"; let z = 58; do x.font = `${z -= 2}px ${letra}`; while (x.measureText(t().fin).width > 960); x.fillText(t().fin, W / 2, 1100); x.font = `38px ${letra}`; x.fillStyle = "#C93227"; x.fillText("Doce Animales", W / 2, 1170); comparte(await new Promise(r => c.toBlob(r, "image/png")));
  }
  // Los atrapados: cada quien con lo que le pusieron. Tocar uno repite su confesión.
  function presos(orden, porque) {
    A.dataset.i = "r"; const P = G.presos ?? {}, n = Object.keys(P).length; for (const k in PUESTO) delete PUESTO[k]; for (const k in P) PUESTO[k] = P[k];
    vista(`${arriba()}<h1>${t().presos}: ${pon(t().van, { n })}</h1><p class="sub">${n === 12 ? t().todos : t().sub}</p><div class="doce">${orden.map(i => `<button ${i in P ? `data-preso="${i}"` : "disabled"} class="${i in P ? "" : "no"}" style="background:${i in P ? COL[i][0] : "#ffffff14"}">${cara(i, i in P ? "asusta" : "")}${G.dorados?.includes(i) ? `<u></u>` : ""}<em>${i in P ? T().animales[i].replace(/^(el|la|the) /, "") : t().libre}</em></button>`).join("")}</div><button class="go" data-casa>${T().ui.todos}</button>`, 2, "lista"); viste();
    A.querySelectorAll("[data-preso]").forEach(b => b.addEventListener("click", () => { $(".aviso")?.remove(); A.insertAdjacentHTML("beforeend", `<div class="aviso"><p></p></div>`); const v = $(".aviso"); v.firstChild.textContent = porque()[b.dataset.preso]; setTimeout(() => v.remove(), 3500); }));
  }
  return { grupo, final, album, manda, presos, t };
}
