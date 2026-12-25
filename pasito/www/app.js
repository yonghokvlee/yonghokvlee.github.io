import { ESCENAS, BRAVO, CALMA, HABLA, cuarto } from "./escenas.js";
import { pincel, dibuja, esNina, sala, FONDO } from "./escena.js";
import { POR } from "./juegos.js";
import { orden, modo, domina, apto, continua, cuesta, racha, PRIMERO, AREAS } from "./motor.js";
import { mk, ella, LENGUAS, MAT, CENTROS, ALERTAS } from "./textos.js";
import { INDICE } from "./voz/indice.js";
import * as So from "./sonido.js";
import { ico } from "./iconos.js";
import { VAC_SRC, BROTE, vacPlan } from "./vacunas.js";

const CLAVE = "pasito.2", raiz = document.getElementById("app"), DEMO = !!globalThis.PASITO_DEMO;
const nuevo = () => ({ lang: LENGUAS.find(l => navigator.language?.startsWith(l)) || "es", h: null, nombre: "", n: 1, log: [], birth: null, vac: [], otros: [], mudo: false });
let S = nuevo();
// Lo guardado puede venir de otra versión o dañado: se arregla la forma y no se pierde ningún registro.
const sana = k => { if (!Array.isArray(k.log)) k.log = []; k.log = k.log.filter(e => e && typeof e.id === "string" && e.d > 0 && e.d < 1e5 && e.r >= 0 && e.r <= 3); if (!/^\d{4}-\d\d-\d\d$/.test(k.birth || "")) k.birth = null; if (!Array.isArray(k.vac)) k.vac = []; if (k.h && typeof k.h === "object") k.h = { habla: 1, prio: null, ...k.h, flags: k.h.flags || {} }; else k.h = null; k.nombre = String(k.nombre || ""); k.n ||= 1; return k; };
const lee = () => { try { S = { ...nuevo(), ...JSON.parse(localStorage.getItem(CLAVE) || "{}") }; } catch {} if (!LENGUAS.includes(S.lang)) S.lang = "es"; S.otros = (Array.isArray(S.otros) ? S.otros : []).filter(Boolean).map(sana); sana(S); }; lee();
let lleno = 0; const guarda = () => { try { localStorage.setItem(CLAVE, JSON.stringify(S)); lleno = 0; } catch { lleno = 1; } };
let t = null; const nina = () => !!(ui?.v === "datos" ? D : S.h)?.ella, habla = () => { t = mk(S.lang, nina()); esNina(nina()); };
let ui = { v: S.h || S.log.length || S.otros.length ? "hoy" : "portada" }, D = null;

const li = () => LENGUAS.indexOf(S.lang), hoy = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const isoDe = n => new Date(n * 864e5).toISOString().slice(0, 10), LOC = () => ({ es: "es-GT", en: "en-US", ko: "ko-KR" })[S.lang];
const dia = (d, o = { day: "numeric", month: "long", year: "numeric" }) => new Intl.DateTimeFormat(LOC(), { ...o, timeZone: "UTC" }).format(new Date(d * 864e5));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const tx = id => { const x = POR[id]?.[S.lang]; return !x ? ["Pasito"] : S.lang === "es" && nina() ? x.map(ella) : x; }, un = k => (S.lang === "ko" ? "" : " ") + t(k);
const mats = j => j.mats.length ? j.mats.map(m => MAT[m][li()]).join(", ") : "";
const b = (a, html, cls = "", mas = "") => `<button class="${cls}" data-a="${a}" ${mas}>${html}</button>`;
const lienzo = (id, p, cls = "", quieto = 0) => `<canvas class="escena ${cls}" data-id="${id}" data-p="${p}" ${quieto ? "data-q" : ""} aria-hidden="true"></canvas>`;
const lenguas = () => `<div class="lenguas" role="group" aria-label="${t("idioma")}">${LENGUAS.map((l, i) => b("lang:" + l, ["Español", "English", "한국어"][i], "l-" + l, `aria-pressed="${S.lang === l}"`)).join("")}</div>`;
const cabeza = (a = "hijo") => `<header class="top">${b(a, "← " + t("back"))}${b("inicio", ico("home"), "casa", `aria-label="${t("sale_si")}"`)}</header>`;
const lista = () => orden(S.h, S.log, hoy(), new Date().getHours()), color = id => `style="--fondo:${FONDO[cuarto(id)]}"`;

// Qué texto va en este paso: 6 o 7 si la partida cambia justo aquí; 0 si va el de siempre.
const cambia = (j, p, m) => m && j.cambia[m > 0 ? 1 : 0] === p ? m > 0 ? 7 : 6 : 0;
const CARA = { len: "len-animales", sen: "sen-mecer", aba: "aba-tambor", soc: "soc-pelota", mot: "mot-baila", auto: "auto-manos" };
const aviso = (h, p, mas = "") => `<div class="aviso"><b>${t(h)}</b><p>${t(p)}</p>${mas}</div>`;

