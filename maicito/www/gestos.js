// Lotería de gestos: dos equipos y un solo teléfono. Uno ve la carta en secreto y la actúa; su equipo la busca en el cartón. Gana quien hace línea.
import * as V from "./sonido.js"; import * as M from "./marimba.js"; import * as N from "./nativo.js"; import * as J from "./juego.js";
import { CARTAS } from "./cartas.js"; import { PAPEL } from "./papel.js"; import { I } from "./iconos.js"; import { TURNO, nuevo, dos, toca } from "./gestos-reglas.js"; import { lluvia, escampa } from "./lluvia.js";

let X, G = null, turno = 0, quedan = 0, reloj = null, listo = false;
const app = document.getElementById("app"), $ = q => app.querySelector(q), dormir = ms => new Promise(r => setTimeout(r, ms)), POR = Object.fromEntries(CARTAS.map(c => [c.id, c]));
const osc = id => id === "luna" || id === "estrella", nom = id => X.tra(POR[id]) || POR[id].nombre;
const FRIJOL = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M28 14C48 2 82 16 88 44C94 72 74 94 52 90C36 87 40 72 34 62C28 52 10 52 10 36C10 26 18 19 28 14Z" fill="#2A2320" stroke="#FBF3DF" stroke-width="7" paint-order="stroke" stroke-linejoin="round"/><path d="M40 22C54 17 70 26 76 40" fill="none" stroke="#8B7A6C" stroke-width="6" stroke-linecap="round"/><path d="M31 58C38 57 42 62 43 69" fill="none" stroke="#FBF3DF" stroke-width="5" stroke-linecap="round"/></svg>`;
const ficha = e => e ? `<i class="fic fri">${FRIJOL}</i>` : '<i class="fic mai"></i>';
const marcador = () => `<span class="marcador" role="img" aria-label="${X.T.equipos[0]} ${S().gan[0]}, ${X.T.equipos[1]} ${S().gan[1]}">${ficha(0)}<b>${S().gan[0]}</b><b>${S().gan[1]}</b>${ficha(1)}</span>`;
const S = () => X.S.gestos ||= { gan: [0, 0], sale: 0 };
const tablero = (a = "") => `<div class="caja4"><div class="tab ges">${G.car.map((f, k) => `<button class="fi${osc(f) ? " osc" : ""}${G.de[k] != null ? " puesta e" + G.de[k] : ""}" ${a ? `data-a="${a}"` : ""} data-v="${k}" style="--papel:${PAPEL[f]}" aria-label="${POR[f].nombre}"><img src="cartas/${f}-p.webp" alt="" draggable="false">${G.de[k] != null ? ficha(G.de[k]) : ""}</button>`).join("")}</div></div>`;
const cab = (t = "") => X.barra("equis", "dejarGestos", X.T.cerrar, t, marcador()), equipo = e => `<b class="eq">${ficha(e)}${X.T.equipos[e]}</b>`;

