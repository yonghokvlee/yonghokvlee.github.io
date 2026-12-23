import { cara, patas } from "./cara.js"; import * as Son from "./sfx.js"; import { adivina, mania } from "./mente.js"; import TJ from "./txt-cham.js"; import TX from "../www/txt-apuesta.js";
const A = document.getElementById("a"), $ = s => A.querySelector(s), espera = ms => new Promise(r => setTimeout(r, ms)), azar = l => l[Math.floor(Math.random() * l.length)];
let lang = new URLSearchParams(location.search).get("l") || (navigator.language.startsWith("ko") ? "ko" : "es");
const T = () => TJ[lang], pon = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? ""), vib = p => { try { navigator.vibrate?.(p); } catch {} };
// Un color fuerte por rival: [fondo, sol, cerro lejano, cerro cercano, letra]
const COL = [["#F6B62E", "#FFE08A", "#E79A1F", "#C97A18", 0], ["#1F9E8F", "#F6C445", "#17857A", "#0F6B64", 1], ["#2748A0", "#F6C445", "#1F3A86", "#182E6E", 1], ["#E5437A", "#FFD0DC", "#CB2F66", "#A92455", 1], ["#F6B62E", "#E8502F", "#E79A1F", "#C97A18", 0], ["#E8502F", "#FFD67A", "#CC3E22", "#A93019", 1], ["#1F9E8F", "#FFE08A", "#17857A", "#0F6B64", 1], ["#F07F3C", "#FFE3B0", "#D9672A", "#B9521D", 0], ["#5B3E99", "#F6C445", "#4B3184", "#3B256C", 1], ["#2F7DC9", "#FFE08A", "#2567AB", "#1C528B", 1], ["#E5437A", "#F6C445", "#CB2F66", "#A92455", 1], ["#2E9A5B", "#FFD0DC", "#237F49", "#19663A", 1]], META = 5;
// Lo que se guarda en el teléfono: la fecha, las mañas y a quién ya le ganó.
let G = { h: [], gan: [], usadas: [], ronda: 0, vis: {}, mio: null, orden: [2] }; try { G = { ...G, ...JSON.parse(localStorage.getItem("cham")) }; } catch {}
const guarda = () => { G.h = G.h.slice(-60); try { localStorage.setItem("cham", JSON.stringify(G)); } catch {} };
let P = null, turno = 0; // turno invalida los relojes viejos