/* ---------- pantallas ---------- */
const V = {
  portada: () => `<div class="rojo" ${color(PRIMERO)}><header class="top"><b class="marca">Pasito</b>${lenguas()}</header>${lienzo(PRIMERO, 2)}
    <section><h1>${t("p_h")}</h1><p>${t("p_t")}</p></section><footer>${b("juega:" + PRIMERO, t("p_go"), "go")}${b("todos", t("p_otro"), "txt")}<p class="fino">${t("medico")}</p></footer></div>`,

  juego() {
    const j = POR[ui.id], x = tx(ui.id), p = ui.p, num = typeof p === "number", vr = num && cambia(j, p, ui.modo), frase = j.dice === p && !(vr && j.sin?.[ui.modo > 0 ? 1 : 0]) && !(j.sin?.[ui.modo > 0 ? 1 : 0] && ui.modo), nota = p === 2 && S.log.findLast(e => e.id === j.id && e.n)?.n.slice(0, 60), cua = vr && j.cuadro?.[ui.modo > 0 ? 1 : 0] || p;
    const W = (esc, texto, pie) => `<div class="rojo" ${color(j.id)}><header class="top">${b("inicio", ico("home") + t("sale"), "sal")}${num && p ? `<span class="puntos" role="img" aria-label="${p}/3">${[1, 2, 3].map(n => `<i class="${n <= p ? "on" : ""}"></i>`).join("")}</span>` : ""}${b("voz", ico(S.mudo ? "mudo" : "voz") + `<span>${t(S.mudo ? "sinvoz" : "voz")}</span>`, "sal", `aria-label="${t("voz")}" aria-pressed="${!S.mudo}"`)}</header>${esc}<section>${texto}</section><footer>${pie}</footer></div>`;
    const pausa = seg => `<div role="status" class="pausa ${ui.hasta ? Date.now() >= ui.hasta ? "ya fin" : "ya" : ""}" style="--s:${seg}s;--va:${ui.hasta ? Math.min(0, ui.hasta - Date.now() - seg * 1000) : 0}ms"><i></i><span>${t(ui.hasta && Date.now() >= ui.hasta ? p === "copia" ? "copia_f" : "listo_ya" : "espere")}</span></div>`;
    if (num) return W(lienzo(j.id, cua), `${p === 1 ? `<p class="fino">${mats(j) ? t("ten", { m: mats(j) }) : t("nada")}</p>` : ""}${vr ? `<p class="fino"><b>${t(ui.modo > 0 ? "deja3" : "deja1")}</b></p>` : ""}<div class="linea"><h1 class="paso">${x[vr || 1 + p]}</h1>${oir()}</div>${frase ? `<p class="diga"><small>${t("diga")}</small> ${x[5]}</p>` : ""}${p === 1 && x[9] ? `<p class="cuida"><b>${t("cuidado")}.</b> ${x[9]}</p>` : ""}${nota ? `<p class="fino">${t("dejan")} “${esc(nota)}”</p>` : ""}${j.pausa?.[0] === p ? pausa(j.pausa[1]) : p === 3 ? `<p class="fino">${t("repite")}</p>` : ""}`, b("sigue", t(p < 3 ? "sigue" : "listo"), "go") + b("llama", t("llama"), "txt"));
    if (p === "llama") return W(lienzo("calma", 1), `<div class="linea"><h1 class="paso">${t("llama_h")}</h1>${oir()}</div><p>${t("llama_t")}</p>`, b("volvio", t("llama_si"), "go") + b("dice:0", t("llama_no"), "txt"));
    if (p === "q") return W(lienzo(j.id, 3), `<h1 class="paso">${x[10]}</h1>`, `${[["3", "si"], ["2", "poco"], ["1", "aun"]].map(([r, k]) => b("dice:" + r, t(k), "ops")).join("")}${b("dice:0", t("noq"), "txt")}`);
    if (p === "facil") return W(lienzo(j.id, 2), `<p class="fino">${t("facil_h")}</p><h1 class="paso">${x[6]}</h1>`, b("sigue", t("listo"), "go") + b("fin", t("basta"), "txt"));
    if (p === "dificil") return W(lienzo("bravo", 1), `<h1>${t("f3")}</h1><p>${t("dificil_h")}</p><p class="reto">${x[7]}</p>`, b("reto", t("reto_si"), "go") + b("fin", t("basta"), "txt"));
    if (p === "no") return W(lienzo("calma", 1), `<h1 class="paso">${t("no_h")}</h1><p>${t("no_t")}</p>`, b("fin", t("basta"), "go") + b("copia", t("no_go"), "txt"));
    if (p === "copia") return W(lienzo("calma", 1), `<h1 class="paso">${t("copia_t")}</h1>${pausa(60)}`, b("fin", t("listo"), "go"));
    const e = S.log[S.log.length - 1], r = e.r, primera = !S.h, sig = modo(S.log, j.id), logrado = domina(S.log, j.id);
    const luego = !r ? t("s0") : logrado ? `${t("s_domina")} <b>${x[8]}</b>` : sig ? `${t(sig > 0 ? "s3" : "s1")} <b>${x[sig > 0 ? 7 : 6]}</b>` : t("s_igual");
    return `<div class="rojo fin" ${color(j.id)}><header class="top"><b class="marca">Pasito</b>${b("inicio", ico("home"), "casa", `aria-label="${t("sale_si")}"`)}</header>${r === 3 ? lienzo("bravo", 1) : r ? lienzo(j.id, 1) : lienzo("calma", 1)}<section><h1>${t("f" + r)}</h1>
      <p>${luego}</p>${r && !logrado ? `<p>${t("otromom")}: <b>${x[8]}</b></p>` : ""}<label>${t("nota")}<input id="nota" maxlength="120" autocomplete="off" placeholder="${t(r ? "nota_p" : "nota_0")}" value="${esc(e.n || "")}"></label></section>
      <footer>${primera && r ? b("datos", t("ajusta"), "go") : b("casa", t("fin"), "go")}<div class="par">${r ? (logrado ? "" : b("juega:" + j.id, t("repetir"), "txt")) + b("juega:" + lista()[0].id, t("unomas"), "txt") : ""}</div></footer></div>`;
  },

  datos() {
    const h = `<header class="top">${b("atras", "← " + t("back"))}<span class="puntos osc" role="img" aria-label="${ui.i + 1}/3">${[0, 1, 2].map(n => `<i class="${n <= ui.i ? "on" : ""}"></i>`).join("")}</span></header>`;
    if (ui.i === 0) return h + `<div class="lenguas sexo" role="group" aria-label="${t("esnina")}">${["nino", "nina"].map((k, n) => b("sexo:" + n, t(k), "", `aria-pressed="${!!D.ella === !!n}"`)).join("")}</div><h1>${t("q_habla")}</h1>${[1, 2, 3].map(n => b("habla:" + n, lienzo("habla" + n, 1, "", 1) + `<span>${t("hab" + n)}</span>`, "fila dib gr", `aria-pressed="${D.habla === n}"`)).join("")}`;
    if (ui.i === 1) return h + `<h1>${t("q_prio")}</h1>${AREAS.map(a => b("meta:" + a, lienzo(CARA[a], 2, "", 1) + `<span>${t("p_" + a)}</span>`, "fila dib", `aria-pressed="${D.prio === a}"`)).join("")}`;
    const alguno = Object.values(D.flags).some(Boolean);
    return h + `<h1>${t("q_flags")}</h1><p class="mid">${t("q_flags2")}</p>${["lost", "nowalk", "nohands", "nohear", "nosee", "choke", "seizure"].map(f => b("marca:" + f, t("f_" + f), "fila chk", `aria-pressed="${!!D.flags[f]}"`)).join("")}${D.flags.lost ? aviso("lost_h", "lost_t") : ""}${D.flags.choke || D.flags.seizure ? aviso("urge_h", "urge_t", `<p>${t("consulte")}</p>`) : ""}${D.habla < 3 ? aviso("habla_h", "habla_t") : ""}<div class="alfinal">${b("lista", t(alguno ? "guarda" : "f_ok"), "go")}</div>`;
  },

  hoy() {
    const ls = lista(), j = ls[(ui.k || 0) % Math.min(6, ls.length)], x = tx(j.id), m = modo(S.log, j.id), l = S.log, u = l[l.length - 1], yaHoy = l.filter(e => e.d === hoy()), hizo = yaHoy.filter(e => e.r), nom = q => [...new Set(q.map(e => tx(e.id)[0]))].join(", ");
    const n = u ? hoy() - u.d : 0, linea = yaHoy.length ? hizo.length ? t("hoy1", { a: nom(hizo) }) : t("intento", { a: nom(yaHoy) }) : u ? n < 1 || !u.r ? "" : t("antes", { c: n === 1 ? t("ayer") : t("hace", { n }), a: tx(u.id)[0], r: t("r" + u.r) }) : "";
    const pl = S.birth ? vacPlan(S.birth, S.vac, hoy()) : [], falta = pl.filter(q => q.st === "ask" && hoy() - q.d < 200), vp = pl.find(q => q.st === "next"), cerca = vp && vp.d - hoy() <= 14;
    const cu = cuesta(l) && m < 1, otra = l.findLast(e => e.id === j.id), por = m && otra && hoy() - otra.d < 15 ? `<b>${t(m > 0 ? "deja3" : "deja1")}:</b> ${x[m > 0 ? 7 : 6]}` : racha(l) ? `<b>${t("racha_h")}.</b> ${t("suave")}` : cu ? t("suave") : new Date().getHours() >= 19 && j.calma && l.length ? t("noche") : "";
    return `<div class="rojo casa1" ${color(j.id)}><header class="top">${S.otros.length ? b("cual", nombre(S) + " ▾", "marca") : `<b class="marca">${S.nombre ? esc(S.nombre) : "Pasito"}</b>`}${b("voz", ico(S.mudo ? "mudo" : "voz") + `<span>${t(S.mudo ? "sinvoz" : "voz")}</span>`, "sal", `aria-label="${t("voz")}" aria-pressed="${!S.mudo}"`)}</header>${lienzo(j.id, 2)}
      <section>${linea ? `<p class="fino">${linea}</p>` : ""}<h1>${x[0]}</h1><p>${j.min}${un("minu")} · ${mats(j) || t("nada")}</p><p class="fino">${por || x[1]}</p></section>
      <footer>${b("juega:" + j.id, t("empieza"), "go")}<div class="par">${l.length && S.h ? b("otra", t("unomas"), "txt") : ""}${b("todos", t("p_otro"), "txt")}${S.h ? "" : b("datos", t("ajusta"), "txt")}</div></footer></div>
      <div class="bajo">${lleno ? `<p class="aviso" role="alert">${t("lleno")}</p>` : ""}${racha(l) ? aviso("racha_h", "racha_t", b("ayuda:c", t("racha_b"), "txt")) : ""}${S.h?.flags.lost ? aviso("lost_h", "lost_t") : ""}${falta.length ? b("vac", `${t("vac")}: ${t("vac_falta")} (${falta.length})`, "fila va") : ""}${cerca ? b("vac", t("vac_near", { d: dia(vp.d) }), "fila va") : ""}${[2, 3].includes(new Set(l.map(e => e.d)).size) && !S.hora && !DEMO ? b("avisos", t("recuerda"), "fila va") : ""}</div>`;
  },

  todos() {
    const l = lista(), as = AREAS.filter(a => l.some(j => j.area === a)).sort((a, b) => (b === S.h?.prio) - (a === S.h?.prio));
    return `${cabeza("inicio")}<h1>${t("todos")}</h1>${S.h ? "" : `<p class="mid">${t("todos0")}</p>${b("datos", `${t("ajusta")}. ${t("ajusta_t")}`, "fila va")}`}${as.map(a => `<h2>${t("p_" + a)}</h2><div class="mosaico ${l.filter(j => j.area === a).length % 2 ? "impar" : ""}">${l.filter(j => j.area === a).map(j => b("juega:" + j.id, `${lienzo(j.id, 2, "", 1)}<b>${tx(j.id)[0]}</b><span>${j.min}${un("minu")} · ${mats(j) || t("nada")}</span>`)).join("")}</div>`).join("")}`;
  },

  hijo() {
    const l = [...S.log].reverse();
    return `<header class="top"><b class="marca">${S.nombre ? esc(S.nombre) : t("t_hijo")}</b></header><h1>${t("diario")}</h1>
      ${l.length ? `<ol class="diario">${l.slice(0, ui.todo ? 400 : 5).map(e => `<li><time>${dia(e.d, { day: "numeric", month: "short" })}</time><div><b>${tx(e.id)[0]}</b> ${como(e)}${e.n ? `<q>${esc(e.n)}</q>` : ""}</div></li>`).join("")}</ol>${l.length > 5 && !ui.todo ? b("vertodo", t("mas"), "txt") : ""}` : `<p class="mid">${t("diario0")}</p>`}
      ${l.length ? b("manda", ui.ok ? t("copied") : t("manda"), "alt") : ""}
      <div class="filas">${[["vac", "vac"], ["datos", "datos"], ["avisos", "avisos"], ...(DEMO || instalada() ? [] : [["instalar", "inst_h"]]), ["ninos", "kids"], ["ayuda", "ayuda"]].map(([a, k]) => b(a, t(k), "fila va")).join("")}</div>
      <p class="mid">${t("idioma")}</p>${lenguas()}`;
  },

  vac() {
    let h = `${cabeza()}<h1>${t("vac")}</h1><label>${t("vac_birth")}<input id="nace" type="date" autocomplete="off" value="${S.birth || ""}" min="${isoDe(hoy() - 6575)}" max="${isoDe(hoy())}"></label><div id="bajovac">${bajoVac()}</div>`;
    return h + `<p class="lejos">${t("vac_warn")} <b>${t("vac_mito")}</b></p><p class="mid">${t("vac_src")} <a href="${VAC_SRC.url}" target="_blank" rel="noopener">${t("vac_see")}</a></p>`;
  },
  avisos: () => `${cabeza()}<h1>${t("avisos")}</h1>${DEMO ? `<p>${t("avisos_no")}</p>` : `<p>${t("avisos_t")}</p><label><input id="hora" type="time" aria-label="${t("avisos")}" value="${S.hora || "18:00"}"></label>${b("calendario", t("avisos"), "go")}${ui.ok ? `<p role="status">${t("avisos_ok")}</p>` : ""}`}`,
  instalar: () => `${cabeza()}<h1>${t("inst_h")}</h1><p>${t("inst_t")}</p><ol class="pasos">${[1, 2, 3].map(n => `<li>${t((ios ? "ios_" : "and_") + n)}</li>`).join("")}</ol>`,
  ninos: () => `${cabeza()}<h1>${t("kids")}</h1><label>${t("name")}<input id="nombre" value="${esc(S.nombre)}" maxlength="24" autocomplete="off"></label>${S.otros.map((k, i) => b("otro:" + i, nombre(k), "fila va")).join("")}${b("agrega", t("kid_add"), "alt")}${b("borra", t("erase"), "txt")}`,
  ayuda: () => `${cabeza()}<h1>${t("red_h")}</h1><ul class="puntosl">${ALERTAS[li()].map(x => `<li>${x}</li>`).join("")}</ul>${aviso("urge_h", "urge_t")}${aviso("habla_h", "habla_t")}<h2>${t("doc_h")}</h2><p>${t("doc_t")}</p>
      <h2 id="gratis">${t("free_h")}</h2><p class="mid">${t("free_t")}</p>${CENTROS.map(c => `<div class="centro"><span><b>${c[0]}</b><br>${c[1]}, ${c[2]}${un("yrs")}</span><a href="tel:+502${c[3]}">${c[3].slice(0, 4)}-${c[3].slice(4)}</a></div>`).join("")}<div class="centro"><span><b>Retalhuleu, Chiquimula, Alta Verapaz, Petén</b><br>${t("sosep")}</span></div>
      <h2>${t("ev_h")}</h2><p>${t("ev_t")}</p><h2>${t("priv_h")}</h2><p>${t("priv_t")}</p>${DEMO ? "" : `<a href="privacidad.html#${S.lang}">${t("priv_l")}</a>`}<p class="mid cred">${t("cred")}</p>`,
};

