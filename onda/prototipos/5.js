import { cara, patas } from "./cara.js"; import * as Son from "./sfx.js"; import { adivina, mania } from "./mente.js"; import TJ from "./txt-cham.js"; import TB from "./txt-cosas.js"; import { COSAS } from "./txt-cosas.js"; import TC from "./txt-cumple.js";
const A = document.getElementById("a"), $ = s => A.querySelector(s), espera = ms => new Promise(r => setTimeout(r, ms)), azar = l => l[Math.floor(Math.random() * l.length)];
const idioma = navigator.language.slice(0, 2); let lang = new URLSearchParams(location.search).get("l") || (["ko", "en"].includes(idioma) ? idioma : "es");
const T = () => TJ[lang], pon = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? ""), vib = p => { try { navigator.vibrate?.(p); } catch {} };
// Un color fuerte por rival: [fondo, sol, cerro lejano, cerro cercano, letra]
const COL = [["#F6B62E", "#FFE08A", "#E79A1F", "#C97A18", 0], ["#1F9E8F", "#F6C445", "#17857A", "#0F6B64", 1], ["#2748A0", "#F6C445", "#1F3A86", "#182E6E", 1], ["#E5437A", "#FFD0DC", "#CB2F66", "#A92455", 1], ["#F6B62E", "#E8502F", "#E79A1F", "#C97A18", 0], ["#E8502F", "#FFD67A", "#CC3E22", "#A93019", 1], ["#1F9E8F", "#FFE08A", "#17857A", "#0F6B64", 1], ["#F07F3C", "#FFE3B0", "#D9672A", "#B9521D", 0], ["#5B3E99", "#F6C445", "#4B3184", "#3B256C", 1], ["#2F7DC9", "#FFE08A", "#2567AB", "#1C528B", 1], ["#E5437A", "#F6C445", "#CB2F66", "#A92455", 1], ["#2E9A5B", "#FFD0DC", "#237F49", "#19663A", 1]];
// Lo que se guarda en el teléfono: la fecha, las mañas y a quién ya le ganó.
let G = { h: [], gan: [], dichas: {}, dia: null, cosa: null, ronda: 0, vis: {}, mio: null, orden: [2] }; try { G = { ...G, ...JSON.parse(localStorage.getItem("cham")) }; } catch {}
const guarda = () => { G.h = G.h.slice(-60); try { localStorage.setItem("cham", JSON.stringify(G)); } catch {} };
let P = null, turno = 0; // turno invalida los relojes viejos

