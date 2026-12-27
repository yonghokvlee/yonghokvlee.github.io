import "./antes.js";
import * as S from "./saju.js"; import * as L from "./lectura.js"; import * as Ads from "./ads.js"; import { animal, bolsa, franja, FIGURAS } from "./animales.js"; import { ic } from "./iconos.js"; import { SUENOS, COMUNES, buscar } from "./suenos.js";
import PAL from "./palabras.js"; import BOL from "./bolsitas.js"; import es from "./txt-es.js"; import en from "./txt-en.js"; import ko from "./txt-ko.js"; import { vosea, tutear } from "./tu.js"; import PRIV, { CORREO, FECHA } from "./privacidad.js";
import MAS from "./txt-mas.js"; import YUT from "./txt-yut.js"; import crearYut from "./vistas-yut.js"; import { suerte } from "./mas.js"; import crear from "./vistas-mas.js"; import { celebra } from "./sonido.js";
for (const [l, x] of Object.entries({ es, en, ko })) { x.mas = MAS[l]; x.yut = YUT[l]; }
const TX = { es, en, ko }, CLAVE = "onda.v1", WEB = "https://yonghokvlee.github.io/onda/www/";
const TIPOS = ["pareja", "crush", "amistad", "familia", "chamba"];

let D; try { D = JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch { D = {}; }
D.gente = D.gente || []; D.hecho = D.hecho || {}; D.album = D.album || {}; D.sabe = D.sabe || []; D.racha = D.racha || { n: 0, ult: 0, com: 1 };
if (!TX[D.lang]) D.lang = (navigator.language || "es").slice(0, 2) in TX ? navigator.language.slice(0, 2) : "es";
const save = () => { try { localStorage.setItem(CLAVE, JSON.stringify(D)); } catch {} };
const T = () => TX[D.lang], t = (k, v = {}) => (T().ui[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? "");
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const plug = n => globalThis.Capacitor?.isNativePlatform?.() ? globalThis.capacitorExports.registerPlugin(n) : null;
const hoy = () => S.hoyJ(globalThis.ONDA_HOY ? new Date(globalThis.ONDA_HOY) : new Date());
const ads = () => Ads.ENCENDIDO ? plug("AdMob") : null;
const zona = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Guatemala";
if (!vosea(navigator.language, D.zona || zona())) { TX.es = tutear(es); PRIV.es = tutear(PRIV.es); BOL.es = tutear(BOL.es); for (const s of SUENOS) s.es = tutear(s.es); }
const mio = () => D.b ? S.pilares(D.b, D.zona) : null;
const deEl = p => p.p || S.pilares(p.b, D.zona || zona());
const invitado = L.leerCodigo(new URLSearchParams(location.search).get("c"));

history.scrollRestoration = "manual"; // Al volver a abrir, la pantalla empieza arriba.
let ui = { v: D.b ? "hoy" : invitado ? "invita" : "inicio" }, aviso = "";
if (D.b && invitado) ui = { v: "comp", tmp: { n: invitado.n, t: "amistad", p: invitado.p } };
const $ = document.getElementById("app");
const b = (a, html, c = "") => `<button data-a="${a}" class="${c}">${html}</button>`;
const fechaLarga = j => { const [y, m, d] = S.fecha(j), w = T().dias[S.mod(j + 1, 7)], M = T().meses[m - 1]; return D.lang === "es" ? `${w} ${d} de ${M}` : D.lang === "ko" ? `${M} ${d}일 ${w}` : `${w}, ${M} ${d}`; };

/* ---------- piezas ---------- */
const h12 = h => (h + 11) % 12 + 1, rango = (a, z) => D.lang === "ko" ? `${a}~${z}시` : `${h12(a)} ${D.lang === "es" ? "a" : "to"} ${h12(z)} ${z < 12 ? "a" : "p"}.${D.lang === "es" ? " " : ""}m.`;
const fortuna = (p, j) => { const x = suerte(p, j), m = T().mas; return `<div class="sue3"><div><span class="et">${m.su_c}</span><b><i class="col c${x.e}"></i>${m.su_col[x.e]}</b></div><div><span class="et">${m.su_n}</span><b>${x.n}</b></div><div><span class="et">${m.su_t}</span><b>${rango(x.de, x.a)}</b></div></div>`; };
const titulo = x => T().titu[x.dia[0]][Math.floor(x.j / 10) % 2];
// El orden de la fecha cambia con el idioma: día-mes-año, month-day-year, 년-월-일.
function camposFecha(id, x = {}, solo) {
  const c = { d: `<label class="fd">${t("dia")}<input id="${id}d" inputmode="numeric" maxlength="3" placeholder="15" value="${x.d || ""}"></label>`, m: `<label class="g">${t("mes")}<select id="${id}m"><option value="">–</option>${T().meses.map((m, i) => `<option value="${i + 1}" ${x.m === i + 1 ? "selected" : ""}>${m}</option>`).join("")}</select></label>`, y: `<label class="fy">${t("anio")}<input id="${id}y" inputmode="numeric" maxlength="5" placeholder="1995" value="${x.y || ""}"></label>` };
  return `<div class="fe">${[...{ es: "dmy", en: "mdy", ko: "ymd" }[D.lang]].filter(k => !solo || k === "y").map(k => c[k]).join("")}</div>`;
}
let faltan = []; // Las casillas que quedaron vacías, para nombrarlas y llevar ahí.
function leerFecha(id, solo) {
  faltan = (solo ? ["y"] : [...{ es: "dmy", en: "mdy", ko: "ymd" }[D.lang]]).filter(k => !document.getElementById(id + k)?.value.trim()).map(k => id + k);
  const g = k => parseInt(document.getElementById(id + k)?.value, 10), m = g("m"), d = g("d"); let y = g("y");
  if (isNaN(y) || !solo && (!m || isNaN(d))) return { e: solo ? "malanio" : "falta" };
  if (!solo && !/^\d{1,2}$/.test(document.getElementById(id + "d").value.trim())) return { e: "malfecha" };
  const esteA = S.fecha(hoy())[0]; if (!/^\d\d(\d\d)?$/.test(document.getElementById(id + "y").value.trim())) return { e: "malanio" }; if (y < 100) y += y <= esteA % 100 ? 2000 : 1900; // "95" es 1995 y "11" es 2011
  const x = new Date(Date.UTC(y, m - 1, d)); if (y < 1900 || y > esteA) return { e: "malanio" }; if (solo) return { y }; if (x.getUTCMonth() !== m - 1 || x.getUTCDate() !== d) return { e: "malfecha" }; if (S.jdn(y, m, d) > hoy()) return { e: "futuro" };
  return { y, m, d };
}
const idiomas = () => `<div class="len">${["es", "en", "ko"].map(l => b("lang:" + l, { es: "Español", en: "English", ko: "한국어" }[l], D.lang === l ? "on" : "")).join("")}</div>`;
const error = () => aviso ? `<p class="err" role="alert">${aviso === "falta" && faltan.length && faltan.length < 3 ? t("falta_x", { x: faltan.map(k => t({ d: "dia", m: "mes", y: "anio" }[k[1]]).toLowerCase()).join(", ") }) : T().mas[aviso] || t(aviso)}</p>` : "";
// El aviso empuja el botón: se corre la pantalla para que se sigan viendo los dos.
const enfoca = () => { if (aviso === "malfecha" || aviso === "malanio") document.querySelector(`.form input[id$="${aviso === "malanio" ? "y" : "d"}"]:not(#sq)`)?.select(); if (aviso === "falta" && faltan.length) document.getElementById(faltan[0])?.focus({ preventScroll: true }); const e = $.querySelector(".form .go"); if (e && !$.querySelector(".cielo")) e.scrollIntoView({ block: "nearest" }); };
// Un mensaje corto que se va solo.
const dice = s => { document.querySelector(".dicho")?.remove(); const e = document.createElement("p"); e.className = "dicho"; e.setAttribute("role", "status"); e.textContent = s; document.body.append(e); setTimeout(() => e.remove(), 2200); };
// Lo escrito en los campos, para no perderlo al cambiar de idioma o leer la privacidad.
const escrito = () => [...$.querySelectorAll("input[id],select[id],textarea[id]")].map(e => [e.id, e.value]), reponer = l => (l || []).forEach(([i, v]) => { const e = document.getElementById(i); if (e) e.value = v; });
const nombre = q => q.n || t(q.t);
// A cada persona le tocan frases que todavía no salieron con otra del mismo tipo. Se guarda, para que no cambien.
const turnoDe = q => { const p = mio(), v = L.compat(p, deEl(q)).v, ya = D.gente.filter(g => g.id !== q.id && L.compat(p, deEl(g)).v === v).map(g => g.k || 0), de = D.gente.find(g => g.id === q.id); if (de && L.compat(p, deEl(de)).v === v) return de.k || 0; // Al corregir el nombre no cambia el resultado; al agregar, sigue la frase que no ha salido.
  const l = [0, 1, 2].map(i => ((D.turno || 0) + i) % 3), k = l.find(k => !ya.includes(k)) ?? l[0]; D.turno = (k + 1) % 3; return k; };
let borrador = null; // Lo que se iba escribiendo al agregar a alguien.
const apunta = () => { if (ui.v !== "nuevo") return; const c = escrito().filter(([k, x]) => x && k !== "nom"); if (ui.ed) editado = { ed: ui.ed, t: ui.t, sa: ui.sa, campos: c }; else borrador = c.length || ui.t ? { t: ui.t, sa: ui.sa, campos: c } : null; };
let editado = null, fueras = []; // Lo que se estaba corrigiendo, y a quiénes se quitó mientras la app está abierta.
const PEST = { palabras: "hoy", reglas: "mas", hoy: "hoy", quien: "quien", comp: "quien", nuevo: "quien", suenos: "suenos", sueno: "suenos", yo: "yo", album: "yo", pasar: "yo", mas: "mas", dias: "mas", mes: "mas", carta: "mas", mano: "mas", cara: "mas", anio: "mas", grupo: "quien", yut: "mas", fin: "mas", bichos: "mas", bicho: "mas" };
const barra = () => `<nav>${["hoy", "quien", "suenos", "mas", "yo"].map(k => b("tab:" + k, `<span>${k === "mas" ? T().mas.t_mas : t("t_" + k)}</span>`, PEST[ui.v] === k ? "on" : "")).join("")}</nav>`;

// La racha sigue viva si los días perdidos caben en los comodines.
const racha = j => { const r = D.racha, g = j - r.ult; return !r.n || g - 1 > r.com ? 0 : r.n; };
const nomEst = k => t("est", { a: T().animales[k % 12], e: T().colores[S.elemT(k % 10)].toLowerCase() }).replace(/^./, c => c.toUpperCase());
// Dorada cuando el animal del día es el mío o su pareja de armonía: dos de cada doce días.
// Un nombre largo se queda en la primera palabra, salvo "Mi sobrino…", "La vecina…" o "Tía…".
const corto = n => { const [a, z] = n.split(" "); return n.length <= 16 || !z ? n : /^(.{1,2}|mis|los|las|una|the|her|his|our|don|doña|t[ií][oa]|sr\.?|sra\.?|señora?|uncle|aunt|mr\.?|mrs\.?|우리)$/i.test(a) ? n : a; };
const oro = k => { const g = D.album[k] && D.oro?.[k]; if (g !== undefined && g !== 0) return g < 0 ? "" : "dor" + (g - 1); const r = S.ramas(mio().d % 12, k % 12); return r < 2 ? "dor" + r : ""; };
// Al cambiar de fecha, lo ya juntado conserva su color: 1 y 2 son dorados, -1 no.
const fijaOro = () => { if (D.b) for (const k in D.album) { const o = oro(+k); (D.oro = D.oro || {})[k] = o ? +o.slice(3) + 1 : -1; } };
const estampa = (k, c = "") => `<span class="est e${S.elemT(k % 10)} ${c} ${oro(k) && !/falta/.test(c) ? "oro" : ""}">${animal(k % 12)}</span>`;
const nAlbum = () => Object.keys(D.album).length;

const opciones = (i, x) => { const o = [i, (i + 7 + x % 20) % 60, (i + 31 + (x * 3) % 20) % 60], g = x % 3; [o[0], o[g]] = [o[g], o[0]]; return { i, o }; };
// Dos palabras nuevas y una de repaso.
function preguntas(j) {
  const a = [(j * 2) % 60, (j * 2 + 1) % 60], v = D.sabe.filter(i => !a.includes(i)); if (v.length) a.push(v[(j * 7) % v.length]);
  return a.map((i, k) => opciones(i, j + k));
}
function palabra(P, qs, titulo) {
  const col = D.lang === "en" ? 3 : 2, ko = D.lang === "ko", sig = i => ko ? PAL[i][0] : PAL[i][col];
  const { i, o } = qs[P.k], w = PAL[i], si = P.r === i;
  return `<section class="pal"><div class="fila"><h2>${titulo}</h2><span class="der">${P.k + 1}/${P.n}</span></div><div class="w"><b lang="${ko ? "es" : "ko"}">${ko ? w[2] : w[0]}</b>${ko ? "" : `<span>${w[1]}</span>`}</div><p>${P.r === null ? t("pal_q") : si ? t("pal_ok") : t("pal_no", { x: sig(i) })}</p>
    <div class="op">${o.map(x => b("pal:" + x, sig(x), P.r === null ? "" : x === i ? "bien" : x === P.r ? "mal" : "ap").replace("</button>", P.r !== null && x === i ? ic("bien") + "</button>" : "</button>")).join("")}</div>${P.r === null ? "" : b("palsig", t(P.k + 1 < P.n ? "pal_sig" : "listo"), "sec")}</section>`;
}
function bolsita(j) {
  const n = D.bol?.j === j ? D.bol.n : null;
  if (n !== null) return `<section class="bol"><h2>${t(/\?$/.test(BOL[D.lang][(j * 3 + n) % 40]) ? "su_q" : "bol_o")}</h2><div class="esq"><button data-a="bsig" aria-label="${t("ver_an")}">${bolsa("b" + n)}</button><b>${BOL[D.lang][(j * 3 + n) % 40]}</b></div></section>`;
  return `<section class="bol"><h2>${t("bol")}</h2><div class="tresb">${[0, 1, 2].map(i => `<button data-a="bol:${i}" aria-label="${i + 1}">${bolsa("b" + i)}</button>`).join("")}</div></section>`;
}
// El minuto del día: una cosa por pantalla, con barra de avance. Se puede dejar y seguir después.
const empezar = j => { if (D.pal?.j !== j) { D.pal = { j, k: 0, r: null, n: 2 + Math.min(1, D.sabe.length) }; D.nuevas = []; } };
const enPal = j => D.pal?.j === j && D.pal.k < D.pal.n;
const etapa = j => D.hecho[j] ? 3 : D.bol?.j !== j || ui.bv ? 0 : 2;
// Primero se enseñan las palabras nuevas; después se preguntan.
const aprende = j => D.pal.k === 0 && D.pal.r === null && (D.pal.v || 0) < 2;
const avance = j => D.hecho[j] ? 100 : D.bol?.j === j && !ui.bv ? 66 : 20;
function minuto(j) {
  empezar(j);
  const k = S.pilarDia(j), hecho = D.hecho[j];
  return `<section class="alb" data-album><div class="esq">${hecho ? estampa(k, "ya chica") : `<button class="abre" data-a="paso">${bolsa("b0")}<span><b>${t("seg_h")}</b><span>${t("seg_p")}</span></span></button>`}${hecho ? `<div><b>${t("va", { n: nAlbum() })}</b><span data-manana>${t("man_e", { x: nomEst((k + 1) % 60) })}</span></div>` : ""}${hecho ? estampa((k + 1) % 60, "falta chica") : ""}</div>
    ${hecho ? `<div class="${enPal(j) || D.sabe.length > 1 ? "dos" : ""}">${b("album", t("ver_al"), "sec")}${enPal(j) ? b("palabras", t("pal_ir"), "sec") : D.sabe.length > 1 ? b("repaso", t("rep"), "sec") : ""}</div>${yut.seguir()}` : b("paso", t("ganar"), "go") + (D.yut?.g ? yut.seguir() : "")}</section>`;
}

/* ---------- pantallas ---------- */
const V = {
  // Portada: qué es, la fecha y un botón. Al tocarlo sale la lectura. Nombre y hora se piden después, en "Yo".
  inicio() {
    if (!D.b) return `<main class="cielo e4">${idiomas()}<div class="esc" data-a="fecha">${animal(ui.an ?? 2)}</div><h1>${t("hola")}</h1><p>${t("hola2")}</p><section class="form">${camposFecha("b")}${b("entrar", t("ver"), "go cla")}</section>${aviso ? error() : `<p class="mini">${t("priv")} ${t("juego")}</p>`}<div class="dos">${b("priv", t("priv_v"), "lk")}${b("cargar", T().mas.tengo, "lk")}</div></main>`;
    const mas = `<div class="dos"><label>${t("nombre")}<input id="nom" maxlength="40" autocomplete="given-name" placeholder="${t("nombre_ph")}" value="${esc(D.nom || "")}"></label><label>${t("hora")}<select id="bh"><option value="">${t("hora_no")}</option>${Array.from({ length: 24 }, (_, i) => `<option value="${i}" ${D.b?.h === i ? "selected" : ""}>${i}:00</option>`).join("")}</select></label></div>`;
    return `<main class="ini fec e4"><header class="top"><h1>${t("nacio")}</h1></header>
    <section class="form">${camposFecha("b", D.b)}${mas}${error()}${b("entrar", t("guardar"), "go")}${b("atras", t("volver"), "lk")}</section></main>`;
  },
  invita() {
    return `<main class="ini e1"><header class="top">${idiomas()}<div class="tres">${animal(invitado.p.d % 12)}<b class="q">+</b><span class="an vac">?</span></div><h1>${t("invita", { a: esc(invitado.n) || "…" })}</h1><p>${t("invita_p")}</p></header>
    <section class="form"><h2>${t("nacio")}</h2>${camposFecha("b")}<label>${t("nombre")}<input id="nom" maxlength="40" placeholder="${t("nombre_ph")}"></label>${error()}${b("entrar", t("ver_c"), "go")}<p class="mini">${t("priv")} ${t("juego")}</p>${b("priv", t("priv_v"), "lk")}</section></main>`;
  },
  hoy() {
    const p = mio(), j = hoy() + (ui.man ? 1 : 0), x = L.lectura(p, j), e = S.elemT(x.hoy % 10), T1 = T();
    return `<main class="e${e}"><header class="top dia"><div class="fila"><span><b>${ui.man ? "" : t("tit_h")}</b>${ui.man ? "" : "<br>"}${fechaLarga(j)}</span>${ui.man ? b("hoyv", t("t_hoy"), "chip") : !racha(j) ? "" : `<span class="rac" data-racha="${racha(j)}">${racha(j) === 1 ? t("racha1") : t("rachan", { n: racha(j) })}</span>`}</div>
      <div class="cab"><div><b class="num">${x.punt}</b><span class="ver"><b>${T1.vere[x.punt < 55 ? 0 : x.punt < 66 ? 1 : x.punt < 80 ? 2 : 3]}</b><small>${t("de100")}</small></span></div><button data-a="tab:yo" class="yo1" data-aha="yo">${animal(p.d % 12)}<small>${t("eres")} ${nomEst(p.d)}<span>${t("por_dia")}</span></small></button></div><h1>${titulo(x)}</h1><p class="lee">${T1.dia[x.dia[0]][x.dia[1]]}</p></header>
      <section class="areas">${L.AREAS.map(a => `<div class="ar"><div class="fila"><b>${t(a)}</b><span class="niv n${x.frase[a][0]}">${T1.niv[x.frase[a][0]]}</span></div><p>${T1.area[a][x.frase[a][0]][x.frase[a][1]]}</p></div>`).join("")}</section>
      ${ui.man ? "" : minuto(j)}
      <details><summary>${t("mas_h")}${ic("abajo")}</summary>${fortuna(p, j)}<div class="hz"><div><span class="et si">${t("haz")}</span><b>${T1.haz[x.haz]}</b></div><div><span class="et no">${t("evita")}</span><b>${T1.evita[x.evita]}</b></div></div><h2 class="et">${t("de_donde")}</h2><p class="mid">${t0("porque", { yo: T1.yo[p.d % 10][0].toLowerCase(), hoy: T1.yo[x.hoy % 10][0].toLowerCase(), rel: T1.rel[x.rel], a1: T1.animales[p.d % 12], a2: T1.animales[x.hoy % 12], rama: T1.rama[x.ramaT[0]][x.ramaT[1]] })}</p></details>
      <section class="fin">${ads() && !ui.man && D.hecho[j] ? b("manana", `<b>${t("manana")}</b><small>${t("manana_ad")}</small>`, "sec") : ""}<a class="lk" target="_blank" rel="noopener" href="${wa(t("msg_d", { n: x.punt, t: titulo(x), u: WEB }))}">${t("mandar_dia")}</a>${error()}</section>${barra()}</main>`;
  },
  paso() {
    const j = hoy(), e = etapa(j), k = S.pilarDia(j); empezar(j);
    const cab = `<div class="av">${`<button data-a="tab:hoy" class="eq" aria-label="${t("volver")}">${ic("x")}</button>`}<span class="bar" role="progressbar" aria-valuenow="${avance(j)}"><i style="width:${avance(j)}%"></i></span></div>`;
    const cuerpo = e === 0 ? bolsita(j) + (ui.bv ? `<section>${b("bsig", t("ver_an"), "go")}</section>` : "")
      : e === 2 ? `<section class="gran"><button data-a="listo" aria-label="${t("pegar")}">${estampa(k, "falta xl")}</button><p>${t("hoy_an")}</p><h1>${nomEst(k)}</h1>${b("listo", t("pegar"), "go")}</section>`
      : `<section class="gran">${estampa(k, "ya xl")}<h1${oro(k) ? " data-sorpresa" : ""}>${oro(k) ? t(oro(k)) : t("fin_h")}</h1><p class="rg">${racha(j) === 1 ? t("racha1") : t("rachan", { n: racha(j) })}</p><p data-manana>${t("va", { n: nAlbum() })}. ${t("man_e", { x: nomEst((k + 1) % 60) })}</p>${b("cerrar", t("listo"), "go")}${enPal(j) ? b("palabras", t("pal_ir"), "lk") : ""}</section>${yut.seguir()}`;
    return `<main class="flu e${S.elemT(k % 10)}">${cab}${cuerpo}</main>`;
  },
  // Las palabras del día, cuando ya se tiene el animal: dos nuevas que se ven y luego se preguntan.
  palabras() {
    const j = hoy(); empezar(j); const P = D.pal, ap = aprende(j), v = P.v || 0, fin = !enPal(j), ko = D.lang === "ko", col = D.lang === "en" ? 3 : 2, w = PAL[(j * 2 + v) % 60];
    return `<main class="flu"><div class="av"><button data-a="tab:hoy" class="eq" aria-label="${t("volver")}">${ic("x")}</button><span class="bar"><i style="width:${100 * (v + P.k) / (P.n + 2)}%"></i></span></div>${fin ? `<section class="gran"><h1>${D.sabe.length ? t("pal_fin", { n: D.sabe.length }) : t("pal_cero")}</h1>${b("cerrar", t("listo"), "go")}</section>` : ap ? `<section class="pal"><div class="fila"><h2>${t("pal")}</h2><span class="der">${v + 1}/2</span></div><div class="w"><b lang="${ko ? "es" : "ko"}">${ko ? w[2] : w[0]}</b>${ko ? "" : `<span>${w[1]}</span>`}</div><p class="sig">${ko ? w[0] : w[col]}</p>${b("palve", t(v ? "pal_prueba" : "seguir"), "go")}</section>` : palabra(P, preguntas(j), t("pal"))}</main>`;
  },
  repaso() {
    const R = ui.r, fin = R.k >= R.n;
    return `<main class="flu"><div class="av">${`<button data-a="tab:hoy" class="eq" aria-label="${t("volver")}">${ic("x")}</button>`}<span class="bar"><i style="width:${100 * R.k / R.n}%"></i></span></div>${fin ? `<section class="gran"><h1>${t("rep_fin", { a: R.a, n: R.n })}</h1>${b("cerrar", t("listo"), "go")}</section>` : palabra(R, R.qs, t("rep"))}</main>`;
  },
  album() {
    const en = S.mod((ui.cual ?? 0) - S.pilarDia(hoy()), 60);
    return `<main><header class="tit fijo"><h1>${t("album")}: ${t("va", { n: nAlbum() })}</h1><p aria-live="polite">${ui.cual === undefined ? t("album_p") : `<b>${nomEst(ui.cual)}</b>. ${D.album[ui.cual] ? "" : t(en > 1 ? "sale_en" : en ? "sale_man" : "sale_hoy", { n: en })}`}</p></header><section class="grid">${Array.from({ length: 60 }, (_, k) => D.album[k] ? `<button data-a="cual:${k}" class="${ui.cual === k ? "on" : ""}" aria-label="${nomEst(k)}">${estampa(k, "ya")}</button>` : `<button data-a="cual:${k}" class="${ui.cual === k ? "on" : ""}" aria-label="${nomEst(k)}">${estampa(k, "falta")}</button>`).join("")}</section><section class="aj"><p>${t("comod", { n: D.racha.com })}</p>${b("tab:" + casa("album"), t("volver"), "sec")}</section>${barra()}</main>`;
  },
  quien() {
    const p = mio(), j = hoy(), l = D.gente.map(q => ({ q, r: { ...L.hoyCon(p, deEl(q), j), punt: L.compat(p, deEl(q)).punt } })).sort((a, z) => z.r.punt - a.r.punt);
    const va = fueras.length ? `<p class="fuera" role="status">${t("quitada", { n: esc(nombre(fueras.at(-1))) })} ${b("deshacer", t("deshacer"))}</p>` : "";
    return `<main><header class="tit"><h1>${t("quien_h")}</h1>${va}${l.length ? "" : `<p>${t("quien_p")}</p><div class="tres">${animal(p.d % 12)}<b class="q">+</b><button class="an vac" data-a="nuevo" aria-label="${t("agregar")}">?</button></div>`}</header><section class="cer">${l.length ? `<h2>${t("hoycon")}</h2>` : ""}${l.map(({ q, r }) => fila(q, r)).join("")}${l.length > 1 ? b("grupo", T().mas.grupo, "go") : ""}${b("nuevo", t("agregar"), l.length ? "sec" : "go")}</section>${barra()}</main>`;
  },
  nuevo() {
    const ed = ui.ed && D.gente.find(g => g.id === ui.ed);
    return `<main><header class="tit"><h1>${t(ed ? "corregir" : "agregar")}</h1></header><section class="form"><h2>${t("esmi")}</h2>${aviso === "sin_t" ? error() : ""}<div class="tip bot">${TIPOS.map(k => b("tipo:" + k, t(k), ui.t === k ? "on" : "")).join("")}</div><label>${t("suNombre")}<input id="qn" maxlength="40" value="${esc(ui.n || "")}"></label><h2>${t("suFecha")}</h2>${camposFecha("q", ui.b, ui.sa)}${b("sa", t(ui.sa ? "se_todo" : "solo_anio"), "chip izq")}${D.nom || ed ? "" : `<label>${t("nombre_si")}<input id="nom" maxlength="40" autocomplete="given-name" placeholder="${t("nombre_ph")}" value="${esc(ui.yo || "")}"></label>`}${aviso === "sin_t" ? "" : error()}${b("guardar", t(ed ? "guardar" : "ver_c"), "go")}${ed ? b("ver:" + ed.id, t("volver"), "lk") : b("tab:quien", t("volver"), "lk")}</section>${barra()}</main>`;
  },
  anio() {
    const p = mio(), x = L.anual(p, ui.y), T1 = T(), [h, tx] = T1.anioRel[x.rel], M = i => T1.meses[i];
    return `<main class="ini soy anio e${S.elemT(x.a % 10)}"><header class="top"><p>${t("anio_h", { y: x.y })}</p>${animal(x.a % 12)}<h1>${h}</h1><p class="tx">${tx}</p></header><section class="cres"><p>${T1.anioRama[x.rama]}</p><div><h2>${t("anio_b")}</h2><p>${x.buenos.map(M).join(", ")}</p></div><div><h2>${t("anio_c")}</h2><p>${M(x.calma)}</p></div></section><section class="fin">${b("cerrar", t("listo"), "go")}<a class="lk wa" target="_blank" rel="noopener" href="${wa(t("msg_a", { y: x.y, t: h, u: WEB }))}">${t("mandar_dia")}</a></section></main>`;
  },
  suenos() {
    return `<main><header class="tit"><h1>${t("su_h")}</h1></header><section class="form"><label class="busca">${ic("busca")}<input id="sq" type="search" enterkeyhint="search" autocomplete="off" aria-label="${t("su_h")}" placeholder="${t("su_ph")}" value="${esc(ui.q0 || "")}"></label><div id="sl">${lista(ui.q0 || "")}</div></section>${barra()}</main>`;
  },
  sueno() {
    const [n, , cor, preg] = SUENOS.find(s => s.id === ui.id)[D.lang];
    return `<main class="flu sue e4"><section data-sueno><p class="ov">${n}</p><h1>${cor}</h1><div class="preg"><span>${t("su_q")}</span><p>${preg}</p></div></section><section class="fin">${b("cerrars", t("listo"), "go cla")}<a class="lk" target="_blank" rel="noopener" href="${wa(t("msg_s", { s: n, c: cor, u: WEB }))}">${t("contar")}</a></section>${yut.seguir()}</main>`;
  },
  priv() {
    const x = PRIV[D.lang];
    return `<main><div class="av"><button data-a="atras" class="eq" aria-label="${t("volver")}">${ic("x")}</button></div><header class="tit"><h1>${x.t}</h1><p>${FECHA}</p></header><section class="ley">${x.s.map(([h, y]) => `<h2>${h}</h2><p>${y}</p>`).join("")}<p>${x.c} ${CORREO ? `<a href="mailto:${CORREO}">${CORREO}</a>` : x.falta}</p></section><section class="fin">${b("atras", t("volver"), "sec")}</section></main>`;
  },
  comp() {
    const p = mio(), q = ui.tmp || D.gente.find(g => g.id === ui.id), z = deEl(q), c = L.compat(p, z), h = L.hoyCon(p, z, hoy()), T1 = T(), vi = T1.vin[c.v].slice(3 * (q.k || 0)), ra = T1.ramac[c.r].slice(2 * ((q.k || 0) % 2)), su = nombre(q), yo = D.nom ? D.nom.toLowerCase() === su.toLowerCase() ? `${D.nom} (${T().mas.g_yo.toLowerCase()})` : D.nom : T().mas.g_yo, dos = L.quien(p, z, ui.w || 0, T1.dos.length).map(x => [(q.t === "chamba" ? T1.dosTr : (q.b?.y || q.y || 0) > S.fecha(hoy())[0] - 13 ? T1.dosNi : {})[x.i] || T1.dos[x.i], x.yo ? yo : corto(su)]);
    const roce = c.r === 3 || c.r === 4, tit = vi[0], msg = t("msg_c", { a: D.nom || T1.animales[p.d % 12], b: su, n: c.punt, t: tit, q: dos.map(x => `${x[0]}: ${x[1] === yo ? D.nom || T1.animales[p.d % 12] : x[1]}`).join("\n"), u: WEB + "?c=" + encodeURIComponent(L.codigo(D.nom || "", p)) });
    return `<main class="e${c.banda === 2 ? 1 : c.banda ? 0 : 4}"><header class="top co"><div class="duo"><div>${animal(p.d % 12)}<span>${esc(yo)}</span></div><div><b class="num">${c.punt}</b><small>${t("de100")}</small></div><div>${animal(z.d % 12)}<span>${esc(su)}</span></div></div><h1>${tit}</h1><p>${T1.tipo[q.t][c.banda]}${q.y ? " " + t("por_anio", { y: q.y }) : ""}</p></header>${franja()}
    <section class="hoyn"><small>${t("hoy_c")}</small><b>${T1.hoyc[h.banda][h.frase]}</b></section>
    <section class="fin"><a class="go wa" target="_blank" rel="noopener" href="${wa(msg)}">${ic("wa")}${t("mandar")}</a></section><section class="quienes" data-risa><h2>${t("dos_h")}</h2>${dos.map(([x, n]) => `<div class="fila"><p>${x}</p><b>${esc(n)}</b></div>`).join("")}${b("otras", t("dos_o"), "lk")}</section><section class="cres"><div><h2>${t("fluye")}</h2><p>${vi[1]}</p>${roce ? "" : `<p>${ra[0]}</p>`}</div><div><h2>${t("choca")}</h2><p>${vi[2]}</p>${roce ? `<p>${ra[0]}</p>` : ""}</div><div><h2>${t("tip")}</h2><p>${ra[1]}</p></div>${q.y ? "" : `<p class="mini">${t("de_punt")}</p>`}</section>
    <section class="fin">${b("salir", t("volver"), "sec")}${q.id && (q.b || q.y) ? b("editar", t("corregir"), "lk") : ""}${q.id ? b("quitar", ui.q ? t("borrar_ok") : t("borrar"), ui.q ? "go" : "lk") : ""}</section>${yut.seguir()}${barra()}</main>`;
  },
  yo() {
    const p = mio(), T1 = T(), bal = S.balance(p), juntos = n => { const l = bal.map((c, i) => c === n ? i : -1).filter(i => i >= 0).map(i => `${T1.elementos[i].toLowerCase()} (${T1.elemQ[i]})`); return l.length > 1 ? l.slice(0, -1).join(", ") + t("y_mas") + l.at(-1) : l[0]; }, menor = Math.min(...bal), nw = S.nawal(S.jdn(D.b.y, D.b.m, D.b.d)), [ti, tx] = T1.yo[p.d % 10];
    return `<main class="yo e${S.elemT(p.d % 10)}"><header class="top co"><div class="cab"><div><span class="ov">${t("soy")}</span><h1>${ti}</h1><p>${tx}</p><p class="ov">${t("tu_an", { x: nomEst(p.d) })}${D.b.h === 23 ? " " + t("tu_23") : ""}</p></div>${animal(p.d % 12)}</div></header>
    <section class="idi" aria-label="${t("idioma")}">${idiomas()}</section>
    <details><summary>${t("elem")}${ic("abajo")}</summary><p class="mid">${t("elem_p")}</p><div class="bal">${bal.map((n, i) => `<div><span class="e${i}" style="height:${6 + n * 14}px"></span><b>${n}</b><small>${T1.elementos[i]}</small></div>`).join("")}</div><p class="mid">${t("elem_q", { a: juntos(Math.max(...bal)) })} ${bal.filter(n => n === menor).length > 2 ? t("elem_par") : t("elem_m", { b: juntos(menor) })}</p>
    <div class="pil">${[["p_h", p.h], ["p_d", p.d], ["p_m", p.m], ["p_a", p.a]].filter(x => x[1] !== null).map(([k, n]) => `<div><small>${t(k)}</small><b>${S.TRONCOS[n % 10]}<br>${S.RAMAS[n % 12]}</b><small>${S.TR_KO[n % 10]}${S.RA_KO[n % 12]}<br>${T1.animales[n % 12]}</small></div>`).join("")}</div></details>
    <details><summary>${t("nawal")}${ic("abajo")}</summary><p>${t("nawal_p", { n: nw.n, s: S.NAWALES[nw.s], t: T1.nawal[nw.s] })}</p><p class="mini">${t("nawal_f")}</p></details>
    <section class="aj">${b("album", t("ver_al") + ic("sigue"), "sec")}${b("sonido", `${T().mas.sonido}: ${t(D.mudo ? "no" : "si")}`, "sec")}${b("pasar", T().mas.pasar + ic("sigue"), "sec")}${plug("Onda") ? b("fijar", t("widget"), "sec") : ""}${plug("LocalNotifications") ? b("avisar", (D.avisa ? "✓ " : "") + t(D.avisa ? "aviso_on" : "aviso"), "sec") : ""}${error()}${b("cambiar", t("cambiar") + ic("sigue"), "sec")}<p class="mini">${t("priv")} ${t("juego")} ${t("sobre")} ${Ads.ENCENDIDO ? t("sobre_ad") : ""} ${t("credito")}</p>${b("priv", t("priv_v"), "lk")}${(ui.q ? `<p class="err" role="alert">${t("todo_ok")}</p>` + b("todo", t("todo_si"), "sec rojo") + b("nada", t("todo_no"), "sec") : b("todo", t("borrar_todo"), "lk"))}</section>${barra()}</main>`;
  },
};
const t0 = (k, v) => T()[k].replace(/\{(\w+)\}/g, (_, x) => v[x]);
// Desde diciembre se lee el año que viene; en enero y febrero, el que empieza. El resto del año solo está en "Yo".
const anioDe = j => { const [y, m] = S.fecha(j); return m === 12 ? y + 1 : m < 3 ? y : 0; };
const wa = s => "https://wa.me/?text=" + encodeURIComponent(s);
const fila = (q, r) => b("ver:" + q.id, `${animal(deEl(q).d % 12)}<span class="g"><b>${esc(nombre(q))}${D.gente.some(g => g !== q && nombre(g).toLowerCase() === nombre(q).toLowerCase()) && (q.b?.y || q.y) ? ` (${q.b?.y || q.y})` : ""}</b><small>${q.n ? t(q.t) + ". " : ""}${T().hoyc[r.banda][r.frase]}</small></span><span class="nn">${r.punt}</span>`, "per");

// Sin escribir nada salen los sueños más comunes; al escribir, solo lo que coincide.
function lista(q) {
  const f = l => `<div class="ind">${l.map(s => b("sueno:" + s.id, s[D.lang][0])).join("")}</div>`, r = [D.lang, "es", "en", "ko"].reduce((l, x) => l.length ? l : buscar(q, x), []).slice(0, 6);
  if (r.length) return f(r);
  const com = COMUNES.map(id => SUENOS.find(s => s.id === id)), res = SUENOS.filter(s => !COMUNES.includes(s.id));
  return `${q.trim().length > 2 || /[^\u0000-\u024f]/.test(q) ? `<p class="mid">${t("su_no")}</p>` : ""}${f(ui.mas ? [...com, ...res] : com)}${ui.mas ? `<p class="mini">${t("su_f")}</p>` : b("smas", t("su_mas"), "lk")}`;
}
// "Listo" del teclado: pasa al campo que falta o toca el botón principal.
$.addEventListener("keydown", e => { if (e.key !== "Enter" || !e.target.matches(".form input:not(#sq)")) return; e.preventDefault(); const f = [...e.target.closest(".form").querySelectorAll("input,select")].find(x => !x.value && /^[bq][dmy]$/.test(x.id)); if (f) f.focus(); else e.target.closest(".form").querySelector(".go").click(); });
$.addEventListener("input", e => { if (e.target.maxLength === 40 && e.target.value.length === 40) dice(t("tope")); if (aviso && aviso !== "sin_t" && e.target.closest(".form")) { aviso = ""; const v = $.querySelector(".err"); if (v) v.style.visibility = "hidden"; } if (e.target.id !== "sq") return; ui.q0 = e.target.value; document.getElementById("sl").innerHTML = lista(ui.q0); });

/* ---------- acciones ---------- */
let cambio = 0;
function draw(keep) {
  const ab = keep ? [...$.querySelectorAll("details")].map(e => e.open) : []; document.documentElement.lang = D.lang; $.innerHTML = V[ui.v](); $.querySelectorAll("details").forEach((e, i) => { e.open = !!ab[i]; }); if (!keep) { cambio = Date.now(); scrollTo(0, ui.v === "suenos" && ui.sy || 0); $.firstChild.classList.add("entra"); }
  // La barra del teléfono toma el color del encabezado.
  const top = $.querySelector(".top,.sue,.cielo") || $.firstChild, c = getComputedStyle(top).backgroundColor, fondo = /, 0\)$/.test(c) ? "rgb(245, 246, 243)" : c, luz = fondo.match(/\d+/g).slice(0, 3).reduce((a, n) => a + +n, 0) > 450;
  document.querySelector('[name="theme-color"]').content = fondo; plug("SystemBars")?.setStyle({ style: luz ? "LIGHT" : "DARK", bar: "StatusBar" });
  if (ads() && /hoy|comp|paso|sueno$/.test(ui.v) && Ads.puede(D, hoy())) Ads.preparar(ads());
  ajustar(); if (ui.v === "juego") yut.monta();
}
// Con letra grande o pantalla baja, el encabezado se encoge para que las tres áreas se vean sin deslizar.
function ajustar() { const m = $.querySelector("main"); if ($.querySelector(".cielo")) return; if (/inicio|invita/.test(ui.v)) return m.classList.toggle("bajo", innerHeight < 620 || (m.classList.remove("bajo"), $.querySelector(".go").getBoundingClientRect().bottom + scrollY > innerHeight)); if (ui.v !== "hoy") return; m.classList.remove("j0", "j1", "j2", "j3"); const nv = innerHeight - $.querySelector("nav").offsetHeight; if ($.querySelector(".alb")?.getBoundingClientRect().bottom + scrollY > nv + 16) m.classList.add("j0"); for (const c of ["j1", "j2", "j3"]) if ($.querySelector(".ar:last-child").getBoundingClientRect().bottom + scrollY > innerHeight - $.querySelector("nav").offsetHeight) m.classList.add(c); }
addEventListener("resize", ajustar); document.fonts?.addEventListener("loadingdone", ajustar);
const SUB = /priv|comp|nuevo|paso|palabras|reglas|album|repaso|sueno$|anio|dias|mes|carta|mano|cara|grupo|pasar|cargar|yut|juego|^fin$|bicho/;
let base = "hoy"; const casa = v => v === "album" ? (base === "yo" ? "yo" : "hoy") : /^(hoy|quien|suenos)$/.test(base) ? base : "mas";
const raiz = () => ui.v === "hoy" && !ui.man || ui.v === "invita" || ui.v === "inicio" && !ui.f, marcaPaso = () => { if (!raiz() && history.state !== 1) history.pushState(1, ""); };
const go = (v, x = {}) => { apunta(); aviso = ""; const antes = ui.v, leia = /^(sueno|comp|bicho|carta|mano|cara|mes|dias)$/.test(antes) && /^(carta|bicho|mano|cara|mes|dias)$/.test(v) && { ...ui, sy: ui.sy }; if (!SUB.test(antes)) base = antes; ui = { v, ...(leia ? { leia } : {}), ...x }; if (D.b) yut.marca(v); marcaPaso(); draw(); };
// Cada pantalla regresa a la de antes: de la partida a la lista, de un animal a los doce, de una pregunta a la anterior. Las pestañas regresan a Hoy.
function anterior() {
  const { v } = ui, x = { mas: ui.mas, q0: ui.q0, sy: ui.sy };
  if (v === "priv") return ui.de;
  if (/^(mano|cara)$/.test(v) && ui.r?.length && ui.r.length < 3) return { ...ui, r: ui.r.slice(0, -1) };
  if (ui.leia) return ui.leia;
  if (v === "reglas" && ui.de) return { v: "juego" };
  if (v === "sueno") return { v: "suenos", ...x };
  if (v === "nuevo" && ui.ed) return { v: "comp", id: ui.ed };
  if (v === "cargar") return { v: D.b ? "yo" : "inicio", campos: ui.campos };
  if (v === "bicho") return { v: ui.de || "bichos" };
  return { v: /^(juego|fin|reglas)$/.test(v) ? "yut" : /comp|nuevo|grupo/.test(v) ? "quien" : v === "pasar" || v === "inicio" ? "yo" : /^(dias|mes|carta|mano|cara|anio|yut|bichos|album)$/.test(v) ? casa(v) : "hoy" };
}
addEventListener("popstate", () => { if (raiz()) return history.back(); apunta(); aviso = ""; ui = anterior(); marcaPaso(); draw(); reponer(ui.campos); });
// Un anuncio solo al cerrar algo que ya se leyó.
async function pausa() { const j = hoy(); if (Ads.puede(D, j) && await Ads.mostrar(ads())) { Ads.anotar(D, j); save(); } }

async function avisar() {
  const N = plug("LocalNotifications"); if (!N) { aviso = "aviso_web"; return draw(1); }
  if ((await N.requestPermissions()).display !== "granted") { aviso = "aviso_no"; return draw(1); }
  D.avisa = true; save(); await programar(); draw(1);
}
async function programar() {
  const N = plug("LocalNotifications"); if (!N || !D.avisa || !D.b) return;
  const p = mio(), j = hoy(), ns = Array.from({ length: 14 }, (_, i) => { const at = new Date(); at.setDate(at.getDate() + i); at.setHours(7, 0, 0, 0); const x = L.lectura(p, j + i); return { id: i + 1, title: t("not_t", { n: x.punt }), body: `${titulo(x)}. ${T().dia[x.dia[0]][x.dia[1]]}`, isExactNotification: false, schedule: { at, allowWhileIdle: true } }; });
  await N.cancel({ notifications: ns.map(n => ({ id: n.id })) }); await N.schedule({ notifications: ns.filter(n => n.schedule.at > new Date()) });
}
// El widget recibe 30 lecturas ya escritas: número, frase y animal. Nunca la fecha de nacimiento.
const TINTES = [["#A9CDBD", "#16181A", "#16181A", "#B0420F"], ["#E8925F", "#16181A", "#16181A", "#FFF6E6"], ["#E6D29C", "#16181A", "#16181A", "#B0420F"], ["#D7DBD9", "#16181A", "#16181A", "#B0420F"], ["#16181A", "#F2F1EA", "#F2F1EA", "#F59A62"]];
function widget() {
  const O = plug("Onda"); if (!O) return; const p = mio(), d = { animales: FIGURAS };
  if (p) for (let i = 0; i < 30; i++) { const j = hoy() + i, x = L.lectura(p, j), [fondo, tinta, linea, brillo] = TINTES[S.elemT(x.hoy % 10)]; d[S.fecha(j).map(n => String(n).padStart(2, "0")).join("-")] = { num: "" + x.punt, frase: titulo(x), animal: p.d % 12, fondo, tinta, linea, brillo }; }
  O.widget({ datos: JSON.stringify(d) });
}
const A = {
  fecha() { document.getElementById("bd")?.focus(); }, otro() { ui.an = ((ui.an ?? 2) + 5) % 12; $.querySelector(".esc").innerHTML = animal(ui.an); },
  anio() { go("anio", { y: anioDe(hoy()) || S.fecha(hoy())[0] }); }, async fijar() { if (!(await plug("Onda").fijar()).ok) { aviso = "widget_no"; draw(1); } },
  lang(l) { const e = escrito(); D.lang = l; save(); programar(); widget(); draw(1); reponer(e); },
  entrar() {
    const f = leerFecha("b"), nom = document.getElementById("nom")?.value.trim(); if (nom !== undefined) D.nom = nom; if (f.e) { aviso = f.e; const v = escrito(); draw(1); reponer(v); return enfoca(); }
    const h = document.getElementById("bh")?.value; fijaOro(); D.b = { ...f, h: h ? +h : null }; D.soy = 1; D.zona = zona(); D.primero = D.primero || hoy();
    if (ui.v === "invita") { const q = { id: Date.now(), n: invitado.n || "?", t: "amistad", p: invitado.p }; q.k = turnoDe(q); D.gente.push(q); save(); return go("comp", { id: q.id }); }
    save(); programar(); widget(); const f1 = ui.f; go(f1 ? "yo" : "hoy"); if (f1) dice(t("guardado"));
  },
  priv() { const de = { ...ui, campos: escrito() }; go("priv", { de }); }, atras() { history.back(); },
  repaso() { const l = [...D.sabe].sort(() => Math.random() - .5).slice(0, 5); go("repaso", { r: { k: 0, r: null, a: 0, n: l.length, qs: l.map((i, k) => opciones(i, hoy() + k)) } }); },
  tab(v) { go(v); }, nuevo() { const c = borrador?.campos; go("nuevo", borrador || {}); reponer(c); },
  tipo(k) { const c = escrito(); ui.t = k; aviso = ""; draw(1); reponer(c); },
  sa() { const c = escrito(); ui.sa = !ui.sa; aviso = ""; draw(1); reponer(c); },
  guardar() {
    const f = leerFecha("q", ui.sa), n = document.getElementById("qn").value.trim(), e = !ui.t ? "sin_t" : f.e || (/pareja|crush/.test(ui.t) && f.y > S.fecha(hoy())[0] - 13 ? "nene" : "");
    if (e) { const c = escrito(); aviso = e; draw(1); reponer(c); return e === "sin_t" ? $.querySelector(".tip").scrollIntoView({ block: "center" }) : enfoca(); }
    // Si solo se sabe el año, se compara por el animal del año, como en el horóscopo de toda la vida.
    const p = ui.sa ? S.pilares({ y: f.y, m: 7, d: 1 }).a : 0, q = { id: ui.ed || Date.now(), n, t: ui.t, ...(ui.sa ? { y: f.y, p: { d: p, a: p } } : { b: { ...f, h: null } }) }; q.k = turnoDe(q);
    D.nom = D.nom || document.getElementById("nom")?.value.trim(); if (ui.ed) D.gente = D.gente.map(g => g.id === ui.ed ? q : g); else D.gente.push(q); save(); const ed = ui.ed; ui = { v: "quien" }; if (ed) editado = null; else borrador = null; go("comp", { id: q.id }); if (ed) dice(t("guardado"));
  },
  sueno(id) { go("sueno", { id, mas: ui.mas, q0: ui.q0, sy: scrollY }); }, smas() { ui.mas = 1; draw(1); }, async cerrars() { const { mas, q0, sy } = ui; await pausa(); go("suenos", { mas, q0, sy }); },
  editar() { const q = D.gente.find(g => g.id === ui.id); const e = editado?.ed === q.id ? editado : {}; go("nuevo", { ed: q.id, n: q.n, t: q.t, b: q.b || { y: q.y }, sa: !q.b, ...e }); reponer(e.campos); }, deshacer() { D.gente.push(fueras.pop()); save(); go("quien"); },
  otras() { ui.w = (ui.w || 0) + 1; draw(1); },
  ver(id) { const ed = ui.ed; go("comp", { id: +id }); if (ed) editado = null; },
  async salir() { await pausa(); go("quien"); },
  quitar() { if (!ui.q) { ui.q = 1; return draw(1); } const fuera = D.gente.find(g => g.id === ui.id); D.gente = D.gente.filter(g => g !== fuera); fueras.push(fuera); save(); go("quien"); },
  async listo() {
    const j = hoy(), k = S.pilarDia(j), r = D.racha, g = j - r.ult; if (D.hecho[j]) return;
    if (r.n && g - 1 <= r.com) { r.com -= g - 1; r.n++; } else r.n = 1;
    if (r.n % 5 === 0) r.com = Math.min(2, r.com + 1);
    r.ult = j; D.hecho = { [j]: 1 }; D.album[k] = (D.album[k] || 0) + 1; save(); draw(1); if (!D.mudo) celebra(oro(k));
  },
  sonido() { D.mudo = D.mudo ? 0 : 1; save(); draw(1); if (!D.mudo) celebra(""); },
  album() { go("album"); }, cual(k) { ui.cual = +k; draw(1); }, paso() { go("paso"); }, bol(n) { D.bol = { j: hoy(), n: +n }; ui.bv = 1; save(); draw(1); }, bsig() { ui.bv = 0; draw(1); },
  async cerrar() { const v = ui.v === "anio" ? casa("anio") : "hoy"; await pausa(); go(v); },
  pal(x) { if (ui.r) { const R = ui.r; if (R.r !== null) return; R.r = +x; if (+x === R.qs[R.k].i) R.a++; return draw(1); } if (D.pal.r !== null) return; D.pal.r = +x; const { i } = preguntas(D.pal.j)[D.pal.k]; if (+x === i && !D.sabe.includes(i)) D.nuevas = [...(D.nuevas || []), i]; save(); draw(1); },
  palabras() { go("palabras"); }, palve() { D.pal.v = (D.pal.v || 0) + 1; save(); draw(1); },
  palsig() { if (ui.r) { ui.r.k++; ui.r.r = null; return draw(1); } D.pal.k++; D.pal.r = null; if (D.pal.k >= D.pal.n) { D.sabe.push(...(D.nuevas || [])); D.nuevas = []; } save(); draw(1); },
  async manana() { const r = await Ads.premio(ads()); if (r === "no") return; go("hoy", { man: 1 }); if (r === "sin") { aviso = "sin_m"; draw(1); } },
  hoyv() { go("hoy"); }, avisar, cambiar() { go("inicio", { f: 1 }); },
  nada() { ui.q = 0; draw(1); },
  todo() { if (!ui.q) { ui.q = Date.now(); draw(1); return $.querySelector('[data-a="todo"]').scrollIntoView({ block: "center" }); } if (Date.now() - ui.q < 450) return; plug("LocalNotifications")?.cancel({ notifications: Array.from({ length: 14 }, (_, i) => ({ id: i + 1 })) }); const lang = D.lang; fueras = []; borrador = editado = null; D = { lang, soy: 0, gente: [], hecho: {}, album: {}, sabe: [], racha: { n: 0, ult: 0, com: 1 } }; save(); widget(); go("inicio"); },
};
// Ganar una partida devuelve el animal más reciente que se fue sin entrar a la app.
const regalo = () => { for (let j = hoy() - 1; j >= Math.max(D.primero || hoy(), hoy() - 59); j--) { const k = S.pilarDia(j); if (!D.album[k]) { D.album[k] = 1; return k; } } return null; };
const pieza = { regalo, estampa, nomEst, S, L, T, t, b, ic, esc, wa, WEB, animal, barra, error, mio, deEl, hoy, idiomas, go, draw, save, get D() { return D; }, set D(x) { D = x; }, get ui() { return ui; }, casa, dice, escrito, avisa: x => { aviso = x; }, tras: () => { fueras = []; borrador = editado = null; programar(); widget(); }, seguir: () => yut.seguir(), marca: k => yut.marca(k), menu: () => yut.menu(), dibujo: k => mas.dibujo(k) };
const mas = crear(pieza), yut = crearYut(pieza); Object.assign(V, mas.V, yut.V); Object.assign(A, mas.A, yut.A);
// Un doble toque no contesta la pregunta siguiente.
// El segundo toque de un doble toque no cuenta en la pantalla que acaba de salir (podía abrir WhatsApp sin querer).
document.addEventListener("click", e => { if (e.detail > 1 && Date.now() - cambio < 500) { e.preventDefault(); e.stopPropagation(); } }, true);
let ulti = 0, ultk = ""; $.addEventListener("click", e => { const x = e.target.closest("[data-a]"); if (!x) return; const [k, ...r] = x.dataset.a.split(":"); if (/^(parece|palve|palsig|bsig|listo)$/.test(k) || k === "cerrar" && ultk === "listo") { if (e.timeStamp - ulti < 350) return; ulti = e.timeStamp; } ultk = k; A[k](r.join(":")); });
// Al volver otro día con la app abierta, la lectura cambia sola.
let visto = hoy(); document.addEventListener("visibilitychange", () => { if (!document.hidden && visto !== hoy()) { visto = hoy(); if (D.b) go("hoy"); } });
if (D.b && !D.primero) { D.primero = hoy(); save(); }
// En la portada pasan los doce animales, uno por uno.
setInterval(() => { if (ui.v === "inicio" && !document.hidden && $.querySelector(".cielo") && !matchMedia("(prefers-reduced-motion:reduce)").matches) A.otro(); }, 4200);
draw(); programar(); widget();
if ("serviceWorker" in navigator && !globalThis.Capacitor?.isNativePlatform?.() && location.protocol === "https:") navigator.serviceWorker.register("sw.js");
