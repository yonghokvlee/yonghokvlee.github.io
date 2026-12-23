// La pantalla del juego de una persona. Las reglas están en cadena.js.
import * as C from "./cadena.js"; import * as V from "./sonido.js"; import * as M from "./marimba.js"; import * as N from "./nativo.js"; import * as J from "./juego.js";
import { CARTAS, POR_N } from "./cartas.js"; import { PAPEL } from "./papel.js"; import { I } from "./iconos.js"; import { lluvia, escampa } from "./lluvia.js";

let X, G = null, E = null, turno = 0, listo = false, antes = [], modo = "", guardada = null, mirando = 0; // X: lo que presta la app. G: la partida, se guarda. E: la ronda. turno: si cambia, lo que estaba en marcha se detiene. antes: los cantos ya hechos, para regresar
const dormir = ms => new Promise(r => setTimeout(r, ms)), app = document.getElementById("app"), $ = q => app.querySelector(q);
const POR_ID = Object.fromEntries(CARTAS.map(c => [c.id, c])), osc = id => id === "luna" || id === "estrella", rnd = () => C.rnd0(`${G.semilla}|${G.i}`);
const NOTAS = [67, 69, 71, 74, 76, 79, 81, 83, 86, 88, 91, 93, 95, 98, 100, 103]; // sube con cada maíz
const PUNTA = { n: [50, 11, 0], e: [89, 50, 90], s: [50, 89, 180], o: [11, 50, 270], a: [14, 14, 315], b: [86, 14, 45], d: [86, 86, 135], c: [14, 86, 225] };
const dibujo = f => `<svg class="fl" viewBox="0 0 100 100" aria-hidden="true">${[...C.FIG[f]].map(c => { const [x, y, a] = PUNTA[c.toLowerCase()]; return `<path transform="translate(${x} ${y}) rotate(${a})" d="${c < "a" ? "M0-10L15 5H-15ZM0 6L15 21H-15Z" : "M0-11L14 7H-14Z"}"/>`; }).join("")}</svg>`;
const ficha = (f, k, x = "", a = "canta") => `<button class="fi${osc(f) ? " osc" : ""} ${x}" data-a="${a}" data-v="${k}" style="--papel:${PAPEL[f]}" aria-label="${POR_ID[f].nombre}"><img src="cartas/${f}-p.webp" alt="" draggable="false">${dibujo(f)}</button>`;
const cas = k => $(".tab").children[k], dice = h => { const e = $(".burbuja"); if (e) { e.innerHTML = h; e.classList.remove("nueva"); void e.offsetWidth; e.classList.add("nueva"); } };

export function iniciar(x) { X = x; turno++; escampa(); G = X.S.solo?.ay ? X.S.solo : nuevo(); empieza(); }
const nuevo = () => ({ semilla: Math.random().toString(36).slice(2), i: 0, vez: 0, vidas: 3, ay: { atras: 0, siembra: 0, cambia: 0 }, larga: 0, primera: !X.S.veces });
export function parar() { turno++; listo = false; V.callar(); M.parar(); }
export function vuelve() { if (E && $(".tab")) empieza(); }
const guarda = () => { X.S.solo = G; X.guardar(); };