/* ---------- vacunas ---------- */
function bajoVac() {
  if (ui.mal) return `<p class="aviso" role="alert">${t("fecha_mal")}</p>`; if (!S.birth) return ""; let h = "";
      const pl = vacPlan(S.birth, S.vac, hoy()), nx = pl.find(v => v.st === "next"), aqui = ui.aqui || [], falta = pl.filter(v => v.st === "ask" || aqui.includes(v.id));
      const una = v => b("puesta:" + v.id, `<span><b>${v.m === 0 ? t("vac_age0") : v.m < 24 ? t("vac_m", { n: v.m }) : t("vac_y", { n: v.m / 12 })}</b> <small>${dia(v.d)}</small><br>${v[S.lang].join("<br>")}</span>`, "fila chk dosis", `aria-pressed="${v.st === "ok"}"`), quieta = v => `<div class="fila dosis"><span><b>${v.m < 24 ? t("vac_m", { n: v.m }) : t("vac_y", { n: v.m / 12 })}</b> <small>${dia(v.d)}</small><br>${v[S.lang].join("<br>")}</span></div>`;
      if (falta.length) h += `<h2>${t("vac_falta")}: ${pl.filter(v => v.st === "ask").length}</h2><p class="mid">${t("vac_falta_t")}</p>${falta.map(una).join("")}`;
      if (nx) h += `<h2>${t("vac_next")}: <span class="prox">${dia(nx.d)}</span></h2><p>${nx[S.lang].join(" · ")}</p>${b("vaccal", ui.ok ? t("copied") : t("vac_cal"), "go")}`;
      h += `<div class="aviso"><b>${t("vac_out")}</b><p>${t("vac_out_t")}</p><a href="${BROTE.url}" target="_blank" rel="noopener">${t("vac_out_l")}</a></div>`;
      h += ui.todo ? pl.filter(v => !falta.includes(v)).map(v => v.st === "next" ? quieta(v) : una(v)).join("") : b("vertodo", t("vac_todas"), "fila va");
  return h;
}

