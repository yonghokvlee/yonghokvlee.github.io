import "../www/antes.js";
import { cara, patas } from "./cara.js"; import * as Son from "./sfx.js"; import { A, $, azar, revuelve, FUERA, COL, vista, escena, fondo, chichon, vib } from "./escena.js"; import { TRUCO, PRUEBA } from "./trucos.js"; import { YO, mazoDe, PUM } from "./mazo.js"; import { RETO, PAUSA } from "./retos.js"; import { pulso } from "./pulso.js"; import TD from "./txt-pelea.js"; import TI from "./txt-retrato.js"; import TR from "./txt-retos.js"; import TS from "./txt-sabe.js"; import TT from "./txt-doce.js"; import TX from "./txt-cosas.js"; import { laNoche } from "./noche.js"; import TN from "./txt-noche.js"; import { laFoto } from "./foto12.js"; import TF from "./txt-foto.js";
const q = new URLSearchParams(location.search), idioma = navigator.language.slice(0, 2); let lang = q.get("l") || (["ko", "en"].includes(idioma) ? idioma : "es");
// En coreano, "두 번" o "준 거예요" no se parten entre dos líneas.
const junta = o => typeof o === "string" ? o.replace(/(한|두|세|네|다섯|여섯|몇|다|안|못|또|더|알려|써|{n}|[0-9]) (?=[가-힣])/g, "$1\u00a0") : Array.isArray(o) ? o.map(junta) : Object.fromEntries(Object.entries(o).map(([k, v]) => [k, junta(v)])); for (const x of [TT, TD, TI, TR, TS, TN, TF]) x.ko = junta(x.ko);
const T = () => TT[lang], U = () => T().ui, D = () => TD[lang], I = () => TI[lang], L = () => TR[lang], S = () => ({ ...TS[lang], si: T().t[1].si, no: T().t[1].no, cita: x => /[“«‘]/.test(x) ? x : lang === "ko" ? `‘${x}’` : `“${x}”` }), pon = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "").replace(/([가-힣])이\/가/g, (_, c) => c + ((c.charCodeAt() - 44032) % 28 ? "이" : "가"));
// El primer día hay seis animales; cada día que se abre la app llegan dos más.
const ORDEN = [1, 0, 2, 8, 4, 5, 10, 9, 6, 3, 7, 11], ANTES = [], salto = () => { try { return window.DEMO ? +localStorage.getItem("doce-dia") : 0; } catch { return 0; } }, hoy = () => new Date(Date.now() + 864e5 * (q.get("dia") ?? salto())).toLocaleDateString("sv");
let G = { h: [], dichas: {}, gan: [], dias: [], vistos: [], torre: {}, yo: [], lleva: {} }; try { G = { ...G, ...JSON.parse(localStorage.getItem("doce")) }; } catch {}
const guarda = () => { try { localStorage.setItem("doce", JSON.stringify(G)); } catch {} }; G.yo = G.yo.filter(x => !x.h); if (!G.dias.includes(hoy())) G.dias.push(hoy()); guarda();
const abiertos = () => ORDEN.slice(0, q.has("todos") ? 12 : 4 + 2 * G.dias.length + (G.extra ?? 0)), siguiente = () => abiertos().find(i => !G.gan.includes(i));
const X = `<svg viewBox="0 0 40 40" aria-hidden="true"><path fill="currentColor" d="M4 8H16V20H4ZM22 8H34V20H22ZM4 26H16V38H4ZM22 26H34V38H22Z" transform="translate(1 -3)"/></svg>`, puntos = () => `<div class="arriba"><button class="casa" data-casa aria-label="${U().todos}">${X}</button><span>${T().animales[A.dataset.i]?.replace(/^(el|la|the) /, "") ?? ""}</span><b>${G.gan.length}/12</b></div>`;
const lenguas = () => `<div class="len"><button class="son" data-son aria-label="${U().sonido}" aria-pressed="${!G.mudo}"><svg viewBox="0 0 40 40" aria-hidden="true"><path fill="currentColor" d="M5 15H12L21 7V33L12 25H5Z"/><path fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" d="${G.mudo ? "M27 15L36 25M36 15L27 25" : "M26 14Q30 20 26 26M31 10Q38 20 31 30"}"/></svg></button>${[["es", "Español"], ["en", "English"], ["ko", "한국어"]].map(([l, n]) => `<button data-l="${l}" class="${l === lang ? "on" : ""}">${n}</button>`).join("")}</div>`;

