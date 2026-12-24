import * as C from "./core.js";
import { tr, setLang, lang, LANGS, SRC } from "./i18n.js";
const KEY = "calenturita.v1", $ = document.getElementById("app"), { H } = C, now = () => Date.now();
const uid = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), x => x.toString(36).padStart(2, "0")).join("").slice(0, 14);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const blank = () => ({ lang: "", kids: [], cur: "" });
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.kids)) return { ...blank(), ...s, kids: s.kids.filter(k => k && k.id && /^\d{4}-\d\d$/.test(k.b)).map(k => ({ ...k, iv: k.iv || {}, log: (k.log || []).map(e => C.cleanEntry(e, now())).filter(Boolean) })) }; } catch { /* datos dañados o sin permiso: se empieza de nuevo */ }
  return blank();
}
let S = load(), V = { v: "home" }, toast = null, toastT = 0;
const guess = () => { const l = (navigator.language || "es").slice(0, 2); return LANGS.some(x => x[0] === l) ? l : "es"; };
setLang(S.lang || guess());
const kid = () => S.kids.find(k => k.id === S.cur) || S.kids[0];
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch { say(tr("full")); return false; } }
function say(t, undo) { toast = { t, undo }; clearTimeout(toastT); toastT = setTimeout(() => { toast = null; document.querySelector(".toast")?.remove(); }, undo ? 7000 : 3500); }
let keep = 0, fx = 0;
// Corrige una anotación conservando su identidad, para que el otro teléfono también reciba el cambio.
function change(id, e) {
  const k = kid(), old = k.log.find(x => x.i === id); if (!old) return add(e);
  const nu = { ...e, i: id, u: now() }; k.log = C.sorted(k.log.map(x => (x === old ? nu : x))); if (save()) say(tr("saved"), () => { k.log = C.sorted(k.log.map(x => (x.i === id ? old : x))); }); return nu;
}
function add(e) {
  if (!keep++) navigator.storage?.persist?.().catch(() => {});
  const k = kid(), full = { i: uid(), t: now(), ...e }, prev = k.log;
  k.log = C.sorted([...prev, full]); if (save()) say(tr("saved"), () => { k.log = k.log.filter(x => x.i !== full.i); }); return full;
}

