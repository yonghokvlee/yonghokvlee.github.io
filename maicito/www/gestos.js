// Lotería de gestos: el teléfono en medio, un lado frente al otro. Uno ve su carta en secreto y la actúa; el primero que la toca de su lado se la lleva.
import * as V from "./sonido.js"; import * as M from "./marimba.js"; import * as N from "./nativo.js";
import { CARTAS } from "./cartas.js"; import { PAPEL } from "./papel.js"; import { TURNO, VENTAJA, APURO, nuevo, dos, toca, pasa } from "./gestos-reglas.js"; import { lluvia, escampa } from "./lluvia.js";

let X, G = null, turno = 0, quedan = 0, reloj = null, listo = false;
const app = document.getElementById("app"), $ = q => app.querySelector(q), dormir = ms => new Promise(r => setTimeout(r, ms)), POR = Object.fromEntries(CARTAS.map(c => [c.id, c]));
const osc = id => id === "luna" || id === "estrella" ? " osc" : "", nom = id => X.tra(POR[id]) || POR[id].nombre, solo = id => nom(id).replace(/^(El|La|Las|The) /, "").replace(/^./, x => x.toUpperCase());
const FRIJOL = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M28 14C48 2 82 16 88 44C94 72 74 94 52 90C36 87 40 72 34 62C28 52 10 52 10 36C10 26 18 19 28 14Z" fill="#2A2320" stroke="#FBF3DF" stroke-width="7" paint-order="stroke" stroke-linejoin="round"/><path d="M40 22C54 17 70 26 76 40" fill="none" stroke="#8B7A6C" stroke-width="6" stroke-linecap="round"/><path d="M31 58C38 57 42 62 43 69" fill="none" stroke="#FBF3DF" stroke-width="5" stroke-linecap="round"/></svg>`;
const ficha = l => l ? `<i class="fic fri">${FRIJOL}</i>` : '<i class="fic mai"></i>';
/** El marcador dura la reunión: ocho horas después de la última partida empieza de cero (a medianoche no, que la fiesta sigue). */
const S = () => { const g = X.S.gestos ||= { gan: [0, 0] }; g.ya ||= g.gan[0] + g.gan[1] > 0; if (g.gan[0] + g.gan[1] && Date.now() - (g.t || 0) > 8 * 36e5) g.gan = [0, 0]; return g; };
const mitad = l => `<section class="mitad l${l}" data-l="${l}" aria-label="${X.T.equipos[l]}"><div class="tab ges">${G.ord[l].map((k, p) => { const f = G.car[k], d = G.de[k]; return `<button class="fi${osc(f)}${dueño(d, l)}" data-p="${p}" style="--papel:${PAPEL[f]}" aria-label="${POR[f].nombre}">${X.img(f)}${d === l ? ficha(d) : ""}</button>`; }).join("")}</div><div class="tapa" hidden></div></section>`;
const mesa = centro => X.pintar(`<div class="mesa2">${mitad(1)}<div class="medianera">${centro}</div>${mitad(0)}</div>`);
const marcas = x => `<span class="marcador">${ficha(x)}<em>${S().gan[x]}</em><em>${S().gan[1 - x]}</em>${ficha(1 - x)}</span>`;
const FILA = `<span class="forma" aria-hidden="true">${[..."000111000"].map(x => `<i${x > 0 ? ' class="x"' : ""}></i>`).join("")}</span>`;
/** En el cartón de un lado, solo lo suyo lleva ficha: lo que ganó el otro queda apagado, para que nadie cuente una línea que no es. */
const dueño = (d, l) => d == null ? "" : d === l ? " puesta e" + d : " puesta ida";
const equis = (a = "dejarGestos") => X.barra("equis", a, X.T.cerrar);

