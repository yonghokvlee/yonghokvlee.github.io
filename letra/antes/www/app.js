import { TX, CREDITOS } from "./textos.js"; import { usar, juzgar, norm, calentar, completo, lleno } from "./juez.js"; import * as R from "./reglas.js"; import { adaptar, juego, pais } from "./region.js"; import { annotate } from "./rough-notation.js"; import { recreo } from "./recreo.js";
const CLAVE = "letra.v1", WEB = "https://yonghokvlee.github.io/letra/www/", app = document.getElementById("app");
const PAIS = pais(Intl.DateTimeFormat().resolvedOptions().timeZone, navigator.language); adaptar(TX.es, PAIS);
const IDI = { es: "Español", en: "English", ko: "한국어" };
const plug = n => globalThis.Capacitor?.isNativePlatform?.() ? globalThis.capacitorExports.registerPlugin(n) : null;
let S = {}; try { S = JSON.parse(localStorage[CLAVE] || "{}") || {}; } catch {} const obj = x => x && typeof x === "object" && !Array.isArray(x) ? x : {}; S = obj(S);
if (!TX[S.lang]) S.lang = (navigator.language || "es").slice(0, 2) in TX ? navigator.language.slice(0, 2) : "es";
if (!TX[S.pal]) S.pal = S.lang; S.ritmo = S.v === 2 && S.ritmo in R.TIEMPO ? S.ritmo : "facil"; S.v = 2; S.l = obj(S.l); for (const k in S.l) { const x = S.l[k] = { rec: 0, ...obj(S.l[k]) }; x.cua = obj(x.cua); x.dias = obj(x.dias); x.mias = Array.isArray(x.mias) ? x.mias.filter(m => /^[a-z]+:./.test(m) && TX.es.cats[m.split(":")[0]]) : []; } S.primero ||= R.dia();
const save = () => { try { localStorage[CLAVE] = JSON.stringify(S); } catch {} };
const L = () => S.l[S.pal] ||= { cua: {}, mias: [], dias: {}, rec: 0 }; // progreso por idioma de palabras
const t = (k, ...a) => { const v = TX[S.lang][k]; return typeof v === "function" ? v(...a) : v; }, cat = c => TX[S.lang].cats[c], pl = c => TX[S.lang].pl[c];
const e = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), M = l => l.toUpperCase();
const letra = (l, x = "") => `<span class="letra ${x} ${/[ㄱ-ㅎ]/.test(l) ? "han" : ""}" aria-label="${M(l)}">${e(M(l))}</span>`;
const ICO = { ajustes: '<path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z"/><path d="M19.6224 10.3954L18.5247 7.7448L20 6L18 4L16.2647 5.48295L13.5578 4.36974L12.9353 2H10.981L10.3491 4.40113L7.70441 5.51596L6 4L4 6L5.45337 7.78885L4.3725 10.4463L2 11V13L4.40111 13.6555L5.51575 16.2997L4 18L6 20L7.79116 18.5403L10.397 19.6123L11 22H13L13.6045 19.6132L16.2551 18.5155C16.6969 18.8313 18 20 18 20L20 18L18.5159 16.2494L19.6139 13.598L21.9999 12.9772L22 11L19.6224 10.3954Z"/>', atras: '<path d="M15 6L9 12L15 18"/>', cerrar: '<path d="M6.75827 17.2426L12.0009 12M17.2435 6.75736L12.0009 12M12.0009 12L6.75827 6.75736M12.0009 12L17.2435 17.2426"/>' }; // Iconoir (MIT)
const ico = (n, a, d) => `<button class="ico" data-a="${a}" aria-label="${e(d)}"><svg viewBox="0 0 24 24">${ICO[n]}</svg></button>`;
let ui = { p: "inicio" }, reloj = 0, duelo = null;
const cuantas = i => duelo ? duelo.rs[i].length : R.CUANTAS[S.ritmo]; // palabras por letra; en un reto, las mismas que jugó la otra persona
const hoy = () => R.dia(), mias = () => new Set(L().mias);
const juntas = ls => ls.map(M).join(", ");
const relHoy = () => L().rh !== hoy() && R.relampagoDe(hoy()); // el relámpago del día, si falta
const linRec = () => { const q = RE.siguiente(); return `<button data-a="recreo" class="conCara">${RE.cara(q.k)}<b>${t("recreo")}</b><span>${e(t("retoDe", q.nom))}</span></button>`; }, linGrupo = () => `<button data-a="grupo"><b>${t("grupo")}</b><span>${t("grupoDesc")}</span></button>`;
const linRel = () => { const q = relHoy(); return `<button data-a="rel"><b>${t("relampago")}</b><span>${q ? t("relDe", pl(q.c), M(q.l)) : L().rec ? t("relRec", L().rec) : t("relDesc")}</span></button>`; };
const tanteo = () => { const x = L().sem; return x?.w === R.semana(hoy()) && x.v + x.s ? t("semSeno", x.v, x.s) : ""; }; // días ganados esta semana contra la seño
const seg = (k, v, ops) => `<div class="seg" role="group">${ops.map(([x, n]) => `<button data-a="pon:${k}:${x}" aria-pressed="${v === x}">${n}</button>`).join("")}</div>`, idiomas = (k, v) => seg(k, v, Object.entries(IDI));
const barra = (h, a = "inicio", x = "") => `<div class="arriba cen">${ico("atras", a, t("hoy"))}<h1>${h}</h1><span class="der">${x}</span></div>`;
const ir = (p, x = {}) => { clearInterval(reloj); ui = { p, ...x }; draw(); scrollTo(0, 0); };