// Tiempo y nombres
const loc = () => ({ es: "es-GT", en: "en-US", ko: "ko-KR" })[lang()];
const dur = ms => { const m = Math.max(0, Math.round(ms / 6e4)), h = Math.floor(m / 60); return m < 60 ? tr("min", { n: m }) : h >= 48 ? tr("d", { n: Math.floor(h / 24) }) : m % 60 ? tr("hm", { h, m: m % 60 }) : tr("h", { n: h }); };
const ago = t => (now() - t < 6e4 ? tr("now") : tr("ago", { x: dur(now() - t) }));
const clock = t => new Date(t).toLocaleTimeString(loc(), { hour: "numeric", minute: "2-digit" }).replace(/\s/g, "\u00a0");
// "las 8:11", "ayer a las 5:10", "mañana a la 1:20": en español el artículo cambia con la una.
const hora = t => (lang() === "es" ? (new Date(t).getHours() % 12 === 1 ? "la " : "las ") : "") + clock(t);
const momento = (t, a = "") => { a = a && lang() === "es" ? "a " : a === "at" && lang() === "en" ? "at " : ""; const x = dayN(t) - dayN(now()); return x === 0 ? a + hora(t) : tr(x === -1 ? "tY" : x === 1 ? "tM" : "tD", { h: hora(t), d: new Date(t).toLocaleDateString(loc(), { day: "numeric", month: "short" }) }); };
const dayN = t => { const d = new Date(t); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const day = t => { const x = dayN(now()) - dayN(t); return x === 0 ? tr("today") : x === 1 ? tr("yest") : new Date(t).toLocaleDateString(loc(), { day: "numeric", month: "short" }); };
const age = k => { const m = C.ageMonths(k.b, now()); return m < 1 ? tr("newborn") : m === 1 ? tr("month1") : m < 24 ? tr("months", { n: m }) : tr("years", { n: Math.floor(m / 12) }); };
const nm = k => k.n || tr("kid"), deg = v => v.toFixed(1) + "°";
const medN = e => (e.m === "otra" ? e.n || tr("otra") : tr(e.m));
const why = w => tr((C.RED.includes(w) || C.AMB.includes(w) ? "S_" : "Y_") + w);
const CK = '<i class="ck"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M2.5 8.5l3.5 3.5 7.5-8.5"/></svg></i>';
const btn = (a, t, c = "s", x = "") => `<button class="${c}" data-a="${a}" ${x}>${t}</button>`;
const head = (t, back = "home") => `<div class="top">${V.v === "signs" ? "<span></span>" : btn("signs", tr("emer"), "em")}${btn(back, tr("close"), "q")}</div><div class="pg"><h1>${t}</h1>`;
const label = e => ({ t: () => (e.hot ? tr("hotS") : `<b>${deg(e.v)}</b> ${tr("w_" + e.w)}`), m: () => `<b>${esc(medN(e))}</b>${e.q ? " " + esc(e.q) : ""}`, s: () => (e.s.length ? e.s.map(s => tr("S_" + s)).join(". ") : tr("E_ok")), since: () => `${tr("E_since")}: ${day(e.from)}`, doc: () => tr("E_doc"), fin: () => tr("E_fin"), n: () => esc(e.x) })[e.k]();
const langs = () => `<div class="lang">${LANGS.map(([k, n]) => btn("lang:" + k, n, "", `aria-pressed="${lang() === k}" lang="${k}"`)).join("")}</div>`;
const calls = () => `<div class="call"><a href="tel:122">${tr("call", { n: 122 })}</a><a href="tel:123">${tr("call", { n: 123 })}</a></div><p class="sm">${tr("gt")}: 122 ${tr("callB")}, 123 ${tr("callM")}</p>`;
// La regla de un termómetro de vidrio: el mercurio llega hasta la última medida.
function rule(v, hot, old) {
  const x = t => 4 + (Math.max(35, Math.min(42, t)) - 35) / 7 * 334;
  return `<svg class="rule" viewBox="0 0 342 48" aria-hidden="true">${Array.from({ length: 36 }, (_, i) => `<path d="M${(4 + i * 334 / 35).toFixed(1)} 16v${i % 5 ? 6 : 12}" stroke="currentColor" stroke-width="${i % 5 ? 1 : 1.5}"/>`).join("")}${[35, 36, 37, 38, 39, 40, 41, 42].map(n => `<text x="${x(n)}" y="44" text-anchor="${n === 35 ? "start" : n === 42 ? "end" : "middle"}">${n}</text>`).join("")}<path d="M0 6H342" stroke="currentColor" stroke-opacity=".18" stroke-width="7"/>${old ? `<path d="M${x(old).toFixed(1)} -3V15" stroke="currentColor" stroke-width="2" stroke-dasharray="3 2"/>` : ""}${v ? `<path d="M0 6H${x(v).toFixed(1)}" class="merc" stroke="${hot ? "var(--merc)" : "currentColor"}" stroke-width="7"/><path class="cur" d="M${x(v).toFixed(1)} 0V29" stroke="${hot ? "var(--merc)" : "currentColor"}" stroke-width="2"/>` : ""}</svg>`;
}

// Toda la historia en un dibujo: la temperatura, cuánto cubre cada medicina y dónde estamos ahora.
function chart(ep, live) {
  const p = ep.filter(e => e.k === "t" && !e.hot), k = kid(), meds = ep.filter(e => e.k === "m"); if (!p.length || p.length + meds.length < 2 || (live && p.length < 2 && now() - ep[0].t < H / 2)) return "";
  const iv = e => (k?.iv?.[C.medKey(e)] || 0) * H, ts = [...p, ...meds].map(e => e.t), n = now(), a = live ? Math.min(p.at(-1).t, Math.max(Math.min(...ts), n - 24 * H)) : Math.min(...ts);
  const z = Math.max(a + 4 * H, ...(live ? [n + .5 * H, ...meds.map(e => Math.min(e.t + iv(e), n + 8 * H))] : ts)), pv = p.filter(e => e.t >= a), fv = C.feverAt(p.at(-1).w);
  const lo = Math.min(36.4, ...pv.map(e => e.v - .4)), hi = Math.max(39.6, ...pv.map(e => e.v + .5)), x = t => 50 + (t - a) / (z - a) * 316, y = v => 14 + (hi - v) / (hi - lo) * 176;
  const keys = [...new Set(meds.filter(e => e.t + iv(e) >= a).map(C.medKey))].slice(0, 3), h0 = 206, alto = h0 + keys.length * 44 + 30, F = (v, q = 1) => v.toFixed(q);
  let ux = -99; const lab = [...pv].reverse().map(e => { const X = x(e.t); if (ux !== -99 && ux - X < 46) return ""; ux = X; return `<text class="v" x="${F(Math.min(X, 366))}" y="${F(y(e.v) - 15)}" text-anchor="middle">${e.v.toFixed(1)}</text>`; }).join("");
  const bands = keys.map((key, i) => { const l = meds.filter(e => C.medKey(e) === key && e.t + iv(e) >= a), Y = h0 + i * 44; return `<text x="50" y="${Y + 12}" style="fill:var(--ink)">${esc(medN(l.at(-1)))}</text>${l.map(e => { const X = Math.max(50, x(e.t)), X2 = iv(e) ? Math.min(384, x(e.t + iv(e))) : X + 6, N = live ? Math.max(X, Math.min(X2, x(n))) : X2; return `<path d="M${F(X)} ${Y + 25}H${F(X2)}" stroke="var(--amb)" stroke-opacity=".32" stroke-width="14"/><path d="M${F(X)} ${Y + 25}H${F(N)}" stroke="var(--amb)" stroke-width="14"/><path d="M${F(X)} ${Y + 16}v18" stroke="var(--ink)" stroke-width="2"/>`; }).join("")}`; }).join("");
  const X = x(n);
  return `<svg class="g" viewBox="0 0 390 ${alto}" role="img" aria-label="${tr("temps")}: ${p.map(e => deg(e.v)).join(", ")}">${live ? `<path d="M0 0H${F(X)}V${alto - 24}H0z" fill="var(--key)"/>` : ""}${[37, 38, 39, 40, 41].filter(v => v < hi - .1).map(v => `<path d="M0 ${F(y(v))}H390" stroke="var(--line)"/><text x="10" y="${F(y(v) - 5)}">${v}°</text>`).join("")}<path d="M50 ${F(y(fv))}H390" stroke="var(--red)" stroke-dasharray="3 5"/>${live ? `<path d="M${F(X)} 0V${alto - 24}" stroke="var(--ink)" stroke-width="1.5"/>` : ""}<path d="M${pv.map(e => F(x(e.t)) + " " + F(y(e.v))).join("L")}" fill="none" stroke="var(--red)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>${pv.map(e => `<circle cx="${F(x(e.t))}" cy="${F(y(e.v))}" r="7" fill="${C.isFever(e) ? "var(--red)" : "var(--bg)"}" stroke="var(--red)" stroke-width="3"/>`).join("")}${lab}${bands}<text x="50" y="${alto - 5}">${clock(a)}</text>${live ? (X > 130 ? `<text x="${F(Math.min(X, 366))}" y="${alto - 5}" text-anchor="middle" style="fill:var(--ink)">${tr("w0")}</text>` : "") + (384 - X > 90 ? `<text x="382" y="${alto - 5}" text-anchor="end">${clock(z)}</text>` : "") : `<text x="382" y="${alto - 5}" text-anchor="end">${clock(z)}</text>`}</svg>`;
}
const rows = l => [...l].reverse().map(e => `<button class="row" data-a="entry:${e.i}"><time>${dayN(e.t) === dayN(now()) ? "" : day(e.t) + "<br>"}${clock(e.t)}</time><span>${label(e)}</span></button>`).join("");
const link = (a, t, sub = "") => `<button class="row" data-a="${a}"><span>${t}${sub ? `<small>${sub}</small>` : ""}</span></button>`;
// Termómetro de vidrio de la primera pantalla. Al abrir, el mercurio baja despacio.
const thermo = quiet => { const y = t => 500 - (t - 35) * 62; return `<svg class="thermo" viewBox="0 0 200 700" preserveAspectRatio="xMaxYMax meet" aria-hidden="true"><path d="M66 560V64a36 36 0 0 1 72 0V560a76 76 0 1 1-72 0z" class="glass"/><circle cx="102" cy="627" r="56" fill="var(--red)"/><path d="M92 600V${y(36.8)}h20V600z" fill="var(--red)" class="${quiet ? "" : "baja"}"/><path d="M126 70V548" class="luz"/><path d="M68 600a44 44 0 0 1 20-14" class="luz"/>${Array.from({ length: 71 }, (_, i) => { const n = 35 + i / 10, l = i % 10 ? (i % 5 ? 9 : 15) : 22; return `<path d="M66 ${y(n).toFixed(1)}h${l}" stroke="currentColor" stroke-width="${i % 10 ? 1 : 2}"/>`; }).join("")}${[35, 36, 37, 38, 39, 40, 41, 42].map(n => `<text x="56" y="${y(n) + 7}" text-anchor="end">${n}</text>`).join("")}</svg>`; };
// Qué hacer con cada medicina: primero la hora, después de dónde sale.
function medLines(k, lv) {
  return C.meds(k, now()).filter(m => m.ago < 24 * H).map(m => { const left = m.next - now(), wait = left > 6e4; return `<div class="md mb"><p><b>${esc(medN(m.e))}</b>${m.e.q ? " " + esc(m.e.q) : ""} <span class="soft">${ago(m.e.t)}</span></p>${m.iv ? (wait ? `<div class="tubo"><i style="width:${Math.round(100 * m.ago / (m.iv * H))}%"></i></div><p class="cd">${tr("medNo", { t: momento(m.next) })}</p><p class="soft sm">${tr("left", { x: dur(left) })}, ${tr("waitL", { n: m.iv })}</p>` : `<p>${tr("okL", { n: m.iv })}.${lv === "rojo" || lv === "ambar" ? "" : " " + tr("okD")}</p>`) : ""}${m.n24 > 1 ? `<p class="soft sm">${tr("n24", { n: m.n24 })}</p>` : ""}${wait ? btn("cal:" + esc(m.key), tr("cal", { t: momento(m.next) }), "a") : ""}${m.iv ? "" : btn("iv:" + esc(m.key), tr("noIv"), "a")}</div>`; }).join("");
}
// Tres pasos, de casa a emergencia: se ve de un vistazo en cuál está.
const scale = lv => { const L = ["verde", "ambar", "rojo"]; return L.includes(lv) ? `<div class="esc" aria-hidden="true">${L.map(x => `<span${x === lv ? ' class="on"' : ""}>${tr("N_" + x)}</span>`).join("")}</div>` : ""; };
// Cambio entre las dos últimas medidas, solo si se tomaron en el mismo lugar del cuerpo.
const prev = ep => { const p = ep.filter(e => e.k === "t" && !e.hot), a = p.at(-2), b = p.at(-1); return a && a.w === b.w && b === ep.filter(e => e.k === "t").at(-1) ? a : null; };
// Una pregunta a la vez. Cubre todas las señales; un "sí" abre las de esa pregunta.
const QS = [["dorm", "resp", "beber"], ["conv", "sangre", "vomita", "manchas", "piel"], ["cuello", "barriga", "dolor", "irrit", "seco", "orina"], ["ronchas", "defensas", "peor"]];
const duo = (a, ta, b, tb) => `<div class="duo">${btn(a, ta)}${btn(b, tb)}</div>`;
function ask(a) {
  const c = a.chk, e = a.last, i = V.qi || 0, viejas = c ? c.s.filter(s => s !== "conv") : [], nuevo = c && e && e.t > c.t;
  if (V.qi == null && viejas.length && (nuevo || now() - c.t > 6 * H)) return `<div class="ask"><h3>${tr("still", { t: momento(c.t, "at") })}</h3>${duo("qB", tr("yesB"), "q0", tr("noB"))}</div>`;
  const falta = a.level === "verde" && e && C.isFever(e) && e.t > a.docT && !(c && c.t >= e.t);
  if (V.qi == null && !falta) return "";
  if (V.qi == null && c && !c.s.length && now() - c.t < 24 * H) return `<div class="ask"><h3>${tr("same3")}</h3>${duo("qS", tr("yesS"), "q0", tr("noS"))}</div>`;
  return `<div class="ask"><p class="sm">${tr("qn", { a: i + 1, b: QS.length })}</p><h3>${tr("qs")[i]}</h3>${duo("qY", tr("yes"), "qN", tr("no"))}</div>`;
}
function status(a) {
  const e = a.last, lv = a.level, old = e && now() - e.t > 6 * H, p = prev(a.ep), x = p && Math.round((e.v - p.v) * 10) / 10, q = old && lv === "verde" ? "" : ask(a), espera = q && lv === "verde";
  const efecto = p && x < 0 && lv !== "rojo" && !espera && a.ep.some(m => m.k === "m" && ["ace", "ibu"].includes(m.m) && m.t >= p.t - H && m.t <= e.t);
  const lim = a.span && !a.doc ? a.span.from + (a.age < 24 ? 24 : 72) * H : 0, d = espera ? "" : lv === "verde" ? (lim > now() ? tr("chg", { t: momento(lim, 1) }) : tr("chg2")) + `</p><p>` + tr("mean") : a.low && lv !== "rojo" ? tr("D_bajo") : lv === "nada" ? tr("D_nada") : "";
  return `<section class="st ${lv}" data-lv="${lv}" aria-live="polite">${e ? `<div class="num ${e.hot ? "t" : C.isFever(e) ? "f" : ""} ${fx ? "fx" : ""} ${old ? "old" : ""}">${e.hot ? tr("hotS") : e.v.toFixed(1)}<small>${old ? momento(e.t) : ago(e.t)}</small></div>${e.hot ? "" : rule(e.v, C.isFever(e), p?.v)}` : ""}${p && !old ? `<p class="mov">${tr(x < 0 ? "down" : x ? "up" : "same2", { x: Math.abs(x).toFixed(1), t: momento(p.t, !x) })}</p>` : espera && V.qi == null ? `<p class="mov">${tr("has")}</p><p>${tr("hasD")}</p>` : ""}${old && lv === "verde" ? `<h2>${tr("stale")}</h2>${btn("temp", tr("temp"), "p")}` : `${espera ? q : `${scale(lv)}<h2>${lv === "nada" && !e ? tr("quiet") : tr("L_" + lv)}</h2>`}${a.why.length ? `<ul>${a.why.map(w => `<li>${why(w)}</li>`).join("")}</ul>` : ""}${espera ? "" : q}${old ? `<p><b>${tr("stale")}</b></p>` : ""}${efecto ? `<p>${tr("back2")}</p>` : ""}${a.doc && !espera ? `<p>${tr("D_doc")}</p>` : ""}${d ? `<p>${d}</p>` : ""}`}${lv === "rojo" ? calls() : ""}${lv === "rojo" || lv === "ambar" ? btn("doc", tr("sawDoc")) : ""}${espera ? "" : `<p class="xs">${tr("short")}</p>`}</section>`;
}
const kidForm = k => { const y = new Date().getFullYear(), [by, bm] = (k?.b || "-").split("-"); return `<div class="two"><label>${tr("month")}<select id="bm"><option value=""></option>${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}" ${+bm === i + 1 ? "selected" : ""}>${new Date(2024, i, 15).toLocaleDateString(loc(), { month: "long" })}</option>`).join("")}</select></label><label>${tr("year")}<select id="by"><option value=""></option>${Array.from({ length: 16 }, (_, i) => `<option ${+by === y - i ? "selected" : ""}>${y - i}</option>`).join("")}</select></label></div><label>${tr("name")}<input id="bn" maxlength="24" autocomplete="off" value="${esc(k?.n)}"></label>`; };
const bar = () => `<div class="bar">${btn("temp", tr("temp"), "")}${btn("med", tr("med"), "")}</div>`;

const views = {
  home() {
    const k = kid();
    if (!k && !S.seen) return `<div class="top"><b>Calenturita</b>${langs()}</div><div class="hero">${thermo()}<h1>${tr("in1")}</h1><p>${tr("hiD")}</p>${btn("signs", tr("signsShort"), "a")}${btn("first", tr("inSkip"), "a")}</div><div class="bar one">${btn("intro", tr("inHow"), "")}</div>`;
    if (!k) return `<div class="top"><b>Calenturita</b>${langs()}</div><div class="hero">${thermo()}<h1>${tr("hi")}</h1><p>${tr("hiD")}</p>${btn("signs", tr("signsShort"), "a")}</div><div class="bar one">${btn("first", tr("hiGo"), "")}</div>`;
    const a = C.assess(k, now()), ep = a.ep, top = `<div class="top">${btn("kids", `<span>${esc(nm(k))}</span><svg width="12" height="8" viewBox="0 0 12 8" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M1 1.5l5 5 5-5"/></svg>`, "kid")}${btn("signs", tr("emer"), "em")}${btn("menu", tr("menu"), "q")}</div>`;
    if (!ep) {
      const old = C.episodes(k.log), u = old.at(-1), T = u?.filter(e => e.k === "t" && !e.hot) || [], M = u ? [...new Map(u.filter(e => e.k === "m").map(e => [C.medKey(e), `${esc(medN(e))} ${esc(e.q)}`.trim()])).values()] : [];
      const last = u ? `<div class="last"><h3>${tr("lastE")}</h3><p>${tr("lastD", { t: day(u[0].t), d: dur(Math.max(H, u.at(-1).t - u[0].t)) })}</p>${T.length ? `<p>${tr("lastX", { x: Math.max(...T.map(e => e.v)).toFixed(1) })}</p>` : ""}${M.map(m => `<p>${m}</p>`).join("")}${btn("past:" + (old.length - 1), tr("doctor"), "a")}${old.length > 1 ? btn("olds", tr("before"), "a") : ""}</div>` : "";
      return `${top}<div class="hero">${thermo(1)}<h1>${tr("how", { n: k.n ? esc(k.n) : tr("kid").toLowerCase() })}</h1><p>${tr("howD")}</p>${last}<div class="fin">${langs()}</div></div>${bar()}`;
    }
    return `${top}${status(a)}${medLines(k, a.level)}${chart(ep, 1) ? `<div class="md gr"><h3>${tr("night")}</h3>${chart(ep, 1)}</div>` : ""}<div class="md"><h3>${tr("recent")}</h3><div class="rows">${rows(ep.slice(-3))}${link("hist", tr("hist"))}${link("signs", tr("signs"))}${link("report", tr("doctor"))}</div></div><div class="pg">${langs()}</div>${bar()}`;
  },
  intro: () => `<div class="top">${btn("signs", tr("signsShort"), "al")}${kid() ? btn("menu", tr("close"), "q") : btn("home", tr("back"), "q")}</div><div class="pg"><h1>${tr("inT")}</h1><ol class="how">${tr("in3").map(([a, b], i) => `<li><b>${a}</b>${[rule(38.5, true), scale("verde"), ""][i]}${b ? `<p>${b}</p>` : ""}</li>`).join("")}</ol></div>${kid() ? "" : `<div class="bar one">${btn("first", tr("inGo"), "")}</div>`}`,
  first: () => `${head(tr("born"))}<p class="soft">${tr("bornWhy")}</p>${kidForm()}${btn("kid", tr("next"), "p")}<p class="soft sm">${tr("privD")}</p>${btn("priv", tr("privL"), "a")}</div>`,
  priv: () => `${head(tr("privT"), V.from || "home")}<p class="soft sm">${tr("privU")}</p>${tr("privP").map(([a, b]) => `<section class="pv"><h3>${a}</h3><p>${b}</p></section>`).join("")}</div>`,
  hist() { const ep = C.current(kid().log, now()); if (!ep) return views.home(); return `${head(tr("hist"))}<div class="gr">${chart(ep, 1)}</div><div class="rows">${rows(ep)}</div>${btn("note", tr("note"))}${btn("end", tr("endE"), "a")}</div>`; },
  note: () => `${head(tr("note"), "hist")}<label>${tr("noteL")}<textarea id="nx" maxlength="200" rows="4">${esc(V.x)}</textarea></label>${btn("saveN", tr("save"), "p")}</div>`,
  olds() { return `${head(tr("before"))}<div class="rows">${C.episodes(kid().log).map((x, i) => [x, i]).reverse().slice(0, 20).map(([x, i]) => { const mx = Math.max(0, ...x.filter(e => e.v).map(e => e.v)); return `<button class="row" data-a="past:${i}"><time>${day(x[0].t)}</time><span>${mx ? `${tr("max")} <b>${deg(mx)}</b>` : tr("hist")}</span></button>`; }).join("")}</div></div>`; },
  temp() {
    const r = C.parseTemp(V.d), d = V.d, show = r && !r.err && r.f ? r.shown.toFixed(1) : d.length > 2 ? (d[0] === "1" ? d.slice(0, 3) + (d[3] ? "." + d[3] : "") : d.slice(0, 2) + "." + d.slice(2)) : d;
    return `${head(tr(V.id ? "fixT" : "temp"))}<div><div class="read" aria-live="polite">${show || "<em>––.–</em>"}</div><p class="sm" ${r?.err ? 'style="color:var(--red);font-weight:600"' : ""}>${r?.err ? tr("badT") : r?.f ? tr("fIs", { f: r.shown, c: r.v.toFixed(1) }) : tr("typeT")}</p></div>${rule(r && !r.err ? r.v : 0, r && !r.err && C.isFever({ k: "t", v: r.v, w: V.w }))}<div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => btn("k:" + n, n, "")).join("")}${btn("hot", tr("hot"), "tx", `aria-label="${tr("hotL")}"`)}${btn("k:0", 0, "")}${btn("k:x", tr("erase"), "tx")}</div><div class="say"><select id="wh0" aria-label="${tr("where")}">${C.WHERE.map(w => `<option value="${w}" ${V.w === w ? "selected" : ""}>${tr("w_" + w)}</option>`).join("")}</select>${whenUI()}</div>${btn("saveT", tr("save"), "p", r && !r.err ? "" : "disabled")}</div>`;
  },
  since: () => `${head(tr("since"))}<div class="rows">${[0, 1, 2, 3, 4].map(i => link("since:" + i, tr("s" + i))).join("")}</div></div>`,
  med() {
    const k = kid(), d = V.m && draft(), W = d ? C.medWarnings(k, d, now()) : [];
    if (V.ask) return `${head(tr("wTit"))}${warns(W, d)}${W.some(w => w.hi) ? btn("home", tr(V.id ? "cancel" : "wNot"), "p") + btn("saveM!", tr("wGave")) : btn("saveM!", tr("wGave"), "p") + btn("home", tr(V.id ? "cancel" : "wNot"))}</div>`;
    const M = C.meds(k, now()), pre = (id, d) => { const m = M.find(x => x.key === id && x.ago < 24 * H), l = m ? m.next - now() : 0; return link("m:" + id, `<b>${tr(id)}</b>`, m ? (l > 6e4 ? `<b class="no">${tr("medNo", { t: momento(m.next) })}</b>` : tr("lastM", { ago: ago(m.e.t) })) : d); };
    if (!V.m) return `${head(tr("whichMed"))}<div class="rows">${pre("ace", tr("aceD"))}${pre("ibu", tr("ibuD"))}${link("m:otra", `<b>${tr("otra")}</b>`)}</div><p class="soft sm">${tr("noDose")}</p></div>`;
    return `${head(V.m === "otra" ? tr("otra") : tr(V.m))}${V.m === "otra" ? `<label>${tr("medName")}<input id="mn" maxlength="40" autocomplete="off" value="${esc(V.n)}"></label>` : ""}<label>${tr("qty")}<input id="mq" maxlength="40" autocomplete="off" value="${esc(V.q)}"></label>${V.m !== "otra" && !V.q && C.lastQty(k.log, V.m) ? btn("same", tr("same", { q: esc(C.lastQty(k.log, V.m)) }), "a") : ""}<div class="say">${tr("gave")} ${whenUI()}</div>${btn("saveM", tr("save"), "p")}<p class="soft sm">${tr("noDose")}</p></div>`;
  },
  iv: () => `${head(tr("ivQ"))}<div class="rows">${[4, 6, 8, 12, 24].map(n => link("ivs:" + n, tr("ivH", { n }))).join("")}${link("ivs:0", tr("ivNo"))}</div></div>`,
  signs() {
    const o = s => btn("sg:" + s, `<span>${tr("S_" + s)}</span>${CK}`, "row", `role="checkbox" aria-checked="${V.s.includes(s)}"`), red = V.s.some(s => C.RED.includes(s)), alto = red ? `<section class="st rojo"><h2>${tr("L_rojo")}</h2>${calls()}</section>` : "", conv = V.cv || V.s.includes("conv") ? convBox() : btn("cv", tr("convT"));
    if (V.only) return `${head(tr("which"))}</div>${alto}<div class="pg">${V.s.includes("conv") ? convBox() : ""}<div class="rows">${V.only.map(o).join("")}</div>${btn("saveS", tr("save"), "p", V.s.length ? "" : "disabled")}${btn("signs", tr("signs"), "a")}</div>`;
    return `${head(tr("chkT"))}</div>${alto || `<section class="st call1">${calls()}</section>`}<div class="pg">${conv}<h3>${tr("chkRed")}</h3><div class="rows">${C.RED.map(o).join("")}</div><h3>${tr("chkAmb")}</h3><div class="rows">${C.AMB.map(o).join("")}</div>${btn("saveS", V.s.length ? (kid() ? tr("save") : tr("done")) : tr("none"), "p")}</div>`;
  },
  entry() { const e = kid().log.find(x => x.i === V.i); if (!e) return views.home(); return `${head(label(e), "hist")}<p class="soft">${day(e.t)}, ${clock(e.t)}</p>${["t", "m", "n"].includes(e.k) ? btn("fix", tr("fix"), "p") : ""}${btn("del", tr("del"))}</div>`; },
  report() { const k = kid(), ep = V.ep != null ? C.episodes(k.log)[V.ep] : C.current(k.log, now()); if (!ep) return views.home(); const r = sum(k, ep), t = l => `<table>${l.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join("")}</table>`, at = e => `${day(e.t)} ${clock(e.t)}`; return `${head(`${esc(nm(k))}, ${age(k)}`)}${t([r.since && [tr("since2"), `<b>${r.since}</b>`], r.max && [tr("max"), `<b>${r.max}</b>`]].filter(Boolean))}<div class="gr">${chart(ep)}</div><h3>${tr("signsT")}</h3>${r.S1.length || r.D.length ? t([...r.S1.map(([e, x]) => [at(e), x]), ...r.D.map(e => [at(e), tr("visit")])]) : `<p>${tr("nil")}</p>`}<h3>${tr("medsT")}</h3>${r.m.length ? t(r.m.map(e => [at(e), `<b>${esc(medN(e))}</b> ${esc(e.q)}${r.cada(e)}`])) : `<p>${tr("nil")}</p>`}<h3>${tr("temps")}</h3>${t(r.t.map(e => [at(e), label(e)]))}${r.notes.length ? `<h3>${tr("notes")}</h3>${t(r.notes.map(e => [at(e), esc(e.x)]))}` : ""}<p class="soft sm">${tr("noted")}</p><a class="p" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(r.text)}">${tr("wa")}</a>${btn("copyR", tr("copy"))}${V.ep == null ? btn("pass", tr("pass"), "a") : ""}</div>`; },
  pass() { const m = passText(); return `${head(tr("pass"))}<p>${tr("passD")}</p><a class="p" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(m)}">${tr("wa")}</a>${btn("copyP", tr("copy"))}</div>`; },
  imp: () => `${head(tr("impT", { n: esc(nm(V.k)) }))}<p>${tr("impD", { c: V.k.log.length })}</p>${btn("impY", tr("add"), "p")}${btn("home", tr("cancel"))}</div>`,
  end: () => `${head(tr("endQ"))}<p>${tr("D_bajo")}</p>${btn("endY", tr("endY"), "p")}${btn("home", tr("endN"))}</div>`,
  kids: () => `${head(tr("kidsT"))}<div class="rows">${S.kids.map(k => btn("cur:" + k.id, `<span>${esc(nm(k))}<small>${age(k)}</small></span>`, "row", `aria-pressed="${k === kid()}"`)).join("")}</div>${btn("new", tr("addKid"))}${btn("edit", tr("editKid"), "a")}</div>`,
  edit: () => `${head(V.nw ? tr("addKid") : tr("editKid"))}<p>${tr("born")}</p>${kidForm(V.nw ? null : kid())}${btn("kid", tr("save"), "p")}${V.nw ? "" : btn("delK", V.sure ? tr("sure") : tr("delKid"), V.sure ? "p r" : "a")}</div>`,
  menu: () => `${head(tr("menu"))}${langs()}<h3>${tr("priv")}</h3><p>${tr("privD")}</p>${btn("priv", tr("privL"), "a")}${btn("intro", tr("inHow"), "a")}<h3>${tr("src")}</h3><div class="rows">${SRC.map(([n, u]) => `<a class="row" target="_blank" rel="noopener" href="${u}"><span>${n}</span></a>`).join("")}</div><h3>${tr("creditT")}</h3><p class="soft sm">${tr("credit")}</p><p class="soft sm">${tr("disc")}</p></div>`,
};
const convBox = () => `<h3>${tr("convT")}</h3><ol>${tr("conv").map(x => `<li>${x}</li>`).join("")}</ol>`;
const whenUI = () => `<select id="whn" aria-label="${tr("when")}">${[0, 1, 2, 3, 4, 5].map(i => `<option value="${i}" ${V.wh === i ? "selected" : ""}>${tr("w" + i)}</option>`).join("")}</select>${V.wh === 5 ? `<input id="wt" type="datetime-local" value="${V.wt}" max="${iso(now())}" aria-label="${tr("w5")}">` : ""}`;
const iso = t => new Date(t - new Date(t).getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
const at = () => (V.t0 && V.wt === iso(V.t0) && V.wh === 5 ? V.t0 : V.wh === 5 ? Math.min(now(), new Date(V.wt).getTime() || now()) : now() - [0, 15, 30, 60, 120][V.wh] * 6e4);
const draft = () => { const g = V.m === "otra" ? C.ingredient(V.n) : V.m; return { k: "m", m: g, n: V.m === "otra" ? V.n.trim() : "", q: V.q.trim(), t: at(), ...(V.id ? { i: V.id } : {}) }; };
const put = e => (V.id ? change(V.id, e) : add(e)), form = e => ({ id: e.i, wh: 5, wt: iso(e.t), t0: e.t });
const warns = (W, d) => W.map(w => `<div class="warn ${w.hi ? "" : "lo"}" data-w="${w.id}">${tr("W_" + w.id, { m: esc(d.m === "otra" ? medN(d) : lang() === "es" || lang() === "en" ? medN(d).toLowerCase() : medN(d)), ago: w.at ? ago(w.at) : "", iv: w.iv, left: w.iv ? dur(w.iv * H - w.gap) : "" })}</div>`).join("") + (W.some(w => w.id === "antes" || w.id === "reciente") ? `<p class="sm">${tr("W_over")}</p>` : "");
function sum(k, ep) {
  const t = ep.filter(e => e.k === "t"), m = ep.filter(e => e.k === "m"), sp = C.feverSpan(ep, now()), mx = Math.max(0, ...t.filter(e => e.v).map(e => e.v));
  const S1 = ep.filter(e => e.k === "s").map(e => [e, e.s.length ? e.s.map(s => tr("S_" + s)).join(". ") : tr("none2")]), D = ep.filter(e => e.k === "doc"), cada = e => (k.iv?.[C.medKey(e)] ? ", " + tr("ivH", { n: k.iv[C.medKey(e)] }).toLowerCase() : ""), at = e => `${day(e.t)} ${clock(e.t)}`, since = sp && `${day(sp.from)} ${clock(sp.from)}`, max = mx && mx.toFixed(1) + " °C";
  const plain = e => (e.hot ? tr("hotS") : `${e.v.toFixed(1)} °C ${tr("w_" + e.w)}`);
  const notes = ep.filter(e => e.k === "n"), text = [`${tr("docT")}: ${nm(k)}, ${age(k)}`, since && `${tr("since2")}: ${since}`, max && `${tr("max")}: ${max}`, "", tr("signsT") + ":", ...(S1.length ? S1.map(([e, x]) => `- ${at(e)}: ${x}`) : [tr("nil")]), ...D.map(e => `- ${at(e)}: ${tr("visit")}`), "", tr("medsT") + ":", ...(m.length ? m.map(e => `- ${day(e.t)} ${clock(e.t)}: ${`${medN(e)} ${e.q}`.trim()}${cada(e)}`) : [tr("nil")]), "", tr("temps") + ":", ...t.map(e => `- ${day(e.t)} ${clock(e.t)}: ${plain(e)}`), "", ...(notes.length ? [tr("notes") + ":", ...notes.map(e => `- ${day(e.t)} ${clock(e.t)}: ${e.x}`), ""] : []), tr("noted")].filter(x => x || x === "").join("\n");
  return { t, m, notes, since, max, S1, D, cada, text };
}
const passText = () => `${tr("passM", { n: nm(kid()) })}\n${location.href.split("#")[0]}#r=${C.pack(kid(), now())}`;
function ics(m) {
  const z = t => new Date(t).toISOString().replace(/[-:]|\.\d+/g, ""), t = m.next;
  const s = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Calenturita//ES", "BEGIN:VEVENT", `UID:${m.e.i}@calenturita`, `DTSTAMP:${z(now())}`, `DTSTART:${z(t)}`, `DTEND:${z(t + 6e5)}`, `SUMMARY:${tr("calT", { n: nm(kid()) }).replace(/([,;\\])/g, "\\$1")}`, "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:PT0M", "DESCRIPTION:Calenturita", "END:VALARM", "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([s], { type: "text/calendar" })); a.download = "calenturita.ics"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
}
async function copy(t) { try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement("textarea"); a.value = t; document.body.append(a); a.select(); document.execCommand("copy"); a.remove(); } say(tr("copied")); render(); }
const seen = () => { if (!S.seen) { S.seen = 1; save(); } };
const go = (v, o = {}) => { if (!["home", "iv", "since", "hist"].includes(v)) toast = null; V = { v, ...o }; scrollTo(0, 0); };
const when0 = () => ({ wh: 0, wt: iso(now()) });

