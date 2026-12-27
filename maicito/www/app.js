import { CARTAS, POR_N } from "./cartas.js";
import { PAPEL } from "./papel.js";
import { Cantador, azar, barajar, letra, JUEGOS } from "./motor.js";
import * as V from "./sonido.js";
import * as Voz from "./voces.js";
import * as J from "./juego.js";
import * as Ges from "./gestos.js";
import { TXT } from "./textos.js";
import * as N from "./nativo.js";
import { I } from "./iconos.js";
import * as M from "./marimba.js";
import { lluvia, escampa } from "./lluvia.js";
import { alTerminar } from "./anuncios.js";

const VOCES = false; // grabar la voz de la familia: hecho, pero guardado hasta que el juego guste (falta el permiso del micrófono en Android y la página de privacidad)
const CLAVE = "maicito1", app = document.getElementById("app"), aviso = document.getElementById("aviso");
const S = Object.assign({ album: {}, puntos: {}, canto: null }, leer()); if (typeof S.album !== "object" || !S.album) S.album = {};
function leer() { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch { return {}; } }
function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch {} }
S.idioma ||= { ko: "ko", en: "en" }[(navigator.language || "es").slice(0, 2)] || "es";
let T; const idioma = l => { S.idioma = l; T = TXT[l]; document.documentElement.lang = l; }; idioma(S.idioma);

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const osc = id => id === "luna" || id === "estrella"; // cartas de noche: letra clara
const img = (id, chica = true) => `<img src="cartas/${id}${chica ? "-p" : ""}.webp" alt="" draggable="false">`, papel = id => `style="--papel:${PAPEL[id]}"`, corto = c => c.nombre.replace(/^(El|La|Las) /, "");
/** Nombre bajo un dibujo chico: claro sobre papel oscuro y más angosto si es largo (violoncello). */
const estrecho = c => ` style="${osc(c.id) ? "color:var(--hueso);" : ""}${corto(c).length > 9 ? "font-size:9.5px;letter-spacing:-.3px" : ""}"`;
const carta = (c, seña = "") => `<div class="carta${osc(c.id) ? " osc" : ""}" ${papel(c.id)}><span class="num">${c.n}</span>${seña}<div class="fig">${img(c.id, false)}</div><div class="nom">${c.nombre}</div></div>`;
const tra = c => S.idioma === "es" ? "" : c[S.idioma];
const reciente = t => Date.now() - (t || 0) < 8 * 36e5, esperar = ms => new Promise(r => setTimeout(r, ms));
const barra = (icono, a, etiqueta, titulo = "", der = '<span class="nada"></span>') => `<header class="barra"><button class="ico" data-a="${a}" aria-label="${etiqueta}">${I[icono]}</button><span class="t">${titulo}</span>${der}</header>`;
const BOLAS = { B: "#EFC85F", I: "#E6BDA6", N: "#B5CDCF", G: "#C6D0AB", O: "#EAD7A8" }, colorBola = n => K.total === 75 ? letra(n) : "BINGO"[Math.floor((n - 1) / 10) % 5]; // cada letra del bingo tiene su color
let vista = "inicio", tema = "";
function pintar(html, id = "") { app.innerHTML = html; const color = PAPEL[id] || BOLAS[id] || ""; app.classList.toggle("noche", osc(id)); if (color !== tema) { document.body.style.background = tema = color; document.querySelector('meta[name="theme-color"]').content = color || "#EDBB45"; } }
let tAviso; function avisar(x) { aviso.textContent = x; aviso.classList.add("ve"); clearTimeout(tAviso); tAviso = setTimeout(() => aviso.classList.remove("ve"), 1700); }
const forma = m => `<span class="forma" aria-hidden="true">${[...Array(9)].map((_, i) => `<i${(m === "linea" ? [3, 4, 5] : J.FORMAS[m][0]).includes(i) ? ' class="x"' : ""}></i>`).join("")}</span>`;

