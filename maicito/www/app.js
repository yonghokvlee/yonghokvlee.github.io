import { CARTAS, POR_N } from "./cartas.js";
import { PAPEL } from "./papel.js";
import { Cantador, azar, barajar, letra, JUEGOS } from "./motor.js";
import * as V from "./sonido.js";
import * as Voz from "./voces.js";
import * as J from "./juego.js";
import * as R from "./viaje.js";
import { TXT } from "./textos.js";
import * as N from "./nativo.js";
import { I } from "./iconos.js";
import { DICEN } from "./vecinos.js";
import * as M from "./marimba.js";
import { lluvia, escampa } from "./lluvia.js";
import { alTerminar } from "./anuncios.js";

const VOCES = false; // grabar la voz de la familia: hecho, pero guardado hasta que el juego guste (falta el permiso del micrófono en Android y la página de privacidad)
const CLAVE = "maicito1", app = document.getElementById("app"), aviso = document.getElementById("aviso");
const S = Object.assign({ album: {}, racha: 0, puntos: {}, canto: null }, leer()); if (typeof S.album !== "object" || !S.album) S.album = {};
function leer() { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch { return {}; } }
function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch {} }
S.idioma ||= { ko: "ko", en: "en" }[(navigator.language || "es").slice(0, 2)] || "es";
let T; const idioma = l => { S.idioma = l; T = TXT[l]; document.documentElement.lang = l; }; idioma(S.idioma);

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const osc = id => id === "luna" || id === "estrella"; // cartas de noche: letra clara
const img = (id, chica = true) => `<img src="cartas/${id}${chica ? "-p" : ""}.webp" alt="" draggable="false">`, papel = id => `style="--papel:${PAPEL[id]}"`, corto = c => c.nombre.replace(/^(El|La|Las) /, "");
const carta = (c, seña = "") => `<div class="carta${osc(c.id) ? " osc" : ""}" ${papel(c.id)}><span class="num">${c.n}</span>${seña}<div class="fig">${img(c.id, false)}</div><div class="nom">${c.nombre}</div></div>`;
const tra = c => S.idioma === "es" ? "" : c[S.idioma];
const hoy = () => J.dia(); const esperar = ms => new Promise(r => setTimeout(r, ms));
const barra = (icono, a, etiqueta, titulo = "", der = '<span class="nada"></span>') => `<header class="barra"><button class="ico" data-a="${a}" aria-label="${etiqueta}">${I[icono]}</button><span class="t">${titulo}</span>${der}</header>`;
const BOLAS = { B: "#EFC85F", I: "#E6BDA6", N: "#B5CDCF", G: "#C6D0AB", O: "#EAD7A8" }, colorBola = n => K.total === 75 ? letra(n) : "BINGO"[Math.floor((n - 1) / 10) % 5]; // cada letra del bingo tiene su color
let vista = "inicio", tema = "";
function pintar(html, id = "") { app.innerHTML = html; const color = PAPEL[id] || BOLAS[id] || ""; app.classList.toggle("noche", osc(id)); if (color !== tema) { document.body.style.background = tema = color; document.querySelector('meta[name="theme-color"]').content = color || "#EDBB45"; } }
let tAviso; function avisar(x) { aviso.textContent = x; aviso.classList.add("ve"); clearTimeout(tAviso); tAviso = setTimeout(() => aviso.classList.remove("ve"), 1100); }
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
function inicio() {
  vista = "inicio"; N.despierta(false); V.callar(); escampa();
  const r = J.rachaViva(S, hoy()), v = S.viaje, c = S.canto;
  const pend = c && c.i >= 0 && c.estado !== "fin" && Date.now() - c.t < 6 * 36e5;
  const solo = `<button class="btn b2" data-a="feria">${T.feria}<small>${v ? T.sigueViaje(T.pueblos[R.PUEBLOS[v.pueblo]][0]) : r > 1 ? T.racha(r) : T.feriaSub}</small></button>`.replace("btn b2", pend ? "btn b2" : "btn grande"), grupo = `<button class="btn b2" data-a="cantar">${T.cantar}${pend ? "" : `<small>${T.cantarSub}</small>`}</button>`;
  pintar(`<div class="casa"><div class="marca"><b>Maicito</b>${lenguas()}<button class="ico" data-a="ajustes" aria-label="${T.ajustes}">${I.ajuste}</button></div>
  <div class="letrero"><h1>¡Lotería!</h1><p>${T.lema}</p></div>
  <button class="mesa" id="mesa" data-a="muestra" aria-label="${T.muestra}"></button>
  ${pend ? `<button class="btn grande" data-a="retomar">${I.sigue}${T.seguirPartida(c.i + 1, c.mazo.length)}</button><div class="fila">${solo}${grupo}</div>` : solo + grupo}
  <div class="fila ligas"><button class="liga" data-a="bingo">${T.bingoNum}</button><button class="liga" data-a="cartones">${T.cartones}</button><button class="liga" data-a="album">${T.album} ${Object.keys(S.album).length}/54</button></div></div>`);
  repartirInicio();
}
/* La primera vez: qué es, y una partida de práctica guiada. Después solo salen si alguien las pide en Ajustes. */
const porId = id => CARTAS.find(c => c.id === id);
const lenguas = () => `<div class="idiomas" role="group" aria-label="${T.idioma}">${IDIOMAS.map(([l, n]) => `<button data-a="idioma" data-v="${l}" aria-pressed="${S.idioma === l}">${n}</button>`).join("")}</div>`;
function intro() {
  vista = "intro"; quitarHoja();
  pintar(`<div class="marca sola"><b>Maicito</b>${lenguas()}</div><div class="medio"><div class="abanico" aria-hidden="true">${["sol", "sirena", "luna"].map(id => carta(porId(id))).join("")}</div><h2>${T.introTit}</h2><p>${T.introSub}</p></div><div class="pie"><button class="btn" data-a="practica">${T.probar}</button><button class="liga" data-a="saltar">${T.saltar}</button></div>`);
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
  const yo = P; yo.espera = null; el.classList.remove("aqui"); el.insertAdjacentHTML("beforeend", '<span class="grano"></span>'); V.efecto("maiz"); N.vibra(); await esperar(900); if (P === yo && vista === "practica") pasoPrueba();
}
function gritaPrueba() { P = null; S.visto = true; guardar(); V.efecto("gana"); V.decir(["loteria"]); lluvia(); N.vibra(true); hoja(`<h2>${T.asi}</h2><p>${T.asiSub}</p><button class="btn" data-a="feriaYa">${T.aJugar}</button><button class="btn b2" data-a="saltar">${T.inicio}</button>`, 500); }
let oyendo = false;
async function muestra() { if (!frente || oyendo) return; oyendo = true; try { await oir(frente); } finally { oyendo = false; } }