/* ---------- niños, registro, resumen ---------- */
const DE = ["h", "nombre", "n", "log", "birth", "vac"], saca = () => Object.fromEntries(DE.map(k => [k, S[k]])), pone = k => { const f = nuevo(); for (const x of DE) S[x] = k?.[x] ?? f[x]; };
const nombre = k => k.nombre ? esc(k.nombre) : mk(S.lang, k === S ? nina() : k.h?.ella)("kid", { n: k.n });
// Con qué dificultad salió: un «sí» fácil no es lo mismo que un «sí» con reto.
const como = e => t("r" + e.r) + (e.m ? ` (${t(e.m > 0 ? "v_reto" : "v_facil")})` : "");
const resumen = () => [`Pasito${S.nombre ? " · " + S.nombre : ""}`, ...(S.h ? [t("hab" + S.h.habla)] : []), "",  ...(S.log.length > 20 ? [t("manda_de", { a: 20, b: S.log.length })] : []), ...S.log.slice(-20).reverse().map(e => `${dia(e.d, { day: "numeric", month: "short" })}: ${tx(e.id)[0]}. ${como(e)}.${e.n ? ` “${e.n}”` : ""}`), "", ...Object.keys(S.h?.flags || {}).filter(f => S.h.flags[f]).map(f => t("f_" + f)), "", t("manda_n")].join("\n").replace(/\n{3,}/g, "\n\n");
async function manda(text) {
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(text); ui.ok = 1; pinta(1); } catch {}
}

