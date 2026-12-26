import { cara, patas } from "./cara.js"; import * as Son from "./sfx.js"; import { A, $, azar, revuelve, FUERA, COL, vista, escena, fondo, chichon, vib } from "./escena.js"; import { TRUCO, PRUEBA } from "./trucos.js"; import { duelo, YO, mazoDe } from "./duelo.js"; import { pulso } from "./pulso.js"; import { meta } from "./manias.js"; import TD from "./txt-duelo.js"; import TI from "./txt-dichos.js"; import TT from "./txt-doce.js"; import TX from "./txt-cosas.js";
const q = new URLSearchParams(location.search), idioma = navigator.language.slice(0, 2); let lang = q.get("l") || (["ko", "en"].includes(idioma) ? idioma : "es");
const T = () => TT[lang], U = () => T().ui, D = () => TD[lang], I = () => TI[lang], pon = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
// El primer día hay seis animales; cada día que se abre la app llegan dos más.
const ORDEN = [1, 6, 8, 4, 0, 10, 11, 2, 5, 9, 3, 7], hoy = () => new Date().toLocaleDateString("sv");
let G = { h: [], dichas: {}, gan: [], dias: [], vistos: [], r: [], torre: {}, yo: [], leido: {} }; try { G = { ...G, ...JSON.parse(localStorage.getItem("doce")) }; } catch {}
const guarda = () => { try { localStorage.setItem("doce", JSON.stringify(G)); } catch {} }; if (!G.dias.includes(hoy())) G.dias.push(hoy()); guarda();
const abiertos = () => ORDEN.slice(0, q.has("todos") ? 12 : 4 + 2 * G.dias.length), siguiente = () => abiertos().find(i => !G.gan.includes(i));
const X = `<svg viewBox="0 0 40 40" aria-hidden="true"><path fill="currentColor" d="M4 8H16V20H4ZM22 8H34V20H22ZM4 26H16V38H4ZM22 26H34V38H22Z" transform="translate(1 -3)"/></svg>`, puntos = () => `<div class="arriba"><button class="casa" data-casa aria-label="${U().todos}">${X}</button><span>${T().animales[A.dataset.i]?.replace(/^(el|la|the) /, "") ?? ""}</span><b>${G.gan.length}/12</b></div>`;
const lenguas = () => `<div class="len">${[["es", "Español"], ["en", "English"], ["ko", "한국어"]].map(([l, n]) => `<button data-l="${l}" class="${l === lang ? "on" : ""}">${n}</button>`).join("")}</div>`;