/* ---------- Cantar lotería o bingo ---------- */
const K = new Cantador({ voz: V, esperar, guardar: f => { S.canto = { ...f, t: Date.now() }; guardar(); }, cambio: () => vista === "canto" && canto() });
let ultima = 0, mandoVolver = false; const esLoteria = () => K.juego === "loteria";
const ajusteVoz = () => `<div class="seg" role="group" aria-label="${T.ritmo}">${["lento", "normal", "rapido", "mano"].map(x => `<button data-a="ritmo" data-v="${x}" aria-pressed="${K.ritmo === x}">${x === "mano" ? T.aMano : T[x]}</button>`).join("")}</div><button class="caja" role="checkbox" data-a="dichos" aria-checked="${K.dichos}"><i></i>${esLoteria() ? T.dichos : T.doble}</button>`;
/** En familia, cada partida se gana con otra figura; quien llega a tres partidas gana el torneo. */
const FIGS = ["linea", "esquinas", "equis", "lleno"], TORNEO = 3, figura = () => FIGS[(S.fig || 0) % FIGS.length], otraFigura = () => { S.fig = ((S.fig || 0) + 1) % FIGS.length; guardar(); };
function antes() { // antes de empezar
  ultima = 0; const n = [75, 90];
  pintar(`${barra("atras", "inicio", T.atras)}<div class="medio"><div class="abanico" aria-hidden="true">${esLoteria() ? ["sol", "gallo", "luna"].map(id => carta(CARTAS.find(c => c.id === id))).join("") : (K.total === 75 ? ["B 7", "N 34", "O 71"] : ["7", "34", "88"]).map(x => `<b>${x}</b>`).join("")}</div><h2>${esLoteria() ? T.listoTit : T.listoB}</h2><p>${T.listoSub}</p><div class="fila ligas"><button class="liga" data-a="cartones">${T.sinCartones}</button>${VOCES && esLoteria() ? `<button class="liga" data-a="voces">${T.vozTit}</button>` : ""}</div></div><div class="pie">${esLoteria() ? `<button class="figura" data-a="otraFigura">${forma(figura())}<span><small>${T.seGana}</small>${T.formas[figura()]}</span><em>${T.cambiar1}</em></button>` : `<div class="seg">${n.map(x => `<button data-a="bolas" data-v="b${x}" aria-pressed="${K.total === x}">${T.bolas(x)}</button>`).join("")}</div>`}${ajusteVoz()}<button class="btn" data-a="empezar">${T.empezar}</button></div>`);
}
function canto() {
  vista = "canto"; const n = K.actual, fin = K.estado === "fin", lot = esLoteria(), c = lot ? POR_N[n] : null;
  if (!n) return antes();
  if (K.estado === "sinsonido") { ultima = 0; return pintar(`${barra("equis", "cerrarCanto", T.cerrar)}<div class="medio"><h2>${T.sinTit}</h2><p>${T.sinSub}</p></div><div class="pie"><button class="btn" data-a="empezar">${T.sinBtn}</button></div>`); }
  if (ultima === n && app.querySelector("#mandos")) { document.getElementById("mandos").innerHTML = mandos(); return; } // misma carta: no repetir la animación
  ultima = n; const antesDe = K.cantadas.slice(-6, -1).reverse();
  pintar(`${barra("equis", "cerrarCanto", T.cerrar, fin ? (lot ? T.finTit : T.finB) : T.de(K.i + 1, K.total), lot ? `<span class="nada centro" role="img" aria-label="${T.formas[figura()]}">${forma(figura())}</span>` : undefined)}<div class="canto">
  ${lot ? carta(c) : `<div class="carta bola" style="--papel:var(--hueso)">${K.total === 75 ? `<span class="l">${letra(n)}</span>` : ""}<span class="n">${n}</span></div>`}
  ${lot ? `<p class="dic">${tra(c) || (K.dichos ? c.dicho : "")}</p>` : ""}
  ${lot ? `<button class="tira" data-a="vistas" aria-label="${T.salieron(K.i + 1)}">${antesDe.map(m => `<span>${img(POR_N[m].id)}</span>`).join("")}${K.i > 5 ? `<em>+${K.i - 5}</em>` : ""}</button>` : tablero()}<div id="mandos" style="display:contents">${mandos()}</div></div>`, c?.id ?? colorBola(n));
  V.adelantar([K.mazo[K.i + 1], K.mazo[K.i + 2]].filter(Boolean).flatMap(m => K.clips(m)));
}
/** Bingo: el tablero completo, siempre a la vista, como en los salones. */
function tablero() {
  const ya = new Set(K.cantadas), b75 = K.total === 75;
  return `<div class="tablero${b75 ? " t75" : ""}" role="img" aria-label="${T.salieron(K.i + 1)}">${Array.from({ length: K.total }, (_, i) => `${b75 && i % 15 === 0 ? `<b>${"BINGO"[i / 15]}</b>` : ""}<i class="${i + 1 === K.actual ? "hoy" : ya.has(i + 1) ? "ya" : ""}">${i + 1}</i>`).join("")}</div>`;
}
function vistas() { hoja(`<h2>${T.salieron(K.i + 1)}</h2><div class="rev">${[...K.cantadas].reverse().map(n => { const c = POR_N[n]; return `<button disabled ${papel(c.id)}>${img(c.id)}<span${osc(c.id) ? ' style="color:var(--hueso)"' : ""}>${corto(c)}</span></button>`; }).join("")}</div><button class="btn" data-a="cerrarHoja">${T.cerrar}</button>`); }
const mandos = () => { const va = K.estado === "cantando", fin = K.estado === "fin"; const amano = K.ritmo === "mano"; return `${(va && !amano) || fin ? "" : ajusteVoz()}${fin ? "" : `<div class="fila"><button class="btn b2" data-a="repetir">${I.repite}${T.repetir}</button>${va && amano ? `<button class="btn" data-a="sigue"${K.oida ? "" : " disabled"}>${I.salta}${T.sigue}</button>` : `<button class="btn b2" data-a="${va ? "pausa" : "empezar"}">${va ? I.pausa + T.pausa : I.sigue + T.seguir}</button>`}</div>`}<button class="btn rojo" data-a="loteria">${esLoteria() ? T.loteria : T.gritaBingo}</button>`; };

