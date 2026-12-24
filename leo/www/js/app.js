import { UNIDADES, PRESENTA, VOZ, TRAZA, CUENTOS, QUIEN, DONDE } from "./datos.js"; import * as M from "./motor.js"; import { T } from "./i18n.js"; import { di, calla, tono, ruido } from "./voz.js"; import { montar } from "./trazos.js"; import * as avisos from "./avisos.js"; import { PRIVACIDAD } from "./privacidad.js"; import { teatro } from "./teatro.js"; import { recreo } from "./recreo.js";
const $ = s => document.querySelector(s), app = $("#app"), CL = "leo.v1";
const cp = e => [...e].map(c => c.codePointAt(0).toString(16)).join("-");
const dib = (e, c = "", pre = "") => `<img class="dib ${c}" src="${globalThis.LEO_IMG ? "data:image/webp;base64," + globalThis.LEO_IMG[pre + cp(e)] : `img/${pre + cp(e)}.webp`}" alt="" draggable="false">`;
const CARAS = ["🐥", "🐱", "🦊", "🐰", "🐸", "🦁"];
const f = t => "f:" + t, hoy = () => M.hoyN(globalThis.LEO_AHORA?.() ?? Date.now());
const col = ss => ss.map((s, i) => `<b class="c${i % 2}">${s}</b>`).join("");

let D = leer(); function leer() { try { const d = JSON.parse(localStorage[CL]); if (d?.ninos?.length) return d; } catch { /* primera vez o dato roto */ } const l = (navigator.language || "es").slice(0, 2); return { idioma: T[l] ? l : "es", quien: 0, ninos: [], aviso: null, ofrecido: false }; }
const guarda = () => { try { localStorage[CL] = JSON.stringify(D); } catch { /* memoria llena */ } };
const S = () => D.ninos[D.quien]?.s, t = k => T[D.idioma][k];
let P = { v: D.ninos.length ? "casa" : "inicio" }, L = null;
const ir = (v, x = {}) => { calla(); P = { v, ...x }; pinta(); scrollTo(0, 0); };

