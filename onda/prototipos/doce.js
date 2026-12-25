import { cara } from "./cara.js"; import * as Son from "./sfx.js"; import { A, $, azar, revuelve, FUERA, COL, vista, escena, fondo, chichon } from "./escena.js"; import { TRUCO, PRUEBA } from "./trucos.js"; import TT from "./txt-doce.js"; import TX from "./txt-cosas.js";
const q = new URLSearchParams(location.search), idioma = navigator.language.slice(0, 2); let lang = q.get("l") || (["ko", "en"].includes(idioma) ? idioma : "es");
const T = () => TT[lang], U = () => T().ui, pon = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
// El primer día hay seis animales; cada día que se abre la app llegan dos más.
const ORDEN = [2, 6, 1, 3, 5, 8, 4, 0, 7, 9, 10, 11], hoy = () => new Date().toLocaleDateString("sv");
let G = { h: [], dichas: {}, gan: [], dias: [], vistos: [] }; try { G = { ...G, ...JSON.parse(localStorage.getItem("doce")) }; } catch {}
const guarda = () => { try { localStorage.setItem("doce", JSON.stringify(G)); } catch {} }; if (!G.dias.includes(hoy())) G.dias.push(hoy()); guarda();
const abiertos = () => ORDEN.slice(0, q.has("todos") ? 12 : 4 + 2 * G.dias.length), siguiente = () => abiertos().find(i => !G.gan.includes(i));
const X = `<svg viewBox="0 0 40 40" aria-hidden="true"><path fill="currentColor" d="M4 8H16V20H4ZM22 8H34V20H22ZM4 26H16V38H4ZM22 26H34V38H22Z" transform="translate(1 -3)"/></svg>`, puntos = () => `<div class="arriba"><button class="casa" data-casa aria-label="${U().todos}">${X}</button><span>${T().animales[A.dataset.i]?.replace(/^(el|la|the) /, "") ?? ""}</span><b>${G.gan.length}/12</b></div>`;
const lenguas = () => `<div class="len">${[["es", "Español"], ["en", "English"], ["ko", "한국어"]].map(([l, n]) => `<button data-l="${l}" class="${l === lang ? "on" : ""}">${n}</button>`).join("")}</div>`;