const MANO = `<svg class="m" viewBox="0 0 120 230" aria-hidden="true"><path fill="#16181A" opacity=".2" d="M44 5l20-2 5 74 26 9 8 24-12 48v80H34v-80l-24-32-2-26 18-14 14 6z" transform="translate(5 6)"/><path fill="#B9784F" d="M46 6l17-3 5 72 28 10 7 24-11 46-46 3-25-32-2-26 17-14 14 6z"/><path fill="#9C5F3B" d="M68 75l28 10 7 24-24-9zM19 100l17-14 14 6 1 26-14 6zM66 98l4 1-4 24-4-1zM82 102l4 1-4 20-4-1zM94 108l4 1-4 16-4-1z"/><path fill="#F3D9C4" d="M49 9l11-2 1 14-11 1z"/><path fill="#fff" d="M32 150l72-4 3 16-77 4z"/><path fill="#F6C445" d="M30 164l77-4 8 76H22z"/><path fill="#E5437A" d="M28 178l80-4 1 10-82 4z"/></svg>`;
const MAZO = `<svg class="mazo" viewBox="0 0 200 200" aria-hidden="true"><path fill="#16181A" opacity=".22" d="M86 80l14-10 92 116-16 12z"/><path fill="#fff" d="M84 74l14-10 92 116-16 12z"/><path fill="#D8D3C4" d="M90 82l7-5 88 107-8 6z"/><path fill="#E8302A" d="M20 74l74-58 34 42-74 58z"/><path fill="#16181A" opacity=".28" d="M36 62l9-7 34 42-9 7zM56 46l9-7 34 42-9 7zM76 30l9-7 34 42-9 7z"/><path fill="#F6C445" d="M12 72l12-10 40 50-12 10zM90 12l12-10 40 50-12 10z"/></svg>`;
const flecha = c => `<svg class="fl ${c}" viewBox="0 0 52 52" aria-hidden="true"><path d="${c === "i" ? "M4 26L26 4H42L20 26 42 48H26Z" : "M48 26L26 4H10L32 26 10 48H26Z"}"/></svg>`;
const MARTI = `<svg viewBox="0 0 200 200" aria-hidden="true"><path fill="currentColor" d="M84 74l14-10 92 116-16 12zM12 72L102 2l40 50-90 70z"/></svg>`, OJO = `<svg viewBox="0 0 40 40" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3.4" stroke-linejoin="round" d="M3 20L20 9l17 11-17 11z"/><circle cx="20" cy="20" r="5.5" fill="currentColor"/></svg>`;
// Fondo de papel: sol, cerros, nubes y faroles. Cambia con cada rival.
const fondo = r => { const [, sol, c1, c2] = COL[r], n = (k, a) => ((r * 37 + k * 53) % 17) / 17 * a, cerro = (y, k, c) => `<path fill="${c}" d="M-60 820V${y + n(k, 50)}L${50 + n(k + 1, 40)} ${y - 80 - n(k, 40)}L${120 + n(k + 2, 30)} ${y - 6}L${230 + n(k + 3, 40)} ${y - 120 - n(k + 1, 40)}L${330 + n(k, 20)} ${y - 20}L450 ${y - 90}V820Z"/>`, nube = (x, y, e) => `<path fill="#fff" opacity=".9" transform="translate(${x} ${y}) scale(${e})" d="M0 20L14 6 32 8 44-6 66-2 76 10 96 8 108 20Z"/>`, farol = (x, l, a, b, d) => `<g transform="translate(${x} -10)"><g class="farol" style="animation-delay:${d}s"><path fill="#16181A" d="M-1 0H1V${l}H-1Z"/><path fill="#4A2A1C" d="M-11 ${l}H11V${l + 5}H-11ZM-11 ${l + 47}H11V${l + 52}H-11Z"/><path fill="${a}" d="M-12 ${l + 5}H12L20 ${l + 14}V${l + 26}H-20V${l + 14}Z"/><path fill="${b}" d="M-20 ${l + 26}H20V${l + 38}L12 ${l + 47}H-12L-20 ${l + 38}Z"/><path fill="#fff" opacity=".28" d="M-12 ${l + 5}H-4V${l + 47}H-12L-20 ${l + 38}V${l + 14}Z"/><path fill="${b}" d="M-2 ${l + 52}H2V${l + 70}H-2Z"/></g></g>`; return `<svg class="fondo" viewBox="0 0 390 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="${195 + n(1, 50) - 25}" cy="345" r="172" fill="${sol}"/>${cerro(560, 1, c1)}${cerro(640, 4, c2)}<g class="nubes">${nube(-30 + n(2, 30), 250 + n(3, 40), .8)}${nube(306 + n(4, 20), 300 + n(5, 50), .95)}</g></svg><svg class="fondo faroles" viewBox="0 0 390 300" preserveAspectRatio="xMidYMin meet" aria-hidden="true">${farol(9, 150, "#E5437A", "#2F7DC9", 0)}${farol(381, 128, "#E8502F", "#1F9E8F", -1.3)}</svg>`; };
const marca = () => `<div class="marca"><div class="a">${MARTI}${Array.from({ length: META }, (_, i) => `<i class="${i < P.si ? "on" : ""}"></i>`).join("")}</div><div class="b">${Array.from({ length: META }, (_, i) => `<i class="${i >= META - P.no ? "on" : ""}"></i>`).join("")}${OJO}</div></div>`;
const vista = (h, bg, c = "") => { turno++; A.className = c; A.style.setProperty("--bg", COL[bg][0]); A.style.setProperty("--fg", COL[bg][4] || c.includes("noche") ? "#fff" : "#16181A"); A.style.setProperty("--ce", COL[bg][3]); A.innerHTML = h; };
const lenguas = () => `<div class="len">${[["es", "Español"], ["ko", "한국어"]].map(([l, n]) => `<button data-l="${l}" class="${l === lang ? "on" : ""}">${n}</button>`).join("")}</div>`;