/* Revisar el cartón ganador */
let firme = 0; // hasta cuándo ignorar toques: si un vecino gana justo cuando uno toca, ese toque no debe saltarse el resultado
function hoja(html, espera = 0) { quitarHoja(); firme = performance.now() + espera; const v = document.createElement("div"); v.className = "velo"; v.innerHTML = `<div class="hoja" role="dialog" aria-modal="true">${html}</div>`; document.body.append(v); v.querySelector("h2")?.setAttribute("tabindex", "-1"); v.querySelector("h2")?.focus({ preventScroll: true }); }
const quitarHoja = () => document.querySelector(".velo")?.remove();
function revisar() {
  K.pausar(); const salio = new Set(K.cantadas), lot = esLoteria(), b75 = K.juego === "b75";
  const celdas = lot ? CARTAS.map(c => `<button data-a="marca" class="${salio.has(c.n) ? "" : "no"}" ${papel(c.id)} aria-label="${c.nombre}">${img(c.id)}<span${osc(c.id) && salio.has(c.n) ? ' style="color:var(--hueso)"' : ""}>${corto(c)}</span></button>`)
    : Array.from({ length: K.total }, (_, i) => b75 ? (i % 5) * 15 + Math.floor(i / 5) + 1 : i + 1).map(n => `<button data-a="marca" class="${salio.has(n) ? "" : "no"}">${n}</button>`); // el de 75 va por columnas B I N G O
  hoja(`<h2>${T.revisar}</h2><p>${lot ? T.revisarSub : T.tocar}</p><div class="rev${lot ? "" : " nums " + K.juego}">${celdas.join("")}</div><div class="fila">${K.estado === "fin" ? "" : `<button class="btn b2" data-a="falsa">${T.falsa}</button>`}<button class="btn" data-a="gano">${T.gano}</button></div>`);
}
function ganador() {
  if (S.puntosDia !== hoy()) { S.puntos = {}; S.puntosDia = hoy(); }
  const g = Object.entries(S.puntos).sort((a, b) => b[1] - a[1]);
  hoja(`<h2>${T.quien}</h2>${g.length ? `<div class="gente">${g.map(([n, p]) => `<button data-a="punto" data-v="${esc(n)}">${esc(n)}${granos(p)}</button>`).join("")}</div>` : ""}<form data-f="punto"><input name="n" maxlength="18" placeholder="${T.nombre}" aria-label="${T.nombre}" autocomplete="off"><button class="btn">${T.agregar}</button></form><button class="liga" style="align-self:flex-start;padding-left:0" data-a="empate">${T.empate}</button>${pieGanador()}`);
}
let D = []; // desempate: una carta para cada quien, gana la más alta
async function desempate(nuevo) {
  if (nuevo || !D.length) D = barajar(Array.from({ length: K.total }, (_, i) => i + 1)); const n = D.pop(), c = esLoteria() ? POR_N[n] : null; await V.despertar();
  hoja(`<h2>${T.empateTit}</h2><div class="uno">${c ? carta(c) : `<div class="carta bola" style="--papel:var(--maiz)"><span class="n">${n}</span></div>`}</div><button class="btn" data-a="otroEmpate">${T.otraCarta}</button><button class="btn b2" data-a="volverGanador">${T.listo}</button>`); V.decir(["m" + n]);
}
const punto = n => { n = n.trim(); if (!n) return; S.puntos[n] = (S.puntos[n] || 0) + 1; if (S.puntos[n] >= TORNEO) return torneo(n); guardar(); marcador(); };
const granos = p => `<span class="van">${Array.from({ length: TORNEO }, (_, i) => `<i class="maiz${i < p ? "" : " no"}"></i>`).join("")}</span>`, pieGanador = () => `<div class="fila"><button class="btn b2" data-a="terminar">${T.salir}</button><button class="btn" data-a="otraCanto">${T.otraPartida}</button></div>`;
function marcador() { const g = Object.entries(S.puntos).sort((a, b) => b[1] - a[1]); hoja(`<h2>${T.marcador}</h2><p>${T.hastaTres}</p><div class="puestos">${g.map(([n, p]) => `<div><b>${esc(n)}</b>${granos(p)}</div>`).join("")}</div>${pieGanador()}`); }
function torneo(n) { S.puntos = {}; const k = S.premioFam = ((S.premioFam ?? Math.floor(Math.random() * T.premiosFam.length)) + 1) % T.premiosFam.length; guardar(); V.efecto("gana"); lluvia(); N.vibra(true); hoja(`<h2>${T.ganoTorneo(esc(n))}</h2><div class="granos">${'<i class="maiz"></i>'.repeat(TORNEO)}</div><p class="deben">${T.premiosFam[k]}</p>${pieGanador()}`); }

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