/* ---------- Inicio: una mano invisible va echando cartas; la de enfrente canta si uno la toca ---------- */
const PRIMERAS = ["catrin", "sol", "sirena"]; // la primera impresión no se deja a la suerte
let reparto = null, orden = [], lado = 0, frente = null;
function echar() { // la nueva cae al centro; la de antes se hace a un lado y tapa a la más vieja de ese lado
  const mesa = document.getElementById("mesa"); if (!mesa || document.hidden) return;
  const n = orden.shift(); orden.push(n); lado = 1 - lado; const donde = ["izq", "der"][lado];
  mesa.querySelector("." + donde)?.remove(); mesa.querySelector(".cen")?.classList.replace("cen", donde);
  mesa.insertAdjacentHTML("beforeend", carta(POR_N[n], I.oir).replace('class="carta', 'class="carta cen')); frente = n;
}
function repartirInicio() {
  const pri = PRIMERAS.map(id => CARTAS.find(c => c.id === id).n); orden = [...pri, ...barajar(CARTAS.map(c => c.n).filter(n => !pri.includes(n)))]; lado = 0; for (let k = 0; k < 3; k++) echar();
  clearInterval(reparto); if (!matchMedia("(prefers-reduced-motion: reduce)").matches) reparto = setInterval(() => { if (vista !== "inicio") return clearInterval(reparto); if (!document.querySelector(".velo") && !oyendo) echar(); }, 2400);
}
const ranura = juego => juego === "loteria" ? "canto" : "cantoB", medias = r => { const c = S[r]; return !!c && c.i >= 0 && c.estado !== "fin" && Date.now() - c.t < 6 * 36e5; }; // la lotería y el bingo se guardan aparte
/** Ya hay una partida empezada: antes de tirarla, se pregunta. */
const pregunta = (que, sigue, nueva, v = "") => hoja(`<h2>${T.yaHay}</h2><button class="btn" data-a="${sigue}" data-v="${v}">${I.sigue}${que}</button><button class="btn b2" data-a="${nueva}">${T.otraNueva}</button><button class="liga" style="align-self:center" data-a="cerrarHoja">${T.atras}</button>`);
const nombrePend = r => T.seguirPartida(S[r].i + 1, S[r].mazo.length, r === "canto" ? "" : "Bingo");
function inicio() {
  vista = "inicio"; N.despierta(false); V.callar(); escampa();
  const pend = ["canto", "cantoB"].filter(medias).sort((a, b) => S[b].t - S[a].t)[0], mim = Ges.sirve(S.mimica) && !(pend && S[pend].t > S.mimica.t);
  const uno = `<button class="btn b2" data-a="gestos">${T.gestos}<small>${T.gestosSub}</small></button>`.replace("btn b2", pend || mim ? "btn b2" : "btn grande"), grupo = `<button class="btn b2" data-a="cantar">${T.cantar}${pend || mim ? "" : `<small>${T.cantarSub}</small>`}</button>`;
  pintar(`<div class="casa"><div class="marca"><b>Maicito</b>${lenguas()}<button class="ico" data-a="ajustes" aria-label="${T.ajustes}">${I.ajuste}</button></div>
  <div class="letrero"><h1>¡Lotería!</h1><p>${T.lema}</p></div>
  <button class="mesa" id="mesa" data-a="muestra" aria-label="${T.muestra}"></button>
  ${mim ? `<button class="btn grande" data-a="retomarGestos">${I.sigue}${T.seguirMimica(...Ges.van(S.mimica))}</button><div class="fila">${uno}${grupo}</div>` : pend ? `<button class="btn grande" data-a="retomar" data-v="${pend}">${I.sigue}${nombrePend(pend)}</button><div class="fila">${uno}${grupo}</div>` : uno + grupo}
  <div class="fila ligas"><button class="liga" data-a="bingo">${T.bingoNum}</button><button class="liga" data-a="cartones">${T.cartones}</button><button class="liga" data-a="album">${T.album} ${Object.keys(S.album).length}/54</button></div></div>`);
  repartirInicio();
}
/* La primera vez: qué es, y una partida de práctica guiada. Después solo salen si alguien las pide en Ajustes. */
const porId = id => CARTAS.find(c => c.id === id);
const lenguas = () => `<div class="idiomas" role="group" aria-label="${T.idioma}">${IDIOMAS.map(([l, n]) => `<button data-a="idioma" data-v="${l}" aria-pressed="${S.idioma === l}">${n}</button>`).join("")}</div>`;
function intro() {
  vista = "intro"; quitarHoja();
  pintar(`<div class="marca sola"><b>Maicito</b>${lenguas()}</div><div class="medio"><div class="abuela" aria-hidden="true">${img("_actua1", false)}${img("_actua2", false)}</div><h2>${T.introTit}</h2><p>${T.introSub}</p></div><div class="pie"><button class="btn grande" data-a="gestos">${T.gestos}<small>${T.gestosSub}</small></button><button class="btn b2" data-a="cantar">${T.cantar}<small>${T.cantarSub}</small></button><button class="liga" data-a="saltar">${T.saltar}</button></div>`);
}
const PRUEBA = { carton: ["pera", "rana", "arpa", "sol", "sirena", "luna", "rosa", "gallo", "tambor"], sale: ["sol", "corona", "sirena", "luna"] }; // la corona no está en el cartón: también hay que aprender a esperar
let P = null;
async function practica() {
  vista = "practica"; quitarHoja(); await V.despertar(); P = { k: -1 };
  pintar(`${barra("equis", "saltar", T.saltar, T.practica)}<div class="mano"><div class="sale" id="sale"></div><p class="guia" id="guia" role="status"></p><div class="marco"><div class="cart">${PRUEBA.carton.map((id, i) => casilla(porId(id).n, i, "prueba")).join("")}</div></div><div id="grito"></div></div>`);
  pasoPrueba();
}
async function pasoPrueba() {
  const yo = P, id = PRUEBA.sale[++P.k], guia = x => { document.getElementById("guia").textContent = x; }, vivo = () => P === yo && vista === "practica";
  if (!id) { guia(T.completo); V.efecto("volada"); document.getElementById("grito").innerHTML = `<button class="btn rojo" data-a="gritaPrueba">${T.loteria}</button>`; return; }
  const c = porId(id), i = PRUEBA.carton.indexOf(id); yo.espera = i; N.vibra();
  document.getElementById("sale").innerHTML = `<div class="chica">${img(c.id)}</div><div class="cual"><div class="nom">${c.nombre}</div><div>${tra(c)}</div></div>`;
  guia(i < 0 ? T.noEsta : T.siEsta); if (i >= 0) app.querySelectorAll(".cas")[i].classList.add("aqui");
  await V.decir(["n" + c.n]); if (i >= 0 || !vivo()) return; await esperar(1600); if (vivo()) pasoPrueba();
}
async function prueba(i, el) {
  if (!P || el.querySelector(".grano")) return; if (i !== P.espera) { el.classList.remove("no"); void el.offsetWidth; el.classList.add("no"); return V.efecto("no"); }
  const yo = P; yo.espera = null; el.classList.remove("aqui"); el.classList.add("con"); el.insertAdjacentHTML("beforeend", '<span class="grano"></span>'); V.efecto("maiz"); N.vibra(); await esperar(900); if (P === yo && vista === "practica") pasoPrueba();
}
function gritaPrueba() { P = null; S.visto = true; guardar(); V.efecto("gana"); V.decir(["loteria"]); lluvia(); N.vibra(true); hoja(`<h2>${T.asi}</h2><p>${T.asiSub}</p><button class="btn" data-a="familiaYa">${T.aJugar}</button><button class="btn b2" data-a="saltar">${T.inicio}</button>`, 500); }
let oyendo = false;
async function muestra() { if (!frente || oyendo) return; oyendo = true; try { await oir(frente); } finally { oyendo = false; } }

