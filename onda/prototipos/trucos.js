// Doce trucos, uno por animal, cada uno con un principio distinto. Ninguno espía: la explicación que da el juego es la verdadera.
// Cada truco devuelve "gana" si la persona le ganó al animal sin tener que explicar el truco.
import { cara, patas } from "./cara.js"; import * as Son from "./sfx.js"; import { azar, revuelve, $ } from "./escena.js"; import { fig, carta, sobre, NOMBRES, TINTA } from "./figuras.js"; import { cham } from "./cham.js"; import { COSAS } from "./txt-cosas.js";
const rango = (a, b) => Array.from({ length: b - a }, (_, i) => a + i), memo = {};

/* 2 tigre: seis cartas; vuelven cinco, todas distintas. Uno solo se acuerda de la suya. */
async function tigre(E, t) {
  const F = ["flor", "luna", "pez", "hoja"], nums = revuelve(rango(1, 13)), A6 = nums.slice(0, 6).map((n, i) => [n, F[i % 4], (i + 1) % 4]), B5 = nums.slice(6, 11).map((n, i) => [n, F[(i + 2) % 4], i % 4]);
  memo.tigre = [A6, B5]; const mesa = (l, c = "") => E.z.innerHTML = `${patas(2)}<div class="cartas ${c}">${l.map(x => `<span class="vol"><i></i>${carta(x)}</span>`).join("")}</div>`;
  E.z.classList.add("tela"); mesa(A6); E.di(t.a); await E.botones([t.ya]); E.di(t.b); E.pose("asusta"); await E.espera(1700); E.di(t.c); E.pose("pillo"); E.z.querySelector(".cartas").classList.add("tapa2"); Son.papel(); await E.espera(900); await E.redoble();
  mesa(B5, "tapa2"); await E.espera(60); E.z.querySelector(".cartas").classList.remove("tapa2"); Son.papel(); E.pose("pillo"); E.di(t.d); await E.espera(1500);
  if (await E.botones([t.noesta, t.siesta])) { E.pose("asusta"); E.di(t.mentira); await E.espera(1800); }
}
/* 6 caballo: tablero de tres por tres. Cada paso cambia de color, así que el número de pasos dice en qué color está. */
const lados = i => [i % 3 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1, i - 3, i + 3].filter(x => x >= 0 && x < 9);
// Arma una ruta nueva cada vez: solo apaga faroles donde es imposible estar, y siempre deja por dónde moverse.
export function ruta() {
  for (;;) {
    const vivos = new Set(rango(0, 9)), plan = []; let en = new Set([0, 2, 4, 6, 8]);
    for (let k = 0; k < 3 && vivos.size > 1; k++) {
      const n = azar(k ? [2, 3, 3, 4, 5] : [3, 4, 5]); for (let j = 0; j < n; j++) en = new Set([...en].flatMap(i => lados(i).filter(x => vivos.has(x))));
      const sobra = revuelve([...vivos].filter(x => !en.has(x))); if (en.size === 1) { plan.push([n, sobra]); return plan; }
      const quita = []; for (const x of sobra) { if (quita.length === [3, 3, 9][k]) break; const resto = [...vivos].filter(y => y !== x), v = new Set([resto[0]]); for (let c = 0; c < 9; c++) [...v].forEach(i => lados(i).forEach(y => resto.includes(y) && v.add(y))); if (v.size === resto.length) { vivos.delete(x); quita.push(x); } } if (!quita.length) break; plan.push([n, quita]);
    }
  }
}
async function caballo(E, t) {
  const apagados = new Set(), pinta = () => { E.z.innerHTML = `<div class="patio">${rango(0, 9).map(i => `<span class="${i % 2 ? "az" : "ro"}${apagados.has(i) ? " ap" : ""}"><i></i></span>`).join("")}</div>`; }, plan = ruta(); pinta(); E.ab.classList.add("fija"); E.a.classList.add("quieta");
  E.di(t.a); await E.botones([t.ya]);
  for (const [k, [n, quita]] of plan.entries()) {
    E.di((k ? t.mas : t.pasos).replace("{n}", n)); E.pose("duerme"); await E.botones([t.listo]); E.di(t.piensa); E.pose("pillo"); E.gira(azar([-1, 1])); await E.espera(900); E.gira(0);
    for (const q of quita) { apagados.add(q); pinta(); Son.aire(); await E.espera(420); } if (k < plan.length - 1) { E.di(azar(t.no)); await E.espera(1200); }
  }
  await E.redoble(); E.z.querySelector(".patio span:not(.ap)").classList.add("aqui"); E.pose("pillo rie"); Son.triunfo(true); E.di(t.fin); await E.espera(1500);
}
/* 5 serpiente: tres papeles escritos antes de cada respuesta. Va una atrás: el primero ya decía la carta, porque las tres son la misma. */
async function serpiente(E, t, G, X, S) {
  const n = S.serpiente.length, qs = [1, 2].map(() => G.duda = ((G.duda ?? -1) + 1) % n), naipe = [azar(rango(1, 10)), azar(NOMBRES), azar(rango(0, 4))], dio = [];
  E.z.className = "z tela"; E.z.innerHTML = `<div class="tres">${[0, 1, 2].map(() => sobre("")).join("")}</div><div class="hoja"></div>`; const so = E.z.querySelectorAll(".sobre"), hoja = E.z.querySelector(".hoja");
  const escribe = async k => { hoja.innerHTML = ""; E.di(t.escribe[k]); E.pose("pillo"); E.gira(.4); await E.espera(900); so[k].classList.add("llega"); Son.papel(); E.gira(0); await E.espera(700); };
  E.di(t.a); await E.espera(2600);
  for (const [k, q] of qs.entries()) { await escribe(k); E.pose(""); E.di(S.serpiente[q][0]); hoja.innerHTML = `<div class="frases cuatro2">${S.serpiente[q][1].map((x, i) => `<button data-f="${i}">${x[0]}</button>`).join("")}</div>`; const x = await E.toca(hoja, "button"); x.classList.add("el"); dio.push(+x.dataset.f); await E.espera(650); }
  await escribe(2); E.pose(""); E.di(t.carta); hoja.innerHTML = `<div class="naipes">${[0, 1, 2].map(() => `<button class="naipe"></button>`).join("")}</div>`; const y = await E.toca(hoja, "button"); y.classList.add("ve"); y.innerHTML = carta(naipe); hoja.querySelectorAll("button").forEach(b => (b.disabled = true)); await E.espera(1100);
  memo.serpiente = naipe; E.di(t.d); await E.botones([t.abrir]); await E.redoble(); $("#e").classList.add("media"); E.z.innerHTML = `<div class="hojas"></div>`; const h = E.z.firstChild;
  for (const [k, q] of qs.entries()) { h.insertAdjacentHTML("beforeend", `<p><small>${S.serpiente[q][0]}</small><b>${S.serpiente[q][1][dio[k]][0]}</b></p>`); Son.papel(); E.pose("pillo"); await E.espera(1100); }
  h.insertAdjacentHTML("beforeend", `<p class="fg"><small>${t.tucarta}</small>${carta(naipe)}</p>`); E.pose("pillo rie"); Son.triunfo(true); E.di(t.fin); await E.botones([S.sigue]); $("#e").classList.remove("media"); return qs.map((q, k) => ({ i: 5, q, p: dio[k] }));
}
/* 1 buey: dieciocho palabras en tres faroles; cada respuesta deja 6, 2 y 1. */
async function buey(E, t, G, X) {
  const orden = revuelve(COSAS), dentro = [0, 1, 2].map(() => revuelve([0, 1, 2])), donde = orden.map((k, i) => { const a = Math.floor(i / 6), b = i % 3; return { k, en: [a, b, (Math.floor(i % 6 / 3) + a + b) % 3].map((v, r) => dentro[r][v]) }; }), dio = [];
  E.di(t.a);
  while (dio.length < 3) {
    E.z.className = "z tela alta"; E.z.innerHTML = `${patas(1)}<div class="fas">${revuelve(donde).reduce((l, x) => (l[x.en[dio.length]].push(x.k), l), [[], [], []]).map((l, i) => `<button class="fa f${i}" data-f="${i}"><i></i>${l.map(k => `<span>${X[k][0]}</span>`).join("")}<i></i></button>`).join("")}</div>`;
    const x = await E.toca(E.z, ".fa"); x.classList.add("va"); dio.push(+x.dataset.f); E.gira((+x.dataset.f - 1) * .5); await E.espera(380); E.gira(0); if (dio.length < 3) E.di(t.otra[dio.length - 1]);
  }
  E.z.className = "z"; E.z.innerHTML = ""; E.di(t.b); await E.redoble(); const k = donde.find(d => d.en.every((v, r) => v === dio[r]))?.k; if (!k) { E.pose("asusta"); E.di(t.trampa); await E.espera(2200); return buey(E, t, G, X); }
  E.pose("pillo rie"); Son.triunfo(true); E.di(t.fin); E.grande(X[k][0]); await E.espera(1800);
  const v = G.dichas[k] = (G.dichas[k] || 0) + 1, [, uno, si, no, cuatro, cinco] = X[k]; E.z.innerHTML = `<div class="papel"><p>${[uno, cinco, cuatro][(v - 1) % 3]}</p></div>`; $(".gran").classList.add("arr"); E.di("");
  const r = await E.botones([t.si, t.no], "dos"); if (!r) { const y = { i: 1, k, v: [1, 5, 4][(v - 1) % 3] }; G.yo = [y, ...G.yo.filter(z => z.k !== k || z.v !== y.v)]; } E.pose(r ? "asusta" : "pillo rie"); if (v % 3 === 1) { E.z.innerHTML = `<div class="papel"><p>${r ? no : si}</p></div>`; await E.espera(2600); } $(".gran")?.remove();
}
/* 0 rata: mientras la persona lee sobre sus mentiritas, le va quitando cosas de la pantalla. Hallarlas todas ya es ganarle. */
async function rata(E, t, G, X, S) {
  const u = G.mienten ??= [], lista = () => { let l = rango(0, 12).filter(n => !u.includes(n)); if (l.length < 4) { u.length = 0; l = rango(0, 12); } l = revuelve(l).slice(0, 4); return l; };
  const cosas = revuelve([".fondo circle", ".nubes", ".arriba b", ".arriba span"]).slice(0, 3).map(s => $(s)), roba = async x => { await E.espera(1300); E.gira(azar([-1, 1])); await E.espera(180); x.classList.add("robado"); await E.espera(420); E.gira(0); };
  E.pose("pillo");
  for (const [k, cosa] of cosas.entries()) {
    E.z.className = "z tela"; E.di(k ? t.otra[k - 1] : t.a); E.z.innerHTML = `<div class="frases cuatro2">${lista().map(n => `<button data-p="${n}">${S.rata[n][0]}</button>`).join("")}</div>`; const x = await E.toca(E.z, "button"), p = +x.dataset.p; u.push(p); x.classList.add("el"); await E.espera(350);
    E.z.className = "z"; E.di(""); E.z.innerHTML = `<div class="papel dicho"><small>${S.cita(S.rata[p][0])}</small><p>${S.rata[p][1]}</p></div>`; const r = roba(cosa); if (!await E.botones([S.si, S.no], "dos")) G.yo = [{ i: 0, p }, ...G.yo.filter(y => y.i || y.p !== p)].slice(0, 60); await r;
  }
  E.z.innerHTML = ""; E.di(t.d); E.pose("pillo rie"); await E.espera(1900); E.pose("td"); E.di(t.e); E.z.innerHTML = `<div class="papel guia2"><p>${t.guia}</p></div>`;
  let halla = 0, mal = 0; const quedan = () => cosas.filter(c => c.classList.contains("robado")), cerca = (e, c) => [...(c.matches("g") ? c.children : [c])].some(n => { const r = n.getBoundingClientRect(); return e.clientX > r.left - 16 && e.clientX < r.right + 16 && e.clientY > r.top - 16 && e.clientY < r.bottom + 16; });
  E.ab.innerHTML = `<div class="bts"><button class="seg" data-rindo>${t.rindo}</button></div>`;
  while (quedan().length) {
    const e = await new Promise(ok => { const f = e => { if (e.target.closest("[data-casa]")) return; E.a.removeEventListener("click", f); ok(e); }; E.a.addEventListener("click", f); }).then(e => E.espera(0).then(() => e));
    if (e.target.closest("[data-rindo]")) { E.ab.innerHTML = ""; E.pose("pillo rie"); Son.burla(); E.di(t.era); for (const c of quedan()) { c.classList.remove("robado", "pista0"); c.classList.add("vuelve"); Son.aire(); await E.espera(800); } await E.espera(900); E.z.innerHTML = ""; return; }
    const c = quedan().find(c => cerca(e, c)); if (c) { c.classList.remove("robado", "pista0"); c.classList.add("vuelve"); E.di(t.halla[halla++]); await E.golpe(); E.pose(halla < 3 ? "asusta" : "td"); } else { E.di(azar(t.nada)); Son.papel(); if (++mal > 1) quedan()[0].classList.add("pista0"); }
  }
  E.ab.innerHTML = E.z.innerHTML = ""; await E.espera(900); return "pillada";
}
/* 3 conejo: el cielo cambia de color tan despacio que casi nadie lo nota. */
async function conejo(E, t) {
  E.di(t.a); await E.botones([t.dale]); const s = E.lento ? 9 : 17; E.a.style.transition = `background ${s}s linear`; E.a.style.setProperty("--bg", "#7A45B8"); E.a.style.setProperty("--ce", "#4F2A80");
  for (const [i, x] of t.habla.entries()) { E.di(x); E.pose(["td", "asusta", "ti", "pillo"][i]); E.gira([0, -1, 1, 0][i]); await E.espera(s * 1000 / t.habla.length); }
  E.gira(0); E.di(t.b); const l = revuelve(rango(0, 4)), r = l[await E.botones(l.map(i => t.que[i]), "cuatrob")];
  if (r === 0) { E.pose("asusta"); E.di(t.visto); await E.espera(1500); return "gana"; } E.pose("pillo rie"); Son.burla(); E.di(t.fin); E.a.style.transition = "none"; for (let i = 0; i < 5; i++) { E.a.style.setProperty("--bg", i % 2 ? "#7A45B8" : "#E5437A"); await E.espera(420); }
}
/* 11 cerdo: todo número menos sus dos cifras es múltiplo de nueve, y esos llevan el mismo dibujo. */
async function cerdo(E, t) {
  const [meta, comun, ...otros] = revuelve(NOMBRES), color = Object.fromEntries(NOMBRES.map((n, i) => [n, TINTA[i % 4]])), relleno = revuelve([...Array(9).fill(comun), meta, meta, ...rango(0, 25).map(i => otros[i % otros.length])]);
  E.di(t.a); await E.botones([t.ya]); E.di(t.b); await E.botones([t.ya]); E.di(t.c); E.z.innerHTML = `<div class="tabla">${rango(1, 41).map(n => { const f = n % 9 ? relleno.pop() : meta; return `<span class="${n % 9 ? "" : "nueve"}"><b>${n}</b>${fig(f, color[f])}</span>`; }).join("")}</div>`; $("#e").classList.add("chica", "media");
  await E.botones([t.visto]); memo.tabla = E.z.innerHTML; E.z.innerHTML = ""; $("#e").classList.remove("chica", "media"); E.di(t.d); await E.redoble(); E.pose("pillo rie"); Son.triunfo(true); E.di(t.fin); E.z.innerHTML = `<div class="premio">${fig(meta, color[meta])}</div>`; await E.espera(1700);
}
/* 10 perro: todos los caminos terminan juntándose, sin importar de qué piedra se salga. */
const camino = (v, i) => { const l = [i]; while (i + v[i] < v.length) l.push(i += v[i]); return l; };
async function perro(E, t) {
  let v, fin; do { v = rango(0, 30).map(() => azar([1, 2, 2, 3, 3, 4, 4, 5])); fin = camino(v, 0).at(-1); } while (fin > 28 || rango(1, 6).some(i => camino(v, i).at(-1) !== fin)); memo.perro = v;
  E.z.innerHTML = `<div class="piedras">${v.map((n, i) => `<span class="${i < 6 ? "ini" : ""}">${n}</span>`).join("")}</div>`; const s = E.z.querySelectorAll("span");
  E.di(t.ej); await E.espera(1100); for (let j = azar(rango(0, 6)), k = 0; k < 4; k++) { s[j].classList.add("ej"); Son.tambor(false); await E.espera(620); for (let m = 1; k < 3 && m <= v[j]; m++) { s[j + m].classList.add("hue"); await E.espera(230); s[j + m].classList.remove("hue"); } s[j].classList.remove("ej"); j += v[j]; }
  E.di(t.a); await E.botones([t.ya]); E.di(t.b); await E.botones([t.listo]); E.di(t.c); E.pose("pillo"); for (let i = 0; i < 30; i += 3) { s[i].classList.add("hue"); await E.espera(90); s[i].classList.remove("hue"); } await E.redoble(); s[fin].classList.add("aqui"); E.pose("pillo rie"); Son.triunfo(true); E.di(t.fin); await E.espera(1600);
}
/* 4 dragón: tres perlas con la misma lectura, que le queda a casi cualquiera. La persona lo descubre cuando toca las que no debía. */
const PERLA = `<svg viewBox="0 0 80 80" aria-hidden="true"><path fill="#16181A" opacity=".25" d="M22 8H58L78 28V58L58 78H22L2 58V28Z"/><path fill="#F2F1EA" d="M22 2H58L78 22V54L58 74H22L2 54V22Z"/><path fill="var(--p)" d="M58 2L78 22V54L58 74H36L62 52V22Z"/><path fill="#fff" d="M18 20L30 10 38 14 24 30Z"/></svg>`;
async function dragon(E, t, G, X, S) {
  const l = S.dragon.lee, lee = l[G.perla = ((G.perla ?? -1) + 1) % l.length]; E.z.className = "z tela"; E.z.innerHTML = `<div class="perlas">${["#A9CDBD", "#F2A58C", "#E7C46A"].map(c => `<button style="--p:${c}">${PERLA}</button>`).join("")}</div><div class="hojas"></div>`; const caja = E.z.querySelector(".perlas"), h = E.z.querySelector(".hojas"), abre = async (b, ms) => { b.classList.add("vista"); b.disabled = true; h.innerHTML = ""; for (const x of lee) { h.insertAdjacentHTML("beforeend", `<p>${x}</p>`); Son.papel(); await E.espera(ms); } };
  E.di(t.a); const b = await E.toca(caja, "button"); caja.classList.add("quieto2"); b.classList.add("mia"); E.di(t.b); await E.redoble(); $("#e").classList.add("media"); E.pose("pillo"); await abre(b, 1500);
  E.di(t.c); const r = await E.botones(t.notas, "cuatrob"); E.di(t.dice[r]); E.pose(r > 1 ? "pillo rie" : r ? "pillo" : "asusta"); await E.espera(1900); h.innerHTML = ""; caja.classList.remove("quieto2"); caja.classList.add("tienta"); E.di(t.no); E.pose("");
  let toco = false; (async () => { for (const x of [t.no2, t.no3]) { await E.espera(4200); if (toco) return; E.di(x); E.pose(x === t.no3 ? "pillo" : ""); } })().catch(() => {});
  const c = await E.toca(caja, "button"); toco = true; caja.classList.remove("tienta"); E.di(t.ay); E.pose("asusta"); Son.burla(); await abre(c, 420); await E.golpe(); E.pose("asusta"); const d = caja.querySelector("button:not([disabled])"); caja.classList.add("tienta"); await E.toca(caja, "button"); caja.classList.remove("tienta"); await abre(d, 220); await E.golpe(); E.di(t.fin); E.pose("td"); await E.espera(1500); await E.golpe(); E.pose("td"); await E.espera(900); $("#e").classList.remove("media"); return "pillada";
}
/* 7 cabra: leer es automático; cuando la palabra contradice a la tinta, uno tarda más. */
async function cabra(E, t) {
  E.di(t.a); await E.botones([t.dale]); const color = ["#E8302A", "#1F7FC4", "#1B8A5A", "#F6B800"], pr = revuelve([0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1]), T = [[], []]; let mal = 0, ant = -1; $("#e").classList.add("chica", "gr"); E.di(t.b);
  E.z.innerHTML = `<div class="tinta"></div><div class="botes">${color.map((c, i) => `<button data-c="${i}" style="background:${c}" aria-label="${t.colores[i]}"></button>`).join("")}</div>`;
  for (const miente of pr) { const c = azar([0, 1, 2, 3].filter(x => x !== ant)), w = miente ? azar([0, 1, 2, 3].filter(x => x !== c)) : c; ant = c; E.z.querySelector(".tinta").innerHTML = `<b style="color:${color[c]}">${t.colores[w]}</b>`; const t0 = performance.now(), d = +(await E.toca(E.z.querySelector(".botes"), "button")).dataset.c, s = (performance.now() - t0) / 1000; T[miente].push(s); if (d !== c) { mal += miente; Son.burla(); } await E.espera(180); }
  const m = l => l.reduce((a, b) => a + b, 0) / l.length, [a, b] = T.map(m); E.z.innerHTML = ""; $("#e").classList.remove("chica", "gr"); await E.redoble(); E.z.innerHTML = `<p class="dato">${t.dato.replace("{a}", a.toFixed(1)).replace("{b}", b.toFixed(1))}${mal ? " " + t.mal.replace("{n}", mal) : ""}</p>`;
  if (b < a + .04 && !mal) { E.pose("asusta"); E.di(t.pierdo); await E.espera(1800); return "gana"; } E.pose("pillo rie"); Son.triunfo(true); E.di(t.fin); await E.espera(2000);
}
/* 9 gallo: el punto ciego del ojo. Se cumple a unos veinte centímetros. */
async function gallo(E, t) {
  E.di(t.a); await E.botones([t.ya]); $("#e").classList.add("nada"); E.z.innerHTML = `<div class="ciego"><b>+</b>${cara(9)}</div>`; E.di(t.b); let v = await E.botones([t.fue, t.sigue]); if (v) { E.di(t.ayuda); v = await E.botones([t.fue, t.sigue]); } $("#e").classList.remove("nada"); E.z.innerHTML = ""; E.pose(v ? "asusta" : "pillo rie"); Son.triunfo(!v); E.di(v ? t.nada : t.fin); await E.espera(v ? 2200 : 1700); if (v) return "fallo";
}
export const TRUCO = [rata, buey, tigre, conejo, dragon, serpiente, caballo, cabra, async (E, t, G) => await cham(E, t, G) ? "gana" : null, gallo, perro, cerdo];

// La prueba: se ve en la mesa cómo se hizo, con lo que la persona acaba de jugar.
export const PRUEBA = {
  1: () => `<div class="orden gr3"><span>18</span><span>6</span><span>2</span><span class="on">1</span></div>`,
  2: () => memo.tigre ? `<div class="cartas mini">${memo.tigre[0].map(carta).join("")}</div><div class="cartas mini">${memo.tigre[1].map(carta).join("")}</div>` : "",
  5: () => memo.serpiente ? `<div class="naipes ver">${carta(memo.serpiente).repeat(3)}</div>` : "",
  6: () => `<div class="patio mini">${rango(0, 9).map(i => `<span class="${i % 2 ? "az" : "ro"}"><i></i></span>`).join("")}</div>`,
  10: () => { const v = memo.perro; if (!v) return ""; const u = rango(0, 6).map(i => new Set(camino(v, i))); return `<div class="piedras mini">${v.map((n, i) => `<span class="${u.every(x => x.has(i)) ? "aqui" : u.some(x => x.has(i)) ? "ini" : ""}">${n}</span>`).join("")}</div>`; },
  11: () => memo.tabla ? memo.tabla.replace('class="tabla"', 'class="tabla ver"') : "",
};