/* ---------- El viaje: jugar solo, de feria en feria ---------- */
let F = null, V_ = null; // F: la mano que se está jugando; V_: el viaje, que se guarda después de cada mano
const corazones = n => `<span class="vidas" role="img" aria-label="${T.vidas(n)}">${Array.from({ length: Math.max(R.VIDAS, n) }, (_, i) => `<i class="${i < n ? "" : "no"}">${I.corazon}</i>`).join("")}</span>`;
function feria() { V_ = S.viaje || R.nuevo(); mapa(); }
/** El reto del día: uno solo, igual para todos, con dos cartas de premio. */
const RETOS = [["gana", 4], ["rapido", 20], ["campeon", 1], ["maices", 60], ["seguidas", 3]];
function reto() { const h = hoy(), [a, m, d] = h.split("-").map(Number); if (S.reto?.dia !== h) { const [que, meta] = RETOS[Math.round(Date.UTC(a, m - 1, d) / 864e5) % RETOS.length]; S.reto = { dia: h, que, meta, n: 0 }; } return S.reto; }
function sumaReto(que, n = 1, fijo = false) { const r = reto(); if (r.que !== que || r.n >= r.meta) return; r.n = Math.min(r.meta, fijo ? Math.max(r.n, n) : r.n + n); if (r.n >= r.meta) { F.reto = J.premio(S.album, 2, Math.random); guardarCartas(F.reto); } }
const guardarCartas = l => { for (const n of l) S.album[n] = (S.album[n] || 0) + 1; };
function mapa() {
  vista = "mapa"; const p = R.PUEBLOS[V_.pueblo], r = reto(), nuevos = Object.keys(R.PODERES).filter(k => V_.pueblo && !V_.vuelta && R.PODERES[k].desde === V_.pueblo); N.despierta(false); quitarHoja();
  pintar(`${barra("atras", "inicio", T.atras, V_.vuelta ? T.vuelta(V_.vuelta + 1) : T.viaje, `<span class="nada"></span>`)}<div class="viaje"><div class="ruta" aria-hidden="true">${R.PUEBLOS.map((x, i) => `<span class="${i < V_.pueblo ? "ya" : i === V_.pueblo ? "hoy" : ""}">${img(x)}</span>`).join("")}</div>
  <div class="carta pueblo" style="--papel:${PAPEL[p]}"><div class="fig">${img(p, false)}</div><div class="nom">${T.pueblos[p][0]}</div></div><p class="lugar">${T.pueblos[p][1]}</p>
  <div class="fila dos">${corazones(V_.vidas)}<span class="cuenta"><i class="maiz"></i>${V_.maices}</span></div>${nuevos.length ? `<p class="nuevos">${T.nuevos} ${nuevos.map(k => T.poder[k][0]).join(", ")}</p>` : `<p class="nuevos">${T.retoHoy} ${T.retos[r.que](r.meta)}${r.n >= r.meta ? `. ${T.logrado}` : ` (${r.n}/${r.meta})`}</p>`}</div>
  <div class="pie"><button class="btn grande" data-a="escoge">${I.sigue}${V_.mano || V_.jugadas ? T.seguir : T.empezar}</button>${V_.jugadas ? `<button class="liga" data-a="deCero">${T.deCero}</button>` : ""}</div>`);
}
/** Antes del campeón se explica su maña; una mano normal empieza de una vez. */
function escoger() {
  const m = R.preparar(V_); F = { m, carton: m.carton, rnd: m.rnd, nueva: !S.veces && V_.jugadas < 2, puestas: Array(9).fill(false) }; quitarHoja(); if (!m.jefe) return jugar();
  const v = m.vecinos[0]; hoja(`<h2>${T.campeon(T.nombres[v.id])}</h2><div class="dice"><span class="fot">${img(v.id)}</span><p>${m.manas.map(x => T.manas[x]).join(" ")}</p></div><button class="btn" data-a="jugarYa">${T.vamos}</button>`);
}
function jugar() {
  const { m } = F; Object.assign(F, { i: -1, bien: 0, regalo: 0, fase: "va", turno: (F.turno || 0) + 1, oida: true, cartas: [] }); quitarHoja(); vista = "mano"; N.despierta(true);
  V.adelantar(m.mazo.slice(0, 3).map(n => "n" + n));
  pintar(`${barra("equis", "dejar", T.cerrar, `${corazones(V_.vidas)} <span class="son">${V_.mano + 1}/${R.MANOS}</span>`, `<span class="nada" style="display:grid;place-items:center">${forma(m.mano)}</span>`)}<div class="mano"><div class="sale" id="sale"><div class="orden">${forma(m.mano)}<h2>${T.formas[m.mano]}</h2></div></div><div class="vecinos" id="vec"></div><div class="poderes" id="pod"></div><div class="marco"><div class="cart">${F.carton.map((n, i) => casilla(n, i, "pon")).join("")}</div></div><div id="grito">${F.nueva ? `<p class="guia">${T.meta}</p>` : m.tapadas.length ? `<p class="guia">${T.memoria}</p>` : ""}</div></div>`);
  F.regalo = m.gratis; vecinos(); poderes(); metas(); correr();
}
const poderes = () => { const e = document.getElementById("pod"); if (!e) return; const l = Object.entries(V_.poderes); e.hidden = !l.length; e.innerHTML = l.map(([p, n]) => p === "mano" && F.m.cambios ? `<button data-a="cambia" class="activo${l.length > 5 ? " corto" : ""}${F.cambiando ? " va" : ""}" aria-label="${T.poder.mano[0]}">${img(p)}<b>${T.cambiar1}</b></button>` : `<span title="${T.poder[p][0]}" class="${p === "campana" && !F.m.campana || p === "estrella" && !F.m.estrella || p === "mano" ? "gastado" : ""}">${img(p)}${n > 1 ? `<em>${n}</em>` : ""}</span>`).join(""); };
const casilla = (n, i, a) => { const c = POR_N[n]; return `<button class="cas${osc(c.id) ? " osc" : ""}" data-a="${a}" data-v="${i}" ${papel(c.id)} aria-label="${c.nombre}">${img(c.id)}<small>${corto(c)}</small></button>`; };
/** Tres maíces chiquitos: se llenan con cada figura puesta a tiempo; al tercero hay uno gratis. */
function buenas() { const b = document.getElementById("buenas"); if (!b) return; b.innerHTML = F.regalo ? `<b>${T.regalo}</b>` : F.nueva && !F.bien ? `<b>${T.toque}</b>` : Array.from({ length: F.m.cada }, (_, i) => `<i class="maiz${i < F.bien % F.m.cada ? "" : " no"}"></i>`).join(""); app.querySelector(".cart").classList.toggle("libre", F.regalo > 0); }
/** Una frase del vecino, una sola vez por mano: cuando ya le falta una. */
function platica(v, k) { return `<div class="dice"><span class="fot">${img(v.id)}</span><p>${DICEN[S.idioma][v.id][k][J.cual(hoy(), V_.jugadas)]}</p></div>`; }
function vecinos() {
  const casi = F.m.vecinos.find(v => J.falta(F.m.mano, v.puestas).n === 1 && !v.dijo), g = document.getElementById("grito");
  if (casi && !g.querySelector("button")) { casi.dijo = true; g.innerHTML = platica(casi, 0); }
  M.tension(F.m.vecinos.some(v => v.dijo) || J.falta(F.m.mano, F.puestas).n <= 1);
  document.getElementById("vec").innerHTML = F.m.vecinos.map(v => `<div class="vec${J.falta(F.m.mano, v.puestas).n <= 1 ? " casi" : ""}" aria-label="${T.nombres[v.id]}"><span class="fot">${img(v.id)}</span><span class="pun">${v.puestas.map(x => `<i${x ? ' class="x"' : ""}></i>`).join("")}</span></div>`).join(""); }