/* ---------- La ronda ---------- */
const arma = () => { const q = `${G.semilla}|${G.i}`; if (guardada?.q !== q) guardada = { q, E: C.ronda(G.i, rnd(), G.primera) }; return structuredClone(guardada.E); }; // al repetir sale la misma: así sirve lo aprendido
const regla = T => `<b>${T.nombres[E.R.id]}</b>${T.reglas[E.R.id]}${E.R.con ? ` ${T.reglas[E.R.con]}` : ""}`;
function empieza(pista) {
  const t = ++turno, T = X.T; E = arma(); E.inicio = structuredClone(E); antes = []; modo = ""; N.despierta(true); X.vista("solo"); X.quitarHoja();
  X.pintar(`${X.barra("equis", "dejar", T.cerrar, T.rival(G.i + 1), `<span class="vidas" role="img" aria-label="${T.vidas(G.vidas)}">${[0, 1, 2].map(i => `<i class="${i < G.vidas ? "" : "no"}">${I.corazon}</i>`).join("")}</span>`)}
  <div class="solo"><div class="rival"><span class="fot">${X.img(E.R.id)}</span><p class="burbuja"></p><b class="cuantos" aria-hidden="true"></b></div>
  <div class="caja4"><div class="tab" style="--giro:0deg">${E.car.map((f, k) => ficha(f, k)).join("")}</div></div>
  <div class="cantos"></div><div class="ayus"></div></div>`);
  refresca(); dice(G.primera ? T.primero : regla(T)); if (G.debe) return escoge(); // la cerraron antes de escoger su ayuda
  cantos(); if (X.S.musica !== false) M.empezar(); M.tension(false); if (G.primera || G.vez) { ofrece(t); if (pista) { cas(E.sol[0]).classList.add("pista"); dice(`<b>${X.tra(POR_ID[E.car[E.sol[0]]]) || POR_ID[E.car[E.sol[0]]].nombre}</b>${T.empiece}`); } } else demuestra(t);
}
/** Antes del primer canto se ve la maña del rival: la rana salta, las flechas giran, el diablito las tapa. */
async function demuestra(t) {
  const R = E.R, son = k => [...$(".tab").children].filter((e, i) => E[k][i]); if (R.tapa) son("tapa").forEach(e => e.classList.remove("ta")); await dormir(R.tapa ? 1700 : 450); if (t !== turno) return;
  if (R.dura) for (const e of son("du")) { golpe(e, "otra"); M.nota(52, .8); await dormir(170); if (t !== turno) return; }
  if (R.pi) for (const e of son("pi")) { golpe(e, "otra"); M.nota(45, .8); await dormir(170); if (t !== turno) return; }
  if (R.tapa) for (const e of son("tapa")) { e.classList.add("ta"); M.nota(60, .6); await dormir(80); if (t !== turno) return; }
  if (R.gira) { giro(1); M.nota(62, .8); await dormir(600); if (t !== turno) return; giro(0); await dormir(450); if (t !== turno) return; }
  if (R.come) { brinca(); M.nota(48, 1); await dormir(500); if (t !== turno) return; } ofrece(t);
}
const brinca = () => $(".rival .fot").animate([{ transform: "none" }, { transform: "scale(1.3) translateY(-6px)" }, { transform: "none" }], { duration: 420, easing: "ease-out" });
/** Deja la pantalla igual que el estado. */
function refresca() { [...$(".tab").children].forEach((e, k) => { e.classList.remove("falto", "toc", "pista"); for (const [c, v] of [["ll", E.ya[k]], ["du", E.du[k]], ["pi", E.pi[k]], ["ta", E.tapa[k]]]) e.classList.toggle(c, !!v); }); salta(E.giro); ayudas(); }
function cantos() {
  const T = X.T, faltan = C.libres(E).length, e = $(".cantos"); e.classList.toggle("ultimo", E.c === 1);
  e.innerHTML = `<div class="filas" role="img" aria-label="${T.quedan(E.c)}">${Array.from({ length: E.inicio.c }, (_, i) => `<i class="maiz${i < E.c ? "" : " no"}"></i>`).join("")}</div><p>${E.c === 1 ? T.ultimo : T.quedan(E.c)}<small>${T.porLlenar(faltan)}</small></p>`; ayudas();
}
const ICO = { atras: I.repite, siembra: '<i class="maiz"></i>', cambia: I.cambia };
function ayudas() { const e = $(".ayus"); if (e) e.innerHTML = C.AYUDAS.filter(a => G.ay[a]).map(a => `<button class="ayu${modo === a ? " va" : ""}" data-a="ayuda" data-v="${a}"${a === "atras" && !antes.length || a === "cambia" && !E.c || a === "siembra" && !E.c && G.ay.siembra < C.libres(E).length ? " disabled" : ""}>${ICO[a]}${X.T.ayudas[a][0]}${G.ay[a] > 1 ? ` <b>${G.ay[a]}</b>` : ""}</button>`).join(""); }
function ofrece(t) {
  if (t !== turno) return; $(".tab").classList.add("elige"); [...$(".tab").children].forEach((e, k) => e.classList.toggle("toc", E.mano.includes(k))); listo = true; M.tension(E.c === 1);
  V.adelantar(E.mano.map(k => "n" + POR_ID[E.car[k]].n));
}
/** Con el dedo encima se ve a dónde tira la figura y a dónde tiran esas. No dice cómo termina: eso hay que pensarlo. */
function mira(k) {
  olvida(); if (!listo || modo || !E.mano.includes(k)) return; mirando = Date.now(); if (E.tapa[k]) return; const sigue = l => [...new Set(l.filter(a => !E.tapa[a] && !E.du[a] && !E.pi[a]).flatMap(a => C.tirosDe(C.flechas(E, a), a)))], uno = sigue([k]).filter(a => !E.pi[a]), dos = sigue(uno).filter(a => a !== k && !E.pi[a] && !uno.includes(a));
  uno.forEach(a => cas(a).classList.add("m1")); dos.forEach(a => cas(a).classList.add("m2"));
}
function olvida() { app.querySelectorAll(".m1,.m2").forEach(e => e.classList.remove("m1", "m2")); }
app.addEventListener("pointerdown", e => { const b = e.target.closest(".tab .fi"); mirando = 0; if (b && X) mira(+b.dataset.v); });
for (const x of ["pointerup", "pointercancel", "pointerleave"]) app.addEventListener(x, olvida);
app.addEventListener("contextmenu", e => { if (e.target.closest(".tab")) e.preventDefault(); });
/** Toca una de las tres. */
export async function canta(k) {
  const vio = mirando && Date.now() - mirando > 480; mirando = 0; if (vio) return dice(X.T.toque);
  if (!listo || !E.mano.includes(k)) { if (listo) { golpe(cas(k), "no"); V.efecto("no"); dice(X.T.brillan); } return; }
  listo = false; const t = turno, T = X.T; N.vibra(); await V.despertar(); if (t !== turno) return; const c = POR_ID[E.car[k]]; $(".tab").classList.remove("elige"); [...$(".tab").children].forEach(e => e.classList.remove("toc", "pista"));
  dice(`<b class="can">${c.nombre}</b>${X.tra(c)}`); const voz = V.decir(["n" + c.n]); await dormir(220); if (t !== turno) return;
  const r = C.canta(E, k); await corre(r, t, 1); if (t !== turno) return; const era = E; antes.push(E); E = { ...r.E, inicio: E.inicio }; G.larga = Math.max(G.larga, r.golpes); cantos();
  if (r.llena) return gana(voz, t);
  if (r.come >= 0) { const e = cas(r.come); e.classList.add("falto"); brinca(); await dormir(330); if (t !== turno) return; M.nota(48, 1); e.classList.remove("ll"); await vuela(e, $(".rival .fot"), 480); if (t !== turno) return; e.classList.remove("falto"); brinca(); dice(T.comio); }
  if (E.gira) { await dormir(260); if (t !== turno) return; M.nota(62, .8); giro(E.giro || 4); if (!E.giro) setTimeout(() => t === turno && salta(0), 420); await dormir(420); if (t !== turno) return; }
  cantos(); if (!E.c) return seacabo(t);
  if (G.primera) dice(T.otraVez); else if (G.i === 1 && antes.length === 1) dice(T.dobles); else if (!era.come) dice(r.golpes >= 9 ? T.vaya : T.faltan(C.libres(E).length));
  await dormir(era.come ? 350 : 120); ofrece(t);
}
/** Sin cantos y con el cartón a medias: si una ayuda todavía alcanza, no se ha perdido. */
function seacabo(t) {
  const f = C.libres(E).length, T = X.T; if (!G.ay.atras && G.ay.siembra < f) return pierde(t);
  M.tension(true); dice(T.faltan(f)); $(".cantos").innerHTML = `<p>${T.espere}</p><button class="liga" data-a="rendirse">${T.rendirse}</button>`; ayudas(); $(".ayus").classList.add("urge");
}
export function rendirse() { if (!E.c) pierde(turno); }
export async function ayuda(a) {
  if (!G.ay[a] || !(listo || !E.c)) return; const t = turno; await V.despertar(); if (t !== turno) return; const T = X.T;
  if (modo === "siembra") { modo = ""; $(".tab").classList.remove("poner"); ayudas(); if (a === "siembra") return; }
  if (a === "siembra") { modo = a; $(".tab").classList.add("poner"); ayudas(); return dice(T.siembre); }
  if (a === "atras" && antes.length) { const i = E.inicio; E = { ...antes.pop(), inicio: i }; M.nota(55, 1); } else if (a === "cambia" && E.c) { E = { ...C.cambia(E), inicio: E.inicio }; M.golpe("carta"); } else return;
  gasta(a); refresca(); cantos(); dice(T.piense); ofrece(t);
}
const gasta = a => { G.ay[a]--; modo = ""; $(".ayus").classList.remove("urge"); N.vibra(); guarda(); };
export async function pone(k) {
  if (E.ya[k] || E.pi[k]) return golpe(cas(k), "no"); const t = turno; listo = false; $(".tab").classList.remove("poner", "elige"); antes.push(E); const r = C.siembra(E, k); E = { ...r.E, inicio: E.inicio }; gasta("siembra"); refresca(); M.nota(88, 1.2); cantos();
  if (r.llena) return gana(Promise.resolve(), t); if (!E.c) return seacabo(t); ofrece(t);
}
const giro = g => $(".tab").style.setProperty("--giro", g * 90 + "deg"), salta = (g = 0) => { const e = $(".tab"); e.classList.add("quieto"); giro(g); void e.offsetWidth; e.classList.remove("quieto"); };
/** La cadena a la vista: un maíz salta de figura en figura, cada uno con su nota. Al final va más despacio, para que se sufra. */
async function corre(r, t, lento) {
  let n = 0, faltan = C.libres(E).length; const num = $(".cuantos"), total = r.golpes;
  for (const [o, ola] of r.olas.entries()) {
    const cerca = r.llena && faltan <= 3 && o > 1, paso = Math.max(90, 190 - o * 14) * (cerca ? 2 : 1) * lento;
    if (o) await Promise.all(ola.map(([a, de]) => vuela(cas(de), cas(a), paso))); if (t !== turno) return;
    for (const [a, , que] of ola) {
      const e = cas(a); e.classList.remove("ta");
      if (que === "dura") { e.classList.remove("du"); golpe(e, "no"); M.nota(52, 1); continue; }
      if (que === "nueva") { e.classList.add("ll"); faltan--; } else golpe(e, "otra"); M.nota(NOTAS[Math.min(15, n)], .9 + n * .03); n++; if (n % 3 === 1) N.vibra();
      if (n > 1) { num.textContent = "×" + n; num.style.setProperty("--n", n); num.classList.remove("ve"); void num.offsetWidth; num.classList.add("ve"); } if (ola.length > 1) await dormir(30); if (t !== turno) return;
    }
    if (o > 1) $(".tab").animate([{ transform: `scale(${1 + Math.min(.06, o * .012)}) rotate(${o % 2 ? .5 : -.5}deg)` }, { transform: "none" }], 140); await dormir(o ? 25 : 70);
  }
  if (total >= 12) { app.animate([{ transform: "translate(5px,-4px)" }, { transform: "translate(-5px,3px)" }, { transform: "none" }], { duration: 80, iterations: 3 }); document.body.classList.add("chispa"); setTimeout(() => document.body.classList.remove("chispa"), 260); } if (total >= 8) M.golpe("carta");
  if (total > 4) { num.classList.add("fin"); await dormir(480); } else await dormir(200); num.classList.remove("ve", "fin");
}
function golpe(e, c) { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); setTimeout(() => e.classList.remove(c), 260); }
function vuela(de, a, ms) {
  const p = de.getBoundingClientRect(), q = a.getBoundingClientRect(), s = document.createElement("i"), dx = q.x + q.width / 2 - p.x - p.width / 2, dy = q.y + q.height / 2 - p.y - p.height / 2; s.className = "vuela"; s.style.left = p.x + p.width / 2 - 14 + "px"; s.style.top = p.y + p.height / 2 - 14 + "px"; document.body.append(s);
  return s.animate([{ transform: "none" }, { transform: `translate(${dx / 2}px,${dy / 2 - 14}px) scale(1.6)`, offset: .5 }, { transform: `translate(${dx}px,${dy}px)` }], { duration: ms, easing: "cubic-bezier(.4,0,.9,.7)" }).finished.catch(() => {}).finally(() => s.remove());
}