/** La primera vez, las reglas son esta tira y nada más: se repite sola de cara a los dos lados mientras se acomodan. */
const nueva = () => !S().ya, tira = () => `<div class="reglas">${["_actua1", "_toca", "_roban"].map((id, i) => `<figure style="--i:${i}"><div>${X.img(id, false)}${i ? "" : X.img("_actua2", false)}</div><figcaption>${X.T.pasos[i]}</figcaption></figure>`).join("")}</div>`;
/** Antes de empezar, el teléfono en medio enseña dónde se sienta cada lado. */
export function iniciar(x) {
  X = x; parar(); escampa(); X.vista("gestos"); X.quitarHoja(); X.S.modo = "gestos"; N.despierta(true); G = nuevo(Math.random, S().sale || 0, nueva()); const T = X.T, l = G.act; mesa(`<p class="alla">${T.gesComo}</p>${FILA}<p>${T.gesComo}</p>${equis()}`); const cl = "toca llena", lugar = (q, x) => (nueva() ? `<div class="quien">${ficha(q)}<b>${T.equipos[q]}</b></div>${tira()}` : `<b>${T.equipos[q]}</b>${marcas(q)}`) + (x ? `<small>${x}</small>` : "");
  tapa(l, `${lugar(l, nueva() ? T.aquiEmpiezan : T.empiezan)}<button class="btn" data-a="verGestos">${T.tomarlo}</button>`, cl); tapa(1 - l, lugar(1 - l, nueva() ? T.aquiBuscan : ""), cl);
}
/** La partida se guarda después de cada carta: si cierran la app o entra una llamada, sigue donde iba. */
const anota = () => { X.S.mimica = { ...G, k: null, fuera: [false, false], t: Date.now() }; X.guardar(); };
export const sirve = g => !!g && Date.now() - g.t < 6 * 36e5 && g.car?.length === 9 && g.car.every(id => POR[id]) && g.de?.length === 9 && g.ord?.length === 2 && g.ord.every(o => new Set(o).size === 9 && o.every(k => k >= 0 && k < 9));
export const van = g => [0, 1].map(l => g.de.filter(d => d === l).length);
export function retomar(x) { X = x; parar(); escampa(); X.vista("gestos"); X.quitarHoja(); X.S.modo = "gestos"; N.despierta(true); const { t, ...g } = X.S.mimica; G = g; G.viva = true; mesa(""); turnoDe(); }
export function parar() { turno++; listo = false; clearInterval(reloj); V.callar(); M.parar(); }
/** Pantalla secreta: las dos cartas llegan boca abajo; quien actúa se aparta, las voltea y escoge una. */
let volteada = 0, abierta = 0, espera = 0;
export function ver() {
  abierta = performance.now(); parar(); escampa(); const T = X.T, par = G.par ||= dos(G), l = G.act; if (G.viva) anota(); M.golpe("carta");
  const mio = G.de.some(d => d != null) ? `<div class="mio"><div class="tab">${G.ord[l].map(k => `<i class="fi${osc(G.car[k])}${dueño(G.de[k], l) || (par.includes(k) ? " cual" : "")}" style="--papel:${PAPEL[G.car[k]]}">${X.img(G.car[k])}${G.de[k] === l ? ficha(l) : ""}</i>`).join("")}</div></div><small class="asi">${T.suCarton}</small>` : ""; // cuál le sirve a su línea
  X.pintar(`<div class="fondo a${l}"></div>${equis("salirGestos")}<div class="medio secreta tapada${mio ? " con" : ""} a${G.act}"><div class="quien">${ficha(l)}<b>${T.equipos[l]}</b></div><h2>${T.apartese}</h2><div class="par" data-a="voltear">${par.map(k => { const id = G.car[k]; return `<button class="carta${osc(id)}" data-a="actuar" data-v="${k}" style="--papel:${PAPEL[id]}"><div class="fig">${X.img(id, false)}</div><div class="nom">${solo(id)}</div></button>`; }).join("")}</div>${mio}<p>${T.sinTocar}</p></div><div class="pie"><button class="btn grande" data-a="voltear">${T.verMias}</button></div>`);
}
export function voltear() { const e = $(".tapada"); if (!e || performance.now() - abierta < 400) return; e.classList.remove("tapada"); delete e.querySelector(".par").dataset.a; // el dedo que agarró el teléfono no las destapa
  $(".pie").style.visibility = "hidden"; e.querySelector("h2").textContent = X.T.escojaGes; volteada = performance.now(); M.golpe("carta"); }
