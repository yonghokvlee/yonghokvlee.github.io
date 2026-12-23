import { animal } from "../www/animales.js"; import * as S from "../www/saju.js"; import * as Son from "../www/sonido.js"; import TX, { TONO } from "../www/txt-apuesta.js"; import { COLOR, DIBUJO } from "./dibujos.js"; import es from "../www/txt-es.js"; import ko from "../www/txt-ko.js";
const A = document.getElementById("a"), $ = s => document.querySelector(s), espera = ms => new Promise(r => setTimeout(r, ms)), WEB = "";
let lang = new URLSearchParams(location.search).get("l") || (navigator.language.startsWith("ko") ? "ko" : "es"), mudo = 0;
const T = () => TX[lang], m = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? ""), NOM = k => (lang === "ko" ? ko : es).animales[k], mezcla = l => { l = [...l]; for (let i = l.length; i-- > 1;) { const k = Math.floor(Math.random() * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } return l; };
const vib = p => { try { navigator.vibrate?.(p); } catch {} }, fecha = () => m(T().fecha, { d: j.d, m: T().meses[j.m - 1] });
// Historias ya usadas en este teléfono: a la segunda persona nunca le tocan las mismas.
let usadas; try { usadas = JSON.parse(localStorage.getItem("apuesta.usadas")) || []; } catch { usadas = []; }
let j = { otra: 0 }, ocupado = 0;
const pon = (h, c = "", bg = "") => { ocupado = 0; A.className = c; A.style.cssText = bg ? `--bg:${bg};--fg:#16181A;--ac:#B0420F;--g:#16181A66` : ""; A.innerHTML = h; }, fig = (c = "") => animal(j.ani ?? 2, "fig " + c);

function portada() {
  pon(`${j.otra ? "" : `<div class="len">${["es", "ko"].map(l => `<button data-l="${l}" class="${l === lang ? "on" : ""}">${{ es: "Español", ko: "한국어" }[l]}</button>`).join("")}</div>`}${fig()}<h1 style="margin-top:16px">${j.otra ? T().dequien : T().t}</h1>${j.otra ? "" : `<p class="sub">${T().mes}</p>`}<div class="gr m">${T().meses.map((x, i) => `<button data-m="${i + 1}">${x}</button>`).join("")}</div>`);
}
const dias = () => pon(`${fig("bien")}<h1 style="margin-top:16px"><button class="atr" data-atr aria-label="←"></button>${T().meses[j.m - 1].replace(/^./, c => c.toUpperCase())}. ${T().dia}</h1><div class="gr d">${Array.from({ length: new Date(2024, j.m, 0).getDate() }, (_, i) => `<button data-d="${i + 1}">${i + 1}</button>`).join("")}</div>`);
function empieza() { Object.assign(j, { paso: 0, lento: 0, si: 0, no: 0, ok: [], extra: [], mal: [], hist: null }); apuesta(T().cumple(j.m, j.d), fecha()); }

// La cuerda: el animal avanza hacia su lado cuando atina y hacia el otro cuando falla.
const cuerda = () => { const x = 50 + (j.no - j.si) * 8.4; return `<div class="cuerda">${[0, 1, 2, 3, 4].map(i => `<i class="${i < j.si ? "a" : ""}" style="left:${4 + i * 8.4}%"></i><i class="${i < j.no ? "b" : ""}" style="left:${96 - i * 8.4}%"></i>`).join("")}${animal(j.ani ?? 2, "").replace("<svg", `<svg style="left:${x}%"`)}</div><div class="mz"><span>${T().yo} <b>${j.si}</b></span><span>${T().vos} <b>${j.no}</b></span></div>`; };
function apuesta(n, et, k = "cumple") {
  j.nodo = n; j.t0 = performance.now() + n[0].length * (lang === "ko" ? 75 : 42); pon(`${cuerda()}<div class="car" id="c" style="--c:${COLOR[k]}">${DIBUJO[k]}${et ? `<small>${et}</small>` : ""}<p>${n[0]}</p></div><div class="dos"><button class="n" data-r="0">${T().no}</button><button class="s" data-r="1">${T().si}</button></div>`);
  const c = $("#c"); let x0 = null; c.onpointerdown = e => { x0 = e.clientX; c.setPointerCapture(e.pointerId); c.style.transition = "none"; }; c.onpointermove = e => { if (x0 === null || ocupado) return; const x = e.clientX - x0; c.style.transform = `translateX(${x}px) rotate(${x / 18}deg)`; }; c.onpointerup = e => { const x = e.clientX - x0; x0 = null; c.style.transition = "transform .25s"; if (Math.abs(x) > 70) responde(x > 0 ? 1 : 0); else c.style.transform = ""; }; c.onpointercancel = () => { x0 = null; c.style.transform = ""; };
}
async function responde(v) {
  if (ocupado) return; ocupado = 1; const n = j.nodo, c = $("#c"); v ? (j.si++, j.ok.push([n[3], n[4]])) : (j.no++, j.mal.push([n[3], n[4], 1]));
  c.style.transform = ""; c.insertAdjacentHTML("beforeend", `<span class="sello ${v ? "" : "no"}">${v ? T().ok : T().mal}</span>`); Son.nota(v ? 5 : -3); vib(v ? [20, 40, 40] : 30);
  const k = document.createElement("div"); k.innerHTML = cuerda(); $(".cuerda .an").style.left = 50 + (j.no - j.si) * 8.4 + "%"; await espera(620); c.style.transition = "transform .28s,opacity .28s"; c.style.transform = `translateX(${v ? 120 : -120}%) rotate(${v ? 14 : -14}deg)`; c.style.opacity = 0; await espera(230); ocupado = 0;
  const fin = j.si === 5 || j.no === 5, s = (performance.now() - j.t0) / 1000 - .85;
  if (!fin && j.hist && !j.hist.b) { j.hist.b = 1; return apuesta(j.hist.h[v ? "y" : "n"], T().temas[j.tema], j.tema); }
  // Si dudó mucho antes de decir que no, el animal lo dice con el tiempo que de verdad midió. Una vez por partida.
  j.eco = [v, !v && s > 3.5 && s < 60 && !j.lento++ ? m(T().tarde[Math.random() < .5 ? 0 : 1], { s: seg(s) }) : n[v ? 1 : 2]]; if (fin) return resultado(); sigue();
}
const seg = s => lang === "ko" ? s.toFixed(1) : s.toFixed(1).replace(".", ",");
// Cada turno cambia de juego: sobre, tema, dedo…
const TURNO = ["sobre", "tema", "dedo", "sobre", "tema", "sobre", "tema", "tema"];
const sigue = () => ({ tema: temas, dedo, sobre })[TURNO[Math.min(j.paso++, 7)]]();
function dedo() {
  j.hist = null; pon(`${cuerda()}<p class="boca sube">${j.eco[1]}</p><div class="cen" style="margin:auto 0"><h1 class="sube" style="animation-delay:.5s">${T().dedo.h}</h1><button id="d" class="huella">${T().dedo.b}</button><p class="sub" id="dq" style="min-height:26px"></p></div>`, "", COLOR.amor);
  const d = $("#d"); let t0 = 0, lat; const suelta = async () => {
    if (!t0) return; const s = (performance.now() - t0) / 1000; t0 = 0; clearInterval(lat); d.classList.remove("on"); if (s < .45) { $("#dq").textContent = T().dedo.corto; return; } if (ocupado) return; ocupado = 1; Son.nota(4); d.textContent = m(T().dedo.et, { s: seg(s) }); d.classList.add("fin"); await espera(1000);
    const r = T().dedo.r[s < 1.8 ? 0 : s < 4.2 ? 1 : 2]; apuesta([...r, T().dedo.f, m(T().dedo.v, { s: seg(s) })], m(T().dedo.et, { s: seg(s) }), "amor");
  };
  d.onpointerdown = e => { if (ocupado) return; d.setPointerCapture(e.pointerId); t0 = performance.now(); d.classList.add("on"); const l = () => { vib([18, 90, 12]); Son.nota(-3); }; l(); lat = setInterval(l, 800); }; d.onpointerup = d.onpointercancel = suelta; d.oncontextmenu = e => e.preventDefault();
}
function sobre() {
  const l = T().sobre.q.map((_, i) => i).filter(i => !usadas.includes("s" + i)); if (!l.length) { usadas = usadas.filter(x => x[0] !== "s"); return sobre(); } const i = l[Math.floor(Math.random() * l.length)], [h, f, op, eco, pre] = T().sobre.q[i]; usadas.push("s" + i); j.hist = null;
  // Lo que suele escoger la gente, salvo una de cada cuatro veces. Se decide antes de que la persona toque nada.
  const dije = Math.random() < .75 ? pre : (pre + 1 + Math.floor(Math.random() * 2)) % 3; j.sobre = { f, op, eco, dije };
  pon(`${cuerda()}<p class="boca sube" style="font-size:19px;font-weight:400">${j.eco[1]}</p><h1 class="sube" style="margin:18px 0 0;text-align:center">${h}</h1><div class="caja"><div class="sob" id="s"><i></i><b>${op[dije]}</b></div></div><p style="text-align:center;margin-bottom:10px" id="sq">${T().sobre.h}</p><div class="ops" style="margin-top:0">${op.map((o, k) => `<button class="op" data-s="${k}">${o}</button>`).join("")}</div>`, "", COLOR.casa);
}
async function abre(k, x) {
  if (ocupado) return; ocupado = 1; const { f, op, eco, dije } = j.sobre, v = k === dije; x.classList.add("el"); Son.nota(2); await espera(500); $("#s").classList.add("ab"); Son.palos(); await espera(1000);
  v ? (j.si++, j.ok.push([f, op[k]])) : (j.no++, j.ok.length < 4 && j.extra.push([f, op[k]])); $(".cuerda .an").style.left = 50 + (j.no - j.si) * 8.4 + "%"; $(".caja").insertAdjacentHTML("beforeend", `<span class="sello ${v ? "" : "no"}">${v ? T().ok : T().mal}</span>`); Son.nota(v ? 5 : -3); vib(v ? [20, 40, 40] : 30); $("#sq").textContent = v ? T().sobre.si : ""; await espera(1100); j.eco = [v, eco[k]]; if (j.si === 5 || j.no === 5) resultado(); else sigue();
}
function temas() {
  const H = T().h, libre = () => Object.keys(H).filter(k => H[k].some((_, i) => !usadas.includes(k + i))); let l = libre().filter(k => k !== j.tema); if (l.length < 3) { usadas = []; l = libre().filter(k => k !== j.tema); }
  const av = j.si === 4 && j.no === 4 ? T().empate : j.si === 4 ? T().ultima : j.no === 4 ? T().ultimaV : T().tema;
  pon(`${cuerda()}${fig(j.eco[0] ? "bien" : "mal")}<p class="boca sube">${j.eco[1]}</p><div class="ops tr"><p class="sub" style="text-align:center">${av}</p>${mezcla(l).slice(0, 3).map((k, i) => `<button class="naipe sube" style="--c:${COLOR[k]};animation-delay:${.12 + i * .08}s" data-t="${k}"><span>${T().temas[k]}</span>${DIBUJO[k]}</button>`).join("")}</div>`, "", "#F2F1EA");
}
function historia(k) { const l = T().h[k].map((_, i) => i).filter(i => !usadas.includes(k + i)), i = l[Math.floor(Math.random() * l.length)]; usadas.push(k + i); try { localStorage.setItem("apuesta.usadas", JSON.stringify(usadas)); } catch {} j.tema = k; j.hist = { h: T().h[k][i], b: 0 }; apuesta(j.hist.h.r, T().temas[k], k); }

function resultado() { const g = j.si === 5; Son.celebra(g ? 1 : ""); vib([30, 60, 60]); pon(`${cuerda()}<div class="cen">${fig(g ? "bien" : "mal")}<p class="boca" style="margin:0">${j.eco[1]}</p><h1 class="sube" style="font-size:52px;animation-delay:.5s">${g ? T().gane : T().perdi}</h1></div><button class="go" data-ficha>${T().ver_f}</button>`, "", g ? COLOR.amor : COLOR.tel); }
const anio = () => pon(`${fig()}<h1 style="margin-top:14px">${T().anio}</h1><div class="gr dec">${[1950, 1960, 1970, 1980, 1990, 2000, 2010].map(d => `<button data-dec="${d}">${m(T().decada, { n: d })}</button>`).join("")}</div>`);
const unAnio = d => pon(`${fig()}<h1 style="margin-top:14px">${m(T().decada, { n: d })}</h1><div class="gr y">${Array.from({ length: 10 }, (_, i) => d + i).filter(y => y < 2020).map(y => `<button data-y="${y}">${y}</button>`).join("")}</div>`);
async function revela() {
  if (j.m === 2 && j.d === 29 && j.y % 4) j.d = 28; j.ani = S.pilares({ y: j.y, m: j.m, d: j.d, h: null }, "America/Guatemala").d % 12;
  pon(`<div class="cen"><p class="sub">${T().coreano}</p><div id="z" style="height:min(30vh,230px);display:grid;place-items:center"></div><h1 id="n" style="font-size:44px;min-height:54px"></h1><p id="f" style="min-height:52px;text-wrap:balance"></p></div><button class="go" data-ficha style="visibility:hidden">${T().ver}</button>`);
  for (let i = 0; i < 13; i++) { if (!$("#z")) return; $("#z").innerHTML = animal(i === 12 ? j.ani : (j.ani + i * 5 + 1) % 12, "fig " + (i === 12 ? "bien" : "")); $("#z .an").style.height = "min(28vh,210px)"; Son.nota(1 + i % 5); await espera(60 + i * i * 2.6); }
  if (!$("#n")) return; $("#n").textContent = NOM(j.ani); $("#n").className = "sube"; $("#f").textContent = T().bi[j.ani]; $("#f").className = "sube"; Son.celebra(1); vib([30, 60, 60]); await espera(500); const g = $(".go"); if (g) g.style.visibility = "";
}
const ficha = () => pon(`<div class="ficha sube"><header>${j.y ? animal(j.ani) : ""}<div><b>${j.y ? NOM(j.ani) + ", " : ""}${fecha()}</b><span>${T().ficha}</span></div></header><dl>${[...j.ok, ...j.extra, ...j.mal].slice(0, 5).map(([a, b, x]) => `<div><dt>${a}</dt><dd>${x ? `<s>${b}</s>` : b}</dd></div>`).join("")}</dl><footer>${T().pie}</footer></div><button class="go" data-w>${T().mandar}</button>${j.y ? "" : `<button class="lk" data-an>${T().animal}</button>`}<button class="lk" data-p style="margin-top:-6px">${T().palitos}</button><button class="lk" data-o style="margin-top:-6px">${T().otra}</button>`, "", COLOR.cumple);

/* ---------- palitos ---------- */
let q, t, veces = {};
const preguntas = () => pon(`<h1 style="margin-top:10px">${T().p.h}</h1><p class="sub">${T().p.sub}</p><div class="ops">${T().p.q.map((x, i) => `<button class="op" data-q="${i}">${x[0]}</button>`).join("")}${j.ok ? `<button class="lk" data-ficha>${T().p.fin}</button>` : ""}</div>`, "verde");
const im = k => T().p.l.split("|")[k];
function mesa() {
  t = []; ocupado = 0; const v = veces[q] = (veces[q] || 0) + 1;
  pon(`<h1 style="font-size:25px;text-align:center">${T().p.q[q][0]}</h1><p class="quedan" id="q" style="margin-top:10px">${v > 1 ? T().p.rep[v - 1] : T().p.quedan[0]}</p><div class="cand" id="c"><p>${T().p.avienta}</p></div><div class="tap" id="m">${[0, 1, 2, 3].map(i => `<div class="pal" style="transform:translate(${-88 + i * 48}px,0)"></div>`).join("")}</div>`, "verde");
  let y0 = null; const z = $("#m"); z.onpointerdown = e => { y0 = e.clientY; z.setPointerCapture(e.pointerId); }; z.onpointermove = e => { if (y0 === null || ocupado) return; const y = Math.max(-46, Math.min(26, e.clientY - y0)); document.querySelectorAll(".pal").forEach((p, i) => p.style.transform = `translate(${-88 + i * 48}px,${y}px) rotate(${y * (i - 1.5) * .12}deg)`); }; z.onpointerup = e => { const f = Math.min(1, Math.max(.35, (y0 - e.clientY) / 220)); y0 = null; tira(f); };
}
async function tira(f) {
  if (ocupado || t.length > 2) return; ocupado = 1; vib(20); Son.palos(); const H = $("#m").clientHeight, ps = [...document.querySelectorAll(".pal")], r = ps.map(() => Math.random() < .5), t0 = performance.now(), D = 720 + f * 300, g = ps.map((_, i) => ({ x: -88 + i * 48, x2: -100 + i * 54 + Math.random() * 30 - 15, y2: -8 - Math.random() * 24, a2: Math.random() * 110 - 55, v: 3 + Math.random() * 3, d: i * 45 }));
  await new Promise(ok => { const paso = now => { let fin = true; ps.forEach((p, i) => { const k = Math.min(1, Math.max(0, (now - t0 - g[i].d) / D)); if (k < 1) fin = false; const y = -4 * (H - 100) * (.5 + f * .5) * k * (1 - k) + g[i].y2 * k; p.style.transform = `translate(${g[i].x + (g[i].x2 - g[i].x) * k}px,${y}px) rotate(${g[i].a2 * k + 360 * k}deg) scaleX(${k === 1 ? 1 : .35 + .65 * Math.abs(Math.cos(g[i].v * k * Math.PI))})`; p.classList.toggle("pl", k === 1 ? r[i] : Math.cos(g[i].v * k * Math.PI) < 0); }); fin ? ok() : requestAnimationFrame(paso); }; requestAnimationFrame(paso); });
  if (!$("#q")) return; vib([15, 30, 15]); t.push(r.filter(Boolean).length || 4); Son.nota(t.length + 2); $("#q").textContent = T().p.quedan[t.length]; $("#q").className = "quedan sube"; const b = (t[0] - 1) * 16 + ((t[1] || 1) - 1) * 4;
  if (t.length === 1) $("#c").innerHTML = "";
  if (t.length === 2) $("#c").innerHTML = [0, 1, 2, 3].map(i => `<p class="sube" style="animation-delay:${i * .09}s">${im(b + i)}</p>`).join("");
  if (t.length === 3) { [...$("#c").children].forEach((e, i) => { e.className = i === t[2] - 1 ? "es" : "fuera"; }); await espera(1300); if ($("#q")) respuesta(b + t[2] - 1); return; }
  await espera(t.length === 2 ? 700 : 300); ps.forEach((p, i) => { p.style.transition = "transform .3s"; p.style.transform = `translate(${-88 + i * 48}px,0)`; }); await espera(320); ps.forEach(p => p.style.transition = ""); ocupado = 0;
}
const dichas = {};
function respuesta(k) { const v = TONO[k], l = T().p.q[q][1 + v], y = q + "." + v, i = dichas[y] = ((dichas[y] ?? Math.floor(Math.random() * l.length)) + 1) % l.length; Son.celebra(v === 2); pon(`<div class="cen" style="gap:20px"><p class="sub">${T().p.q[q][0]}</p><p class="img">${im(k)}</p><div class="resp sube" style="animation-delay:.6s"><b>${l[i][0]}</b><p>${l[i][1]}</p></div></div><button class="go" data-p>${T().p.otra}</button>${veces[q] < 3 ? `<button class="lk" data-re>${T().p.re}</button>` : `<p class="sub" style="text-align:center;min-height:48px">${T().p.rep[3]}</p>`}`, "verde"); }

A.addEventListener("click", async e => {
  const x = e.target.closest("button"); if (!x) return; const d = x.dataset, elige = async f => { x.classList.add("el"); await espera(130); f(); };
  if (d.l) { lang = d.l; document.documentElement.lang = lang; portada(); } else if (d.m) { j.m = +d.m; Son.nota(1); elige(dias); } else if (d.d) { j.d = +d.d; Son.nota(2); elige(empieza); } else if ("atr" in d) portada(); else if ("an" in d) anio(); else if (d.s) abre(+d.s, x); else if (d.r) responde(+d.r); else if (d.t) { Son.nota(3); historia(d.t); }
  else if (d.dec) { Son.nota(1); elige(() => unAnio(+d.dec)); } else if (d.y) { j.y = +d.y; Son.nota(2); elige(revela); } else if ("ficha" in d) ficha(); else if ("o" in d) { j = { otra: 1, ani: Math.floor(Math.random() * 12) }; portada(); }
  else if ("w" in d) { const s = m(T().msg, { a: NOM(j.y ? j.ani : 2).toLowerCase(), l: (j.ok.length ? j.ok : j.mal).slice(0, 5).map(o => (o[2] ? "✗ " : "· ") + o[0] + ": " + o[1]).join("\n"), u: WEB }); if (navigator.share) navigator.share({ text: s }).catch(() => {}); else { try { await navigator.clipboard.writeText(s); } catch {} x.textContent = T().ya; } }
  else if ("p" in d) preguntas(); else if (d.q) { q = +d.q; Son.nota(1); veces[q] >= 3 ? 0 : mesa(); } else if ("re" in d) mesa();
});
document.documentElement.lang = lang; portada();
