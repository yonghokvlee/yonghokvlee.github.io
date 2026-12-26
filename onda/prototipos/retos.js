// Doce retos cortos, uno por animal: el mismo principio de su truco, pero ahora le toca a la persona. Cada uno pide algo distinto con la mano.
// Reciben (E, n, L, X, r): n es la dificultad de 0 a 2 y r el ritmo (1 normal, menos es más rápido). Devuelven { bien, ms, tarde? }.
import { cara, patas } from "./cara.js"; import * as Son from "./sfx.js"; import { azar, revuelve, vib, A, MAZO } from "./escena.js"; import { carta } from "./figuras.js"; import { COSAS } from "./txt-cosas.js"; import { flecha } from "./cham.js";
const rango = (a, b) => Array.from({ length: b - a }, (_, i) => a + i), entre = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), prueba = new URLSearchParams(location.search).has("prueba");
const sol = v => { if (prueba) window.__sol = v; }, mesa = (E, i, h, c = "") => { E.z.className = `z tela reto ${c}`; E.z.innerHTML = `${patas(i)}${h}`; };
// Un turno con reloj: arma pone los dedos a trabajar y llama a fin cuando ya hay respuesta.
function turno(E, s, arma) {
  return new Promise(ok => {
    const z = E.z, t0 = performance.now(); let hecho = false; z.insertAdjacentHTML("afterbegin", E.lento ? "" : `<i class="reloj" style="animation-duration:${s}s"></i>`); A.dataset.ya = "1";
    const fin = (bien, x = {}) => { if (hecho) return; hecho = true; clearTimeout(id); if (z.isConnected) { z.querySelector(".reloj")?.remove(); z.onpointerdown = A.onpointerdown = A.onpointermove = A.onpointerup = A.onpointercancel = null; A.dataset.ya = ""; } ok({ bien, ms: performance.now() - t0, ...x }); }, id = E.lento ? 0 : setTimeout(() => fin(false, { tarde: 1 }), s * 1000);
    arma(fin);
  }).then(r => E.espera(0).then(() => r));
}
const toca = (E, sel, f) => { E.z.onpointerdown = e => { const x = e.target.closest(sel); if (x && !x.disabled) { Son.papel(); vib(12); f(x); } }; };
const pasa = (E, ms, r = 1) => E.espera(E.lento ? Math.max(ms, 1500) : ms * r);