/** Ya escogió: deja el teléfono en medio y a la cuenta de tres corre el tiempo para los dos lados. */
export async function actuar(k) {
  if (!G || G.k != null || performance.now() - volteada < 600) return; G.viva = true; anota(); G.k = k; // el dedo que volteó no escoge
  const t = ++turno, T = X.T; await V.despertar(); if (t !== turno) return;
  mesa(`<div class="pon"><b class="tres">3</b><span>${T.enLaMesa}</span></div>`); $(".mesa2").classList.add("quieta"); for (const l of [0, 1]) tapa(l, `${ficha(l)}<b>${T.equipos[l]}</b>${l === G.act ? `<small>${T.unToque}</small>` : `<small>${T.robar}</small>`}`, "lado");
  for (const n of [3, 2, 1]) { const e = $(".tres"); e.textContent = n; e.animate([{ transform: "scale(1.6)" }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(.2,1.7,.4,1)" }); M.nota(64 + (3 - n) * 4, 1); await dormir(900); if (t !== turno) return; }
  $(".mesa2").classList.remove("quieta"); tapa(G.act, ""); espera = VENTAJA; $(".medianera").innerHTML = `<div class="tiempo"><i></i><b>${TURNO}</b></div>${equis("salirGestos")}`; aguarda(); M.nota(79, 1.2); N.vibra(); listo = true; quedan = TURNO * 1000; if (X.S.musica !== false) M.empezar();
  let antes = performance.now(), ult = TURNO; clearInterval(reloj); reloj = setInterval(() => {
    const a = performance.now(); if (!document.hidden && !document.querySelector(".velo")) quedan -= Math.min(400, a - antes); antes = a; if (t !== turno) return clearInterval(reloj);
    const s = Math.max(0, Math.ceil(quedan / 1000)), e = $(".tiempo"); e.querySelector("i").style.transform = `scaleX(${Math.max(0, quedan / TURNO / 1000)})`;
    if (s !== ult) { ult = s; if (espera) { espera--; aguarda(); } e.querySelector("b").textContent = s; if (s <= 10) { e.classList.add("poco"); M.tension(true); if (s) M.nota(72, .7); } } if (quedan <= 0) tarde(t);
  }, 100);
}
const tapa = (l, html, cl = "") => { const e = $(`.mitad.l${l} .tapa`); e.className = "tapa " + cl; e.innerHTML = html; e.hidden = !html; };
/** Un aviso en la barra del tiempo, de cara al lado l: así nunca tapa una carta. */
const avisa = (l, x, ms) => { const e = $(".tiempo"); if (!e) return; e.dataset.x = x; e.className = `tiempo avisa a${l}`; clearTimeout(quita); quita = setTimeout(() => { e.className = "tiempo"; }, ms); }; let quita = 0;
/** Ya hay resultado: la barra se queda callada. */
const calla = () => { clearTimeout(quita); document.querySelectorAll(".mitad.abre").forEach(m => m.classList.remove("abre")); const e = $(".tiempo"); if (e) e.className = "tiempo"; };
/** El lado que no actúa ve su cartón a media luz y no puede tocarlo hasta que se acabe la ventaja. */
const aguarda = () => { const o = 1 - G.act, e = $(".tiempo"); tapa(o, espera ? "<i></i>" : "", "robo"); if (e && espera) { e.dataset.x = X.T.robenla; e.className = `tiempo falta a${o}`; } if (!espera && !G.fuera[G.act]) { M.nota(67, 1); N.vibra(); avisa(o, X.T.roben, 2400); $(".tiempo").dataset.y = X.T.apurense; $(".tiempo").classList.add("dos"); const m = $(`.mitad.l${o}`); m.classList.add("abre"); setTimeout(() => m.classList.remove("abre"), 2400); } };
/** Le toca actuar al otro lado: el botón queda viendo hacia ellos. */
const siguiente = () => { pasa(G); anota(); turnoDe(); }, turnoDe = () => { const l = G.act; $(".medianera").innerHTML = equis("salirGestos"); tapa(l, `${ficha(l)}<b>${X.T.lesToca}</b><small>${X.T.otraPersona}</small><button class="btn" data-a="verGestos">${X.T.tomarlo}</button>`, "toca"); tapa(1 - l, ""); };
const nadie = async (t, x) => { listo = false; calla(); clearInterval(reloj); M.parar(); V.efecto("pierde"); for (const l of [0, 1]) tapa(l, `<b>${x}</b>`, "fue"); await destapa(G.k, null, t); if (t === turno) siguiente(); };
/** La carta que era cae en medio, grande, para los dos lados; después vuela a la casilla de quien la ganó. */
async function destapa(k, l, t) {
  const id = G.car[k], c = document.createElement("div"); c.className = "gran"; c.innerHTML = `<div class="carta${osc(id)}" style="--papel:${PAPEL[id]}"><div class="fig">${X.img(id, false)}</div><div class="nom">${solo(id)}</div></div>`; $(".mesa2").append(c); if (l === 1) c.classList.add("alla"); M.golpe("carta"); const voz = V.decir(["n" + POR[id].n]);
  await dormir(1250); if (t !== turno) return; if (l == null) { await dormir(500); c.remove(); return; }
  const d = $(`.mitad.l${l} [data-p="${G.ord[l].indexOf(k)}"]`), a = c.getBoundingClientRect(), b = d.getBoundingClientRect(); const v = c.animate([{ transform: getComputedStyle(c).transform, opacity: 1 }, { transform: `translate(${b.x + b.width / 2 - a.x - a.width / 2}px, ${b.y + b.height / 2 - a.y - a.height / 2}px) scale(${b.width / a.width})${l ? " rotate(180deg)" : ""}`, opacity: .6 }], { duration: 260, easing: "ease-in", fill: "forwards" }); await Promise.race([new Promise(f => { v.onfinish = f; }), dormir(500)]); c.remove(); if (t !== turno) return;
  for (const x of [0, 1]) { const e = $(`.mitad.l${x} [data-p="${G.ord[x].indexOf(k)}"]`); if (x !== l) { e.classList.add("puesta", "ida"); continue; } e.classList.add("puesta", "e" + l, "cae"); e.insertAdjacentHTML("beforeend", ficha(l)); } M.nota(84, 1.2); N.vibra(); await Promise.race([voz, dormir(1500)]);
}
const tarde = t => listo && nadie(t, X.T.seAcabo);
export async function tocar(l, p) {
  if (!listo || espera && l !== G.act || G.fuera[l] || document.querySelector(".velo")) return; const d = G.de[G.ord[l][p]]; if (d != null) { if (d !== l && !espera) avisa(l, X.T.delOtro, 1500); return; } const e = $(`.mitad.l${l} [data-p="${p}"]`), t = turno, T = X.T, r = toca(G, l, p);
  if (!r.bien) { // un solo toque por carta: ese lado se queda viendo y el otro puede tomarse su tiempo
    V.efecto("no"); N.vibra(false); e.classList.add("mal"); tapa(l, `<b>${T.noEra}</b><small>${T.quedaViendo}</small>`, "no"); quedan = Math.min(quedan, APURO * 1000); if (espera) { espera = 0; aguarda(); } if (!r.nadie) { avisa(1 - l, T.soloUstedes(APURO), 2600); }
    if (r.nadie) { listo = false; clearInterval(reloj); await dormir(700); if (t === turno) nadie(t, T.deNadie); } return;
  }
  const n = POR[G.car[r.k]].n; X.S.album[n] = (X.S.album[n] || 0) + 1; X.guardar();
  listo = false; calla(); clearInterval(reloj); M.parar(); M.nota(76, 1.2); M.nota(81, 1.2); N.vibra(true); e.classList.add("bien"); tapa(l, `${ficha(l)}<b>${T.esa}</b>`, "si fue"); tapa(1 - l, `<b>${T.ganaron}</b>`, "fue");
  await destapa(r.k, l, t); if (t !== turno) return; tapa(0, ""); tapa(1, ""); if (r.gana) return gana(l, r, t); siguiente();
}
async function gana(l, r, t) {
  const T = X.T; G.fin = true; const suyas = r.linea ? r.linea.map(p => G.ord[l][p]) : [...G.de.keys()].filter(k => G.de[k] === l); for (const p of r.linea || []) { $(`.mitad.l${l} [data-p="${p}"]`).classList.add("lin"); M.nota(76 + r.linea.indexOf(p) * 4, 1.2); await dormir(190); if (t !== turno) return; }
  const g0 = S(); g0.gan[l]++; g0.ya = true; g0.t = Date.now(); X.S.mimica = null; g0.sale = 1 - l; X.guardar(); const g = document.createElement("div"); g.className = "gritar" + (l ? " alla" : ""); g.innerHTML = "<span>¡Lotería!</span>"; app.append(g); setTimeout(() => g.remove(), 1900); V.decir(["loteria"]); M.golpe("gana"); lluvia(); N.vibra(true);
  await dormir(1500); if (t !== turno) return; for (const x of [0, 1]) tapa(x, `<div class="mio final"><div class="tab">${G.ord[l].map(k => `<i class="fi${osc(G.car[k])}${suyas.includes(k) ? " puesta e" + l : ""}" style="--papel:${PAPEL[G.car[k]]}">${X.img(G.car[k])}${suyas.includes(k) ? ficha(l) : ""}</i>`).join("")}</div></div><b>${x === l ? T.ganaEq : T.revancha}</b><small>${x === l ? "" : T.equipos[l] + ": "}${r.linea ? T.porLinea : T.porCinco}</small>${marcas(x)}`, x === l ? "si" : "revancha");
  $(".medianera").innerHTML = `<button class="btn b2" data-a="finGestos">${T.inicio}</button><button class="btn" data-a="otraGestos">${T.otraGes}</button>`;
}
// Dos manos a la vez: el clic solo cuenta el primer dedo, por eso se escucha cada dedo que baja.
app.addEventListener("pointerdown", e => { const b = e.target.closest(".mesa2 [data-p]"); if (b) tocar(+b.closest("[data-l]").dataset.l, +b.dataset.p); });
export const prueba = { get G() { return G; }, get listo() { return listo; }, tiempo: ms => { quedan = ms; } };