/* ---------- calendario ---------- */
const ics = (nombre, ev) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Pasito//ES", ...ev, "END:VCALENDAR"].join("\r\n")], { type: "text/calendar" })); a.download = nombre; a.click(); };
const f8 = d => isoDe(d).replaceAll("-", "");
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const instalada = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
let instala = null; addEventListener("beforeinstallprompt", e => { e.preventDefault(); instala = e; });

/* ---------- ventana de pregunta ---------- */
const cierra = () => { const d = document.querySelector("dialog"); d?.close(); d?.remove(); };
function pregunta(h, p, btns) {
  cierra(); const vuelve = document.activeElement?.dataset?.a, nace = performance.now(), d = document.createElement("dialog"); d.setAttribute("aria-labelledby", "dh"); d.innerHTML = `<h2 id="dh">${h}</h2>${p ? `<p>${p}</p>` : ""}${btns.join("")}`;
  d.addEventListener("close", () => { d.remove(); raiz.querySelector(`[data-a="${vuelve}"]`)?.focus({ preventScroll: true }); }); d.addEventListener("click", e => { if (performance.now() - nace < 500) return; const x = e.target.closest("[data-a]"); if (!x && e.target !== d) return; cierra(); if (x) corre(x.dataset.a); }); document.body.append(d); d.showModal();
}