/* 0 rata: da vueltas de casilla en casilla; hay que pararla justo en el queso. */
const QUESO = `<svg viewBox="0 0 60 60" aria-hidden="true"><path fill="#F6C445" d="M4 36L40 10 56 28 56 50 4 50Z"/><path fill="#FFE08A" d="M4 36L40 10 56 28Z"/><path fill="#C77A00" d="M16 40L23 38 24 45 17 46ZM36 38L46 36 47 44 38 46ZM36 20L42 19 43 25 37 25Z"/></svg>`;
async function rata(E, n, L, X, r) {
  const N = 12, lugar = [[1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [5, 2], [5, 3], [4, 3], [3, 3], [2, 3], [1, 3], [1, 2]]; let q = entre(4, 9), k = 0, vuelta = 0, u = 0;
  mesa(E, 0, `<div class="pista">${lugar.map(([x, y]) => `<span style="grid-area:${y}/${x}"></span>`).join("")}<div class="corre">${cara(0)}</div></div>`); const s = E.z.querySelectorAll(".pista span"), c = E.z.querySelector(".corre"), va = i => { c.style.gridArea = `${lugar[i][1]}/${lugar[i][0]}`; }; s[q].innerHTML = QUESO; va(0); await pasa(E, 700);
  const R = await turno(E, 99, fin => {
    A.onpointerdown = e => { if (e.target.closest("[data-casa]")) return; const ok = k === q || k === (q + 1) % N && performance.now() - u < 120; if (ok) va(q); fin(ok, { vuelta, raro: Math.min((k - q + N) % N, (q - k + N) % N) > 1 }); };
    (async () => { const paso = [380, 300, 235][n] * r; while (A.dataset.ya) { await E.espera(E.lento ? k === q ? 7000 : 500 : paso); if (!A.dataset.ya) return; k = (k + 1) % N; u = performance.now(); if (!k) { vuelta++; if (vuelta > 2) return fin(false, { tarde: 1 }); if (n > 1) { s[q].innerHTML = ""; q = entre(3, 10); s[q].innerHTML = QUESO; } } va(k); sol(k === q); Son.tambor(k === q); } })().catch(() => {});
  }); s[q].classList.add(R.bien ? "bien" : "era"); R.ms = R.vuelta ? 9e3 : 1; return R;
}
/* 1 buey: piensa una palabra y dice en qué farol está, dos veces. Solo una palabra estaba en los dos. */
async function buey(E, n, L, X, r) {
  const m = [2, 3, 4][n], l = revuelve(COSAS).slice(0, m * 3), S = l.slice(0, m), otras = revuelve(l.slice(m)), meta = S[0], pinta = (F, v) => mesa(E, 1, `<div class="fas">${F.map((x, i) => `<div class="fa f${i}${i === v ? " elegido" : " apaga"}"><i></i>${x.map(k => `<span data-k="${k}">${X[k][0]}</span>`).join("")}<i></i></div>`).join("")}</div>`, "alta");
  const v1 = entre(0, 2), F1 = [otras.slice(0, m), otras.slice(m)]; F1.splice(v1, 0, revuelve(S)); if (!n) { pinta(F1, -1); await pasa(E, 1500); } pinta(F1, v1); E.di(L.primero); await pasa(E, [2600, 3300, 4200][n], r); if (E.lento) await E.espera(6000);
  const resto = revuelve([...S.slice(1), ...otras.slice(m - 1)]), v2 = entre(0, 2), F2 = [resto.slice(0, m), resto.slice(m)]; F2.splice(v2, 0, revuelve([meta, ...otras.slice(0, m - 1)])); pinta(F2, v2); Son.aire(); E.di(L.luego); sol(`[data-k="${meta}"]`);
  let x; const R = await turno(E, [8, 8, 9][n] * r, fin => toca(E, ".elegido span", y => { x = y; fin(y.dataset.k === meta); })); x?.classList.add("tocada"); E.z.querySelector(`[data-k="${meta}"]`).classList.add("esa"); return R;
}
/* 2 tigre: todas las cartas se voltean y vuelven; una ya no es la misma. */
async function tigre(E, n, L, X, r) {
  const N = [3, 4, 6][n], F = ["flor", "luna", "pez", "hoja"], C = revuelve(rango(1, 13)), l = rango(0, N).map(i => [C[i], azar(F), entre(0, 3)]), q = entre(0, N - 1), nueva = [C[N], azar(F.filter(f => f !== l[q][1])), azar([0, 1, 2, 3].filter(c => c !== l[q][2]))];
  mesa(E, 2, `<div class="cartas k${N}">${l.map((x, i) => `<span class="vol" data-i="${i}"><i></i>${carta(x)}</span>`).join("")}</div>`); E.di(L.mira); await pasa(E, [2300, 2800, 3800][n], r); if (E.lento) await E.espera(6000); const c = E.z.querySelector(".cartas"); c.classList.add("tapa2"); Son.papel(); E.pose("pillo"); await pasa(E, 750); const v = c.children[q]; v.querySelector(".nai").outerHTML = carta(nueva); await E.espera(60); c.classList.remove("tapa2"); Son.papel(); E.di(L.pide[2]); sol(`.vol[data-i="${q}"]`);
  const R = await turno(E, [6, 6, 7][n] * r, fin => toca(E, ".vol", y => fin(+y.dataset.i === q))); v.classList.add("esa"); return R;
}
/* 3 conejo: tres vasos y una zanahoria. */
const VASO = `<svg viewBox="0 0 100 110" aria-hidden="true"><path fill="#16181A" opacity=".2" d="M18 14L82 14 98 110H8Z" transform="translate(4 3)"/><path fill="#fff" d="M20 6L80 6 96 106H4Z"/><path fill="#E8302A" d="M15 34L85 34 89 60H11Z"/><path fill="#F6C445" d="M9 70L91 70 93 80H7Z"/><path fill="#16181A" opacity=".1" d="M58 6L80 6 96 106H66Z"/></svg>`, ZANA = `<svg viewBox="0 0 60 60" aria-hidden="true"><path fill="#1B8A5A" d="M30 20L18 4 28 8 31 0 35 8 46 5 34 20Z"/><path fill="#F07F3C" d="M18 20L30 15 42 20 40 38 30 60 20 38Z"/><path fill="#A8470F" d="M19 28H28V31H20ZM32 36H40V39H32Z"/></svg>`;
async function conejo(E, n, L, X, r) {
  const N = [3, 3, 4][n], lug = rango(0, N), ms = E.lento ? 1300 : [400, 290, 250][n] * r; let q = entre(0, N - 1);
  mesa(E, 3, `<div class="vasos" style="--n:${N}">${lug.map(i => `<button class="vaso" data-i="${i}" style="--p:${i}"><i></i>${VASO}</button>`).join("")}</div>`); const v = [...E.z.querySelectorAll(".vaso")], b = v[q]; b.querySelector("i").innerHTML = ZANA; v.forEach(x => x.style.setProperty("--t", ms + "ms")); await E.espera(250); b.classList.add("sube1"); E.di(L.pide[3]); await pasa(E, 1000); b.classList.remove("sube1"); await pasa(E, 350);
  for (let k = 0; k < [4, 6, 7][n]; k++) { const [x, y] = revuelve(lug), a = v.find(w => +w.style.getPropertyValue("--p") === x), c = v.find(w => +w.style.getPropertyValue("--p") === y); a.classList.add("de"); c.classList.add("tr"); a.style.setProperty("--p", y); c.style.setProperty("--p", x); Son.aire(); await E.espera(ms + 50); a.classList.remove("de"); c.classList.remove("tr"); }
  sol(`.vaso[data-i="${q}"]`); let y; const R = await turno(E, 5 * r, fin => toca(E, ".vaso", w => { y = w; fin(w === b); })); y?.classList.add("sube1"); await E.espera(250); b.classList.add("sube1"); return R;
}
/* 4 dragón: de dos frases, cuál le queda a casi cualquiera. */
const mazoP = [];
async function dragon(E, n, L, X, r, T, S) {
  const N = [2, 3, 3][n], P = S.dragon.pares[n], l = rango(0, N).map(() => { if (!(mazoP[n] = mazoP[n] ?? []).length) mazoP[n] = revuelve(rango(0, P.length)); return P[mazoP[n].pop()]; }); let k = 0, x;
  mesa(E, 4, `<div class="puntos">${"<i></i>".repeat(N)}</div><div class="dosf"></div>`, "bajo"); const c = E.z.querySelector(".dosf"), otra = () => { c.innerHTML = revuelve([0, 1]).map(v => `<button data-v="${v}">${l[k][v]}</button>`).join(""); E.z.querySelectorAll(".puntos i").forEach((y, i) => y.classList.toggle("on", i < k)); sol('.dosf [data-v="0"]'); }; E.di(L.pide[4]); await pasa(E, n ? 700 : 1300); otra();
  const R = await turno(E, [11, 14, 14][n] * r, fin => toca(E, ".dosf button", y => { if (y.dataset.v !== "0") { x = y; return fin(false, { raro: n > 1 }); } if (++k === N) return fin(true); otra(); })); x?.classList.add("mala"); if (!R.bien) c.querySelector('[data-v="0"]').classList.add("esa"); return R;
}
/* 5 serpiente: asoma por los hoyos y hay que darle con el mazo; los demás solo pasaban por ahí. */
async function serpiente(E, n, L, X, r) {
  const N = [4, 5, 6][n]; let k = 0, suma = 0, sale = 0, sig = null; mesa(E, 5, `<div class="puntos">${"<i></i>".repeat(N)}</div><div class="hoyos">${rango(0, 6).map(i => `<button data-h="${i}"><i></i></button>`).join("")}</div>`, "bajo"); const h = [...E.z.querySelectorAll(".hoyos button")]; E.di(L.pide[5]); await pasa(E, n ? 900 : 1600);
  const R = await turno(E, [8, 8.5, 9][n] * r, fin => {
    toca(E, ".hoyos button", x => { const q = x.dataset.q; if (!q || x.classList.contains("dado")) return; x.classList.add("dado"); x.insertAdjacentHTML("beforeend", MAZO); Son.pio(); if (q !== "5") return fin(false, { raro: 1 }); suma += performance.now() - sale; E.z.querySelectorAll(".puntos i")[k++].classList.add("on"); if (k === N) return fin(true); sig?.(); });
    (async () => { let u = -1; while (A.dataset.ya) { const i = azar(rango(0, 6).filter(x => x !== u)), q = n && Math.random() < [0, .3, .38][n] ? azar([3, 1, 8]) : 5, b = h[i]; u = i; b.dataset.q = q; b.querySelector("i").innerHTML = cara(q, q === 5 ? "pillo" : ""); b.classList.add("asoma"); sale = performance.now(); sol(q === 5 ? `[data-h="${i}"]` : null); if (q === 5 && A.dataset.ya) Son.tambor(false); await Promise.race([E.espera(E.lento ? 9000 : [1050, 850, 720][n] * r), new Promise(z => { sig = z; })]); if (b.classList.contains("dado")) await E.espera(240); if (!A.dataset.ya) return; b.classList.remove("asoma"); delete b.dataset.q; sol(null); await E.espera(170); b.classList.remove("dado"); b.querySelector(".mazo")?.remove(); await E.espera(entre(60, 260) * r); } })().catch(() => {});
  }); return { ...R, ms: k ? suma / k : 9e3, ...(R.bien ? {} : { tarde: 0, dice: R.raro ? null : L.tarde }) };
}
/* 6 caballo: una carrera sobre piedras de dos colores. El que pisa mal se tropieza y el caballo no espera. */
const ZAPATO = `<svg viewBox="0 0 80 50" aria-hidden="true"><path fill="#fff" d="M4 40L6 46H72L77 38 74 34H4Z"/><path fill="#E8302A" d="M6 6L24 4 32 16 52 22 72 28 76 36H4Z"/><path fill="#F6C445" d="M32 16L40 18 34 27 27 23ZM45 20L53 22 47 31 40 28Z"/></svg>`, META = `<svg viewBox="0 0 30 60" aria-hidden="true"><path fill="#16181A" d="M4 0H8V60H4Z"/><path fill="#fff" d="M8 2H30V24H8Z"/><path fill="#16181A" d="M8 2H15V9H8ZM22 2H30V9H22ZM15 9H22V16H15ZM8 16H15V24H8ZM22 16H30V24H22Z"/></svg>`;
async function caballo(E, n, L, X, r) {
  const N = [10, 13, 16][n], s = [5.4, 5.6, 5.8][n] * r, p = [entre(0, 1)]; while (p.length < N) p.push(n && Math.random() < [0, .25, .4][n] && p.at(-1) !== p.at(-2) ? p.at(-1) : 1 - p.at(-1)); let k = 0, caidas = 0, cae = false;
  mesa(E, 6, `<div class="carril"><i>${cara(6)}</i>${META}</div><div class="carril yo2"><i>${ZAPATO}</i>${META}</div><div class="fila2"></div><div class="pies"><button data-c="0" aria-label="●"></button><button data-c="1" aria-label="■"></button></div>`, "bajo"); const [el, yo] = E.z.querySelectorAll(".carril i"), f = E.z.querySelector(".fila2"), pinta = () => { f.innerHTML = p.slice(k, k + 5).map(c => `<b class="c${c}"></b>`).join(""); yo.style.setProperty("--x", k / N); sol(`.pies [data-c="${p[k]}"]`); };
  pinta(); E.di(L.pide[6]); await pasa(E, n ? 900 : 1700); el.style.transition = `left ${E.lento ? 60 : s}s linear`; el.classList.add("trota");
  const R = await turno(E, s, fin => { el.style.setProperty("--x", 1); toca(E, ".pies button", x => { if (cae) return; if (+x.dataset.c !== p[k]) { caidas++; cae = true; E.z.classList.add("cae2"); Son.burla(); setTimeout(() => { cae = false; E.z.classList.remove("cae2"); }, 480); return; } k++; Son.tambor(k % 2); pinta(); if (k === N) fin(true); }); });
  if (!R.bien) Object.assign(R, { tarde: 0, raro: caidas > 1, dice: L.llegue }); else { const x = getComputedStyle(el).left; el.style.transition = "none"; el.style.left = x; } el.classList.remove("trota"); return R;
}
/* 7 cabra: la tinta manda, no la palabra. */
async function cabra(E, n, L, X, r, T) {
  const color = ["#E8302A", "#1F7FC4", "#1B8A5A", "#F6B800"], N = [4, 5, 7][n]; let c = -1, k = 0; const otra = () => { c = azar([0, 1, 2, 3].filter(x => x !== c)); const w = Math.random() < .25 ? c : azar([0, 1, 2, 3].filter(x => x !== c)); E.z.querySelector(".tinta").innerHTML = `<b style="color:${color[c]}">${T[7].colores[w]}</b><small>${rango(0, N).map(i => `<i class="${i < k ? "on" : ""}"></i>`).join("")}</small>`; sol(`[data-c="${c}"]`); };
  mesa(E, 7, `<div class="tinta"></div><div class="botes">${revuelve([0, 1, 2, 3]).map(i => `<button data-c="${i}" style="background:${color[i]}" aria-label="${T[7].colores[i]}"></button>`).join("")}</div>`); E.di(L.pide[7]); otra(); await pasa(E, 500);
  const R = await turno(E, [7, 7, 8][n] * r, fin => toca(E, ".botes button", x => { if (+x.dataset.c !== c) { E.z.querySelector(`[data-c="${c}"]`).classList.add("esa"); return fin(false); } if (++k === N) return fin(true); otra(); })); return R;
}
/* 8 mono: ahora es uno quien lo lee a él. Mira para un lado antes de voltear; primero dice la verdad, después al revés y al final depende de la cara. */
async function mono(E, n, L, X, r) {
  const N = [2, 2, 3][n], cara2 = revuelve([true, false, Math.random() < .5]); let k = 0, suma = 0, bien = true, tarde = 0; mesa(E, 8, `<div class="lados">${flecha("i")}<div class="puntos">${"<i></i>".repeat(N)}</div>${flecha("d")}</div>`); E.pose(""); E.di(L.pide[8]); if (!n) await pasa(E, 900); E.di(L.ojo[n]); await pasa(E, [1300, 1500, 1800][n], r); if (E.lento) await E.espera(2500);
  while (bien && k < N) {
    const mira = azar([-1, 1]), miente = n === 2 && cara2[k], va = n === 1 || miente ? -mira : mira; E.pose(miente ? "pillo" : ""); E.gira(0); await E.espera(260 * r); Son.tambor(false); E.gira(mira * .75); await pasa(E, [620, 560, 640][n], r); if (E.lento) await E.espera(4000); if (!E.lento) E.gira(0); Son.tambor(true); E.di(L.lado); sol(`.fl.${va > 0 ? "d" : "i"}`);
    const R = await turno(E, [2.6, 2.2, 2][n] * r, fin => toca(E, ".fl", x => { x.classList.add("va"); fin(x.classList.contains("d") === va > 0); })); suma += R.ms; bien = R.bien; tarde = R.tarde; sol(null); E.gira(va); E.z.querySelectorAll(".puntos i")[k].classList.add(bien ? "on" : "mal"); if (bien) k++; await E.espera(bien ? 420 : 300); E.z.querySelectorAll(".fl").forEach(x => x.classList.remove("va"));
  }
  E.gira(0); return { bien, ms: suma / Math.max(1, k + !bien), tarde, raro: !bien && !k };
}
/* 9 gallo: mantener el dedo y soltar solo con el canto de verdad. */
async function gallo(E, n, L, X, r) {
  mesa(E, 9, `<div class="alba"><i class="astro"></i><button class="posa"><b>${L.pon}</b></button></div>`); E.di(L.pide[9]); sol("gallo"); let canto = 0;
  return turno(E, 99, fin => {
    let puesto = false; const caja = E.z.querySelector(".alba");
    A.onpointerdown = e => { if (puesto || !e.target.closest(".posa")) return; puesto = true; caja.classList.add("va"); vib(12); (async () => { await E.espera(E.lento ? 1000 : entre(900, 1700)); for (const f of revuelve(L.falso).slice(0, E.lento ? 1 : n + 1)) { if (!A.dataset.ya) return; E.di(f); E.pose("late"); Son.burla(); await E.espera(entre(750, 1300) * r); } if (!A.dataset.ya) return; E.di(L.canta); E.pose("golpe rie"); caja.classList.add("dia1"); Son.triunfo(true); canto = performance.now(); A.dataset.canto = "1"; await E.espera(E.lento ? 20000 : [1100, 900, 750][n]); fin(false, { tarde: 1 }); })().catch(() => {}); };
    A.onpointerup = A.onpointercancel = () => { if (!puesto) return; A.dataset.canto = ""; fin(!!canto); };
  }).then(R => { R.ms = canto ? performance.now() - canto : 0; return R; });
}
/* 10 perro: el hueso está enterrado; el perro dice frío o caliente mientras uno arrastra el dedo. */
const HUESO = `<svg viewBox="0 0 90 44" aria-hidden="true"><path fill="#fff" stroke="#16181A" stroke-width="3" stroke-linejoin="round" d="M18 14L10 4 20 2 28 14 62 14 70 2 80 4 78 14 88 18 84 28 72 30 62 30 28 30 20 42 10 40 14 30 3 26 4 16Z"/></svg>`;
async function perro(E, n, L, X, r) {
  mesa(E, 10, `<div class="tierra"><i class="pasto"></i></div>`); const t = E.z.querySelector(".tierra"), b = t.getBoundingClientRect(), hx = entre(50, b.width - 50), hy = entre(50, b.height - 40), R0 = [50, 42, 36][n], cal = d => d < R0 ? 3 : d < R0 * 2.1 ? 2 : d < R0 * 3.6 ? 1 : 0; E.di(L.pide[10]); let ult = -1, largo = 0, u = null; sol([b.left + hx, b.top + hy]);
  const mide = e => { const x = e.clientX - b.left, y = e.clientY - b.top; return [x, y, Math.hypot(x - hx, y - hy)]; };
  const R = await turno(E, [9, 8, 7][n] * r, fin => {
    const mueve = e => { const [x, y, d] = mide(e), c = cal(d); if (u) largo += Math.hypot(x - u[0], y - u[1]); if (!u || Math.hypot(x - u[2], y - u[3]) > 17) { t.insertAdjacentHTML("beforeend", `<i class="huella h${c}" style="left:${x}px;top:${y}px"></i>`); u = [x, y, x, y]; } else { u[0] = x; u[1] = y; } if (c !== ult) { ult = c; E.di([L.frio, L.tibio, L.caliente, L.ahi][c]); Son.nota(c); E.pose(["td", "", "late", "late rie"][c]); } };
    A.onpointerdown = e => { if (e.target.closest(".tierra")) { u = null; largo = 0; ult = -1; mueve(e); } }; A.onpointermove = e => { if (u) mueve(e); }; A.onpointerup = e => { if (!u) return; const [, , d] = mide(e); u = null; if (d < R0 * 1.15) fin(true); else if (n && largo > 24) fin(false); }; A.onpointercancel = () => { u = null; };
  }); t.insertAdjacentHTML("beforeend", `<span class="hueso" style="left:${hx}px;top:${hy}px">${HUESO}</span>`); return R;
}
/* 11 cerdo: entran monedas a la olla, salen otras. ¿Cuántas quedaron? */
const MON = `<svg viewBox="0 0 40 40" aria-hidden="true"><path fill="#C77A00" d="M12 2H28L38 12V28L28 38H12L2 28V12Z"/><path fill="#F6C445" d="M13 5H27L35 13V27L27 35H13L5 27V13Z"/><path fill="#7A4A00" d="M15 15H25V25H15Z"/></svg>`, OLLA = `<svg viewBox="0 0 200 130" aria-hidden="true"><path fill="#16181A" opacity=".25" d="M14 28H190L200 80 170 130H36L6 80Z"/><path fill="#6B2D1C" d="M10 22H190L196 76 166 126H34L4 76Z"/><path fill="#8A3E28" d="M10 22H120L128 76 110 126H34L4 76Z"/><path fill="#4A1C10" d="M0 6H200V26H0Z"/><path fill="#F6C445" d="M4 60H196L196 72H4Z"/></svg>`;
async function cerdo(E, n, L, X, r) {
  const ent = entre(...[[4, 6], [5, 7], [6, 8]][n]), sal = [0, entre(1, 2), entre(2, 3)][n], total = ent - sal, ms = [430, 350, 280][n];
  mesa(E, 11, `<div class="olla">${OLLA}<div class="caen"></div></div><div class="cuantas"></div>`); const c = E.z.querySelector(".caen"), suelta = cl => { c.insertAdjacentHTML("beforeend", `<i class="${cl}" style="left:${entre(28, 64)}%">${MON}</i>`); Son.nota(cl === "ent" ? 2 : 0); }; E.di(L.cuenta); await pasa(E, 900);
  for (let i = 0; i < ent; i++) { suelta("ent"); await E.espera(E.lento ? 1200 : ms * r * (.75 + Math.random() * .6)); } if (sal) { E.di(L.sale); await pasa(E, 800); for (let i = 0; i < sal; i++) { suelta("sal"); await E.espera(E.lento ? 1200 : ms * 1.25 * r); } } await E.espera(500);
  const op = new Set([total]); while (op.size < 3) { const x = total + azar([-2, -1, 1, 2]); if (x > 0) op.add(x); } E.di(L.pide[11]); const q = E.z.querySelector(".cuantas"); q.innerHTML = [...op].sort((a, b) => a - b).map(x => `<button data-v="${x}">${x}</button>`).join(""); sol(`.cuantas [data-v="${total}"]`);
  const R = await turno(E, 5 * r, fin => toca(E, ".cuantas button", x => fin(+x.dataset.v === total))); q.querySelector(`[data-v="${total}"]`).classList.add("esa"); return R;
}
export const RETO = [rata, buey, tigre, conejo, dragon, serpiente, caballo, cabra, mono, gallo, perro, cerdo];
// Desde cuántos segundos se considera que la persona lo pensó.
export const PAUSA = [2, 4, 2.5, 1.3, 7, .55, 3.8, 5, .8, .55, 4, 1.8];
