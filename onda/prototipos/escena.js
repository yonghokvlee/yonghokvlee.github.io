// Lo que comparten todos los trucos: el cuadro, los colores, la cara, los botones y las pausas.
import { cara } from "./cara.js"; import * as Son from "./sfx.js";
export const A = document.getElementById("a"), $ = s => A.querySelector(s), azar = l => l[Math.floor(Math.random() * l.length)];
export const revuelve = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), vib = p => { try { navigator.vibrate?.(p); } catch {} };
export const FUERA = Symbol("cambió de pantalla"); let turno = 0; const lento = new URLSearchParams(location.search).has("lento");
// Por animal: [fondo, sol, cerro lejano, cerro cercano]
export const COL = [["#F6B62E", "#FFE08A", "#E79A1F", "#B4680F"], ["#1F9E8F", "#F6C445", "#17857A", "#0F6B64"], ["#2748A0", "#F6C445", "#1F3A86", "#182E6E"], ["#E5437A", "#FFD0DC", "#CB2F66", "#A92455"], ["#7A2E8E", "#F6C445", "#652377", "#4C185B"], ["#E8502F", "#FFD67A", "#CC3E22", "#A02D16"], ["#17766A", "#FFE08A", "#126157", "#0C4A43"], ["#F07F3C", "#FFE3B0", "#D9672A", "#A8470F"], ["#5B3E99", "#F6C445", "#4B3184", "#3B256C"], ["#2F7DC9", "#FFE08A", "#2567AB", "#1C528B"], ["#C93A66", "#F6C445", "#AE2B55", "#8B1D42"], ["#2E9A5B", "#FFD0DC", "#237F49", "#19663A"]];
// Cielo de cada animal: [x, y y radio del sol o la luna, qué hay en el paisaje]
const CIELO = [[300, 190, 78, "tejado"], [195, 430, 230, ""], [195, 300, 172, ""], [92, 180, 60, "pinos"], [195, 300, 150, "olas"], [330, 250, 120, "bambu"], [195, 470, 200, "pinos"], [80, 220, 96, "tejado"], [320, 170, 62, "bambu"], [195, 520, 250, "tejado"], [70, 190, 84, "pinos"], [195, 330, 130, "olas"]];
// Tejas coreanas, pinos, bambú y olas, en el mismo papel recortado de los cerros.
const PAISAJE = {
  tejado: (a, b) => `<path fill="${b}" d="M-20 470L6 452 60 438 195 428 330 438 384 452 410 470 392 474 360 470V640H30V470L-2 474Z"/><path fill="${a}" d="M70 438L84 408 195 398 306 408 320 438 195 428Z"/>${[60, 105, 150, 195, 240, 285, 330].map(x => `<path fill="#fff" opacity=".12" d="M${x - 3} 432H${x + 3}V470H${x - 3}Z"/>`).join("")}`,
  pinos: (a, b) => [[24, 330, 1.25], [352, 370, 1], [90, 430, .7]].map(([x, y, e]) => `<g transform="translate(${x} ${y}) scale(${e})"><path fill="#4A2A1C" d="M-6 40L4 38 10 260H-14Z"/><path fill="${b}" d="M-62 58L-30 30 4 24 40 34 66 60 20 66-24 66ZM-44 26L-18 0 10-8 34 4 50 28 6 32ZM-74 104L-40 78 6 74 50 82 78 108 18 114-30 114Z"/></g>`).join(""),
  bambu: (a, b) => [[14, 60], [44, 130], [350, 90], [380, 30]].map(([x, y]) => `<path fill="${b}" d="M${x - 7} ${y}H${x + 7}V700H${x - 7}Z"/>${[0, 1, 2, 3, 4].map(k => `<path fill="${a}" d="M${x - 9} ${y + 60 + k * 96}H${x + 9}V${y + 66 + k * 96}H${x - 9}Z"/>`).join("")}<path fill="${b}" d="M${x} ${y + 60}L${x + 46} ${y + 28} ${x + 62} ${y + 36} ${x + 20} ${y + 66}ZM${x} ${y + 156}L${x - 44} ${y + 120} ${x - 58} ${y + 130} ${x - 18} ${y + 164}Z"/>`).join(""),
  olas: (a, b) => [0, 1, 2].map(f => Array.from({ length: 8 }, (_, k) => { const x = k * 64 - 40 + f % 2 * 32, y = 470 + f * 34; return `<circle cx="${x}" cy="${y}" r="38" fill="${b}"/><circle cx="${x}" cy="${y}" r="27" fill="${a}"/><circle cx="${x}" cy="${y}" r="16" fill="${b}"/>`; }).join("")).join(""),
};
export const MAZO = `<svg class="mazo" viewBox="0 0 200 200" aria-hidden="true"><path fill="#16181A" opacity=".22" d="M86 80l14-10 92 116-16 12z"/><path fill="#fff" d="M84 74l14-10 92 116-16 12z"/><path fill="#D8D3C4" d="M90 82l7-5 88 107-8 6z"/><path fill="#E8302A" d="M20 74l74-58 34 42-74 58z"/><path fill="#16181A" opacity=".28" d="M36 62l9-7 34 42-9 7zM56 46l9-7 34 42-9 7zM76 30l9-7 34 42-9 7z"/><path fill="#F6C445" d="M12 72l12-10 40 50-12 10zM90 12l12-10 40 50-12 10z"/></svg>`;
export const fondo = r => { const [, sol, c1, c2] = COL[r], n = (k, a) => ((r * 37 + k * 53) % 17) / 17 * a, cerro = (y, k, c) => `<path fill="${c}" d="M-60 820V${y + n(k, 50)}L${50 + n(k + 1, 40)} ${y - 80 - n(k, 40)}L${120 + n(k + 2, 30)} ${y - 6}L${230 + n(k + 3, 40)} ${y - 120 - n(k + 1, 40)}L${330 + n(k, 20)} ${y - 20}L450 ${y - 90}V820Z"/>`, nube = (x, y, e) => `<path fill="#fff" opacity=".9" transform="translate(${x} ${y}) scale(${e})" d="M0 20L14 6 32 8 44-6 66-2 76 10 96 8 108 20Z"/>`; const [cx, cy, cr, que] = CIELO[r]; return `<svg class="fondo" viewBox="0 0 390 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="${cx}" cy="${cy}" r="${cr}" fill="${sol}"/>${cerro(560, 1, c1)}${que ? PAISAJE[que](c1, c2) : ""}${cerro(640, 4, c2)}<g class="nubes">${nube(-30 + n(2, 30), 190 + n(3, 40), .8)}${nube(306 + n(4, 20), 250 + n(5, 50), .95)}</g></svg>`; };
export function vista(h, i, c = "") { turno++; A.dataset.ya = ""; A.onpointerdown = A.onpointermove = A.onpointerup = A.onpointercancel = null; A.className = c; A.style.transition = ""; A.style.setProperty("--bg", COL[i][0]); A.style.setProperty("--ce", COL[i][3]); A.innerHTML = h; }
const CHI = [[-8, -66, 0], [30, -58, 14], [-40, -52, -18], [12, -84, 6], [-28, -80, -10], [46, -72, 22], [-6, -104, 2], [28, -98, 12]];
export const chichon = (k, n) => { const [x, y, r] = k?.querySelector(".puesto") ? [[-46, -50, -20], [48, -56, 22], [-62, -30, -34]][n % 3] : CHI[n % 8]; // Con algo puesto en la cabeza, los chichones salen a los lados.
  k?.querySelector(".cab").insertAdjacentHTML("beforeend", `<g class="cp" style="--z:.35"><g transform="translate(${x} ${y}) rotate(${r})"><g class="chi"><path fill="#D9583A" stroke="#fff" stroke-width="3" stroke-linejoin="round" d="M-17 6L-14-12-5-22 7-22 15-11 17 6Z"/><path fill="#F2A58C" d="M-8-8L-3-16 4-16 1-8Z"/></g></g></g>`); };