/* ---------- Cantar lotería o bingo ---------- */
const K = new Cantador({ voz: V, esperar, guardar: f => { S.ritmo = f.ritmo; S.dichos = f.dichos; if (f.i >= 0) S[ranura(f.juego)] = { ...f, t: Date.now() }; guardar(); }, cambio: () => vista === "canto" && canto() });
if (["lento", "normal", "rapido", "mano"].includes(S.ritmo)) K.ritmo = S.ritmo; if (S.dichos === false) K.dichos = false;
/** Con un solo teléfono y sin papel: la carta arriba y el cartón abajo, en la misma pantalla. */
const aqui = () => !!S.aqui && K.total !== 90, midoAqui = () => { const n = K.total === 75 ? 25 : 9; if (C?.c.length !== n) saca(n); };
const LINEAS25 = [...[0, 1, 2, 3, 4].flatMap(i => [[0, 1, 2, 3, 4].map(j => i * 5 + j), [0, 1, 2, 3, 4].map(j => j * 5 + i)]), [0, 6, 12, 18, 24], [4, 8, 12, 16, 20]];
const ganaAqui = () => aqui() && (C.c.length === 25 ? LINEAS25 : J.FORMAS[figura()]).some(l => l.every(i => C.m.includes(i) || C.c[i] === 0));
const soloRitmo = () => `<div class="seg" role="group" aria-label="${T.ritmo}">${["lento", "normal", "rapido", "mano"].map(x => `<button data-a="ritmo" data-v="${x}" aria-pressed="${K.ritmo === x}">${x === "mano" ? T.aMano : T[x]}</button>`).join("")}</div><button class="caja" role="checkbox" data-a="aqui" aria-checked="true"><i></i>${T.aqui}</button>`;
let primera = false, empezada = -1e4;
let ultima = 0, mandoVolver = false; const esLoteria = () => K.juego === "loteria";
const ajusteVoz = () => K.i >= 0 && aqui() && K.estado === "cantando" ? soloRitmo() : `<div class="seg" role="group" aria-label="${T.ritmo}">${["lento", "normal", "rapido", "mano"].map(x => `<button data-a="ritmo" data-v="${x}" aria-pressed="${K.ritmo === x}">${x === "mano" ? T.aMano : T[x]}</button>`).join("")}</div><button class="caja" role="checkbox" data-a="dichos" aria-checked="${K.dichos}"><i></i>${esLoteria() ? T.dichos : T.doble}</button>${K.i >= 0 && K.total !== 90 ? `<button class="caja" role="checkbox" data-a="aqui" aria-checked="${!!S.aqui}"><i></i>${T.aqui}</button>` : ""}`;
/** La figura con que se gana se queda hasta que la cambien; quien llega a tres partidas gana el torneo. */
const FIGS = ["linea", "esquinas", "equis", "lleno"], TORNEO = 3, figura = () => FIGS[(S.fig || 0) % FIGS.length];
function antes() { // antes de empezar
  ultima = 0; const n = [75, 90], otra = reciente(S.puntosT) && Object.keys(S.puntos).length > 0; // ya jugaron una: que limpien y vean la figura nueva
  pintar(`${barra("atras", "inicio", T.atras)}<div class="medio"><div class="abanico" aria-hidden="true">${esLoteria() ? ["sol", "gallo", "luna"].map(id => carta(CARTAS.find(c => c.id === id))).join("") : (K.total === 75 ? ["B 7", "N 34", "O 71"] : ["7", "34", "88"]).map(x => `<b>${x}</b>`).join("")}</div><h2>${otra ? T.limpien : esLoteria() ? T.listoTit : T.listoB}</h2>${otra && K.total !== 90 ? "" : `<p>${K.total === 90 ? T.solo90 : T.listoSub}</p>`}<div class="fila ligas">${K.total === 90 ? "" : S.aqui ? `<button class="liga" data-a="aqui">${T.aquiQuitar}</button>` : `<button class="${otra ? "liga" : "btn b2 corto"}" data-a="sinCartones">${T.sinCartones}</button>`}${otra ? `<button class="liga" data-a="verMarcador">${T.marcador}</button>` : ""}${VOCES && esLoteria() ? `<button class="liga" data-a="voces">${T.vozTit}</button>` : ""}</div></div><div class="pie${esLoteria() ? " larga" : ""}">${esLoteria() ? `<button class="figura" data-a="figuras">${forma(figura())}<span><small>${T.seGana}</small>${T.formas[figura()]}</span><em>${T.cambiar1}</em></button>` : `<div class="seg">${n.map(x => `<button data-a="bolas" data-v="b${x}" aria-pressed="${K.total === x}">${T.bolas(x)}</button>`).join("")}</div>`}${ajusteVoz()}<button class="btn" data-a="empezar">${T.empezar}</button></div>`);
}
/** Arriba: por dónde va y con qué se gana; en pausa, que se note de lejos. */
const titulo = () => K.estado === "fin" && K.i + 1 === K.total ? (esLoteria() ? T.finTit : T.finB) : K.estado === "pausa" ? `<mark>${T.enPausa} · ${K.i + 1}/${K.total}</mark>` : T.de(K.i + 1, K.total) + (esLoteria() ? `<small>${T.formas[figura()]}</small>` : "");
const quieto = () => app.querySelector(".canto")?.classList.toggle("quieto", K.estado !== "cantando" || K.ritmo === "mano"); // en pausa hay más botones y menos lugar para la carta
function canto() {
  vista = "canto"; const n = K.actual, lot = esLoteria(), c = lot ? POR_N[n] : null;
  if (!n) return antes();
  if (K.estado === "sinsonido") { ultima = 0; return pintar(`${barra("equis", "cerrarCanto", T.cerrar)}<div class="medio"><h2>${T.sinTit}</h2><p>${T.sinSub}</p></div><div class="pie"><button class="btn" data-a="empezar">${T.sinBtn}</button></div>`); }
  if (ultima === n && app.querySelector("#mandos")) { app.querySelector(".barra .t").innerHTML = titulo(); document.getElementById("mandos").innerHTML = mandos(); quieto(); return; } // misma carta: no repetir la animación
  if (primera) { primera = false; empezada = performance.now(); } // el botón rojo cae donde estaba Empezar: un doble toque no debe gritar lotería
  const abierta = document.getElementById("vistas"); if (abierta) { abierta.innerHTML = lot ? listaVistas() : tablero(); abierta.previousElementSibling.textContent = T.salieron(K.i + 1); } // la lista abierta sigue el paso del que canta
  if (aqui()) { ultima = n; midoAqui(); pintar(`${barra("equis", "cerrarCanto", T.cerrar, titulo(), lot ? `<button class="nada centro" data-a="verFigura" aria-label="${T.formas[figura()]}">${forma(figura())}</button>` : undefined)}<div class="canto aqui"><button class="sale" data-a="vistas"><div class="chica"${lot ? ` ${papel(c.id)}` : ""}>${lot ? img(c.id) : `<b>${n}</b>`}</div><div class="cual"><div class="nom">${lot ? c.nombre : `${letra(n)} ${n}`}</div><div>${lot ? tra(c) || (K.dichos ? c.dicho : "") : K.cantadas.slice(-4, -1).reverse().map(m => letra(m) + " " + m).join(" · ")}</div><u>${T.salieron(K.i + 1)}</u></div></button><div class="marco">${carton("grano")}</div><div id="mandos" style="display:contents">${mandos()}</div></div>`); quieto(); app.querySelector(".rojo").classList.toggle("ya", ganaAqui()); V.adelantar([K.mazo[K.i + 1], K.mazo[K.i + 2]].filter(Boolean).flatMap(m => K.clips(m))); return; }
  ultima = n; const antesDe = K.cantadas.slice(-5, -1).reverse();
  pintar(`${barra("equis", "cerrarCanto", T.cerrar, titulo(), lot ? `<button class="nada centro" data-a="verFigura" aria-label="${T.formas[figura()]}">${forma(figura())}</button>` : undefined)}<div class="canto">
  ${lot ? carta(c) : `<div class="carta bola" style="--papel:var(--hueso)">${K.total === 75 ? `<span class="l">${letra(n)}</span>` : ""}<span class="n">${n}</span>${antesDe.length ? `<span class="antes">${antesDe.slice(0, 3).map(m => (K.total === 75 ? letra(m) + " " : "") + m).join(" · ")}</span>` : ""}</div>`}
  ${lot ? `<p class="dic">${dic(c)}</p>` : ""}
  ${lot ? `<button class="tira" data-a="vistas" aria-label="${T.salieron(K.i + 1)}">${antesDe.map(m => `<span ${papel(POR_N[m].id)}>${img(POR_N[m].id)}<small${estrecho(POR_N[m])}>${corto(POR_N[m])}</small></span>`).join("")}${K.i > 4 ? `<em>+${K.i - 4}</em>` : ""}</button>` : tablero()}<div id="mandos" style="display:contents">${mandos()}</div></div>`, c?.id ?? colorBola(n));
  quieto(); V.adelantar([K.mazo[K.i + 1], K.mazo[K.i + 2]].filter(Boolean).flatMap(m => K.clips(m)));
}
/** Bingo: el tablero completo, siempre a la vista, como en los salones. */
function tablero() {
  const ya = new Set(K.cantadas), b75 = K.total === 75;
  return `<div class="tablero${b75 ? " t75" : ""}" role="img" aria-label="${T.salieron(K.i + 1)}">${Array.from({ length: K.total }, (_, i) => `${b75 && i % 15 === 0 ? `<b>${"BINGO"[i / 15]}</b>` : ""}<i class="${i + 1 === K.actual ? "hoy" : ya.has(i + 1) ? "ya" : ""}">${i + 1}</i>`).join("")}</div>`;
}
const listaVistas = () => [...K.cantadas].reverse().map(n => { const c = POR_N[n]; return `<button disabled ${papel(c.id)}>${img(c.id)}<span${estrecho(c)}>${corto(c)}</span></button>`; }).join("");
function vistas() { hoja(`<h2>${T.salieron(K.i + 1)}</h2>${esLoteria() ? `<div class="rev" id="vistas">${listaVistas()}</div>` : `<div id="vistas">${tablero()}</div>`}<button class="btn" data-a="cerrarHoja">${T.cerrar}</button>`); }
/** Bajo la carta: su nombre en el idioma de quien juega y el dicho en español, tal como se oye. */
const dic = c => !tra(c) ? (K.dichos ? c.dicho : "") : tra(c) + (K.dichos ? `<small lang="es">${c.dicho}</small>` : "");
const mandos = () => { const va = K.estado === "cantando", fin = K.estado === "fin"; const amano = K.ritmo === "mano"; return `${(va && !amano) || fin ? "" : ajusteVoz()}${fin ? "" : `<div class="fila"><button class="btn b2" data-a="repetir">${I.repite}${T.repetir}</button>${va && amano ? `<button class="btn" data-a="sigue"${K.oida ? "" : " disabled"}>${I.salta}${T.sigue}</button>` : `<button class="btn b2" data-a="${va ? "pausa" : "empezar"}">${va ? I.pausa + T.pausa : I.sigue + T.seguir}</button>`}</div>`}<button class="btn rojo" data-a="loteria">${esLoteria() ? T.loteria : T.gritaBingo}</button>`; };

