import { ESCENAS } from "./escenas.js";
import { pincel, dibuja } from "./escena.js";
import { POR } from "./juegos.js";
import { orden, seguros, PRIMERO, AREAS } from "./motor.js";
import { mk, LENGUAS, MAT, CENTROS, ALERTAS } from "./textos.js";
import { INDICE } from "./voz/indice.js";
import * as So from "./sonido.js";
import { ico } from "./iconos.js";
import { VAC_SRC, BROTE, vacPlan } from "./vacunas.js";

const CLAVE = "pasito.2", raiz = document.getElementById("app"), DEMO = !!globalThis.PASITO_DEMO;
const nuevo = () => ({ lang: LENGUAS.find(l => navigator.language?.startsWith(l)) || "es", h: null, log: [], birth: null, vac: [], otros: [], mudo: false });
let S = nuevo();
try { S = { ...S, ...JSON.parse(localStorage.getItem(CLAVE) || "{}") }; } catch {}
const guarda = () => { try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch {} };
let t = mk(S.lang), ui = { v: S.h || S.log.length ? "hoy" : "portada" }, D = null;

const li = () => LENGUAS.indexOf(S.lang), hoy = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const isoDe = n => new Date(n * 864e5).toISOString().slice(0, 10), LOC = () => ({ es: "es-GT", en: "en-US", ko: "ko-KR" })[S.lang];
const dia = (d, o = { day: "numeric", month: "long", year: "numeric" }) => new Intl.DateTimeFormat(LOC(), { ...o, timeZone: "UTC" }).format(new Date(d * 864e5));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const tx = id => POR[id][S.lang], un = k => (S.lang === "ko" ? "" : " ") + t(k);
const mats = j => j.mats.length ? j.mats.map(m => MAT[m][li()]).join(", ") : "";
const b = (a, html, cls = "", mas = "") => `<button class="${cls}" data-a="${a}" ${mas}>${html}</button>`;
const lienzo = (id, p, cls = "", quieto = 0) => `<canvas class="escena ${cls}" data-id="${id}" data-p="${p}" ${quieto ? "data-q" : ""} aria-hidden="true"></canvas>`;
const lenguas = () => `<div class="lenguas" role="group" aria-label="${t("idioma")}">${LENGUAS.map((l, i) => b("lang:" + l, ["Español", "English", "한국어"][i], "l-" + l, `aria-pressed="${S.lang === l}"`)).join("")}</div>`;
const cabeza = (a = "hijo") => `<header class="top">${b(a, "← " + t("back"))}${b("inicio", ico("home"), "casa", `aria-label="${t("sale_si")}"`)}</header>`;
const lista = () => orden(S.h, S.log, hoy());