const V = {
  inicio: () => `<main class="inicio"><section class="portada"><div class="idiomas">${idiomas()}</div><h1 lang="es">primer renglón</h1><button class="escenario" data-a="portada" aria-label="${t("conoce")}"></button></section>
    <div class="pie"><h2>${t("lema")}</h2><p class="lema">${t("lema2")}</p><button class="gran leer" data-a="empieza">${PLAY}${t("empezar")}</button><button class="enlace" data-a="sondeo">${t("algunas")}</button></div></main>`,
  // Solo la primera vez: tres láminas con dibujo, dedo y voz. Se entienden sin leer y se pueden saltar.
  intro: () => { const n = P.n, dedo = dib("☝️", "dedo"), lam = [
      `<div class="demo oiga"><button class="ficha" data-a="muestra">${"<b>ma</b>"}</button>${OIR}${dedo}</div>`,
      `<div class="demo armar">${dib("👩", "cosa")}<div class="fichas"><span class="ficha"><b>ma</b></span><span class="ficha"><b>má</b></span></div>${dedo}</div>`,
      `<div class="demo pasa"><div class="oracion" lang="es">El pato en la cama</div><span class="cuadro brinca ya"><span class="donde">${dib("🛏️", "", "p-")}</span><span class="quien">${dib("🦆", "", "p-")}</span></span></div>`];
    return `<main class="intro"><header><span></span><button class="salta" data-a="salta">${t("salta")}</button></header>${lam[n]}<div class="pie"><h1>${t("intro")[n]}</h1><div class="pasos">${lam.map((_, i) => `<span class="${i <= n ? "si" : ""}"></span>`).join("")}</div><button class="gran" data-a="lamina">${n < 2 ? t("sigue") + FLECHA : PLAY + t("empezar")}</button></div></main>`; },
  casa: () => { const s = S(), fin = M.termino(s), U = UNIDADES[Math.min(s.u, UNIDADES.length - 1)], sem = M.semana(s, hoy()), n = M.lecciones(Math.min(s.u, UNIDADES.length - 1));
    return `<main class="casa"><header><button class="icono" data-a="adulto" aria-label="${t("adulto")}">${D.ninos.length > 1 ? dib(CARAS[D.ninos[D.quien].c]) : AJUSTES}</button><div class="semana" aria-label="${s.dias.length} ${t("dias")}">${sem.map((d, i) => `<span class="${d.si ? "si" : ""} ${d.hoy ? "hoy" : ""}">${t("lunes")[i]}</span>`).join("")}</div><button class="icono" data-a="libro" aria-label="${t("libro")}">${LIBRO}${s.leidas.length ? `<i>${s.leidas.length}</i>` : ""}</button></header>
    <section class="hoy">${cuadro(s) || dib(muestra(U, s.l).e)}<div class="letrota" lang="es"><b>${fin ? "a–z" : U.muestra}</b></div></section>
    ${fin ? `<p class="lema">${t("completo")}</p>` : `<div class="pasos">${Array.from({ length: n }, (_, i) => `<span class="${i < s.l ? "si" : i === s.l ? "aqui" : ""}"></span>`).join("")}</div>`}
    <button class="gran leer" data-a="leer">${PLAY}${t("leer")}</button>${s.n ? `<button class="entrada" data-a="recreo"><span class="par" lang="es">${dib("🐸")}${dib("🍲")}</span><span><b>${t("recreo")}</b><small>${t("recreo2")}</small></span>${FLECHA}</button>` : ""}
    <h2 class="sub">${t("todas")}</h2><div class="letras" lang="es">${UNIDADES.map((u, i) => `<button data-a="ver:${i}" class="${i < s.u ? "si" : i === s.u ? "aqui" : ""}">${u.muestra}</button>`).join("")}</div><div class="idiomas alfinal">${idiomas()}</div></main>`; },
  letra: () => { const U = UNIDADES[P.i]; return `<main class="ficheta">${cab("")}<div class="letrota" lang="es"><b>${U.muestra}</b></div><div class="hoyleyo" lang="es">${[0, 1, 2].map(i => tarjeta(muestra(U, i))).join("")}</div><div class="pie"><button class="gran" data-a="letra:${P.i}">${t("leer")}</button><div class="fila centro" lang="es">${[...new Set(TRAZA[U.id])].map(l => `<button class="gran hueco" data-a="escribe:${l}">${LAPIZ}<b>${l}</b></button>`).join("")}</div></div></main>`; },
  leccion: () => { const e = L.ej[L.i]; return `<main class="lec ${e.tipo}"><header><button class="icono" data-a="cerrar" aria-label="${t("volver")}">${EQUIS}</button><div class="barra"><span style="width:${100 * L.i / L.ej.length}%"></span></div></header><p class="pide">${t(e.tipo)}</p><div class="zona" lang="es">${EJ[e.tipo](e)}</div></main>`; },
  fin: () => { const s = S(), n = L.nuevas, sig = !M.termino(s) && UNIDADES[s.u], p = sig && sig.palabras[(s.l * 2 + 1) % sig.palabras.length];
    return `<main class="fin"><div class="fiesta">${L.ej.some(e => e.tipo === "haz") && cuadro(s) || dib("🐥", "pollo")}</div><h1>${n.length ? t("leiste") : t("listo")}</h1>${n.length ? `<div class="hoyleyo" lang="es">${n.slice(0, 6).map(tarjeta).join("")}</div>` : ""}
    ${!D.ofrecido && avisos.puede() ? `<div class="ofrece"><p>${t("avisoP")}</p><button class="chip si" data-a="aviso:18">${t("avisoSi")}</button><button class="chip" data-a="aviso:no">${t("avisoNo")}</button></div>` : sig && !L.libre ? `<div class="manana"><span>${L.res === "repite" ? t("repite") : t("manana")}</span><span lang="es"><b>${sig.muestra}</b></span>${dib(p.e, "tapado")}</div>` : ""}
    <div class="pie"><button class="gran" data-a="recreo">${ESTRELLA}${t("alRecreo")}</button><div class="dos"><button class="gran hueco" data-a="casa">${CASITA}${t("listo")}</button><button class="gran hueco" data-a="otra">${PLAY}${t("otra")}</button></div></div></main>`; },
  licencias: () => `<main class="adulto"><header><button class="icono" data-a="adulto" aria-label="${t("volver")}">${ATRAS}</button><h1>${t("licencias")}</h1></header><pre lang="en"></pre></main>`,
  libro: () => { const s = S(), tiene = new Set(s.leidas), pag = UNIDADES.map(u => ({ u, w: u.palabras.filter(p => tiene.has(p.t)), fr: u.frases.filter(x => tiene.has(x.t)), c: s.cuentos?.includes(u.id) && CUENTOS[u.id] })).filter(x => x.w.length || x.fr.length || x.c).reverse();
    return `<main class="libro">${cab(t("libro"))}${pag.length ? pag.map(x => `<section lang="es"><h2><b>${x.u.muestra}</b></h2><div class="hoyleyo">${x.w.map(tarjeta).join("")}</div>${x.fr.map(q => `<button class="renglon" data-a="dice:f:${q.t}">${dib(q.e)}<span>${q.t}</span></button>`).join("")}${x.c ? `<button class="cuento" data-a="cuento:${x.u.id}">${dib(x.c[0].e)}<span><small>${t("cuento")}</small>${x.c[0].t}</span></button>` : ""}</section>`).join("") : `<p class="vacio">${t("vacio")}</p>`}</main>`; },
  adulto: () => { const s = S(), fl = UNIDADES.slice(0, s.u + 1).map(u => ({ u, n: u.palabras.filter(p => s.m["w:" + p.t]?.f === 0).length })).filter(x => x.n).sort((a, b) => b.n - a.n).slice(0, 3);
    return `<main class="adulto">${cab(t("adulto"))}
    <dl><div><dt>${s.leidas.filter(x => !x.includes(" ")).length}</dt><dd>${t("palabras")}</dd></div><div><dt>${Math.min(s.u, UNIDADES.length)}/${UNIDADES.length}</dt><dd>${t("letras")}</dd></div><div><dt>${s.dias.length}</dt><dd>${t("dias")}</dd></div></dl>
    ${fl.length ? `<h2>${t("flojas")}</h2><div class="fila" lang="es">${fl.map(x => `<button class="chip letra" data-a="letra:${M.IDX[x.u.id]}">${x.u.muestra}</button>`).join("")}</div>` : ""}
    <h2>${t("consejo")}</h2><ul>${t("consejos").map(c => `<li>${c}</li>`).join("")}</ul>
    ${avisos.puede() ? `<h2>${t("aviso")}</h2><div class="fila">${[null, 7, 15, 18, 20].map(h => `<button class="chip ${D.aviso === h ? "si" : ""}" data-a="aviso:${h ?? "off"}">${h === null ? t("apagado") : `${h}:00`}</button>`).join("")}</div>` : ""}
    <h2>${t("ninos")}</h2><div class="fila">${D.ninos.map((n, i) => `<button class="cara ${i === D.quien ? "si" : ""}" data-a="quien:${i}" aria-label="${i + 1}">${dib(CARAS[n.c])}</button>`).join("")}${D.ninos.length < CARAS.length ? `<button class="chip" data-a="nino">${t("otro")}</button>` : ""}</div>
    <h2>${t("idioma")}</h2><div class="fila idiomas">${idiomas()}</div>
    <div class="fila aparte">${P.borra ? `<p>${t("seguro")}</p><button class="chip" data-a="borrar:si">${t("si")}</button><button class="chip si" data-a="adulto">${t("no")}</button>` : `<button class="chip" data-a="sondeo">${t("ubicar")}</button><button class="chip" data-a="borrar">${t("borrar")}</button>`}</div>
    <p class="nota">${t("orden")} ${t("privado")}</p><details class="nota"><summary>${PRIVACIDAD[D.idioma][0]}</summary>${PRIVACIDAD[D.idioma][1].map(([a, b]) => `<h2>${a}</h2><p>${b}</p>`).join("")}</details><p class="nota">${t("creditos")} Fluent Emoji (Microsoft, MIT), ABeeZee, Gabarito (OFL), perfect-freehand (MIT), Kokoro (Apache 2.0).</p><button class="enlace izq" data-a="licencias">${t("licencias")}</button></main>`; }
};
// Portada: la app se explica sola. La frase se lee sílaba por sílaba, cada palabra trae su dibujo y al final pasa lo que dice.
const PORTADA = [["El", "pa-to", "en la", "ca-ma", "🦆", "🛏️", "brinca"], ["El", "ga-llo", "en la", "mo-to", "🐓", "🏍️", "rueda"], ["El", "sa-po", "en la", "so-pa", "🐸", "🍲", "moja"]];
let vuelta = 0, invito = false; // en el teléfono, la voz dice una vez qué tocar: quien abre la app quizá todavía no lee
async function portada(i = 0, voz) {
  const yo = ++vuelta, z = () => yo === vuelta && P.v === "inicio" && app.querySelector(".escenario"), espera = ms => new Promise(r => setTimeout(r, ms));
  for (let primera = !voz; ; primera = false, voz = false, i = (i + 1) % PORTADA.length) {
    const [a, q, en, d, eq, ed, m] = PORTADA[i], sil = (x, k) => x.split("-").map(s => `<b data-k="${k}">${s}</b>`).join(""), im = (e, c) => `<span class="${c}">${dib(e, "", "p-")}</span>`; let c = z(); if (!c) return;
    c.dataset.i = i; c.innerHTML = `<span class="cuadro ${m}">${im(ed, "donde")}${im(eq, "quien")}</span><span class="dice" lang="es">${a} <span>${sil(q, "quien")}</span> ${en} <span>${sil(d, "donde")}</span></span>`;
    const cu = c.firstChild, dice = c.lastChild; mide(cu);
    if (!primera) { cu.classList.add("vacio"); dice.classList.add("leyendo"); await espera(350);
      for (const k of ["quien", "donde"]) { if (!z()) return; if (voz) di("w:" + (k === "quien" ? q : d).replace(/-/g, "")); for (const s of dice.querySelectorAll(`[data-k=${k}]`)) { s.classList.add("va"); await espera(300); if (!z()) return; } cu.classList.add("hay-" + k); if (voz) ruido("pop"); await espera(380); } }
    else { await espera(700); if (!invito && avisos.puede() && z()) { invito = true; di(f(VOZ.empieza)); } }
    if (!z()) return; cu.classList.remove("vacio"); cu.classList.add("ya"); if (voz) { ruido(m); di(1500, f(VOZ.empieza)); } await espera(voz ? 4200 : 3000); if (!z()) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  }
}
const idiomas = () => Object.entries({ es: "Español", en: "English", ko: "한국어" }).map(([k, n]) => `<button data-a="idioma:${k}" class="chip ${D.idioma === k ? "si" : ""}">${n}</button>`).join("");
// La última escena que armó el niño queda de portada; al tocarla vuelve a actuar.
const cuadro = s => { const q = s.escena && QUIEN.find(x => x.t === s.escena[0]), d = q && DONDE.find(x => x.t === s.escena[1]); if (!d) return ""; const x = M.escena(q, d); return `<button class="escena ya ${d.m}" data-a="actua:${q.t}:${d.t}:${d.m}" aria-label="${q.t}, ${d.t}">${dib(x.d.e, "donde")}${dib(x.q.e, "quien")}</button>`; };
// Primero las palabras que empiezan con la letra de la unidad.
const muestra = (U, i) => { const l = [...U.palabras].sort((a, b) => b.t.startsWith(U.muestra) - a.t.startsWith(U.muestra)); return l[i % l.length]; };
const tarjeta = p => `<button data-a="dice:w:${p.t}">${dib(p.e)}<span>${col(p.s)}</span></button>`;
const cab = x => `<header><button class="icono" data-a="casa" aria-label="${t("volver")}">${ATRAS}</button><h1>${x}</h1></header>`;
const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square">${d}</svg>`;
const ESTRELLA = svg('<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z" fill="currentColor"/>'), PLAY = svg('<path d="M7 4.500v15l12.500-7.500z" fill="currentColor" stroke-linejoin="round"/>'), FLECHA = svg('<path d="M4 12h14M12.500 6l6 6-6 6"/>'), CASITA = svg('<path d="M4 11l8-7 8 7M6.500 9.500V20h11V9.500"/>');
const EQUIS = svg('<path d="M6 6l12 12M18 6L6 18"/>'), ATRAS = svg('<path d="M14.500 5l-7 7 7 7"/>'), LAPIZ = svg('<path d="M5 19l1-4L16 5l3 3L9 18z"/>'), LIBRO = svg('<path d="M12 6.500v13M12 6.500C10 5 7 4.500 3.500 4.500v13C7 17.500 10 18 12 19.500c2-1.500 5-2 8.500-2v-13C17 4.500 14 5 12 6.500z"/>'), AJUSTES = svg('<path d="M4 7.500h8M18 7.500h2M4 16.500h2M12 16.500h8"/><path d="M12.500 5h5v5h-5zM6.500 14h5v5h-5z"/>'), OIR = svg('<path d="M4 9.500v5h3.500L12 18.500V5.500L7.500 9.500z" fill="currentColor"/><path d="M15.500 9.200a4.500 4.500 0 0 1 0 5.600M18.300 6.500a8 8 0 0 1 0 11"/>');