/* Revisar el cartón ganador */
let firme = 0; // hasta cuándo ignorar toques: si un vecino gana justo cuando uno toca, ese toque no debe saltarse el resultado
function hoja(html, espera = 0) { quitarHoja(); firme = performance.now() + espera; const v = document.createElement("div"); v.className = "velo"; v.innerHTML = `<div class="hoja" role="dialog" aria-modal="true">${html}</div>`; document.body.append(v); v.querySelector("h2")?.setAttribute("tabindex", "-1"); v.querySelector("h2")?.focus({ preventScroll: true }); }
const quitarHoja = () => document.querySelector(".velo")?.remove();
function revisar() {
  K.pausar(); const lot = esLoteria(), b75 = K.juego === "b75", num = n => `<button data-a="marca">${n}</button>`, suben = [...K.cantadas].sort((a, b) => a - b); // solo las que ya salieron: lo que falte aquí, falta
  const celdas = lot ? suben.map(n => POR_N[n]).map(c => `<button data-a="marca" ${papel(c.id)} aria-label="${c.nombre}">${img(c.id)}<span${estrecho(c)}>${corto(c)}</span></button>`)
    : b75 ? [..."BINGO"].map((l, i) => `<div class="col"><b>${l}</b>${suben.filter(n => Math.floor((n - 1) / 15) === i).map(num).join("")}</div>`) : suben.map(num);
  const pocas = suben.length < (lot ? J.FORMAS[figura()][0].length : b75 ? 4 : 5); // con tan pocas nadie puede haber ganado
  hoja(`<h2>${T.revisar}</h2><p>${pocas ? T.pocas(suben.length, lot) : lot ? T.revisarSub : T.tocar}</p><div class="rev${lot ? (celdas.length < 13 ? " pocas" : "") : " nums " + K.juego}">${celdas.join("")}</div><div class="fila"><button class="btn b2" data-a="${K.estado === "fin" ? "cerrarHoja" : "falsa"}">${K.estado === "fin" ? T.atras : T.falsa}</button><button class="btn" data-a="gano"${pocas ? " disabled" : ""}>${T.gano}</button></div>`);
}
function ganador() {
  if (!reciente(S.puntosT)) S.puntos = {};
  const g = Object.entries(S.puntos).sort((a, b) => b[1] - a[1]);
  hoja(`<h2>${T.quien}</h2>${g.length ? `<div class="gente">${g.map(([n, p]) => `<button data-a="punto" data-v="${esc(n)}">${esc(n)}${granos(p)}</button>`).join("")}</div>` : ""}<form data-f="punto"><input name="n" value="${esc(borrador)}" maxlength="60" placeholder="${T.nombre}" aria-label="${T.nombre}" autocomplete="off"><button class="btn">${T.agregar}</button></form><button class="liga" style="align-self:flex-start;padding-left:0" data-a="empate">${T.empate}</button>${pieGanador()}`);
}
let D = []; // desempate: una carta para cada quien, gana la más alta
async function desempate(nuevo) {
  if (nuevo || !D.length) D = barajar(Array.from({ length: K.total }, (_, i) => i + 1)); const n = D.pop(), c = esLoteria() ? POR_N[n] : null; await V.despertar();
  hoja(`<h2>${T.empateTit}</h2><div class="uno">${c ? carta(c) : `<div class="carta bola" style="--papel:var(--maiz)"><span class="n">${n}</span></div>`}</div><button class="btn" data-a="otroEmpate">${T.otraCarta}</button><button class="btn b2" data-a="volverGanador">${T.listo}</button>`); V.decir(["m" + n]);
}
let ultPunto = "", previo = {}, borrador = ""; // por si se anotó a quien no era
const corrige = () => { S.puntos = previo; borrador = ultPunto; ultPunto = ""; guardar(); ganador(); };
const llano = x => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim(); // «ana» y «Ana» son la misma
const punto = n => { n = n.trim(); if (!n) return; n = Object.keys(S.puntos).find(x => llano(x) === llano(n)) || n; S.puntosT = Date.now(); ultPunto = n; borrador = ""; previo = { ...S.puntos }; S.puntos[n] = (S.puntos[n] || 0) + 1; if (S.puntos[n] >= TORNEO) { torneo(n); return true; } guardar(); marcador(); };
/** Escribieron el nombre y siguieron sin tocar «Agregar»: el punto vale igual (pero no el nombre que se está corrigiendo). Devuelve true si con eso ganó el torneo. */
const apunta = () => { const e = document.querySelector('.velo [data-f="punto"] input'); return !!e && !!e.value.trim() && e.value !== e.defaultValue && punto(e.value) === true; };
/** Ganó el cartón que está en la pantalla: la app ya lo comprobó. A solas no hace falta escribir ningún nombre. */
function ganoAqui() {
  V.efecto("gana"); lluvia(); N.vibra(true); K.poner("fin"); const l = esLoteria() ? J.FORMAS[figura()].find(l => l.every(i => C.m.includes(i))).map(i => C.c[i]) : []; for (const n of l) S.album[n] = (S.album[n] || 0) + 1; guardar();
  hoja(`<h2>${T.ganoSola}</h2>${l.length ? `<div class="premios">${l.slice(0, 3).map(n => `<div ${papel(POR_N[n].id)}>${img(POR_N[n].id)}</div>`).join("")}</div><p>${T.alAlbum}</p>` : ""}<button class="liga" style="align-self:flex-start;padding-left:0" data-a="anotar">${T.anotar}</button>${pieGanador()}`);
}
const granos = p => `<span class="van">${Array.from({ length: TORNEO }, (_, i) => `<i class="maiz${i < p ? "" : " no"}"></i>`).join("")}</span>`, pieGanador = () => `<div class="fila"><button class="btn b2" data-a="terminar">${T.salir}</button><button class="btn" data-a="otraCanto">${T.otraPartida}</button></div>`;
let quitado = ""; // el último a quien le quitaron un punto: solo se devuelve ahí mismo
const verMarcador = devolver => { const g = Object.entries(S.puntos).sort((a, b) => b[1] - a[1]); hoja(`<h2>${T.marcador}</h2><p>${T.hastaTres}</p><div class="puestos">${g.map(([n, p]) => `<div><b>${esc(n)}</b>${granos(p)}<button class="ico menos" data-a="quitaPunto" data-v="${esc(n)}" aria-label="${T.quitaPunto}: ${esc(n)}">−</button></div>`).join("")}</div>${devolver ? `<button class="liga" style="align-self:flex-start;padding-left:0" data-a="devuelvePunto">${T.devuelvePunto}</button>` : ""}<button class="btn" data-a="cerrarMarcador">${T.cerrar}</button>`); };
function marcador() { const g = Object.entries(S.puntos).sort((a, b) => b[1] - a[1]); hoja(`<h2>${T.marcador}</h2><p>${T.hastaTres}</p><div class="puestos">${g.map(([n, p]) => `<div><b>${esc(n)}</b>${granos(p)}</div>`).join("")}</div>${ultPunto ? `<button class="liga" style="align-self:flex-start;padding-left:0" data-a="corrige">${T.corrige}</button>` : ""}${pieGanador()}`); }
function torneo(n) { S.puntos = {}; const k = S.premioFam = ((S.premioFam ?? Math.floor(Math.random() * T.premiosFam.length)) + 1) % T.premiosFam.length; guardar(); V.efecto("gana"); lluvia(); N.vibra(true); hoja(`<h2>${T.ganoTorneo(esc(n))}</h2><div class="granos">${'<i class="maiz"></i>'.repeat(TORNEO)}</div><p class="deben">${T.premiosFam[k]}</p><button class="liga" style="align-self:flex-start;padding-left:0" data-a="corrige">${T.corrige}</button>${pieGanador()}`); }