/* ---------- pantallas ---------- */
const V = {
  portada: () => `<div class="rojo"><header class="top"><b class="marca">Pasito</b>${lenguas()}</header>${lienzo(PRIMERO, 2)}
    <section><h1>${t("p_h")}</h1><p>${t("p_t")}</p></section><footer>${b("juega:" + PRIMERO, t("p_go"), "go")}${b("todos", t("p_otro"), "txt")}<p class="fino">${t("medico")}</p></footer></div>`,

  juego() {
    const j = POR[ui.id], x = tx(ui.id), p = ui.p, W = (esc, texto, pie, mas = "") => `<div class="rojo"><header class="top">${b("inicio", ico("home") + t("sale"), "sal")}${typeof p === "number" ? `<span class="puntos" role="img" aria-label="${p}/3">${[1, 2, 3].map(n => `<i class="${n <= p ? "on" : ""}"></i>`).join("")}</span>` : ""}${b("voz", ico(S.mudo ? "mudo" : "voz") + t(S.mudo ? "sinvoz" : "voz"), "sal", `aria-pressed="${!S.mudo}"`)}</header>
      ${esc}<section aria-live="polite">${texto}</section><footer>${pie}</footer>${mas}</div>`;
    if (typeof p === "number") return W(lienzo(j.id, p), `${p === 1 ? `<p class="fino">${mats(j) ? t("ten", { m: mats(j) }) : t("nada")}</p>` : ""}<div class="linea"><h1 class="paso">${x[1 + p]}</h1>${oir()}</div>${j.dice === p ? `<p class="diga"><small>${t("diga")}</small> ${x[5]}</p>` : ""}${p === 1 && x[9] ? `<p class="cuida"><b>${t("cuidado")}.</b> ${x[9]}</p>` : ""}${j.pausa?.[0] === p ? `<div class="pausa" style="--s:${j.pausa[1]}s"><i></i><span>${t("espere")}</span></div>` : ""}`, b("sigue", t(p < 3 ? "sigue" : "listo"), "go"));
    if (p === "q") return W(lienzo(j.id, 3), `<h1 class="paso">${x[10]}</h1>`, `${[["3", "si"], ["2", "poco"], ["1", "aun"]].map(([r, k]) => b("dice:" + r, t(k), "ops")).join("")}${b("dice:0", t("noq"), "txt")}`);
    if (p === "facil") return W(lienzo(j.id, 2), `<p class="fino">${t("facil_h")}</p><h1 class="paso">${x[6]}</h1>`, b("sigue", t("listo"), "go") + b("fin", t("basta"), "txt"));
    if (p === "dificil") return W(lienzo(j.id, 3), `<p class="fino">${t("dificil_h")}</p><h1 class="paso">${x[7]}</h1>`, b("sigue", t("listo"), "go") + b("fin", t("basta"), "txt"));
    if (p === "no") return W(lienzo("mot-baila", 3), `<h1 class="paso">${t("no_h")}</h1><p>${t("no_t")}</p>`, b("copia", t("no_go"), "go") + b("fin", t("basta"), "txt"));
    if (p === "copia") return W(lienzo("mot-baila", 3), `<h1 class="paso">${t("copia_t")}</h1><div class="pausa ya" style="--s:60s"><i></i><span>${t("espere")}</span></div>`, b("fin", t("listo"), "go"));
    const e = S.log[S.log.length - 1], r = e.r, primera = !S.h;
    return `<div class="rojo fin"><header class="top"><b class="marca">Pasito</b>${b("inicio", ico("home"), "casa", `aria-label="${t("sale_si")}"`)}</header>${lienzo(j.id, r ? 3 : 1)}<section><h1>${t("f" + r)}</h1>
      <p>${t("s" + r)}${r ? ` <b>${x[r === 3 ? 7 : 6]}</b>` : ""}</p>${r ? `<p>${t("otromom")}: <b>${x[8]}</b></p>` : ""}<label>${t("nota")}<input id="nota" maxlength="120" autocomplete="off" placeholder="${t("nota_p")}" value="${esc(e.n || "")}"></label></section>
      <footer>${primera ? `${b("datos", t("ajusta"), "go")}<p class="fino">${t("ajusta_t")}</p>` : b("casa", t("fin"), "go")}<div class="par">${b("juega:" + lista()[0].id, t(r ? "unomas" : "otroj"), "txt")}${primera ? b("casa", t("luego"), "txt") : ""}</div></footer></div>`;
  },

  datos() {
    const h = `<header class="top">${b("atras", "← " + t("back"))}<span class="puntos osc" role="img" aria-label="${ui.i + 1}/3">${[0, 1, 2].map(n => `<i class="${n <= ui.i ? "on" : ""}"></i>`).join("")}</span></header>`;
    if (ui.i === 0) return h + `<h1>${t("q_age")}</h1><div class="edades">${[[18, "1½"], [24, 2], [36, 3], [48, 4], [60, 5], [72, 6], [84, 7], [96, 8], [108, "9+"]].map(([m, l]) => b("edad:" + m, `<b>${l}</b>${un("yrs")}`, "", `aria-pressed="${D.ageM === m}"`)).join("")}</div>`;
    if (ui.i === 1) return h + `<h1>${t("q_prio")}</h1>${AREAS.map(a => b("meta:" + a, t("p_" + a), "fila", `aria-pressed="${D.prio === a}"`)).join("")}`;
    const alguno = Object.values(D.flags).some(Boolean);
    return h + `<h1>${t("q_flags")}</h1><p class="mid">${t("q_flags2")}</p>${alguno ? "" : b("lista", t("f_ok"), "go")}${["nowalk", "nohands", "nohear", "nosee", "choke", "seizure", "lost"].map(f => b("marca:" + f, t("f_" + f), "fila chk", `aria-pressed="${!!D.flags[f]}"`)).join("")}${D.flags.lost ? `<div class="aviso"><b>${t("lost_h")}</b><p>${t("lost_t")}</p></div>` : ""}${alguno ? b("lista", t("guarda"), "go") : ""}`;
  },

  hoy() {
    const j = lista()[0], x = tx(j.id), l = S.log, u = l[l.length - 1], yaHoy = l.filter(e => e.d === hoy()), v = l.filter(e => e.id === j.id).pop();
    const n = u && !yaHoy.length ? hoy() - u.d : 0, linea = yaHoy.length ? t("hoy1", { a: yaHoy.map(e => tx(e.id)[0]).join(", ") }) : u ? t("antes", { c: n === 1 ? t("ayer") : t("hace", { n }), a: tx(u.id)[0], r: t("r" + u.r) }) : "";
    const vp = S.birth ? vacPlan(S.birth, S.vac, hoy()).find(q => q.st === "next") : null, cerca = vp && vp.d - hoy() <= 14;
    return `<div class="rojo casa1"><header class="top">${S.otros.length ? b("cual", nombre(S) + " ▾", "marca") : `<b class="marca">${S.h?.name ? esc(S.h.name) : "Pasito"}</b>`}${b("voz", ico(S.mudo ? "mudo" : "voz") + t(S.mudo ? "sinvoz" : "voz"), "sal", `aria-pressed="${!S.mudo}"`)}</header>${lienzo(j.id, 2)}
      <section>${linea ? `<p class="fino">${linea}</p>` : ""}<h1>${x[0]}</h1><p>${j.min}${un("minu")} · ${mats(j) || t("nada")}</p>${v?.r === 2 || v?.r === 1 ? `<p>${t("porque" + v.r)}</p>` : ""}</section>
      <footer>${b("juega:" + j.id, t("empieza"), "go")}<div class="par">${b("todos", t("p_otro"), "txt")}${S.h ? "" : b("datos", t("ajusta"), "txt")}</div></footer></div>
      ${S.h?.flags.lost ? `<div class="aviso"><b>${t("lost_h")}</b><p>${t("lost_t")}</p></div>` : ""}${cerca ? b("vac", t("vac_near", { d: dia(vp.d) }), "fila") : ""}`;
  },

  todos() {
    const G = { nada: [], cocina: [], ropa: [] };
    for (const j of lista()) G[!j.mats.length ? "nada" : j.mats.some(m => ["cuchara", "vasos", "olla", "fruta"].includes(m)) ? "cocina" : "ropa"].push(j);
    return `${cabeza("inicio")}<h1>${t("todos")}</h1>${S.h ? "" : `<p class="mid">${t("todos0")}</p>`}${Object.entries(G).map(([g, l]) => l.length ? `<h2>${t("g_" + g)}</h2><div class="mosaico">${l.map(j => b("juega:" + j.id, `${lienzo(j.id, 2, "", 1)}<b>${tx(j.id)[0]}</b><span>${j.min}${un("minu")}${mats(j) ? " · " + mats(j) : ""}</span>`)).join("")}</div>` : "").join("")}`;
  },

  hijo() {
    const l = [...S.log].reverse(), c = cambios();
    return `<header class="top"><b class="marca">${S.h?.name ? esc(S.h.name) : t("t_hijo")}</b></header><h1>${t("diario")}</h1>
      ${l.length ? `<ol class="diario">${l.slice(0, ui.todo ? 200 : 4).map(e => `<li><time>${dia(e.d, { day: "numeric", month: "short" })}</time><div><b>${tx(e.id)[0]}</b> ${t("r" + e.r)}${e.n ? `<q>${esc(e.n)}</q>` : ""}</div></li>`).join("")}</ol>${l.length > 4 && !ui.todo ? b("vertodo", t("mas"), "txt") : ""}` : `<p class="mid">${t("diario0")}</p>`}
      ${c.length ? `<h2>${t("cambio_h")}</h2><ul class="diario">${c.slice(0, 5).map(k => `<li><div><b>${tx(k.id)[0]}</b> ${t("cambio", { a: t("r" + k.a), b: t("r" + k.b) })}</div></li>`).join("")}</ul>` : ""}
      ${l.length ? b("manda", ui.ok ? t("copied") : t("manda"), "alt") : ""}
      <div class="filas">${[["vac", "vac"], ["datos", "datos"], ["avisos", "avisos"], ...(DEMO || instalada() ? [] : [["instalar", "inst_h"]]), ["ninos", "kids"], ["ayuda", "ayuda"]].map(([a, k]) => b(a, t(k), "fila va")).join("")}</div>
      <p class="mid">${t("idioma")}</p>${lenguas()}`;
  },

  vac() {
    let h = `${cabeza()}<h1>${t("vac")}</h1><label>${t("vac_birth")}<input id="nace" type="date" value="${S.birth || ""}" min="${isoDe(hoy() - 6575)}" max="${isoDe(hoy())}"></label>`;
    if (S.birth) {
      const pl = vacPlan(S.birth, S.vac, hoy()), nx = pl.find(v => v.st === "next");
      if (nx) h += `<p class="mid">${t("vac_next")}</p><h1 class="prox">${dia(nx.d)}</h1><p>${nx[S.lang].join(" · ")}</p>${b("vaccal", ui.ok ? t("copied") : t("vac_cal"), "go")}`;
      h += `<div class="aviso"><b>${t("vac_out")}</b><p>${t("vac_out_t")}</p><a href="${BROTE.url}" target="_blank" rel="noopener">${t("vac_out_l")}</a></div>`;
      h += pl.map(v => `<div class="dosis"><b>${v.m === 0 ? t("vac_age0") : v.m < 24 ? t("vac_m", { n: v.m }) : t("vac_y", { n: v.m / 12 })}</b> <span class="mid">${dia(v.d)}</span><p>${v[S.lang].join("<br>")}</p>${v.st === "ask" ? `<p class="mid">${t("vac_ask")}</p>` : ""}${v.st === "next" && v !== nx ? "" : b("puesta:" + v.id, t("vac_ok"), "fila chk", `aria-pressed="${v.st === "ok"}"`)}</div>`).join("");
    }
    return h + `<p>${t("vac_warn")}</p><p class="mid">${t("vac_src")} <a href="${VAC_SRC.url}" target="_blank" rel="noopener">${t("vac_see")}</a></p>`;
  },
  avisos: () => `${cabeza()}<h1>${t("avisos")}</h1>${DEMO ? `<p>${t("avisos_no")}</p>` : `<p>${t("avisos_t")}</p><label><input id="hora" type="time" value="${S.hora || "18:00"}"></label>${b("calendario", t("avisos"), "go")}${ui.ok ? `<p role="status">${t("avisos_ok")}</p>` : ""}`}`,
  instalar: () => `${cabeza()}<h1>${t("inst_h")}</h1><p>${t("inst_t")}</p><ol class="pasos">${[1, 2, 3].map(n => `<li>${t((ios ? "ios_" : "and_") + n)}</li>`).join("")}</ol>`,
  ninos: () => `${cabeza()}<h1>${t("kids")}</h1><label>${t("name")}<input id="nombre" value="${esc(S.h?.name || "")}" maxlength="24" autocomplete="off"></label>${S.otros.map((k, i) => b("otro:" + i, nombre(k), "fila va")).join("")}${b("agrega", t("kid_add"), "alt")}${b("borra", ui.er ? t("erase2") : t("erase"), "txt")}`,
  ayuda: () => `${cabeza()}<h1>${t("red_h")}</h1><ul class="puntosl">${ALERTAS[li()].map(x => `<li>${x}</li>`).join("")}</ul><h2>${t("doc_h")}</h2><p>${t("doc_t")}</p>
      <h2>${t("free_h")}</h2><p class="mid">${t("free_t")}</p>${CENTROS.map(c => `<div class="centro"><span><b>${c[0]}</b><br>${c[1]}, ${c[2]}${un("yrs")}</span><a href="tel:+502${c[3]}">${c[3].slice(0, 4)}-${c[3].slice(4)}</a></div>`).join("")}<div class="centro"><span><b>Retalhuleu, Chiquimula, Alta Verapaz, Petén</b><br>${t("sosep")}</span></div>
      <h2>${t("ev_h")}</h2><p>${t("ev_t")}</p><h2>${t("priv_h")}</h2><p>${t("priv_t")}</p>${DEMO ? "" : `<a href="privacidad.html#${S.lang}">${t("priv_l")}</a>`}<p class="mid cred">${t("cred")}</p>`,
};