/* ---------- la partida ---------- */
function partida(rival, truco, primera = false) {
  P = { rival, truco, si: 0, no: 0, h: [], primera, ocupado: false, inv: 1, giro: azar([2, 3, 3, 4]), sen: 0, cree: [0, 0], rt: [], dicho: null };
  vista(`${fondo(rival)}${primera ? lenguas() : ""}${marca()}<div class="boca" id="b">${primera ? T().tit : T().entra[truco] || T().animales[rival]}</div><div class="esc" id="e">${cara(rival, "entra")}${MAZO}</div><div class="mano" id="m">${patas(rival)}${flecha("i")}${MANO}${flecha("d")}</div>`, rival, truco === 3 ? "noche" : primera ? "primera" : "");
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
async function tarde() { const t = ++turno; P.suelta(); P.ocupado = true; P.no++; $(".reloj")?.remove(); $("#m").style.setProperty("--x", 0); pose("pillo rie"); Son.burla(); dice(azar(T().tarde)); $(".marca").outerHTML = marca(); await espera(950); if (t === turno) P.no === META ? fin(false) : lanza(200); }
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
  if (g) { P.si++; pose("asusta"); gira(d); await espera(210); if (t !== turno) return; golpe(P.si === META); dice(azar(P.truco && P.si > 1 ? T().caza : T().ay)); }
  else { P.no++; pose("pillo"); gira(-d); await espera(190); if (t !== turno) return; pose("pillo rie"); Son.burla(); vib(25); dice(P.truco ? azar(cayo && !g ? T().crei : T().libra) : u && u.d === d && u.g ? T().mismo : u && u.d !== d && !u.g ? T().cambio : u && u.d === d ? pon(T().otraVez, { l: lado(d) }) : azar(T().libra)); }
  $(".marca").outerHTML = marca(); await espera(g ? P.si === META ? 1050 : 760 : 900); if (t !== turno) return; m.style.setProperty("--x", 0); A.classList.remove("luz");
  if (P.si >= META || P.no >= META) return fin(P.si >= META);
  if (P.truco && P.h.length > P.giro) { P.inv *= -1; P.giro = P.h.length + azar([2, 3, 4]); }
  if (!g && (P.no === 2 || P.no === 4 && !P.primera)) return lee();
  lanza(260);
}
function golpe(final) {
  const z = $(".mazo"); z.classList.remove("da"); void z.getBoundingClientRect(); z.classList.add("da"); setTimeout(() => { if (!K()) return; pose("golpe " + (final ? "vuela" : "aplasta")); Son.pio(); vib([30, 20, 60]); $("#e").insertAdjacentHTML("beforeend", `<span class="pum">${T().pega}</span>`); setTimeout(() => A.querySelector(".pum")?.remove(), 620); A.firstElementChild && $("#e").classList.add("tiembla"); setTimeout(() => $("#e")?.classList.remove("tiembla"), 230); chichon(); }, 125);
}
// Cada martillazo deja un chichón en la cabeza.
function chichon(n = P.si, k = K()) { const [x, y, r] = [[-8, -66, 0], [30, -58, 14], [-40, -52, -18], [12, -84, 6], [-22, -80, -10]][n - 1] || [0, -70, 0]; k?.querySelector(".cab").insertAdjacentHTML("beforeend", `<g class="cp" style="--z:.35"><g transform="translate(${x} ${y}) rotate(${r})"><g class="chi"><path fill="#D9583A" d="M-17 6L-14-12-5-22 7-22 15-11 17 6Z"/><path fill="#F2A58C" d="M-8-8L-3-16 4-16 1-8Z"/>${n % 2 ? "" : `<path fill="#F2F1EA" d="M-13-4L10-16 14-9-9 3Z"/>`}</g></g></g>`); }