/* ---------- La voz de la familia ---------- */
let G = null;
const porGrabar = desde => { for (let k = 0; k < 54; k++) { const n = (desde - 1 + k) % 54 + 1; if (!Voz.propias.has(n)) return n; } return desde; };
function voces(n = porGrabar(1), nota = "") {
  if (G?.graba) return; vista = "voces"; quitarHoja(); G = { n, graba: false }; const c = POR_N[n], ya = Voz.propias.has(n), van = Voz.propias.size;
  pintar(`${barra("atras", "salirVoces", T.atras, T.vozVan(van))}<div class="canto vozg"><div class="entre"><button class="ico" data-a="vozAnt" aria-label="${T.anterior}">${I.atras}</button>${carta(c)}<button class="ico gira" data-a="vozSig" aria-label="${T.sigue}">${I.atras}</button></div><p class="guia" id="nota" role="status">${nota || (ya ? T.vozYa : T.vozDiga)}</p><div class="nivel" aria-hidden="true"><i id="nivel"></i></div>
  <div class="fila">${ya ? `<button class="btn b2" data-a="oye">${I.oir}${T.vozOir}</button>` : ""}<button class="btn rojo" id="graba" data-a="graba">${I.micro}${ya ? T.vozOtra : T.vozGrabar}</button></div>${ya ? `<button class="btn" data-a="vozLibre">${T.sigue}</button>` : ""}${van ? `<div class="fila ligas"><button class="caja" role="checkbox" data-a="vozUsa" aria-checked="${S.voz !== false}"><i></i>${T.vozUsar}</button><button class="liga" data-a="vozBorrar">${T.vozBorrar}</button></div>` : `<p class="nota">${T.vozNota}</p>`}</div>`, c.id);
}
async function graba() {
  if (G.graba) return Voz.parar(); const yo = G; await V.despertar(); V.callar(); yo.graba = true; const b = document.getElementById("graba"); b.innerHTML = `${I.alto}${T.listo}`; document.getElementById("nota").textContent = T.vozOigo;
  const r = await Voz.grabar(V.aparato(), yo.n, v => { const e = document.getElementById("nivel"); if (e) e.style.transform = `scaleX(${v})`; }); yo.graba = false; V.olvidar(yo.n); if (G !== yo || vista !== "voces") return;
  if (r === "ok") { N.vibra(); S.voz = S.voz !== false; Voz.encender(S.voz); guardar(); voces(yo.n); V.decir(["n" + yo.n]); } else voces(yo.n, r === "permiso" ? T.vozPermiso : T.vozNada);
}

/* ---------- Lotería de gestos (gestos.js) ---------- */
const GRANO = '<span class="grano"></span>', casilla = (n, i, a, con) => { const c = POR_N[n]; return `<button class="cas${osc(c.id) ? " osc" : ""}${con ? " con" : ""}" data-a="${a}" data-v="${i}" ${papel(c.id)} aria-label="${c.nombre}">${img(c.id)}<small>${corto(c)}</small>${con ? GRANO : ""}</button>`; };
const presta = () => ({ S, T, guardar, pintar, barra, img, tra, quitarHoja, vista: x => { vista = x; } });