export function escena(i, arriba, cls = "") {
  vista(`${fondo(i)}${arriba}<div class="boca" id="b"></div><div class="esc" id="e">${cara(i, "entra")}${MAZO}</div><div class="z"></div><div class="ab"></div>`, i, cls);
  const t = turno, sigue = v => { if (t !== turno) throw FUERA; return v; }, K = () => $("#e .cara"), ab = $(".ab"), z = $(".z"); let golpes = 0;
  const E = {
    a: A, z, ab, lento,
    di: s => { const b = $("#b"); b.innerHTML = s; b.className = "boca"; void b.offsetWidth; b.className = "boca sube" + (s.length > (/[가-힣]/.test(s) ? 18 : 30) ? " larga" : ""); },
    espera: ms => new Promise(r => setTimeout(r, ms)).then(sigue),
    pose: c => { const k = K(); if (!k) return; k.setAttribute("class", "cara " + c); void k.getBoundingClientRect(); },
    gira: g => K()?.style.setProperty("--g", g), mira: g => K()?.style.setProperty("--mx", g),
    // Espera a que toquen uno de los botones y devuelve su número.
    botones: (l, c = "") => { ab.innerHTML = `<div class="bts ${c}">${l.map((x, n) => `<button class="${n ? "seg" : "go"}" data-n="${n}">${x}</button>`).join("")}</div>`; return E.toca(ab, "[data-n]").then(x => { ab.innerHTML = ""; return +x.dataset.n; }); },
    toca: (caja, sel) => new Promise(r => { const f = e => { const x = e.target.closest(sel); if (!x || !caja.contains(x) || x.disabled) return; caja.removeEventListener("click", f); Son.papel(); vib(12); r(x); }; caja.addEventListener("click", f); }).then(sigue),
    grande: h => { $("#e").insertAdjacentHTML("beforeend", `<span class="gran">${h}</span>`); },
    redoble: async () => { for (let n = 0; n < 3; n++) { Son.tambor(n === 2); E.pose("late"); await E.espera(330); } await E.espera(250); },
    golpe: async () => { const m = $(".mazo"); m.classList.remove("da"); void m.getBoundingClientRect(); m.classList.add("da"); await E.espera(125); E.pose("golpe aplasta"); Son.pio(); vib([30, 20, 60]); $("#e").classList.add("tiembla"); chichon(K(), golpes++); await E.espera(420); $("#e").classList.remove("tiembla"); },
  };
  return E;
}