/* ---------- niños, cambios, resumen ---------- */
const DE = ["h", "log", "birth", "vac"], saca = () => Object.fromEntries(DE.map(k => [k, S[k]])), pone = k => { const f = nuevo(); for (const x of DE) S[x] = k?.[x] ?? f[x]; };
const nombre = k => k.h?.name ? esc(k.h.name) : k.h ? `${Math.floor(k.h.ageM / 12)}${un("yrs")}` : t("t_hijo");
function cambios() {
  const m = {}; for (const e of S.log) (m[e.id] ||= []).push(e.r);
  return Object.entries(m).filter(([, r]) => r.length > 1 && r[r.length - 1] > r[0]).map(([id, r]) => ({ id, a: r[0], b: r[r.length - 1] }));
}
const resumen = () => [`Pasito${S.h?.name ? " · " + S.h.name : ""}${S.h ? ` · ${Math.floor(S.h.ageM / 12)}${un("yrs")}` : ""}`, "", ...cambios().map(k => `${tx(k.id)[0]}. ${t("cambio", { a: t("r" + k.a), b: t("r" + k.b) })}`), "", ...S.log.slice(-20).reverse().map(e => `${dia(e.d, { day: "numeric", month: "short" })}: ${tx(e.id)[0]}. ${t("r" + e.r)}.${e.n ? ` “${e.n}”` : ""}`), "", ...Object.keys(S.h?.flags || {}).filter(f => S.h.flags[f]).map(f => t("f_" + f)), "", t("manda_n")].join("\n").replace(/\n{3,}/g, "\n\n");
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
const cierra = () => document.querySelector("dialog")?.remove();
function pregunta(h, p, btns) {
  cierra(); const d = document.createElement("dialog"); d.setAttribute("aria-labelledby", "dh"); d.innerHTML = `<h2 id="dh">${h}</h2>${p ? `<p>${p}</p>` : ""}${btns.join("")}`;
  d.addEventListener("close", cierra); d.addEventListener("click", e => { const x = e.target.closest("[data-a]"); if (!x && e.target !== d) return; cierra(); if (x) corre(x.dataset.a); }); document.body.append(d); d.showModal();
}