export function iniciar(x) { X = x; escampa(); G = null; turno++; X.vista("gestos"); X.quitarHoja(); N.despierta(true); const T = X.T;
  X.pintar(`${cab()}<div class="medio reglas"><div class="versus"><span>${ficha(0)}<b>${T.equipos[0]}</b></span><span>${ficha(1)}<b>${T.equipos[1]}</b></span></div><h2>${T.dosEquipos}</h2><p>${T.gesComo}</p></div><div class="pie"><button class="btn grande" data-a="pasarGestos">${T.empezarGes}</button></div>`);
}
export function parar() { turno++; listo = false; clearInterval(reloj); V.callar(); M.parar(); }
/** Pantalla pública: a quién le toca. Nadie ve la carta todavía. */
export function pasar() {
  const T = X.T; if (!G || G.fin) { G = nuevo(Math.random, S().sale); S().sale = 1 - S().sale; X.guardar(); } parar(); escampa(); X.vista("gestos");
  X.pintar(`${cab()}<div class="medio turno">${equipo(G.eq)}<h2>${T.pase}</h2><p>${T.paseSub}</p>${tablero()}</div><div class="pie"><button class="btn grande" data-a="verGestos">${T.verla}</button></div>`);
}
/** Pantalla secreta: escoge una de dos. */
export function ver() {
  const T = X.T, o = dos(G.de, G.eq); M.golpe("carta"); X.pintar(`${cab()}<div class="medio secreta"><h2>${T.escojaGes}</h2><div class="par">${o.map(k => { const c = POR[G.car[k]]; return `<button class="carta${osc(c.id) ? " osc" : ""}" data-a="actuar" data-v="${k}" style="--papel:${PAPEL[c.id]}"><div class="fig"><img src="cartas/${c.id}.webp" alt="" draggable="false"></div><div class="nom">${nom(c.id).replace(/^(El|La|Las|The) /, "").replace(/^./, x => x.toUpperCase())}</div></button>`; }).join("")}</div><p>${T.sinHablar}</p></div>`);
}
/** Ya escogió: cuenta tres para dejar el teléfono en la mesa y corre el tiempo. */
export async function actuar(k) {
  if (!G || G.k != null) return; G.k = k; const t = ++turno, T = X.T; await V.despertar(); if (t !== turno) return;
  X.pintar(`${cab()}<div class="medio cuenta"><p>${T.enLaMesa}</p><b class="tres">3</b></div>`); for (const n of [3, 2, 1]) { const e = $(".tres"); e.textContent = n; e.animate([{ transform: "scale(1.5)" }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(.2,1.7,.4,1)" }); M.nota(60 + (3 - n) * 4, 1); await dormir(800); if (t !== turno) return; }
  X.pintar(`${cab()}<div class="solo ges"><div class="rot">${equipo(G.eq)}<p>${T.adivinen}</p></div>${tablero("tocarGestos")}<div class="tiempo"><i></i><b>${TURNO}</b></div></div>`); M.nota(79, 1.2); N.vibra(); listo = true; quedan = TURNO * 1000; if (X.S.musica !== false) M.empezar(); M.tension(false);
  let antes = performance.now(), ult = TURNO; clearInterval(reloj); reloj = setInterval(() => { const a = performance.now(); if (!document.hidden) quedan -= Math.min(400, a - antes); antes = a; if (t !== turno) return clearInterval(reloj); const s = Math.max(0, Math.ceil(quedan / 1000)), e = $(".tiempo"); e.querySelector("i").style.transform = `scaleX(${Math.max(0, quedan / TURNO / 1000)})`;
    if (s !== ult) { ult = s; e.querySelector("b").textContent = s; if (s <= 10) { e.classList.add("poco"); M.tension(true); if (s) M.nota(72, .7); } } if (quedan <= 0) tarde(t); }, 100);
}
async function tarde(t) { if (!listo) return; listo = false; clearInterval(reloj); M.parar(); V.efecto("pierde"); const k = G.k, T = X.T; G.k = null; $(".ges .fi[data-v='" + k + "']").classList.add("era"); $(".rot").innerHTML = `<h2>${T.seAcabo}</h2><p>${T.eraNadie(nom(G.car[k]))}</p>`; G.eq = 1 - G.eq; await dormir(700); if (t === turno) sigue(); }
const sigue = () => { $(".tiempo").outerHTML = `<div class="fila sig"><button class="btn" data-a="pasarGestos">${X.T.sigueEq(X.T.equipos[G.eq])}</button></div>`; };
export async function tocar(k) {
  if (!listo) return; const e = $(`.tab [data-v="${k}"]`); if (G.de[k] != null) return V.efecto("no"); listo = false; clearInterval(reloj); M.parar(); const t = turno, T = X.T, r = toca(G, k), d = $(`.tab [data-v="${r.k}"]`), c = POR[G.car[r.k]]; G.k = null; N.vibra(r.bien);
  if (!r.bien) { e.classList.add("mal"); V.efecto("no"); $(".rot").innerHTML = `<h2>${T.noEra}</h2>`; await dormir(850); if (t !== turno) return; }
  d.classList.add("puesta", "e" + r.duena, "cae"); d.insertAdjacentHTML("beforeend", ficha(r.duena)); M.nota(r.bien ? 84 : 55, 1.2); $(".rot").innerHTML = r.bien ? `<h2>${T.esa}</h2><p>${nom(c.id)}</p>` : `<h2>${T.eraOtra(nom(c.id))}</h2><p>${T.paraOtro(T.equipos[r.duena])}</p>`;
  await V.decir(["n" + c.n]); if (t !== turno) return; if (r.linea || r.llena) return gana(r, t); G.eq = 1 - G.eq; sigue();
}
async function gana(r, t) {
  const T = X.T, n = [0, 1].map(e => G.de.filter(x => x === e).length), q = r.linea ? r.duena : n[0] === n[1] ? -1 : n[0] > n[1] ? 0 : 1; G.fin = true;
  for (const k of r.linea || []) { const e = $(`.tab [data-v="${k}"]`); e.classList.add("lin"); M.nota(76 + r.linea.indexOf(k) * 4, 1.2); await dormir(170); if (t !== turno) return; }
  if (q >= 0) S().gan[q]++; J.anotarDia(X.S, J.dia()); X.guardar(); if (r.linea) { const g = document.createElement("div"); g.className = "gritar"; g.innerHTML = "<span>¡Lotería!</span>"; app.append(g); setTimeout(() => g.remove(), 1900); V.decir(["loteria"]); } M.golpe("gana"); lluvia(); N.vibra(true); $(".marcador").outerHTML = marcador();
  $(".rot").innerHTML = q < 0 ? `<h2>${T.empateGes}</h2>` : `${equipo(q)}<h2>${T.ganaEq}</h2>`; await dormir(1900); if (t !== turno) return; $(".tiempo").outerHTML = `<div class="fila sig"><button class="btn b2" data-a="finGestos">${T.inicio}</button><button class="btn" data-a="otraGestos">${T.otraGes}</button></div>`;
}
export const prueba = { get G() { return G; }, get listo() { return listo; }, tiempo: ms => { quedan = ms; } };