/* ---------- Ganar: se escoge una ayuda, ya sabiendo quién sigue ---------- */
async function gana(voz, t) {
  const T = X.T, usados = E.inicio.c - E.c; await Promise.race([voz, dormir(350)]); if (t !== turno) return;
  const g = document.createElement("div"); g.className = "gritar"; g.innerHTML = "<span>¡Lotería!</span>"; app.append(g); V.decir(["loteria"]); M.parar(); M.golpe("gana"); lluvia(); N.vibra(true);
  $(".ayus").innerHTML = ""; const c = $(".cantos"); c.classList.remove("ultimo"); c.innerHTML = `<p>${usados === 1 ? T.deUna : E.c ? T.enCantos(usados) : T.justo}</p>`;
  J.anotarDia(X.S, J.dia()); X.S.veces = (X.S.veces || 0) + 1; G.i++; G.vez = 0; G.primera = false; G.debe = true; guarda(); await dormir(1200); if (t !== turno) return; arma(); await dormir(500); if (t !== turno) return; empieza();
}
function escoge() {
  const T = X.T; $(".solo").classList.add("premia"); M.golpe("carta"); $(".caja4").innerHTML = `<h2>${T.escoja}</h2>${C.AYUDAS.map(a => `<button class="opcion" data-a="escogeAyuda" data-v="${a}"><span>${ICO[a]}</span><b>${T.ayudas[a][0]}<small>${T.ayudas[a][1]}</small></b></button>`).join("")}`;
}
export async function escogeAyuda(a) { if (!G.debe) return; delete G.debe; G.ay[a]++; guarda(); N.vibra(); M.nota(79); await V.despertar(); empieza(); }