function metas() {
  const { n, forma } = J.falta(F.m.mano, F.puestas), cs = app.querySelectorAll(".cas");
  cs.forEach((e, i) => e.classList.toggle("meta", n === 1 && forma.includes(i) && !F.puestas[i]));
  const g = document.getElementById("grito"); if (!n && !g.querySelector("button")) g.innerHTML = `<button class="btn rojo" data-a="grita">${T.loteria}</button>`;
  return n;
}
async function correr() {
  if (S.musica !== false) M.empezar();
  const f = F, t = ++f.turno, vivo = () => F === f && f.turno === t && f.fase === "va";
  if (f.oida) { const tapa = f.i < 0 && f.m.tapadas.length; await esperar(tapa ? 3600 : 1300); if (!vivo()) return; if (tapa) document.getElementById("grito").innerHTML = ""; f.m.tapadas.forEach(k => { if (!f.puestas[k]) app.querySelectorAll(".cas")[k]?.classList.add("tapada"); }); }
  while (vivo()) {
    if (f.oida) { if (f.i >= J.MAZO - 1) return acaba(null); f.i++; f.oida = false; f.sale = performance.now(); }
    const c = POR_N[f.m.mazo[f.i]]; V.adelantar(f.m.mazo.slice(f.i + 1, f.i + 3).map(n => "n" + n));
    document.getElementById("sale").innerHTML = `<div class="chica">${img(c.id)}</div><div class="cual"><div class="nom">${c.nombre}</div><div>${tra(c)}</div><div class="buenas" id="buenas"></div></div>${R.nivel(V_, "luna") && f.m.mazo[f.i + 1] ? `<div class="prox"><small>${T.sigue}</small>${img(POR_N[f.m.mazo[f.i + 1]].id)}</div>` : ""}`; buenas(); if (f.carton.includes(c.n)) N.vibra(); // ojo: esta la tiene usted
    let x; for (let k = 0; k < 3; k++) { x = await V.decir(["n" + c.n]); if (!vivo()) return; if (x === "ok") break; await V.revivir(); if (!vivo()) return; }
    if (x !== "ok") { f.fase = "sinsonido"; M.parar(); return hoja(`<h2>${T.sinTit}</h2><p>${T.sinSub}</p><button class="btn" data-a="sigueFeria">${T.sinBtn}</button>`); }
    f.oida = true; if (f.nueva) { const q = f.carton.indexOf(c.n); if (q >= 0 && !f.puestas[q]) app.querySelectorAll(".cas")[q].classList.add("aqui"); } // la primera vez, el cartón señala dónde
    const g = J.vecinosOyen(f.m, f.i), d = !g && R.distraer(f.m); if (d) { avisar(T.seCayo(T.nombres[d.id])); poderes(); } vecinos();
    if (g) { await esperar(J.falta(f.m.mano, f.puestas).n ? 1500 : 4000); /* si usted ya completó, el vecino es cortés y espera */ if (vivo()) acaba(g); return; }
    await esperar(f.m.manas.includes("rapido") ? 300 : 850);
  }
}
function pon(i, el) {
  if (!F || F.fase !== "va" || F.puestas[i]) return; if (F.cambiando) return cambiaFigura(i, el); const n = F.carton[i], d = F.m.mazo.indexOf(n), salio = d >= 0 && d <= F.i;
  if (!salio && !F.regalo) { el.classList.remove("no"); void el.offsetWidth; el.classList.add("no"); V.efecto("no"); if (el.classList.contains("tapada")) { el.classList.add("mira"); setTimeout(() => el.classList.remove("mira"), 1200); } return avisar(T.todavia); }
  const veloz = salio && d === F.i && performance.now() - F.sale < J.VOLADA; F.puestas[i] = true; el.classList.remove("aqui"); N.vibra(); const v = R.vale(V_, veloz); V_.maices += v; el.classList.remove("tapada"); if (veloz) sumaReto("rapido"); sumaReto("maices", v);
  if (!salio) F.regalo--; else if (J.aTiempo(d, F.i) && ++F.bien % F.m.cada === 0) F.regalo++;
  el.insertAdjacentHTML("beforeend", '<span class="grano"></span>'); V.efecto(F.regalo ? "carta" : veloz ? "volada" : "maiz"); R.acercar(F.m, F.puestas, F.i) && (poderes(), avisar(T.estrella)); const q = metas(); buenas();
  if (q === 1) avisar(T.falta1); else if (q && veloz && !F.regalo) avisar(T.volada);
}
function cambiaFigura(i, el) { F.cambiando = false; const n = R.cambiar(F.m, i, F.i); if (n) { F.carton = F.m.carton; el.outerHTML = casilla(n, i, "pon"); V.efecto("carta"); } else V.efecto("no"); poderes(); metas(); document.getElementById("grito").innerHTML = ""; metas(); }
function acaba(g) {
  F.fase = "fin"; F.turno++; V.callar(); M.parar(); const yo = g === "yo", falta = J.falta(F.m.mano, F.puestas).n, antes = V_.pueblo; F.gano = yo;
  const habla = g && !yo ? g : [...F.m.vecinos].sort((a, b) => J.falta(F.m.mano, a.puestas).n - J.falta(F.m.mano, b.puestas).n)[0], frase = platica(habla, g && !yo ? 1 : 2);
  F.sigue = R.cerrar(V_, yo, !g); F.pueblo = antes; F.tiro = 0; if (yo) V_.debe = true; /* un poder por escoger, aunque se cierre la app */ J.anotarDia(S, hoy()); S.veces = (S.veces || 0) + 1; if (yo) { sumaReto("gana"); sumaReto("seguidas", V_.seguidas, true); if (F.m.jefe) sumaReto("campeon"); }
  if (F.sigue === "pueblo" || F.sigue === "vuelta") { F.cartas = J.premio(S.album, S.cartasDia === hoy() ? 2 : 3, F.rnd); S.cartasDia = hoy(); guardarCartas(F.cartas); V_.vidas = Math.max(V_.vidas, Math.min(R.VIDAS, V_.vidas + 1)); }
  const lejos = V_.vuelta * 6 + V_.pueblo; F.record = lejos > (S.lejos || 0); S.lejos = Math.max(S.lejos || 0, lejos); if (F.sigue === "fin") { if (S.cartasDia !== hoy()) { F.cartas = J.premio(S.album, 1, F.rnd); S.cartasDia = hoy(); guardarCartas(F.cartas); } S.viaje = null; } else S.viaje = V_; guardar(); // se guarda antes de mostrar
  V.efecto(yo ? "gana" : "pierde"); if (yo) { V.decir(["loteria"]); lluvia(); N.vibra(true); }
  if (yo) return poder(frase);
  hoja(`<h2>${g ? T.ganoOtro(T.nombres[g.id]) : T.nadie}</h2><p>${T.faltaban(falta)}</p>${frase}<div class="granos">${corazones(V_.vidas)}</div><button class="btn" data-a="${F.sigue === "fin" ? "premio" : "sigMano"}">${F.sigue === "fin" ? T.verViaje : T.intentar}</button>`, 900);
}
/** Ganó: escoge una de tres cartas de poder. */
function poder(frase = F.frase) {
  F.frase = frase; const o = R.ofrecer(V_, F.tiro);
  hoja(`<h2>${T.ganoUd}</h2>${frase}<p class="elija">${T.elija}</p><div class="tres">${o.map(p => `<button data-a="toma" data-v="${p}" style="--papel:${PAPEL[p]}">${img(p, false)}<b>${T.poder[p][0]}${R.nivel(V_, p) ? ` ${R.nivel(V_, p) + 1}` : ""}</b><small>${T.poder[p][1]}</small></button>`).join("")}</div>${V_.maices >= R.OTRA_VEZ ? `<button class="liga" data-a="otras">${T.otras(R.OTRA_VEZ)}</button>` : ""}`, F.tiro ? 0 : 900);
}
function toma(p) { R.tomar(V_, p); delete V_.debe; V.efecto("volada"); N.vibra(); S.viaje = V_; guardar(); F.sigue === "poder" ? escoger() : premio(); }
function premio() {
  vista = "premio"; N.despierta(false); quitarHoja(); V.efecto("carta"); const fin = F.sigue === "fin", p = R.PUEBLOS[F.pueblo], faltan = 54 - Object.keys(S.album).length, r = J.rachaViva(S, hoy()), l = [...(F.cartas || []), ...(F.reto || [])];
  pintar(`${barra("equis", "finFeria", T.cerrar)}<div class="medio">${fin ? "" : `<div class="chico" style="--papel:${PAPEL[p]}">${img(p, false)}</div>`}<h2>${F.sigue === "vuelta" ? T.completoMapa : fin ? T.llego(T.pueblos[p][0]) : T.ganoPueblo(T.pueblos[p][0])}</h2><p>${T.ganadas(V_.ganadas)}. ${T.maices(V_.maices)}${F.record ? `. ${T.record}` : ""}${r > 1 ? `. <span class="racha">${T.racha(r)}</span>` : ""}</p>${l.length ? `<div class="premios">${l.map((n, i) => `<div style="--papel:${PAPEL[POR_N[n].id]};animation-delay:${i * .14}s">${img(POR_N[n].id)}<span${osc(POR_N[n].id) ? ' style="color:var(--hueso)"' : ""}>${tra(POR_N[n]) || POR_N[n].nombre}</span></div>`).join("")}</div><p>${F.reto ? `${T.retoListo} ` : ""}${T.nuevas(l.length)}${faltan ? `. ${T.faltan(faltan)}` : ""}</p>` : ""}</div><div class="pie"><button class="btn" data-a="otraFeria">${fin ? T.otra : F.sigue === "vuelta" ? T.otraVuelta : T.alPueblo(T.pueblos[R.PUEBLOS[V_.pueblo]][0])}</button><div class="fila"><button class="btn b2" data-a="compartir">${I.comparte}${T.compartir}</button><button class="btn b2" data-a="finFeria">${T.inicio}</button></div></div>`);
}