const EJ = {
  conoce: e => `<div class="letrota"><b>${UNIDADES[M.IDX[e.u]].muestra}</b></div><div class="fichas">${e.sil.map((s, i) => `<button class="ficha ${L.oidas.has(s) ? "ya" : ""}" data-a="sil:${s}"><b>${s}</b></button>`).join("")}</div><button class="gran" data-a="sigue" ${L.oidas.size >= Math.min(3, e.sil.length) ? "" : "disabled"}>${t("sigue")}</button>`,
  oye: e => `<button class="altavoz" data-a="repite" aria-label="${t("oye")}">${OIR}</button><div class="fichas n${e.op.length}">${e.op.map(o => `<button class="ficha ${L.malas.has(o) ? "no" : ""}" data-a="op:${o}" ${L.malas.has(o) ? "disabled" : ""}><b>${o}</b></button>`).join("")}</div>`,
  arma: e => `<button class="foto" data-a="repite">${dib(e.p.e)}</button><div class="huecos">${e.p.s.map((s, i) => `<span class="${i < L.puestas.length ? "si" : i === L.puestas.length ? "aqui" : ""}">${i < L.puestas.length ? `<b class="c${i % 2}">${s}</b>` : ""}</span>`).join("")}</div><div class="fichas n${e.op.length}">${e.op.map((o, i) => `<button class="ficha" data-a="pon:${i}" ${L.usadas.has(i) ? "disabled" : ""}><b>${o}</b></button>`).join("")}</div>`,
  haz: e => `<div class="oracion"><span>${e.dib ? e.t.replace(/ \S+ \S+$/, "") + " " + dib(e.d.e, "rebus") : e.t}</span></div><div class="escena ${e.d.m}">${L.puso.has(1) ? dib(e.d.e, "donde") : '<i class="aqui"></i>'}${L.puso.has(0) ? dib(e.q.e, "quien") : ""}</div><button class="oirf" data-a="ayudaf" aria-label="${t("conoce")}">${OIR}</button><div class="fotos n4 fila4">${e.op.map((o, i) => `<button class="foto ${L.malas.has(o) ? "no" : ""}" data-a="mete:${i}" ${L.malas.has(o) || e.r.some((x, j) => x === o && L.puso.has(j)) ? "disabled" : ""}>${dib(o)}</button>`).join("")}</div>`,
  cuento: e => { const c = CUENTOS[e.u], x = c[L.pag]; return `<div class="vineta">${dib(x.e)}</div><div class="oracion">${x.t}</div><button class="oirf" data-a="ayudaf" aria-label="${t("conoce")}">${OIR}</button><button class="gran" data-a="sigue">${t("sigue")}${FLECHA}</button><div class="pasos">${c.map((_, i) => `<span class="${i <= L.pag ? "si" : ""}"></span>`).join("")}</div>`; },
  traza: () => `<svg class="trazo" aria-label="${t("traza")}"></svg>`,
  lee: e => `<div class="palabra ${e.p.t.length > 8 ? "larga" : ""}">${e.p.s.map((s, i) => `<button data-a="sil:${s}" class="c${i % 2}">${s}</button>`).join("")}</div><p class="ayuda">${t("ayuda")}</p><div class="fotos n${e.op.length}">${fotos(e)}</div>`,
  frase: e => `<div class="oracion">${e.f.t}</div><button class="oirf" data-a="ayudaf" aria-label="${t("conoce")}">${OIR}</button><div class="fotos n${e.op.length}">${fotos(e)}</div>`
};
const fotos = e => e.op.map((o, i) => `<button class="foto ${L.malas.has(o) ? "no" : ""}" data-a="foto:${i}" ${L.malas.has(o) ? "disabled" : ""}>${dib(o)}</button>`).join("");