const MANO = `<svg class="m" viewBox="0 0 120 230" aria-hidden="true"><path fill="#16181A" opacity=".2" d="M44 5l20-2 5 74 26 9 8 24-12 48v80H34v-80l-24-32-2-26 18-14 14 6z" transform="translate(5 6)"/><path fill="#B9784F" d="M46 6l17-3 5 72 28 10 7 24-11 46-46 3-25-32-2-26 17-14 14 6z"/><path fill="#9C5F3B" d="M68 75l28 10 7 24-24-9zM19 100l17-14 14 6 1 26-14 6zM66 98l4 1-4 24-4-1zM82 102l4 1-4 20-4-1zM94 108l4 1-4 16-4-1z"/><path fill="#F3D9C4" d="M49 9l11-2 1 14-11 1z"/><path fill="#fff" d="M32 150l72-4 3 16-77 4z"/><path fill="#F6C445" d="M30 164l77-4 8 76H22z"/><path fill="#E5437A" d="M28 178l80-4 1 10-82 4z"/></svg>`;
const MAZO = `<svg class="mazo" viewBox="0 0 200 200" aria-hidden="true"><path fill="#16181A" opacity=".22" d="M86 80l14-10 92 116-16 12z"/><path fill="#fff" d="M84 74l14-10 92 116-16 12z"/><path fill="#D8D3C4" d="M90 82l7-5 88 107-8 6z"/><path fill="#E8302A" d="M20 74l74-58 34 42-74 58z"/><path fill="#16181A" opacity=".28" d="M36 62l9-7 34 42-9 7zM56 46l9-7 34 42-9 7zM76 30l9-7 34 42-9 7z"/><path fill="#F6C445" d="M12 72l12-10 40 50-12 10zM90 12l12-10 40 50-12 10z"/></svg>`;
const flecha = c => `<svg class="fl ${c}" viewBox="0 0 52 52" aria-hidden="true"><path d="${c === "i" ? "M4 26L26 4H42L20 26 42 48H26Z" : "M48 26L26 4H10L32 26 10 48H26Z"}"/></svg>`;
const MARTI = `<svg viewBox="0 0 200 200" aria-hidden="true"><path fill="currentColor" d="M84 74l14-10 92 116-16 12zM12 72L102 2l40 50-90 70z"/></svg>`, OJO = `<svg viewBox="0 0 40 40" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3.4" stroke-linejoin="round" d="M3 20L20 9l17 11-17 11z"/><circle cx="20" cy="20" r="5.5" fill="currentColor"/></svg>`;
// Fondo de papel: sol, cerros, nubes y faroles. Cambia con cada rival.
const fondo = r => { const [, sol, c1, c2] = COL[r], n = (k, a) => ((r * 37 + k * 53) % 17) / 17 * a, cerro = (y, k, c) => `<path fill="${c}" d="M-60 820V${y + n(k, 50)}L${50 + n(k + 1, 40)} ${y - 80 - n(k, 40)}L${120 + n(k + 2, 30)} ${y - 6}L${230 + n(k + 3, 40)} ${y - 120 - n(k + 1, 40)}L${330 + n(k, 20)} ${y - 20}L450 ${y - 90}V820Z"/>`, nube = (x, y, e) => `<path fill="#fff" opacity=".9" transform="translate(${x} ${y}) scale(${e})" d="M0 20L14 6 32 8 44-6 66-2 76 10 96 8 108 20Z"/>`, farol = (x, l, a, b, d) => `<g transform="translate(${x} -10)"><g class="farol" style="animation-delay:${d}s"><path fill="#16181A" d="M-1 0H1V${l}H-1Z"/><path fill="#4A2A1C" d="M-11 ${l}H11V${l + 5}H-11ZM-11 ${l + 47}H11V${l + 52}H-11Z"/><path fill="${a}" d="M-12 ${l + 5}H12L20 ${l + 14}V${l + 26}H-20V${l + 14}Z"/><path fill="${b}" d="M-20 ${l + 26}H20V${l + 38}L12 ${l + 47}H-12L-20 ${l + 38}Z"/><path fill="#fff" opacity=".28" d="M-12 ${l + 5}H-4V${l + 47}H-12L-20 ${l + 38}V${l + 14}Z"/><path fill="${b}" d="M-2 ${l + 52}H2V${l + 70}H-2Z"/></g></g>`; return `<svg class="fondo" viewBox="0 0 390 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="${195 + n(1, 50) - 25}" cy="345" r="172" fill="${sol}"/>${cerro(560, 1, c1)}${cerro(640, 4, c2)}<g class="nubes">${nube(-30 + n(2, 30), 250 + n(3, 40), .8)}${nube(306 + n(4, 20), 300 + n(5, 50), .95)}</g></svg><svg class="fondo faroles" viewBox="0 0 390 300" preserveAspectRatio="xMidYMin meet" aria-hidden="true">${farol(9, 150, "#E5437A", "#2F7DC9", 0)}${farol(381, 128, "#E8502F", "#1F9E8F", -1.3)}</svg>`; };
const marca = () => `<div class="marca"><div class="a">${MARTI}${Array.from({ length: P.meta }, (_, i) => `<i class="${i < P.si ? "on" : ""}"></i>`).join("")}</div><div class="b">${Array.from({ length: P.meta }, (_, i) => `<i class="${i >= P.meta - P.no ? "on" : ""}"></i>`).join("")}${OJO}</div></div>`;
const vista = (h, bg, c = "") => { turno++; A.className = c; A.style.setProperty("--bg", COL[bg][0]); A.style.setProperty("--fg", COL[bg][4] || c.includes("noche") ? "#fff" : "#16181A"); A.style.setProperty("--ce", COL[bg][3]); A.innerHTML = h; };
const lenguas = () => `<div class="len">${[["es", "Español"], ["en", "English"], ["ko", "한국어"]].map(([l, n]) => `<button data-l="${l}" class="${l === lang ? "on" : ""}">${n}</button>`).join("")}</div>`;