/* ---------- Cartones ---------- */
let C = null; // 9 o 16 figuras, o 25 casillas de bingo con la del centro libre
const repartirCarton = n => n < 25 ? J.carton(n, azar) : J.cartonBingo(azar);
const carton = a => `<div class="cart${C.c.length === 16 ? " c16" : C.c.length === 25 ? " c25" : ""}"${a ? "" : ' style="pointer-events:none"'}>${C.c.length < 25 ? C.c.map((n, i) => casilla(n, i, a)).join("") : [..."BINGO"].map(l => `<b>${l}</b>`).join("") + C.c.map(n => n ? `<button class="cas" data-a="${a}">${n}</button>` : `<button class="cas" data-a="" aria-label="${T.libre}"><span class="grano"></span></button>`).join("")}</div>`;
function cartones(nuevo = true) {
  vista = "cartones"; N.despierta(false); if (nuevo) C = { c: repartirCarton(C?.c.length || 9) };
  pintar(`${barra("atras", "inicio", T.atras, T.cartTit)}<div class="mano"><div class="seg">${[9, 16, 25].map(n => `<button data-a="tam" data-v="${n}" aria-pressed="${C.c.length === n}">${T["c" + n]}</button>`).join("")}</div><div class="marco">${carton("")}</div><button class="btn" data-a="usar">${T.usar}</button><div class="fila"><button class="btn b2" data-a="otroCarton">${I.cambia}${T.cambiar}</button><button class="btn b2" data-a="mandar">${I.manda}${T.mandar}</button></div></div>`);
}
function usar() {
  vista = "usar"; N.despierta(true); V.despertar();
  pintar(`${barra("atras", "volverCartones", T.atras)}<div class="mano"><p style="text-align:center">${T.usarSub}</p><div class="marco">${carton("grano")}</div><button class="btn b2" data-a="limpiar">${T.limpiar}</button></div>`);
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
async function impresos() { // ocho cartones distintos en dos hojas tamaño carta, con guía para recortar
  await libreria(); const pdf = new window.jspdf.jsPDF({ unit: "mm", format: "letter" }), W = 215.9, H = 279.4, todos = [C.c]; while (todos.length < 8) todos.push(repartirCarton(C.c.length));
  for (const [i, c] of todos.entries()) {
    if (i && i % 4 === 0) pdf.addPage(); const l = await lienzo(c), k = Math.min((W / 2 - 14) / l.width, (H / 2 - 14) / l.height), w = l.width * k, h = l.height * k;
    pdf.addImage(l.toDataURL("image/jpeg", .86), "JPEG", (i % 2 + .5) * W / 2 - w / 2, ((i % 4 >> 1) + .5) * H / 2 - h / 2, w, h);
    if (i % 4 === 0) { pdf.setDrawColor(150); pdf.setLineDashPattern([2, 2], 0); pdf.line(W / 2, 6, W / 2, H - 6); pdf.line(6, H / 2, W - 6, H / 2); }
  } return pdf.output("datauristring");
}

/* ---------- Álbum y ajustes ---------- */
function album() {
  vista = "album"; const n = Object.keys(S.album).length;
  pintar(`${barra("atras", "inicio", T.atras, T.album)}<p style="padding:0 20px;text-align:center">${n ? T.albumSub(n) : T.albumVacio}</p><div class="album">${CARTAS.map(c => { const v = S.album[c.n]; return v ? `<button data-a="oir" data-v="${c.n}" class="${v > 1 ? "oro" : ""}" ${papel(c.id)}>${img(c.id)}<span${osc(c.id) ? ' style="color:var(--hueso)"' : ""}>${tra(c) || c.nombre}</span></button>` : `<div class="no">${c.n}</div>`; }).join("")}</div>`);
}
const IDIOMAS = [["es", "Español"], ["en", "English"], ["ko", "한국어"]];
function ajustes() {
  hoja(`<h2>${T.ajustes}</h2><p>${T.solo}</p><button class="caja" role="checkbox" data-a="musica" aria-checked="${S.musica !== false}"><i></i>${T.musica}</button><div class="fila ligas" style="justify-content:space-between"><button class="liga" style="padding-left:0" data-a="como">${T.como}</button>${VOCES ? `<button class="liga" style="padding-right:0" data-a="voces">${T.vozTit}</button>` : ""}</div><p class="nota">${T.priv}</p><p class="nota">${T.cred}</p><div class="fila ligas" style="justify-content:space-between"><button class="liga" style="padding-left:0" data-a="privacidad">${T.privTit}</button><button class="liga" style="padding-right:0" data-a="borrar">${T.borrar}</button></div><button class="btn" data-a="cerrarHoja">${T.cerrar}</button>`);
}

async function privacidad() { // el mismo archivo sirve como página pública para la tienda
  const d = new DOMParser().parseFromString(await (await fetch("privacidad.html")).text(), "text/html");
  hoja(`<div class="texto">${d.getElementById(S.idioma).innerHTML}</div><button class="btn" data-a="ajustes">${T.atras}</button>`);
}

/* ---------- Toques ---------- */
const oir = async n => { await V.despertar(); return V.decir(["n" + n, "d" + n]); };
const irCanto = async juego => { await V.despertar(); K.nueva(juego); K.estado = "lista"; vista = "canto"; ultima = 0; canto(); V.adelantar([JUEGOS[juego].inicio, ...K.mazo.slice(0, 2).flatMap(n => K.clips(n))]); };
const A = {
  inicio, ajustes: () => ajustes(), privacidad, como: () => practica(), practica, prueba: e => prueba(+e.dataset.v, e), gritaPrueba, feriaYa: () => { quitarHoja(); escampa(); feria(); }, saltar: () => { P = null; quitarHoja(); S.visto = true; guardar(); inicio(); }, album, cartones: () => cartones(true), volverCartones: () => cartones(false), cerrarHoja: quitarHoja, muestra, oir: e => oir(+e.dataset.v),
  cantar: () => irCanto("loteria"), bingo: () => irCanto(S.bolas || "b75"), bolas: e => { S.bolas = e.dataset.v; guardar(); K.nueva(S.bolas); antes(); },
  retomar: async () => { await V.despertar(); if (!K.restaurar(S.canto)) return irCanto("loteria"); vista = "canto"; ultima = 0; N.despierta(true); K.seguir(); },
  empezar: async e => { if (K.i < 0 && e) e.disabled = true; N.despierta(true); await V.despertar(); if (K.estado === "sinsonido") { ultima = 0; await V.revivir(); K.estado = "pausa"; K.oida = false; } K.seguir(); },
  pausa: () => K.pausar(), repetir: async () => { await V.despertar(); K.repetir(); },
  ritmo: e => K.ajustar({ ritmo: e.dataset.v }), dichos: () => { K.ajustar({ dichos: !K.dichos }); const d = app.querySelector(".dic"); if (d && S.idioma === "es") d.textContent = K.dichos ? POR_N[K.actual].dicho : ""; },
  sigue: () => K.siguiente(), empate: () => desempate(true), otroEmpate: () => desempate(), volverGanador: ganador,
  loteria: revisar, vistas, falsa: () => { quitarHoja(); K.seguir(); }, marca: e => { if (e.classList.contains("no")) { avisar(T.todavia); V.efecto("no"); } else { e.classList.toggle("ok"); V.efecto("maiz"); } },
  gano: () => { V.efecto("gana"); lluvia(); N.vibra(true); K.poner("fin"); ganador(); }, punto: e => punto(e.dataset.v),
  otraFigura: () => { otraFigura(); antes(); }, voces: () => voces(), salirVoces: () => { Voz.parar(); G = null; V.callar(); irCanto("loteria"); }, vozAnt: () => voces((G.n + 52) % 54 + 1), vozSig: () => voces(G.n % 54 + 1), vozLibre: () => { V.callar(); Voz.propias.size === 54 ? A.salirVoces() : voces(porGrabar(G.n % 54 + 1)); }, oye: async () => { const s = S.voz; Voz.encender(true); V.olvidar(G.n); await V.decir(["n" + G.n]); Voz.encender(s !== false); V.olvidar(G.n); }, graba,
  vozUsa: e => { S.voz = S.voz === false; Voz.encender(S.voz); for (let n = 1; n < 55; n++) V.olvidar(n); e.setAttribute("aria-checked", S.voz); guardar(); }, vozBorrar: () => hoja(`<h2>${T.vozSeguro}</h2><div class="fila"><button class="btn b2" data-a="siVozBorrar">${T.si}</button><button class="btn" data-a="cerrarHoja">${T.no}</button></div>`), siVozBorrar: async () => { await Voz.borrarTodo(); for (let n = 1; n < 55; n++) V.olvidar(n); voces(); },
  otraCanto: async () => { quitarHoja(); otraFigura(); await alTerminar(); K.nueva(); ultima = 0; canto(); N.despierta(true); K.seguir(); }, terminar: async () => { quitarHoja(); await alTerminar(); K.nueva(); S.canto = null; guardar(); inicio(); },
  cerrarCanto: () => { K.pausar(); inicio(); },
  feria: () => { V.despertar(); feria(); }, escoge: () => { V.despertar(); if (V_.debe) { F = { tiro: 0, sigue: "poder" }; poder(""); } else escoger(); }, jugarYa: () => { V.despertar(); jugar(); }, toma: e => toma(e.dataset.v), otras: () => { V_.maices -= R.OTRA_VEZ; F.tiro++; S.viaje = V_; guardar(); poder(); }, cambia: () => { F.cambiando = !F.cambiando; poderes(); document.getElementById("grito").innerHTML = F.cambiando ? `<p class="guia">${T.cual}</p>` : ""; metas(); }, deCero: () => hoja(`<h2>${T.deCeroTit}</h2><div class="fila"><button class="btn b2" data-a="siDeCero">${T.deCero}</button><button class="btn" data-a="cerrarHoja">${T.no}</button></div>`), siDeCero: () => { S.viaje = null; guardar(); feria(); }, pon: e => pon(+e.dataset.v, e),
  grita: () => { if (F?.fase === "va" && !J.falta(F.m.mano, F.puestas).n) acaba("yo"); },
  sigMano: () => escoger(), premio, sigueFeria: async () => { quitarHoja(); await V.revivir(); F.fase = "va"; F.oida = false; correr(); },
  finFeria: async () => { await alTerminar(); inicio(); }, otraFeria: async () => { if (F.sigue === "fin") await alTerminar(); feria(); },
  dejar: () => { if (F.fase === "va") { F.fase = "pausa"; F.turno++; V.callar(); M.parar(); } hoja(`<h2>${T.salirSeguro}</h2><div class="fila"><button class="btn b2" data-a="siDejar">${T.salir}</button><button class="btn" data-a="noDejar">${T.seguir}</button></div>`); },
  siDejar: () => { M.parar(); quitarHoja(); F.turno++; F = null; inicio(); }, noDejar: () => { quitarHoja(); if (F.fase === "pausa") { F.fase = "va"; F.oida = false; correr(); } },
  compartir: async () => { const r = await N.compartirTexto(T.share(T.pueblos[R.PUEBLOS[F.pueblo]][0], V_.ganadas, J.rachaViva(S, hoy()))); if (r) avisar("OK"); },
  tam: e => { C = { c: repartirCarton(+e.dataset.v) }; cartones(false); }, otroCarton: () => cartones(true), usar, mandar: () => hoja(`<h2>${T.mandar}</h2><button class="btn" data-a="mandar1">${T.uno}</button><button class="btn" data-a="mandarPdf">${T.ocho}</button><button class="btn b2" data-a="cerrarHoja">${T.atras}</button>`), mandar1: async () => { await N.compartir((await lienzo(C.c)).toDataURL("image/png"), "carton-maicito.png", T.mandarTxt); quitarHoja(); },
  mandarPdf: async e => { e.disabled = true; e.textContent = T.preparando; try { await N.compartir(await impresos(), "cartones-maicito.pdf", T.mandarTxt); } catch { avisar(T.noPdf); } quitarHoja(); },
  grano: e => { const g = e.querySelector(".grano"); if (g) g.remove(); else { e.insertAdjacentHTML("beforeend", '<span class="grano"></span>'); V.efecto("maiz"); N.vibra(); } if (app.querySelectorAll(".grano").length === C.c.length) { V.efecto("gana"); lluvia(); avisar(T.ganaste); } }, limpiar: () => app.querySelectorAll(".grano").forEach(g => g.remove()),
  musica: e => { S.musica = S.musica === false; e.setAttribute("aria-checked", S.musica); guardar(); },
  idioma: e => { idioma(e.dataset.v); guardar(); vista === "intro" ? intro() : inicio(); }, borrar: () => hoja(`<h2>${T.seguro}</h2><div class="fila"><button class="btn b2" data-a="siBorrar">${T.si}</button><button class="btn" data-a="cerrarHoja">${T.no}</button></div>`),
  siBorrar: () => { Voz.borrarTodo(); for (let n = 1; n < 55; n++) V.olvidar(n); for (const k of Object.keys(S)) if (k !== "idioma") delete S[k]; Object.assign(S, { album: {}, racha: 0, puntos: {}, canto: null }); guardar(); quitarHoja(); inicio(); },
};
addEventListener("click", e => { if (performance.now() < firme && e.target.closest(".velo")) return; const b = e.target.closest("[data-a]"); if (b?.dataset.a) A[b.dataset.a]?.(b); else if (e.target.classList.contains("velo") && document.querySelector('.velo [data-a="cerrarHoja"]')) quitarHoja(); });
addEventListener("submit", e => { e.preventDefault(); if (e.target.dataset.f === "punto") punto(e.target.elements.n.value); });
N.botonAtras(() => {
  if (document.querySelector(".velo")) { const x = document.querySelector('.velo [data-a="noDejar"], .velo [data-a="falsa"], .velo [data-a="cerrarHoja"], .velo [data-a="ajustes"]'); x?.click(); return true; }
  if (vista === "inicio" || vista === "intro") return false; app.querySelector(".ico")?.click(); return true;
});
// Si entra una llamada o se abre WhatsApp, se detiene; al volver repite la última carta y sigue sola.
N.alVolver(() => { if (K.estado === "cantando") { mandoVolver = true; K.pausar(); } if (F?.fase === "va") { F.fase = "fuera"; F.turno++; V.callar(); M.parar(); } },
  async () => { if (mandoVolver) { mandoVolver = false; await V.despertar(); K.oida = false; if (vista === "canto") K.seguir(); } if (F?.fase === "fuera") { await V.despertar(); F.fase = "va"; F.oida = false; correr(); } });
if (VOCES) { Voz.encender(S.voz !== false); Voz.leer(); }
if (S.visto) inicio(); else intro();
window.maicito = { K, V, S, Voz, get F() { return F; }, get vista() { return vista; } }; // para las pruebas
