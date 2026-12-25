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
  const nu = { ...e, i: id, u: now() }; k.log = C.sorted(k.log.map(x => (x === old ? nu : x))); if (save()) say(anotado(nu), () => { k.log = C.sorted(k.log.map(x => (x.i === id ? old : x))); }); return nu;
}
function add(e) {
  if (!keep++) navigator.storage?.persist?.().catch(() => {});
  const k = kid(), full = { i: uid(), t: now(), ...e }, prev = k.log;
  k.log = C.sorted([...prev, full]); if (save()) say(anotado(full), () => { quita(k, full.i); return tr("undone", { x: label(full) }); }); return full;
}
const anotado = e => `${tr("saved")}: ${label(e)}`;
// Al borrar la única dosis de una medicina también se olvida cada cuántas horas le tocaba.
function quita(k, id) { k.log = k.log.filter(x => x.i !== id); for (const m of Object.keys(k.iv)) if (!k.log.some(e => e.k === "m" && C.medKey(e) === m)) delete k.iv[m]; }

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
const age = k => { if (k.r != null) return tr("tramos")[k.r].toLowerCase(); const m = C.ageMonths(k.b, now()); return m < 1 ? tr("newborn") : m === 1 ? tr("month1") : m < 24 ? tr("months", { n: m }) : tr("years", { n: Math.floor(m / 12) }); };
// La edad se elige por tramos, los mismos que cambian la respuesta. Se guarda la fecha más reciente posible del tramo: ante la duda, la app trata al niño como más pequeño.
const TRAMO = [0, 3, 6, 24, 60];
const nace = m => { const d = new Date(now()); d.setDate(1); d.setMonth(d.getMonth() - m); let b = iso(d.getTime()).slice(0, 7); if (C.ageMonths(b, now()) < m) { d.setMonth(d.getMonth() - 1); b = iso(d.getTime()).slice(0, 7); } return b; };
const edadVieja = k => k.r != null && now() - (k.rt || 0) > (k.r < 2 ? 30 : 180) * 24 * H;
const tramoDe = k => k.r ?? TRAMO.filter(x => x <= C.ageMonths(k.b, now())).length - 1;
const nm = k => k.n || tr("kid"), deg = v => v.toFixed(1) + "°";
const medN = e => (e.m === "otra" ? e.n || tr("otra") : tr(e.m) + (e.n && C.ingredient(e.n) === e.m && e.n.toLowerCase() !== tr(e.m).toLowerCase() ? ` (${e.n})` : ""));
const why = (w, a) => (w === "alta1" && a.level === "rojo" ? tr("Y_alta1R") : tr((C.RED.includes(w) || C.AMB.includes(w) ? "S_" : "Y_") + w + (["bebe", "bebe6"].includes(w) && a.last && !C.isFever(a.last) ? "P" : "")));
const CK = '<i class="ck"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M2.5 8.5l3.5 3.5 7.5-8.5"/></svg></i>';
const btn = (a, t, c = "s", x = "") => `<button class="${c}" data-a="${a}" ${x}>${t}</button>`;
const head = (t, back = "home") => `<div class="top">${V.v === "signs" ? "<span></span>" : btn("signs", tr("emer"), "em")}${btn(back, tr("close"), "q")}</div><div class="pg"><h1>${t}</h1>`;
const label = e => ({ t: () => (e.hot ? tr("hotS") : `<b>${deg(e.v)}</b> ${tr("w_" + e.w)}`), m: () => `<b>${esc(medN(e))}</b>${e.q ? " " + esc(e.q) : ""}`, s: () => (e.s.length ? e.s.map(s => tr("S_" + s)).join(". ") : tr("E_ok")), since: () => (e.q != null ? `${tr("fie")}, ${tr("s" + e.q).toLowerCase()}` : `${tr("E_since")}: ${day(e.from)}`), doc: () => (e.r != null ? `${tr("E_doc")}: ${tr("docR")[e.r].toLowerCase()}` : tr("E_doc")), fin: () => tr("E_fin"), n: () => esc(e.x) })[e.k]();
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
  const iv = e => (k ? C.horas(k, C.medKey(e)) : 0) * H, ts = [...p, ...meds].map(e => e.t), n = now(), a = live ? Math.min(p.at(-1).t, Math.max(Math.min(...ts), n - (p.filter(e => n - e.t < 24 * H).length > 1 ? 24 : 72) * H)) : Math.min(...ts);
  const z = Math.max(a + 4 * H, ...(live ? [n + .5 * H, ...meds.map(e => Math.min(e.t + iv(e), n + 8 * H))] : ts)), pv = p.filter(e => e.t >= a), fv = C.feverAt(p.at(-1).w);
  const lo = Math.min(36.4, ...pv.map(e => e.v - .4)), hi = Math.max(39.6, ...pv.map(e => e.v + .5)), x = t => 50 + (t - a) / (z - a) * 316, y = v => 14 + (hi - v) / (hi - lo) * 176;
  const keys = [...new Set(meds.filter(e => e.t + iv(e) >= a).map(C.medKey))].slice(0, 3), h0 = 206, alto = h0 + keys.length * 44 + 30, F = (v, q = 1) => v.toFixed(q);
  let ux = -99; const lab = [...pv].reverse().map(e => { const X = x(e.t); if (ux !== -99 && ux - X < 46) return ""; ux = X; return `<text class="v" x="${F(Math.min(X, 366))}" y="${F(y(e.v) - 15)}" text-anchor="middle">${e.v.toFixed(1)}</text>`; }).join("");
  const bands = keys.map((key, i) => { const l = meds.filter(e => C.medKey(e) === key && e.t + iv(e) >= a), Y = h0 + i * 44; return `<text x="50" y="${Y + 12}" style="fill:var(--ink)">${esc(medN(l.at(-1)))}</text>${l.map(e => { const X = Math.max(50, x(e.t)), X2 = iv(e) ? Math.min(384, x(e.t + iv(e))) : X + 6, N = Math.max(X, Math.min(X2, x(n))); return `<path d="M${F(X)} ${Y + 25}H${F(X2)}" stroke="var(--amb)" stroke-opacity=".32" stroke-width="14"/><path d="M${F(X)} ${Y + 25}H${F(N)}" stroke="var(--amb)" stroke-width="14"/><path d="M${F(X)} ${Y + 16}v18" stroke="var(--ink)" stroke-width="2"/>`; }).join("")}`; }).join("");
  const X = x(n);
  return `<svg class="g" viewBox="0 0 390 ${alto}" role="img" aria-label="${tr("temps")}: ${p.map(e => deg(e.v)).join(", ")}">${live ? `<path d="M0 0H${F(X)}V${alto - 24}H0z" fill="var(--key)"/>` : ""}${[37, 38, 39, 40, 41].filter(v => v < hi - .1).map(v => `<path d="M0 ${F(y(v))}H390" stroke="var(--line)"/>${fv % 1 && Math.abs(v - fv) < .6 ? "" : `<text x="10" y="${F(y(v) - 5)}">${v}°</text>`}`).join("")}<path d="M50 ${F(y(fv))}H390" stroke="var(--red)" stroke-dasharray="3 5"/>${fv % 1 ? `<text x="10" y="${F(y(fv) + 5)}" style="fill:var(--red)">${fv}°</text>` : ""}${live ? `<path d="M${F(X)} 0V${alto - 24}" stroke="var(--ink)" stroke-width="1.5"/>` : ""}<path d="M${pv.map(e => F(x(e.t)) + " " + F(y(e.v))).join("L")}" fill="none" stroke="var(--red)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>${pv.map(e => `<circle cx="${F(x(e.t))}" cy="${F(y(e.v))}" r="7" fill="${C.isFever(e) ? "var(--red)" : "var(--bg)"}" stroke="var(--red)" stroke-width="3"/>`).join("")}${lab}${bands}<text x="50" y="${alto - 5}">${dayN(a) === dayN(z) ? "" : day(a) + " "}${clock(a)}</text>${live ? (X > 130 ? `<text x="${F(Math.min(X, 366))}" y="${alto - 5}" text-anchor="middle" style="fill:var(--ink)">${tr("w0")}</text>` : "") + (384 - X > 90 ? `<text x="382" y="${alto - 5}" text-anchor="end">${clock(z)}</text>` : "") : `<text x="382" y="${alto - 5}" text-anchor="end">${dayN(a) === dayN(z) ? "" : day(z) + " "}${clock(z)}</text>`}</svg>`;
}
const rows = l => [...l].reverse().map(e => `<button class="row" data-a="entry:${e.i}"><time>${dayN(e.t) === dayN(now()) ? "" : day(e.t) + "<br>"}${clock(e.t)}</time><span>${label(e)}</span></button>`).join("");
const link = (a, t, sub = "") => `<button class="row" data-a="${a}"><span>${t}${sub ? `<small>${sub}</small>` : ""}</span><svg class="ch" width="9" height="15" viewBox="0 0 9 15" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M1.5 1.5l6 6-6 6"/></svg></button>`;
// Termómetro de vidrio de la primera pantalla. Al abrir, el mercurio baja despacio.
const thermo = quiet => { const y = t => 500 - (t - 35) * 62; return `<svg class="thermo" viewBox="0 0 200 700" preserveAspectRatio="xMaxYMax meet" aria-hidden="true"><path d="M66 560V64a36 36 0 0 1 72 0V560a76 76 0 1 1-72 0z" class="glass"/><circle cx="102" cy="627" r="56" fill="var(--red)"/><path d="M92 600V${y(36.8)}h20V600z" fill="var(--red)" class="${quiet ? "" : "baja"}"/><path d="M126 70V548" class="luz"/><path d="M68 600a44 44 0 0 1 20-14" class="luz"/>${Array.from({ length: 71 }, (_, i) => { const n = 35 + i / 10, l = i % 10 ? (i % 5 ? 9 : 15) : 22; return `<path d="M66 ${y(n).toFixed(1)}h${l}" stroke="currentColor" stroke-width="${i % 10 ? 1 : 2}"/>`; }).join("")}${[35, 36, 37, 38, 39, 40, 41, 42].map(n => `<text x="56" y="${y(n) + 7}" text-anchor="end">${n}</text>`).join("")}</svg>`; };
// Qué hacer con cada medicina: primero la hora, después de dónde sale.
function medLines(k, lv, W = [], calla) {
  const M = C.meds(k, now()), ace = M.some(m => m.key === "ace" && m.ago < 24 * H), ya = W.includes("demas") || W.includes("mucho"); if (calla) return [];
  return M.filter(m => m.ago < 24 * H).map(m => { const left = m.next - now(), wait = left > 6e4; return `<div class="md mb"><p><b>${esc(medN(m.e))}</b>${m.e.q ? " " + esc(m.e.q) : ""} <span class="soft">${ago(m.e.t)}</span></p>${m.iv ? (wait ? `<div class="tubo"><i style="width:${Math.round(100 * m.ago / (m.iv * H))}%"></i></div><p class="cd">${tr("medNo", { t: momento(m.next) })}</p><p class="soft sm">${tr("left", { x: dur(left) })}, ${tr("waitL", { n: m.iv })}</p>` : m.n24 >= C.TOPE[m.key] ? "" : `<p>${tr("okL", { n: m.iv })}.${lv === "rojo" || lv === "ambar" ? "" : " " + tr("okD")}</p>`) : ""}${m.n24 >= C.TOPE[m.key] ? `<p><b class="no">${tr("W_tope", { m: lang() === "ko" ? medN(m.e) : medN(m.e).toLowerCase(), n: m.n24 })}</b></p>` : m.n24 > 1 ? `<p class="soft sm">${tr("n24", { n: m.n24 })}</p>` : ""}${ace && m.e.m === "otra" && !C.aine(m.e.n) ? `<p>${tr("W_mezcla")}</p>` : ""}${wait && !ya ? btn("cal:" + esc(m.key), tr("cal", { t: momento(m.next) }), "a") : ""}${btn("iv:" + esc(m.key), tr(m.iv ? "camIv" : "noIv"), "a")}</div>`; });
}
// Tres pasos, de casa a emergencia: se ve de un vistazo en cuál está.
const scale = lv => { const L = ["verde", "ambar", "rojo"]; return L.includes(lv) ? `<div class="esc" aria-hidden="true">${L.map(x => `<span${x === lv ? ' class="on"' : ""}>${tr("N_" + x)}</span>`).join("")}</div>` : ""; };
// Cambio entre las dos últimas medidas, solo si se tomaron en el mismo lugar del cuerpo.
const prev = ep => { const p = ep.filter(e => e.k === "t" && !e.hot), a = p.at(-2), b = p.at(-1); return a && a.w === b.w && b === ep.filter(e => e.k === "t").at(-1) ? a : null; };
// Una pregunta a la vez, con Sí y No siempre en el mismo lugar, abajo. "Sí" siempre es la respuesta que preocupa.
const QS = [["dorm", "resp", "beber"], ["conv", "sangre", "vomita", "manchas", "piel"], ["cuello", "barriga", "dolor", "irrit", "seco", "orina"], ["ronchas", "defensas", "peor", "preocupa"]];
// Qué señal marca cada renglón de la pregunta. Vacío: el renglón junta varias y se elige en la pantalla siguiente.
const QL = [QS[0], QS[1], ["cuello", "", "irrit", ""], QS[3]], NUEVO = ["dorm", "resp", "beber", "orina", "peor", "preocupa"], NL = ["dorm", "resp", "", "preocupa"];
const siNo = (si, no) => `<div class="bar">${btn(si, tr("yes"), "")}${btn(no, tr("no"), "")}</div>`;
const lista = (l, n) => `<div class="rows li">${l.map((x, i) => link(`qL:${n}:${i}`, x)).join("")}</div>`;
// Lo que falta preguntar: "sigue" (una señal vieja), "nuevo" (ya se revisó hoy) o "todo" (las cuatro preguntas).
function falta(a) {
  const c = a.chk, e = a.last; if (V.qi != null) return "todo";
  if (c && c.s.some(s => s !== "conv" && s !== "manda") && ((e && e.t > c.t) || now() - c.t > 6 * H)) return "sigue";
  if (!["verde", "ambar"].includes(a.level) || !e || !C.isFever(e) || e.t <= a.docT || (c && c.t >= e.t) || now() - e.t > 6 * H) return "";
  return c && !c.s.length && now() - c.t < 24 * H ? "nuevo" : "todo";
}
const cambio = (e, p) => { const x = Math.round((e.v - p.v) * 10) / 10; return tr(x < 0 ? "down" : x ? "up" : "same2", { x: Math.abs(x).toFixed(1), t: momento(p.t, x ? "" : "es") }); };
function pregunta(a, q) {
  const e = a.last, i = V.qi || 0, p = prev(a.ep), n = q === "nuevo";
  return `<section class="st preg" data-lv="${a.level}"><p class="mini"><b class="${C.isFever(e || {}) ? "f" : ""}">${e ? (e.hot ? tr("hotS") : deg(e.v)) : ""}</b> ${p ? cambio(e, p) : e ? ago(e.t) : ""}</p>${n || i ? "" : `<p>${tr("hasD")}</p>`}<div class="ask"><h2>${tr(n ? "same3" : "preg")}${n ? "" : `<small>${tr("qn", { a: i + 1, b: QS.length })}</small>`}</h2>${lista(n ? tr("sames") : tr("qs")[i], n ? "n" : i)}</div>${i ? btn("qA", tr("atras"), "a") : btn("luego", tr("luego"), "a")}</section>`;
}
function status(a, q) {
  const e = a.last, lv = a.level, old = e && now() - e.t > 6 * H, p = prev(a.ep), visto = a.doc && lv === "verde", viejo = old && (lv === "verde" || lv === "bajo"), sinVer = lv === "verde" && !old && !visto && q === "todo";
  const efecto = p && e.v < p.v && lv !== "rojo" && a.ep.some(m => m.k === "m" && ["ace", "ibu"].includes(m.m) && m.t >= Math.max(p.t - H, e.t - 8 * H) && m.t <= e.t);
  const lim = a.span && !a.doc ? a.span.from + (a.age < 24 ? 24 : 72) * H : 0, sigue = visto && a.docT + 48 * H > now() ? tr("docV", { t: momento(a.docT + 48 * H, "at") }) : "";
  const d = lv === "verde" ? [visto ? sigue || tr("paso") : lim > now() ? tr("chg", { t: momento(lim, "at") }) : viejo ? tr("paso") : tr("chg2"), viejo ? "" : tr(a.age < 6 ? "meanB" : "mean")] : lv === "bajo" ? [a.doc && tr("D_doc"), tr("D_bajo")] : lv === "ambar" ? [a.low && tr("D_bajo"), tr("mientras") + (old ? "" : " " + tr("tanto")), !old && tr(a.age < 6 ? "meanB" : "mean")] : lv === "nada" ? [tr("D_nada")] : [];
  if (a.hosp) return `<section class="st" data-lv="${lv}"><h2>${tr("hosp")}</h2><p>${tr("hospD")}</p></section>`;
  const ya = lv === "ambar" && a.why.some(w => ["demas", "mucho", "medbebe"].includes(w));
  const cab = viejo ? `<h2>${tr("stale", { x: dur(now() - e.t) })}</h2>${btn("temp", tr("temp"), "p")}${visto ? `<p><b>${tr("D_doc")}</b></p>` : ""}` : sinVer ? `<h2>${tr("faltaS")}</h2>${btn("q0", tr("ahoraS"), "p")}` : `${visto ? "" : scale(lv)}<h2>${visto ? tr("D_doc") : lv === "nada" && !e ? tr("quiet") : tr(ya ? "L_ya" : lv === "nada" && !old ? "L_nada2" : "L_" + lv)}</h2>`;
  return `<section class="st ${lv}" data-lv="${lv}" aria-live="polite">${e ? `<div class="num ${e.hot ? "t" : C.isFever(e) ? "f" : ""} ${fx ? "fx" : ""} ${old ? "old" : ""}">${e.hot ? tr("hotS") : e.v.toFixed(1)}<small>${old ? momento(e.t, "at") : ago(e.t)}</small></div>${e.hot ? "" : rule(e.v, C.isFever(e), p?.v)}` : ""}${p && !old ? `<p class="mov">${cambio(e, p)}</p>` : ""}${cab}${a.why.length ? `<ul>${a.why.map(w => `<li>${why(w, a)}</li>`).join("")}</ul>` : ""}${q === "sigue" ? `<div class="ask"><h3>${tr("still", { t: momento(a.chk.t, "at") })}</h3><div class="duo">${btn("qB", tr("yesB"))}${btn("q0", tr("noB"))}</div></div>` : ""}${lv === "ambar" && !old && q === "todo" ? `<div class="ask"><h3>${tr("faltaS")}</h3>${btn("q0", tr("ahoraS"))}</div>` : ""}${old && !viejo && lv !== "rojo" ? `<p><b>${tr("stale", { x: dur(now() - e.t) })}</b></p>` : ""}${efecto ? `<p>${tr("back2")}</p>` : ""}${d.filter(Boolean).map(x => `<p>${x}</p>`).join("")}${a.doc && a.antes.length && lv !== "rojo" ? `<p>${tr("antesM", { s: a.antes.map(s => tr("S_" + s)).join(". ") })}</p>` : ""}${lv === "rojo" ? calls() + (a.age < 3 ? `<p>${tr("W_bebe")}</p>` : "") : ""}${lv === "rojo" || lv === "ambar" ? btn("doc", tr("sawDoc")) : ""}${lv === "rojo" ? "" : `<p class="xs">${tr("short")}</p>`}</section>`;
}
const quien = () => (S.kids.length > 1 ? `<p class="soft">${tr("para", { n: `${esc(nm(kid()))}, ${age(kid())}` })}</p>` : "");
const estado = k => { const a = C.assess(k, now()), l = a.level, e = a.last; return e ? `<br>${e.hot ? tr("hotS") : deg(e.v)}, ${ago(e.t)}${l === "rojo" || l === "ambar" ? `<br><b class="no">${tr("L_" + l)}</b>` : ""}` : ""; };
const kidForm = k => { const y = new Date().getFullYear(), [by, bm] = (k?.b || "-").split("-"); return `<div class="two"><label>${tr("month")}<select id="bm"><option value=""></option>${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}" ${+bm === i + 1 ? "selected" : ""}>${new Date(2024, i, 15).toLocaleDateString(loc(), { month: "long" })}</option>`).join("")}</select></label><label>${tr("year")}<select id="by"><option value=""></option>${Array.from({ length: 16 }, (_, i) => `<option ${+by === y - i ? "selected" : ""}>${y - i}</option>`).join("")}</select></label></div><label>${tr("name")}<input id="bn" maxlength="24" autocomplete="off" value="${esc(k?.n)}"></label>`; };
const bar = () => `<div class="bar">${btn("temp", tr("temp"), "")}${btn("med", tr("med"), "")}</div>`;

// El teclado guarda solo en cuanto el número está completo. Sin calentura en curso es la pantalla principal.
const completa = d => d.length === (d[0] === "1" ? 4 : 3);
function teclado(top, abajo = "") {
  const casa = top != null; if (casa && V.d == null) Object.assign(V, { d: "", w: S.w || "axila", ...when0() });
  const r = C.parseTemp(V.d), d = V.d, bien = r && !r.err, show = bien && r.f ? r.shown.toFixed(1) : d.length > 2 ? (d[0] === "1" ? d.slice(0, 3) + (d[3] ? "." + d[3] : "") : d.slice(0, 2) + "." + d.slice(2)) : d, k = kid();
  return `${top || (casa ? `<div class="top"><b>Calenturita</b>${langs()}</div>` : `<div class="top">${btn("signs", tr("emer"), "em")}${btn(V.id ? "hist" : "home", tr("close"), "q")}</div>`)}<div class="tec"><h1>${tr(V.id ? "fixT" : "how")}</h1>${top ? "" : casa ? "" : quien()}${abajo}<div class="fila"><div class="read ${bien && C.isFever({ k: "t", v: r.v, w: V.w }) ? "f" : ""}" aria-live="polite">${show || "<em>00.0</em>"}</div><div class="say"><select id="wh0" aria-label="${tr("where")}">${C.WHERE.map(w => `<option value="${w}" ${V.w === w ? "selected" : ""}>${tr("w_" + w)}</option>`).join("")}</select>${whenSel()}</div></div>${whenIn()}<p class="sm ${r?.err ? "no" : "soft"}">${r?.err ? tr("badT") : r?.f ? tr("fIs", { f: r.shown, c: r.v.toFixed(1) }) : tr("typeT")}</p>${rule(bien ? r.v : 0, bien && C.isFever({ k: "t", v: r.v, w: V.w }))}</div><div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => btn("k:" + n, n, "")).join("")}${btn("k:x", tr("erase"), "tx")}${btn("k:0", 0, "")}${btn("saveT", tr("listo"), "tx ok", bien ? "" : "disabled")}</div><div class="bar ${V.id ? "one" : ""}">${btn("hot", tr("hot"), "sec")}${V.id ? "" : btn("med", tr("med"), "")}</div>`;
}

const views = {
  home() {
    const k = kid();
    if (!k && !S.seen) return `<div class="top"><b>Calenturita</b>${langs()}</div><div class="hero">${thermo()}<h1>${tr("in1")}</h1><p>${tr("hiD")}</p>${btn("signs", tr("signsShort"), "a")}${btn("intro", tr("inHow"), "a")}</div><div class="bar one">${btn("temp", tr("hiGo"), "")}</div>`;
    if (!k) return teclado("");
    const a = C.assess(k, now()), ep = a.ep, top = `<div class="top">${btn("kids", `<span>${esc(nm(k))}<small>${age(k)}</small></span><svg width="12" height="8" viewBox="0 0 12 8" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M1 1.5l5 5 5-5"/></svg>`, "kid")}${btn("signs", tr("emer"), "em")}${btn("menu", tr("menu"), "q")}</div>`;
    const otros = S.kids.filter(x => x !== k).map(x => [x, C.assess(x, now()).level]).filter(([, l]) => l === "rojo" || l === "ambar").map(([x, l]) => btn("cur:" + x.id, `<b>${esc(nm(x))}</b>: ${tr("L_" + l)}`, "otro " + l)).join("");
    if (!ep) {
      const old = C.episodes(k.log), u = old.at(-1), T = u?.filter(e => e.k === "t" && !e.hot) || [];
      return teclado(top + otros, u ? btn(old.length > 1 ? "olds" : "past:0", tr(T.length ? "lastE" : "lastE0", { t: day(u[0].t), x: T.length ? deg(Math.max(...T.map(e => e.v))) : "" }), "a") : "");
    }
    const q = V.luego ? "" : falta(a), meds = medLines(k, a.level, a.why, a.hosp), g = chart(ep, 1);
    if (q === "todo" || q === "nuevo") return `${top}${otros}${pregunta(a, q)}${meds.join("")}${q === "nuevo" ? siNo("nY", "qS") : siNo("qY", "qN")}`;
    const st = status(a, V.luego ? "todo" : q);
    return `${top}${otros}${a.level !== "rojo" && !a.why.length && ep.at(-1).k === "m" && meds.length ? meds[0] + st + meds.slice(1).join("") : st + meds.join("")}${g ? `<div class="md gr"><h3>${tr("night")}</h3>${g}</div>` : ""}<div class="md"><h3>${tr("recent")}</h3><div class="rows">${rows(ep.slice(-3))}${link("hist", tr("hist"))}${link("report", tr("doctor"))}</div></div><div class="pg">${langs()}</div>${bar()}`;
  },
  intro: () => `<div class="top">${btn("signs", tr("signsShort"), "al")}${kid() ? btn("menu", tr("close"), "q") : btn("home", tr("close"), "q")}</div><div class="pg"><h1>${tr("inT")}</h1><ol class="how">${tr("in3").map(([a, b], i) => `<li><b>${a}</b>${[rule(38.5, true), scale("verde"), ""][i]}${b ? `<p>${b}</p>` : ""}</li>`).join("")}</ol></div>${kid() ? "" : `<div class="bar one">${btn("temp", tr("hiGo"), "")}</div>`}`,
  edad: () => `${head(tr("edadQ"))}<p class="soft">${tr("bornWhy")}</p><div class="rows big">${tr("tramos").map((x, i) => link("edad:" + i, x)).join("")}</div>${kid() ? "" : `<p class="soft sm">${tr("privD")}</p>${btn("priv", tr("privL"), "a")}`}${btn("first", tr("exacta"), "a")}</div>`,
  first: () => `${head(tr("born"))}<p class="soft">${tr("bornWhy")}</p>${kidForm(kid())}${V.falta ? `<p class="no" role="alert">${V.falta}</p>` : ""}${btn("kid", tr("next"), "p")}</div>`,
  priv: () => `${head(tr("privT"), V.from || "home")}<p class="soft sm">${tr("privU")}</p>${tr("privP").map(([a, b]) => `<section class="pv"><h3>${a}</h3><p>${b}</p></section>`).join("")}</div>`,
  hist() { const ep = C.current(kid().log, now()); if (!ep) return views.home(); return `${head(tr("hist"))}${quien()}<div class="gr">${chart(ep, 1)}</div><div class="rows">${rows(ep)}</div>${btn("note", tr("note"))}${btn("end", tr("endE"), "a")}</div>`; },
  note: () => `${head(tr("note"), "hist")}<label>${tr("noteL")}<textarea id="nx" maxlength="200" rows="4">${esc(V.x)}</textarea></label>${btn("saveN", tr("save"), "p")}</div>`,
  olds() { return `${head(tr("before"))}<div class="rows">${C.episodes(kid().log).map((x, i) => [x, i]).reverse().slice(0, 20).map(([x, i]) => { const mx = Math.max(0, ...x.filter(e => e.v).map(e => e.v)); return `<button class="row" data-a="past:${i}"><time>${day(x[0].t)}</time><span>${mx ? `${tr("max")} <b>${deg(mx)}</b>` : tr("hist")}</span></button>`; }).join("")}</div></div>`; },
  temp: () => teclado(),
  since: () => `${head(tr("since"))}<div class="rows">${[0, 1, 2, 3, 4].map(i => link("since:" + i, tr("s" + i))).join("")}</div></div>`,
  med() {
    const k = kid(), d = V.m && draft(), W = d ? C.medWarnings(k, d, now()) : [];
    if (V.ask) return `${head(tr("wTit"))}${quien()}${warns(W, d)}${btn("home", tr(V.id ? "cancel" : "wNot"), "p")}${btn("saveM!", tr("wGave"))}</div>`;
    const M = C.meds(k, now()), pre = (id, d) => { const m = M.find(x => x.key === id && x.ago < 24 * H), l = m ? m.next - now() : 0; return link("m:" + id, `<b>${tr(id)}</b>`, m ? (l > 6e4 ? `<b class="no">${tr("medNo", { t: momento(m.next) })}</b>` : tr("lastM", { ago: ago(m.e.t) })) : d); };
    if (!V.m) return `${head(tr("whichMed"))}${quien()}<div class="rows">${pre("ace", tr("aceD"))}${pre("ibu", tr("ibuD"))}${link("m:otra", `<b>${tr("otra")}</b>`)}</div><p class="soft sm">${tr("noDose")}</p></div>`;
    return `${head(V.m === "otra" ? tr("otra") : tr(V.m))}${quien()}${V.m === "otra" ? `<label>${tr("medName")}<input id="mn" maxlength="40" autocomplete="off" value="${esc(V.n)}"></label>` : ""}<label>${tr("qty")}<input id="mq" maxlength="40" autocomplete="off" value="${esc(V.q)}"></label>${V.m !== "otra" && !V.q && C.lastQty(k.log, V.m) ? btn("same", tr("same", { q: esc(C.lastQty(k.log, V.m)) }), "a") : ""}<div class="say"><span>${tr("gave")}</span>${whenSel()}</div>${whenIn()}${V.raraQ ? `<p class="no" role="alert">${tr("raraQ", { q: esc(V.raraQ) })}</p>` : ""}${btn("saveM", tr("save"), "p")}${V.id ? btn("m0", tr("otraM"), "a") : ""}<p class="soft sm">${tr("noDose")}</p></div>`;
  },
  iv: () => `${head(tr("ivQ"))}<div class="rows">${(V.key === "ibu" ? [6, 8, 12, 24] : [4, 6, 8, 12, 24]).map(n => link("ivs:" + n, tr("ivH", { n }))).join("")}${link("ivs:0", tr("ivNo"))}</div></div>`,
  signs() {
    const o = s => btn("sg:" + s, `<span>${tr("S_" + s)}</span>${CK}`, "row", `role="checkbox" aria-checked="${V.s.includes(s)}"`), red = V.s.some(s => C.RED.includes(s));
    const crono = V.cvT && !red, cierra = crono && !V.s.length;
    const pie = `<div class="bar one ${red || crono ? "alerta" : ""}">${red ? `<div><h2>${tr("L_rojo")}</h2>${calls()}</div>` : crono ? `<div><h2 id="cr">${cronometro()}</h2>${calls()}</div>` : ""}${cierra ? btn("home", tr("close"), "") : btn("saveS", V.s.length ? tr("listo") : tr(V.only ? "elija" : kid() ? "none" : "close"), "", V.only && !V.s.length ? "disabled" : "")}</div>`;
    if (V.only) return `${head(tr("which"))}<div class="rows">${V.only.map(o).join("")}</div>${V.s.includes("conv") ? convBox() : ""}${btn("signs", tr("todas"), "a")}</div>${pie}`;
    return `${head(tr("chkT"))}</div>${red || crono ? "" : `<section class="st call1">${calls()}</section>`}<div class="pg">${V.cv ? convBox() : btn("cv", tr("convT"))}<h3>${tr("chkRed")}</h3><div class="rows">${C.RED.filter(s => s !== "manda").map(o).join("")}</div><h3>${tr("chkAmb")}</h3><div class="rows">${C.AMB.map(o).join("")}</div></div>${pie}`;
  },
  visto: () => `${head(tr("docQ"))}<div class="rows big">${[0, 3, 1, 2].map(i => link("visto:" + i, tr("docR")[i])).join("")}</div></div>`,
  raro: () => `${head(tr(V.e.hot ? "tocaT" : "raroT", { x: V.e.hot ? "" : V.e.v.toFixed(1) }))}${V.e.hot ? "" : `<p>${tr("raroD")}</p>`}<div class="duo">${V.e.hot ? btn("rS", tr("yes")) + btn("home", tr("no")) : btn("rS", tr("raroS")) + btn("rN", tr("raroN"))}</div></div>`,
  entry() { const e = kid().log.find(x => x.i === V.i); if (!e) return views.home(); return `${head(label(e), "hist")}<p class="soft">${day(e.t)}, ${clock(e.t)}</p>${quien()}${["t", "m", "n", "since"].includes(e.k) ? btn("fix", tr("fix"), "p") + S.kids.filter(k => k !== kid() && e.k !== "since").map(k => btn("mover:" + k.id, tr("mover", { n: esc(nm(k)) }))).join("") : ""}${btn("del", tr("del"))}</div>`; },
  report() { const k = kid(), ep = V.ep != null ? C.episodes(k.log)[V.ep] : C.current(k.log, now()); if (!ep) return views.home(); const r = sum(k, ep), t = l => `<table>${l.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join("")}</table>`, at = e => `${day(e.t)} ${clock(e.t)}`; return `${head(`${esc(nm(k))}, ${age(k)}`)}${t([r.since && [tr("since2"), `<b>${r.since}</b>`], r.max && [tr("max"), `<b>${r.max}</b>`]].filter(Boolean))}<div class="gr">${chart(ep)}</div><h3>${tr("signsT")}</h3>${r.S1.length ? t(r.S1.map(([e, x]) => [at(e), x])) : `<p>${tr("nil")}</p>`}<h3>${tr("medsT")}</h3>${r.m.length ? t(r.m.map(e => [at(e), `<b>${esc(medN(e))}</b>${e.q ? " " + esc(e.q) : ""}${r.cada(e)}`])) : `<p>${tr("nil")}</p>`}<h3>${tr("temps")}</h3>${r.t.length ? t(r.t.map(e => [at(e), label(e)])) : `<p>${tr("nil")}</p>`}${r.notes.length ? `<h3>${tr("notes")}</h3>${t(r.notes.map(e => [at(e), esc(e.x)]))}` : ""}<p class="soft sm">${tr("noted")}</p><a class="p" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(r.text)}">${tr("wa")}</a>${btn("copyR", tr("copy"))}${V.ep == null ? btn("pass", tr("pass"), "a") : ""}</div>`; },
  pass() { const m = passText(); return `${head(tr("pass"))}<p>${tr("passD")}</p><a class="p" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(m)}">${tr("wa")}</a>${btn("copyP", tr("copy"))}</div>`; },
  imp: () => `${head(tr("impT", { n: esc(nm(V.k)) }))}<p>${tr("impD", { c: V.k.log.length })}</p>${btn("impY", tr("add"), "p")}${btn("home", tr("cancel"))}</div>`,
  end: () => `${head(tr("endQ"))}<p>${tr("D_bajo")}</p>${btn("endY", tr("endY"), "p")}${btn("home", tr("endN"))}</div>`,
  kids: () => `${head(tr("kidsT"))}<div class="rows">${S.kids.map(k => btn("cur:" + k.id, `<span>${esc(nm(k))}<small>${age(k)}${estado(k)}</small></span>`, "row", `aria-pressed="${k === kid()}"`)).join("")}</div>${btn("new", tr("addKid"))}${btn("edit", tr("editKid"), "a")}</div>`,
  edit() {
    const k = V.nw ? null : kid(), i = k ? tramoDe(k) : -1;
    return `${head(tr(V.nw ? "addKid" : "editKid"))}<label>${V.nw ? tr("name").replace(/ \(.*/, "") : tr("name")}<input id="bn" maxlength="24" autocomplete="off" value="${esc(V.nn ?? k?.n)}"></label><label>${tr("edadL")}<select id="br">${k ? "" : `<option value=""></option>`}${tr("tramos").map((x, j) => `<option value="${j}" ${j === (V.nr ?? i) ? "selected" : ""}>${x}</option>`).join("")}</select></label>${V.falta ? `<p class="no" role="alert">${V.falta}</p>` : ""}${btn("ficha", tr("save"), "p")}${V.nw ? "" : btn("first", k.r == null ? tr("nacio", { x: new Date(k.b + "-15T12:00").toLocaleDateString(loc(), { month: "long", year: "numeric" }) }) : tr("exacta"), "a") + btn("delK", V.sure ? tr("sure") : tr("delKid"), V.sure ? "p r" : "a")}</div>`;
  },
  menu: () => `${head(tr("menu"))}${langs()}<h3>${tr("priv")}</h3><p>${tr("privD")}</p>${btn("priv", tr("privL"), "a")}${btn("intro", tr("inHow"), "a")}<h3>${tr("src")}</h3><div class="rows">${SRC.map(([u, ...N]) => [N[LANGS.findIndex(x => x[0] === lang())], u]).map(([n, u]) => `<a class="row" target="_blank" rel="noopener" href="${u}"><span>${n}</span></a>`).join("")}</div><h3>${tr("creditT")}</h3><p class="soft sm">${tr("credit")}</p><p class="soft sm">${tr("disc")}</p></div>`,
};
const convBox = () => `<h3>${tr("convT")}</h3><ol>${tr("conv").map(x => `<li>${x}</li>`).join("")}</ol>`;
const whenSel = () => `<select id="whn" aria-label="${tr("when")}">${[0, 1, 2, 3, 4, 5].map(i => `<option value="${i}" ${V.wh === i ? "selected" : ""}>${tr("w" + i)}</option>`).join("")}</select>`;
const whenIn = () => (V.wh === 5 ? `<input id="wt" type="datetime-local" value="${V.wt}" max="${iso(now())}" aria-label="${tr("w5")}">${V.noH ? `<p class="no" role="alert">${V.noH === 1 ? tr("noHora") : tr("hVieja", { d: new Date(V.wt).toLocaleDateString(loc(), { weekday: "long", day: "numeric", month: "long", year: "numeric" }), b: tr(V.v === "med" ? "save" : "listo") })}</p>` : ""}` : "");
// Una hora que no ha llegado no se cambia a escondidas: se pide revisarla. Una fecha de más de un día atrás se confirma tocando otra vez.
const malaHora = () => {
  V.noH = 0; if (V.wh !== 5 || (V.t0 && V.wt === iso(V.t0))) return false; const t = new Date(V.wt).getTime();
  if (!(t <= now() + 6e4)) V.noH = 1; else if (now() - t > 24 * H && V.siH !== V.wt) { V.noH = 2; V.siH = V.wt; } return !!V.noH;
};
const cronometro = () => { const x = Math.floor((now() - V.cvT) / 1000); return tr(x < 300 ? "van" : "pasan", { x: `${Math.floor(x / 60)}:${String(x % 60).padStart(2, "0")}` }); };
// Más de 20 ml pasa de todo lo que traen las tablas de jarabes para niños: casi seguro es un número mal escrito. Se pregunta una vez, sin decir cuánto toca.
const cantidadRara = q => C.ml(q) > 20 && V.siQ !== q;
const iso = t => new Date(t - new Date(t).getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
const at = () => (V.t0 && V.wt === iso(V.t0) && V.wh === 5 ? V.t0 : V.wh === 5 ? Math.min(now(), new Date(V.wt).getTime() || now()) : now() - [0, 15, 30, 60, 120][V.wh] * 6e4);
const draft = () => { const g = V.m === "otra" ? C.ingredient(V.n) : V.m; return { k: "m", m: g, n: V.m === "otra" ? V.n.trim() : "", q: V.q.trim(), t: at(), ...(V.id ? { i: V.id } : {}) }; };
const put = e => (V.id ? change(V.id, e) : add(e)), form = e => ({ id: e.i, wh: 5, wt: iso(e.t), t0: e.t });
const warns = (W, d) => W.map(w => `<div class="warn ${w.hi ? "" : "lo"}" data-w="${w.id}">${w.con ? tr("W_con", { m: esc(lang() === "ko" ? medN(w.con) : medN(w.con).toLowerCase()), ago: ago(w.at) }) + " " : ""}${tr("W_" + w.id, { m: esc(d.m === "otra" ? medN(d) : lang() === "es" || lang() === "en" ? medN(d).toLowerCase() : medN(d)), ago: w.at ? ago(w.at) : "", n: w.n, iv: w.iv, left: w.iv ? dur(w.iv * H - w.gap) : "" })}</div>`).join("") + (W.some(w => w.id === "antes" || w.id === "reciente") ? `<p class="sm">${tr("W_over")}</p>` : "");
function sum(k, ep) {
  // Las medicinas de la semana anterior también cuentan, aunque sean de otra calentura.
  const t = ep.filter(e => e.k === "t"), m = C.sorted(k.log).filter(e => e.k === "m" && e.t > ep[0].t - 7 * 24 * H && e.t <= ep.at(-1).t), sp = C.feverSpan(ep, now()), mx = Math.max(0, ...t.filter(e => e.v).map(e => e.v));
  const S1 = ep.filter(e => e.k === "s" || e.k === "doc").map(e => [e, e.k === "doc" ? label(e) : e.s.length ? e.s.map(s => tr("S_" + s)).join(". ") : tr("none2")]), q1 = ep.find(e => e.k === "since")?.q === 1, cada = e => (C.pronto(k, e) ? ", " + tr("prontoR") : "") + (C.horas(k, C.medKey(e)) && e === m.filter(x => C.medKey(x) === C.medKey(e)).at(-1) ? ", " + tr("ivH", { n: C.horas(k, C.medKey(e)) }).toLowerCase() : ""), at = e => `${day(e.t)} ${clock(e.t)}`, since = sp && (sp.aprox && q1 ? `${day(sp.first)} ${clock(sp.first)} (${tr("s1").toLowerCase()})` : sp.aprox ? day(sp.from) : `${day(sp.from)} ${clock(sp.from)}`), max = mx && mx.toFixed(1) + " °C";
  const plain = e => (e.hot ? tr("hotS") : `${e.v.toFixed(1)} °C ${tr("w_" + e.w)}`);
  const notes = ep.filter(e => e.k === "n"), text = [`${tr("docT")}: ${nm(k)}, ${age(k)}`, since && `${tr("since2")}: ${since}`, max && `${tr("max")}: ${max}`, "", tr("signsT") + ":", ...(S1.length ? S1.map(([e, x]) => `- ${at(e)}: ${x}`) : [tr("nil")]), "", tr("medsT") + ":", ...(m.length ? m.map(e => `- ${day(e.t)} ${clock(e.t)}: ${`${medN(e)} ${e.q}`.trim()}${cada(e)}`) : [tr("nil")]), "", tr("temps") + ":", ...t.map(e => `- ${day(e.t)} ${clock(e.t)}: ${plain(e)}`), "", ...(notes.length ? [tr("notes") + ":", ...notes.map(e => `- ${day(e.t)} ${clock(e.t)}: ${e.x}`), ""] : []), tr("noted")].filter(x => x || x === "").join("\n");
  return { t, m, notes, since, max, S1, cada, text };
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

const escribe = si => { const k = kid(); k.log = C.sorted([...k.log.filter(x => x.i !== V.sid), ...(si ? [{ i: V.sid, k: "s", s: V.s, t: (V.st ||= now()) }] : [])]); save(); };
// La primera calentura del episodio pregunta desde cuándo, salvo que haya que salir ya.
function afterT() { const a = C.assess(kid(), now()); go(a.level !== "rojo" && a.last && C.isFever(a.last) && !a.ep.some(e => e.k === "since") ? "since" : "home"); }
const nuevo = o => { const k = { id: uid(), n: "", iv: {}, log: [], ...o }; S.kids.push(k); S.cur = k.id; };
// La primera vez se escribe la temperatura antes de saber la edad: espera aquí hasta poder guardarla.
let espera = null;
function pendiente() { const e = espera; espera = null; if (!e) return go("home"); if (e === "med") return acts.med(); add(e); fx = 1; afterT(); }
const medida = e => { if (!V.ok && (e.hot || e.v < 36 || e.v >= 41)) V = { ...V, v: "raro", e }; else anota(e); };
const anota = e => { if (V.id) { change(V.id, e); return go("hist"); } if (!kid() || edadVieja(kid())) { espera = e; return go("edad"); } add(e); fx = 1; afterT(); };
const acts = {
  home() { espera = null; // Cerrar sin ninguna señal marcada no cuenta como "no tiene nada": vuelve a la pregunta.
    if (V.v === "signs" && V.sid) { if (V.s.length) return acts.saveS(); escribe(false); } go("home", V.qr != null ? { qi: V.qr } : {}); }, luego() { V.luego = 1; delete V.qi; }, rS() { V.ok = 1; anota(V.e); }, rN() { V.v = "temp"; V.d = ""; },
  visto(i) { if (i === "0" || i === "3") add({ k: "doc", r: +i }); if (i === "1") { const c = C.assess(kid(), now()).chk; add({ k: "s", s: [...new Set([...(c?.s || []), "manda"])] }); } go("home"); }, first: () => { seen(); go("first"); }, intro: () => go("intro"), priv: () => go("priv", { from: V.v === "edad" ? "edad" : V.v === "menu" ? "menu" : "home" }), hist: () => go("hist"), olds: () => go("olds"), menu: () => go("menu"), kids: () => go("kids"), new: () => go("edit", { nw: 1 }), edit: () => go("edit"),
  lang(l) { S.lang = l; setLang(l); document.documentElement.lang = l; save(); },
  edad(i) {
    if (i === undefined) return go("edad");
    const k = kid(), o = { b: nace(TRAMO[i]), r: +i, rt: now() }; if (k) Object.assign(k, o); else nuevo(o); save(); pendiente();
  },
  kid() {
    const b = document.getElementById("bm").value, y = document.getElementById("by").value, n = document.getElementById("bn").value.trim(), bb = `${y}-${b.padStart(2, "0")}`;
    if (!b || !y || new Date(+y, b - 1, 1) > new Date()) { V.falta = tr("faltaF"); return; }
    if (kid()) { const k = kid(); Object.assign(k, { n, b: bb }); delete k.r; delete k.rt; } else nuevo({ b: bb, n }); save(); pendiente();
  },
  ficha() {
    const n = document.getElementById("bn").value.trim(), v = document.getElementById("br").value; V.nn = n; V.nr = v === "" ? null : +v;
    if (V.nw && (!n || v === "")) { V.falta = tr(n ? "edadQ" : "faltaN"); return; }
    const o = { b: nace(TRAMO[+v]), r: +v, rt: now() }; if (V.nw) nuevo({ ...o, n }); else { const k = kid(); k.n = n; if (+v !== tramoDe(k)) Object.assign(k, o); } save(); go("home");
  },
  cur(id) { S.cur = id; save(); go("home"); },
  delK() { if (!V.sure) { V.sure = 1; return; } const k = kid(); S.kids = S.kids.filter(x => x !== k); S.cur = S.kids[0]?.id || ""; save(); go("home"); },
  temp: () => { seen(); go("temp", { d: "", w: S.w || "axila", ...when0() }); }, med: () => { if (!kid()) { espera = "med"; go("edad"); } else go("med", { m: "", n: "", q: "", ...when0() }); }, signs() { const c = kid() && C.assess(kid(), now()).chk; go("signs", { s: c ? [...c.s] : [] }); },
  k(x) { if (x === "0" && !V.d) return; V.d = x === "x" ? V.d.slice(0, -1) : completa(V.d) ? x : V.d + x; const r = C.parseTemp(V.d); if (x !== "x" && completa(V.d) && r && !r.err) acts.saveT(); },
  saveT() { if (malaHora()) return; const r = C.parseTemp(V.d); if (r && !r.err) medida({ k: "t", v: r.v, w: V.w, t: at() }); },
  hot() { if (malaHora()) return; medida({ k: "t", hot: 1, w: V.w, t: at() }); },
  // El aviso sale al elegir la medicina, antes de escribir nada. Al guardar solo vuelve si aparece uno nuevo.
  m(x) { V.m = x; if (x === "otra") return; const W = C.medWarnings(kid(), draft(), now()); if (W.length) { V.ask = V.pre = 1; V.vis = W.map(w => w.id); scrollTo(0, 0); } },
  m0() { V.m = ""; },
  saveM() { if (V.m === "otra" && !V.n.trim()) { document.getElementById("mn").focus(); return false; } V.raraQ = ""; if (malaHora()) return; if (V.q !== V.q0 && cantidadRara(V.q)) { V.raraQ = V.siQ = V.q; return; } const d = draft(), o = V.id && kid().log.find(x => x.i === V.id), W = o && o.t === d.t && C.medKey(o) === C.medKey(d) ? [] : C.medWarnings(kid(), d, now()); if (W.some(w => !V.vis?.includes(w.id))) { V.ask = 1; scrollTo(0, 0); } else acts["saveM!"](); },
  "saveM!"() { if (V.pre) { V.pre = V.ask = 0; scrollTo(0, 0); return; } const k = kid(), ed = V.id, e = put(draft()), key = C.medKey(e); if (ed) go("hist"); else go(k.iv[key] === undefined ? "iv" : "home", { key }); },
  iv: (...k) => go("iv", { key: k.join(":") }), ivs(n) { kid().iv[V.key] = +n; save(); go("home"); },
  cal(...k) { const m = C.meds(kid(), now()).find(x => x.key === k.join(":")); if (m) { ics(m); say(tr("calOk")); } },
  cv() { V.cv = 1; V.cvT = now(); }, q0() { V = { v: "home", qi: 0 }; scrollTo(0, 0); }, qA() { V.qi--; }, qN() { V.qi = (V.qi || 0) + 1; if (V.qi >= QS.length) { add({ k: "s", s: [] }); go("home"); } }, qY: () => go("signs", { s: [], only: QS[V.qi || 0], qr: V.qi || 0 }), nY: () => go("signs", { s: [], only: NUEVO }), qL(q, i) { const n = q === "n", s = (n ? NL : QL[q])[i]; go("signs", { s: [], only: n ? NUEVO : QS[q], ...(n ? {} : { qr: +q }) }); if (s) acts.sg(s); }, qS() { add({ k: "s", s: [] }); }, qB() { const c = C.assess(kid(), now()).chk; add({ k: "s", s: c.s }); },
  // Cada señal se guarda al marcarla: cerrar la pantalla no la pierde.
  sg(s) { V.s = V.s.includes(s) ? V.s.filter(x => x !== s) : [...V.s, s]; if (s === "conv" && V.s.includes(s)) V.cv = 1; if (kid()) { V.sid ||= uid(); escribe(V.s.length > 0); } },
  saveS() { const k = kid(); if (!k && V.s.length) { espera = { k: "s", s: V.s }; seen(); return go("edad"); } if (k) { const id = (V.sid ||= uid()); escribe(true); say(tr("saved"), () => quita(k, id)); } go("home"); },
  mover(id) { const a = kid(), b = S.kids.find(k => k.id === id), e = a.log.find(x => x.i === V.i), iv = { ...a.iv }; quita(a, e.i); b.log = C.sorted([...b.log, e]); if (e.k === "m" && iv[C.medKey(e)] && !b.iv[C.medKey(e)]) b.iv[C.medKey(e)] = iv[C.medKey(e)]; S.cur = id; save(); go("home"); say(tr("movido", { n: esc(nm(b)) }), () => { quita(b, e.i); a.iv = iv; a.log = C.sorted([...a.log, e]); S.cur = a.id; }); },
  since(i) { const f = [0, 6, 24, 48, 73][i]; const u = C.current(kid().log, now())?.filter(C.isFever).pop(); if (!u) return go("home"); if (V.id) { change(V.id, { k: "since", from: u.t - f * H, q: +i, t: V.t }); return go("home"); } add({ k: "since", from: u.t - f * H, q: +i }); fx = 1; go("home"); }, doc: () => go("visto"),
  entry: i => go("entry", { i }), same() { V.q = C.lastQty(kid().log, V.m); }, note: () => go("note", { x: "" }), saveN() { const x = V.x.trim(); if (!x) { document.getElementById("nx").focus(); return false; } put({ k: "n", x, t: V.id ? V.t : now() }); go("hist"); },
  fix() { const e = kid().log.find(x => x.i === V.i); if (e.k === "since") return go("since", { id: e.i, t: e.t }); if (e.k === "t") go("temp", { ...form(e), d: e.hot ? "" : e.v.toFixed(1).replace(".", ""), w: e.w }); else if (e.k === "m") go("med", { ...form(e), m: ["ace", "ibu"].includes(e.m) && !e.n ? e.m : "otra", n: e.n || "", q: e.q, q0: e.q }); else go("note", { id: e.i, x: e.x, t: e.t }); }, del() { const k = kid(), e = k.log.find(x => x.i === V.i), iv = { ...k.iv }; quita(k, e.i); save(); say(`${tr("deleted")}: ${label(e)}`, () => { k.iv = iv; k.log = C.sorted([...k.log, e]); }); go(e.k === "since" ? "since" : "hist"); },
  report: () => go("report"), past: i => go("report", { ep: +i }), pass: () => go("pass"), copyR() { const k = kid(); copy(sum(k, V.ep != null ? C.episodes(k.log)[V.ep] : C.current(k.log, now())).text); }, copyP() { copy(passText()); },
  end: () => go("end"), endY() { add({ k: "fin" }); go("home"); }, impY() { S.kids = C.merge(S.kids, V.k); S.cur = V.k.id; save(); go("home"); }, undo() { const t = toast; toast = null; const m = t?.undo?.(); save(); if (typeof m === "string") say(m); if (["since", "iv", "entry"].includes(V.v)) go("home"); if (V.v === "home") V = { v: "home" }; },
};
function render() {
  document.documentElement.lang = lang(); const h = new Date().getHours(); document.documentElement.classList.toggle("night", h >= 19 || h < 6);
  const msg = toast ? `<div class="toast" role="status"><span>${toast.t}</span>${toast.undo ? btn("undo", tr("undo"), "") : ""}</div>` : "", html = views[V.v](), i = html.lastIndexOf('<div class="bar">');
  $.innerHTML = i < 0 ? html + msg : html.slice(0, i) + msg + html.slice(i); fx = 0;
}
$.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (!b || b.disabled) return; const [a, ...r] = b.dataset.a.split(":"); const y = b.getBoundingClientRect().top; if (acts[a](...r) !== false) render();
  // Al marcar una señal, la lista no se mueve bajo el dedo.
  if (a === "sg") { const d = $.querySelector(`[data-a="${b.dataset.a}"]`); if (d) scrollBy(0, d.getBoundingClientRect().top - y); } });