/* ---------- la partida ---------- */
function partida(rival, truco, primera = false) {
  const { cosa, dulce } = P || {}; P = { cosa, dulce, meta: primera ? 3 : 4, rival, truco, si: 0, no: 0, h: [], primera, ocupado: false, inv: 1, giro: azar([2, 3, 3, 4]), sen: 0, cree: [0, 0], rt: [] };
  vista(`${fondo(rival)}${marca()}<div class="boca" id="b">${primera ? T().tit : T().entra[truco] || T().animales[rival]}</div><div class="esc" id="e">${cara(rival, "entra")}${MAZO}</div><div class="mano" id="m">${patas(rival)}${flecha("i")}${MANO}${flecha("d")}</div>`, rival, truco === 3 ? "noche" : primera ? "primera" : "");
  if (primera) { $(".marca").style.visibility = "hidden"; $("#m").insertAdjacentHTML("afterend", `<p class="regla">${T().regla}</p>`); }
  mano(); lanza(primera || truco ? 1100 : 700);
}
const K = () => $("#e .cara"), pose = (c, ms) => { const k = K(); if (!k) return; k.setAttribute("class", "cara " + c); void k.getBoundingClientRect(); if (ms) setTimeout(() => k.isConnected && k.classList.remove(...c.split(" ").filter(x => x === "late")), ms); };
const gira = g => K()?.style.setProperty("--g", g), dice = s => { const b = $("#b"); if (b) { b.textContent = s; b.className = "boca"; void b.offsetWidth; b.className = "boca sube"; } };
const lado = d => d < 0 ? T().izq : T().der;
// El animal decide antes de que la persona mueva la mano. Voltea al lado contrario del que cree que va a señalar.
const LENTO = new URLSearchParams(location.search).has("lento"), mayus = s => s.replace(/^./, c => c.toUpperCase());
function lanza(pausa) {
  const t = ++turno, { truco } = P; P.ocupado = false; P.t0 = P.t1 = 0; const u = P.h.at(-1);
  P.plan = truco === 5 ? (u ? u.d * P.inv : azar([-1, 1])) : -adivina(G.h); if (truco !== 5 && Math.random() < .14) P.plan *= -1;
  // La seña: hacia dónde parece que va. Cada tantos tiros, sin avisar, le da vuelta al truco.
  P.sen = truco === 1 || truco === 4 ? -P.plan * P.inv : truco === 2 || truco === 3 ? P.plan * P.inv : 0;
  const vel = Math.max(290, (truco === 4 ? 340 : 500) - (P.si + P.no) * 18); let n = 0;
  setTimeout(() => {
    if (t !== turno) return; pose(""); gira(0); K()?.style.setProperty("--mx", 0); P.dijo = truco === 2; if (P.dijo) dice(mayus(pon(azar(T().voyA), { l: lado(P.sen) })));
    const late = () => {
      if (t !== turno || !K()) return; const i = n % 3; P.t1 ||= performance.now(); if (!(P.primera && !P.h.length) && !P.dijo) { $("#b").innerHTML = Array.from({ length: i + 1 }, (_, k) => `<span class="${k === i ? "ya" : ""}">${T().cham[k]}${k < i ? "," : ""}</span>`).join("&nbsp;"); } Son.tambor(i === 2); pose("late", 170);
      if (i === 1 && truco === 0 && Math.random() < .6) K().classList.add(P.plan > 0 ? "td" : "ti");
      if (truco === 1 || truco === 3) K().style.setProperty("--mx", i === 0 && !n ? 0 : P.sen * 1.3);
      if (truco === 4 && i === 1) { gira(P.sen * .45); setTimeout(() => t === turno && gira(0), vel * .6); }
      n++; if (i === 2) { P.t0 ||= performance.now(); if (P.h.length > (P.primera ? 1 : 0) && !LENTO) { const ms = P.primera ? 2600 : 1900 - (P.si + P.no) * 60; $("#m").insertAdjacentHTML("beforebegin", `<i class="reloj" style="animation-duration:${ms}ms"></i>`); setTimeout(() => t === turno && !P.ocupado && tarde(), ms); return; } }
      setTimeout(late, i === 2 ? vel * 2.4 : vel);
    }; late();
  }, pausa);
}
async function tarde() { const t = ++turno; P.suelta(); P.ocupado = true; P.no++; $(".reloj")?.remove(); $("#m").style.setProperty("--x", 0); pose("pillo rie"); Son.burla(); dice(azar(T().tarde)); $(".marca").outerHTML = marca(); await espera(950); if (t === turno) P.no === P.meta ? fin(false) : lanza(200); }
function mano() {
  const m = $("#m"), z = A; let x0 = null; const pone = x => m.style.setProperty("--x", x);
  P.suelta = () => { x0 = null; m.classList.remove("ar"); }; const mio = P;
  z.onpointerdown = e => { if (P !== mio || P.ocupado || !m.isConnected || e.target.closest("button")) return; x0 = e.clientX; P.toque = e.clientX; m.classList.add("ar"); };
  z.onpointermove = e => { if (x0 === null) return; const x = Math.max(-95, Math.min(95, e.clientX - x0)); pone(x); if (Math.abs(x) > 62) { x0 = null; m.classList.remove("ar"); tira(x > 0 ? 1 : -1); } };
  z.onpointerup = e => { if (x0 === null) return; const x = e.clientX - x0, r = A.getBoundingClientRect(), c = e.clientX - r.left - r.width / 2; x0 = null; m.classList.remove("ar"); if (Math.abs(x) > 22) tira(x > 0 ? 1 : -1); else if (Math.abs(c) > 34) tira(c > 0 ? 1 : -1); else pone(0); };
  z.onpointercancel = () => { x0 = null; pone(0); };
}
async function tira(d) {
  if (!P || P.ocupado || !$("#m")) return; P.ocupado = true; const t = ++turno, m = $("#m"), g = P.plan === d ? 1 : 0, u = P.h.at(-1);
  m.style.setProperty("--x", d * 95); A.classList.add("jugo"); A.classList.remove("primera"); $(".regla")?.remove(); $(".len")?.remove(); $(".marca").style.visibility = ""; Son.aire(); if (P.truco === 3) A.classList.add("luz");
  $(".reloj")?.remove(); const n = { d, g }, falsa = P.sen && P.sen !== P.plan, cayo = P.sen === d; P.h.push(n); G.h.push(n); if (falsa) { P.cree[1]++; cayo && P.cree[0]++; } if (P.t1) P.rt.push((performance.now() - P.t1) / 1000); P.dijo = 0; K().style.setProperty("--mx", 0);
  if (g) { P.si++; pose("asusta"); gira(d); await espera(210); if (t !== turno) return; golpe(P.si === P.meta); dice(azar(P.truco && P.si > 1 ? T().caza : T().ay)); }
  else { P.no++; pose("pillo"); gira(-d); await espera(190); if (t !== turno) return; pose("pillo rie"); Son.burla(); vib(25); dice(P.truco ? azar(cayo && !g ? T().crei : T().libra) : u && u.d === d && u.g ? T().mismo : u && u.d !== d && !u.g ? T().cambio : u && u.d === d ? pon(T().otraVez, { l: lado(d) }) : azar(T().libra)); }
  $(".marca").outerHTML = marca(); await espera(g ? P.si === P.meta ? 1050 : 760 : 900); if (t !== turno) return; m.style.setProperty("--x", 0); A.classList.remove("luz");
  if (P.si >= P.meta || P.no >= P.meta) return fin(P.si >= P.meta);
  if (P.truco && P.h.length > P.giro) { P.inv *= -1; P.giro = P.h.length + azar([2, 3, 4]); }
  lanza(260);
}
function golpe(final) {
  const z = $(".mazo"); z.classList.remove("da"); void z.getBoundingClientRect(); z.classList.add("da"); setTimeout(() => { if (!K()) return; pose("golpe " + (final ? "vuela" : "aplasta")); Son.pio(); vib([30, 20, 60]); $("#e").insertAdjacentHTML("beforeend", `<span class="pum">${T().pega}</span>`); setTimeout(() => A.querySelector(".pum")?.remove(), 620); A.firstElementChild && $("#e").classList.add("tiembla"); setTimeout(() => $("#e")?.classList.remove("tiembla"), 230); chichon(); }, 125);
}
// Cada martillazo deja un chichón en la cabeza.
function chichon(n = P.si, k = K()) { const [x, y, r] = [[-8, -66, 0], [30, -58, 14], [-40, -52, -18], [12, -84, 6], [-22, -80, -10]][n - 1] || [0, -70, 0]; k?.querySelector(".cab").insertAdjacentHTML("beforeend", `<g class="cp" style="--z:.35"><g transform="translate(${x} ${y}) rotate(${r})"><g class="chi"><path fill="#D9583A" d="M-17 6L-14-12-5-22 7-22 15-11 17 6Z"/><path fill="#F2A58C" d="M-8-8L-3-16 4-16 1-8Z"/>${n % 2 ? "" : `<path fill="#F2F1EA" d="M-13-4L10-16 14-9-9 3Z"/>`}</g></g></g>`); }