/* ---------- acciones ---------- */
const va = (v, x = {}) => { So.calla(); cierra(); ui = { v, ...x }; pinta(); };
const oir = () => S.mudo ? "" : b("oir", ico("voz"), "oir", `aria-label="${t("otravez")}"`);
const paso = p => { So.calla(); ui = { ...ui, p, hasta: 0 }; pinta(); narra(); };
const casaV = () => S.h || S.log.length || S.otros.length ? "hoy" : "portada";
const A = {
  lang(l) { S.lang = l; guarda(); document.documentElement.lang = l; guardaVoz(); pinta(1); },
  voz() { S.mudo = !S.mudo; So.callado(S.mudo); guarda(); pinta(1); if (!S.mudo && !ui.hasta) { ui = { ...ui }; narra(); } },
  juega(id) {
    So.prepara(vozDe(id), id); const m = modo(S.log, id); ui = { v: "juego", id, modo: m, p: 1 }; pinta(); narra();
    vigila();
  },
  oir() { ui = { ...ui }; narra(); },
  sigue() { typeof ui.p === "number" ? paso(ui.p < 3 ? ui.p + 1 : "q") : paso("q"); },
  llama() { ui.de = ui.p; paso("llama"); }, volvio() { paso(ui.de); },
  // La respuesta se guarda al tocarla. Si no salió, lo siguiente ya es la forma más fácil, no una carita triste.
  dice(r) {
    r = +r; const e = S.log[S.log.length - 1]; if (ui.facil) { e.m = -1; e.r = r === 3 ? 2 : r; guarda(); return r ? A.fin() : paso("no"); }
    S.log.push({ d: hoy(), id: ui.id, r, m: ui.modo }); guarda(); if (S.log.length === 1) navigator.storage?.persist?.().catch(() => {});
    if (r === 1 && ui.modo >= 0) { ui.facil = 1; paso("facil"); } else r === 3 && ui.modo < 1 ? paso("dificil") : r === 0 ? paso("no") : A.fin();
  },
  reto() { S.log[S.log.length - 1].m = 1; guarda(); A.fin(); }, otra() { ui.k = (ui.k || 0) + 1; pinta(); }, sexo(n) { D.ella = !!+n; pinta(1); },
  copia() { paso("copia"); }, fin() { paso("fin"); }, casa() { va(casaV()); },
  inicio() { ui.v === "juego" && ui.p !== "fin" ? pregunta(t("sale_q"), typeof ui.p === "number" || ui.p === "q" && !ui.facil ? t("sale_t") : "", [b("casa", t("sale_si"), "go"), b("cerrar", t("sale_no"), "alt")]) : A.casa(); }, cerrar() {},
  atras() {
    if (document.querySelector("dialog")) return cierra(); if (ui.v === "datos") return ui.i ? va("datos", { i: ui.i - 1 }) : va(S.h ? "hijo" : casaV());
    if (ui.v === "juego") return ui.p === "fin" ? A.casa() : ui.p === "llama" ? paso(ui.de) : typeof ui.p === "number" ? ui.p > 1 ? paso(ui.p - 1) : A.inicio() : ui.p === "q" && !ui.facil ? paso(3) : A.corrige();
    va(["vac", "avisos", "instalar", "ninos", "ayuda"].includes(ui.v) ? "hijo" : casaV());
  },
  // Un toque equivocado no queda escrito: atrás borra la respuesta y vuelve a preguntar.
  corrige() { if (ui.p !== "q") { S.log.pop(); guarda(); ui.facil = 0; paso("q"); } else paso("facil"); },
  todos() { va("todos"); }, hoy() { va("hoy"); }, hijo() { va("hijo"); }, vac() { va("vac"); }, avisos() { va("avisos"); }, ninos() { va("ninos"); }, ayuda(c) { va("ayuda"); if (c) document.getElementById("gratis")?.scrollIntoView(); }, vertodo() { ui.todo = 1; pinta(1); },
  datos() { D = S.h ? structuredClone(S.h) : { habla: 0, ella: false, prio: null, flags: {} }; va("datos", { i: 0 }); }, habla(n) { D.habla = +n; va("datos", { i: 1 }); }, meta(a) { D.prio = a; va("datos", { i: 2 }); }, marca(f) { D.flags[f] = !D.flags[f]; pinta(1); },
  lista() { if (D.nuevo) { S.otros.push(saca()); pone(); S.n = Math.max(...S.otros.map(k => k.n)) + 1; delete D.nuevo; } S.h = D; guarda(); va("hoy"); guardaVoz(); }, manda() { manda(resumen()); },
  cual() { pregunta(t("kid_q"), "", [b("cerrar", nombre(S), "fila"), ...S.otros.map((k, i) => b("otro:" + i, nombre(k), "fila"))]); },
  otro(i) { const k = S.otros[i]; S.otros[i] = saca(); pone(k); guarda(); va("hoy"); }, agrega() { D = { habla: 0, ella: false, prio: null, flags: {}, nuevo: 1 }; va("datos", { i: 0 }); },
  borra() { pregunta(t("borra_q"), t("borra_t"), [b("cerrar", t("sale_nob"), "go"), b("borraya", t("erase"), "alt")]); },
  borraya() { const l = S.lang; try { localStorage.removeItem(CLAVE); } catch {} S = { ...nuevo(), lang: l }; So.callado(false); va("portada"); },
  puesta(id) { S.vac = S.vac.includes(id) ? S.vac.filter(x => x !== id) : [...S.vac, id]; (ui.aqui ||= []).push(id); guarda(); pinta(1); },
  vaccal() {
    const pl = vacPlan(S.birth, S.vac, hoy()).filter(v => v.st === "next"); if (DEMO) return manda(pl.map(v => `${dia(v.d)}: ${v[S.lang].join(" · ")}`).join("\n") + "\n\n" + t("vac_warn"));
    ics("vacunas.ics", pl.flatMap(v => ["BEGIN:VEVENT", `UID:pasito-${S.n}-${v.id}-${f8(v.d)}`, `DTSTAMP:${f8(hoy())}T000000Z`, `DTSTART;VALUE=DATE:${f8(v.d)}`, `SUMMARY:${S.nombre || S.otros.length ? (S.nombre || t("kid", { n: S.n })).replace(/[\\,;]/g, "\\$&") + ". " : ""}${t("vac")}: ${v[S.lang].join(" / ").replace(/,/g, "\\,")}`, "BEGIN:VALARM", `TRIGGER:${v.d - hoy() > 7 ? "-P7D" : v.d - hoy() > 1 ? "-P1D" : "PT0M"}`, "ACTION:DISPLAY", `DESCRIPTION:${t("vac")}`, "END:VALARM", "END:VEVENT"]));
  },
  calendario() { S.hora = document.getElementById("hora").value || "18:00"; guarda(); const d = f8(hoy() + 1), u = location.href.split("#")[0]; ics("pasito.ics", ["BEGIN:VEVENT", "UID:pasito-diario", `DTSTAMP:${d}T000000Z`, `DTSTART:${d}T${S.hora.replace(":", "")}00`, "DURATION:PT5M", "RRULE:FREQ=DAILY", `SUMMARY:${t("cal")}`, `DESCRIPTION:${u}`, `URL:${u}`, "BEGIN:VALARM", "TRIGGER:PT0M", "ACTION:DISPLAY", `DESCRIPTION:${t("cal")}`, "END:VALARM", "END:VEVENT"]); ui.ok = 1; pinta(1); },
  async instalar() { if (!instala) return va("instalar"); instala.prompt(); await instala.userChoice; instala = null; pinta(1); },
};
// Sin internet también habla: guarda la voz del idioma elegido.
const guardaVoz = () => navigator.serviceWorker?.controller?.postMessage(Object.keys(INDICE[S.lang]).map(k => `voz/${vozDe(k)}-${k}.mp3`));
const corre = a => { const [f, ...q] = a.split(":"); A[f]?.(...q); };
let vela = null; const suelta = () => { vela?.release().catch(() => {}); vela = null; };

