// El recreo: compañeros que retan uno tras otro, con juegos cortos y distintos. Y el juego en grupo, con un teléfono que pasa de mano en mano.
import * as R from "./reglas.js"; import { juzgar, norm, comunes, completo, lleno, idioma } from "./juez.js"; import { cara, TITULARES } from "./caras.js";
export const TIZAS = ["#F4F1E7", "#A8D4EE", "#B5DDA0", "#CDBDF0", "#F5B987", "#F5B5C6", "#8FDCCF"], RETOS = 5, META = { toque: 6, falta: 6, carrera: 4, examen: 8 };
const FORMAS = ["toque", "carrera", "falta", "turnos"], FUERTE = { lupe: "animal", chejo: "comida", nina: "lugar" }, de = (a, r = Math.random) => a[Math.floor(r() * a.length)];
const mezclar = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
export const grado = n => Math.floor(n / RETOS) + 1;
// Quién reta en cada puesto. En cada grado cambian los compañeros y el orden de los juegos; al final siempre está la directora.
export const reto = n => { const g = grado(n) - 1, i = n % RETOS; return i === RETOS - 1 ? { k: "dire", f: "examen" } : { k: TITULARES[(g * 4 + i) % TITULARES.length], f: FORMAS[(i + g) % 4] }; };
// Cuánto tarda el rival en relación con lo que tarda la persona: empieza muy por detrás y afloja con cada derrota seguida.
export const ventaja = (n, perdidas) => Math.max(1.12, 1.7 - .05 * n) + perdidas * .25;
export function tema(c, r = Math.random) { const L = R.letras(), min = idioma === "es" ? 22 : 14, cs = c ? [c] : R.FACILES.filter(x => x !== "nombre"), ok = cs.flatMap(c => L.filter(l => R.sirve(c, l, min)).map(l => ({ l, c }))); return ok.length ? de(ok, r) : tema(null, r); }
const estricto = (c, l) => w => c !== "nombre" && /bien|casi/.test(juzgar(c, l, w).r);
export function preguntaToque(r = Math.random) { for (;;) { const c = de(["nombre", "animal", "comida", "fruta", "lugar", "ropa"], r), l = de(R.letras(), r); if (!R.sirve(c, l, 6)) continue; const o = R.opciones(c, l, estricto(c, l), r); if (o.length === 3) return { t: "toque", c, l, o }; } }
export function preguntaFalta(r = Math.random) {
  for (;;) {
    const c = de(["animal", "comida", "fruta", "lugar", "ropa"], r), l = de(R.letras(), r), ps = R.ejemplos(c, l, [], r, 12).filter(w => !/[ \-']/.test(w) && (idioma === "ko" ? w.length >= 2 && w.length <= 4 : w.length >= 4 && w.length <= 9)); if (!ps.length) continue;
    const w = de(ps, r), i = de([...w].map((x, i) => i).filter(i => i && (idioma === "ko" || /[a-z]/.test(w[i]))), r); if (i === undefined) continue;
    const pone = x => w.slice(0, i) + x + w.slice(i + 1), voc = /[aeiou]/.test(w[i]), de_ = idioma === "ko" ? [...new Set(R.FACILES.flatMap(k => comunes(k, l)).flatMap(w => [...w.slice(1)]))].filter(x => /[가-힣]/.test(x)) : [...(voc ? "aeiou" : "bcdfglmnprst")];
    const no = []; for (let k = 0; k < 40 && no.length < 2; k++) { const x = de(de_, r); if (x !== w[i] && !no.includes(x) && juzgar(c, l, pone(x)).r !== "bien") no.push(x); } if (no.length < 2) continue;
    return { t: "falta", c, l, w, i, o: [{ w: w[i], ok: 1 }, ...no.map(w => ({ w }))].map(x => [r(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]) };
  }
}

export function recreo({ t, e, M, letra, ico, ir, draw, save, suena, L, S, ui, app, lim, cat, pl, guardar, correr, para, chapina }) {
  const D = () => { const x = L().rc; return L().rc = x && Number.isInteger(x.n) && x.n >= 0 ? x : { n: 0, p: 0, tq: 4, te: 9 }; }, nom = k => t("rival")[k][0], may = s => s[0].toUpperCase() + s.slice(1);
  const vivo = r => ui() === r, luego = (r, ms, f) => setTimeout(() => vivo(r) && !r.fin && f(), ms);
  const patio = (n = D().n) => { const g = (grado(n) - 1) * RETOS; return `<div class="patio">${Array.from({ length: RETOS }, (_, i) => { const k = reto(g + i).k, h = g + i < n; return `<div class="${h ? "ya" : g + i === n ? "va" : ""}">${cara(k, h ? "t" : "n")}<small>${e(may(nom(k)))}</small></div>`; }).join("")}</div>`; };
  const marcador = r => `<div class="cab">${cara(r.k, "n", "ch")}<div class="q pistaD">${r.f === "turnos" ? `<b>${M(r.l)}: ${cat(r.c)}</b><span class="suave quien"></span>` : `<span class="car yo" aria-label="${t("tu")}">${"<u></u>".repeat(r.meta)}</span><span class="car el" aria-label="${e(nom(r.k))}">${"<u></u>".repeat(r.meta)}</span>`}</div>${r.f === "turnos" ? '<span class="reloj"></span>' : ""}${ico("cerrar", "recreo", t("salir"))}</div>`;
  const entrada = r => `<p class="aviso" aria-live="polite">${r.f === "carrera" ? t("relSube") : ""}</p><div class="ayudaD" hidden></div><div class="unica"><input id="f0" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="40" enterkeyhint="send" placeholder="${M(r.l)}…" aria-label="${cat(r.c)}"><button class="pista" data-a="ayudaD" aria-label="${t("ayuda")}">?</button></div>`;
  const P = {
    recreo() {
      const d = D(), q = reto(d.n), u = ui(), f = t("forma")[q.f], g = u.gano, quien = u.gano === undefined ? q.k : u.k, r = t("rival")[quien];
      return `<main class="hoja recreo"><div class="arriba cen">${ico("atras", "inicio", t("hoy"))}<h1>${t("recreo")}</h1><span class="der"></span></div>
      ${patio()}<section class="habla"><div>${cara(quien, g === undefined ? "n" : g ? "t" : "f", "grande")}</div><div>${g === undefined ? "" : `<p class="fallo"><span class="${g ? "marca" : ""}">${e(g ? t("leGanaste", r[0]) : may(t("teGano", r[0])))}</span>${u.por ? `<br><span class="suave">${e(u.por)}</span>` : ""}</p>`}<p class="mano dicho">${e(r[g === undefined ? 1 : g ? 2 : 3])}</p></div></section>
      ${u.ej?.length ? `<p class="suave">${t("tambien")}: <span class="mano ej">${u.ej.map(e).join(", ")}</span></p>` : ""}
      <div class="fin"><section class="sig">${g ? `<b>${e(t("retoDe", nom(q.k)))}</b>` : ""}<b class="tinta">${f[0]}</b><span>${f[1]}</span><small class="suave">${t("grado", grado(d.n))}${grado(d.n) > 6 ? "" : `. ${t("faltaGrado", RETOS - d.n % RETOS)}`}</small></section>
      <button class="btn" data-a="duelo">${e(g === false ? t("revancha") : t("contra", nom(q.k)))}</button>${g === undefined ? "" : `<button class="txt" data-a="inicio">${t("volver")}</button>`}</div></main>`;
    },
    sube() { const d = D(), g = grado(d.n), n = Math.min(TIZAS.length, g); return `<main class="hoja sube"><div class="arriba"></div><section class="habla solo">${cara("dire", "f", "grande")}<h1><span class="marca">${t("pasaste", g)}</span></h1><p>${g <= TIZAS.length ? t("tizaNueva") : ""}</p></section>${tizas(n)}<p class="mano prueba" style="text-align:center;font-size:34px">${e(S.nom || t("app"))}</p><div class="fin"><button class="btn" data-a="recreo">${t("seguir")}</button><button class="txt" data-a="inicio">${t("volver")}</button></div></main>`; },
    toques() { const r = ui(); return `<main class="hoja toques">${marcador(r)}<div class="tarjeta"></div></main>`; },
    escribe() { const r = ui(); return `<main class="hoja ronda escribe2">${marcador(r)}<div class="barra">${r.f === "turnos" ? "<i></i>" : ""}</div>${r.f === "carrera" ? `<p class="temaD">${letra(r.l, "ch")}<b>${cat(r.c)}</b></p>` : ""}<div class="lista mano ${r.f}" aria-live="polite"></div>${entrada(r)}</main>`; },
    grupo() { const g = S.grupo; return `<main class="hoja"><div class="arriba cen">${ico("atras", "inicio", t("hoy"))}<h1>${t("grupo")}</h1><span class="der"></span></div><h2>${t("grupoTit")}</h2><p>${t("grupoComo")}</p><section class="gente">${g.map((n, i) => `<div class="linea"><input class="campoG" data-g="${i}" maxlength="14" value="${e(n)}" placeholder="${t("jugador", i + 1)}" aria-label="${t("jugador", i + 1)}" autocomplete="off">${g.length > 2 ? `<button class="ico" data-a="menosG:${i}" aria-label="${e(t("quitarJ", n || t("jugador", i + 1)))}"><svg viewBox="0 0 24 24"><path d="M6 12h12"/></svg></button>` : ""}</div>`).join("")}${g.length < 10 ? `<button class="txt" data-a="masG">+ ${t("agregar")}</button>` : ""}</section><div class="fin"><button class="btn" data-a="empiezaG">${t("empezar")}</button></div></main>`; },
    temaG() { const r = ui(); return `<main class="hoja grupoP">${rayas(r)}<section class="temaG"><span class="suave">${t("digan")}</span><h1>${e(r.tema)}</h1>${r.regla ? `<p><span class="suave">${t("asi")}:</span> <b class="tinta">${e(r.regla)}</b></p>` : ""}</section><div class="fin"><button class="btn" data-a="yaG">${t("listos")}</button><button class="txt" data-a="cambiaG">${t("cambiar")}</button></div></main>`; },
    pasaG() { const r = ui(); return `<main class="hoja grupoP"><button class="pasa" data-a="pasaG"><span class="suave">${e(r.tema)}</span>${r.regla ? `<b class="tinta">${e(r.regla)}</b>` : ""}<strong>${t("pasalo")}</strong></button></main>`; },
    sonoG() { const r = ui(); return `<main class="hoja grupoP"><section class="temaG"><h1 class="riing">${t("sono")}</h1><p>${t("quien")}</p></section><div class="quienes">${r.js.map((n, i) => `<button data-a="fueG:${i}"><b>${e(n)}</b><span class="tally">${"<u></u>".repeat(r.ps[i])}</span></button>`).join("")}</div></main>`; },
    penaG() { const r = ui(); return `<main class="hoja grupoP">${rayas(r)}<section class="temaG"><span class="suave">${e(t("penit", r.js[r.pierde]))}</span><h1>${e(r.pena)}</h1></section><div class="fin"><button class="btn" data-a="empiezaG">${t("otraPart")}</button><button class="txt" data-a="otraPenG">${t("otraPen")}</button><button class="txt" data-a="inicio">${t("terminar")}</button></div></main>`; },
  };
  const tizas = n => `<div class="tizas" role="group" aria-label="${t("tizas")}">${TIZAS.slice(0, n).map((c, i) => `<button data-a="tiza:${i}" aria-pressed="${(S.tiza || 0) === i}" aria-label="${t("tiza")[i]}"><i style="background:${c}"></i></button>`).join("")}</div>`;
  const rayas = r => `<div class="arriba rayas"><div>${r.js.map((n, i) => `<span>${e(n)} <span class="tally">${"<u></u>".repeat(r.ps[i])}</span></span>`).join("")}</div>${ico("cerrar", "grupo", t("salir"))}</div>`;
  const pinta = r => { app.querySelectorAll(".yo u").forEach((x, i) => x.classList.toggle("si", i < r.yo)); app.querySelectorAll(".el u").forEach((x, i) => x.classList.toggle("si", i < r.el)); };
  const gesto = (r, m) => { const c = app.querySelector(".cab .cara"); if (c) c.outerHTML = cara(r.k, m, "ch"); };
  const aviso = (m, b) => { const a = app.querySelector(".aviso"); if (a) { a.textContent = m; a.className = "aviso " + (b ? "bien" : b === 0 ? "" : "mal"); } };

  async function empieza() {
    const d = D(), q = reto(d.n), antes = ui(); if (!completo) await lleno().catch(() => {}); if (ui() !== antes) return;
    const v = ventaja(d.n, d.p), base = { ...q, meta: META[q.f], yo: 0, el: 0, ay: 2, usadas: [], t0: performance.now() };
    if (q.f === "toque" || q.f === "falta" || q.f === "examen") { ir("toques", base); const r = ui(); r.paso = d.tq * v; sigueToque(r); return rival(r); }
    ir("escribe", { ...base, ...tema(FUERTE[q.k]) }); const r = ui(); r.paso = d.te * v; app.querySelector("#f0").focus();
    if (q.f === "carrera") return rival(r); r.quedan = 3 + Math.min(4, Math.floor(d.n / 6)) + (Math.random() < .5 ? 1 : 0) - Math.min(2, d.p); toca(r);
  }
  // En las carreras el rival avanza a su ritmo, con algo de azar.
  const rival = r => luego(r, r.paso * (.75 + Math.random() * .5) * 1000, () => { r.el++; pinta(r); if (r.f === "carrera") suena("lapiz"); if (r.el >= r.meta) return termina(r, false); rival(r); });
  function sigueToque(r) {
    const f = r.f === "examen" ? (r.yo + (r.mal || 0)) % 2 ? "falta" : "toque" : r.f; let q; do q = f === "toque" ? preguntaToque() : preguntaFalta(); while (r.usadas.includes(q.w || q.o.find(x => x.ok).w)); r.usadas.push(q.w || q.o.find(x => x.ok).w); r.q = q; r.tq0 = performance.now();
    app.querySelector(".tarjeta").innerHTML = `<div class="pregD">${f === "toque" ? `<h2>${t("cual", t("unq")[q.c])}</h2>` : `<h2>${cat(q.c)}</h2><p class="hueco mano">${[...q.w].map((x, i) => i === q.i ? "<i></i>" : e(M(x))).join("")}</p>`}</div><div class="tres3 ${f}">${q.o.map((x, i) => `<button class="mano" data-a="toqueD:${i}">${e(f === "falta" ? M(x.w) : x.w[0].toUpperCase() + x.w.slice(1))}</button>`).join("")}</div>`;
  }
  function toqueD(i) {
    const r = ui(), b = app.querySelectorAll(".tres3 button")[i]; if (r.fin || r.espera || !b || b.disabled) return; const d = D();
    if (!r.q.o[i].ok) { b.disabled = true; b.classList.add("mal"); r.mal = (r.mal || 0) + 1; return suena("tic"); }
    d.tq = Math.min(12, Math.max(1.6, d.tq * .8 + (performance.now() - r.tq0) / 1000 * .2)); b.classList.add("bien"); suena("lapiz"); r.yo++; pinta(r); if (r.f !== "toque" && r.q.t === "falta") app.querySelector(".hueco i").outerHTML = `<b>${e(M(r.q.w[r.q.i]))}</b>`; if (r.yo >= r.meta) { r.fin = 1; return setTimeout(() => vivo(r) && termina(r, true), 450); }
    r.espera = 1; luego(r, 450, () => { r.espera = 0; sigueToque(r); });
  }
  // Por turnos: la persona empieza. Tiene 25 segundos por palabra, salvo que juegue sin reloj.
  function toca(r) { r.mio = 1; const i = app.querySelector("#f0"); i.readOnly = false; i.focus(); app.querySelector(".quien").textContent = t("teToca"); r.tq0 = performance.now(); gesto(r, "n"); lim() ? correr(25, () => { r.por = t("seAcabo"); termina(r, false); }) : 0; }
  function responde(r) {
    r.mio = 0; para(); app.querySelector("#f0").readOnly = true; app.querySelector(".reloj").textContent = ""; app.querySelector(".quien").textContent = t("piensa", nom(r.k));
    luego(r, 1300 + Math.random() * 1900, () => { const w = r.quedan-- > 0 && R.ejemplos(r.c, r.l, r.usadas, Math.random, 1)[0]; if (!w) { r.por = t("sinIdeas", nom(r.k)); gesto(r, "t"); app.querySelector(".quien").textContent = r.por; r.fin = 1; return setTimeout(() => vivo(r) && termina(r, true), 1200); } r.usadas.push(w); anota(w, "el"); suena("lapiz"); toca(r); });
  }
  const anota = (w, c) => { const s = document.createElement("span"), l = app.querySelector(".lista"); s.textContent = w; s.className = c; l.append(s); l.scrollTop = l.scrollHeight; };
  function escribeD(inp) {
    const r = ui(), tx = inp.value.trim(); if (!tx || r.fin || (r.f === "turnos" && !r.mio)) return; const x = { c: r.c, t: tx, ...juzgar(r.c, r.l, tx, new Set(L().mias)) }, w = x.w || tx, n = norm(w); inp.value = "";
    if (r.usadas.some(y => norm(y) === n)) return aviso(t("repetida")); if (x.r === "letra") return aviso(t("letraNo", M(r.l))); if (x.r === "corta") return aviso(t(x.alfa ? "alfa" : "corta"));
    if (x.r === "duda" && x.rara) return aviso(t("dudaRara")); if (x.r === "duda" && x.en) return aviso(t("esDe", pl(x.en)));
    vale(r, w, x.r === "duda" ? t("teCree", nom(r.k)) : x.r === "casi" ? t("casi", x.w) : chapina(w) ? t("chapina") : "✓"); if (x.r !== "duda") guardar(r.l, x);
  }
  function vale(r, w, m) {
    const d = D(); r.usadas.push(w); anota(w, "yo"); suena("lapiz"); aviso(m, 1); cierraAyuda(); d.te = Math.min(20, Math.max(3, d.te * .75 + (performance.now() - (r.tq0 ?? r.t0)) / 1000 * .25)); r.tq0 = performance.now(); r.yo++; pinta(r);
    if (r.f === "carrera") { if (r.yo >= r.meta) { r.fin = 1; setTimeout(() => vivo(r) && termina(r, true), 500); } } else responde(r);
  }
  const cierraAyuda = () => { const a = app.querySelector(".ayudaD"); a.hidden = true; a.innerHTML = ""; ui().ops = null; };
  function ayudaD() { const r = ui(); if (r.fin || r.ops || (r.f === "turnos" && !r.mio)) return; if (!r.ay) return aviso(t("ayudas", 0), 0); r.ay--; for (let k = 0; k < 20; k++) { r.ops = R.opciones(r.c, r.l, estricto(r.c, r.l)); if (!r.usadas.some(u => norm(u) === norm(r.ops.find(x => x.ok).w))) break; } const a = app.querySelector(".ayudaD"); a.hidden = false; a.innerHTML = `<span class="ops">${r.ops.map((x, k) => `<button class="mano" data-a="eligeD:${k}">${e(x.w[0].toUpperCase() + x.w.slice(1))}</button>`).join("")}</span>`; aviso(t("ayudas", r.ay), 0); }
  function eligeD(k) { const r = ui(), x = r.ops?.[k]; if (!x || r.fin) return; if (!x.ok) { const b = app.querySelectorAll(".ayudaD button")[k]; b.disabled = true; b.classList.add("mal"); aviso(t("noEra")); return suena("tic"); } if (r.usadas.some(u => norm(u) === norm(x.w))) { cierraAyuda(); return aviso(t("repetida")); } vale(r, x.w, "✓"); }
  function termina(r, gano) {
    if (!vivo(r)) return; r.fin = 1; para(); document.activeElement?.blur(); const d = D(); d.t = (d.t || 0) + 1; if (gano) { d.n++; d.p = 0; suena("bien"); } else { d.p++; suena("basta"); } save();
    if (gano && d.n % RETOS === 0) return ir("sube"); ir("recreo", { gano, k: r.k, por: r.por, ej: r.c ? R.ejemplos(r.c, r.l, r.usadas, Math.random, 3) : null });
  }

  // En grupo: el timbre suena cuando quiere, entre 18 y 42 segundos.
  let cola = [], bloqueo; const saca = (k, a) => { let c = cola[k]; if (!c?.length) c = cola[k] = mezclar(a); return c.pop(); }, nuevoTema = () => { cola = cola.idi === S.lang ? cola : Object.assign([], { idi: S.lang }); if (Math.random() < .35) { const { l, c } = tema(); return S.lang === "ko" ? `${t("conLetra", M(l))} ${cat(c)}` : `${t("unq")[c]} ${t("conLetra", M(l))}`; } return saca(0, t("temas")); };
  const turnoG = (js, ps, n) => ir("temaG", { js, ps, n, tema: nuevoTema(), regla: n % 3 === 2 ? saca(1, t("reglas")) : "" });
  const A = {
    recreo: () => ir("recreo"), duelo: empieza, toqueD: i => toqueD(+i), ayudaD, eligeD: k => eligeD(+k), tiza: i => { S.tiza = +i; save(); pintaTiza(); draw(); },
    grupo: () => { S.grupo = Array.isArray(S.grupo) && S.grupo.length > 1 ? S.grupo.map(x => String(x).slice(0, 14)).slice(0, 10) : ["", "", ""]; ir("grupo"); }, masG: () => { if (S.grupo.length < 10) S.grupo.push(""); draw(); app.querySelector(`[data-g="${S.grupo.length - 1}"]`)?.focus(); }, menosG: i => { S.grupo.splice(i, 1); save(); draw(); },
    empiezaG: () => { save(); const js = S.grupo.map((n, i) => n.trim() || t("jugador", i + 1)); turnoG(js, js.map(() => 0), 0); }, cambiaG: () => { ui().tema = nuevoTema(); draw(); },
    yaG: () => { const r = ui(), ms = 18000 + Math.random() * 24000; ir("pasaG", { ...r, p: "pasaG", veces: 0 }); const q = ui(); navigator.wakeLock?.request("screen").then(x => bloqueo = x).catch(() => {}); let k = 0; const tic = () => { if (!vivo(q)) return; suena("tic"); app.querySelector(".pasa")?.classList.toggle("late", ++k % 2 === 0); setTimeout(tic, performance.now() - q.ini > ms - 6000 ? 330 : 900); }; q.ini = performance.now(); setTimeout(tic, 900); setTimeout(() => { if (!vivo(q)) return; suena("basta"); navigator.vibrate?.([300, 120, 500]); bloqueo?.release?.().catch(() => {}); const { js, ps, n } = q; ir("sonoG", { js, ps, n }); q.t = 0; ui().desde = performance.now(); }, ms); },
    pasaG: () => { const r = ui(); r.veces++; suena("lapiz"); const s = app.querySelector(".pasa strong"); s?.animate?.([{ transform: "scale(.92)" }, { transform: "none" }], 180); },
    fueG: i => { const r = ui(); if (performance.now() - r.desde < 700) return; const ps = r.ps.map((x, k) => x + (k === +i)); if (ps[i] >= 3) { S.gr = (S.gr || 0) + 1; save(); return ir("penaG", { js: r.js, ps, pierde: +i, pena: saca(2, t("penas")) }); } turnoG(r.js, ps, r.n + 1); }, otraPenG: () => { ui().pena = saca(2, t("penas")); draw(); },
  };
  const pintaTiza = () => document.documentElement.style.setProperty("--mia", TIZAS[S.tiza] || TIZAS[0]); pintaTiza();
  app.addEventListener("input", ev => { const g = ev.target.dataset?.g; if (g !== undefined && S.grupo) S.grupo[g] = ev.target.value.slice(0, 14); });
  const siguiente = () => { const q = reto(D().n); return { ...q, nom: nom(q.k), forma: t("forma")[q.f][0], g: grado(D().n) }; };
  return { P, A, escribeD, siguiente, patio, tizas, cara, ganados: () => D().n };
}
