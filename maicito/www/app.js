import { CARTAS, POR_N } from "./cartas.js";
import { dibujo, FONDO } from "./dibujos.js";
import { Cantador, azar } from "./motor.js";
import * as V from "./sonido.js";
import * as J from "./juego.js";
import { TXT } from "./textos.js";
import * as N from "./nativo.js";
import { alTerminar } from "./anuncios.js";

const CLAVE = "maicito1", app = document.getElementById("app"), aviso = document.getElementById("aviso");
const S = Object.assign({ album: {}, racha: 0, puntos: {}, canto: null }, leer()); if (typeof S.album !== "object" || !S.album) S.album = {};
function leer() { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch { return {}; } }
function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch {} }
S.idioma ||= { ko: "ko", en: "en" }[(navigator.language || "es").slice(0, 2)] || "es";
let T; const idioma = l => { S.idioma = l; T = TXT[l]; document.documentElement.lang = l; }; idioma(S.idioma);

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const OSC = new Set(["luna", "estrella"]);
const tra = c => S.idioma === "es" ? "" : c[S.idioma];
const hoy = () => J.dia(); const esperar = ms => new Promise(r => setTimeout(r, ms));
const I = {
  atras: `<svg viewBox="0 0 24 24"><path d="M15 4L7 12l8 8" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  equis: `<svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>`,
  menu: `<svg viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>`,
};
const barra = (icono, a, etiqueta, titulo = "", der = '<span class="nada"></span>') => `<header class="barra"><button class="ico" data-a="${a}" aria-label="${etiqueta}">${I[icono]}</button><span class="t">${titulo}</span>${der}</header>`;
let vista = "inicio", tema = "";
function pintar(html, color = "") { app.innerHTML = html; if (color !== tema) { document.body.style.background = tema = color; document.querySelector('meta[name="theme-color"]').content = color || "#FFC72E"; } }
let tAviso; function avisar(x) { aviso.textContent = x; aviso.classList.add("ve"); clearTimeout(tAviso); tAviso = setTimeout(() => aviso.classList.remove("ve"), 1100); }
const forma = m => `<span class="forma" aria-hidden="true">${[...Array(9)].map((_, i) => `<i${({ linea: [3, 4, 5], equis: [0, 2, 4, 6, 8], lleno: [0, 1, 2, 3, 4, 5, 6, 7, 8] })[m].includes(i) ? ' class="x"' : ""}></i>`).join("")}</span>`;

/* ---------- Inicio ---------- */
function inicio() {
  vista = "inicio"; N.despierta(false); V.callar();
  const h = hoy(), r = J.rachaViva(S, h), f = S.dia === h ? S.manos : null, c = S.canto;
  const pend = c && c.i >= 0 && c.estado !== "fin" && Date.now() - c.t < 6 * 36e5;
  pintar(`<div class="toldo"></div><div class="casa"><div class="marca"><h1>Maicito</h1>${r ? `<span class="racha"><i class="maiz"></i>${T.racha(r)}</span>` : ""}<button class="ico" data-a="ajustes" aria-label="${T.ajustes}">${I.menu}</button></div>
  ${pend ? `<button class="btn b2" data-a="retomar">${T.seguirPartida(c.i + 1)}</button>` : ""}
  <button class="puerta p1" data-a="cantar"><span class="fig">${dibujo("gallo")}</span><b>${T.cantar}</b><span>${T.cantarSub}</span></button>
  <button class="puerta p2" data-a="feria"><span class="fig">${dibujo("rana")}</span>${f ? `<span class="sello">${f.map(x => `<i class="maiz${x ? "" : " no"}"></i>`).join("")}</span>` : ""}<b>${f ? T.feriaMas : T.feria}</b><span>${f ? T.feriaHecha : T.feriaSub}</span></button>
  <div class="fila"><button class="btn b2" data-a="cartones">${T.cartones}</button><button class="btn b2" data-a="album">${T.album} ${Object.keys(S.album).length}/54</button></div></div>`);
}

/* ---------- Cantar ---------- */
const K = new Cantador({ voz: V, esperar: async (ms, corta) => { for (let t = 0; t < ms && !corta(); t += 100) await esperar(100); }, guardar: f => { S.canto = { ...f, t: Date.now() }; guardar(); }, cambio: () => vista === "canto" && canto() });
let ultima = 0, mandoVolver = false;
const seg = () => `<div class="seg">${["lento", "normal", "rapido"].map(x => `<button data-a="ritmo" data-v="${x}" aria-pressed="${K.ritmo === x}">${T[x]}</button>`).join("")}<button class="sep" data-a="dichos" aria-pressed="${K.dichos}">${T.dichos}</button></div>`;
function canto() {
  vista = "canto"; const c = POR_N[K.actual], osc = c && OSC.has(c.id), fin = K.estado === "fin";
  if (!c) { ultima = 0; return pintar(`${barra("atras", "inicio", T.atras)}<div class="medio"><div class="abanico">${["luna", "sol", "rana"].map(x => `<div style="background:${FONDO[x]}">${dibujo(x)}</div>`).join("")}</div><h2>${T.listoTit}</h2><p>${T.listoSub}</p></div><div class="canto" style="flex:none">${seg()}<button class="btn" data-a="empezar">${T.empezar}</button></div>`, "#FFC72E"); }
  if (K.estado === "sinsonido") return pintar(`${barra("equis", "cerrarCanto", T.cerrar)}<div class="medio"><h2>${T.sinTit}</h2><p>${T.sinSub}</p><button class="btn" data-a="empezar">${T.sinBtn}</button></div>`, "#FFC72E");
  const cinco = K.cantadas.slice(-6, -1).reverse();
  if (ultima === c.n && app.querySelector(".canto .grande")) { // misma carta: no repetir la animación
    app.querySelector(".mandos").innerHTML = mandos(); return;
  }
  ultima = c.n;
  pintar(`<div class="${osc ? "oscuro" : ""}" style="display:contents">${barra("equis", "cerrarCanto", T.cerrar, fin ? T.finTit : T.de(K.i + 1, 54))}<div class="canto">
  <div class="carta grande" style="background:${FONDO[c.id]}"><span class="num">${c.n}</span><div class="dib">${dibujo(c.id)}</div><div class="pie" style="color:var(--tinta)"><div class="nom">${c.nombre}</div><div class="dic">${tra(c) || (K.dichos ? c.dicho : "")}</div></div></div>
  <div class="tira" aria-hidden="true">${cinco.map(n => `<div style="background:${FONDO[POR_N[n].id]}">${dibujo(POR_N[n].id)}</div>`).join("")}</div><div class="mandos" style="display:contents">${mandos()}</div></div></div>`, FONDO[c.id]);
  V.adelantar([K.mazo[K.i + 1], K.mazo[K.i + 2]].filter(Boolean).flatMap(n => ["n" + n, "d" + n]));
}
const mandos = () => { const va = K.estado === "cantando", fin = K.estado === "fin"; return `${seg()}<div class="fila">${fin ? "" : `<button class="btn b2" data-a="repetir">${T.repetir}</button><button class="btn b2" data-a="${va ? "pausa" : "empezar"}">${va ? T.pausa : T.seguir}</button>`}</div><button class="btn" data-a="loteria">${T.loteria}</button>`; };

/* Revisar el cartón ganador */
function hoja(html) { quitarHoja(); const v = document.createElement("div"); v.className = "velo"; v.innerHTML = `<div class="hoja" role="dialog" aria-modal="true">${html}</div>`; document.body.append(v); v.querySelector("h2")?.setAttribute("tabindex", "-1"); v.querySelector("h2")?.focus({ preventScroll: true }); }
const quitarHoja = () => document.querySelector(".velo")?.remove();
function revisar() {
  K.pausar(); const salio = new Set(K.cantadas), orden = CARTAS;
  hoja(`<h2>${T.revisar}</h2><p>${T.revisarSub}</p><div class="rev">${orden.map(c => `<button data-a="marca" class="${salio.has(c.n) ? "" : "no"}" style="background:${FONDO[c.id]}" aria-label="${c.nombre}"><i>${dibujo(c.id)}</i><span${OSC.has(c.id) && salio.has(c.n) ? ' style="color:#fff"' : ""}>${c.nombre.replace(/^(El|La|Las) /, "")}</span></button>`).join("")}</div><button class="btn" data-a="gano">${T.gano}</button>${K.estado === "fin" ? "" : `<button class="liga" data-a="falsa">${T.falsa}</button>`}`);
}
function ganador() {
  if (S.puntosDia !== hoy()) { S.puntos = {}; S.puntosDia = hoy(); }
  const g = Object.entries(S.puntos).sort((a, b) => b[1] - a[1]);
  hoja(`<h2>${T.quien}</h2>${g.length ? `<div class="gente">${g.map(([n, p]) => `<button data-a="punto" data-v="${esc(n)}">${esc(n)}<b>${p}</b></button>`).join("")}</div>` : ""}<form data-f="punto"><input name="n" maxlength="18" placeholder="${T.nombre}" aria-label="${T.nombre}" autocomplete="off"><button class="btn">${T.agregar}</button></form><div class="fila"><button class="btn b2" data-a="terminar">${T.salir}</button><button class="btn" data-a="otraCanto">${T.otraPartida}</button></div>`);
}
const punto = n => { n = n.trim(); if (!n) return; S.puntos[n] = (S.puntos[n] || 0) + 1; guardar(); marcador(); };
function marcador() { const g = Object.entries(S.puntos).sort((a, b) => b[1] - a[1]); hoja(`<h2>${T.marcador}</h2><div class="gente">${g.map(([n, p]) => `<button disabled>${esc(n)}<b>${p}</b></button>`).join("")}</div><div class="fila"><button class="btn b2" data-a="terminar">${T.salir}</button><button class="btn" data-a="otraCanto">${T.otraPartida}</button></div>`); }

/* ---------- La feria: tres manos solo ---------- */
let F = null;
function feria() {
  const h = hoy(), deHoy = S.dia !== h; S.extra = S.extraDia === h ? S.extra : 0; S.extraDia = h; if (!deHoy) S.extra++;
  F = { rnd: J.semilla(h + (deHoy ? "" : "#" + S.extra)), deHoy, k: 0, manos: [], maices: 0 }; escoger();
}
const fondo = id => `style="background:${FONDO[id]}"`;
function escoger() {
  vista = "escoger"; F.m = J.repartir(J.MANOS[F.k], F.rnd); F.fase = "escoger";
  pintar(`${barra("equis", "dejar", T.cerrar, T.mano(F.k + 1))}<div class="meta1">${forma(F.m.mano)}<span class="t">${T.formas[F.m.mano]}</span></div><div class="t" style="text-align:center;font-size:21px;padding:4px">${T.escoja}</div><div class="opciones">${F.m.opciones.map((o, i) => `<button data-a="escoge" data-v="${i}" aria-label="${o.map(n => POR_N[n].nombre).join(", ")}">${o.map(n => `<i ${fondo(POR_N[n].id)}>${dibujo(POR_N[n].id)}</i>`).join("")}</button>`).join("")}</div>`, "#FFC72E");
}
function jugar(k) {
  Object.assign(F, { carton: F.m.opciones[k], puestas: Array(9).fill(false), i: -1, fase: "va", turno: (F.turno || 0) + 1, gritando: null }); F.oida = true; vista = "mano"; N.despierta(true);
  V.adelantar(F.m.mazo.slice(0, 3).map(n => "n" + n));
  pintar(`${barra("equis", "dejar", T.cerrar, T.mano(F.k + 1), `<span class="nada" style="display:grid;place-items:center">${forma(F.m.mano)}</span>`)}<div class="mano"><div class="sale" id="sale"></div><div class="vecinos" id="vec"></div><div class="marco"><div class="cart">${F.carton.map((n, i) => casilla(n, i, "pon")).join("")}</div></div><div id="grito" style="min-height:65px"></div></div>`, "#FFC72E");
  vecinos(); metas(); correr();
}
const casilla = (n, i, a) => { const c = POR_N[n]; return `<button class="cas${OSC.has(c.id) ? " osc" : ""}" data-a="${a}" data-v="${i}" ${fondo(c.id)} aria-label="${c.nombre}"><i>${dibujo(c.id)}</i><small>${c.nombre.replace(/^(El|La|Las) /, "")}</small></button>`; };
function vecinos() { document.getElementById("vec").innerHTML = F.m.vecinos.map(v => `<div class="vec${J.falta(F.m.mano, v.puestas).n <= 1 ? " casi" : ""}" aria-label="${T.nombres[v.id]}"><span class="fot" ${fondo(v.id)}>${dibujo(v.id)}</span><span class="pun">${v.puestas.map(x => `<i${x ? ' class="x"' : ""}></i>`).join("")}</span></div>`).join(""); }
function metas() {
  const { n, forma } = J.falta(F.m.mano, F.puestas), cs = app.querySelectorAll(".cas");
  cs.forEach((e, i) => e.classList.toggle("meta", n === 1 && forma.includes(i) && !F.puestas[i]));
  const g = document.getElementById("grito"); if (!n && !g.firstChild) g.innerHTML = `<button class="btn grita" data-a="grita">${T.loteria}</button>`;
  return n;
}
async function correr() {
  const f = F, t = ++f.turno, vivo = () => F === f && f.turno === t && f.fase === "va";
  if (f.oida) await esperar(500);
  while (vivo()) {
    if (f.oida) { if (f.i >= J.MAZO - 1) return acaba(null); f.i++; f.oida = false; f.sale = performance.now(); }
    const c = POR_N[f.m.mazo[f.i]]; V.adelantar(f.m.mazo.slice(f.i + 1, f.i + 3).map(n => "n" + n));
    document.getElementById("sale").innerHTML = `<div class="chica" ${fondo(c.id)}>${dibujo(c.id)}</div><div class="lado"><div class="nom">${c.nombre}</div><div class="tra">${tra(c)}</div></div>`;
    let x; for (let k = 0; k < 3; k++) { x = await V.decir(["n" + c.n]); if (!vivo()) return; if (x === "ok") break; await V.revivir(); if (!vivo()) return; }
    if (x !== "ok") { f.fase = "sinsonido"; return hoja(`<h2>${T.sinTit}</h2><p>${T.sinSub}</p><button class="btn" data-a="sigueFeria">${T.sinBtn}</button>`); }
    f.oida = true;
    const g = J.vecinosOyen(f.m, f.i); vecinos();
    if (g) { await esperar(1500); if (vivo()) acaba(g); return; }
    await esperar(1050);
  }
}
function pon(i, el) {
  if (!F || F.fase !== "va" || F.puestas[i]) return; const n = F.carton[i], d = F.m.mazo.indexOf(n);
  if (d < 0 || d > F.i) { el.classList.remove("no"); void el.offsetWidth; el.classList.add("no"); V.efecto("no"); return avisar(T.todavia); }
  const veloz = d === F.i && performance.now() - F.sale < J.VOLADA; F.puestas[i] = true; F.maices += J.maices(veloz); F.toques = (F.toques || 0) + 1;
  el.insertAdjacentHTML("beforeend", '<span class="grano"></span>'); V.efecto(veloz ? "volada" : "maiz"); const q = metas();
  if (q === 1) avisar(T.falta1); else if (q && veloz) avisar(T.volada);
}
function acaba(g) {
  F.fase = "fin"; F.turno++; V.callar(); const yo = g === "yo", falta = J.falta(F.m.mano, F.puestas).n; F.manos.push(yo); if (yo) F.maices += 5; F.k++;
  V.efecto(yo ? "gana" : "pierde"); if (yo) V.decir(["loteria"]);
  if (F.k === 3) cobrar();
  hoja(`<h2>${yo ? T.ganoUd : g ? T.ganoOtro(T.nombres[g.id]) : T.finFeria[0]}</h2>${yo || !falta ? "" : `<p>${T.faltaban(falta)}</p>`}<div class="granos">${[0, 1, 2].map(i => `<i class="maiz${F.manos[i] ? "" : " no"}"></i>`).join("")}</div><button class="btn" data-a="${F.k < 3 ? "sigMano" : "premio"}">${F.k < 3 ? T.siguiente : T.verPremio}</button>`);
}
function cobrar() { // se guarda antes de mostrar: si la app se cierra aquí, no se pierde nada
  const h = hoy(); F.gano = F.manos.filter(Boolean).length; F.nuevas = J.premio(S.album, F.deHoy ? 1 + F.gano : 1, F.rnd); for (const n of F.nuevas) S.album[n] = (S.album[n] || 0) + 1;
  F.record = F.maices > (S.record || 0) && (S.record || 0) > 0; S.record = Math.max(S.record || 0, F.maices); if (F.deHoy) { S.dia = h; S.manos = F.manos; S.maicesHoy = F.maices; J.anotarDia(S, h); } guardar();
}
function premio() {
  vista = "premio"; N.despierta(false); quitarHoja(); V.efecto("carta"); const faltan = 54 - Object.keys(S.album).length, r = J.rachaViva(S, hoy());
  pintar(`${barra("equis", "finFeria", T.cerrar)}<div class="medio"><div class="granos">${F.manos.map(x => `<i class="maiz${x ? "" : " no"}"></i>`).join("")}</div><h2>${T.finFeria[F.gano]}</h2><p><b>${F.maices} ${T.maices}</b>${F.record ? `. ${T.record}` : ""}</p><p>${T.nuevas(F.nuevas.length)}</p><div class="premios">${F.nuevas.map((n, i) => `<div class="carta" style="background:${FONDO[POR_N[n].id]};animation-delay:${i * .14}s"><div>${dibujo(POR_N[n].id)}</div><small>${tra(POR_N[n]) || POR_N[n].nombre}</small></div>`).join("")}</div>${faltan ? `<p>${T.mananaFalta(faltan)}</p>` : ""}${r > 1 ? `<span class="racha"><i class="maiz"></i>${T.racha(r)}</span>` : ""}</div><div class="canto" style="flex:none"><div class="fila"><button class="btn b2" data-a="compartir">${T.compartir}</button><button class="btn b2" data-a="finFeria">${T.inicio}</button></div><button class="btn" data-a="otraFeria">${T.otra}</button></div>`, "#FFC72E");
}

/* ---------- Cartones ---------- */
let C = null;
function cartones(nuevo = true) {
  vista = "cartones"; if (nuevo) C = { c: J.carton(C?.c.length || 9, azar), puestas: [] };
  pintar(`${barra("atras", "inicio", T.atras, T.cartTit)}<div class="mano"><div class="seg">${[9, 16].map(n => `<button data-a="tam" data-v="${n}" aria-pressed="${C.c.length === n}">${T["c" + n]}</button>`).join("")}</div><div class="marco"><div class="cart${C.c.length > 9 ? " c16" : ""}" style="pointer-events:none">${C.c.map((n, i) => casilla(n, i, "")).join("")}</div></div><div class="fila"><button class="btn b2" data-a="otroCarton">${T.cambiar}</button><button class="btn b2" data-a="mandar">${T.mandar}</button></div><button class="btn" data-a="usar">${T.usar}</button></div>`, "#FFC72E");
}
function usar() {
  vista = "usar"; N.despierta(true); V.despertar();
  pintar(`${barra("atras", "cartones", T.atras)}<div class="mano"><p style="text-align:center">${T.usarSub}</p><div class="marco"><div class="cart${C.c.length > 9 ? " c16" : ""}">${C.c.map((n, i) => casilla(n, i, "grano")).join("")}</div></div><button class="btn b2" data-a="limpiar">${T.limpiar}</button></div>`, "#FFC72E");
}
async function lienzo(c) {
  const lado = Math.sqrt(c.length), W = 1080, cw = (W - 100) / lado, ch = cw * 1.18, H = Math.round(150 + ch * lado + 60), l = document.createElement("canvas"); l.width = W; l.height = H; const x = l.getContext("2d");
  await document.fonts.load("80px Lilita"); x.fillStyle = "#FFFAEE"; x.fillRect(0, 0, W, H); x.fillStyle = "#2B1B17"; x.textAlign = "center"; x.font = "84px Lilita"; x.fillText("¡Lotería!", W / 2, 108);
  await Promise.all(c.map(async (n, i) => {
    const q = POR_N[n], X = 50 + (i % lado) * cw, Y = 140 + Math.floor(i / lado) * ch, g = cw * .035, im = new Image(); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(dibujo(q.id).replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"')); await im.decode();
    x.fillStyle = FONDO[q.id]; x.strokeStyle = "#2B1B17"; x.lineWidth = 5; x.beginPath(); x.roundRect(X + g, Y + g, cw - 2 * g, ch - 2 * g, 20); x.fill(); x.stroke(); const s = Math.min(cw * .84, ch - cw * .3); x.drawImage(im, X + (cw - s) / 2, Y + g * 2, s, s);
    x.fillStyle = OSC.has(q.id) ? "#fff" : "#2B1B17"; x.font = `${Math.round(cw * .125)}px Lilita`; x.fillText(q.nombre, X + cw / 2, Y + ch - g * 2.6, cw - 4 * g);
  })); x.fillStyle = "#6B554C"; x.font = "30px Lilita"; x.fillText("Maicito", W / 2, H - 22); return l;
}

/* ---------- Álbum y ajustes ---------- */
function album() {
  vista = "album"; const n = Object.keys(S.album).length;
  pintar(`${barra("atras", "inicio", T.atras, T.album)}<div style="padding:0 18px 8px"><p style="font-weight:800;margin-bottom:6px">${T.albumSub(n)}</p><div class="progreso"><i style="width:${n / .54}%"></i></div>${n ? "" : `<p style="margin-top:10px">${T.albumVacio}</p>`}</div><div class="album">${CARTAS.map(c => { const v = S.album[c.n]; return v ? `<div class="${v > 1 ? "oro" : ""}" style="background:${FONDO[c.id]};${OSC.has(c.id) ? "color:#fff" : ""}"><i>${dibujo(c.id)}</i>${tra(c) || c.nombre}</div>` : `<div class="no"><i>${c.n}</i></div>`; }).join("")}</div>`, "#FFC72E");
}
function ajustes() {
  hoja(`<h2>${T.ajustes}</h2><div class="seg" role="group" aria-label="${T.idioma}">${[["es", "Español"], ["en", "English"], ["ko", "한국어"]].map(([l, n]) => `<button data-a="idioma" data-v="${l}" aria-pressed="${S.idioma === l}">${n}</button>`).join("")}</div><p>${T.solo}</p><p>${T.priv}</p><button class="liga" data-a="borrar">${T.borrar}</button><button class="btn" data-a="cerrarHoja">${T.cerrar}</button>`);
}

/* ---------- Toques ---------- */
const irCanto = async () => { await V.despertar(); if (K.estado === "fin" || K.i >= 0) K.nueva(); ultima = 0; canto(); V.adelantar(["inicio", ...K.mazo.slice(0, 2).flatMap(n => ["n" + n, "d" + n])]); };
const A = {
  inicio, ajustes: () => ajustes(), album, cartones: () => cartones(true), cerrarHoja: quitarHoja,
  cantar: irCanto,
  retomar: async () => { await V.despertar(); if (!K.restaurar(S.canto)) return irCanto(); ultima = 0; N.despierta(true); K.seguir(); },
  empezar: async () => { N.despierta(true); await V.despertar(); if (K.estado === "sinsonido") { ultima = 0; await V.revivir(); K.estado = "pausa"; K.oida = false; } K.seguir(); },
  pausa: () => K.pausar(), repetir: async () => { await V.despertar(); K.repetir(); },
  ritmo: e => K.ajustar({ ritmo: e.dataset.v }), dichos: () => { K.ajustar({ dichos: !K.dichos }); const d = app.querySelector(".dic"); if (d && S.idioma === "es") d.textContent = K.dichos ? POR_N[K.actual].dicho : ""; },
  loteria: revisar, falsa: () => { quitarHoja(); K.seguir(); }, marca: e => { if (e.classList.contains("no")) { avisar(T.todavia); V.efecto("no"); } else { e.classList.toggle("ok"); V.efecto("maiz"); } },
  gano: () => { V.efecto("gana"); K.poner("fin"); ganador(); }, punto: e => punto(e.dataset.v),
  otraCanto: async () => { quitarHoja(); await alTerminar(); K.nueva(); ultima = 0; canto(); N.despierta(true); K.seguir(); }, terminar: async () => { quitarHoja(); await alTerminar(); S.canto = null; K.nueva(); guardar(); inicio(); },
  cerrarCanto: () => { K.pausar(); inicio(); },
  feria: () => { V.despertar(); feria(); }, escoge: e => { V.despertar(); jugar(+e.dataset.v); }, pon: e => pon(+e.dataset.v, e),
  grita: () => { if (F?.fase === "va" && !J.falta(F.m.mano, F.puestas).n) acaba("yo"); },
  sigMano: () => { quitarHoja(); escoger(); }, premio, sigueFeria: async () => { quitarHoja(); await V.revivir(); F.fase = "va"; F.oida = false; correr(); },
  finFeria: async () => { await alTerminar(); inicio(); }, otraFeria: async () => { await alTerminar(); feria(); },
  dejar: () => { if (F.fase === "va") { F.fase = "pausa"; F.turno++; V.callar(); } hoja(`<h2>${T.salirSeguro}</h2><div class="fila"><button class="btn b2" data-a="siDejar">${T.salir}</button><button class="btn" data-a="noDejar">${T.seguir}</button></div>`); },
  siDejar: () => { quitarHoja(); F.turno++; F = null; inicio(); }, noDejar: () => { quitarHoja(); if (F.fase === "pausa") { F.fase = "va"; F.oida = false; correr(); } },
  compartir: async () => { const r = await N.compartirTexto(T.share(F.manos.map(x => x ? "🌽" : "▫️").join(""), F.maices, J.rachaViva(S, hoy()))); if (r) avisar("OK"); },
  tam: e => { C = { c: J.carton(+e.dataset.v, azar), puestas: [] }; cartones(false); }, otroCarton: () => cartones(true), usar, mandar: async () => N.compartirImagen(await lienzo(C.c), T.mandarTxt),
  grano: e => { const g = e.querySelector(".grano"); if (g) g.remove(); else { e.insertAdjacentHTML("beforeend", '<span class="grano"></span>'); V.efecto("maiz"); } if (app.querySelectorAll(".grano").length === C.c.length) { V.efecto("gana"); avisar(T.ganaste); } }, limpiar: () => app.querySelectorAll(".grano").forEach(g => g.remove()),
  idioma: e => { idioma(e.dataset.v); guardar(); inicio(); ajustes(); }, borrar: () => hoja(`<h2>${T.seguro}</h2><div class="fila"><button class="btn b2" data-a="siBorrar">${T.si}</button><button class="btn" data-a="cerrarHoja">${T.no}</button></div>`),
  siBorrar: () => { for (const k of Object.keys(S)) if (k !== "idioma") delete S[k]; Object.assign(S, { album: {}, racha: 0, puntos: {}, canto: null }); guardar(); quitarHoja(); inicio(); },
};
addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (b?.dataset.a) A[b.dataset.a]?.(b); else if (e.target.classList.contains("velo") && document.querySelector('.velo [data-a="cerrarHoja"]')) quitarHoja(); });
addEventListener("submit", e => { e.preventDefault(); if (e.target.dataset.f === "punto") punto(e.target.elements.n.value); });
N.botonAtras(() => {
  if (document.querySelector(".velo")) { const x = document.querySelector('.velo [data-a="noDejar"], .velo [data-a="falsa"], .velo [data-a="cerrarHoja"]'); x?.click(); return true; }
  if (vista === "inicio") return false; app.querySelector(".ico")?.click(); return true;
});
// Si entra una llamada o se abre WhatsApp, se detiene; al volver repite la última carta y sigue sola.
N.alVolver(() => { if (K.estado === "cantando") { mandoVolver = true; K.pausar(); } if (F?.fase === "va") { F.fase = "fuera"; F.turno++; V.callar(); } },
  async () => { if (mandoVolver) { mandoVolver = false; await V.despertar(); K.oida = false; if (vista === "canto") K.seguir(); } if (F?.fase === "fuera") { await V.despertar(); F.fase = "va"; F.oida = false; correr(); } });
inicio();
window.maicito = { K, V, S, get F() { return F; }, get vista() { return vista; } }; // para las pruebas