// Cuatro sonidos cortos (Kenney, CC0). Se cargan con el primer toque, que es cuando el navegador lo permite.
let ac, son = {}; const VOL = { lapiz: .35, tic: .3, basta: .7, bien: .5 };
addEventListener("pointerdown", () => { if (ac || S.mudo) return ac?.resume(); try { ac = new AudioContext(); } catch { return; } for (const k in VOL) fetch(`sonidos/${k}.mp3`).then(r => r.arrayBuffer()).then(x => ac.decodeAudioData(x)).then(x => son[k] = x).catch(() => {}); });
const suena = k => { if (S.mudo || !son[k] || ac.state !== "running") return; const n = ac.createBufferSource(), g = ac.createGain(); n.buffer = son[k]; g.gain.value = VOL[k]; n.connect(g).connect(ac.destination); n.start(); };

// ---------- Pantallas
const P = {
  // Solo la primera vez: tres dibujos que se mueven, y a jugar.
  intro() {
    const i = ui.i, [a, b] = t("intro")[i], l = { es: "M", en: "M", ko: "ㅁ" }[S.lang], w = { es: ["mono", "mango", "Marta"], en: ["monkey", "muffin", "Maria"], ko: ["문어", "망고", "민지"] }[S.lang], cs = ["animal", S.lang === "en" ? "comida" : "fruta", "nombre"];
    const d = [`${letra(l, "enorme")}`, `<div class="muestra">${cs.map((c, k) => `<div><small>${cat(c)}</small><b class="mano escribe" style="--n:${w[k].length};--d:${k * .7 + .3}s">${w[k]}</b></div>`).join("")}</div>`,
      `<div class="carrera"><div><small>${t("tu")}</small><i>${"<u></u>".repeat(3)}</i></div><div class="tinta"><small>${t("seno")}</small><i>${"<u></u>".repeat(3)}</i></div></div>`][i];
    return `<main class="hoja intro"><div class="arriba"><span class="puntos">${[0, 1, 2].map(k => `<i class="${k === i ? "si" : ""}"></i>`).join("")}</span><button class="txt" data-a="saltar">${t("saltar")}</button></div><div class="dibujo" aria-hidden="true">${d}</div><div class="dice"><h1>${a}</h1><p>${b}</p></div><div class="fin"><button class="btn" data-a="${i < 2 ? "paso" : "empezar"}">${t(i < 2 ? "siguiente" : "empezar")}</button>${i ? "" : idiomas("lang", S.lang)}</div></main>`;
  },
  privacidad() { return `<main class="hoja">${barra(t("priv"), "ajustes")}${ui.html || ""}</main>`; },
  inicio() {
    const j = hoy(), d = L().dias[j] || [], ls = R.letrasDe(j), n = d.length, fin = n >= 3, r = R.rachaViva(S, j), pend = fin ? R.pendientes(L(), j, S.primero) : null, sem = R.hechasSemana(L(), j), nuevo = !n && !Object.keys(L().cua).length, estado = S.racha?.uso === j ? t("rachaPerdon") : r ? t("racha", r) : t("letrasHoy");
    return `<main class="hoja"><div class="arriba"><h1>${e(t("app"))}</h1>${ico("ajustes", "ajustes", t("ajustes"))}</div>
    <section class="hoy">${fin ? `<p class="suave">${estado}${tanteo() ? `<span>${tanteo()}</span>` : ""}</p><div class="tres">${ls.map((l, i) => `<div>${letra(l, "hecha quieta")}<small>${d[i].p}</small></div>`).join("")}</div>${RE.patio()}`
      : `<p class="suave">${estado}<span class="hoyl">${ls.map((l, i) => `<i class="${i < n ? "ya" : ""}">${M(l)}</i>`).join("")}</span></p><button class="gran" data-a="jugar" tabindex="-1" aria-hidden="true"></button>${nuevo ? `<p class="lema">${t("lema", juego(PAIS))}</p>` : tanteo() ? `<p class="lema suave">${tanteo()}</p>` : ""}`}</section>
    ${nuevo ? '<div class="fin">' : ""}${pend ? `<button class="btn" data-a="recuperar:${pend.j}">${t("recuperar", juntas(pend.ls))}</button>` : `<button class="btn" data-a="${fin ? "recreo" : "jugar"}">${fin ? `${t("recreo")}: ${e(t("contra", RE.siguiente().nom))}` : n ? t("seguir") : t("jugar")}</button>`}${nuevo ? idiomas("lang", S.lang) + "</div>" : ""}
    ${nuevo ? "" : `<nav class="lineas">${fin ? `<button data-a="verdia"><b>${t("finDia")}</b><span>${d.reduce((a, x) => a + x.p, 0)} ${t("pts")}</span></button>` : linRec()}${linGrupo()}${linRel()}<button data-a="cuaderno"><b>${t("cuaderno")}</b><span>${t("cuaDesc", R.llenas(L()), R.casillas().length)}</span></button></nav>
    <section class="fin"><p class="suave">${t("semana")}</p><div class="abc">${R.letras().map(l => `<i class="${sem.has(l) ? "si" : ls.includes(l) ? "hoy" : ""}">${M(l)}</i>`).join("")}</div></section>`}</main>`;
  },
  ronda() {
    const seg = R.TIEMPO[S.ritmo];
    return `<main class="hoja ronda ${ui.cats.length < 5 ? "pocas" : ""}"><div class="cab">${letra(ui.l, "ch")}<div class="q"><b>${ui.modo === "dia" ? `${ui.i + 1} / 3` : t("con", M(ui.l))}</b>${ui.sn ? `<span class="seno">${t("seno")} <i>${"<u></u>".repeat(ui.cats.length)}</i></span>` : ""}</div><span class="reloj" role="timer">${seg ? seg : ""}</span>${ico("cerrar", "salir", t("salir"))}</div>
    <div class="barra">${seg ? "<i></i>" : ""}</div><div class="filas">${ui.cats.map((c, i) => `<div class="fila"><label for="f${i}">${cat(c)}</label><span class="ops" hidden></span><input id="f${i}" data-i="${i}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="40" enterkeyhint="${i < ui.cats.length - 1 ? "next" : "done"}" placeholder="${M(ui.l)}…"><button class="pista" data-a="pista:${i}" aria-label="${t("ayuda")}: ${cat(c)}">?</button></div>`).join("")}</div>
    <button class="btn rojo" data-a="basta">${t("basta")}</button></main>`;
  },
  res() {
    const f = ui.f, p = R.puntos(f);
    return `<main class="hoja"><div class="suma">${letra(ui.l, "quieta")}<div class="total"><span class="n">${p}</span> <span class="suave">${t("pts")}</span>${ui.sn ? `<br><span class="tinta">${t("seno")} ${R.puntosSeno(f)}</span>` : ""}${f.every(R.vale) ? `<br><span class="marca">${t("llena")}</span>` : ""}</div></div>
    <section class="${ui.visto ? "" : "recien"}">${f.map((x, i) => fila(x, i)).join("")}</section>
    <div class="fin">${ui.modo === "dia" ? `<button class="btn" data-a="sig">${ui.i < 2 ? t("sig", M(ui.ls[ui.i + 1])) : t("verTotal")}</button>` : `<button class="btn" data-a="practica">${t("otraLetra")}</button><button class="txt" data-a="cuaderno">${t("cuaderno")}</button>`}</div></main>`;
  },
  dia() {
    const j = ui.j ?? hoy(), d = L().dias[j] || [], tot = d.reduce((a, x) => a + x.p, 0), nv = d.reduce((a, x) => a + (x.nv || 0), 0), ls = R.letrasDe(j), r = R.rachaViva(S, hoy()), sn = d.length === 3 && d.every(x => x.sn !== undefined) ? d.reduce((a, x) => a + x.sn, 0) : null, mj = L().mejor;
    const pend = R.pendientes(L(), hoy(), S.primero), c = ls.map(l => [l, R.huecos(L(), l).length]).filter(x => x[1]).sort((a, b) => a[1] - b[1])[0]; // la página más cerca de completarse
    return `<main class="hoja">${barra(t("finDia"))}
    <div class="total"><span class="n">${tot}</span> <span class="suave">${t("pts")}</span>${sn === null ? "" : `<p class="fallo">${tot > sn ? `<span class="marca">${t("ganoSeno")}</span>` : t(tot < sn ? "perdioSeno" : "empateSeno")} <span class="tinta">${sn}</span></p>`}</div>
    <div class="tres">${ls.map((l, i) => `<div>${letra(l, "hecha quieta ch")}<small>${d[i]?.p ?? ""}</small></div>`).join("")}</div>
    ${ui.sello ? `<p><span class="marca">${t("sello")}</span></p>` : ""}<div class="datos">${r ? `<p>${t("racha", r)}</p>` : ""}${tanteo() ? `<p>${tanteo()}</p>` : nv ? `<p>${t("nuevas", nv)}</p>` : ""}${mj > tot ? `<p>${t("mejor", mj)}</p>` : ui.rec ? `<p>${t("mejorYa")}</p>` : ""}<p>${t("manana", juntas(R.letrasDe(hoy() + 1)))}</p></div>
    ${plug("LocalNotifications") && !S.avisa ? `<button class="linea inter" role="switch" data-a="avisar" aria-checked="false"><span>${t("avisar")}</span><i></i></button>` : ui.msg ? `<p>${ui.msg}</p>` : ""}
    ${ui.pide ? `<label class="op">${t("tuNombre")}<input class="campo" id="nom" maxlength="16" value="${e(S.nom || "")}"></label>` : ""}
    <div class="fin">${j === hoy() ? `${RE.patio()}<button class="btn" data-a="recreo">${t("recreo")}: ${e(t("contra", RE.siguiente().nom))}</button><button class="txt" data-a="retar">${t("retar")}</button>` : ""}<nav class="lineas">${pend ? `<button data-a="recuperar:${pend.j}"><b>${t("recuperar", juntas(pend.ls))}</b></button>` : ""}${c ? `<button data-a="practica:${c[0]}"><b>${t("practicar", M(c[0]))}</b><span>${t("faltan", c[1])}</span></button>` : ""}${linRel()}${linGrupo()}${S.ritmo === "facil" && L().gan && L().gan % 3 === 0 && j === hoy() ? `<button data-a="pon:ritmo:normal"><b>${t("subir")}</b></button>` : ""}</nav></div></main>`;
  },
  reto() {
    return `<main class="hoja"><div class="arriba"><h1>${e(t("reto", duelo.nom))}</h1></div><div class="tres">${R.letrasDe(duelo.j).map(l => `<div>${letra(l)}</div>`).join("")}</div><p>${t("retoDesc", juntas(R.letrasDe(duelo.j)))}</p><p class="suave">${t("lema", juego(PAIS))}</p><div class="fin"><button class="btn" data-a="aceptar">${t("jugar")}</button><button class="txt" data-a="noreto">${t("salir")}</button></div></main>`;
  },
  duelo() {
    const ls = R.letrasDe(duelo.j), yo = ui.mio, otro = duelo.rs.map((f, i) => { const cs = R.catsDe(duelo.j, ls[i], f.length); return f.map((w, k) => { const x = { t: w, ...juzgar(cs[k], ls[i], w) }; if (x.r === "duda" && !x.rara) x.ok = true; return x; }); }); // se vuelve a juzgar: el enlace no trae puntos
    const a = yo.reduce((s, x) => s + R.puntos(x.f), 0), b = otro.reduce((s, f) => s + R.puntos(f), 0);
    return `<main class="hoja"><h1>${a > b ? t("ganaste") : a < b ? e(t("perdiste", duelo.nom)) : t("empate")}</h1><table class="duelo"><tr><th>${t("tu")}: ${a}</th><th>${e(duelo.nom)}: ${b}</th></tr>${ls.map((l, i) => R.catsDe(duelo.j, l, duelo.rs[i].length).map((c, k) => `<tr><td class="c" colspan="2">${M(l)} · ${cat(c)}</td></tr><tr><td class="mano">${R.vale(yo[i].f[k]) ? e(yo[i].f[k].w || yo[i].f[k].t) : "–"}</td><td class="mano">${R.vale(otro[i][k]) ? e(otro[i][k].w || otro[i][k].t) : "–"}</td></tr>`).join("")).join("")}</table><div class="fin"><button class="btn" data-a="noreto">${t("listo")}</button></div></main>`;
  },
  rel() {
    return `<main class="hoja ronda"><div class="cab">${letra(ui.l, "ch")}<div class="q"><b>${cat(ui.c)}</b> <span class="cuenta">0${L().rec ? " / " + L().rec : ""}</span></div><span class="reloj">60</span>${ico("cerrar", "salir", t("salir"))}</div><div class="barra"><i></i></div><div class="lista mano" aria-live="polite"></div><p class="aviso">${t("relSube")}</p><div class="unica"><input id="f0" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="40" enterkeyhint="send" placeholder="${M(ui.l)}…" aria-label="${cat(ui.c)}"></div></main>`;
  },
  relfin() {
    const b = ui.lista.filter(R.vale), dudas = ui.lista.map((x, i) => [x, i]).filter(([x]) => x.r === "duda" && x.ok === undefined && !x.rara);
    return `<main class="hoja"><div class="suma">${letra(ui.l, "quieta")}<div class="total"><span class="n">${b.length}</span> <span class="suave">${cat(ui.c)}</span><br>${ui.nuevo ? `<span class="marca">${t("relNuevo")}</span>` : L().rec > b.length ? `<span class="cerca" data-n="${L().rec - b.length}">${t("casiRec", L().rec - b.length)}</span>` : t("relRec", L().rec)}</div></div>
    ${dudas.length ? `<section>${dudas.map(([x, i]) => fila(x, i)).join("")}</section>` : ""}
    <p class="mano prosa">${b.map(x => e(x.w || x.t)).join(", ")}</p><section><p class="suave">${t("tambien")}</p><p class="mano prosa">${ui.ej.map(e).join(", ")}</p></section>
    <div class="fin"><button class="btn" data-a="rel">${t("otra")}</button><button class="txt" data-a="inicio">${t("listo")}</button></div></main>`;
  },
  cuaderno() {
    const X = L(), ch = Object.values(X.cua).flat().filter(R.esChapina).length;
    if (ui.l) {
      const cs = R.casillas().filter(k => k[0] === ui.l).map(k => k.slice(2)), h = R.huecos(X, ui.l).length;
      return `<main class="hoja"><div class="arriba">${ico("atras", "cuaderno", t("cuaderno"))}${letra(ui.l, "ch quieta")}<span class="${h ? "suave" : "marca"}">${h ? t("faltan", h) : t("completa")}</span></div><section>${cs.map(c => { const w = X.cua[ui.l + ":" + c]; return `<div class="entrada"><small>${cat(c)}</small>${w?.length ? `<span class="mano">${w.map(e).join(", ")}</span>` : `<span class="vacio">–</span>`}</div>`; }).join("")}</section><div class="fin"><button class="btn" data-a="practica:${ui.l}">${h ? t("practicar", M(ui.l)) : t("con", M(ui.l))}</button></div></main>`;
    }
    return `<main class="hoja">${barra(t("cuaderno"))}<div><p class="total"><span class="n">${R.llenas(X)}</span> <span class="suave">/ ${R.casillas().length}</span></p><p class="suave">${[t("palabrasN", R.palabras(X)), ch && t("chapinasN", ch), X.sellos?.length && t("sellos", X.sellos.length)].filter(Boolean).join(", ")}</p></div><p>${t("cuaAyuda")}</p><div class="paginas">${R.letras().map(l => { const n = R.casillas().filter(k => k[0] === l).length, a = n - R.huecos(X, l).length; return `<button data-a="pag:${l}" class="${a === n ? "toda" : ""}" aria-label="${M(l)} ${a}/${n}"><span class="l">${M(l)}</span><small>${a}/${n}</small></button>`; }).join("")}</div><div class="fin"><button class="btn" data-a="practica">${t("otraLetra")}</button></div></main>`;
  },
  ajustes() {
    return `<main class="hoja">${barra(t("ajustes"))}
    <section class="op"><h2>${t("idioma")}</h2>${idiomas("lang", S.lang)}</section><section class="op"><h2>${t("palEn")}</h2>${idiomas("pal", S.pal)}</section><section class="op"><h2>${t("ritmo")}</h2>${seg("ritmo", S.ritmo, ["facil", "normal", "rapido", "calma"].map(x => [x, t(x)]))}<p class="suave">${t("modo")[S.ritmo]}</p></section>${RE.ganados() >= 5 ? `<section class="op"><h2>${t("tizas")}</h2>${RE.tizas(Math.min(7, Math.floor(RE.ganados() / 5) + 1))}</section>` : ""}
    <section><button class="linea inter" role="switch" data-a="sonido" aria-checked="${!S.mudo}"><span>${t("sonido")}</span><i></i></button><button class="linea inter" role="switch" data-a="avisar" aria-checked="${!!S.avisa}"><span>${t("avisar")}</span><i></i></button>${ui.msg ? `<p>${ui.msg}</p>` : ""}</section>
    ${L().mias.length ? `<section><h2>${t("mias")}</h2>${L().mias.map((m, i) => `<div class="linea"><span><span class="mano" style="font-size:21px">${e(m.split(":")[1])}</span> <span class="chico">${cat(m.split(":")[0])}</span></span><button class="txt" data-a="quitar:${i}">${t("quitar")}</button></div>`).join("")}</section>` : ""}
    <p class="suave">${t("privado")}</p><button class="txt" data-a="borrar" style="color:var(--rosa);align-self:start">${ui.q ? t("seguro") : t("borrar")}</button><button class="txt" data-a="privacidad" style="align-self:start">${t("priv")}</button><p class="chico">${t("creditos")}: ${CREDITOS}</p></main>`;
  },
};
function fila(x, i) {
  const l = M(ui.l), pt = R.vale(x) ? R.puntos([x, { r: "" }]) : 0; let n = "";
  if (x.r === "casi") n = t("casi", `<b>${e(x.w)}</b>`);
  else if (x.r === "letra") n = x.w ? t("letra", `<b>${e(x.w)}</b>`, M(R.inicialDe(x.w))) : t("letraNo", l);
  else if (x.r === "corta") n = t(x.alfa ? "alfa" : "corta");
  else if (x.r === "duda" && x.ok) n = t("contada");
  else if (x.r === "duda" && x.rara) n = t("dudaRara");
  else if (x.r === "duda" && x.ok === undefined) n = x.en ? t("dudaEn", pl(x.en), pl(x.c)) : t("duda", pl(x.c));
  if (R.vale(x) && x.r !== "casi" && R.esChapina(x.w || x.t)) n = `<span class="marca">${t("chapina")}</span>`;
  if (x.ay && R.vale(x)) n = t("conAyuda");
  const ej = !R.vale(x) && x.ej && !x.s && !(x.r === "duda" && x.ok === undefined && !x.rara) ? `${n ? ". " : ""}${t("vacia")}: <span class="mano ej">${x.ej.map(e).join(", ")}</span>` : "";
  return `<div class="res" style="--i:${i}"><span class="cat">${cat(x.c)}</span><span class="pal mano ${R.vale(x) || (x.r === "duda" && x.ok === undefined) ? "" : x.t ? "no" : "vacia"}"><span>${e(x.t) || "–"}</span></span><span class="pto ${pt ? "" : "cero"}">${x.r === "duda" && x.ok === undefined && !x.rara ? "?" : pt ? "+" + pt : 0}</span>${n || ej ? `<span class="nota ${x.r === "casi" ? "casi" : ""}">${n}${ej}</span>` : ""}${x.s === undefined || (!x.s && ej) ? "" : `<span class="sena ${x.ig ? "ig" : ""}">${x.ig ? t("igual") : e(x.s) || "–"}</span>`}
  ${x.r === "duda" && x.ok === undefined && !x.rara ? `<div class="sino"><button class="si" data-a="vale:${i}">${t("si")}</button><button data-a="novale:${i}">${t("no")}</button></div>` : ""}</div>`;
}
// Tiza: Rough Notation (MIT). Cada trazo sale distinto, como a mano.
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches, raya = (q, x) => app.querySelectorAll(q).forEach((n, i) => annotate(n, { animate: !quieto && !ui.visto && !n.matches(".quieta"), iterations: 1, animationDuration: 420, ...x, ...(x.d ? { animationDelay: i * x.d } : {}) }).show());
const rayar = () => {
  raya(".letra:not(.hecha)", { type: "circle", color: "#F4F1E7", strokeWidth: 2.2, padding: ui.p === "ronda" || ui.p === "rel" || ui.p === "escribe" || ui.l && ui.p === "cuaderno" ? 0 : 5, iterations: 2 }); raya(".letra.hecha", { type: "circle", color: "#5D676B", strokeWidth: 2, padding: 5 });
  raya(".pal.no > span", { type: "strike-through", color: "#F0998D", strokeWidth: 2 }); raya(".marca", { type: "underline", color: "#F5D478", strokeWidth: 2, padding: 1, multiline: true });
};
// La portada juega sola: una letra enorme, una pregunta, un momento para pensarla y la seño escribe su respuesta.
// Las preguntas nunca son de las categorías de hoy, para no regalar palabras.
let turno = 0;
function portada() {
  const g = app.querySelector(".gran"), mio = ++turno; if (!g) return;
  const j = hoy(), n = (L().dias[j] || []).length, ls = R.letrasDe(j), hoyRel = R.relampagoDe(j), vistas = new Set(), espera = ms => new Promise(r => setTimeout(r, ms));
  const pregunta = (l, i) => { const cs = ["animal", "fruta", "comida", "ropa", "cocina", "oficio", "deporte", "planta", "cuerpo", "color", "cosa", "lugar"].filter(c => !R.catsDe(j, l, cuantas(i)).includes(c) && !(hoyRel.l === l && hoyRel.c === c) && !vistas.has(l + c)); for (const c of cs) { const w = R.ejemplos(c, l, [], Math.random, 4).find(x => x.length < 12 && (vistas.size || !R.esChapina(x))); if (w) { vistas.add(l + c); return { c, w }; } } };
  (async () => {
    for (let k = 0, antes; k < 9 && turno === mio; k++) {
      const i = n + k % (3 - n), l = ls[i], q = pregunta(l, i); if (!q) continue;
      if (antes !== l) { g.innerHTML = `${letra(l, "enorme")}<span class="preg"></span><span class="resp mano"></span>`; antes = l; app.querySelectorAll(".hoyl i").forEach((x, y) => x.classList.toggle("va", y === i)); raya(".enorme", { type: "circle", color: "#F5D478", strokeWidth: 4, padding: 2, iterations: 2, animationDuration: 700 }); }
      g.querySelector(".preg").textContent = t("retoYa", TX[S.lang].un[q.c], M(l)); const r = g.querySelector(".resp"); r.innerHTML = quieto ? `<b class="ya">${e(q.w)}</b>` : "<b></b>"; if (quieto) return;
      await espera(k ? 2300 : 2800); if (turno !== mio) return; r.innerHTML = `<b class="escribe" style="--n:${q.w.length}">${e(q.w)}</b>`;
      await espera(2600); if (turno !== mio) return; if (k < 8) { r.firstChild.className = "borra"; await espera(350); }
    }
  })();
}
const draw = () => { document.documentElement.lang = S.lang; app.innerHTML = P[ui.p](); rayar(); portada(); if (ui.p === "res") ui.visto = 1; };

// ---------- Juego
function ronda(l, cats, x) {
  ir("ronda", { l, cats, ...x, sn: x.modo === "dia" && !duelo ? R.seno(cats, l, L().nivel ?? R.NIVEL, L().paso ?? R.PASO, cats.length < 5 ? (L().cerr ? .12 : .3) : 0) : null, ay: {}, ops: {}, t0: performance.now() }); document.getElementById("f0")?.focus(); correr(R.TIEMPO[S.ritmo], basta); if (ui.sn) acompanar(ui); setTimeout(calentar, 50);
}
function correr(seg, fin) {
  clearInterval(reloj); if (!seg) return; const r = ui; r.ini = performance.now();
  const paso = () => { const q = Math.max(0, seg - (performance.now() - r.ini) / 1000), n = app.querySelector(".reloj"), b = app.querySelector(".barra i"); if (!n) return clearInterval(reloj); if (n.textContent !== "" + Math.ceil(q)) { n.textContent = Math.ceil(q); if (q <= 10 && q > 0) suena("tic"); } n.classList.toggle("poco", q <= 10); b.style.transform = `scaleX(${q / seg})`; b.classList.toggle("poco", q <= 10); if (!q) { clearInterval(reloj); fin(); } };
  reloj = setInterval(paso, 200); paso();
}
// La seño escribe al mismo tiempo. Si llena todo antes, dice basta. Con cinco palabras quedan diez segundos, como en el cuaderno; en fácil no se corta a nadie.
function acompanar(r) {
  r.sn.forEach((x, i) => setTimeout(() => { if (ui !== r) return; app.querySelectorAll(".seno u")[i]?.classList.add("si"); if (x.w) suena("lapiz"); if (i < r.sn.length - 1 || r.sn.some(y => !y.w) || !R.TIEMPO[S.ritmo]) return; const q = R.TIEMPO[S.ritmo] - (performance.now() - ui.ini) / 1000; const n = app.querySelector(".seno"); n.textContent = t("senoBasta"); n.classList.add("ya"); suena("basta"); if (r.cats.length === 5 && q > R.GRACIA) { ui.ini -= (q - R.GRACIA) * 1000; ui.apuro = 1; } }, x.en * 1000));
}
const guardarPal = (l, x) => R.vale(x) && x.t ? R.apuntar(L(), l, x.c, x.w || x.t) : null;
function basta(ya) {
  if (ui.p !== "ronda") return; if (!completo && ya !== 1) { const r = ui; clearInterval(reloj); return lleno().catch(() => {}).then(() => ui === r && basta(1)); } const ms = mias(); if (ui.sn) L().paso = R.pasoNuevo(L().paso, (performance.now() - ui.t0) / 1000);
  const f = ui.cats.map((c, i) => { const tx = document.getElementById("f" + i).value.trim(); const x = { c, t: tx, ...juzgar(c, ui.l, tx, ms) }; if (tx && ui.ay[i] === tx) x.ay = 1; if (!R.vale(x)) x.ej = R.ejemplos(c, ui.l, [tx]); if (ui.sn) x.s = ui.sn.find(y => y.c === c).w || ""; return x; }); marcarIguales(f);
  let nv = 0; for (const x of f) if (guardarPal(ui.l, x) === "casilla") nv++;
  document.activeElement?.blur(); const x = { l: ui.l, i: ui.i, ls: ui.ls, modo: ui.modo, j: ui.j, f, nv, mio: ui.mio, sn: ui.sn };
  if (x.modo === "dia") anotarDia(x); save(); ir("res", x); if (f.every(R.vale)) suena("bien");
}
const marcarIguales = f => f.forEach(x => { x.ig = !!x.s && R.vale(x) && norm(x.w || x.t) === norm(x.s); });
function anotarDia(x, otra) {
  marcarIguales(x.f);
  const reg = { f: x.f.map(({ c, t, r, w, ok, en, existe, s, ig, ay }) => ({ c, t, r, w, ok, en, existe, s, ig, ay })), p: R.puntos(x.f), nv: x.nv, ...(x.sn ? { sn: R.puntosSeno(x.f) } : {}) };
  if (duelo) { x.mio[x.i] = reg; if (x.j !== hoy()) return; }
  const d = L().dias[x.j] ||= []; if (d.length > x.i && duelo) return; d[x.i] = reg; if (d.length === 3) { R.jugoHoy(S, hoy()); programar(); }
  const viejos = Object.keys(L().dias).map(Number).filter(k => k < hoy() - 30); viejos.forEach(k => delete L().dias[k]);
}
function sigue() {
  const i = ui.i + 1; if (i < 3) return ronda(ui.ls[i], R.catsDe(ui.j, ui.ls[i], cuantas(i)), { modo: "dia", i, ls: ui.ls, j: ui.j, mio: ui.mio });
  if (duelo) return ir("duelo", { mio: ui.mio });
  const X = L(), rec = cerrarDia(X, ui.j); const s = R.semana(ui.j), sello = R.hechasSemana(X, ui.j).size === R.letras().length && !(X.sellos ||= []).includes(s); if (sello) { X.sellos.push(s); save(); } ir("dia", { j: ui.j, sello, rec });
}
function cerrarDia(X, j) { // una sola vez por día: gana o pierde contra la seño, y ella se ajusta a cada quien
  const d = X.dias[j]; if (!d || X.cerr === j) return; X.cerr = j; const yo = d.reduce((a, x) => a + x.p, 0), ella = d.every(x => x.sn !== undefined) ? d.reduce((a, x) => a + x.sn, 0) : null;
  const rec = X.mejor && yo > X.mejor; X.mejor = Math.max(X.mejor || 0, yo); if (ella !== null) { const w = R.semana(hoy()), m = X.sem?.w === w ? X.sem : X.sem = { w, v: 0, s: 0 }; if (yo > ella) { m.v++; X.gan = (X.gan || 0) + 1; } else if (ella > yo) m.s++; X.nivel = R.ajusta(X.nivel ?? R.NIVEL, yo - ella); } save(); return rec;
}
function empezarDia(j) { const d = duelo ? [] : L().dias[j] || [], ls = R.letrasDe(j), i = d.length; ronda(ls[i], R.catsDe(j, ls[i], cuantas(i)), { modo: "dia", i, ls, j, mio: [] }); }
function enviarRel(inp) {
  const tx = inp.value.trim(); if (!tx) return; if (!completo) return calentar(); const x = { c: ui.c, t: tx, ...juzgar(ui.c, ui.l, tx, mias()) }, n = norm(x.w || tx), av = app.querySelector(".aviso"); let m = "", ok = false;
  inp.value = "";
  if (ui.lista.some(y => norm(y.w || y.t) === n || norm(y.t) === norm(tx))) m = t("repetida");
  else if (x.r === "letra") m = x.w ? t("letra", x.w, M(R.inicialDe(x.w))) : t("letraNo", M(ui.l)); else if (x.r === "corta") m = t(x.alfa ? "alfa" : "corta");
  else { ui.lista.push(x); ok = R.vale(x); m = x.r === "casi" ? t("casi", x.w) : ok ? (R.esChapina(x.w || tx) ? t("chapina") : "✓") : x.rara ? t("dudaRara") : t("noEsta"); if (ok) guardarPal(ui.l, x); const s = document.createElement("span"); s.textContent = x.w || tx; if (!ok) s.className = "mal"; app.querySelector(".lista").prepend(s); app.querySelector(".cuenta").textContent = ui.lista.filter(R.vale).length + (L().rec ? " / " + L().rec : ""); }
  av.textContent = m; av.className = "aviso " + (ok ? "bien" : "mal"); 
}
function finRel() {
  const { l, c, lista } = ui; if (ui.dia) L().rh = hoy(); document.activeElement?.blur(); const n = lista.filter(R.vale).length, nuevo = n > L().rec; if (nuevo) L().rec = n; save();
  if (nuevo) suena("bien"); ir("relfin", { l, c, lista, nuevo, ej: R.ejemplos(c, l, lista.map(x => x.w || x.t), Math.random, 5) });
}
// Cuando no sale nada: tres palabras para escoger. Vale la mitad y no hay castigo por equivocarse.
function pista(i) {
  const r = ui, f = app.querySelectorAll(".fila")[i], o = r.ops[i] ||= R.opciones(r.cats[i], r.l, w => completo && !/nombre|apellido/.test(r.cats[i]) && /bien|casi/.test(juzgar(r.cats[i], r.l, w).r)), n = f.querySelector(".ops");
  f.querySelector("input").value = ""; f.classList.add("abierta"); n.hidden = false; n.innerHTML = o.map((x, k) => `<button class="mano" data-a="elige:${i}:${k}">${e(x.w[0].toUpperCase() + x.w.slice(1))}</button>`).join("");
}
function elige(i, k) {
  const r = ui, f = app.querySelectorAll(".fila")[i], x = r.ops[i][k]; if (!x.ok) { const b = f.querySelectorAll(".ops button")[k]; b.disabled = true; b.classList.add("mal"); return suena("tic"); }
  f.querySelector("input").value = r.ay[i] = x.w; f.classList.remove("abierta"); f.querySelector(".ops").hidden = true; suena("lapiz");
  const s = [...app.querySelectorAll(".fila:not(.abierta) input")].find(z => !z.value.trim()); s ? s.focus() : document.activeElement?.blur();
}
const A = {
  paso: () => ir("intro", { i: ui.i + 1 }), saltar: () => { S.visto = 1; save(); ir("inicio"); }, empezar: () => { S.visto = 1; save(); empezarDia(hoy()); },
  pista: i => pista(+i), elige: (i, k) => elige(+i, +k),
  privacidad: async () => { ir("privacidad"); const m = await import("./privacidad.js"); if (ui.p === "privacidad") { ui.html = m.cuerpo(S.lang); draw(); } },
  jugar: () => empezarDia(hoy()), seguir: () => empezarDia(hoy()), inicio: () => ir("inicio"), verdia: () => ir("dia"), recuperar: j => empezarDia(+j), basta, sig: sigue, ajustes: () => ir("ajustes"),
  cuaderno: () => ir("cuaderno"), pag: l => ir("cuaderno", { l }), practica: l => { const p = R.practica(L(), Math.random, l || undefined, R.CUANTAS[S.ritmo]); ronda(p.l, p.cats, { modo: "libre" }); },
  rel: () => { const q = relHoy(), r = q || R.relampago(Math.random, ui.l + ui.c); ir("rel", { ...r, lista: [], dia: !!q }); document.getElementById("f0").focus(); correr(60, finRel); setTimeout(calentar, 50); },
  salir: () => { if (duelo) duelo = null; ir("inicio"); },
  vale: i => { const p = ui.p, x = (ui.f || ui.lista)[i]; x.ok = true; const k = x.c + ":" + norm(x.t); if (!L().mias.includes(k)) L().mias.push(k); if (guardarPal(ui.l, x) === "casilla") ui.nv++; if (p === "res" && ui.modo === "dia") anotarDia(ui, 1); if (p === "relfin") { const n = ui.lista.filter(R.vale).length; if (n > L().rec) { L().rec = n; ui.nuevo = true; } } save(); draw(); },
  novale: i => { const x = (ui.f || ui.lista)[i]; x.ok = false; draw(); },
  aceptar: () => empezarDia(duelo.j), noreto: () => { duelo = null; history.replaceState(null, "", location.pathname); ir("inicio"); },
  retar() {
    if (!S.nom && !ui.pide) { ui.pide = 1; draw(); document.getElementById("nom").focus(); return; }
    const n = document.getElementById("nom"); if (n) S.nom = n.value.trim().slice(0, 16); if (!S.nom) return n.focus(); save();
    const j = hoy(), d = L().dias[j], ls = R.letrasDe(j), txt = `${t("retoTxt", d.reduce((a, x) => a + x.p, 0), juntas(ls))} ${WEB}#r=${R.empacar(j, S.nom, d)}`; ui.pide = 0;
    globalThis.__reto = txt; draw(); const C = S.lang === "ko" && (plug("Share") || (navigator.share && { share: x => navigator.share(x) })); // en Corea casi nadie usa WhatsApp: se abre el menú de compartir
    C ? C.share({ text: txt }).catch(() => {}) : open("https://wa.me/?text=" + encodeURIComponent(txt), "_blank");
  },
  async pon(k, v) { if (k !== "ritmo") await usar(v, 1); S[k] = v; if (k === "lang") S.pal = v; if (!["ajustes", "inicio", "intro"].includes(ui.p)) ui = { p: "inicio" }; save(); programar(); draw(); },
  sonido: () => { S.mudo = S.mudo ? 0 : 1; save(); draw(); },
  quitar: i => { L().mias.splice(i, 1); save(); draw(); },
  borrar() { if (!ui.q) { ui.q = 1; return draw(); } plug("LocalNotifications")?.cancel({ notifications: IDS }); S = { lang: S.lang, pal: S.pal, ritmo: S.ritmo, mudo: S.mudo, v: 2, visto: 1, l: {}, primero: hoy() }; document.documentElement.style.removeProperty("--mia"); save(); ir("inicio"); },
  async avisar() {
    const N = plug("LocalNotifications"); if (!N) { ui.msg = t("avisoWeb"); return draw(); }
    if (S.avisa) { S.avisa = 0; await N.cancel({ notifications: IDS }); ui.msg = ""; } else { const p = await N.requestPermissions(); S.avisa = p.display === "granted" ? 1 : 0; ui.msg = S.avisa ? t("avisoOn") : t("avisoNo"); await programar(); }
    save(); draw();
  },
};
const RE = recreo({ t, e, M, letra, ico, ir, draw: () => draw(), save, suena, L, S: new Proxy({}, { get: (_, k) => S[k], set: (_, k, v) => (S[k] = v, true) }), ui: () => ui, app, lim: () => R.TIEMPO[S.ritmo] > 0, cat, pl, guardar: (l, x) => guardarPal(l, x), correr, para: () => clearInterval(reloj), chapina: R.esChapina });
Object.assign(P, RE.P); Object.assign(A, RE.A);
// Un aviso al día a las 6, solo si la persona lo pidió y ese día no ha jugado. Se renueva cada vez que abre la app.
const IDS = Array.from({ length: 14 }, (_, i) => ({ id: i + 1 }));
async function programar() {
  const N = plug("LocalNotifications"); if (!N || !S.avisa) return; await N.cancel({ notifications: IDS }).catch(() => {});
  const j = hoy(), a = new Date(), ns = []; for (let i = (L().dias[j]?.length === 3 || a.getHours() >= 18) ? 1 : 0; i < 14; i++) ns.push({ id: i + 1, title: t("avisoT"), body: t("avisoB", juntas(R.letrasDe(j + i))), isExactNotification: false, schedule: { at: new Date(a.getFullYear(), a.getMonth(), a.getDate() + i, 18) } });
  await N.schedule({ notifications: ns }).catch(() => {});
}
app.addEventListener("click", ev => { const b = ev.target.closest("[data-a]"); if (!b) return; const [a, ...x] = b.dataset.a.split(":"); A[a](...x); });
app.addEventListener("pointerdown", ev => { if (ev.target.closest(".pista, .ops, .ayudaD")) ev.preventDefault(); }); // que no se esconda el teclado
app.addEventListener("keydown", ev => {
  if (ev.key !== "Enter" || ev.isComposing || !ev.target.matches("input")) return; ev.preventDefault();
  if (ui.p === "escribe") return RE.escribeD(ev.target); if (ui.p === "grupo") return ev.target.blur(); if (ui.p === "rel") return enviarRel(ev.target); if (ui.p === "dia") return A.retar(); if (ui.p !== "ronda") return;
  const fs = [...app.querySelectorAll(".fila input")], i = +ev.target.dataset.i, s = [...fs.slice(i + 1), ...fs.slice(0, i)].filter(x => !x.value.trim()), z = s.find(x => !x.closest(".abierta")); z ? z.focus() : s.length ? ev.target.blur() : basta();
});
// Botón Atrás de Android: vuelve al inicio y solo sale desde ahí.
plug("App")?.addListener("backButton", () => { if (ui.p === "inicio" || ui.p === "intro") plug("App").exitApp(); else if (ui.p === "privacidad") A.ajustes(); else if (ui.p === "toques" || ui.p === "escribe") A.recreo(); else if (/G$/.test(ui.p)) A.grupo(); else A.salir(); });
const medir = () => document.documentElement.style.setProperty("--alto", (visualViewport?.height || innerHeight) + "px"); visualViewport?.addEventListener("resize", medir); addEventListener("resize", medir); medir();
document.addEventListener("visibilitychange", () => { if (!document.hidden && ui.p === "inicio") draw(); });
const rh = location.hash.match(/^#r=([\w-]+)$/)?.[1], ri = rh && R.idiomaReto(rh);
if (ri) { S.pal = ri; await usar(ri, 1); duelo = R.abrir(rh); } await usar(S.pal, 1); save(); ir(duelo ? "reto" : S.visto || Object.keys(S.l).some(k => Object.keys(S.l[k].dias).length) ? "inicio" : "intro", { i: 0 }); programar();
if ("serviceWorker" in navigator && !globalThis.Capacitor?.isNativePlatform?.() && location.protocol === "https:") navigator.serviceWorker.register("sw.js");