function pinta() { document.documentElement.lang = D.idioma; app.innerHTML = V[P.v](); if (P.v === "inicio") portada(); if (P.v === "leccion" && L.ej[L.i].tipo === "traza") { const e = L.ej[L.i], x = L; montar(app.querySelector(".trazo"), e.r, async () => { tono(true); avisos.vibra(); await di(500); if (L === x && L.ej[L.i] === e) siguiente(); }); } }
function empieza(pos) { L = { ...(pos?.solo ? { u: 0, l: 0, libre: true, solo: true, ej: [pos.solo] } : M.leccion(S(), hoy(), pos)), i: 0, buenas: 0, preg: 0, nuevas: [], ini: Date.now() }; prepara(); P = { v: "leccion", de: P.i }; pinta(); scrollTo(0, 0); presenta(L.i === 0); }
function prepara() { Object.assign(L, { pag: 0, puso: new Set(), malas: new Set(), usadas: new Set(), puestas: [], oidas: new Set(), fallo: false, ayuda: false, cerrado: false }); }
function presenta(primera) {
  const e = L.ej[L.i], k = L.ej[L.i - 1]?.tipo === e.tipo ? [] : null; // la consigna solo se dice cuando cambia
  if (e.tipo === "conoce") return di(...(primera && !S().n ? [f(VOZ.hola)] : []), f(PRESENTA[e.u]), f(VOZ.toca));
  if (e.tipo === "traza") return di(f(VOZ.traza));
  if (e.tipo === "cuento") return di(f(VOZ.cuento));
  if (e.tipo === "haz") return S().esc?.length > 3 ? null : di(f(VOZ.haz));
  if (e.tipo === "oye") return di(...(k || [f(VOZ.oye)]), "s:" + e.r);
  if (e.tipo === "arma") return di(...(k || [f(VOZ.arma)]), "w:" + e.p.t);
  if (!k) di(f(e.tipo === "lee" ? VOZ.lee : VOZ.frase));
}
let bravo = 0;
async function acierta(e) {
  if (L.cerrado) return; L.cerrado = true; const bien = !L.fallo, s = S(), lec = L;
  if (!e.otra) { L.preg++; if (bien) L.buenas++; M.anota(s, e, bien, hoy(), L.ayuda); if (!bien && L.ej.length < 36) L.ej.splice(Math.min(L.ej.length, L.i + 5), 0, { ...e, otra: true, op: [...e.op].reverse() }); } // lo que costó vuelve unos ejercicios después
  if (e.tipo === "lee" && bien && !L.ayuda && !L.nuevas.some(x => x.t === e.p.t)) L.nuevas.push(e.p);
  guarda(); tono(true); avisos.vibra(); app.querySelector(".zona").classList.add("bien"); if (e.op.includes(e.r)) app.querySelectorAll(".fotos .foto")[e.op.indexOf(e.r)]?.classList.add("salta");
  const dice = e.tipo === "oye" ? ["s:" + e.r] : e.p ? ["w:" + e.p.t] : [f(e.f.t)], primeraVez = e.tipo === "lee" && bien && !L.ayuda && s.leidas.length === 1;
  const premio = primeraVez ? [f(VOZ.tu)] : bien && ++bravo % 4 === 0 ? [f([VOZ.bien1, VOZ.bien2, VOZ.bien3][bravo / 4 % 3])] : [];
  await di(80, ...dice, ...premio, 250); if (L !== lec || P.v !== "leccion") return; siguiente();
}
function falla(e, dicho) { L.fallo = true; tono(false); pinta(); app.querySelector(".zona").classList.add("mal"); di(150, ...dicho); }
function siguiente() {
  M.ritmo(S(), L, L.ej, L.i);
  if (++L.i < L.ej.length) { prepara(); pinta(); presenta(); return; }
  if (L.solo) return ir(L.ej[0].tipo === "cuento" ? "libro" : "letra", { i: P.de ?? 0 });
  L.res = M.cierra(S(), L, L.buenas, L.preg, hoy()); guarda(); avisos.programa(D, t, siguienteLetra()); ir("fin"); avisos.vibra(true); di(f(VOZ.fin));
}
const siguienteLetra = () => M.termino(S()) ? "⭐" : UNIDADES[S().u].muestra;
function sondear(i) { const x = M.sondeo(i); L = { sondeo: i, ej: [x.ej], i: 0, buenas: 0, preg: 0, nuevas: [] }; prepara(); P = { v: "leccion" }; pinta(); if (!i) di(f(VOZ.lee)); }
function lamina(n) { ir("intro", { n }); const c = app.querySelector(".cuadro"); if (c) mide(c); di(250, f([VOZ.uno, VOZ.dos, VOZ.tres][n]), 200, ...[["s:ma"], ["w:mamá"], ["w:pato", "w:cama"]][n]); }
const mide = c => c.style.setProperty("--u", Math.min(c.clientWidth, c.clientHeight * 1.13) / 100 + "px");
const niño = () => ({ c: [0, 1, 2, 3, 4, 5].find(c => !D.ninos.some(n => n.c === c)) ?? 0, s: M.nuevo() });