/* ---------- la voz lleva el juego ---------- */
// Si es niña, las frases que cambian están grabadas aparte («fa»).
const vozDe = id => S.lang === "es" && nina() && INDICE.fa?.[id] ? "fa" : S.lang;
async function narra() {
  if (ui.v !== "juego") return; const este = ui, { p, id } = ui, j = POR[id], G = [INDICE, vozDe("guia"), "guia"], J = [INDICE, vozDe(id), id], sigo = () => ui === este;
  hablo = Infinity;
  const vr = cambia(j, p, ui.modo), calla = ui.modo && j.sin?.[ui.modo > 0 ? 1 : 0];
  if (typeof p === "number") { const f = vr === 7 ? 5 : vr ? 4 : p - 1; await So.di(...J, j.dice === p && !calla ? [f, 3] : [f]); }
  else if (p === "q") await So.di(...J, [6]);
  else if (p === "facil") { if (await So.di(...G, [0]) && sigo()) await So.di(...J, [4]); }
  else if (p === "dificil") { if (await So.di(...G, [1]) && sigo()) await So.di(...J, [5]); }
  else if (G_DE[p]) await So.di(...G, [G_DE[p]]);
  if (!sigo()) return; hablo = performance.now();
  // El teléfono cuenta el silencio por usted: es lo que más cuesta hacer.
  const seg = p === "copia" ? 60 : j.pausa?.[0] === p ? j.pausa[1] : 0; if (!seg || ui.hasta) return;
  ui.hasta = Date.now() + seg * 1000; pinta(1); clearTimeout(reloj); reloj = setTimeout(() => { if (ui.v === "juego" && ui.p === p && ui.hasta && Date.now() >= ui.hasta - 50) { So.suena("clin"); navigator.vibrate?.(200); pinta(1); } }, seg * 1000 + 30);
}
const G_DE = { no: 2, llama: 3, copia: 4 }; let reloj = 0;

