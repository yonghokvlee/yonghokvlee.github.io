import { cara, CARAS } from "./cara.js"; import * as Son from "./sfx.js"; import { adivina, mania } from "./mente.js"; import TJ from "./txt-cham.js"; import TX from "../www/txt-apuesta.js";
const A = document.getElementById("a"), $ = s => A.querySelector(s), espera = ms => new Promise(r => setTimeout(r, ms)), azar = l => l[Math.floor(Math.random() * l.length)];
let lang = new URLSearchParams(location.search).get("l") || (navigator.language.startsWith("ko") ? "ko" : "es");
const T = () => TJ[lang], pon = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? ""), vib = p => { try { navigator.vibrate?.(p); } catch {} };
const BG = ["#A9CDBD", "#E8925F", "#E6D29C", "#A9CDBD", "#E8925F", "#EDBE74", "#A9CDBD", "#E8925F", "#A9CDBD", "#EDBE74", "#C9D3D6", "#C9D3D6"], META = 5;
// Lo que se guarda en el teléfono: la fecha, las mañas y a quién ya le ganó.
let G = { h: [], gan: [], usadas: [], ronda: 0, mio: null, orden: [2] }; try { G = { ...G, ...JSON.parse(localStorage.getItem("cham")) }; } catch {}
const guarda = () => { G.h = G.h.slice(-60); try { localStorage.setItem("cham", JSON.stringify(G)); } catch {} };
let P = null, turno = 0; // turno invalida los relojes viejos

const MANO = `<svg class="m" viewBox="0 0 120 200" aria-hidden="true"><path fill="#16181A" opacity=".16" d="M44 5l20-2 5 74 26 9 8 24-12 48-46 2-24-32-2-26 18-14 14 6z" transform="translate(4 5)"/><path fill="#E8B79A" d="M46 6l17-3 5 72 28 10 7 24-11 46-46 3-25-32-2-26 17-14 14 6z"/><path fill="#D98F72" d="M68 75l28 10 7 24-24-9zM19 100l17-14 14 6 1 26-14 6z"/><path fill="none" stroke="#16181A" stroke-width="2.6" stroke-linecap="round" d="M68 98l-4 22M84 102l-4 20M96 108l-4 16M37 124l14-6 1-24"/><path fill="#F2F1EA" d="M48 9l12-2 1 15-12 1z"/><path fill="#16181A" d="M34 152l70-4 14 80H20z"/><path fill="#F2F1EA" d="M34 152l70-4 3 14-75 4z"/></svg>`;
const MAZO = `<svg class="mazo" viewBox="0 0 200 200" aria-hidden="true"><path fill="#F2F1EA" stroke="#16181A" stroke-width="2.5" stroke-linejoin="round" d="M84 74l14-10 92 116-16 12z"/><path fill="#B0420F" d="M20 74l74-58 34 42-74 58z"/><path fill="#16181A" opacity=".28" d="M36 62l9-7 34 42-9 7zM56 46l9-7 34 42-9 7zM76 30l9-7 34 42-9 7z"/><path fill="#8C330A" d="M12 72l12-10 40 50-12 10zM90 12l12-10 40 50-12 10z"/></svg>`;
const flecha = c => `<svg class="fl ${c}" viewBox="0 0 52 52" aria-hidden="true"><path fill="#16181A" d="${c === "i" ? "M4 26L28 6v12h20v16H28v12z" : "M48 26L24 6v12H4v16h20v12z"}"/></svg>`;
const MARTI = `<svg viewBox="0 0 200 200" aria-hidden="true"><path fill="currentColor" d="M84 74l14-10 92 116-16 12zM12 72L102 2l40 50-90 70z"/></svg>`, OJO = `<svg viewBox="0 0 40 40" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3.4" stroke-linejoin="round" d="M3 20L20 9l17 11-17 11z"/><circle cx="20" cy="20" r="5.5" fill="currentColor"/></svg>`;
// Fondo de papel: sol, cerros y nubes. Cambia con cada rival.
const fondo = r => { const n = (k, a) => ((r * 37 + k * 53) % 17) / 17 * a, cerro = (y, k, o) => `<path fill="#16181A" opacity="${o}" d="M-20 820V${y + n(k, 60)}L${60 + n(k + 1, 40)} ${y - 60 - n(k, 40)}L${130 + n(k + 2, 30)} ${y + 10}L${230 + n(k + 3, 40)} ${y - 90 - n(k + 1, 40)}L${330 + n(k, 20)} ${y - 10}L420 ${y - 70}V820Z"/>`, nube = (x, y, e) => `<path fill="#F2F1EA" opacity=".55" transform="translate(${x} ${y}) scale(${e})" d="M0 20L14 6 32 8 44-6 66-2 76 10 96 8 108 20Z"/>`; return `<svg class="fondo" viewBox="0 0 390 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="${195 + n(1, 60) - 30}" cy="330" r="168" fill="#F2F1EA" opacity=".34"/><g class="nubes">${nube(8 + n(2, 40), 150 + n(3, 60), .9)}${nube(262 + n(4, 20), 205 + n(5, 70), 1.05)}</g>${cerro(560, 1, .08)}${cerro(640, 4, .1)}</svg>`; };
const marca = () => `<div class="marca"><div class="a">${MARTI}${Array.from({ length: META }, (_, i) => `<i class="${i < P.si ? "on" : ""}"></i>`).join("")}</div><div class="b">${Array.from({ length: META }, (_, i) => `<i class="${i >= META - P.no ? "on" : ""}"></i>`).join("")}${OJO}</div></div>`;
const vista = (h, bg, c = "") => { turno++; A.className = c; A.style.setProperty("--bg", bg); A.innerHTML = h; };
const lenguas = () => `<div class="len">${[["es", "Español"], ["ko", "한국어"]].map(([l, n]) => `<button data-l="${l}" class="${l === lang ? "on" : ""}">${n}</button>`).join("")}</div>`;