/* Un truco: el animal engaña, la persona decide si ya sabe cómo o si lo quiere ver otra vez. */
async function juega(i, libre = false) {
  A.dataset.i = i; const nuevo = !G.vistos.length, E = escena(i, nuevo ? lenguas() : puntos()), t = T().t[i]; if (q.has("prueba")) window.__E = E;
  try {
    const r = await TRUCO[i](E, t, G, TX[lang]); if (!G.vistos.includes(i)) G.vistos.push(i); guarda(); $(".len")?.remove();
    if (r === "fallo") { if (!libre && !G.gan.includes(i)) G.gan.push(i); guarda(); return secreto(i); }
    if ([0, 6, 10, 11].includes(i) && await E.botones([U().cabal, U().noera])) { E.pose("asusta"); E.di(U().cuenta); await E.espera(2300); return juega(i, libre); }
    if (r === "gana" && !libre && !G.gan.includes(i)) { await E.espera(900); return descubre(E, i, U().gana, true); }
    if (libre || G.gan.includes(i)) return await E.botones([U().otra, U().todos]) ? casa() : juega(i, libre);
    if (await E.botones([U().descubri, U().otra])) { return juega(i); }
    await adivina(E, i);
  } catch (e) { if (e !== FUERA) throw e; }
}
async function adivina(E, i) {
  const t = T().t[i], l = revuelve([0, 1, 2]); E.z.innerHTML = ""; E.z.className = "z"; $(".gran")?.remove(); E.di(U().como); E.pose("pillo"); const r = l[await E.botones(l.map(k => t.como[k]), "tres")];
  if (r === 0) return descubre(E, i, U().bien);
  E.pose("pillo rie"); Son.burla(); E.di(azar(U().mal)); await E.espera(1100); E.z.innerHTML = `<div class="papel"><p>${t.pista}</p></div>`; await E.botones([U().otra]); juega(i);
}
/* Descubierto: un martillazo, el secreto y la prueba sobre la mesa. */
async function descubre(E, i, grito, gano) {
  E.z.innerHTML = ""; E.di(grito); await E.golpe(); await E.golpe(); Son.triunfo(true); if (!G.gan.includes(i)) G.gan.push(i); guarda(); await E.espera(500); secreto(i, false, gano);
}
function secreto(i, mago, gano) {
  const s = siguiente(), t = T().t[i]; vista(`${fondo(i)}${puntos()}<div class="esc corta" id="e">${cara(i, "golpe")}</div><div class="papel secreto"><small>${mago ? U().hacelo : U().secreto}</small><p>${mago ? t.hacelo : gano && t.ganaste || t.secreto}</p>${mago ? "" : PRUEBA[i]?.() ?? ""}</div><div class="ab"><div class="bts"><button class="go" ${s === undefined ? "data-casa" : `data-j="${s}"`}>${s === undefined ? U().todos : pon(U().sigue, { x: T().animales[s] })}</button><button class="seg" data-reta="${i}">${U().mandar}</button></div></div>`, i);
  for (let n = 0; n < 3; n++) chichon($(".cara"), n);
}
function casa() {
  const ab = abiertos(), n = G.gan.length, s = siguiente(); A.dataset.i = "";
  vista(`${lenguas()}<h1>${U().casa}</h1><p class="sub">${n ? pon(U().van, { n }) : U().sub}</p><div class="doce">${ORDEN.map(i => { const ok = ab.includes(i), g = G.gan.includes(i); return `<button ${ok ? `data-${g ? "s" : "j"}="${i}"` : "disabled"} class="${ok ? g ? "gan" : i === s ? "sig" : "" : "no"}" style="background:${ok ? COL[i][0] : "#ffffff14"}" aria-label="${T().animales[i]}">${cara(i, g ? "golpe" : "")}<em>${T().animales[i].replace(/^(el|la|the) /, "")}</em>${ok ? "" : `<b>${ORDEN.indexOf(i) < ab.length + 2 ? U().manana : U().pronto}</b>`}</button>`; }).join("")}</div>${s === undefined ? `<p class="sub">${n === 12 ? U().fin : U().hoy}</p>` : `<button class="go" data-j="${s}">${pon(U().sigue, { x: T().animales[s] })}</button>`}`, 2, "lista");
  A.querySelectorAll(".gan .cara").forEach(k => chichon(k, 0));
}
A.addEventListener("click", async e => {
  const x = e.target.closest("button"); if (!x) return; const d = x.dataset;
  if (d.l) { lang = d.l; document.documentElement.lang = lang; A.dataset.i === "" ? casa() : juega(+A.dataset.i); } else if (d.j) juega(+d.j); else if (d.s) { secreto(+d.s, true); $(".ab .bts").innerHTML = `<button class="go" data-libre="${d.s}">${U().probar}</button><button class="seg" data-casa>${U().todos}</button>`; } else if (d.libre) juega(+d.libre, true); else if ("casa" in d) casa();
  else if (d.reta) { const s = T().t[d.reta].reta; let listo = false;
    if (navigator.share) try { await navigator.share({ text: s }); listo = true; } catch (e) { listo = e.name === "AbortError"; }
    // Sin menú de compartir: se copia; si tampoco deja, el texto queda a la vista en el botón
    if (!listo) { try { await navigator.clipboard.writeText(s); x.textContent = U().copiado; } catch { x.textContent = s; } } }
});
document.documentElement.lang = lang; G.vistos.length ? casa() : juega(ORDEN[0]);
if (q.has("prueba")) Object.assign(window, { __juega: juega, __G: G, __casa: casa, __secreto: secreto });