/* ---------- Cartones ---------- */
const sano = (c, n) => c?.c?.length === n && Array.isArray(c.m) ? c : null, guardado = n => sano(S.carts?.[n], n) || sano(S.cart, n); // un cartón por tamaño: jugar bingo no toca el de la lotería
let C = guardado([9, 16, 25].includes(S.cartN) ? S.cartN : S.cart?.c?.length || 9), deAntes = false; // m: casillas con maíz; 9 o 16 figuras, o 25 casillas de bingo con la del centro libre
const repartirCarton = n => n < 25 ? J.carton(n, azar) : J.cartonBingo(azar);
const $q = a => app.querySelector(`[data-a="${a}"]`), ponCarton = c => { antesLimpiar = null; C = c; S.carts = { ...S.carts, [c.c.length]: c }; S.cartN = c.c.length; delete S.cart; guardar(); }, reparte = n => ponCarton({ c: repartirCarton(n), m: [] }), saca = n => { const c = guardado(n); c ? ponCarton(c) : reparte(n); };
const carton = a => `<div class="cart${C.c.length === 16 ? " c16" : C.c.length === 25 ? " c25" : ""}"${a ? "" : ' style="pointer-events:none"'}>${C.c.length < 25 ? C.c.map((n, i) => casilla(n, i, a, C.m.includes(i))).join("") : [..."BINGO"].map(l => `<b>${l}</b>`).join("") + C.c.map((n, i) => n ? `<button class="cas${C.m.includes(i) ? " con" : ""}" data-a="${a}" data-v="${i}">${n}${C.m.includes(i) ? GRANO : ""}</button>` : `<button class="cas con" data-a="" aria-label="${T.libre}"><span class="grano"></span></button>`).join("")}</div>`;
function cartones(nuevo = false) { // el cartón y sus maíces se guardan: solo cambian si la persona pide otro
  vista = "cartones"; N.despierta(false); if (nuevo || !C) reparte(C?.c.length || 9);
  pintar(`${barra("atras", "salirCartones", T.atras, T.cartTit)}<div class="mano"><div class="seg">${[9, 16, 25].map(n => `<button data-a="tam" data-v="${n}" aria-pressed="${C.c.length === n}">${T["c" + n]}</button>`).join("")}</div><div class="marco" data-a="usar">${carton("")}</div><div class="fila">${C.c.length === 16 ? "" : `<button class="btn" data-a="aquiYa">${T.cantaAqui}</button>`}<button class="btn${C.c.length === 16 ? "" : " b2"}" data-a="usar">${T.usar}</button></div>${deAntes && C.c.length < 25 ? `<p class="copie">${T.copie}</p>` : ""}<div class="fila"><button class="btn b2" data-a="otroCarton">${T.cambiar}</button><button class="btn b2" data-a="mandar">${T.mandar}</button></div></div>`);
}
const cambiaCarton = n => C.m.length ? hoja(`<h2>${T.otroSeguro}</h2><p>${T.otroSub}</p><div class="fila"><button class="btn b2" data-a="siCarton" data-v="${n}">${T.siCambiar}</button><button class="btn" data-a="cerrarHoja">${T.no}</button></div>`) : (reparte(n), cartones());
let antesLimpiar = null; // por si quitaron los maíces sin querer
function usar() {
  vista = "usar"; N.despierta(true); V.despertar();
  pintar(`${barra("atras", "volverCartones", T.atras)}<div class="mano"><p style="text-align:center">${C.c.length === 25 ? T.usarSubB : T.usarSub}</p><div class="marco">${carton("grano")}</div><button class="btn b2" data-a="${antesLimpiar ? "reponer" : "limpiar"}">${antesLimpiar ? T.reponer : T.limpiar}</button>${C.c.length === 16 ? "" : `<button class="liga" style="align-self:center" data-a="aquiYa">${T.aquiYa}</button>`}</div>`);
}
async function lienzo(c) { // el cartón como imagen, para WhatsApp o para imprimir
  const lado = Math.sqrt(c.length), W = 1080, bin = lado === 5, cw = (W - 100) / lado, ch = bin ? cw : cw * 1.16, y0 = bin ? 230 : 150, H = Math.round(y0 + ch * lado + 70), l = document.createElement("canvas"); l.width = W; l.height = H; const x = l.getContext("2d"), tinta = "#1D1916";
  await document.fonts.load("80px Abril"); x.fillStyle = "#FBF6E9"; x.fillRect(0, 0, W, H); x.fillStyle = x.strokeStyle = tinta; x.textAlign = "center"; x.font = "88px Abril"; x.fillText(bin ? "Bingo" : "Lotería", W / 2, 110);
  if (bin) { x.font = "70px Abril"; [..."BINGO"].forEach((q, i) => x.fillText(q, 50 + cw * (i + .5), 212)); }
  await Promise.all(c.map(async (n, i) => {
    const X = 50 + (i % lado) * cw, Y = y0 + Math.floor(i / lado) * ch, g = cw * .025, caja = () => { x.beginPath(); x.roundRect(X + g, Y + g, cw - 2 * g, ch - 2 * g, 6); };
    x.lineWidth = 4; if (bin) { caja(); x.stroke(); x.font = n ? "88px Abril" : "40px Abril"; x.fillText(n || T.libre, X + cw / 2, Y + ch / 2 + (n ? 32 : 14)); return; }
    const q = POR_N[n], im = new Image(); im.src = `cartas/${q.id}.webp`; await im.decode(); const s = cw - 2 * g;
    x.fillStyle = PAPEL[q.id]; caja(); x.fill(); x.save(); caja(); x.clip(); x.drawImage(im, X + g, Y + g, s, s); x.restore(); caja(); x.stroke(); x.fillStyle = osc(q.id) ? "#FBF6E9" : tinta; x.font = `${Math.round(cw * .12)}px Abril`; x.fillText(q.nombre, X + cw / 2, Y + ch - cw * .065, s - 12);
  })); x.fillStyle = tinta; x.font = "30px Abril"; x.fillText("Maicito", W / 2, H - 24); return l;
}

const libreria = () => window.jspdf ? Promise.resolve() : new Promise((ok, mal) => { const e = document.createElement("script"); e.src = "terceros/jspdf.js"; e.onload = ok; e.onerror = mal; document.head.append(e); }); // pesa 400 KB: solo se carga al imprimir
async function impresos(cuantos) { // cartones distintos, cuatro por hoja tamaño carta, con guía para recortar
  await libreria(); const pdf = new window.jspdf.jsPDF({ unit: "mm", format: "letter" }), W = 215.9, H = 279.4, todos = [C.c]; while (todos.length < cuantos) todos.push(repartirCarton(C.c.length));
  for (const [i, c] of todos.entries()) {
    if (i && i % 4 === 0) pdf.addPage(); const l = await lienzo(c), k = Math.min((W / 2 - 14) / l.width, (H / 2 - 14) / l.height), w = l.width * k, h = l.height * k;
    pdf.addImage(l.toDataURL("image/jpeg", .86), "JPEG", (i % 2 + .5) * W / 2 - w / 2, ((i % 4 >> 1) + .5) * H / 2 - h / 2, w, h);
    if (i % 4 === 0) { pdf.setDrawColor(150); pdf.setLineDashPattern([2, 2], 0); pdf.line(W / 2, 6, W / 2, H - 6); pdf.line(6, H / 2, W - 6, H / 2); }
  } return pdf.output("datauristring");
}

/* ---------- Álbum y ajustes ---------- */
function album() {
  vista = "album"; const n = Object.keys(S.album).length;
  pintar(`${barra("atras", "inicio", T.atras, T.album)}<p style="padding:0 20px;text-align:center">${n ? T.albumSub(n) + "<br>" : ""}${n < 54 ? T.albumVacio : ""}</p><div class="album">${CARTAS.map(c => { const v = S.album[c.n]; return v ? `<button data-a="verCarta" data-v="${c.n}" ${papel(c.id)}>${img(c.id)}<span${osc(c.id) ? ' style="color:var(--hueso)"' : ""}>${tra(c) || c.nombre}</span></button>` : `<div class="no">${c.n}</div>`; }).join("")}</div>`);
  app.querySelector(".album button")?.scrollIntoView({ block: "center" }); // que lo primero que se vea sea una carta ganada
}
const IDIOMAS = [["es", "Español"], ["en", "English"], ["ko", "한국어"]];
function ajustes() {
  hoja(`<h2>${T.ajustes}</h2><p>${T.solo}</p><button class="caja" role="checkbox" data-a="musica" aria-checked="${S.musica !== false}"><i></i>${T.musica}</button><div class="fila ligas" style="justify-content:space-between"><button class="liga" style="padding-left:0" data-a="como">${T.como}</button>${VOCES ? `<button class="liga" style="padding-right:0" data-a="voces">${T.vozTit}</button>` : ""}</div><p class="nota">${T.priv}</p><details class="nota"><summary>${T.creditos}</summary>${T.cred}</details><div class="fila ligas" style="justify-content:space-between"><button class="liga" style="padding-left:0" data-a="privacidad">${T.privTit}</button><button class="liga" style="padding-right:0" data-a="borrar">${T.borrar}</button></div><button class="btn" data-a="cerrarHoja">${T.cerrar}</button>`);
}

async function privacidad() { // el mismo archivo sirve como página pública para la tienda
  const d = new DOMParser().parseFromString(await (await fetch("privacidad.html")).text(), "text/html");
  hoja(`<button class="liga vuelve" data-a="ajustes">${T.atras}</button><div class="texto">${d.getElementById(S.idioma).innerHTML}</div><button class="btn" data-a="ajustes">${T.atras}</button>`);
}

