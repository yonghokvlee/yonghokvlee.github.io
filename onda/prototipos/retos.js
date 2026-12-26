// Doce retos cortos, uno por animal: el mismo principio de su truco, pero ahora le toca a la persona. Cada uno pide algo distinto con la mano.
// Reciben (E, n, L, X, r): n es la dificultad de 0 a 2 y r el ritmo (1 normal, menos es más rápido). Devuelven { bien, ms, tarde? }.
import { cara, patas } from "./cara.js"; import * as Son from "./sfx.js"; import { azar, revuelve, vib, A } from "./escena.js"; import { fig, carta, NOMBRES, TINTA } from "./figuras.js"; import { COSAS } from "./txt-cosas.js";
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
  const N = [3, 4, 6][n], F = ["flor", "luna", "pez", "hoja"], C = revuelve(rango(1, 13)), l = rango(0, N).map(i => [C[i], F[i % 4], (i + 1) % 4]), q = entre(0, N - 1), nueva = [C[N], azar(F.filter(f => f !== l[q][1])), azar([0, 1, 2, 3].filter(c => c !== l[q][2]))];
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
/* 4 dragón: tocar números hasta llegar justo a la suma. */
async function dragon(E, n, L, X, r) {
  const N = [6, 8, 8][n], k = [2, 3, 3][n]; let l, meta; do { l = revuelve(rango([1, 2, 4][n], [10, 11, 17][n])).slice(0, N); meta = l.slice(0, k).reduce((a, b) => a + b, 0); } while (l.includes(meta)); const m = revuelve(l);
  mesa(E, 4, `<div class="suma"><b>0</b><span>/ ${meta}</span></div><div class="cuadro c${N}">${m.map(x => `<button data-v="${x}">${x}</button>`).join("")}</div>`); E.di(L.pide[4].replace("{n}", meta)); sol(l.slice(0, k).map(x => `[data-v="${x}"]`)); let s = 0; const b = E.z.querySelector(".suma b");
  return turno(E, [9, 11, 12][n] * r, fin => toca(E, ".cuadro button", x => { const el = x.classList.toggle("el"); s += el ? +x.dataset.v : -x.dataset.v; b.textContent = s; Son.tambor(el); if (s === meta) fin(true); else if (s > meta) { b.classList.add("mal"); E.di(L.pasaste); fin(false); } }));
}
/* 5 serpiente: un nudo de serpientes; hay que seguir con el ojo la amarilla hasta la cola. */
async function serpiente(E, n, L, X, r) {
  const K = [3, 4, 4][n], filas = [2, 3, 4][n], W = 360, H = 190, x = p => W / K * (p + .5); let P = rango(0, K); const cam = [P]; for (let i = 0; i < filas; i++) { let Q; do Q = revuelve(P); while (Q.every((v, j) => v === P[j])); P = Q; cam.push(P); } const q = entre(0, K - 1), cosas = revuelve(NOMBRES).slice(0, K), h = H / filas;
  const via = s => cam.slice(1).map((l, f) => { const a = x(cam[f].indexOf(s)), b = x(l.indexOf(s)), y = f * h; return `C${a} ${y + h * .55} ${b} ${y + h * .45} ${b} ${y + h}`; }).join("");
  mesa(E, 5, `<svg class="nudo" viewBox="0 -22 ${W} ${H + 24}">${revuelve(rango(0, K)).map(s => { const d = `M${x(s)} 0${via(s)}`; return `<path class="v b" d="${d}"/><path class="v" data-q="${s}" d="${d}"/>`; }).join("")}${rango(0, K).map(s => `<g transform="translate(${x(s)} -4)"><path fill="${s === q ? "#F6C445" : "#7FA05A"}" stroke="#16181A" stroke-width="3" d="M-17 4L-13-13 0-18 13-13 17 4 8 15-8 15Z"/><path fill="#16181A" d="M-9-6H-4V0H-9ZM4-6H9V0H4Z"/></g>`).join("")}</svg><div class="cuatro n${K}">${rango(0, K).map(p => `<button data-q="${P[p]}">${fig(cosas[p], TINTA[p % 4])}</button>`).join("")}</div>`); E.di(L.pide[5]); sol(`.cuatro [data-q="${q}"]`);
  const R = await turno(E, [6, 7, 8][n] * r, fin => toca(E, ".cuatro button", y => fin(+y.dataset.q === q))); const c = E.z.querySelector(`path[data-q="${q}"]`); c.parentNode.querySelectorAll(".v").forEach(p => p !== c && (p.style.opacity = .25)); c.classList.add("oro"); E.z.querySelector(`.cuatro [data-q="${q}"]`).classList.add("esa"); return R;
}
/* 6 caballo: da pasos a oscuras; uno lo sigue de memoria. */
async function caballo(E, n, L, X, r) {
  const pasos = [], D = [[0, -1, 0], [0, 1, 180], [-1, 0, 270], [1, 0, 90]]; let p = entre(0, 8), u = null; const ini = p; while (pasos.length < [3, 4, 5][n]) { const d = azar(D), x = p % 3 + d[0], y = (p / 3 | 0) + d[1]; if (x < 0 || x > 2 || y < 0 || y > 2 || u && d[0] === -u[0] && d[1] === -u[1] && Math.random() < .8) continue; pasos.push(d); u = d; p = y * 3 + x; }
  const FL = g => `<svg viewBox="0 0 40 40" style="rotate:${g}deg" aria-hidden="true"><path fill="#F6C445" d="M20 2L38 20H27V38H13V20H2Z"/></svg>`; mesa(E, 6, `<div class="pasos2"></div><div class="patio sale">${rango(0, 9).map(i => `<span data-i="${i}">${i === ini ? cara(6) : ""}</span>`).join("")}</div>`); const s = E.z.querySelectorAll(".patio span"), t = E.z.querySelector(".pasos2"); E.di(L.pide[6]); await pasa(E, 1300); s[ini].innerHTML = ""; s[ini].classList.add("ini"); 
  for (const d of pasos) { t.innerHTML = (n && !E.lento ? "" : t.innerHTML) + FL(d[2]); if (n) s[ini].classList.remove("ini"); Son.tambor(true); await pasa(E, [750, 680, 580][n], r); if (n && !E.lento) { t.innerHTML = ""; await E.espera(90); } }
  sol(`.patio [data-i="${p}"]`); let x; const R = await turno(E, 5 * r, fin => toca(E, ".patio span", y => { x = y; fin(+y.dataset.i === p); })); if (x && !R.bien) x.classList.add("mala"); s[p].innerHTML = cara(6); s[p].classList.add("aqui"); return R;
}
/* 7 cabra: la tinta manda, no la palabra. */
async function cabra(E, n, L, X, r, T) {
  const color = ["#E8302A", "#1F7FC4", "#1B8A5A", "#F6B800"], N = [4, 5, 7][n]; let c = -1, k = 0; const otra = () => { c = azar([0, 1, 2, 3].filter(x => x !== c)); const w = Math.random() < .25 ? c : azar([0, 1, 2, 3].filter(x => x !== c)); E.z.querySelector(".tinta").innerHTML = `<b style="color:${color[c]}">${T[7].colores[w]}</b><small>${rango(0, N).map(i => `<i class="${i < k ? "on" : ""}"></i>`).join("")}</small>`; sol(`[data-c="${c}"]`); };
  mesa(E, 7, `<div class="tinta"></div><div class="botes">${revuelve([0, 1, 2, 3]).map(i => `<button data-c="${i}" style="background:${color[i]}" aria-label="${T[7].colores[i]}"></button>`).join("")}</div>`); E.di(L.pide[7]); otra(); await pasa(E, 500);
  const R = await turno(E, [7, 7, 8][n] * r, fin => toca(E, ".botes button", x => { if (+x.dataset.c !== c) { E.z.querySelector(`[data-c="${c}"]`).classList.add("esa"); return fin(false); } if (++k === N) return fin(true); otra(); })); return R;
}
/* 8 mono: se toca la cara y uno repite tocándole la cara a él. */
async function mono(E, n, L, X, r) {
  const N = [3, 4, 5][n], sec = []; while (sec.length < N) { const x = entre(0, 3); if (x !== sec.at(-1)) sec.push(x); }
  mesa(E, 8, `<div class="puntos">${sec.map(() => "<i></i>").join("")}</div>`, "baja"); E.pose(""); await E.espera(350); const e = E.a.querySelector("#e"), base = e.getBoundingClientRect(), cj = s => e.querySelector(s).getBoundingClientRect(), a = cj(".or.d"), b = cj(".or.i"), der = a.left > b.left ? a : b, iz = der === a ? b : a, k = cj(".cab"), T = Math.min(96, base.width * .25), cx = (iz.left + der.right) / 2, pos = [[iz.left + iz.width / 2, iz.top + iz.height / 2], [der.left + der.width / 2, der.top + der.height / 2], [cx, k.top + k.height * .2], [cx, k.top + k.height * .82]];
  e.querySelectorAll(".zona").forEach(x => x.remove()); e.insertAdjacentHTML("beforeend", pos.map(([x, y], i) => `<button class="zona" data-z="${i}" style="width:${T}px;height:${T}px;left:${x - base.left - T / 2}px;top:${y - base.top - T / 2}px"></button>`).join("")); const zs = e.querySelectorAll(".zona"), prende = i => { const z = zs[i]; z.classList.remove("on"); void z.offsetWidth; z.classList.add("on"); Son.nota(i); E.gira([-.6, .6, 0, 0][i]); };
  E.di(L.pide[8]); await pasa(E, 900); for (const i of sec) { prende(i); await pasa(E, [600, 500, 400][n], r); } E.gira(0); zs.forEach(z => z.classList.add("lista")); sol(sec.map(i => `[data-z="${i}"]`)); let j = 0; const p = E.z.querySelectorAll(".puntos i");
  const R = await turno(E, [6, 7, 8][n] * r, fin => { A.onpointerdown = ev => { const z = ev.target.closest(".zona"); if (!z) return; const i = +z.dataset.z; prende(i); vib(12); if (i !== sec[j]) { p[j].classList.add("mal"); return fin(false, { raro: j < 2 }); } p[j++].classList.add("on"); if (j === N) fin(true); }; }); E.gira(0); zs.forEach(z => z.remove()); return R;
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
export const PAUSA = [2, 4, 2.5, 1.3, 4.5, 3, 1.8, 5, 3, .55, 4, 1.8];