const A = {
  portada: () => portada(+app.querySelector(".escenario").dataset.i, true),
  idioma: k => { D.idioma = k; if (D.ninos.length) guarda(); pinta(); }, casa: () => ir("casa"), licencias: async () => { ir("licencias"); const x = await fetch("licencias.txt").then(r => r.text()).catch(() => ""), n = app.querySelector("pre"); if (n) n.textContent = x; }, libro: () => ir("libro"), adulto: () => ir("adulto"),
  empieza: () => { if (!D.visto) return lamina(0); if (!D.ninos.length) D.ninos.push(niño()); guarda(); empieza(); }, lamina: () => P.n < 2 ? lamina(P.n + 1) : A.salta(), salta: () => { D.visto = true; A.empieza(); }, muestra: () => di("s:ma"), leer: () => empieza(), ver: i => { ir("letra", { i: +i }); di(f(PRESENTA[UNIDADES[i].id])); }, letra: i => empieza({ u: +i, l: 0 }), escribe: l => empieza({ solo: { tipo: "traza", id: "t:" + l, r: l } }), cuento: u => empieza({ solo: { tipo: "cuento", id: "q:" + u, u } }), otra: () => empieza(L?.libre ? { u: L.u, l: (L.l + 1) % M.lecciones(L.u) } : undefined),
  sondeo: () => { if (!D.ninos.length) D.ninos.push(niño()); sondear(0); },
  cerrar: () => { if (L.sondeo == null && L.i) M.deja(S()); L = null; guarda(); ir("casa"); },
  sil: s => { const e = L.ej[L.i]; if (e.tipo === "conoce") { L.oidas.add(s); pinta(); } else if (!L.cerrado) L.ayuda = true; if (!L.cerrado) di("s:" + s); },
  ayudaf: () => { if (L.cerrado) return; L.ayuda = true; const e = L.ej[L.i]; e.tipo === "haz" ? di("w:" + e.q.t, 80, "w:" + e.d.t) : di(f(e.f ? e.f.t : CUENTOS[e.u][L.pag].t)); },
  sigue: () => { const e = L.ej[L.i]; if (e.tipo === "cuento") { if (++L.pag < CUENTOS[e.u].length) return calla(), pinta(); M.anota(S(), e, true, hoy()); } siguiente(); }, repite: () => { const e = L.ej[L.i]; if (!L.cerrado) di(e.tipo === "oye" ? "s:" + e.r : "w:" + e.p.t); },
  op: o => { const e = L.ej[L.i]; if (L.cerrado) return; if (o === e.r) return acierta(e); L.malas.add(o); falla(e, ["s:" + o, 350, "s:" + e.r]); },
  pon: i => { const e = L.ej[L.i], o = e.op[i]; if (L.cerrado || L.usadas.has(+i)) return; if (M.sinTilde(o) === M.sinTilde(e.p.s[L.puestas.length])) { L.puestas.push(o); L.usadas.add(+i); pinta(); if (L.puestas.length === e.p.s.length) return acierta(e); di("s:" + o); } else falla(e, ["s:" + o, 350, "w:" + e.p.t]); },
  foto: i => { const e = L.ej[L.i], o = e.op[i]; if (L.cerrado) return;
    if (L.sondeo != null) { const n = L.sondeo; if (o === e.r && n + 1 < M.SONDEO.length) { tono(true); return sondear(n + 1); } M.ubica(S(), o === e.r ? n + 1 : n); guarda(); return ir("casa"); }
    if (o === e.r) return acierta(e); L.malas.add(o); falla(e, e.tipo === "lee" ? [...e.p.s.flatMap(s => ["s:" + s, 60])] : [f(VOZ.casi)]); },
  mete: async i => { const e = L.ej[L.i], o = e.op[i], j = e.r.indexOf(o); if (L.cerrado) return; if (j < 0) { L.malas.add(o); return falla(e, [f(VOZ.casi)]); }
    L.puso.add(j); ruido("pop"); pinta(); if (L.puso.size < 2) return di("w:" + (j ? e.d : e.q).t);
    L.cerrado = true; const lec = L, s = S(); if (!e.otra) { L.preg++; if (!L.fallo) L.buenas++; } M.anota(s, e, !L.fallo, hoy(), L.ayuda); s.escena = [e.q.t, e.d.t]; guarda();
    const z = app.querySelector(".zona"); z.classList.add("actua"); await di(250, "w:" + e.q.t, "w:" + e.d.t); if (L !== lec) return; app.querySelector(".escena")?.classList.add("ya"); avisos.vibra(); ruido(e.d.m); await di(1900); if (L === lec && P.v === "leccion") siguiente(); },
  actua: x => { const [q, d, m] = x.split(":"), n = app.querySelector("button.escena"); n.classList.remove("ya"); void n.offsetWidth; n.classList.add("ya"); ruido(m); di(500, "w:" + q, "w:" + d); }, dice: (k, b) => { di(k); b?.classList.remove("salta"); void b?.offsetWidth; b?.classList.add("salta"); }, quien: i => { D.quien = +i; guarda(); ir("casa"); }, nino: () => { D.ninos.push(niño()); D.quien = D.ninos.length - 1; guarda(); ir("casa"); },
  borrar: x => { if (x !== "si") { P.borra = true; pinta(); return; } D.ninos[D.quien].s = M.nuevo(); guarda(); ir("casa"); },
  aviso: async h => { D.ofrecido = true; D.aviso = h === "no" || h === "off" ? null : +h; if (D.aviso !== null && !await avisos.permiso()) D.aviso = null; guarda(); avisos.programa(D, t, siguienteLetra()); pinta(); }
};
const cosas = { S, t, hoy, dib, iconos: { OIR, ATRAS, FLECHA, ESTRELLA, EQUIS }, di, calla, ruido, vibra: avisos.vibra, guarda, pinta, ir, app }, TE = teatro(cosas), RE = recreo(cosas); Object.assign(V, TE.V, RE.V); Object.assign(A, TE.A, RE.A);
document.addEventListener("click", ev => { const b = ev.target.closest("[data-a]"); if (!b || b.disabled) return; const [a, ...r] = b.dataset.a.split(":"); A[a]?.(r.join(":"), b); });
document.addEventListener("visibilitychange", () => { if (document.hidden) calla(); });
avisos.atras(() => { if (P.v === "casa" || P.v === "inicio") return false; P.v === "leccion" ? A.cerrar() : P.v === "intro" ? ir("inicio") : P.v === "licencias" ? ir("adulto") : P.v === "album" ? ir("teatro") : ["teatro", "ramas", "laminas"].includes(P.v) ? ir("recreo") : P.v === "rama" ? ir("ramas") : P.v === "hoja" ? A.laminas() : ir("casa"); return true; });
if ("serviceWorker" in navigator && !globalThis.LEO_IMG && !globalThis.Capacitor?.isNativePlatform?.()) navigator.serviceWorker.register("sw.js").catch(() => {});
pinta();
globalThis.LEO = { get D() { return D; }, get L() { return L; }, get P() { return P; }, get F() { return TE.F; }, get C() { return RE.C; }, get B() { return RE.B; } };