/* ---------- adivinar lo que trae en la cabeza ---------- */
const X = k => TB[lang][k], hoy = () => new Date().toLocaleDateString("sv"), revuelve = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
// Dieciocho cosas, tres faroles, tres veces: cada respuesta deja 6, luego 2, luego 1.
function faroles() {
  const orden = revuelve(COSAS), dentro = [0, 1, 2].map(() => revuelve([0, 1, 2])), lugar = i => { const a = Math.floor(i / 6), b = i % 3, x = Math.floor(i % 6 / 3); return [a, b, (x + a + b) % 3]; };
  const donde = orden.map((k, i) => ({ k, en: lugar(i).map((v, r) => dentro[r][v]) })), dio = []; let ocupado = false;
  const pinta = () => revuelve(donde).reduce((l, x) => (l[x.en[dio.length]].push(x.k), l), [[], [], []]).map((l, i) => `<button class="fa f${i}" data-f="${i}"><i></i>${l.map(k => `<span>${X(k)[0]}</span>`).join("")}<i></i></button>`).join("");
  P = null; const ayer = G.cosa && G.dia !== hoy() ? pon(T().ayer, { x: X(G.cosa)[0] }) : "";
  vista(`${fondo(2)}${lenguas()}<div class="boca alta" id="b">${ayer}${T().piensa}</div><div class="esc" id="e">${cara(2, "entra")}</div><p class="toca">${T().toca}</p><div class="fas">${pinta()}</div>`, 2);
  const t = turno;
  elige = async (i, x) => {
    if (ocupado || t !== turno) return; ocupado = true; dio.push(i); x.classList.add("va"); Son.tambor(dio.length === 3); vib(15); gira(i - 1); pose(["pillo", "asusta", "pillo"][dio.length - 1]); $(".len")?.remove();
    await espera(420); if (t !== turno) return; const z = $(".fas");
    if (dio.length < 3) { z.classList.add("sale"); await espera(230); if (t !== turno) return; z.innerHTML = pinta(); z.classList.remove("sale"); dice(T().otra[dio.length - 1]); gira(0); $(".toca").textContent = T().toca2; ocupado = false; return; }
    const k = donde.find(d => d.en.every((v, r) => v === dio[r]))?.k; $(".toca").remove(); z.classList.add("sale"); gira(0); dice(T().yase); pose("late");
    for (let n = 0; n < 3; n++) { await espera(330); if (t !== turno) return; Son.tambor(n === 2); pose("late"); }
    await espera(420); if (t !== turno) return; z.remove();
    if (!k) { pose("asusta"); dice(T().trampa); await espera(1900); return t === turno && faroles(); }
    G.cosa = k; G.dia = hoy(); guarda(); revela(k);
  };
}
let elige = null;
// El primer golpe: la palabra exacta, enorme, y enseguida lo que sabe de ella.
async function revela(k) {
  const t = turno; pose("pillo rie"); Son.triunfo(true); vib([40, 40, 90]); dice(T().era); $("#e").insertAdjacentHTML("beforeend", `<span class="gran">${X(k)[0]}</span>`);
  await espera(1700); if (t === turno) lee(2, k);
}
function lee(rival, k) {
  const [, dice1, si, no] = X(k); if (!$("#e") || P?.fin) vista(`${fondo(rival)}<div class="boca" id="b">${T().animales[rival]}</div><div class="esc" id="e">${cara(rival, "entra")}</div>`, rival);
  P = { cosa: k, rival }; $(".gran")?.classList.add("chica"); Son.papel(); A.classList.add("lee"); const t = turno;
  A.insertAdjacentHTML("beforeend", `<div class="car"><p>${dice1}</p><div class="dos"><button class="n" data-r="0">${T().no}</button><button class="s" data-r="1">${T().si}</button></div></div>`);
  P.contesta = v => { if (t !== turno) return; P.contesta = null; const c = $(".car"); pose(v ? "pillo rie" : "asusta"); v ? Son.burla() : Son.pio(); c.innerHTML = `<p>${v ? si : no}</p>${G.ronda ? "" : `<small>${T().apuesta}</small>`}<button class="go" data-ya>${T().juguemos}</button>`; c.classList.add("dos2"); };
}