/* ---------- dibujo ---------- */
let t0 = 0, antes = 0, hablo = Infinity; const calma = matchMedia("(prefers-reduced-motion: reduce)");
const escena = cv => cv.dataset.id === "bravo" ? BRAVO : cv.dataset.id === "calma" ? CALMA : cv.dataset.id.startsWith("habla") ? HABLA[cv.dataset.id[5] - 1] : ESCENAS[cv.dataset.id][cv.dataset.p - 1];
// En la lista no se cuenta: el número quedaría cortado.
const sinNum = E => ({ ...E, cosas: Object.fromEntries(Object.entries(E.cosas || {}).map(([k, o]) => [k, o.t === "num" ? { ...o, t: "nada" } : o])) });
function traza(cv, seg) {
  const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; const r = Math.min(devicePixelRatio || 1, 2), W = Math.round(w * r), H = Math.round(h * r); if (cv.width !== W) cv.width = W; if (cv.height !== H) cv.height = H;
  const g = cv.getContext("2d"), mini = cv.dataset.q !== undefined, ay = escena(cv).a.y, cerca = mini && ay > 200, e = (cerca ? h / (ay > 225 ? 176 : 216) : Math.min(w / 340, (mini ? h : h - 44) / 252)) * r, P = pincel(g), k = cuarto(cv.dataset.q === undefined && ui.v === "juego" ? ui.id : cv.dataset.id), m = W / 2 / e;
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = FONDO[k]; g.fillRect(0, 0, W, H); g.setTransform(e, 0, 0, e, W / 2 - (cerca ? 184 : 180) * e, H - 280 * e); sala(P, k, 180 - m, 180 + m, 280 - H / e); dibuja(P, mini ? sinNum(escena(cv)) : escena(cv), seg);
}
function cuadro(ahora) {
  requestAnimationFrame(cuadro); const cv = raiz.querySelector(".escena:not([data-q])"); if (!cv || document.hidden) return;
  const E = escena(cv), seg = (ahora - t0) / 1000; traza(cv, calma.matches ? E.d * .7 : seg);
  // Los efectos suenan dos vueltas, cuando la voz ya terminó, y nunca mientras se espera al niño.
  if (ui.v === "juego" && typeof ui.p === "number" && POR[ui.id].pausa?.[0] !== ui.p && E.ev && ahora > hablo && seg < (hablo - t0) / 1000 + E.d * 2) { const a = antes % E.d, z = seg % E.d; for (const [m, k] of E.ev) if (a <= m && (z > m || z < a)) So.suena(k); }
  antes = seg;
}
let pintado = 0;
function pinta(igual) {
  habla();
  const y = scrollY, tab = ["hoy", "hijo"].includes(ui.v), act = document.activeElement, foco = igual && (act?.dataset?.a || (act?.tagName === "H1" ? "h1" : act?.id)); document.documentElement.classList.toggle("grande", parseFloat(getComputedStyle(document.documentElement).fontSize) > 20); raiz.className = (tab ? "tab " : "") + "v-" + ui.v; if (!igual) { t0 = pintado = performance.now(); antes = 0; hablo = Infinity; }
  raiz.innerHTML = `<main>${V[ui.v]()}</main>${tab ? `<nav><div>${["hoy", "hijo"].map(k => b(k, t("t_" + k), "", ui.v === k ? 'aria-current="page"' : "")).join("")}</div></nav>` : ""}`;
  document.body.style.background = raiz.querySelector(".rojo")?.style.getPropertyValue("--fondo") || "";
  const m = ui.v === "juego" && typeof ui.p === "number" && ui.p ? POR[ui.id].musica : 0; m ? So.toca(m) : So.para(); if (ui.v !== "juego") suelta();
  raiz.querySelectorAll(".escena[data-q]").forEach(c => traza(c, escena(c).d * .45)); scrollTo(0, igual ? y : 0);
  // El lector de pantalla sigue el cambio: lee el título nuevo o se queda en el mismo botón.
  if (foco) { const f = foco === "h1" ? raiz.querySelector("h1") : raiz.querySelector(`[data-a="${foco}"]`) || document.getElementById(foco); if (f?.tagName === "H1") f.tabIndex = -1; f?.focus({ preventScroll: true }); } else if (!igual && ui.v !== "portada") { const h = raiz.querySelector("h1"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  if (!igual && ui.v !== "portada" && history.state !== 1) try { history.pushState(1, ""); } catch {}
}
raiz.addEventListener("click", e => { So.despierta(); if (performance.now() - pintado < (ui.v === "juego" && ui.p === "q" ? 650 : 350)) return; const x = e.target.closest("[data-a]"); if (x) corre(x.dataset.a); });
raiz.addEventListener("change", e => { const { id, value: v, validity: q } = e.target; if (id === "nace") { if (v && +v.slice(0, 4) < 1900) return; ui.mal = !q.valid; ui.aqui = []; if (!ui.mal) { S.birth = v || null; guarda(); } document.getElementById("bajovac").innerHTML = bajoVac(); } });
raiz.addEventListener("input", e => { if (e.target.id === "nota") { S.log[S.log.length - 1].n = e.target.value.trim(); guarda(); } if (e.target.id === "nombre") { S.nombre = e.target.value.trim(); guarda(); } });
addEventListener("popstate", () => { if (ui.v === casaV() && !document.querySelector("dialog")) return; A.atras(); if (history.state !== 1) try { history.pushState(1, ""); } catch {} });
addEventListener("resize", () => raiz.querySelectorAll(".escena[data-q]").forEach(c => traza(c, 1)));
const vigila = () => { try { navigator.wakeLock?.request("screen").then(w => { suelta(); vela = w; if (ui.v !== "juego") suelta(); }).catch(() => {}); } catch {} };
document.addEventListener("visibilitychange", () => { if (document.hidden) return; if (ui.v === "hoy") pinta(1); if (ui.v === "juego") vigila(); });
addEventListener("storage", e => { if (e.key !== CLAVE) return; const n = S.n; lee(); document.documentElement.lang = S.lang; if (ui.v === "juego" && (S.n !== n || !S.log.length && ui.p === "fin")) return va(casaV()); if (ui.v !== "juego" && ui.v !== "datos") pinta(1); });
So.callado(S.mudo); document.documentElement.lang = S.lang; pinta(); requestAnimationFrame(cuadro);
if ("serviceWorker" in navigator && !DEMO && (location.protocol === "https:" || location.hostname === "localhost")) navigator.serviceWorker.register("sw.js").catch(() => {}), navigator.serviceWorker.ready.then(() => setTimeout(guardaVoz, 4000)).catch(() => {});