/* Un truco: el animal engaña, la persona decide si ya sabe cómo o si lo quiere ver otra vez. */
async function juega(i, libre = false) {
  A.dataset.i = i; const E = escena(i, puntos()), t = T().t[i]; if (q.has("prueba")) window.__E = E;
  try {
    const r = await TRUCO[i](E, t, G, TX[lang]); if (!G.vistos.includes(i)) G.vistos.push(i); guarda(); 
    if (r === "fallo") { if (!libre && !G.gan.includes(i)) G.gan.push(i); guarda(); return secreto(i); }
    if ([0, 6, 10, 11].includes(i) && await E.botones([U().cabal, U().noera])) { E.pose("asusta"); E.di(U().cuenta); await E.espera(2300); return juega(i, libre); }
    if (r === "gana" && !libre && !G.gan.includes(i)) { E.di(U().gana); E.pose("asusta"); await E.espera(1300); if (i !== 8) await suelta(E, i); if (i === 8) return victoria(E, i); E.pose("pillo"); E.di(D().picado); await E.botones([D().dale]); return await pelea(i, true); }
    if (i !== 1 && i !== 8) await suelta(E, i); $(".ab").className = "ab";
    if (libre || G.gan.includes(i)) { if (libre === "hoy") return retratoDe(); return await E.botones([U().otra, U().todos]) ? casa() : juega(i, libre); }
    if (G.gan.length < 2) await cobra(E, i); else { E.pose("pillo"); E.di(azar(D().otra)); } if (await E.botones([D().pelear, D().verotra])) { return juega(i); }
    await pelea(i);
  } catch (e) { if (e !== FUERA) throw e; }
}
// La frase que se queda: el animal dice algo de la persona, no del truco. Si le atinó, pasa a su retrato.
const apunta = x => { G.yo = [x, ...G.yo.filter(y => dicho(y) !== dicho(x))].slice(0, 60); guarda(); }, dicho = x => x.k ? TX[lang][x.k][x.v] : I().d[x.i][x.v];
async function suelta(E, i) {
  const v = G.leido[i] = ((G.leido[i] ?? -1) + 1) % 3; $(".gran")?.remove(); $("#e").className = "esc"; E.z.className = "z"; E.z.innerHTML = `<div class="papel dicho"><p>${I().d[i][v]}</p></div>`; E.di(""); E.pose("pillo"); Son.papel(); await E.espera(900);
  const no = await E.botones([T().t[1].si, T().t[1].no], "dos"); if (!no) apunta({ i, v }); E.z.innerHTML = ""; E.pose(no ? "asusta" : "pillo rie"); E.di(azar(no ? I().no : I().si)); await E.espera(1300);
}
/* El retrato: todas las verdades que la persona aceptó, para verse o para mandarlas. */
const lector = () => { const l = G.gan.filter(i => i !== 8), az = semilla(+hoy().replaceAll("-", "") * 7), s = l.map(i => [az(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]); return G.leyo === hoy() ? azar(l) : s[0] ?? 1; };
function retratoDe() {
  A.dataset.i = "r"; vista(`<div class="arriba"><button class="casa" data-casa aria-label="${U().todos}">${X}</button><span></span><b></b></div><h1>${I().retrato}</h1><p class="sub">${G.yo.length ? I().toca : I().vacio}</p><div class="dichos">${G.yo.map((x, k) => `<button data-dicho="${k}" style="background:${COL[x.i][0]}">${cara(x.i, "pillo")}<span>${dicho(x)}</span></button>`).join("")}</div><button class="go" data-lee>${I().otra}</button>`, 2, "lista");
}
// Adivinó, así que se cobra la apuesta: un martillazo. De ahí nacen las ganas de pelear.
async function cobra(E, i) {
  $(".gran")?.remove(); $("#e .mazo")?.remove(); E.a.classList.remove("quieta"); E.ab.className = "ab"; $("#e").className = "esc"; E.a.classList.add("duelo", "intro", "cobra"); E.z.className = "z ring"; E.z.innerHTML = `${patas(i)}<div class="yo">${YO}<b></b></div>`; E.a.insertAdjacentHTML("beforeend", mazoDe(i)); const mz = $(".suyo"), yo = $(".yo");
  E.di(azar(D().cobro)); E.pose("pillo"); await E.espera(1000); mz.style.setProperty("--l", 0); mz.classList.add("cae"); Son.aire(); await E.espera(130); Son.pio(); vib([60, 30, 60]); E.pose("pillo rie"); yo.classList.add("dolor"); yo.querySelector("b").innerHTML = "<i></i>"; E.a.classList.add("sacude"); await E.espera(750); E.di(G.gan.length ? azar(D().otra) : D().reta);
}
// Pelear por el secreto: quien gana el duelo se entera de cómo se hizo.
const anota = r => { G.r = [...G.r, ...r.h.map(x => ({ d: x.d, g: x.g, m: x.mio ? 1 : 0, t: x.ms && Math.round(x.ms) }))].slice(-120); guarda(); };
async function pelea(i, gano) {
  A.dataset.i = i; const E = escena(i, puntos()); if (q.has("prueba")) window.__E = E;
  try {
    await E.espera(500); const r = await duelo(E, i, { ...D(), pista: D().pistas[i] }, G); anota(r); if (q.has("prueba")) window.__r = r;
    if (r.gana) return victoria(E, i, gano);
    E.a.classList.add("tras"); E.pose("pillo rie"); E.di(D().pistas[i][r.fase]); if (await E.botones([D().revancha, D().luego])) casa(); else pelea(i, gano);
  } catch (e) { pulso.para(); if (e !== FUERA) throw e; }
}
async function victoria(E, i, gano) {
  if (!G.gan.includes(i)) G.gan.push(i); guarda(); E.a.classList.add("tras"); E.di(""); E.a.insertAdjacentHTML("beforeend", `<div class="papeles">${Array.from({ length: 46 }, () => `<i style="left:${Math.random() * 100}%;background:${azar(["#E8302A", "#F6C445", "#fff", "#69B7F2", "#E5437A", "#1F9E8F"])}"></i>`).join("")}</div><b class="gano">${D().ganaste}</b>`);
  $(".papeles").childNodes.forEach(p => p.animate([{ transform: "none" }, { transform: `translate(${Math.random() * 120 - 60}px, 105vh) rotate(${Math.random() * 900}deg)` }], { duration: 1300 + Math.random() * 1300, delay: Math.random() * 500, fill: "forwards", easing: "cubic-bezier(.3,.1,.7,1)" }));
  E.pose("golpe rie"); Son.triunfo(true); await E.espera(1500); E.di(azar(D().gane)); await E.espera(1300); secreto(i, false, gano);
}
/* Los doce de hoy: todos los animales, en un orden que cambia cada día, hasta el tercer golpe. */
const semilla = s => () => (s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0, (s >>> 0) / 4294967296);
const filaHoy = (vez = 0) => { const az = semilla(+hoy().replaceAll("-", "") + vez * 977); const l = ORDEN.map(i => [az(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]), p = l.find(i => G.gan.includes(i) && i !== 8) ?? 1; return [p, ...l.filter(i => i !== p)]; };
async function torre() {
  A.dataset.i = "t"; const vez = G.torre.dia === hoy() ? G.torre.vez ?? 0 : 0, fila = filaHoy(vez); let n = 0, vidas = 3, h = [], ult = fila[0], fase = 0, doble = 0, por = 2;
  try {
    for (let k = 0; vidas > 0; k++) {
      const i = ult = fila[k % fila.length], E = escena(i, `<div class="arriba"><button class="casa" data-casa aria-label="${U().todos}">${X}</button><span>${doble > k ? "×" + por : ""}</span><b class="cuantos">${n}</b></div>`); await E.espera(450); fase = Math.min(2, Math.floor(k / 3) + (G.gan.includes(i) && k ? 1 : 0)); const x2 = doble > k ? por : 1;
      const base = n, r = await duelo(E, i, { ...D(), pista: D().pistas[i] }, G, { sigue: k > 0, meta: 2, vidas, tope: 3, fase, mas: Math.min(140, k * 9), cada: x => { n = base + x.ch * x2; $(".cuantos").textContent = n; } }); vidas = r.vidas; anota(r); h.push(...r.h); if (q.has("prueba")) window.__n = n;
      // Cada tres animales se elige: aire o más chinchones.
      if (vidas > 0 && k % 3 === 2) { E.a.classList.add("tras"); E.pose("golpe"); E.di(D().elige); const r3 = await E.botones(vidas < 3 ? [D().aire, D().puntos] : [D().puntos, D().triple]); if (vidas < 3 && !r3) vidas++; else { por = vidas === 3 && r3 ? 3 : 2; if (por === 3) vidas = 2; doble = k + 4; } }
    }
    const hy = hoy(), t = G.torre, rec = n > (t.mejor ?? 0); G.torre = { dia: hy, vez: vez + 1, hoy: Math.max(n, t.dia === hy ? t.hoy : 0), mejor: Math.max(n, t.mejor ?? 0) }; guarda(); if (rec) Son.triunfo(true);
    const i = ult, f = retrato(h); vista(`${fondo(i)}${puntos()}<div class="esc corta" id="e">${cara(i, "pillo")}</div><div class="papel secreto fin"><small>${rec ? D().trec : D().tdice}</small><strong>${pon(D().tfin, { n })}</strong><p>${pon(D().saco, { x: T().animales[i] })}</p><p class="avisa">${D().pistas[i][fase]}</p>${f.slice(0, 1).map(x => `<p>${x}</p>`).join("")}<em>${pon(D().tmarca, { h: G.torre.hoy, m: G.torre.mejor })}</em></div><div class="ab"><div class="bts"><button class="go" data-torre>${D().revancha}</button><button class="seg" data-manda="${n}" data-f="${f[0]}">${D().tmanda}</button></div></div>`, i);
  } catch (e) { pulso.para(); if (e !== FUERA) throw e; }
}
// Lo que se vio de verdad en la partida: cuentas, no adivinanzas.
function retrato(h) {
  const l = [], t = h.filter(x => x.ms > 0 && x.d).map(x => x.ms).sort((a, b) => a - b), g = h.filter(x => !x.mio && !x.g && x.d), z = g.filter(x => x.d < 0).length, an = h.filter(x => x.mal).length;
  let a = 0, b = 0; h.forEach((x, k) => { const y = h[k - 1]; if (y && !y.g && y.d && x.d) { b++; if (y.d !== x.d) a++; } });
  if (t.length > 2) { const m = t[t.length >> 1]; l.push(pon(D().rapido, { n: lang === "ko" ? (m / 1000).toFixed(2) : Math.round(m) })); }
  if (b > 1 && a / b >= .6) l.push(pon(D().cambialado, { a, b })); else if (b > 1 && a / b <= .4) l.push(pon(D().terco, { a: b - a, b }));
  if (g.length > 1 && z !== g.length - z) l.push(pon(z * 2 > g.length ? D().pega_i : D().pega_d, { a: Math.max(z, g.length - z), b: g.length }));
  l.push(an ? pon(D().antes_, { a: an }) : D().sereno); return l.slice(0, 3);
}
/* La primera vez: el buey hace la apuesta y enseña lo que cuesta perderla. */
async function entrada() {
  A.dataset.i = 1; const E = escena(1, lenguas()); if (q.has("prueba")) window.__E = E; const d = D();
  try {
    E.a.insertAdjacentHTML("beforeend", `<h1 class="nombre">Doce Animales</h1>`); E.a.classList.add("duelo", "intro"); E.z.className = "z ring"; E.z.innerHTML = `${patas(1)}<div class="yo">${YO}<b></b></div>`; $("#e .mazo").remove(); E.a.insertAdjacentHTML("beforeend", mazoDe(1)); const mz = $(".suyo"), yo = $(".yo");
    const boton = E.botones([d.aver]); (async () => { await E.espera(700); E.di(d.leo); E.pose("pillo"); await E.espera(1300); E.di(d.siacierto); E.pose("late"); await E.espera(1100); mz.style.setProperty("--l", 0); mz.classList.add("cae"); Son.aire(); await E.espera(130); Son.pio(); E.di(d.toma1); E.pose("pillo rie"); yo.classList.add("dolor"); yo.querySelector("b").innerHTML = "<i></i>"; E.a.classList.add("sacude"); })().catch(e => { if (e !== FUERA) throw e; });
    await boton; juega(1);
  } catch (e) { if (e !== FUERA) throw e; }
}
function secreto(i, mago, gano) {
  const s = siguiente(), t = T().t[i], tor = G.gan.length > 1 && !mago; vista(`${fondo(i)}${puntos()}<div class="esc corta" id="e">${cara(i, "golpe")}</div><div class="papel secreto"><small>${mago ? U().hacelo : U().secreto}</small><p>${mago ? t.hacelo : gano && t.ganaste || t.secreto}</p>${mago ? "" : PRUEBA[i]?.() ?? ""}</div><div class="ab"><div class="bts"><button class="go" ${s === undefined ? "data-casa" : `data-j="${s}"`}>${s === undefined ? U().todos : pon(U().sigue, { x: T().animales[s] })}</button>${tor ? `<button class="seg" data-torre>${D().torre}</button>` : `<button class="seg" data-reta="${i}">${U().mandar}</button>`}</div></div>`, i);
  for (let n = 0; n < (mago ? 3 : meta(i)); n++) chichon($(".cara"), n);
}
function casa() {
  const ab = abiertos(), n = G.gan.length, s = siguiente(); A.dataset.i = "";
  vista(`${lenguas()}<h1>${U().casa}</h1>${n > 0 ? `<div class="dia"><button class="torre" data-torre><b>${D().torre}</b><span>${G.torre.mejor ? pon(D().tmarca, { h: G.torre.dia === hoy() ? G.torre.hoy : 0, m: G.torre.mejor }) : pon(D().hoy, { x: T().animales[filaHoy()[0]] })}</span></button>${G.gan.includes(1) ? `<button class="torre lee" data-${G.yo.length ? "yo" : "lee"}><b>${I().retrato}</b><span>${G.yo.length ? pon(I().van, { n: G.yo.length }) : I().vacio}</span></button>` : ""}</div>` : `<p class="sub">${U().sub}</p>`}<div class="doce">${ORDEN.map(i => { const ok = ab.includes(i), g = G.gan.includes(i); return `<button ${ok ? `data-${g ? "s" : "j"}="${i}"` : "disabled"} class="${ok ? g ? "gan" : i === s ? "sig" : "" : "no"}" style="background:${ok ? COL[i][0] : "#ffffff14"}" aria-label="${T().animales[i]}">${cara(i, g ? "golpe" : "")}<em>${T().animales[i].replace(/^(el|la|the) /, "")}</em>${ok ? "" : `<b>${ORDEN.indexOf(i) < ab.length + 2 ? U().manana : U().pronto}</b>`}</button>`; }).join("")}</div>${s === undefined ? `<p class="sub">${n === 12 ? U().fin : U().hoy}</p>` : `<button class="go" data-j="${s}">${pon(U().sigue, { x: T().animales[s] })}</button>`}`, 2, "lista");
  A.querySelectorAll(".gan .cara").forEach(k => chichon(k, 0));
}
A.addEventListener("click", async e => {
  const x = e.target.closest("button"); if (!x) return; const d = x.dataset;
  if (d.l) { lang = d.l; document.documentElement.lang = lang; A.dataset.i === "" ? casa() : A.dataset.i === "r" ? retratoDe() : G.vistos.length ? juega(+A.dataset.i) : entrada(); } else if (d.j) juega(+d.j); else if (d.s) { secreto(+d.s, true); $(".ab .bts").innerHTML = `<button class="go" data-libre="${d.s}">${U().probar}</button><button class="seg" data-casa>${U().todos}</button>`; } else if ("torre" in d) torre(); else if ("lee" in d) { const i = lector(); G.leyo = hoy(); guarda(); juega(i, "hoy"); } else if ("yo" in d) retratoDe(); else if (d.libre) juega(+d.libre, true); else if ("casa" in d) casa();
  else if (d.reta || d.manda || d.dicho) { if (d.dicho) { const y = G.yo[d.dicho], s = pon(I().manda, { x: dicho(y), a: T().animales[y.i] }); if (navigator.share) try { return await navigator.share({ text: s }); } catch (e) { if (e.name === "AbortError") return; } try { await navigator.clipboard.writeText(s); x.lastChild.textContent = U().copiado; } catch { x.lastChild.textContent = s; } return; }
    const s = d.manda ? pon(D().treta, { n: d.manda, f: d.f }) : T().t[d.reta].reta; let listo = false;
    if (navigator.share) try { await navigator.share({ text: s }); listo = true; } catch (e) { listo = e.name === "AbortError"; }
    // Sin menú de compartir: se copia; si tampoco deja, el texto queda a la vista en el botón
    if (!listo) { try { await navigator.clipboard.writeText(s); x.textContent = U().copiado; } catch { x.textContent = s; } } }
});
document.documentElement.lang = lang; G.vistos.length ? casa() : entrada();
if (q.has("prueba")) Object.assign(window, { __juega: juega, __G: G, __casa: casa, __secreto: secreto, __pelea: pelea, __torre: torre });