/* ---------- leer otra cosa: una carta y su segunda parte ---------- */
const TEMA = ["tel", "amor", "pena", "casa", "plato", "plan"];
function nodo() {
  if (G.mio !== null && !G.usadas.includes("cumple")) { G.usadas.push("cumple"); return { k: "cumple", n: TX[lang].cumple(G.m, G.d) }; }
  let l = TEMA.flatMap(k => TX[lang].h[k].map((_, i) => k + i)).filter(k => !G.usadas.includes(k)); if (!l.length) { G.usadas = ["cumple"]; l = TEMA.flatMap(k => TX[lang].h[k].map((_, i) => k + i)); }
  const k = azar(l); G.usadas.push(k); return { k: k.slice(0, -1), raiz: TX[lang].h[k.slice(0, -1)][+k.slice(-1)] };
}
async function lee() {
  const t = ++turno; P.ocupado = true; pose("pillo"); gira(0); const n = nodo(); dice(T().leer[n.k]); await espera(1050); if (t !== turno) return; carta(n.raiz ? n.raiz.r : n.n, n.raiz);
}
function carta(n, raiz) {
  const t = ++turno; $(".car")?.remove(); Son.papel(); A.insertAdjacentHTML("beforeend", `<div class="car"><p>${n[0]}</p><div class="dos"><button class="n" data-r="0">${T().no}</button><button class="s" data-r="1">${T().si}</button></div></div>`);
  P.contesta = async v => {
    if (t !== turno) return; const u = ++turno, c = $(".car"); P.contesta = null; c.style.transform = `translateX(${v ? 120 : -120}%) rotate(${v ? 9 : -9}deg)`; c.style.opacity = 0; setTimeout(() => c.remove(), 300);
    if (v) { P.dicho = n[0]; pose("pillo rie"); Son.burla(); dice(n[1] || T().acerte); await espera(n[1] ? 1900 : 950); } else { dice(n[2] || T().gratis); pose("asusta"); await espera(n[2] ? 1500 : 700); if (u !== turno) return; }
    if (u !== turno) return; if (raiz) return carta(raiz[v ? "y" : "n"]); lanza(200);
  };
}