/* ---------- acciones ---------- */
const va = (v, x = {}) => { So.calla(); cierra(); ui = { v, ...x }; pinta(); };
const oir = () => S.mudo ? "" : b("oir", ico("voz"), "oir", `aria-label="${t("otravez")}"`);
const paso = p => { ui = { ...ui, p }; pinta(); narra(); };
const casaV = () => S.h || S.log.length ? "hoy" : "portada";
const A = {
  lang(l) { S.lang = l; t = mk(l); guarda(); document.documentElement.lang = l; guardaVoz(); pinta(1); },
  voz() { S.mudo = !S.mudo; So.callado(S.mudo); guarda(); pinta(1); if (!S.mudo) narra(); },
  juega(id) { So.prepara(S.lang, id); ui = { v: "juego", id, p: 1 }; pinta(); narra(); try { navigator.wakeLock?.request("screen").then(w => { vela = w; }).catch(() => {}); } catch {} },
  oir() { ui = { ...ui }; hablo = Infinity; narra(); },
  sigue() { typeof ui.p === "number" ? paso(ui.p < 3 ? ui.p + 1 : "q") : ui.p === "facil" ? paso("q") : A.fin(); },
  // La respuesta se guarda al tocarla. Si no salió, lo siguiente ya es la forma más fácil, no una carita triste.
  dice(r) {
    r = +r; if (ui.facil) { S.log[S.log.length - 1].r = r === 3 ? 2 : r; guarda(); return r ? A.fin() : paso("no"); }
    S.log.push({ d: hoy(), id: ui.id, r }); guarda(); if (S.log.length === 1) navigator.storage?.persist?.().catch(() => {});
    if (r === 1) { ui.facil = 1; paso("facil"); } else r === 3 ? paso("dificil") : r === 0 ? paso("no") : A.fin();
  },
  copia() { paso("copia"); }, fin() { paso("fin"); }, casa() { va(casaV()); },
  inicio() { ui.v === "juego" && ui.p !== "fin" ? pregunta(t("sale_q"), typeof ui.p === "number" || ui.p === "q" && !ui.facil ? t("sale_t") : "", [b("casa", t("sale_si"), "go"), b("cerrar", t("sale_no"), "alt")]) : A.casa(); }, cerrar() {},
  atras() {
    if (document.querySelector("dialog")) return cierra(); if (ui.v === "datos") return ui.i ? va("datos", { i: ui.i - 1 }) : va(S.h ? "hijo" : casaV());
    if (ui.v === "juego") return ui.p === "fin" ? A.casa() : typeof ui.p === "number" && ui.p > 1 ? paso(ui.p - 1) : A.inicio();
    va(["vac", "avisos", "instalar", "ninos", "ayuda"].includes(ui.v) ? "hijo" : casaV());
  },
  todos() { va("todos"); }, hoy() { va("hoy"); }, hijo() { va("hijo"); }, vac() { va("vac"); }, avisos() { va("avisos"); }, ninos() { va("ninos"); }, ayuda() { va("ayuda"); }, vertodo() { ui.todo = 1; pinta(1); },
  datos() { D = S.h ? structuredClone(S.h) : { ageM: 0, prio: null, flags: {} }; va("datos", { i: 0 }); }, edad(m) { D.ageM = +m; va("datos", { i: 1 }); }, meta(a) { D.prio = a; va("datos", { i: 2 }); }, marca(f) { D.flags[f] = !D.flags[f]; pinta(1); },
  lista() { S.h = D; guarda(); va("hoy"); }, manda() { manda(resumen()); },
  cual() { pregunta(t("kid_q"), "", [b("cerrar", nombre(S), "fila"), ...S.otros.map((k, i) => b("otro:" + i, nombre(k), "fila"))]); },
  otro(i) { const k = S.otros[i]; S.otros[i] = saca(); pone(k); guarda(); va("hoy"); }, agrega() { S.otros.push(saca()); pone(); guarda(); A.datos(); },
  borra() { if (!ui.er) { ui.er = 1; return pinta(1); } const l = S.lang; try { localStorage.removeItem(CLAVE); } catch {} S = { ...nuevo(), lang: l }; va("portada"); },
  puesta(id) { S.vac = S.vac.includes(id) ? S.vac.filter(x => x !== id) : [...S.vac, id]; guarda(); pinta(1); },
  vaccal() {
    const pl = vacPlan(S.birth, S.vac, hoy()).filter(v => v.st === "next"); if (DEMO) return manda(pl.map(v => `${dia(v.d)}: ${v[S.lang].join(" · ")}`).join("\n") + "\n\n" + t("vac_warn"));
    ics("vacunas.ics", pl.flatMap(v => ["BEGIN:VEVENT", `UID:pasito-${v.id}-${f8(v.d)}`, `DTSTAMP:${f8(hoy())}T000000Z`, `DTSTART;VALUE=DATE:${f8(v.d)}`, `SUMMARY:${t("vac")}: ${v[S.lang].join(" / ").replace(/,/g, "\\,")}`, "BEGIN:VALARM", "TRIGGER:-P7D", "ACTION:DISPLAY", `DESCRIPTION:${t("vac")}`, "END:VALARM", "END:VEVENT"]));
  },
  calendario() { S.hora = document.getElementById("hora").value || "18:00"; guarda(); const d = f8(hoy() + 1), u = location.href.split("#")[0]; ics("pasito.ics", ["BEGIN:VEVENT", "UID:pasito-diario", `DTSTAMP:${d}T000000Z`, `DTSTART:${d}T${S.hora.replace(":", "")}00`, "DURATION:PT5M", "RRULE:FREQ=DAILY", `SUMMARY:${t("cal")}`, `DESCRIPTION:${u}`, `URL:${u}`, "BEGIN:VALARM", "TRIGGER:PT0M", "ACTION:DISPLAY", `DESCRIPTION:${t("cal")}`, "END:VALARM", "END:VEVENT"]); ui.ok = 1; pinta(1); },
  async instalar() { if (!instala) return va("instalar"); instala.prompt(); await instala.userChoice; instala = null; pinta(1); },
};
// Sin internet también habla: guarda la voz del idioma elegido.
const guardaVoz = () => navigator.serviceWorker?.controller?.postMessage(Object.keys(INDICE[S.lang]).map(k => `voz/${S.lang}-${k}.mp3`));
const corre = a => { const [f, ...q] = a.split(":"); A[f]?.(...q); };
let vela = null;