/* ---------- Toques ---------- */
const oir = async n => { await V.despertar(); return V.decir(["n" + n, "d" + n]); };
const recoge = () => { if (aqui() && C) { C.m = []; antesLimpiar = null; } }; // terminó la partida: el cartón de la pantalla queda limpio
let tirar = false; // ya dijeron que empiezan otra; la guardada se cambia hasta que salga la primera carta
const irCanto = async juego => { if (juego === "loteria") S.modo = "canto"; guardar(); await V.despertar(); K.nueva(juego); K.estado = "lista"; tirar = false; vista = "canto"; ultima = 0; canto(); V.adelantar([JUEGOS[juego].inicio, ...K.mazo.slice(0, 2).flatMap(n => K.clips(n))]); };
const A = {
  inicio, ajustes: () => ajustes(), privacidad, como: () => hoja(`<h2>${T.gestos}</h2><ol class="reglas2">${T.reglas.map((x, i) => `<li>${i < 3 ? img(["_actua1", "_toca", "_roban"][i], false) : forma("linea")}<span>${x}</span></li>`).join("")}</ol><button class="btn" data-a="cerrarHoja">${T.cerrar}</button><button class="btn b2" data-a="comoSiempre">${T.comoSiempre}</button>`),
  comoSiempre: () => hoja(`<h2>${T.comoSiempre}</h2><ol class="reglas2">${T.reglasSiempre.map((x, i) => `<li>${[I.oir, '<i class="maiz"></i>', forma("linea"), "<b>75</b>"][i]}<span>${x}</span></li>`).join("")}</ol><button class="btn" data-a="cerrarHoja">${T.cerrar}</button><button class="btn b2" data-a="practica">${T.practicar}</button>`), practica, prueba: e => prueba(+e.dataset.v, e), gritaPrueba, familiaYa: () => { quitarHoja(); escampa(); irCanto("loteria"); }, saltar: () => { P = null; quitarHoja(); S.visto = true; guardar(); inicio(); }, album, cartones: () => { quitarHoja(); deAntes = vista === "canto"; const b = K.juego !== "loteria"; if (deAntes && C && b !== (C.c.length === 25)) reparte(b ? 25 : 9); if (deAntes && b && !C) reparte(25); cartones(); }, salirCartones: () => deAntes ? irCanto(K.juego) : inicio(), volverCartones: () => cartones(false), cerrarHoja: quitarHoja, muestra, oir: e => oir(+e.dataset.v),
  cantar: () => { S.visto = true; if (vista === "inicio" && medias("canto")) return pregunta(nombrePend("canto"), "retomar", "otraLoteria", "canto"); irCanto("loteria"); }, otraLoteria: async () => { quitarHoja(); await irCanto("loteria"); tirar = true; },
  bingo: () => { if (vista === "inicio" && medias("cantoB")) return pregunta(nombrePend("cantoB"), "retomar", "otroBingo", "cantoB"); irCanto(S.bolas || "b75"); }, otroBingo: async () => { quitarHoja(); await irCanto(S.bolas || "b75"); tirar = true; }, bolas: e => { S.bolas = e.dataset.v; guardar(); K.nueva(S.bolas); antes(); },
  empezarNueva: () => { quitarHoja(); S[ranura(K.juego)] = null; A.empezar(app.querySelector('[data-a="empezar"]')); }, retomar: async e => { quitarHoja(); await V.despertar(); if (!K.restaurar(S[e.dataset.v || "canto"])) return irCanto("loteria"); vista = "canto"; ultima = 0; N.despierta(true); K.seguir(); },
  empezar: async e => { const r = ranura(K.juego); if (K.i < 0 && e && medias(r) && !tirar) return pregunta(nombrePend(r), "retomar", "empezarNueva", r); if (K.i < 0 && aqui()) { midoAqui(); C.m = []; antesLimpiar = null; } if (K.i < 0 && e) e.disabled = true; if (K.i < 0) primera = true; N.despierta(true); await V.despertar(); if (K.estado === "sinsonido") { ultima = 0; await V.revivir(); K.estado = "pausa"; K.oida = false; } K.seguir(); },
  pausa: () => K.pausar(), repetir: async () => { await V.despertar(); K.repetir(); },
  ritmo: e => K.ajustar({ ritmo: e.dataset.v }), dichos: () => { K.ajustar({ dichos: !K.dichos }); const d = app.querySelector(".dic"); if (d) d.innerHTML = dic(POR_N[K.actual]); },
  sigue: () => K.siguiente(), empate: () => { borrador = document.querySelector("form input")?.value || ""; desempate(true); }, otroEmpate: () => desempate(), volverGanador: ganador,
  sinCartones: () => hoja(`<h2>${T.sinCartones}</h2><p>${T.sinSub2}</p><button class="btn" data-a="aquiYa">${T.aquiYa}</button><button class="btn b2" data-a="cartones">${T.mandarVer}</button><button class="liga" style="align-self:center" data-a="cerrarHoja">${T.atras}</button>`),
  aqui: () => { S.aqui = !S.aqui; guardar(); ultima = 0; canto(); }, aquiYa: async () => { quitarHoja(); S.aqui = true; guardar(); if (vista !== "canto") await irCanto(C?.c.length === 25 ? "b75" : "loteria"); else canto(); A.empezar($q("empezar")); }, verMarcador: () => verMarcador(),
  verFigura: () => avisar(T.formas[figura()]), devuelvePunto: () => { S.puntos[quitado] = (S.puntos[quitado] || 0) + 1; guardar(); verMarcador(); },
  loteria: () => { if (performance.now() - empezada < 900) return; if (ganaAqui()) { K.pausar(); ganoAqui(); } else if (aqui()) { K.pausar(); hoja(`<h2>${T.falta}</h2><p>${T.faltaSub}</p><button class="btn" data-a="${K.estado === "fin" ? "cerrarHoja" : "falsa"}">${K.estado === "fin" ? T.atras : T.falsa}</button><button class="btn b2" data-a="revisarOtro">${T.revisarOtro}</button>`); } else revisar(); }, revisarOtro: () => revisar(), quitaPunto: e => { const n = e.dataset.v; quitado = n; if (--S.puntos[n] < 1) delete S.puntos[n]; guardar(); verMarcador(true); }, cerrarMarcador: () => { quitarHoja(); antes(); }, vistas, falsa: () => { quitarHoja(); K.seguir(); }, marca: e => { e.classList.toggle("ok"); V.efecto("maiz"); },
  gano: () => { V.efecto("gana"); lluvia(); N.vibra(true); K.poner("fin"); ganador(); }, punto: e => punto(e.dataset.v), anotar: () => ganador(), verCarta: e => { const n = +e.dataset.v; hoja(`<div class="uno">${carta(POR_N[n])}</div><button class="btn" data-a="cerrarHoja">${T.cerrar}</button>`); oir(n); }, corrige,
  figuras: () => hoja(`<h2>${T.seGana}</h2><div class="figs">${FIGS.map((f, i) => `<button class="figura" data-a="ponFigura" data-v="${i}" aria-pressed="${f === figura()}">${forma(f)}<span>${T.formas[f]}</span></button>`).join("")}</div>`), ponFigura: e => { S.fig = +e.dataset.v; guardar(); quitarHoja(); antes(); }, voces: () => voces(), salirVoces: () => { Voz.parar(); G = null; V.callar(); irCanto("loteria"); }, vozAnt: () => voces((G.n + 52) % 54 + 1), vozSig: () => voces(G.n % 54 + 1), vozLibre: () => { V.callar(); Voz.propias.size === 54 ? A.salirVoces() : voces(porGrabar(G.n % 54 + 1)); }, oye: async () => { const s = S.voz; Voz.encender(true); V.olvidar(G.n); await V.decir(["n" + G.n]); Voz.encender(s !== false); V.olvidar(G.n); }, graba,
  vozUsa: e => { S.voz = S.voz === false; Voz.encender(S.voz); for (let n = 1; n < 55; n++) V.olvidar(n); e.setAttribute("aria-checked", S.voz); guardar(); }, vozBorrar: () => hoja(`<h2>${T.vozSeguro}</h2><div class="fila"><button class="btn b2" data-a="siVozBorrar">${T.si}</button><button class="btn" data-a="cerrarHoja">${T.no}</button></div>`), siVozBorrar: async () => { await Voz.borrarTodo(); for (let n = 1; n < 55; n++) V.olvidar(n); voces(); },
  otraCanto: async () => { if (apunta()) return; quitarHoja(); recoge(); await alTerminar(); K.nueva(); K.estado = "lista"; escampa(); canto(); }, terminar: async () => { if (apunta()) return; quitarHoja(); recoge(); await alTerminar(); S[ranura(K.juego)] = null; K.nueva(); guardar(); inicio(); },
  cerrarCanto: () => { K.pausar(); inicio(); },
  gestos: () => Ges.sirve(S.mimica) ? pregunta(T.seguirMimica(...Ges.van(S.mimica)), "retomarGestos", "gestosNueva") : A.gestosNueva(), gestosNueva: () => { S.visto = true; guardar(); V.despertar(); Ges.iniciar(presta()); }, retomarGestos: () => { V.despertar(); Ges.retomar(presta()); }, verGestos: () => Ges.ver(), voltear: () => Ges.voltear(), salirGestos: () => hoja(`<h2>${T.salirGes}</h2>${S.mimica && Ges.G?.viva ? `<p>${T.salirGesSub}</p>` : ""}<div class="fila"><button class="btn b2" data-a="dejarGestos">${T.siSalir}</button><button class="btn" data-a="cerrarHoja">${T.seguirGes}</button></div>`), actuar: e => Ges.actuar(+e.dataset.v), dejarGestos: () => { Ges.parar(); quitarHoja(); inicio(); }, finGestos: async () => { await alTerminar(); inicio(); }, otraGestos: async () => { await alTerminar(); Ges.iniciar(presta()); },
  tam: e => { if (+e.dataset.v !== C.c.length) { saca(+e.dataset.v); cartones(); } }, otroCarton: () => cambiaCarton(C.c.length), siCarton: e => { quitarHoja(); reparte(+e.dataset.v); cartones(); }, usar, mandar: () => hoja(`<h2>${T.mandar}</h2><button class="btn" data-a="mandar1">${T.uno}</button><p>${T.imprime}</p><div class="fila">${[8, 16, 24].map(n => `<button class="btn b2" data-a="mandarPdf" data-v="${n}">${n}</button>`).join("")}</div><button class="btn b2" data-a="cerrarHoja">${T.atras}</button>`), mandar1: async () => { const r = await N.compartir((await lienzo(C.c)).toDataURL("image/png"), "carton-maicito.png", T.mandarTxt); quitarHoja(); if (r === "bajado") avisar(T.bajado); },
  mandarPdf: async e => { e.disabled = true; e.textContent = T.preparando; try { if (await N.compartir(await impresos(+e.dataset.v), "cartones-maicito.pdf", T.mandarTxt) === "bajado") avisar(T.bajado); } catch { avisar(T.noPdf); } quitarHoja(); },
  grano: e => { const g = e.querySelector(".grano"), i = +e.dataset.v; if (vista === "canto" && !g && !K.cantadas.includes(C.c[i])) { e.classList.remove("no"); void e.offsetWidth; e.classList.add("no"); V.efecto("no"); return avisar(T.noSalio); } if (antesLimpiar) { antesLimpiar = null; const q = $q("reponer"); q.dataset.a = "limpiar"; q.textContent = T.limpiar; } C.m = C.m.filter(x => x !== i); if (!g) C.m.push(i); guardar(); e.classList.toggle("con", !g); if (g) g.remove(); else { e.insertAdjacentHTML("beforeend", '<span class="grano"></span>'); V.efecto("maiz"); N.vibra(); } if (vista === "canto") { const y = ganaAqui(), r = app.querySelector(".rojo"); if (y && !g && !r.classList.contains("ya")) { V.efecto("gana"); avisar(T.ganaste); } r.classList.toggle("ya", y); } else if (app.querySelectorAll(".grano").length === C.c.length) { V.efecto("gana"); lluvia(); avisar(T.ganaste); } }, limpiar: () => { if (!C.m.length) return; antesLimpiar = C.m; C.m = []; guardar(); usar(); }, reponer: () => { C.m = antesLimpiar; antesLimpiar = null; guardar(); usar(); },
  musica: e => { S.musica = S.musica === false; e.setAttribute("aria-checked", S.musica); guardar(); },
  idioma: e => { idioma(e.dataset.v); guardar(); vista === "intro" ? intro() : inicio(); }, borrar: () => hoja(`<h2>${T.seguro}</h2><div class="fila"><button class="btn b2" data-a="siBorrar">${T.si}</button><button class="btn" data-a="cerrarHoja">${T.no}</button></div>`),
  siBorrar: () => { Voz.borrarTodo(); for (let n = 1; n < 55; n++) V.olvidar(n); for (const k of Object.keys(S)) if (!["idioma", "musica", "ritmo", "dichos", "visto", "voz"].includes(k)) delete S[k]; C = null; K.nueva(); Object.assign(S, { album: {}, puntos: {}, canto: null }); guardar(); quitarHoja(); inicio(); },
};
addEventListener("click", e => { if (performance.now() < firme && e.target.closest(".velo")) return; const b = e.target.closest("[data-a]"); if (b?.dataset.a) A[b.dataset.a]?.(b); else if (e.target.classList.contains("velo") && document.querySelector('.velo [data-a="cerrarHoja"]')) quitarHoja(); });
addEventListener("submit", e => { e.preventDefault(); if (e.target.dataset.f === "punto") { const n = e.target.elements.n; n.value.trim() ? punto(n.value) : n.focus(); } });
N.botonAtras(() => {
  if (document.querySelector(".velo")) { const x = document.querySelector('.velo [data-a="noDejar"], .velo [data-a="falsa"], .velo [data-a="cerrarHoja"], .velo [data-a="ajustes"]'); x?.click(); return true; }
  if (vista === "inicio" || vista === "intro") return false; (app.querySelector(".ico") || $q("finGestos"))?.click(); return true;
});
// Si entra una llamada o se abre WhatsApp, se detiene; al volver repite la última carta y sigue sola.
N.alVolver(() => { if (K.estado === "cantando") { mandoVolver = true; K.pausar(); } if (vista === "gestos") { V.callar(); M.parar(); } },
  async () => { if (mandoVolver) { mandoVolver = false; await V.despertar(); K.oida = false; if (vista === "canto") K.seguir(); } if (vista === "gestos") { await V.despertar(); if (S.musica !== false && Ges.prueba.listo) M.empezar(); } });
if (VOCES) { Voz.encender(S.voz !== false); Voz.leer(); }
if (S.visto) inicio(); else intro();
window.maicito = { K, V, S, Voz, Ges: Ges.prueba, get vista() { return vista; } }; // para las pruebas