// Unos animales adivinan primero y pelean después; los de ANTES piden pelea de entrada y el truco es el premio.
/* Un truco: el animal engaña, la persona decide si ya sabe cómo o si lo quiere ver otra vez. */
async function juega(i, libre = false) {
  if (!libre && !G.gan.includes(i) && (ANTES.includes(i) || G.vistos.includes(i))) return pelea(i);
  A.dataset.i = i; const E = escena(i, puntos()), t = T().t[i]; if (q.has("prueba")) window.__E = E;
  try {
    const r = await TRUCO[i](E, t, G, TX[lang], S()); if (!G.vistos.includes(i)) G.vistos.push(i); guarda(); 
    if (r === "fallo") { if (libre !== "premio" && !G.gan.includes(i)) return pelea(i); return secreto(i); }
    if ((r === "pillada" || r?.pillada) && !libre && !G.gan.includes(i)) return await victoria(E, i, r.pillada && { i, w: r.w, s: r.s });
    for (const y of [r].flat()) if (y?.p >= 0) { await suelta(E, y); E.z.className = "z"; }
    if (r === "gana" && !libre && !G.gan.includes(i)) { E.di(U().gana); E.pose("asusta"); await E.espera(1300); E.pose("pillo"); E.di(D().picado); await E.botones([D().dale]); return await pelea(i); }
    $(".ab").className = "ab"; if (libre === "premio") { if (!G.gan.includes(i)) G.gan.push(i); guarda(); await E.espera(300); return secreto(i, false); } if (libre === "hoy") { G.leyo = hoy(); guarda(); return retratoDe(); } if (libre || G.gan.includes(i)) return await E.botones([U().otra, U().todos]) ? casa() : juega(i, libre);
    const uno = !G.gan.length; if (uno) await cobra(E, i); else { E.pose("pillo"); E.di(nueva(D().otra)); } if (await E.botones([uno ? D().pelear : D().toca, D().verotra])) { G.vistos = G.vistos.filter(x => x !== i); return juega(i); }
    await pelea(i);
  } catch (e) { if (e !== FUERA) throw e; }
}
// La frase que se queda: el animal dice algo de la persona, no del truco. Si le atinó, pasa a su retrato.
const apunta = x => { G.yo = [x, ...G.yo.filter(y => dicho(y) !== dicho(x))].slice(0, 60); guarda(); }, lleva = (a, b) => `${/[“«‘]/.test(a) ? `${a}.` : lang === "ko" ? `‘${a}’.` : lang === "en" ? `“${a}.”` : `“${a}”.`} ${b}`, dicho = x => x.p >= 0 ? (([a, b]) => lleva(a, b))(x.i ? S().serpiente[x.q][1][x.p] : S().rata[x.p]) : x.w >= 0 ? pon(L().pilla[x.i][x.w], { s: x.s }) : x.v === 4 ? L().lento : x.k ? lleva(TX[lang][x.k][0], TX[lang][x.k][x.v]) : pon(L().d[x.i][x.v], { s: x.s });
async function suelta(E, y) {
  $(".gran")?.remove(); $("#e").className = "esc"; E.z.className = "z"; E.z.innerHTML = `<div class="papel dicho"><p>${y.p >= 0 ? (y.i ? S().serpiente[y.q][1] : S().rata)[y.p][1] : dicho(y)}</p></div>`; E.di(""); E.pose("pillo"); Son.papel(); await E.espera(900);
  const no = await E.botones([T().t[1].si, T().t[1].no], "dos"); if (!no) apunta(y); else { G.nego = [...new Set([...(G.nego ?? []), y.i])]; guarda(); } E.z.innerHTML = ""; E.pose(no ? "asusta" : "pillo rie"); E.di(azar(no ? I().no : I().si)); await E.espera(1200);
}
// Cómo es la persona según cómo jugó: lo que más se repitió entre los animales con los que ya peleó. Hace falta haber peleado con tres.
const tipo = () => { const l = Object.values(G.tipo ?? {}); if (l.length < 3) return null; const c = [0, 1, 2, 3, 4].map(v => l.filter(x => x === v).length), a = Math.max(...c); return { v: c.indexOf(a), a, b: l.length }; };
/* El retrato: todas las verdades que la persona aceptó, para verse o para mandarlas. */
function retratoDe() {
  A.dataset.i = "r"; vista(`<div class="arriba"><button class="casa" data-casa aria-label="${U().todos}">${X}</button><span></span><b></b></div><h1>${I().retrato}</h1>${(t => t ? `<div class="soy"><small>${I().tipoes}</small><strong>${I().tipo[t.v]}</strong><p>${pon(I().tipocon, t)}</p></div>` : "")(tipo())}<p class="sub">${G.yo.length ? I().toca : I().vacio}</p><div class="dichos">${G.yo.map((x, k) => `<button data-dicho="${k}" style="background:${COL[x.i][0]}${x.i ? "" : ";color:#16181A"}">${cara(x.i, "pillo")}<span>${dicho(x)}</span></button>`).join("")}${ORDEN.filter(i => !G.yo.some(y => y.i === i)).map(i => `<div class="falta">${cara(i)}<span>${G.nego?.includes(i) ? `<small>${I().nego}</small>` : "…"}</span></div>`).join("")}</div><button class="go" data-${G.yo.length ? "foto" : "casa"}>${G.yo.length ? I().foto : U().todos}</button>`, 2, "lista");
}
// El retrato como imagen: hasta cuatro frases de animales distintos. Solo lleva frases del juego, ningún dato de la persona.
async function foto() {
  const soy = tipo(), l = [...G.yo].sort((a, b) => (b.p >= 0 || !!b.k) - (a.p >= 0 || !!a.k)).filter((y, k, t) => t.findIndex(z => z.i === y.i) === k).slice(0, 4), W = 1080, alto = 236, H = 300 + l.length * (alto + 22) + 96, c = document.createElement("canvas"), x = c.getContext("2d"), letra = getComputedStyle($("h1")).fontFamily; c.width = W; c.height = H;
  x.fillStyle = "#1B2A66"; x.fillRect(0, 0, W, H); x.fillStyle = "#F6C445"; x.beginPath(); x.arc(W - 70, 70, 150, 0, 7); x.fill(); ["#E8302A", "#F6C445", "#1F9E8F", "#fff", "#2F7DC9", "#E5437A"].forEach((k, n) => { x.fillStyle = k; x.fillRect(n * 180, 0, 180, 22); });
  const parte = (s, w) => s.split(" ").reduce((r, p) => { const u = r.at(-1); if (u !== undefined && x.measureText(`${u} ${p}`).width <= w) r[r.length - 1] = `${u} ${p}`; else r.push(p); return r; }, []);
  x.fillStyle = "#fff"; x.textBaseline = "alphabetic"; x.font = `40px ${letra}`; x.fillStyle = "#F6C445"; x.fillText(soy ? I().tipoes : "", 56, 104); x.fillStyle = "#fff"; x.font = `76px ${letra}`; parte(soy ? I().tipo[soy.v] : I().titulo, 800).slice(0, 2).forEach((s, k) => x.fillText(s, 56, 184 + k * 80));
  for (const [k, y] of l.entries()) {
    const t = 300 + k * (alto + 22); x.fillStyle = COL[y.i][0]; x.beginPath(); x.roundRect(40, t, W - 80, alto, 34); x.fill();
    const img = await cabeza(y.i); x.save(); x.beginPath(); x.roundRect(40, t, W - 80, alto, 34); x.clip(); x.drawImage(img, 44, t + 14, 260, 285); x.restore();
    let z = 44, r; do { x.font = `${z}px C, ${letra}`; r = parte(dicho(y).replaceAll("\u00a0", " "), 640); z -= 2; } while (r.length * z * 1.25 > alto - 36 && z > 24); x.fillStyle = y.i ? "#fff" : "#16181A"; r.forEach((s, n) => x.fillText(s, 330, t + alto / 2 + (n - (r.length - 1) / 2) * z * 1.28 + z * .36));
  }
  x.fillStyle = "#F6C445"; x.font = `48px ${letra}`; x.fillText("Doce Animales", 56, H - 44); return new Promise(r => c.toBlob(r, "image/png"));
}
// Copia la cabeza ya pintada: los colores y giros que pone la hoja de estilo se escriben en cada pieza para poder dibujarla suelta.
async function cabeza(i, pose = "pillo") {
  const s = document.createElement("div"); s.style.cssText = "position:absolute;left:-999px;width:260px"; s.innerHTML = cara(i, pose); A.append(s); const v = s.firstChild, o = [v, ...v.querySelectorAll("*")], n = v.cloneNode(true), d = [n, ...n.querySelectorAll("*")];
  o.forEach((e, k) => { const g = getComputedStyle(e), t = ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "opacity", "display"].map(p => `${p}:${g.getPropertyValue(p)}`); if (k && g.transform !== "none") t.push(`transform:${g.transform}`, `transform-origin:${g.transformOrigin}`, `transform-box:${g.transformBox}`); d[k].style.cssText = t.join(";"); d[k].removeAttribute("class"); }); s.remove(); n.style.cssText = ""; n.setAttribute("xmlns", "http://www.w3.org/2000/svg"); n.setAttribute("width", 520); n.setAttribute("height", 570);
  const m = new Image(); m.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(n)); await m.decode(); return m;
}
async function mandaFoto(imagen) {
  const b = imagen ?? await foto(), f = new File([b], "doce-animales.png", { type: "image/png" });
  if (navigator.canShare?.({ files: [f] })) try { return await navigator.share({ files: [f] }); } catch (e) { if (e.name === "AbortError") return; }
  // Sin menú de compartir, la imagen queda a la vista para guardarla con el dedo.
  const r = new FileReader(); r.onload = () => { A.insertAdjacentHTML("beforeend", `<div class="lamina"><img alt="${I().titulo}" src="${r.result}"><p>${I().guarda}</p><button class="go" data-cierra>${I().cierra}</button></div>`); }; r.readAsDataURL(b);
}
// Adivinó, así que se cobra la apuesta: un martillazo. De ahí nacen las ganas de pelear.
async function cobra(E, i) {
  $(".gran")?.remove(); $("#e .mazo")?.remove(); E.a.classList.remove("quieta"); E.ab.className = "ab"; $("#e").className = "esc"; E.a.classList.add("duelo", "intro", "cobra"); E.z.className = "z ring"; E.z.innerHTML = `${patas(i)}<div class="yo">${YO}<b></b></div>`; E.a.insertAdjacentHTML("beforeend", mazoDe(i)); const mz = $(".suyo"), yo = $(".yo");
  E.di(azar(D().cobro)); E.pose("pillo"); await E.espera(1000); mz.style.setProperty("--l", 0); mz.classList.add("cae"); Son.aire(); await E.espera(130); Son.pio(); vib([60, 30, 60]); E.pose("pillo rie"); yo.classList.add("dolor"); yo.querySelector("b").innerHTML = "<i></i>"; E.a.classList.add("sacude"); await E.espera(750); E.di(G.gan.length ? azar(D().otra) : D().reta);
}
// Ahora le toca a la persona: tres aciertos y el animal cuenta su secreto. Cada acierto es un mazazo; cada error, uno de vuelta.
const seg = s => s.toFixed(1);
const marca = (ok, meta, vidas) => { $(".cta")?.remove(); A.insertAdjacentHTML("beforeend", `<div class="cta"><div class="cz">${Array.from({ length: meta }, (_, k) => `<i class="${k < ok ? "on" : ""}"></i>`).join("")}</div><div class="vd">${Array.from({ length: 3 }, (_, k) => `<i class="${k < vidas ? "on" : ""}"></i>`).join("")}</div></div>`); };
// Elige una frase que no haya salido hace poco.
const dichas = [], nueva = l => { const c = l.filter(x => !dichas.includes(x)), x = azar(c.length ? c : l); dichas.push(x); if (dichas.length > 9) dichas.shift(); return x; };
// La carrera también trae animales: con la meta de hoy, el siguiente llega sin esperar a mañana. Cada uno pide tres más.
const falta = () => ORDEN[abiertos().length], metaHoy = () => 6 + 3 * (G.llego?.dia === hoy() ? G.llego.n : 0);
async function turno(E, i, n, ritmo = 1, h = []) {
  const ant = h.at(-1), dos = ant && !ant.bien && h.at(-2)?.bien !== false;
  if (q.has("prueba")) window.__anim = i; E.pose(""); window.__sol = null; E.di(pon(L().pide[i], { n: "…" })); const r = await RETO[i](E, n, L(), TX[lang], ritmo, T().t, S());
  if (r.bien) { await E.espera(120); await E.golpe(); const s = r.ms / 1000, l = L(); E.di(ant && !ant.bien ? nueva(l.ahorasi) : i !== 0 && i !== 9 && i !== 5 && s < PAUSA[i] * .6 ? pon(nueva(l.veloz), { s: seg(s) }) : i !== 0 && i !== 5 && s > PAUSA[i] * 1.5 ? pon(nueva(l.penso), { s: seg(s) }) : nueva(D().ay)); await E.espera(800); }
  else { E.pose("pillo rie"); E.di(r.dice ?? (r.tarde ? L().tarde : dos ? nueva(L().dosmal) : nueva(L().no))); A.insertAdjacentHTML("beforeend", `<span class="estalla medio">${PUM}</span>`); A.classList.remove("sacude"); void A.offsetWidth; A.classList.add("sacude"); Son.pio(); vib([60, 30, 60]); await E.espera(E.lento ? 3000 : 1500); $(".estalla")?.remove(); }
  return r;
}
async function pelea(i) {
  A.dataset.i = i; const E = escena(i, puntos()), h = []; if (q.has("prueba")) window.__E = E; let ok = G.lleva[i] ?? 0, vidas = 3;
  try {
    marca(ok, 3, 3); for (let k = 0; k < ok; k++) chichon($("#e .cara"), k); await E.espera(400); if (!ok && ANTES.includes(i) && !G.vistos.includes(i)) { E.di(L().primero_); E.pose("pillo"); await E.espera(1700); } pulso.arranca(560);
    while (ok < 3 && vidas) { const r = await turno(E, i, ok, 1, h); h.push(r); r.bien ? ok++ : vidas--; G.lleva[i] = ok % 3; guarda(); marca(ok, 3, vidas); pulso.ritmo(560 - ok * 50); }
    pulso.para(); const b = h.filter(x => x.bien), s = b.reduce((a, x) => a + x.ms, 0) / b.length / 1000, f = h.findLast(x => !x.bien), y = { i, v: f ? f.tarde ? 4 : f.raro ? 3 : 0 : s < PAUSA[i] ? 1 : 2, s: b.length ? seg(s) : "" };
    G.tipo = { ...G.tipo, [i]: y.v }; guarda(); if (ok === 3) return await victoria(E, i, y);
    E.z.className = "z"; E.z.innerHTML = ""; E.pose("pillo rie"); E.di(azar(D().perdiste)); if (await E.botones([D().revancha, D().luego])) casa(); else pelea(i);
  } catch (e) { pulso.para(); if (e !== FUERA) throw e; }
}
async function victoria(E, i, y) {
  const premio = ANTES.includes(i) && !G.vistos.includes(i); if (!premio && !G.gan.includes(i)) G.gan.push(i); guarda(); E.z.className = "z"; E.z.innerHTML = ""; E.di(""); E.a.insertAdjacentHTML("beforeend", `<div class="papeles">${Array.from({ length: 46 }, () => `<i style="left:${Math.random() * 100}%;background:${azar(["#E8302A", "#F6C445", "#fff", "#69B7F2", "#E5437A", "#1F9E8F"])}"></i>`).join("")}</div><b class="gano">${D().ganaste}</b>`);
  $(".papeles").childNodes.forEach(p => p.animate([{ transform: "none" }, { transform: `translate(${Math.random() * 120 - 60}px, 105vh) rotate(${Math.random() * 900}deg)` }], { duration: 1300 + Math.random() * 1300, delay: Math.random() * 500, fill: "forwards", easing: "cubic-bezier(.3,.1,.7,1)" }));
  E.pose("golpe rie"); Son.triunfo(true); await E.espera(1500); $(".gano").remove(); $(".papeles").remove(); if (y) await suelta(E, y); E.di(premio ? D().cobro[0] : nueva(D().gane)); await E.espera(1000); if (premio) return juega(i, "premio"); secreto(i, false);
}
/* Los doce de hoy: todos los animales, en un orden que cambia cada día, hasta el tercer golpe. */
const semilla = (s, _ = s = Math.imul(s, 2654435761)) => () => (s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0, (s >>> 0) / 4294967296);
const corren = () => ORDEN.filter(i => G.gan.includes(i)), filaHoy = (vez = 0, vuelta = 0) => { const az = semilla(+hoy().replaceAll("-", "") + vez * 977 + vuelta * 31337); return corren().map(i => [az(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]); };
// Con rival, otra persona corre la misma fila en el mismo teléfono; esos aciertos no cuentan para el récord ni para la meta.
let pista = 0;
async function torre(rival) {
  A.dataset.i = "t"; const vez = G.torre.dia === hoy() ? G.torre.vez ?? 0 : 0, cual = rival ? pista : pista = vez, vueltas = [], turnoDe = k => { const n = corren().length, v = Math.floor(k / n); return (vueltas[v] = vueltas[v] ?? filaHoy(cual, v))[k % n]; }, fila = corren(); let n = 0, vidas = 3, h = [], ult = turnoDe(0);
  try {
    if (rival) { const E = escena(ult, puntos()); E.pose("pillo"); E.di(pon(D().pasale, { n: rival.n })); await E.botones([D().listo]); } pulso.arranca(540);
    for (let k = 0; vidas > 0; k++) {
      const i = ult = turnoDe(k), E = escena(i, `<div class="arriba"><button class="casa" data-casa aria-label="${U().todos}">${X}</button><span></span><b class="cuantos">${n}</b></div>`); if (q.has("prueba")) window.__E = E; marca(0, 0, vidas); await E.espera(350); if (!k && !rival && (G.corridas = (G.corridas ?? 0) + 1) < 3) { E.di(L().correr); E.pose("pillo"); await E.espera(2200); }
      if (k && k % 4 === 0) { E.di(L().mas); Son.triunfo(true); pulso.ritmo(Math.max(300, 540 - k * 14)); await E.espera(900); if (vidas < 3 && k % 8 === 0) { vidas++; marca(0, 0, vidas); E.di(L().vida); await E.espera(800); } }
      const r = await turno(E, i, Math.min(2, Math.floor(k / 4)), Math.max(.5, 1 - Math.max(0, k - 7) * .025)); h.push({ ...r, i }); G.tipo = { ...G.tipo, [i]: r.bien ? r.ms / 1000 < PAUSA[i] ? 1 : 2 : r.tarde ? 4 : r.raro ? 3 : 0 }; r.bien ? n++ : vidas--; $(".cuantos").textContent = n; marca(0, 0, vidas); if (!rival && r.bien && n === metaHoy() && falta() !== undefined) { E.di(pon(L().logro, { x: T().animales[falta()] })); Son.triunfo(true); vib([30, 40, 30, 40, 80]); await E.espera(1700); } if (q.has("prueba")) window.__n = n;
    }
    pulso.para(); if (rival) { const v = n === rival.n ? 2 : +(n > rival.n), m = Math.max(n, rival.n); Son.triunfo(v === 1); return vista(`${fondo(ult)}${puntos()}<div class="esc corta" id="e">${cara(ult, "pillo")}</div><div class="papel secreto fin"><small>${D().duelo[v]}</small><strong>${pon(D().tfin, { n })}</strong><em>${pon(D().marcas, { a: rival.n, b: n })}</em></div><div class="ab"><div class="bts"><button class="go" data-rival="${m}">${D().revancha}</button><button class="seg" data-casa>${U().todos}</button></div></div>`, ult); }
    const hy = hoy(), t = G.torre, rec = t.mejor && n > t.mejor; G.torre = { dia: hy, vez: vez + 1, hoy: Math.max(n, t.dia === hy ? t.hoy : 0), mejor: Math.max(n, t.mejor ?? 0) }; guarda(); const sig = falta(), meta = metaHoy(), llega = sig !== undefined && n >= meta; if (llega) { G.extra = (G.extra ?? 0) + 1; G.llego = { dia: hy, n: (G.llego?.dia === hy ? G.llego.n : 0) + 1 }; guarda(); } if (rec || llega) Son.triunfo(true);
    const i = llega ? sig : ult, bu = h.filter(x => x.bien && ![0, 5, 9, ult].includes(x.i)).sort((a, b) => a.ms / PAUSA[a.i] - b.ms / PAUSA[b.i])[0], ma = fila.map(i => [h.filter(x => x.i === i && !x.bien).length, i]).sort((a, b) => b[0] - a[0])[0], an = i => T().animales[i], hechos = [bu && pon(L().mejor, { x: an(bu.i), s: seg(bu.ms / 1000) }), ma[0] > 1 && pon(L().peor, { x: an(ma[1]), n: ma[0] })].filter(Boolean);
    vista(`${fondo(i)}${puntos()}<div class="esc corta" id="e">${cara(i, "pillo")}</div><div class="papel secreto fin"><small>${llega ? "" : rec ? D().trec : pon(D().saco, { x: T().animales[ult] })}</small><strong>${pon(D().tfin, { n })}</strong>${sig === undefined ? "" : `<p class="meta">${llega ? pon(D().tllega, { x: T().animales[sig] }) : pon(meta - n === 1 ? D().tcasi1 : D().tcasi, { n: meta - n, x: T().animales[sig] })}</p>`}${hechos.slice(0, 1).map(x => `<p>${x}</p>`).join("")}<em>${pon(D().tmarca, { h: G.torre.hoy, m: G.torre.mejor })}</em></div><div class="ab"><div class="bts">${llega ? `<button class="go" data-j="${sig}">${pon(D().conoce, { x: T().animales[sig] })}</button>` : `<button class="go" data-torre>${D().revancha}</button>`}<button class="seg" data-rival="${n}">${D().pasa}</button><button class="tex" data-manda="${n}">${D().tmanda}</button></div></div>`, i);
  } catch (e) { pulso.para(); if (e !== FUERA) throw e; }
}
/* La primera vez: el buey hace la apuesta y enseña lo que cuesta perderla. */
async function entrada() {
  A.dataset.i = 1; const E = escena(1, lenguas()); if (q.has("prueba")) window.__E = E; const d = D();
  try {
    E.a.insertAdjacentHTML("beforeend", `<h1 class="nombre">Doce Animales${lang === "es" ? "" : `<small>${U().casa}</small>`}</h1>`); E.a.classList.add("duelo", "intro"); E.z.className = "z ring"; E.z.innerHTML = `${patas(1)}<div class="yo">${YO}<b></b></div>`; $("#e .mazo").remove(); E.a.insertAdjacentHTML("beforeend", mazoDe(1)); const mz = $(".suyo"), yo = $(".yo");
    const boton = E.botones([d.aver]); (async () => { await E.espera(700); E.di(d.leo); E.pose("pillo"); await E.espera(1300); E.di(d.siacierto); E.pose("late"); await E.espera(1100); mz.style.setProperty("--l", 0); mz.classList.add("cae"); Son.aire(); await E.espera(130); Son.pio(); E.di(d.toma1); E.pose("pillo rie"); yo.classList.add("dolor"); yo.querySelector("b").innerHTML = "<i></i>"; E.a.classList.add("sacude"); })().catch(e => { if (e !== FUERA) throw e; });
    await boton; juega(1);
  } catch (e) { if (e !== FUERA) throw e; }
}
function secreto(i, mago) {
  const s = siguiente(), t = T().t[i], fin = !mago && G.gan.length === 12 && !G.foto, tor = corren().length > 2 && !mago, prim = tor && (s === undefined || !G.corridas); // La carrera es lo que da ganas de volver: la primera vez, y cuando ya no quedan animales hoy, va de botón principal.
  vista(`${fondo(i)}${puntos()}<div class="esc corta" id="e">${cara(i, "golpe")}</div><div class="papel secreto"><small>${mago ? U().hacelo : U().secreto}</small><p>${mago ? t.hacelo : t.secreto}</p>${mago ? "" : PRUEBA[i]?.() ?? ""}</div><div class="ab"><div class="bts">${fin ? `<button class="go" data-final>${F.t().junta}</button>` : `${prim ? `<button class="go" data-torre>${D().torre}</button>` : ""}<button class="${prim ? "seg" : "go"}" ${s === undefined ? "data-casa" : `data-j="${s}"`}>${s === undefined ? U().todos : pon(U().sigue, { x: T().animales[s] })}</button>${prim ? "" : tor ? `<button class="seg" data-torre>${D().torre}</button>` : `<button class="seg" data-reta="${i}">${U().mandar}</button>`}`}</div></div>`, i);
  for (let n = 0; n < 3; n++) chichon($(".cara"), n);
}
// Desde el segundo día, uno de los que más saben de la persona la vuelve a leer: buey, serpiente o rata.
const lector = () => (l => l[G.dias.length % l.length])([1, 5, 0].filter(i => G.gan.includes(i)));
const leeHoy = () => G.dias.length > 1 && G.gan.includes(1) && G.leyo !== hoy();
const N = laNoche({ G, guarda, T, lang: () => lang, hoy, pon, arriba: () => `<div class="arriba"><button class="casa" data-casa aria-label="${U().todos}">${X}</button><span></span><b></b></div>`, abiertos: () => abiertos(), casa: () => casa(), salta: window.DEMO && (() => { localStorage.setItem("doce-dia", salto() + 1); G.dias.push(hoy()); guarda(); N.manana(); }) });
const F = laFoto({ G, guarda, T, lang: () => lang, pon, arriba: () => `<div class="arriba"><button class="casa" data-casa aria-label="${U().todos}">${X}</button><span></span><b></b></div>`, casa: () => casa(), cabeza, comparte: mandaFoto, viste: () => N.viste(), lista: () => N.lista() });
// Con el día completo, lo último antes de cerrar es dejar el martillo con alguien; se pregunta sola una vez al día.
function casa() {
  if (N.lista() && siguiente() === undefined && (G.gan.length < 12 || G.foto) && G.torre.dia === hoy() && G.pregunto !== hoy()) { G.pregunto = hoy(); guarda(); return N.noche(); }
  const ab = abiertos(), n = G.gan.length, s = siguiente(); A.dataset.i = "";
  vista(`${lenguas()}<h1>${U().casa}</h1>${n > 2 || G.yo.length ? `<div class="dia">${n > 2 ? `<button class="torre" data-torre><b>${D().torre}</b><span>${falta() !== undefined ? pon(D().tmeta, { n: metaHoy(), x: T().animales[falta()] }) : G.torre.mejor ? pon(D().tmarca, { h: G.torre.dia === hoy() ? G.torre.hoy : 0, m: G.torre.mejor }) : D().tsub}</span></button>` : ""}${G.yo.length ? `<button class="torre lee" data-${leeHoy() ? "lee" : "yo"}><b>${leeHoy() ? (s => s[0].toUpperCase() + s.slice(1))(pon(I().lee, { x: T().animales[lector()] })) : I().retrato}</b><span>${pon(I().van, { n: G.yo.length })}</span></button>` : ""}</div>${n > 2 ? N.lista() ? `<button class="torre luna" data-noche><b>${N.L().ante}</b><span>${N.L().ante2}</span></button>` : `<p class="vela">${N.estado()}</p>` : ""}` : `<p class="sub">${U().sub}</p>`}${G.foto ? F.grupo(-1, "hogar") : `<div class="doce">${ORDEN.map(i => { const ok = ab.includes(i), g = G.gan.includes(i); return `<button ${ok ? `data-${g ? "s" : "j"}="${i}"` : "disabled"} class="${ok ? g ? "gan" : i === s ? "sig" : "" : "no"}" style="background:${ok ? COL[i][0] : "#ffffff14"}" aria-label="${T().animales[i]}">${cara(i, g ? "golpe" : "")}<em>${ok ? T().animales[i].replace(/^(el|la|the) /, "") : (d => d < 2 ? U().manana : pon(U().dias, { n: d }))(Math.floor((ORDEN.indexOf(i) - ab.length) / 2) + 1)}</em></button>`; }).join("")}</div>`}${G.foto || G.presos ? `<div class="pie">${G.foto ? `<button data-album>${F.t().foto}</button>` : ""}${G.presos ? `<button data-presos>${F.t().presos}<b>${Object.keys(G.presos).length}/12</b></button>` : ""}</div>` : ""}${n === 12 ? G.foto ? "" : `<button class="go" data-final>${F.t().junta}</button>` : s === undefined ? `<p class="sub">${U().hoy}</p>` : `<button class="go" data-j="${s}">${pon(U().sigue, { x: T().animales[s] })}</button>`}`, 2, "lista");
  A.querySelectorAll(".gan .cara,.hogar .cara").forEach(k => chichon(k, 0));
}
A.addEventListener("click", async e => {
  const x = e.target.closest("button"); if (!x) return; const d = x.dataset;
  if (d.l) { lang = d.l; document.documentElement.lang = lang; A.dataset.i === "" ? casa() : "nf".includes(A.dataset.i) ? casa() : A.dataset.i === "r" ? retratoDe() : G.vistos.length ? juega(+A.dataset.i) : entrada(); } else if (d.j) juega(+d.j); else if (d.s) { secreto(+d.s, true); $(".ab .bts").innerHTML = `<button class="go" data-libre="${d.s}">${U().probar}</button><button class="seg" data-casa>${U().todos}</button>`; } else if ("foto" in d) mandaFoto(); else if ("noche" in d) N.noche(); else if ("final" in d) F.final(); else if ("album" in d) F.album(); else if ("mandafoto" in d) F.manda(); else if ("presos" in d) F.presos(ORDEN, () => N.L().porque); else if ("son" in d) { G.mudo = !G.mudo; guarda(); Son.silencio(G.mudo); if (!G.mudo) Son.papel(); x.outerHTML = lenguas().match(/<button class="son".*?<\/button>/s)[0]; } else if ("cierra" in d) x.closest(".lamina").remove(); else if (d.rival) torre({ n: +d.rival }); else if ("torre" in d) torre(); else if ("lee" in d) juega(lector(), "hoy"); else if ("yo" in d) retratoDe(); else if (d.libre) juega(+d.libre, true); else if ("casa" in d) casa();
  else if (d.reta || d.manda || d.dicho) {
    const y = d.dicho && G.yo[d.dicho], s = y ? pon(I().manda, { x: dicho(y), a: T().animales[y.i] }) : d.manda ? pon(D().treta, { n: d.manda }) : T().t[d.reta].reta;
    if (navigator.share) try { return await navigator.share({ text: s }); } catch (e) { if (e.name === "AbortError") return; }
    // Sin menú de compartir: se copia; si tampoco deja, el texto queda a la vista.
    let ok = true; try { await navigator.clipboard.writeText(s); } catch { ok = false; } $(".aviso")?.remove(); A.insertAdjacentHTML("beforeend", `<div class="aviso">${ok ? `<b>${U().copiado}</b>` : ""}<p></p></div>`); $(".aviso p").textContent = s; const v = $(".aviso"); setTimeout(() => v.remove(), 4500);
  }
});
Son.silencio(!!G.mudo); document.documentElement.lang = lang; G.vistos.length ? N.toca() ? N.manana() : casa() : entrada();
// Si la app quedó abierta desde ayer, al volver a verla también amanece.
document.addEventListener("visibilitychange", () => { if (!document.hidden && !G.dias.includes(hoy()) && G.vistos.length) location.reload(); });
if (q.has("prueba")) Object.assign(window, { __juega: juega, __G: G, __casa: casa, __secreto: secreto, __pelea: pelea, __torre: torre, __noche: N, __foto: F });