/* ---------- la partida ---------- */
function partida(rival, truco, primera = false) {
  P = { rival, truco, si: 0, no: 0, h: [], primera, ocupado: false, inv: 1, sen: 0, cree: [0, 0], rt: [], dicho: null };
  vista(`${fondo(rival)}${primera ? lenguas() : ""}${marca()}<div class="boca" id="b">${primera ? T().tit : T().entra[truco] || T().animales[rival]}</div><div class="esc" id="e">${cara(rival, "entra")}${MAZO}</div><div class="mano" id="m">${flecha("i")}${MANO}${flecha("d")}</div>`, BG[rival], truco === 3 ? "noche" : "");
  if (primera) { $(".marca").style.visibility = "hidden"; $("#m").insertAdjacentHTML("afterend", `<p class="regla" style="position:relative;z-index:4;text-align:center;background:var(--bg);margin:0 -22px -20px;padding:10px 22px calc(18px + env(safe-area-inset-bottom))">${T().regla}</p>`); }
  mano(); lanza(primera || truco ? 1100 : 700);
}
const K = () => $("#e .cara"), pose = (c, ms) => { const k = K(); if (!k) return; k.setAttribute("class", "cara " + c); void k.getBoundingClientRect(); if (ms) setTimeout(() => k.isConnected && k.classList.remove(...c.split(" ").filter(x => x === "late")), ms); };
const gira = g => K()?.style.setProperty("--g", g), dice = s => { const b = $("#b"); if (b) { b.textContent = s; b.className = "boca"; void b.offsetWidth; b.className = "boca sube"; } };
const lado = d => d < 0 ? T().izq : T().der;
// El animal decide antes de que la persona mueva la mano. Voltea al lado contrario del que cree que va a señalar.
const LENTO = new URLSearchParams(location.search).has("lento"), mayus = s => s.replace(/^./, c => c.toUpperCase());
function lanza(pausa) {
  const t = ++turno, { truco } = P; P.ocupado = false; P.t0 = 0; const u = P.h.at(-1);
  P.plan = truco === 5 ? (u ? u.d * P.inv : azar([-1, 1])) : -adivina(G.h); if (truco !== 5 && Math.random() < .14) P.plan *= -1;
  // La seña: hacia dónde parece que va. Al tercer golpe el animal se da cuenta y le da vuelta al truco.
  P.sen = truco === 1 || truco === 4 ? -P.plan * P.inv : truco === 2 || truco === 3 ? P.plan * P.inv : 0;
  const vel = Math.max(290, (truco === 4 ? 340 : 500) - (P.si + P.no) * 18); let n = 0;
  setTimeout(() => {
    if (t !== turno) return; pose(""); gira(0); K()?.style.setProperty("--mx", 0); P.dijo = truco === 2; if (P.dijo) dice(mayus(pon(azar(T().voyA), { l: lado(P.sen) })));
    const late = () => {
      if (t !== turno || !K()) return; const i = n % 3; if (!(P.primera && !P.h.length) && !P.dijo) { $("#b").innerHTML = Array.from({ length: i + 1 }, (_, k) => `<span class="${k === i ? "ya" : ""}">${T().cham[k]}${k < i ? "," : ""}</span>`).join("&nbsp;"); } Son.tambor(i === 2); pose("late", 170);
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
  m.style.setProperty("--x", d * 95); A.classList.add("jugo"); $(".regla")?.remove(); $(".len")?.remove(); $(".marca").style.visibility = ""; Son.aire(); if (P.truco === 3) A.classList.add("luz");
  $(".reloj")?.remove(); const n = { d, g }, cayo = P.sen === d; P.h.push(n); G.h.push(n); if (P.sen) { P.cree[1]++; cayo && P.cree[0]++; } if (P.t0) P.rt.push((performance.now() - P.t0) / 1000); P.dijo = 0; K().style.setProperty("--mx", 0);
  if (g) { P.si++; pose("asusta"); gira(d); await espera(210); if (t !== turno) return; golpe(P.si === META); dice(azar(P.truco && P.si > 1 ? T().caza : T().ay)); }
  else { P.no++; pose("pillo"); gira(-d); await espera(190); if (t !== turno) return; pose("pillo rie"); Son.burla(); vib(25); dice(P.truco ? azar(cayo && !g ? T().crei : T().libra) : u && u.d === d && u.g ? T().mismo : u && u.d !== d && !u.g ? T().cambio : u && u.d === d ? pon(T().otraVez, { l: lado(d) }) : azar(T().libra)); }
  $(".marca").outerHTML = marca(); await espera(g ? P.si === META ? 1050 : 760 : 900); if (t !== turno) return; m.style.setProperty("--x", 0); A.classList.remove("luz");
  if (P.si >= META || P.no >= META) return fin(P.si >= META);
  if (g && P.si === 3 && P.truco) { P.inv = -1; pose("pillo"); gira(0); dice(azar(T().harto)); await espera(1250); if (t !== turno) return; }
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
    if (v) { P.dicho = n[0]; pose("pillo rie"); Son.burla(); dice(n[1] || T().acerte); await espera(n[1] ? 1900 : 950); } else { dice(n[2] || T().gratis); pose("asusta"); await espera(n[2] ? 1500 : 700); if (u !== turno) return; if (raiz || n[4] && !P.regalo) { P.regalo = 1; P.si++; $(".marca").outerHTML = marca(); golpe(P.si === META); await espera(1000); } if (u !== turno) return; if (P.si >= META) return fin(true); }
    if (u !== turno) return; if (raiz) return carta(raiz[v ? "y" : "n"]); lanza(200);
  };
}

/* ---------- final ---------- */
function fin(g) {
  let m = mania(P.h); const [a, b] = P.cree, tr = ["", "ojos", "voz", "ojos", "amago"][P.truco], prom = P.rt.reduce((x, y) => x + y, 0) / (P.rt.length || 1);
  // Con truco, lo honesto es contar cuánto le creyó a la seña; sin seña, cuánto tardó.
  if (P.truco) m = b > 2 && a / b >= .6 ? { k: tr + 1, a, b } : b > 2 && a / b <= .4 ? { k: tr + 0, a, b } : { k: "tiempo", s: lang === "ko" ? prom.toFixed(1) : prom.toFixed(1).replace(".", ",") }; const h = T().h[m.k].map(s => pon(s, m)), rival = P.rival, primera = P.primera; P.ocupado = true; Son.triunfo(g); vib([30, 60, 60]); if (g && !G.gan.includes(rival)) G.gan.push(rival); if (g) G.ronda++; guarda(); P.frase = P.dicho || h[0]; const sin = G.mio === null; if (!g && sin) G.salta = rival;
  vista(`${fondo(rival)}<div class="esc corta" style="margin-top:8px">${cara(rival, g ? "golpe" : "pillo rie")}</div><div class="man sube"><h1 style="margin-bottom:10px">${g ? T().gane : P.si === META - 1 ? T().porUna : T().perdi}</h1><small>${T().habito}</small><b>${h[0]}</b><p>${h[1]}</p></div>${!g ? `<p class="pista" style="text-align:center;margin:0 0 10px;font-size:16px">${T().pista[P.truco]}</p>` : ""}<button class="go" data-${g ? "sig" : "rev"}>${g ? sin ? T().peor : T().sigue : T().revancha}</button><button class="lk" data-w>${T().mandar}</button>`, BG[rival]);
  if (g) for (let i = 1; i <= 5; i++) chichon(i, A.querySelector(".cara")); if (!g && primera) $("[data-w]").insertAdjacentHTML("beforebegin", `<button class="lk" data-sig>${sin ? T().peor : T().sigue}</button>`);
}
// Mientras no se sabe quién viene, la sombra va cambiando de animal.
const sombras = () => { const t = turno; let i = 6; const z = setInterval(() => { const k = $(".sombra"); if (t !== turno || !k) return clearInterval(z); i = (i + 5) % 12; k.innerHTML = cara(i); }, 900); };
const meses = () => (vista(`${fondo(3)}<div class="esc corta sombra">${cara(6)}</div><h1 style="margin-top:14px">${T().mes}</h1><p class="sub">${T().porque}</p><div class="gr m3">${TX[lang].meses.map((x, i) => `<button data-m="${i + 1}">${x}</button>`).join("")}</div>`, "#E6D29C", "lista"), sombras());
const dias = () => (vista(`${fondo(3)}<div class="esc corta sombra">${cara(6)}</div><h1 style="margin-top:14px">${T().dia}</h1><div class="gr d7">${Array.from({ length: new Date(2024, G.m, 0).getDate() }, (_, i) => `<button data-d="${i + 1}">${i + 1}</button>`).join("")}</div>`, "#E6D29C", "lista"), sombras());
// Animal del mes según los términos solares (día aproximado, puede variar uno). El que más choca es el de enfrente en la rueda.
function presenta() {
  const corte = [6, 4, 6, 5, 6, 6, 7, 8, 8, 8, 7, 7][G.m - 1], mio = ((G.d >= corte ? G.m : G.m - 1) + 12) % 12; G.mio = mio; G.orden = [2, ...[6, 3, 9, 4].map(x => (mio + x) % 12).filter(x => x !== 2), mio, ...[1, 2, 5, 7, 8, 10, 11].map(x => (mio + x) % 12)].filter((x, i, l) => x !== 2 || !i ? l.indexOf(x) === i : false); if (G.ronda < 1) G.ronda = 1; guarda();
  const r = (mio + 6) % 12, a = T().animales, de = lang === "es" ? "d" + (a[mio].startsWith("el ") ? "el " + a[mio].slice(3) : "e " + a[mio]) : a[mio], cod = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 0xAC00) % 28 ? a : b);
  G.sigRival = r; vista(`${fondo(r)}<div class="fila" style="margin-top:auto">${cara(mio, "asusta")}${cara(r, "pillo entra")}</div><div class="man sube"><b>${pon(T().sos, { de })}</b><p>${pon(T().choca, lang === "es" ? { el: a[mio], el2: a[r] } : { el: cod(a[mio], "이랑", "랑"), el2: cod(a[r], "이에요", "예요") })}</p></div><button class="go" data-ya>${T().listo}</button>`, BG[r]); A.querySelectorAll(".cara").forEach((k, i) => k.style.setProperty("--g", i ? -1 : 1));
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