/* ---------- Perder: se ve qué faltó y cómo se ganaba ---------- */
async function pierde(t) {
  const T = X.T, faltan = C.libres(E); M.parar(); G.vidas--; G.vez++; X.S.veces = (X.S.veces || 0) + 1; G.primera = false; J.anotarDia(X.S, J.dia()); if (G.vidas) guarda(); else { fin(); } const vidas = G.vidas;
  faltan.forEach(k => cas(k).classList.add("falto")); V.efecto("pierde"); $(".vidas").children[vidas]?.classList.add("no"); dice(`<b>${T.faltaron(faltan.length)}</b>`); await dormir(500); if (t !== turno) return;
  $(".ayus").innerHTML = ""; $(".cantos").classList.remove("ultimo"); $(".cantos").innerHTML = `<div class="fila"><button class="btn b2" data-a="${vidas ? "pista" : "verSolucion"}">${vidas ? T.pista : T.verComo}</button><button class="btn" data-a="${vidas ? "otraRonda" : "finSolo"}">${vidas ? T.intentar : T.terminarSolo}</button></div>`;
}
export async function verSolucion(b) {
  const t = ++turno, T = X.T, sol = E.inicio.sol, fin = $(".cantos").innerHTML; b.disabled = true; E = { ...structuredClone(E.inicio), inicio: E.inicio }; refresca(); $(".ayus").innerHTML = "";
  for (const [n, k] of sol.entries()) {
    dice(`<b>${n + 1}. ${POR_ID[E.car[k]].nombre}</b>${X.tra(POR_ID[E.car[k]])}`); cas(k).classList.add("toc"); await dormir(650); if (t !== turno) return; cas(k).classList.remove("toc"); const r = C.canta(E, k); await corre(r, t, .8); if (t !== turno) return; E = { ...r.E, inicio: E.inicio };
    if (r.come >= 0) { await vuela(cas(r.come), $(".rival .fot"), 250); if (t !== turno) return; cas(r.come).classList.remove("ll"); } if (E.gira && !r.llena) { giro(E.giro || 4); await dormir(400); if (t !== turno) return; if (!E.giro) salta(0); }
  } dice(T.asiSe); $(".cantos").innerHTML = fin;
}
export const otra = () => empieza(), pista = () => empieza(true);
let ultima = null;
function fin() { const S = X.S; ultima = { i: G.i, larga: G.larga, record: G.i > (S.lejos || 0), cartas: S.cartasDia !== J.dia() ? J.premio(S.album, 2, Math.random) : [] }; S.lejos = Math.max(S.lejos || 0, G.i); if (ultima.cartas.length) S.cartasDia = J.dia(); for (const n of ultima.cartas) S.album[n] = (S.album[n] || 0) + 1; S.larga = Math.max(S.larga || 0, G.larga); S.solo = null; X.guardar(); }
export function final() {
  const T = X.T, S = X.S, u = ultima, r = J.rachaViva(S, J.dia()); turno++; X.vista("premio"); N.despierta(false); V.efecto("carta");
  X.pintar(`${X.barra("equis", "inicioSolo", T.cerrar)}<div class="medio"><h2>${T.vencio(u.i)}</h2><p>${u.record ? `${T.record} ` : S.lejos ? `${T.mejorSolo(S.lejos)}. ` : ""}${r > 1 ? T.racha(r) : ""}</p><div class="logro"><b>×${u.larga}</b><span>${T.cadena}</span></div>${u.cartas.length ? `<div class="premios">${u.cartas.map((n, i) => `<div style="--papel:${PAPEL[POR_N[n].id]};animation-delay:${i * .14}s">${X.img(POR_N[n].id)}<span${osc(POR_N[n].id) ? ' style="color:var(--hueso)"' : ""}>${X.tra(POR_N[n]) || POR_N[n].nombre}</span></div>`).join("")}</div><p>${T.nuevas(u.cartas.length)}</p>` : ""}</div>
  <div class="pie"><button class="btn grande" data-a="otraSolo">${T.otra}</button><div class="fila"><button class="btn b2" data-a="compartir">${I.comparte}${T.compartir}</button><button class="btn b2" data-a="inicioSolo">${T.inicio}</button></div></div>`);
}
export const resumen = () => [ultima.i, ultima.larga];
export const prueba = { get E() { return E; }, get G() { return G; }, get listo() { return listo && !modo; }, C }; // para las pruebas