/* ---------- final ---------- */
function fin(g) {
  const sin = G.mio === null;
  let m = mania(P.h); const [a, b] = P.cree, tr = ["", "ojos", "voz", "ojos", "amago"][P.truco], prom = P.rt.reduce((x, y) => x + y, 0) / (P.rt.length || 1);
  // Con truco, lo honesto es contar cuánto le creyó a la seña; sin seña, cuánto tardó.
  if (P.truco) m = b > 1 && a / b >= .6 ? { k: tr + 1, a, b } : b > 2 && a / b <= .25 ? { k: tr + 0, a, b } : { k: "tiempo", s: prom.toFixed(1) };
  const { rival, cosa, primera } = P, dicho = X(cosa)[g ? 4 : 5]; P.ocupado = P.fin = true; P.frase = dicho; Son.triunfo(g); vib([30, 60, 60]); G.dichas[cosa] = 1; if (g && !G.gan.includes(rival)) G.gan.push(rival); if (g) G.ronda++; if (g || primera) G.ronda = Math.max(1, G.ronda); guarda();
  vista(`${fondo(rival)}<div class="esc corta" style="margin-top:8px">${cara(rival, g ? "golpe" : "pillo rie")}</div><div class="man sube"><h1>${g ? T().gane : P.si === P.meta - 1 ? T().porUna : T().perdi}</h1><small>${X(cosa)[0]} · ${g ? T().dulce : T().franco}</small><b>${dicho}</b><p>${pon(T().h[m.k][0], m)}</p></div>${G.gan.length && !sin ? `<div class="doce">${G.orden.map(i => `<span class="${G.gan.includes(i) ? "" : "no"}">${cara(i, G.gan.includes(i) ? "golpe" : "")}</span>`).join("")}</div>` : ""}<button class="go" data-${g || sin ? "sig" : "rev"}>${sin ? T().peor : g ? T().sigue : T().revancha}</button><div class="pie">${g ? "" : `<button class="lk" data-${sin ? "rev" : "sig"}>${sin ? T().revancha : T().sigue}</button>`}<button class="lk" data-w>${T().mandar}</button><button class="lk" data-${G.gan.length >= 3 ? "sec" : "otro"}>${G.gan.length >= 3 ? T().secreto : T().hacer}</button></div>`, rival);
  if (g) for (let i = 1; i <= P.meta; i++) chichon(i, A.querySelector(".cara"));
}
const secreto = () => vista(`${fondo(2)}<div class="esc corta">${cara(2, "pillo")}</div><div class="man sube"><h1>${T().secreto}</h1>${T().como.map(x => `<p>${x}</p>`).join("")}</div><button class="go" data-otro>${T().hacer}</button><button class="lk" data-sig>${T().sigue}</button>`, 2);
// Mientras no se sabe quién viene, la sombra va cambiando de animal.
const sombras = () => { const t = turno; let i = 6; const z = setInterval(() => { const k = $(".sombra"); if (t !== turno || !k) return clearInterval(z); i = (i + 5) % 12; k.innerHTML = cara(i); }, 900); };
const meses = () => (vista(`${fondo(3)}<div class="esc corta sombra">${cara(6)}</div><h1 style="margin-top:14px">${T().mes}</h1><p class="sub">${T().porque}</p><div class="gr m3">${TC[lang].meses.map((x, i) => `<button data-m="${i + 1}">${x}</button>`).join("")}</div>`, 3, "lista"), sombras());
const dias = () => (vista(`${fondo(3)}<div class="esc corta sombra">${cara(6)}</div><h1 style="margin-top:14px">${T().dia}</h1><div class="gr d7">${Array.from({ length: new Date(2024, G.m, 0).getDate() }, (_, i) => `<button data-d="${i + 1}">${i + 1}</button>`).join("")}</div>`, 3, "lista"), sombras());
// Animal del mes según los términos solares (día aproximado, puede variar uno). El que más choca es el de enfrente en la rueda.
function presenta() {
  const corte = [6, 4, 6, 5, 6, 6, 7, 8, 8, 8, 7, 7][G.m - 1], mio = ((G.d >= corte ? G.m : G.m - 1) + 12) % 12; G.mio = mio; G.orden = [2, ...[6, 3, 9, 4].map(x => (mio + x) % 12).filter(x => x !== 2), mio, ...[1, 2, 5, 7, 8, 10, 11].map(x => (mio + x) % 12)].filter((x, i, l) => x !== 2 || !i ? l.indexOf(x) === i : false); if (G.ronda < 1) G.ronda = 1; guarda();
  const tigre = mio === 8, r = tigre ? 5 : (mio + 6) % 12, a = T().animales, de = lang === "en" ? a[mio].slice(4) : lang === "es" ? "d" + (a[mio].startsWith("el ") ? "el " + a[mio].slice(3) : "e " + a[mio]) : a[mio], cod = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 0xAC00) % 28 ? a : b);
  G.sigRival = r; vista(`${fondo(r)}<div class="fila" style="margin-top:auto">${cara(mio, "asusta")}${cara(r, "pillo entra")}</div><div class="man sube"><b>${pon(T().sos, { de })}</b><p>${TC[lang].cumple(G.m, G.d)}</p><p>${pon(tigre ? T().choca2 : T().choca, lang !== "ko" ? { el: a[mio], el2: a[r] } : { el: cod(a[mio], "이랑", "랑"), el2: cod(a[r], "이에요", "예요") })}</p></div><button class="go" data-tema>${T().listo}</button>`, r); A.querySelectorAll(".cara").forEach((k, i) => k.style.setProperty("--g", i ? -1 : 1));
}
const quien = () => { const l = G.orden.filter(x => !G.gan.includes(x)).sort((x, y) => (x === 2) - (y === 2)); if (!l.length) G.gan = []; const r = G.sigRival ?? l[0] ?? G.orden[0]; G.sigRival = null; return r; };
const truco = r => r === G.mio ? 5 : G.ronda < 5 ? Math.max(1, G.ronda) : Math.floor(Math.random() * 5);
// Con los demás rivales la persona escoge el tema: tres cosas que todavía no le han dicho.
function tema() {
  if (G.mio === null) return meses(); const r = quien(); let l = COSAS.filter(k => !G.dichas[k]); if (l.length < 3) { G.dichas = {}; l = COSAS; } P = { rival: r };
  vista(`${fondo(r)}<div class="boca alta" id="b">${T().tema}</div><div class="esc" id="e">${cara(r, "entra")}</div><div class="fas uno">${revuelve(l).slice(0, 3).map((k, i) => `<button class="fa f${i}" data-k="${k}"><i></i><span>${X(k)[0]}</span><i></i></button>`).join("")}</div>`, r);
}