/* ---------- la voz lleva el juego ---------- */
async function narra() {
  if (ui.v !== "juego") return; const este = ui, { p, id } = ui, j = POR[id], G = [INDICE, S.lang, "guia"], J = [INDICE, S.lang, id]; let oyo = true;
  if (typeof p === "number") oyo = await So.di(...J, j.dice === p ? [p - 1, 3] : [p - 1]);
  else if (p === "q") oyo = await So.di(...J, [6]);
  else if (p === "facil") { oyo = await So.di(...G, [0]); if (oyo && ui === este) await So.di(...J, [4]); }
  else if (p === "dificil") { oyo = await So.di(...G, [1]); if (oyo && ui === este) await So.di(...J, [5]); }
  else if (p === "no") So.di(...G, [2]);
  if (ui !== este) return; hablo = performance.now();
  // El teléfono cuenta el silencio por usted: es lo que más cuesta hacer.
  const seg = p === "copia" ? 60 : j.pausa?.[0] === p ? j.pausa[1] : 0, q = seg && raiz.querySelector(".pausa"); if (!q) return;
  q.classList.add("ya"); setTimeout(() => { if (ui === este) { So.suena("clin"); q.classList.add("fin"); q.querySelector("span").textContent = p === "copia" ? t("copia_f") : t("sigue"); } }, seg * 1000);
}

