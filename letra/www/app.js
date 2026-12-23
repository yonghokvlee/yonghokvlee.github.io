import { TX, CREDITOS } from "./textos.js"; import { usar, juzgar, norm, calentar } from "./juez.js"; import * as R from "./reglas.js";
const CLAVE = "letra.v1", WEB = "https://yonghokvlee.github.io/letra/www/", app = document.getElementById("app");
const IDI = { es: "Español", en: "English", ko: "한국어" };
const plug = n => globalThis.Capacitor?.isNativePlatform?.() ? globalThis.capacitorExports.registerPlugin(n) : null;
let S = {}; try { S = JSON.parse(localStorage[CLAVE] || "{}") || {}; } catch { S = {}; }
if (!TX[S.lang]) S.lang = (navigator.language || "es").slice(0, 2) in TX ? navigator.language.slice(0, 2) : "es";
if (!TX[S.pal]) S.pal = S.lang; S.ritmo = S.ritmo in R.TIEMPO ? S.ritmo : "normal"; S.l ||= {}; S.primero ||= R.dia();
const save = () => { try { localStorage[CLAVE] = JSON.stringify(S); } catch {} };
const L = () => S.l[S.pal] ||= { cua: {}, mias: [], dias: {}, rec: 0 }; // progreso por idioma de palabras
const t = (k, ...a) => { const v = TX[S.lang][k]; return typeof v === "function" ? v(...a) : v; }, cat = c => TX[S.lang].cats[c], pl = c => TX[S.lang].pl[c];
const e = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), M = l => l.toUpperCase();
const TRAZOS = ["M50 6C20 5 5 26 7 52c2 28 20 43 46 42 27-1 42-21 40-47C91 19 72 5 44 9", "M56 5C26 3 6 22 6 50c0 27 17 45 44 45 28 0 46-18 45-45C94 24 78 8 52 7c-6 0-11 1-15 3", "M45 7C18 11 4 30 7 56c3 25 22 40 48 38 27-3 41-22 39-48C92 21 71 4 41 7"];
const letra = (l, x = "") => `<span class="letra ${x}" aria-label="${M(l)}"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="${TRAZOS[l.charCodeAt(0) % 3]}"/></svg>${e(M(l))}</span>`;
const ICO = { ajustes: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>', atras: '<path d="M15 5l-7 7 7 7"/>', cerrar: '<path d="M6 6l12 12M18 6L6 18"/>' };
const ico = (n, a, d) => `<button class="ico" data-a="${a}" aria-label="${e(d)}"><svg viewBox="0 0 24 24">${ICO[n]}</svg></button>`;
let ui = { p: "inicio" }, reloj = 0, duelo = null;
const hoy = () => R.dia(), mias = () => new Set(L().mias);
const juntas = ls => ls.map(M).join(", ");
const relHoy = () => L().rh !== hoy() && R.relampagoDe(hoy()); // el relámpago del día, si falta
const linRel = () => { const q = relHoy(); return `<button data-a="rel"><b>${t("relampago")}</b><span>${q ? t("relDe", cat(q.c), M(q.l)) : L().rec ? t("relRec", L().rec) : t("relDesc")}</span></button>`; };
const barra = (h, a = "inicio", x = "") => `<div class="arriba cen">${ico("atras", a, t("hoy"))}<h1>${h}</h1><span class="der">${x}</span></div>`;
const ir = (p, x = {}) => { clearInterval(reloj); ui = { p, ...x }; draw(); scrollTo(0, 0); };

// ---------- Pantallas
const P = {
  inicio() {
    const j = hoy(), d = L().dias[j] || [], ls = R.letrasDe(j), n = d.length, fin = n >= 3, r = R.rachaViva(S, j), pend = fin ? R.pendientes(L(), j) : null, sem = R.hechasSemana(L(), j), nuevo = !n && !Object.keys(L().cua).length;
    return `<main class="hoja"><div class="arriba"><h1>${e(t("app"))}</h1>${ico("ajustes", "ajustes", t("ajustes"))}</div>
    <section class="hoy"><p class="suave">${S.racha?.uso === j ? t("rachaPerdon") : r ? t("racha", r) : t("letrasHoy")}</p><div class="tres">${ls.map((l, i) => `<div>${letra(l, i < n ? "hecha quieta" : "")}<small>${i < n ? d[i].p : ""}</small></div>`).join("")}</div>${nuevo ? `<p>${t("lema")}</p>` : ""}</section>
    ${pend ? `<button class="btn" data-a="recuperar:${pend.j}">${t("recuperar", juntas(pend.ls))}</button>` : `<button class="btn" data-a="${fin ? "verdia" : "jugar"}">${fin ? t("verTotal") : n ? t("seguir") : t("jugar")}</button>`}
    <nav class="lineas">${linRel()}<button data-a="cuaderno"><b>${t("cuaderno")}</b><span>${t("cuaDesc", R.llenas(L()), R.casillas().length)}</span></button></nav>
    <section class="fin"><p class="suave">${t("semana")}</p><div class="abc">${R.letras().map(l => `<i class="${sem.has(l) ? "si" : ls.includes(l) ? "hoy" : ""}">${M(l)}</i>`).join("")}</div></section></main>`;
  },
  ronda() {
    const seg = R.TIEMPO[S.ritmo];
    return `<main class="hoja ronda"><div class="cab">${letra(ui.l, "ch")}<div class="q"><b>${ui.modo === "dia" ? `${ui.i + 1} / 3` : t("con", M(ui.l))}</b></div><span class="reloj" role="timer">${seg ? seg : ""}</span>${ico("cerrar", "salir", t("salir"))}</div>
    <div class="barra">${seg ? "<i></i>" : ""}</div><div class="filas">${ui.cats.map((c, i) => `<div class="fila"><label for="f${i}">${cat(c)}</label><input id="f${i}" data-i="${i}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="40" enterkeyhint="${i < ui.cats.length - 1 ? "next" : "done"}" placeholder="${M(ui.l)}…"></div>`).join("")}</div>
    <button class="btn rojo" data-a="basta">${t("basta")}</button></main>`;
  },
  res() {
    const f = ui.f, p = R.puntos(f);
    return `<main class="hoja"><div class="suma">${letra(ui.l, "quieta")}<div class="total"><span class="n">${p}</span> <span class="suave">${t("pts")}</span>${f.every(R.vale) ? `<br><span class="marca">${t("llena")}</span>` : ""}</div></div>
    <section class="${ui.visto ? "" : "recien"}">${f.map((x, i) => fila(x, i)).join("")}</section>
    <div class="fin">${ui.modo === "dia" ? `<button class="btn" data-a="sig">${ui.i < 2 ? t("sig", M(ui.ls[ui.i + 1])) : t("verTotal")}</button>` : `<button class="btn" data-a="practica">${t("otraLetra")}</button><button class="txt" data-a="cuaderno">${t("cuaderno")}</button>`}</div></main>`;
  },
  dia() {
    const j = ui.j ?? hoy(), d = L().dias[j] || [], tot = d.reduce((a, x) => a + x.p, 0), nv = d.reduce((a, x) => a + (x.nv || 0), 0), ls = R.letrasDe(j), r = R.rachaViva(S, hoy());
    const q = j === hoy() && relHoy(), c = ls.map(l => [l, R.huecos(L(), l).length]).filter(x => x[1]).sort((a, b) => a[1] - b[1])[0]; // la página más cerca de completarse
    return `<main class="hoja">${barra(t("finDia"))}
    <div class="total"><span class="n">${tot}</span> <span class="suave">${t("pts")}</span></div>
    <div class="tres">${ls.map((l, i) => `<div>${letra(l, "hecha quieta ch")}<small>${d[i]?.p ?? ""}</small></div>`).join("")}</div>
    ${ui.sello ? `<p><span class="marca">${t("sello")}</span></p>` : ""}<div class="datos">${r ? `<p>${t("racha", r)}</p>` : ""}${nv ? `<p>${t("nuevas", nv)}</p>` : ""}<p>${t("manana", juntas(R.letrasDe(hoy() + 1)))}</p></div>
    ${plug("LocalNotifications") && !S.avisa ? `<button class="linea inter" role="switch" data-a="avisar" aria-checked="false"><span>${t("avisar")}</span><i></i></button>` : ui.msg ? `<p>${ui.msg}</p>` : ""}
    ${ui.pide ? `<label class="op">${t("tuNombre")}<input class="campo" id="nom" maxlength="16" value="${e(S.nom || "")}"></label>` : ""}
    <div class="fin">${q ? `<button class="btn" data-a="rel">${t("relampago")}: ${t("relDe", cat(q.c), M(q.l))}</button><button class="txt" data-a="retar">${t("retar")}</button>` : j === hoy() ? `<button class="btn" data-a="retar">${t("retar")}</button>` : ""}<nav class="lineas">${c ? `<button data-a="practica:${c[0]}"><b>${t("practicar", M(c[0]))}</b><span>${t("faltan", c[1])}</span></button>` : ""}${q ? "" : linRel()}</nav></div></main>`;
  },
  reto() {
    return `<main class="hoja"><div class="arriba"><h1>${e(t("reto", duelo.nom))}</h1></div><div class="tres">${R.letrasDe(duelo.j).map(l => `<div>${letra(l)}</div>`).join("")}</div><p>${t("retoDesc", juntas(R.letrasDe(duelo.j)))}</p><p class="suave">${t("lema")}</p><div class="fin"><button class="btn" data-a="aceptar">${t("jugar")}</button><button class="txt" data-a="noreto">${t("salir")}</button></div></main>`;
  },
  duelo() {
    const ls = R.letrasDe(duelo.j), yo = ui.mio, otro = duelo.rs.map((f, i) => { const cs = R.catsDe(duelo.j, ls[i]); return f.map((w, k) => { const x = { t: w, ...juzgar(cs[k], ls[i], w) }; if (x.r === "duda" && !x.rara) x.ok = true; return x; }); }); // se vuelve a juzgar: el enlace no trae puntos
    const a = yo.reduce((s, x) => s + R.puntos(x.f), 0), b = otro.reduce((s, f) => s + R.puntos(f), 0);
    return `<main class="hoja"><h1>${a > b ? t("ganaste") : a < b ? e(t("perdiste", duelo.nom)) : t("empate")}</h1><table class="duelo"><tr><th>${t("tu")}: ${a}</th><th>${e(duelo.nom)}: ${b}</th></tr>${ls.map((l, i) => R.catsDe(duelo.j, l).map((c, k) => `<tr><td class="c" colspan="2">${M(l)} · ${cat(c)}</td></tr><tr><td class="mano">${R.vale(yo[i].f[k]) ? e(yo[i].f[k].w || yo[i].f[k].t) : "–"}</td><td class="mano">${R.vale(otro[i][k]) ? e(otro[i][k].w || otro[i][k].t) : "–"}</td></tr>`).join("")).join("")}</table><div class="fin"><button class="btn" data-a="noreto">${t("listo")}</button></div></main>`;
  },
  rel() {
    return `<main class="hoja ronda"><div class="cab">${letra(ui.l, "ch")}<div class="q"><b>${cat(ui.c)}</b> <span class="cuenta">0${L().rec ? " / " + L().rec : ""}</span></div><span class="reloj">60</span>${ico("cerrar", "salir", t("salir"))}</div><div class="barra"><i></i></div><div class="lista mano" aria-live="polite"></div><p class="aviso">${t("relSube")}</p><div class="unica"><input id="f0" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="40" enterkeyhint="send" placeholder="${M(ui.l)}…" aria-label="${cat(ui.c)}"></div></main>`;
  },
  relfin() {
    const b = ui.lista.filter(R.vale), dudas = ui.lista.map((x, i) => [x, i]).filter(([x]) => x.r === "duda" && x.ok === undefined && !x.rara);
    return `<main class="hoja"><div class="suma">${letra(ui.l, "quieta")}<div class="total"><span class="n">${b.length}</span> <span class="suave">${cat(ui.c)}</span><br>${ui.nuevo ? `<span class="marca">${t("relNuevo")}</span>` : L().rec > b.length ? t("casiRec", L().rec - b.length) : t("relRec", L().rec)}</div></div>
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
    const seg = (k, v, ops) => `<div class="seg" role="group">${ops.map(([x, n]) => `<button data-a="pon:${k}:${x}" aria-pressed="${v === x}">${n}</button>`).join("")}</div>`, I = Object.entries(IDI);
    return `<main class="hoja">${barra(t("ajustes"))}
    <section class="op"><h2>${t("idioma")}</h2>${seg("lang", S.lang, I)}</section><section class="op"><h2>${t("palEn")}</h2>${seg("pal", S.pal, I)}</section><section class="op"><h2>${t("ritmo")}</h2>${seg("ritmo", S.ritmo, ["normal", "rapido", "calma"].map(x => [x, t(x)]))}</section>
    <section class="op"><button class="linea inter" role="switch" data-a="avisar" aria-checked="${!!S.avisa}"><span>${t("avisar")}</span><i></i></button>${ui.msg ? `<p>${ui.msg}</p>` : ""}</section>
    ${L().mias.length ? `<section><h2>${t("mias")}</h2>${L().mias.map((m, i) => `<div class="linea"><span><span class="mano" style="font-size:21px">${e(m.split(":")[1])}</span> <span class="chico">${cat(m.split(":")[0])}</span></span><button class="txt" data-a="quitar:${i}">${t("quitar")}</button></div>`).join("")}</section>` : ""}
    <p class="suave">${t("privado")}</p><button class="txt" data-a="borrar" style="color:var(--rojo);align-self:start">${ui.q ? t("seguro") : t("borrar")}</button><p class="chico">${t("creditos")}: ${CREDITOS}</p></main>`;
  },
};
function fila(x, i) {
  const l = M(ui.l), pt = R.vale(x) ? R.puntos([x, { r: "" }]) : 0; let n = "";
  if (x.r === "casi") n = t("casi", `<b>${e(x.w)}</b>`);
  else if (x.r === "letra") n = x.w ? t("letra", `<b>${e(x.w)}</b>`, M(R.inicialDe(x.w))) : t("letraNo", l);
  else if (x.r === "corta") n = t("corta");
  else if (x.r === "duda" && x.ok) n = t("contada");
  else if (x.r === "duda" && x.rara) n = t("dudaRara");
  else if (x.r === "duda" && x.ok === undefined) n = x.en ? t("dudaEn", pl(x.en), pl(x.c)) : t("duda", pl(x.c));
  if (R.vale(x) && x.r !== "casi" && R.esChapina(x.w || x.t)) n = `<span class="marca">${t("chapina")}</span>`;
  const ej = !R.vale(x) && x.ej && !(x.r === "duda" && x.ok === undefined && !x.rara) ? `${n ? ". " : ""}${t("vacia")}: <span class="mano">${x.ej.map(e).join(", ")}</span>` : "";
  return `<div class="res" style="--i:${i}"><span class="cat">${cat(x.c)}</span><span class="pal mano ${R.vale(x) || (x.r === "duda" && x.ok === undefined) ? "" : x.t ? "no" : "vacia"}">${e(x.t) || "–"}</span><span class="pto ${pt ? "" : "cero"}">${x.r === "duda" && x.ok === undefined && !x.rara ? "?" : pt ? "+" + pt : 0}</span>${n || ej ? `<span class="nota">${n}${ej}</span>` : ""}
  ${x.r === "duda" && x.ok === undefined && !x.rara ? `<div class="sino"><button class="si" data-a="vale:${i}">${t("si")}</button><button data-a="novale:${i}">${t("no")}</button></div>` : ""}</div>`;
}
const draw = () => { document.documentElement.lang = S.lang; app.innerHTML = P[ui.p](); if (ui.p === "res") ui.visto = 1; };

// ---------- Juego
function ronda(l, cats, x) {
  ir("ronda", { l, cats, ...x }); document.getElementById("f0")?.focus(); correr(R.TIEMPO[S.ritmo], basta); setTimeout(calentar, 50);
}
function correr(seg, fin) {
  clearInterval(reloj); if (!seg) return; const ini = performance.now(); ui.ini = ini;
  const paso = () => { const q = Math.max(0, seg - (performance.now() - ini) / 1000), n = app.querySelector(".reloj"), b = app.querySelector(".barra i"); if (!n) return clearInterval(reloj); n.textContent = Math.ceil(q); n.classList.toggle("poco", q <= 10); b.style.transform = `scaleX(${q / seg})`; b.classList.toggle("poco", q <= 10); if (!q) { clearInterval(reloj); fin(); } };
  reloj = setInterval(paso, 200); paso();
}
const guardarPal = (l, x) => R.vale(x) && x.t ? R.apuntar(L(), l, x.c, x.w || x.t) : null;
function basta() {
  if (ui.p !== "ronda") return; const ms = mias();
  const f = ui.cats.map((c, i) => { const tx = document.getElementById("f" + i).value.trim(); const x = { c, t: tx, ...juzgar(c, ui.l, tx, ms) }; if (!R.vale(x)) x.ej = R.ejemplos(c, ui.l, [tx]); return x; });
  let nv = 0; for (const x of f) if (guardarPal(ui.l, x) === "casilla") nv++;
  document.activeElement?.blur(); const x = { l: ui.l, i: ui.i, ls: ui.ls, modo: ui.modo, j: ui.j, f, nv, mio: ui.mio };
  if (x.modo === "dia") anotarDia(x); save(); ir("res", x);
}
function anotarDia(x) {
  const reg = { f: x.f.map(({ c, t, r, w, ok, en, existe }) => ({ c, t, r, w, ok, en, existe })), p: R.puntos(x.f), nv: x.nv };
  if (duelo) { x.mio[x.i] = reg; if (x.j !== hoy()) return; }
  const d = L().dias[x.j] ||= []; if (d.length > x.i && duelo) return; d[x.i] = reg; if (d.length === 3) { R.jugoHoy(S, hoy()); programar(); }
  const viejos = Object.keys(L().dias).map(Number).filter(k => k < hoy() - 30); viejos.forEach(k => delete L().dias[k]);
}
function sigue() {
  const i = ui.i + 1; if (i < 3) return ronda(ui.ls[i], R.catsDe(ui.j, ui.ls[i]), { modo: "dia", i, ls: ui.ls, j: ui.j, mio: ui.mio });
  if (duelo) return ir("duelo", { mio: ui.mio });
  const s = R.semana(ui.j), X = L(), sello = R.hechasSemana(X, ui.j).size === R.letras().length && !(X.sellos ||= []).includes(s); if (sello) { X.sellos.push(s); save(); } ir("dia", { j: ui.j, sello });
}
function empezarDia(j) { const d = duelo ? [] : L().dias[j] || [], ls = R.letrasDe(j), i = d.length; ronda(ls[i], R.catsDe(j, ls[i]), { modo: "dia", i, ls, j, mio: [] }); }
function enviarRel(inp) {
  const tx = inp.value.trim(); if (!tx) return; const x = { c: ui.c, t: tx, ...juzgar(ui.c, ui.l, tx, mias()) }, n = norm(x.w || tx), av = app.querySelector(".aviso"); let m = "", ok = false;
  inp.value = "";
  if (ui.lista.some(y => norm(y.w || y.t) === n || norm(y.t) === norm(tx))) m = t("repetida");
  else if (x.r === "letra") m = x.w ? t("letra", x.w, M(R.inicialDe(x.w))) : t("letraNo", M(ui.l)); else if (x.r === "corta") m = t("corta");
  else { ui.lista.push(x); ok = R.vale(x); m = x.r === "casi" ? t("casi", x.w) : ok ? (R.esChapina(x.w || tx) ? t("chapina") : "✓") : x.rara ? t("dudaRara") : t("noEsta"); if (ok) guardarPal(ui.l, x); const s = document.createElement("span"); s.textContent = x.w || tx; if (!ok) s.className = "mal"; app.querySelector(".lista").prepend(s); app.querySelector(".cuenta").textContent = ui.lista.filter(R.vale).length + (L().rec ? " / " + L().rec : ""); }
  av.textContent = m; av.className = "aviso " + (ok ? "bien" : "mal"); 
}
function finRel() {
  const { l, c, lista } = ui; if (ui.dia) L().rh = hoy(); document.activeElement?.blur(); const n = lista.filter(R.vale).length, nuevo = n > L().rec; if (nuevo) L().rec = n; save();
  ir("relfin", { l, c, lista, nuevo, ej: R.ejemplos(c, l, lista.map(x => x.w || x.t), Math.random, 5) });
}
const A = {
  jugar: () => empezarDia(hoy()), seguir: () => empezarDia(hoy()), inicio: () => ir("inicio"), verdia: () => ir("dia"), recuperar: j => empezarDia(+j), basta, sig: sigue, ajustes: () => ir("ajustes"),
  cuaderno: () => ir("cuaderno"), pag: l => ir("cuaderno", { l }), practica: l => { const p = R.practica(L(), Math.random, l || undefined); ronda(p.l, p.cats, { modo: "libre" }); },
  rel: () => { const q = relHoy(), r = q || R.relampago(Math.random, ui.l + ui.c); ir("rel", { ...r, lista: [], dia: !!q }); document.getElementById("f0").focus(); correr(60, finRel); setTimeout(calentar, 50); },
  salir: () => { if (duelo) duelo = null; ir("inicio"); },
  vale: i => { const p = ui.p, x = (ui.f || ui.lista)[i]; x.ok = true; const k = x.c + ":" + norm(x.t); if (!L().mias.includes(k)) L().mias.push(k); if (guardarPal(ui.l, x) === "casilla") ui.nv++; if (p === "res" && ui.modo === "dia") anotarDia(ui); if (p === "relfin") { const n = ui.lista.filter(R.vale).length; if (n > L().rec) { L().rec = n; ui.nuevo = true; } } save(); draw(); },
  novale: i => { const x = (ui.f || ui.lista)[i]; x.ok = false; draw(); },
  aceptar: () => empezarDia(duelo.j), noreto: () => { duelo = null; history.replaceState(null, "", location.pathname); ir("inicio"); },
  retar() {
    if (!S.nom && !ui.pide) { ui.pide = 1; draw(); document.getElementById("nom").focus(); return; }
    const n = document.getElementById("nom"); if (n) S.nom = n.value.trim().slice(0, 16); if (!S.nom) return n.focus(); save();
    const j = hoy(), d = L().dias[j], ls = R.letrasDe(j), txt = `${t("retoTxt", d.reduce((a, x) => a + x.p, 0), juntas(ls))} ${WEB}#r=${R.empacar(j, S.nom, d)}`; ui.pide = 0;
    globalThis.__reto = txt; draw(); const C = S.lang === "ko" && (plug("Share") || (navigator.share && { share: x => navigator.share(x) })); // en Corea casi nadie usa WhatsApp: se abre el menú de compartir
    C ? C.share({ text: txt }).catch(() => {}) : open("https://wa.me/?text=" + encodeURIComponent(txt), "_blank");
  },
  async pon(k, v) { S[k] = v; if (k === "lang") S.pal = v; await usar(S.pal); save(); programar(); draw(); },
  quitar: i => { L().mias.splice(i, 1); save(); draw(); },
  borrar() { if (!ui.q) { ui.q = 1; return draw(); } plug("LocalNotifications")?.cancel({ notifications: IDS }); S = { lang: S.lang, pal: S.pal, ritmo: S.ritmo, l: {}, primero: hoy() }; save(); ir("inicio"); },
  async avisar() {
    const N = plug("LocalNotifications"); if (!N) { ui.msg = t("avisoWeb"); return draw(); }
    if (S.avisa) { S.avisa = 0; await N.cancel({ notifications: IDS }); ui.msg = ""; } else { const p = await N.requestPermissions(); S.avisa = p.display === "granted" ? 1 : 0; ui.msg = S.avisa ? t("avisoOn") : t("avisoNo"); await programar(); }
    save(); draw();
  },
};
// Un aviso al día a las 6, solo si la persona lo pidió y ese día no ha jugado. Se renueva cada vez que abre la app.
const IDS = Array.from({ length: 14 }, (_, i) => ({ id: i + 1 }));
async function programar() {
  const N = plug("LocalNotifications"); if (!N || !S.avisa) return; await N.cancel({ notifications: IDS }).catch(() => {});
  const j = hoy(), a = new Date(), ns = []; for (let i = (L().dias[j]?.length === 3 || a.getHours() >= 18) ? 1 : 0; i < 14; i++) ns.push({ id: i + 1, title: t("avisoT"), body: t("avisoB", juntas(R.letrasDe(j + i))), schedule: { at: new Date(a.getFullYear(), a.getMonth(), a.getDate() + i, 18) } });
  await N.schedule({ notifications: ns }).catch(() => {});
}
app.addEventListener("click", ev => { const b = ev.target.closest("[data-a]"); if (!b) return; const [a, ...x] = b.dataset.a.split(":"); A[a](...x); });
app.addEventListener("keydown", ev => {
  if (ev.key !== "Enter" || ev.isComposing || !ev.target.matches("input")) return; ev.preventDefault();
  if (ui.p === "rel") return enviarRel(ev.target); if (ui.p === "dia") return A.retar(); if (ui.p !== "ronda") return;
  const fs = [...app.querySelectorAll(".fila input")], i = +ev.target.dataset.i, s = [...fs.slice(i + 1), ...fs.slice(0, i)].find(x => !x.value.trim()); s ? s.focus() : basta();
});
// Botón Atrás de Android: vuelve al inicio y solo sale desde ahí.
plug("App")?.addListener("backButton", () => { if (ui.p === "inicio") plug("App").exitApp(); else A.salir(); });
const medir = () => document.documentElement.style.setProperty("--alto", (visualViewport?.height || innerHeight) + "px"); visualViewport?.addEventListener("resize", medir); addEventListener("resize", medir); medir();
document.addEventListener("visibilitychange", () => { if (!document.hidden && ui.p === "inicio") draw(); });
const rh = location.hash.match(/^#r=([\w-]+)$/)?.[1], ri = rh && R.idiomaReto(rh);
if (ri) { S.pal = ri; await usar(ri); duelo = R.abrir(rh); } await usar(S.pal); save(); ir(duelo ? "reto" : "inicio"); programar();
if ("serviceWorker" in navigator && !globalThis.Capacitor?.isNativePlatform?.() && location.protocol === "https:") navigator.serviceWorker.register("sw.js");