/* ---------- final ---------- */
function fin(g) {
  const sin = G.mio === null;
  let m = mania(P.h); const [a, b] = P.cree, tr = ["", "ojos", "voz", "ojos", "amago"][P.truco], prom = P.rt.reduce((x, y) => x + y, 0) / (P.rt.length || 1);
  // Con truco, lo honesto es contar cuánto le creyó a la seña; sin seña, cuánto tardó.
  if (P.truco) m = b > 1 && a / b >= .6 ? { k: tr + 1, a, b } : b > 2 && a / b <= .25 ? { k: tr + 0, a, b } : { k: "tiempo", s: lang === "ko" ? prom.toFixed(1) : prom.toFixed(1) }; const cola = T().h[m.k].slice(1), h = [pon(T().h[m.k][0], m), cola[(G.vis[m.k] = (G.vis[m.k] ?? -1) + 1) % cola.length]], rival = P.rival, primera = P.primera; P.ocupado = true; Son.triunfo(g); vib([30, 60, 60]); if (g && !G.gan.includes(rival)) G.gan.push(rival); if (g) G.ronda++; guarda(); P.frase = P.dicho || h[0]; if (!g && sin) G.salta = rival;
  vista(`${fondo(rival)}<div class="esc corta" style="margin-top:8px">${cara(rival, g ? "golpe" : "pillo rie")}</div><div class="man sube"><h1 style="margin-bottom:10px">${g ? T().gane : P.si === META - 1 ? T().porUna : T().perdi}</h1><small>${T().habito}</small><b>${h[0]}</b><p>${h[1]}</p></div>${g && !sin ? `<div class="doce">${G.orden.map(i => `<span class="${G.gan.includes(i) ? "" : "no"}">${cara(i, G.gan.includes(i) ? "golpe" : "")}</span>`).join("")}</div>` : ""}${!g ? `<p class="pista" style="text-align:center;margin:0 0 10px;font-size:16px">${T().pista[P.truco]}</p>` : ""}<button class="go" data-${g ? "sig" : "rev"}>${g ? sin ? T().peor : T().sigue : T().revancha}</button><button class="lk" data-w>${T().mandar}</button>`, rival);
  if (g) for (let i = 1; i <= 5; i++) chichon(i, A.querySelector(".cara")); if (!g && primera) $("[data-w]").insertAdjacentHTML("beforebegin", `<button class="lk" data-sig>${sin ? T().peor : T().sigue}</button>`);
}
// Mientras no se sabe quién viene, la sombra va cambiando de animal.
const sombras = () => { const t = turno; let i = 6; const z = setInterval(() => { const k = $(".sombra"); if (t !== turno || !k) return clearInterval(z); i = (i + 5) % 12; k.innerHTML = cara(i); }, 900); };
const meses = () => (vista(`${fondo(3)}<div class="esc corta sombra">${cara(6)}</div><h1 style="margin-top:14px">${T().mes}</h1><p class="sub">${T().porque}</p><div class="gr m3">${TX[lang].meses.map((x, i) => `<button data-m="${i + 1}">${x}</button>`).join("")}</div>`, 3, "lista"), sombras());
const dias = () => (vista(`${fondo(3)}<div class="esc corta sombra">${cara(6)}</div><h1 style="margin-top:14px">${T().dia}</h1><div class="gr d7">${Array.from({ length: new Date(2024, G.m, 0).getDate() }, (_, i) => `<button data-d="${i + 1}">${i + 1}</button>`).join("")}</div>`, 3, "lista"), sombras());
// Animal del mes según los términos solares (día aproximado, puede variar uno). El que más choca es el de enfrente en la rueda.
function presenta() {
  const corte = [6, 4, 6, 5, 6, 6, 7, 8, 8, 8, 7, 7][G.m - 1], mio = ((G.d >= corte ? G.m : G.m - 1) + 12) % 12; G.mio = mio; G.orden = [2, ...[6, 3, 9, 4].map(x => (mio + x) % 12).filter(x => x !== 2), mio, ...[1, 2, 5, 7, 8, 10, 11].map(x => (mio + x) % 12)].filter((x, i, l) => x !== 2 || !i ? l.indexOf(x) === i : false); if (G.ronda < 1) G.ronda = 1; guarda();
  const tigre = mio === 8, r = tigre ? 5 : (mio + 6) % 12, a = T().animales, de = lang === "es" ? "d" + (a[mio].startsWith("el ") ? "el " + a[mio].slice(3) : "e " + a[mio]) : a[mio], cod = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 0xAC00) % 28 ? a : b);
  G.sigRival = r; vista(`${fondo(r)}<div class="fila" style="margin-top:auto">${cara(mio, "asusta")}${cara(r, "pillo entra")}</div><div class="man sube"><b>${pon(T().sos, { de })}</b><p>${pon(tigre ? T().choca2 : T().choca, lang === "es" ? { el: a[mio], el2: a[r] } : { el: cod(a[mio], "이랑", "랑"), el2: cod(a[r], "이에요", "예요") })}</p></div><button class="go" data-ya>${T().listo}</button>`, r); A.querySelectorAll(".cara").forEach((k, i) => k.style.setProperty("--g", i ? -1 : 1));
}
function siguiente() { if (G.mio === null) return meses(); const l = G.orden.filter(x => !G.gan.includes(x)).sort((x, y) => (x === 2) - (y === 2)); if (!l.length) G.gan = []; const r = G.sigRival ?? l[0] ?? G.orden[0]; G.sigRival = null; partida(r, r === G.mio ? 5 : G.ronda < 5 ? Math.max(1, G.ronda) : Math.floor(Math.random() * 5)); }

A.addEventListener("click", async e => {
  const x = e.target.closest("button"); if (!x) return; const d = x.dataset, elige = async f => { x.classList.add("el"); Son.papel(); await espera(130); f(); };
  if (d.l) { lang = d.l; document.documentElement.lang = lang; inicio(); } else if (d.m) { G.m = +d.m; elige(dias); } else if (d.d) { G.d = +d.d; elige(presenta); } else if (d.r) P.contesta?.(+d.r);
  else if ("sig" in d || "ya" in d) siguiente(); else if ("rev" in d) partida(P.rival, P.truco);
  else if ("w" in d) { const s = pon(T().msg, { a: T().animales[P.rival].replace(/^(el|la) /, ""), h: P.frase }); if (navigator.share) navigator.share({ text: s }).catch(() => {}); else if (lang === "es") open("https://wa.me/?text=" + encodeURIComponent(s), "_blank", "noopener"); else { try { await navigator.clipboard.writeText(s); } catch {} x.textContent = T().ya; } }
});
addEventListener("keydown", e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d || !P) return; if (P.contesta && $(".car")) P.contesta(d > 0 ? 1 : 0); else tira(d); });
const inicio = () => G.mio === null ? partida(2, 0, true) : siguiente();
document.documentElement.lang = lang; inicio();
if (new URLSearchParams(location.search).has("prueba")) window.__P = () => ({ P, G, partida, fin });
