import * as S from "./saju.js"; import * as L from "./lectura.js"; import * as Ads from "./ads.js"; import { animal, bolsa, franja, FIGURAS } from "./animales.js"; import { ic } from "./iconos.js"; import { SUENOS, COMUNES, buscar } from "./suenos.js";
import PAL from "./palabras.js"; import BOL from "./bolsitas.js"; import es from "./txt-es.js"; import en from "./txt-en.js"; import ko from "./txt-ko.js"; import { vosea, tutear } from "./tu.js"; import PRIV, { CORREO, FECHA } from "./privacidad.js";
const TX = { es, en, ko }, CLAVE = "onda.v1", WEB = "https://yonghokvlee.github.io/onda/www/";
const TIPOS = ["pareja", "crush", "amistad", "familia", "chamba"];

let D; try { D = JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch { D = {}; }
D.gente ||= []; D.hecho ||= {}; D.album ||= {}; D.sabe ||= []; D.racha ||= { n: 0, ult: 0, com: 1 };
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

let ui = { v: D.b ? (D.soy ? "hoy" : "soy") : invitado ? "invita" : "inicio" }, aviso = "";
if (D.b && invitado) ui = { v: "comp", tmp: { n: invitado.n, t: "amistad", p: invitado.p } };
const $ = document.getElementById("app");
const b = (a, html, c = "") => `<button data-a="${a}" class="${c}">${html}</button>`;
const fechaLarga = j => { const [y, m, d] = S.fecha(j), w = T().dias[S.mod(j + 1, 7)], M = T().meses[m - 1]; return D.lang === "es" ? `${w} ${d} de ${M}` : D.lang === "ko" ? `${M} ${d}일 ${w}` : `${w}, ${M} ${d}`; };
const puntos = n => `<span class="pts" role="img" aria-label="${n}/5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</span>`;

/* ---------- piezas ---------- */
// La semana como una ola: el alto de cada día es su puntaje.
function ola(p, j) {
  const W = 340, H = 46, xs = [0, 1, 2, 3, 4, 5, 6].map(i => 20 + i * (W - 40) / 6), v = xs.map((_, i) => L.lectura(p, j - 2 + i).punt), y = n => 40 - (n - 40) / 58 * 32;
  let d = `M${xs[0]} ${y(v[0])}`; for (let i = 1; i < 7; i++) { const m = (xs[i - 1] + xs[i]) / 2; d += `C${m} ${y(v[i - 1])} ${m} ${y(v[i])} ${xs[i]} ${y(v[i])}`; }
  return `<svg class="ola" viewBox="0 0 ${W} ${H + 16}" role="img" aria-label="${t("semana")}"><path d="${d}"/><circle cx="${xs[2]}" cy="${y(v[2])}" r="5"/>${xs.map((x, i) => `<text x="${x}" y="${H + 12}" class="${i === 2 ? "h" : ""}">${T().dias[S.mod(j - 2 + i + 1, 7)].slice(0, D.lang === "ko" ? 1 : 2)}</text>`).join("")}</svg>`;
}
function camposFecha(id, x = {}) {
  return `<div class="fe"><label>${t("dia")}<input id="${id}d" inputmode="numeric" maxlength="2" placeholder="15" value="${x.d || ""}"></label><label class="g">${t("mes")}<select id="${id}m"><option value="">–</option>${T().meses.map((m, i) => `<option value="${i + 1}" ${x.m === i + 1 ? "selected" : ""}>${m}</option>`).join("")}</select></label><label>${t("anio")}<input id="${id}y" inputmode="numeric" maxlength="4" placeholder="1995" value="${x.y || ""}"></label></div>`;
}
function leerFecha(id) {
  const g = k => parseInt(document.getElementById(id + k)?.value, 10), y = g("y"), m = g("m"), d = g("d");
  if (!y || !m || !d) return { e: t("falta") };
  const x = new Date(Date.UTC(y, m - 1, d)); if (y < 1900 || S.jdn(y, m, d) > hoy() || x.getUTCMonth() !== m - 1 || x.getUTCDate() !== d) return { e: t("malfecha") };
  return { y, m, d };
}
const idiomas = () => `<div class="len">${["es", "en", "ko"].map(l => b("lang:" + l, { es: "Español", en: "English", ko: "한국어" }[l], D.lang === l ? "on" : "")).join("")}</div>`;
const error = () => aviso ? `<p class="err" role="alert">${aviso}</p>` : "";
const PEST = { hoy: "hoy", quien: "quien", comp: "quien", nuevo: "quien", suenos: "suenos", sueno: "suenos", yo: "yo", album: "yo" };
const barra = () => `<nav>${["hoy", "quien", "suenos", "yo"].map(k => b("tab:" + k, `<span>${t("t_" + k)}</span>`, PEST[ui.v] === k ? "on" : "")).join("")}</nav>`;

// La racha sigue viva si los días perdidos caben en los comodines.
const racha = j => { const r = D.racha, g = j - r.ult; return !r.n || g - 1 > r.com ? 0 : r.n; };
const nomEst = k => t("est", { a: T().animales[k % 12], e: T().colores[S.elemT(k % 10)].toLowerCase() }).replace(/^./, c => c.toUpperCase());
// Dorada cuando el animal del día es el mío o su pareja de armonía: dos de cada doce días.
const oro = k => { const r = S.ramas(mio().d % 12, k % 12); return r < 2 ? "dor" + r : ""; };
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
    <div class="op">${o.map(x => b("pal:" + x, sig(x), P.r === null ? "" : x === i ? "bien" : x === P.r ? "mal" : "ap").replace("</button>", P.r !== null && x === i ? ic("bien") + "</button>" : "</button>")).join("")}</div>${P.r === null ? "" : b("palsig", t("pal_sig"), "sec")}</section>`;
}
function bolsita(j) {
  const n = D.bol?.j === j ? D.bol.n : null;
  if (n !== null) return `<section class="bol"><h2>${t("bol_o")}</h2><div class="esq">${bolsa("b" + n)}<b>${BOL[D.lang][(j * 3 + n) % 40]}</b></div></section>`;
  return `<section class="bol"><h2>${t("bol")}</h2><div class="tresb">${[0, 1, 2].map(i => `<button data-a="bol:${i}" aria-label="${i + 1}">${bolsa("b" + i)}</button>`).join("")}</div></section>`;
}
// El minuto del día: una cosa por pantalla, con barra de avance. Se puede dejar y seguir después.
const empezar = j => { if (D.pal?.j !== j) { D.pal = { j, k: 0, r: null, n: 2 + Math.min(1, D.sabe.length) }; D.nuevas = []; } };
const enPal = j => D.pal?.j === j && D.pal.k < D.pal.n;
const etapa = j => D.hecho[j] ? 3 : D.bol?.j !== j || ui.bv ? 0 : D.pal?.j !== j || enPal(j) ? 1 : 2;
function avance(j) { empezar(j); const tot = D.pal.n + 2, a = (D.bol?.j === j && !ui.bv ? 1 : 0) + D.pal.k + (D.hecho[j] ? 1 : 0); return Math.round(100 * a / tot); }
function minuto(j) {
  const k = S.pilarDia(j), hecho = D.hecho[j];
  return `<section class="alb" data-album><div class="esq">${estampa(k, (hecho ? "ya" : "falta") + " chica")}<div><b>${hecho ? t("va", { n: nAlbum() }) : t("seg_h")}</b><span${hecho ? " data-manana" : ""}>${hecho ? t("man_e", { x: nomEst((k + 1) % 60) }) : t("seg_p", { x: nomEst(k) })}</span></div>${hecho ? estampa((k + 1) % 60, "falta chica") : ""}</div>
    ${hecho ? `<div class="${D.sabe.length > 2 ? "dos" : ""}">${b("album", t("ver_al"), "sec")}${D.sabe.length > 2 ? b("repaso", t("rep"), "sec") : ""}</div>` : b("paso", t("ganar"), "go")}</section>`;
}

/* ---------- pantallas ---------- */
const V = {
  // Solo la primera vez: qué se hace aquí, en tres dibujos.
  como() {
    const onda = `<svg viewBox="0 0 106 100"><text x="53" y="58">82</text><path d="M8 82C24 82 24 70 40 70S56 88 72 88 84 74 98 74"/><circle cx="72" cy="88" r="4"/></svg>`;
    return `<main class="cielo como e4">${idiomas()}<h1>${t("como")}</h1><ol>${[animal(2), onda, `<span class="par">${animal(6)}${animal(0)}</span>`].map((x, i) => `<li><span class="dib">${x}</span><p>${t("como" + (i + 1))}</p></li>`).join("")}</ol>${b("fecha", t("como_b"), "go cla")}<p class="mini">${t("juego")}</p></main>`;
  },
  // Portada: un animal, una pregunta, un botón. La fecha se pide después, sola; nombre y hora son opcionales.
  inicio() {
    if (!ui.f && !D.b) return `<main class="cielo e4">${idiomas()}<div class="esc" data-a="otro">${animal(ui.an ?? 2)}</div><h1>${t("hola")}</h1><p>${t("hola2")}</p>${b("como", t("ver_a"), "go cla")}${b("fecha", t("saltar"), "lk")}</main>`;
    const mas = `<div class="dos"><label>${t("nombre")}<input id="nom" maxlength="20" autocomplete="given-name" placeholder="${t("nombre_ph")}" value="${esc(D.nom || "")}"></label><label>${t("hora")}<select id="bh"><option value="">${t("hora_no")}</option>${Array.from({ length: 24 }, (_, i) => `<option value="${i}" ${D.b?.h === i ? "selected" : ""}>${i}:00</option>`).join("")}</select></label></div>`;
    return `<main class="ini fec e4"><header class="top">${idiomas()}<h1>${t("nacio")}</h1><p>${t("nacio_p")}</p></header>
    <section class="form">${camposFecha("b", D.b)}${mas}${error()}${b("entrar", t("ver_a"), "go")}<p class="mini">${t("priv")} ${t("juego")}</p>${b("priv", t("priv_v"), "lk")}</section></main>`;
  },
  invita() {
    return `<main class="ini e1"><header class="top">${idiomas()}<div class="tres">${animal(invitado.p.d % 12)}<b class="q">+</b><span class="an vac">?</span></div><h1>${t("invita", { a: esc(invitado.n) || "…" })}</h1><p>${t("invita_p")}</p></header>
    <section class="form"><h2>${t("nacio")}</h2>${camposFecha("b")}<label>${t("nombre")}<input id="nom" maxlength="20" placeholder="${t("nombre_ph")}"></label>${error()}${b("entrar", t("ver_c"), "go")}<p class="mini">${t("priv")} ${t("juego")}</p>${b("priv", t("priv_v"), "lk")}</section></main>`;
  },
  hoy() {
    const p = mio(), j = hoy() + (ui.man ? 1 : 0), x = L.lectura(p, j), e = S.elemT(x.hoy % 10), T1 = T();
    return `<main class="e${e}"><header class="top dia"><div class="fila"><span>${fechaLarga(j)}</span>${ui.man ? b("hoyv", t("t_hoy"), "chip") : !racha(j) ? "" : `<span class="rac" data-racha="${racha(j)}">${racha(j) === 1 ? t("racha1") : t("rachan", { n: racha(j) })}</span>`}</div>
      <div class="cab"><span class="num">${x.punt}</span>${animal(x.hoy % 12)}</div><h1>${T1.dia[x.dia[0]][x.dia[1]]}</h1>${ola(p, j)}</header>
      <section class="areas">${L.AREAS.map(a => `<div class="ar"><div class="fila"><b>${t(a)}</b>${puntos(x.niv[a])}</div><p>${T1.area[a][x.frase[a][0]][x.frase[a][1]]}</p></div>`).join("")}</section>
      ${ui.man ? "" : minuto(j)}
      <section class="hz"><div><span class="et si">${t("haz")}</span><b>${T1.haz[x.haz]}</b></div><div><span class="et no">${t("evita")}</span><b>${T1.evita[x.evita]}</b></div></section>
      <details><summary>${t("porque")}${ic("abajo")}</summary><p>${t0("porque", { yo: T1.yo[p.d % 10][0].toLowerCase(), hoy: T1.yo[x.hoy % 10][0].toLowerCase(), rel: T1.rel[x.rel], a1: T1.animales[p.d % 12], a2: T1.animales[x.hoy % 12], rama: T1.rama[x.ramaT[0]][x.ramaT[1]] })}</p></details>
      ${!ui.man && anioDe(j) ? b("anio", `${t("anio_h", { y: anioDe(j) })}${ic("sigue")}`, "rengl") : ""}
      <section class="fin">${ads() && !ui.man && D.hecho[j] ? b("manana", `<b>${t("manana")}</b><small>${t("manana_ad")}</small>`, "sec") : ""}<a class="lk" target="_blank" rel="noopener" href="${wa(t("msg_d", { n: x.punt, t: T1.dia[x.dia[0]][x.dia[1]], u: WEB }))}">${t("mandar_dia")}</a>${error()}</section>${barra()}</main>`;
  },
  paso() {
    const j = hoy(), e = etapa(j), k = S.pilarDia(j); empezar(j);
    const cab = `<div class="av">${`<button data-a="tab:hoy" class="eq" aria-label="${t("volver")}">${ic("x")}</button>`}<span class="bar" role="progressbar" aria-valuenow="${avance(j)}"><i style="width:${avance(j)}%"></i></span></div>`;
    const cuerpo = e === 0 ? bolsita(j) + (ui.bv ? `<section>${b("bsig", t("seguir"), "go")}</section>` : "") : e === 1 ? palabra(D.pal, preguntas(j), t("pal"))
      : e === 2 ? `<section class="gran"><p>${t("pal_fin", { n: D.sabe.length })}</p>${estampa(k, "falta xl")}<h1>${nomEst(k)}</h1>${b("listo", t("pegar"), "go")}</section>`
      : `<section class="gran">${estampa(k, "ya xl")}<h1${oro(k) ? " data-sorpresa" : ""}>${oro(k) ? t(oro(k)) : t("fin_h")}</h1><p class="rg">${racha(j) === 1 ? t("racha1") : t("rachan", { n: racha(j) })}</p><p data-manana>${t("va", { n: nAlbum() })}. ${t("man_e", { x: nomEst((k + 1) % 60) })}</p>${b("cerrar", t("listo"), "go")}</section>`;
    return `<main class="flu e${S.elemT(k % 10)}">${cab}${cuerpo}</main>`;
  },
  // Primera vez: antes del día, quién soy según Corea.
  soy() {
    const p = mio(), [ti, tx] = T().yo[p.d % 10];
    return `<main class="ini soy e${S.elemT(p.d % 10)}"><header class="top" data-aha="yo"><p>${t("eres")}</p><h1>${nomEst(p.d)}</h1>${animal(p.d % 12)}<p class="tx"><b>${ti}</b>${tx}</p></header>${franja()}<section>${b("soyok", t("ver"), "go")}</section></main>`;
  },
  repaso() {
    const R = ui.r, fin = R.k >= R.n;
    return `<main class="flu"><div class="av">${`<button data-a="tab:hoy" class="eq" aria-label="${t("volver")}">${ic("x")}</button>`}<span class="bar"><i style="width:${100 * R.k / R.n}%"></i></span></div>${fin ? `<section class="gran"><h1>${t("rep_fin", { a: R.a, n: R.n })}</h1>${b("cerrar", t("listo"), "go")}</section>` : palabra(R, R.qs, t("rep"))}</main>`;
  },
  album() {
    const k0 = S.pilarDia(hoy());
    return `<main><header class="tit"><h1>${t("album")}: ${t("va", { n: nAlbum() })}</h1><p>${t("album_p")}</p></header><section class="grid">${Array.from({ length: 60 }, (_, k) => D.album[k] ? estampa(k, "ya") : `<span class="est hueco ${k === k0 ? "hoy" : ""}">${k + 1}</span>`).join("")}</section><section class="aj"><p>${t("comod", { n: D.racha.com })}</p>${b("tab:hoy", t("volver"), "sec")}</section>${barra()}</main>`;
  },
  quien() {
    const p = mio(), j = hoy(), l = D.gente.map(q => ({ q, r: L.hoyCon(p, deEl(q), j) })).sort((a, z) => z.r.punt - a.r.punt);
    return `<main><header class="tit"><h1>${t("quien_h")}</h1>${l.length ? "" : `<p>${t("quien_p")}</p><div class="tres">${animal(p.d % 12)}<b class="q">+</b><span class="an vac">?</span></div>`}</header><section class="cer">${l.length ? `<h2>${t("hoycon")}</h2>` : ""}${l.map(({ q, r }) => fila(q, r)).join("")}${b("nuevo", t("agregar"), l.length ? "sec" : "go")}</section>${barra()}</main>`;
  },
  nuevo() {
    return `<main><header class="tit"><h1>${t("agregar")}</h1></header><section class="form"><h2>${t("esmi")}</h2><div class="tip">${TIPOS.map(k => b("tipo:" + k, t(k), (ui.t || "pareja") === k ? "on" : "")).join("")}</div><label>${t("suNombre")}<input id="qn" maxlength="20" value="${esc(ui.n || "")}"></label><h2>${t("suFecha")}</h2>${camposFecha("q", ui.b)}${error()}${b("guardar", t("ver_c"), "go")}${b("tab:quien", t("volver"), "lk")}</section>${barra()}</main>`;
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
    return `<main class="flu sue e4"><section data-sueno><p class="ov">${n}</p><h1>${cor}</h1><div class="preg"><span>${t("su_q")}</span><p>${preg}</p></div></section><section class="fin">${b("cerrars", t("listo"), "go cla")}<a class="lk" target="_blank" rel="noopener" href="${wa(t("msg_s", { s: n, c: cor, u: WEB }))}">${t("contar")}</a></section></main>`;
  },
  priv() {
    const x = PRIV[D.lang];
    return `<main><header class="tit"><h1>${x.t}</h1><p>${FECHA}</p></header><section class="ley">${x.s.map(([h, y]) => `<h2>${h}</h2><p>${y}</p>`).join("")}<p>${x.c} ${CORREO ? `<a href="mailto:${CORREO}">${CORREO}</a>` : x.falta}</p></section><section class="fin">${b("atras", t("volver"), "sec")}</section></main>`;
  },
  comp() {
    const p = mio(), q = ui.tmp || D.gente.find(g => g.id === ui.id), z = deEl(q), c = L.compat(p, z), T1 = T(), yo = D.nom || T1.animales[p.d % 12], dos = L.quien(p, z, ui.w || 0, T1.dos.length).map(x => [T1.dos[x.i], x.yo ? yo : q.n]);
    const tit = T1.vin[c.v][0], msg = t("msg_c", { a: yo, b: q.n, n: c.punt, t: tit, q: dos.map(x => `${x[0]}: ${x[1]}`).join("\n"), u: WEB + "?c=" + encodeURIComponent(L.codigo(D.nom || "", p)) });
    return `<main class="e${c.banda === 2 ? 1 : c.banda ? 0 : 4}"><header class="top co"><div class="duo"><div>${animal(p.d % 12)}<span>${esc(yo)}</span></div><div><b class="num">${c.punt}</b><small>${t("de100")}</small></div><div>${animal(z.d % 12)}<span>${esc(q.n)}</span></div></div><h1>${tit}</h1><p>${T1.tipo[q.t][c.banda]}</p></header>${franja()}
    <section class="fin"><a class="go wa" target="_blank" rel="noopener" href="${wa(msg)}">${ic("wa")}${t("mandar")}</a></section><section class="quienes" data-risa><h2>${t("dos_h")}</h2>${dos.map(([x, n]) => `<div class="fila"><p>${x}</p><b>${esc(n)}</b></div>`).join("")}${b("otras", t("dos_o"), "lk")}</section><section class="cres"><div><h2>${t("fluye")}</h2><p>${T1.vin[c.v][1]}</p><p>${T1.ramac[c.r][0]}</p></div><div><h2>${t("choca")}</h2><p>${T1.vin[c.v][2]}</p></div><div><h2>${t("tip")}</h2><p>${T1.ramac[c.r][1]}</p></div></section>
    <section class="fin">${b("salir", t("volver"), "sec")}${q.id ? b("quitar", ui.q ? t("borrar_ok") : t("borrar"), "lk") : ""}</section>${barra()}</main>`;
  },
  yo() {
    const p = mio(), T1 = T(), bal = S.balance(p), nw = S.nawal(S.jdn(D.b.y, D.b.m, D.b.d)), [ti, tx] = T1.yo[p.d % 10];
    return `<main class="yo e${S.elemT(p.d % 10)}"><header class="top co"><div class="cab"><div><span class="ov">${t("soy")}</span><h1>${ti}</h1><p>${tx}</p></div>${animal(p.d % 12)}</div></header>
    <section class="idi" aria-label="${t("idioma")}">${idiomas()}</section>
    <details><summary>${t("elem")}${ic("abajo")}</summary><p class="mid">${t("elem_p")}</p><div class="bal">${bal.map((n, i) => `<div><span class="e${i}" style="height:${6 + n * 14}px"></span><b>${n}</b><small>${T1.elementos[i]}</small></div>`).join("")}</div>
    <div class="pil">${[["p_h", p.h], ["p_d", p.d], ["p_m", p.m], ["p_a", p.a]].filter(x => x[1] !== null).map(([k, n]) => `<div><small>${t(k)}</small><b>${S.TRONCOS[n % 10]}<br>${S.RAMAS[n % 12]}</b><small>${S.TR_KO[n % 10]}${S.RA_KO[n % 12]} · ${T1.animales[n % 12]}</small></div>`).join("")}</div></details>
    <details><summary>${t("nawal")}${ic("abajo")}</summary><p>${t("nawal_p", { n: nw.n, s: S.NAWALES[nw.s], t: T1.nawal[nw.s] })}</p><p class="mini">${t("nawal_f")}</p></details>
    <section class="aj">${b("album", t("ver_al") + ic("sigue"), "sec")}${b("anio", t("anio_h", { y: anioDe(hoy()) || S.fecha(hoy())[0] }) + ic("sigue"), "sec")}${plug("Onda") ? b("fijar", t("widget"), "sec") : ""}${b("avisar", (D.avisa ? "✓ " : "") + t(D.avisa ? "aviso_on" : "aviso"), "sec")}${error()}${b("cambiar", t("cambiar") + ic("sigue"), "sec")}<p class="mini">${t("priv")} ${t("juego")} ${t("sobre")} ${Ads.ENCENDIDO ? t("sobre_ad") : ""} ${t("credito")}</p>${b("priv", t("priv_v"), "lk")}${b("todo", ui.q ? t("borrar_ok") : t("borrar_todo"), "lk")}</section>${barra()}</main>`;
  },
};
const t0 = (k, v) => T()[k].replace(/\{(\w+)\}/g, (_, x) => v[x]);
// Desde diciembre se lee el año que viene; en enero y febrero, el que empieza. El resto del año solo está en "Yo".
const anioDe = j => { const [y, m] = S.fecha(j); return m === 12 ? y + 1 : m < 3 ? y : 0; };
const wa = s => "https://wa.me/?text=" + encodeURIComponent(s);
const fila = (q, r) => b("ver:" + q.id, `${animal(deEl(q).d % 12)}<span class="g"><b>${esc(q.n)}</b><small>${T().hoyc[r.banda][r.frase]}</small></span><span class="nn">${r.punt}</span>`, "per");

// Sin escribir nada salen los sueños más comunes; al escribir, solo lo que coincide.
function lista(q) {
  const f = l => `<div class="ind">${l.map(s => b("sueno:" + s.id, s[D.lang][0])).join("")}</div>`, r = buscar(q, D.lang).slice(0, 6);
  if (r.length) return f(r);
  const com = COMUNES.map(id => SUENOS.find(s => s.id === id)), res = SUENOS.filter(s => !COMUNES.includes(s.id));
  return `${q.trim().length > 2 ? `<p class="mid">${t("su_no")}</p>` : ""}${f(ui.mas ? [...com, ...res] : com)}${ui.mas ? `<p class="mini">${t("su_f")}</p>` : b("smas", t("su_mas"), "lk")}`;
}
$.addEventListener("input", e => { if (e.target.id !== "sq") return; ui.q0 = e.target.value; document.getElementById("sl").innerHTML = lista(ui.q0); });

/* ---------- acciones ---------- */
function draw(keep) {
  document.documentElement.lang = D.lang; $.innerHTML = V[ui.v](); if (!keep) { scrollTo(0, 0); $.firstChild.classList.add("entra"); }
  // La barra del teléfono toma el color del encabezado.
  const top = $.querySelector(".top,.sue,.cielo") || $.firstChild, c = getComputedStyle(top).backgroundColor, fondo = /, 0\)$/.test(c) ? "rgb(245, 246, 243)" : c, luz = fondo.match(/\d+/g).slice(0, 3).reduce((a, n) => a + +n, 0) > 450;
  document.querySelector('[name="theme-color"]').content = fondo; plug("SystemBars")?.setStyle({ style: luz ? "LIGHT" : "DARK", bar: "StatusBar" });
  if (ads() && /hoy|comp|paso|sueno$/.test(ui.v) && Ads.puede(D, hoy())) Ads.preparar(ads());
  ajustar();
}
// Con letra grande o pantalla baja, el encabezado se encoge para que las tres áreas se vean sin deslizar.
function ajustar() { const m = $.querySelector("main"); if ($.querySelector(".cielo")) return; if (/inicio|invita|soy/.test(ui.v)) return m.classList.toggle("bajo", innerHeight < 620 || (m.classList.remove("bajo"), $.querySelector(".go").getBoundingClientRect().bottom + scrollY > innerHeight)); if (ui.v !== "hoy") return; m.classList.remove("j0", "j1", "j2", "j3"); const nv = innerHeight - $.querySelector("nav").offsetHeight; if ($.querySelector(".alb")?.getBoundingClientRect().bottom + scrollY > nv + 16) m.classList.add("j0"); for (const c of ["j1", "j2", "j3"]) if ($.querySelector(".ar:last-child").getBoundingClientRect().bottom + scrollY > innerHeight - $.querySelector("nav").offsetHeight) m.classList.add(c); }
addEventListener("resize", ajustar); document.fonts?.addEventListener("loadingdone", ajustar);
const SUB = /como|priv|comp|nuevo|paso|album|repaso|sueno$|anio/;
const go = (v, x = {}) => { aviso = ""; if (v === "hoy" && !D.soy) v = "soy"; const antes = ui.v; ui = { v, ...x }; if ((SUB.test(v) && !SUB.test(antes)) || (v === "inicio" && x.f)) history.pushState(1, ""); draw(); };
addEventListener("popstate", () => { if (ui.v === "inicio" && ui.f) { aviso = ""; ui = { v: D.b ? "yo" : ui.c ? "como" : "inicio" }; return draw(); } if (ui.v === "como") { ui = { v: "inicio" }; return draw(); } if (ui.v === "priv") { aviso = ""; ui = ui.de; return draw(); } if (SUB.test(ui.v)) { aviso = ""; ui = ui.v === "sueno" ? { v: "suenos", mas: ui.mas } : { v: /comp|nuevo/.test(ui.v) ? "quien" : "hoy" }; draw(); } });
// Un anuncio solo al cerrar algo que ya se leyó.
async function pausa() { const j = hoy(); if (Ads.puede(D, j) && await Ads.mostrar(ads())) { Ads.anotar(D, j); save(); } }

async function avisar() {
  const N = plug("LocalNotifications"); if (!N) { aviso = t("aviso_web"); return draw(1); }
  if ((await N.requestPermissions()).display !== "granted") { aviso = t("aviso_no"); return draw(1); }
  D.avisa = true; save(); await programar(); draw(1);
}
async function programar() {
  const N = plug("LocalNotifications"); if (!N || !D.avisa || !D.b) return;
  const p = mio(), j = hoy(), ns = Array.from({ length: 14 }, (_, i) => { const at = new Date(); at.setDate(at.getDate() + i); at.setHours(7, 0, 0, 0); const x = L.lectura(p, j + i); return { id: i + 1, title: t("not_t", { n: x.punt }), body: T().dia[x.dia[0]][x.dia[1]], isExactNotification: false, schedule: { at, allowWhileIdle: true } }; });
  await N.cancel({ notifications: ns.map(n => ({ id: n.id })) }); await N.schedule({ notifications: ns.filter(n => n.schedule.at > new Date()) });
}
// El widget recibe 30 lecturas ya escritas: número, frase y animal. Nunca la fecha de nacimiento.
const TINTES = [["#A9CDBD", "#16181A", "#16181A", "#B0420F"], ["#E8925F", "#16181A", "#16181A", "#FFF6E6"], ["#E6D29C", "#16181A", "#16181A", "#B0420F"], ["#D7DBD9", "#16181A", "#16181A", "#B0420F"], ["#16181A", "#F2F1EA", "#F2F1EA", "#F59A62"]];
function widget() {
  const O = plug("Onda"); if (!O) return; const p = mio(), d = { animales: FIGURAS };
  if (p && D.soy) for (let i = 0; i < 30; i++) { const j = hoy() + i, x = L.lectura(p, j), [fondo, tinta, linea, brillo] = TINTES[S.elemT(x.hoy % 10)]; d[S.fecha(j).map(n => String(n).padStart(2, "0")).join("-")] = { num: "" + x.punt, frase: T().dia[x.dia[0]][x.dia[1]], animal: x.hoy % 12, fondo, tinta, linea, brillo }; }
  O.widget({ datos: JSON.stringify(d) });
}
const A = {
  como() { go("como"); }, fecha() { go("inicio", { f: 1, c: ui.v === "como" }); }, otro() { ui.an = ((ui.an ?? 2) + 5) % 12; $.querySelector(".esc").innerHTML = animal(ui.an); },
  anio() { go("anio", { y: anioDe(hoy()) || S.fecha(hoy())[0] }); }, async fijar() { if (!(await plug("Onda").fijar()).ok) { aviso = t("widget_no"); draw(1); } },
  lang(l) { D.lang = l; save(); programar(); widget(); draw(1); },
  entrar() {
    const f = leerFecha("b"), nom = document.getElementById("nom").value.trim(); D.nom = nom; if (f.e) { aviso = f.e; const v = ["d", "m", "y"].map(k => document.getElementById("b" + k).value); draw(1); ["d", "m", "y"].forEach((k, i) => document.getElementById("b" + k).value = v[i]); return; }
    const h = document.getElementById("bh")?.value; D.b = { ...f, h: h ? +h : null }; D.zona = zona(); D.primero ||= hoy();
    if (ui.v === "invita") { const q = { id: Date.now(), n: invitado.n || "?", t: "amistad", p: invitado.p }; D.gente.push(q); save(); return go("comp", { id: q.id }); }
    save(); programar(); widget(); go("hoy");
  },
  priv() { const de = { ...ui }; go("priv", { de }); }, atras() { history.back(); },
  soyok() { D.soy = 1; save(); widget(); go("hoy"); },
  repaso() { const l = [...D.sabe].sort(() => Math.random() - .5).slice(0, 5); go("repaso", { r: { k: 0, r: null, a: 0, n: l.length, qs: l.map((i, k) => opciones(i, hoy() + k)) } }); },
  tab(v) { go(v); }, nuevo() { go("nuevo"); },
  tipo(k) { ui.n = document.getElementById("qn").value; const g = x => +document.getElementById("q" + x).value || ""; ui.b = { d: g("d"), m: g("m"), y: g("y") }; ui.t = k; draw(1); },
  guardar() {
    const f = leerFecha("q"), n = document.getElementById("qn").value.trim(); if (f.e) { A.tipo(ui.t || "pareja"); aviso = f.e; return draw(1); }
    const q = { id: Date.now(), n: n || t(ui.t || "pareja"), t: ui.t || "pareja", b: { ...f, h: null } }; D.gente.push(q); save(); go("comp", { id: q.id });
  },
  sueno(id) { go("sueno", { id, mas: ui.mas }); }, smas() { ui.mas = 1; draw(1); }, async cerrars() { const { mas } = ui; await pausa(); go("suenos", { mas }); },
  otras() { ui.w = (ui.w || 0) + 1; draw(1); },
  ver(id) { go("comp", { id: +id }); },
  async salir() { await pausa(); go("quien"); },
  quitar() { if (!ui.q) { ui.q = 1; return draw(1); } D.gente = D.gente.filter(g => g.id !== ui.id); save(); go("quien"); },
  async listo() {
    const j = hoy(), k = S.pilarDia(j), r = D.racha, g = j - r.ult; if (D.hecho[j]) return;
    if (r.n && g - 1 <= r.com) { r.com -= g - 1; r.n++; } else r.n = 1;
    if (r.n % 5 === 0) r.com = Math.min(2, r.com + 1);
    r.ult = j; D.hecho = { [j]: 1 }; D.album[k] = (D.album[k] || 0) + 1; save(); draw(1);
  },
  album() { go("album"); }, paso() { go("paso"); }, bol(n) { D.bol = { j: hoy(), n: +n }; ui.bv = 1; save(); draw(1); }, bsig() { ui.bv = 0; draw(1); },
  async cerrar() { await pausa(); go("hoy"); },
  pal(x) { if (ui.r) { const R = ui.r; if (R.r !== null) return; R.r = +x; if (+x === R.qs[R.k].i) R.a++; return draw(1); } if (D.pal.r !== null) return; D.pal.r = +x; const { i } = preguntas(D.pal.j)[D.pal.k]; if (+x === i && !D.sabe.includes(i)) D.nuevas = [...(D.nuevas || []), i]; save(); draw(1); },
  palsig() { if (ui.r) { ui.r.k++; ui.r.r = null; return draw(1); } D.pal.k++; D.pal.r = null; if (D.pal.k >= D.pal.n) { D.sabe.push(...(D.nuevas || [])); D.nuevas = []; } save(); draw(1); },
  async manana() { const r = await Ads.premio(ads()); if (r === "no") return; go("hoy", { man: 1 }); if (r === "sin") { aviso = t("sin_m"); draw(1); } },
  hoyv() { go("hoy"); }, avisar, cambiar() { go("inicio", { f: 1 }); },
  todo() { if (!ui.q) { ui.q = 1; return draw(1); } plug("LocalNotifications")?.cancel({ notifications: Array.from({ length: 14 }, (_, i) => ({ id: i + 1 })) }); const lang = D.lang; D = { lang, soy: 0, gente: [], hecho: {}, album: {}, sabe: [], racha: { n: 0, ult: 0, com: 1 } }; save(); widget(); go("inicio"); },
};
$.addEventListener("click", e => { const x = e.target.closest("[data-a]"); if (!x) return; const [k, ...r] = x.dataset.a.split(":"); A[k](r.join(":")); });
// Al volver otro día con la app abierta, la lectura cambia sola.
let visto = hoy(); document.addEventListener("visibilitychange", () => { if (!document.hidden && visto !== hoy()) { visto = hoy(); if (D.b) go("hoy"); } });
if (D.b && !D.primero) { D.primero = hoy(); save(); }
// En la portada pasan los doce animales, uno por uno.
setInterval(() => { if (ui.v === "inicio" && !document.hidden && $.querySelector(".cielo") && !matchMedia("(prefers-reduced-motion:reduce)").matches) A.otro(); }, 4200);
draw(); programar(); widget();
if ("serviceWorker" in navigator && !globalThis.Capacitor?.isNativePlatform?.() && location.protocol === "https:") navigator.serviceWorker.register("sw.js");