/* ---------- dibujo ---------- */
let t0 = 0, antes = 0, hablo = Infinity; const calma = matchMedia("(prefers-reduced-motion: reduce)");
function traza(cv, seg) {
  const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; const r = Math.min(devicePixelRatio || 1, 2); if (cv.width !== Math.round(w * r)) cv.width = Math.round(w * r); if (cv.height !== Math.round(h * r)) cv.height = Math.round(h * r);
  const g = cv.getContext("2d"), e = Math.min(w / 340, h / 252) * r; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(e, 0, 0, e, cv.width / 2 - 180 * e, (cv.height - 252 * e) * .62 - 24 * e); dibuja(pincel(g), ESCENAS[cv.dataset.id][cv.dataset.p - 1], seg);
}
function cuadro(ahora) {
  requestAnimationFrame(cuadro); const cv = raiz.querySelector(".escena:not([data-q])"); if (!cv || document.hidden) return;
  const E = ESCENAS[cv.dataset.id][cv.dataset.p - 1], seg = calma.matches ? E.d * .7 : (ahora - t0) / 1000; traza(cv, seg);
  // Los efectos suenan dos vueltas, cuando la voz ya terminó, y nunca mientras se espera al niño.
  if (ui.v === "juego" && typeof ui.p === "number" && POR[ui.id].pausa?.[0] !== ui.p && E.ev && ahora > hablo && seg < (hablo - t0) / 1000 + E.d * 2) { const a = antes % E.d, z = seg % E.d; for (const [m, k] of E.ev) if (a <= m && (z > m || z < a)) So.suena(k); }
  antes = seg;
}
function pinta(igual) {
  const y = scrollY, tab = ["hoy", "hijo"].includes(ui.v); raiz.className = (tab ? "tab " : "") + "v-" + ui.v; if (!igual) { t0 = performance.now(); antes = 0; hablo = Infinity; }
  raiz.innerHTML = `<main>${V[ui.v]()}</main>${tab ? `<nav><div>${["hoy", "hijo"].map(k => b(k, t("t_" + k), "", ui.v === k ? 'aria-current="page"' : "")).join("")}</div></nav>` : ""}`;
  const m = ui.v === "juego" && typeof ui.p === "number" ? POR[ui.id].musica : 0; m ? So.toca(m) : So.para();
  if (ui.v !== "juego" && vela) { vela.release().catch(() => {}); vela = null; }
  raiz.querySelectorAll(".escena[data-q]").forEach(c => traza(c, ESCENAS[c.dataset.id][1].d * .45)); scrollTo(0, igual ? y : 0);
  if (!igual && ui.v !== "portada" && history.state !== 1) try { history.pushState(1, ""); } catch {}
}
raiz.addEventListener("click", e => { So.despierta(); const x = e.target.closest("[data-a]"); if (x) corre(x.dataset.a); });
raiz.addEventListener("change", e => { const { id, value: v } = e.target; if (id === "nombre") { S.h ||= { ageM: 36, prio: null, flags: {} }; S.h.name = v.trim(); guarda(); } if (id === "nace" && v && e.target.validity.valid) { S.birth = v; guarda(); pinta(1); } });
raiz.addEventListener("input", e => { if (e.target.id === "nota") { S.log[S.log.length - 1].n = e.target.value.trim(); guarda(); } });
addEventListener("popstate", () => { if (ui.v === casaV() && !document.querySelector("dialog")) return; A.atras(); try { history.pushState(1, ""); } catch {} });
addEventListener("resize", () => raiz.querySelectorAll(".escena[data-q]").forEach(c => traza(c, 1)));
document.addEventListener("visibilitychange", () => { if (!document.hidden && ui.v === "hoy") pinta(1); });
So.callado(S.mudo); document.documentElement.lang = S.lang; pinta(); requestAnimationFrame(cuadro);
if ("serviceWorker" in navigator && !DEMO && (location.protocol === "https:" || location.hostname === "localhost")) navigator.serviceWorker.register("sw.js").catch(() => {}), navigator.serviceWorker.ready.then(() => setTimeout(guardaVoz, 4000)).catch(() => {});