$.addEventListener("input", e => { const f = { mn: "n", mq: "q", wt: "wt", nx: "x" }[e.target.id]; if (f) V[f] = e.target.value; });
$.addEventListener("change", e => { const v = e.target.value; if (["bm", "by", "br"].includes(e.target.id)) document.querySelector(".no[role=alert]")?.remove(); if (e.target.id === "wh0") { V.w = S.w = v; save(); render(); } else if (e.target.id === "whn") { V.wh = +v; render(); } });
addEventListener("keydown", e => { if (V.v !== "temp" || e.ctrlKey || e.metaKey) return; if (/^\d$/.test(e.key)) acts.k(e.key); else if (e.key === "Backspace") acts.k("x"); else return; render(); });
function incoming() { if (location.hash === "#privacidad") { go("priv"); return; } const m = location.hash.match(/^#r=([\w-]+)$/); if (!m) return; history.replaceState(null, "", location.pathname + location.search); const k = C.unpack(m[1], now()); if (k) go("imp", { k }); else say(tr("impBad")); }
addEventListener("hashchange", () => { incoming(); render(); });
addEventListener("storage", e => { if (e.key === KEY) { S = load(); if (V.v === "home") render(); } });
const tick = () => { if (V.v === "home" && kid() && !document.hidden) render(); }; setInterval(tick, 3e4); setInterval(() => { const c = V.cvT && document.getElementById("cr"); if (c) c.textContent = cronometro(); }, 1000); document.addEventListener("visibilitychange", tick);
incoming(); render();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