A.addEventListener("click", async e => {
  const x = e.target.closest("button"); if (!x) return; const d = x.dataset, marca1 = async f => { x.classList.add("el"); Son.papel(); await espera(130); f(); };
  if (d.l) { lang = d.l; document.documentElement.lang = lang; faroles(); } else if (d.f) elige(+d.f, x); else if (d.k) { $(".fas").remove(); dice(X(d.k)[0]); lee(P.rival, d.k); } else if (d.m) { G.m = +d.m; marca1(dias); } else if (d.d) { G.d = +d.d; marca1(presenta); } else if (d.r) P.contesta?.(+d.r);
  else if ("ya" in d) { const p = G.ronda === 0; partida(P.rival, p ? 0 : P.rival === 2 && G.mio === null ? 0 : truco(P.rival), p); } else if ("sig" in d || "tema" in d) tema(); else if ("rev" in d) partida(P.rival, P.truco, P.primera); else if ("otro" in d) faroles(); else if ("sec" in d) secreto();
  else if ("w" in d) { const s = pon(T().msg, { a: T().animales[P.rival].replace(/^(el|la|the) /, ""), h: P.frase }); if (navigator.share) navigator.share({ text: s }).catch(() => {}); else if (lang !== "ko") open("https://wa.me/?text=" + encodeURIComponent(s), "_blank", "noopener"); else { try { await navigator.clipboard.writeText(s); } catch {} x.textContent = T().ya; } }
});
addEventListener("keydown", e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d || !P) return; if (P.contesta && $(".car")) P.contesta(d > 0 ? 1 : 0); else tira(d); });
document.documentElement.lang = lang; faroles();
if (new URLSearchParams(location.search).has("prueba")) window.__P = () => ({ P, G, partida, fin, tema, secreto });