// La primera calentura del episodio pregunta desde cuándo, salvo que haya que salir ya.
function afterT() { const a = C.assess(kid(), now()); go(a.level !== "rojo" && a.last && C.isFever(a.last) && !a.ep.some(e => e.k === "since") ? "since" : "home"); }
const acts = {
  home: () => go("home"), first: () => { seen(); go("first"); }, intro: () => go("intro"), priv: () => go("priv", { from: V.v === "first" ? "first" : V.v === "menu" ? "menu" : "home" }), hist: () => go("hist"), olds: () => go("olds"), menu: () => go("menu"), kids: () => go("kids"), new: () => go("edit", { nw: 1 }), edit: () => go("edit"),
  lang(l) { S.lang = l; setLang(l); document.documentElement.lang = l; save(); },
  kid() {
    const b = document.getElementById("bm").value, y = document.getElementById("by").value; if (!b || !y) { document.getElementById(b ? "by" : "bm").focus(); return false; }
    const bb = `${y}-${b.padStart(2, "0")}`; if (new Date(+y, b - 1, 1) > new Date()) { document.getElementById("bm").focus(); return false; }
    const n = document.getElementById("bn").value.trim();
    if (kid() && !V.nw) Object.assign(kid(), { b: bb, n }); else { const k = { id: uid(), n, b: bb, iv: {}, log: [] }; S.kids.push(k); S.cur = k.id; if (S.kids.length === 1) { save(); acts.temp(); return; } } save(); go("home");
  },
  cur(id) { S.cur = id; save(); go("home"); },
  delK() { if (!V.sure) { V.sure = 1; return; } const k = kid(); S.kids = S.kids.filter(x => x !== k); S.cur = S.kids[0]?.id || ""; save(); go("home"); },
  temp: () => go("temp", { d: "", w: S.w || "axila", ...when0() }), med: () => go("med", { m: "", n: "", q: "", ...when0() }), signs: () => go("signs", { s: [] }),
  k(x) { V.d = x === "c" ? "" : x === "x" ? V.d.slice(0, -1) : (V.d + x).slice(0, 4); },
  saveT() { const r = C.parseTemp(V.d); if (!r || r.err) return; put({ k: "t", v: r.v, w: V.w, t: at() }); fx = 1; if (V.id) go("hist"); else afterT(); },
  hot() { put({ k: "t", hot: 1, w: V.w, t: at() }); if (V.id) go("hist"); else afterT(); },
  // El aviso sale al elegir la medicina, antes de escribir nada. Al guardar solo vuelve si aparece uno nuevo.
  m(x) { V.m = x; if (x === "otra") return; const W = C.medWarnings(kid(), draft(), now()); if (W.length) { V.ask = V.pre = 1; V.vis = W.map(w => w.id); scrollTo(0, 0); } },
  saveM() { if (V.m === "otra" && !V.n.trim()) { document.getElementById("mn").focus(); return false; } const d = draft(), o = V.id && kid().log.find(x => x.i === V.id), W = o && o.t === d.t && C.medKey(o) === C.medKey(d) ? [] : C.medWarnings(kid(), d, now()); if (W.some(w => !V.vis?.includes(w.id))) { V.ask = 1; scrollTo(0, 0); } else acts["saveM!"](); },
  "saveM!"() { if (V.pre) { V.pre = V.ask = 0; scrollTo(0, 0); return; } const k = kid(), ed = V.id, e = put(draft()), key = C.medKey(e); if (ed) go("hist"); else go(k.iv[key] === undefined ? "iv" : "home", { key }); },
  iv: (...k) => go("iv", { key: k.join(":") }), ivs(n) { kid().iv[V.key] = +n; save(); go("home"); },
  cal(...k) { const m = C.meds(kid(), now()).find(x => x.key === k.join(":")); if (m) { ics(m); say(tr("calOk")); } },
  cv() { V.cv = 1; }, q0() { V.qi = 0; }, qN() { V.qi = (V.qi || 0) + 1; if (V.qi >= QS.length) { add({ k: "s", s: [] }); go("home"); } }, qY: () => go("signs", { s: [], only: QS[V.qi || 0] }), qS() { add({ k: "s", s: [] }); }, qB() { const c = C.assess(kid(), now()).chk; add({ k: "s", s: c.s }); },
  sg(s) { V.s = V.s.includes(s) ? V.s.filter(x => x !== s) : [...V.s, s]; }, saveS() { if (kid()) add({ k: "s", s: V.s }); go("home"); },
  since(i) { const f = [0, 6, 24, 48, 73][i]; const u = C.current(kid().log, now()).filter(C.isFever).pop(); add({ k: "since", from: (u ? u.t : now()) - f * H }); fx = 1; go("home"); }, doc() { add({ k: "doc" }); },
  entry: i => go("entry", { i }), same() { V.q = C.lastQty(kid().log, V.m); }, note: () => go("note", { x: "" }), saveN() { const x = V.x.trim(); if (!x) { document.getElementById("nx").focus(); return false; } put({ k: "n", x, t: V.id ? V.t : now() }); go("hist"); },
  fix() { const e = kid().log.find(x => x.i === V.i); if (e.k === "t") go("temp", { ...form(e), d: e.hot ? "" : e.v.toFixed(1).replace(".", ""), w: e.w }); else if (e.k === "m") go("med", { ...form(e), m: ["ace", "ibu"].includes(e.m) && !e.n ? e.m : "otra", n: e.n || "", q: e.q }); else go("note", { id: e.i, x: e.x, t: e.t }); }, del() { const k = kid(), e = k.log.find(x => x.i === V.i); k.log = k.log.filter(x => x !== e); save(); say(tr("deleted"), () => { k.log = C.sorted([...k.log, e]); }); go("hist"); },
  report: () => go("report"), past: i => go("report", { ep: +i }), pass: () => go("pass"), copyR() { const k = kid(); copy(sum(k, V.ep != null ? C.episodes(k.log)[V.ep] : C.current(k.log, now())).text); }, copyP() { copy(passText()); },
  end: () => go("end"), endY() { add({ k: "fin" }); go("home"); }, impY() { S.kids = C.merge(S.kids, V.k); S.cur = V.k.id; save(); go("home"); }, undo() { toast?.undo?.(); toast = null; save(); },
};
function render() {
  document.documentElement.lang = lang(); const h = new Date().getHours(); document.documentElement.classList.toggle("night", h >= 19 || h < 6);
  const msg = toast ? `<div class="toast" role="status"><span>${toast.t}</span>${toast.undo ? btn("undo", tr("undo"), "") : ""}</div>` : "", html = views[V.v](), i = html.lastIndexOf('<div class="bar">');
  $.innerHTML = i < 0 ? html + msg : html.slice(0, i) + msg + html.slice(i); fx = 0;
}
$.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (!b || b.disabled) return; const [a, ...r] = b.dataset.a.split(":"); if (acts[a](...r) !== false) render(); });
$.addEventListener("input", e => { const f = { mn: "n", mq: "q", wt: "wt", nx: "x" }[e.target.id]; if (f) V[f] = e.target.value; });
$.addEventListener("change", e => { const v = e.target.value; if (e.target.id === "wh0") { V.w = S.w = v; save(); render(); } else if (e.target.id === "whn") { V.wh = +v; render(); } });
addEventListener("keydown", e => { if (V.v !== "temp" || e.ctrlKey || e.metaKey) return; if (/^\d$/.test(e.key)) acts.k(e.key); else if (e.key === "Backspace") acts.k("x"); else return; render(); });
function incoming() { if (location.hash === "#privacidad") { go("priv"); return; } const m = location.hash.match(/^#r=([\w-]+)$/); if (!m) return; history.replaceState(null, "", location.pathname + location.search); const k = C.unpack(m[1], now()); if (k) go("imp", { k }); else say(tr("impBad")); }
addEventListener("hashchange", () => { incoming(); render(); });
addEventListener("storage", e => { if (e.key === KEY) { S = load(); if (V.v === "home") render(); } });
const tick = () => { if (V.v === "home" && kid() && !document.hidden) render(); }; setInterval(tick, 3e4); document.addEventListener("visibilitychange", tick);
incoming(); render();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
