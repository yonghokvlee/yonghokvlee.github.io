// La fiesta de los revueltos. Una sola regla: se cambia una sílaba, se toca la puerta y sale quien diga el nombre.
// La primera sílaba trae la cabeza y la segunda el cuerpo. Todo el que sale es bienvenido; la fiesta empieza cuando llegan los que faltaban. Sin puntos, vidas ni reloj.
import { calla, ruido } from "./voz.js"; import { bicho, existe, mitad, sirve, CABEZAS, CUERPOS } from "./bichos.js"; import { marimba, toc, golpe, crujido } from "./marimba.js";
const espera = ms => new Promise(r => setTimeout(r, ms)), azar = l => l[Math.random() * l.length | 0];
const T = {
  es: { salir: "Salir", toque: "Toque la puerta", cambie: "Cambie una sílaba", libre: "¿Quién más viene?", falta: "Falta", foto: "Toque a sus invitados", otra: "Otra fiesta", sube: "Otra", p_foto: "Busque al que falta", p_sombra: "¿De quién es la sombra?", p_voz: "Escuche. ¿Quién falta?", p_lee: "Lea el nombre. ¿Quién es?", p_nombra: "¿Cómo me llamo?", p_frase: "Lea la frase. ¿Quién lo hace?", p_lista: "Lea la lista y tóquelos en orden", verdad: "Palabras de verdad", inventos: "Nombres inventados", nadie: "Aquí no vive nadie", lema: "Cambie una sílaba y vea quién sale.", empezar: "Empezar", letras: "Lecciones de letras", album: "Mis invitados", viene: "Pronto", leyo: "Usted leyó:" },
  en: { salir: "Exit", toque: "Knock on the door", cambie: "Change a syllable", libre: "Who else is coming?", falta: "Missing", foto: "Tap your guests", otra: "Another party", sube: "Another", p_foto: "Find who’s missing", p_sombra: "Whose shadow is it?", p_voz: "Listen. Who’s missing?", p_lee: "Read the name. Who is it?", p_nombra: "What’s my name?", p_frase: "Read the sentence. Who is doing it?", p_lista: "Read the list and tap them in order", verdad: "Real words", inventos: "Made-up names", nadie: "Nobody lives here", lema: "Read Spanish: change a syllable, see who comes out.", empezar: "Start", letras: "Letter lessons", album: "My guests", viene: "Soon", leyo: "You read:" },
  ko: { salir: "나가기", toque: "문을 두드려 보세요", cambie: "음절을 바꿔 보세요", libre: "또 누가 올까요?", falta: "누가 빠졌죠?", foto: "손님을 눌러 보세요", otra: "파티 또 하기", sube: "다른 것", p_foto: "안 온 손님을 찾아보세요", p_sombra: "누구의 그림자일까요?", p_voz: "잘 듣고 찾아보세요", p_lee: "이름을 읽어 보세요. 누구일까요?", p_nombra: "제 이름은 뭘까요?", p_frase: "문장을 읽고 누구인지 눌러 보세요", p_lista: "차례대로 읽고 눌러 보세요", verdad: "진짜 있는 말", inventos: "지어낸 이름", nadie: "아무도 안 살아요", lema: "음절을 바꾸면 다른 동물이 나와요. 스페인어 읽기 놀이", empezar: "시작", letras: "글자 배우기", album: "내 손님들", viene: "다음 손님", leyo: "혼자 읽은 말:" }
};
let sonando = null, vez = 0;
export function voz(...ks) { // devuelve true si terminó sin que otra la cortara
  calla(); sonando?.pause(); const t = ++vez;
  return (async () => { for (const k of ks) { if (typeof k === "number") { await espera(k); if (t !== vez) return false; continue; }
    const a = sonando = new Audio(globalThis.LEO_VOZ?.["r-" + k] ? "data:audio/mpeg;base64," + globalThis.LEO_VOZ["r-" + k] : `voz/r-${k}.mp3`);
    await new Promise(r => { a.onended = a.onerror = r; a.onpause = r; a.play().catch(() => setTimeout(r, 350)); setTimeout(r, 6000); }); if (t !== vez) return false; } return true; })();
}
export const calladita = () => { vez++; sonando?.pause(); marimba.para(); };
const FLECHA = `<svg viewBox="0 0 24 12" aria-hidden="true"><path d="M2 10 12 2l10 8" fill="none" stroke="currentColor" stroke-width="4"/></svg>`, EQUIS = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l16 16M20 4 4 20" fill="none" stroke="currentColor" stroke-width="3.4"/></svg>`;
const MARCHA = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.500v15l12.500-7.500z" fill="currentColor"/></svg>`, DEDO = `<svg viewBox="0 0 256 256" aria-hidden="true"><path d="M224,104v50.93c0,46.2-36.85,84.55-83,85.06A83.71,83.71,0,0,1,80.6,215.4C58.79,192.33,34.15,136,34.15,136a16,16,0,0,1,6.53-22.23c7.66-4,17.1-.84,21.4,6.62l21,36.44a6.09,6.09,0,0,0,6,3.09l.12,0A8.19,8.19,0,0,0,96,151.74V32a16,16,0,0,1,16.77-16c8.61.4,15.23,7.82,15.23,16.43V104a8,8,0,0,0,8.53,8,8.17,8.17,0,0,0,7.47-8.25V88a16,16,0,0,1,16.77-16c8.61.4,15.23,7.82,15.23,16.43V112a8,8,0,0,0,8.53,8,8.17,8.17,0,0,0,7.47-8.25v-7.28c0-8.61,6.62-16,15.23-16.43A16,16,0,0,1,224,104Z" fill="#F7F8F3" stroke="#22317A" stroke-width="16"/></svg>`;
const OREJA = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 24v16h11l15 13V11L19 24z" fill="#22317A"/><path d="M43 22c6 5 6 15 0 20M50 14c11 9 11 27 0 36" fill="none" stroke="#22317A" stroke-width="5" stroke-linecap="round"/></svg>`;
// Cada fiesta suma vecinos y mezcla retos. En la puerta se arma al que falta (por su foto, su sombra o su voz); en el cerro se lee sin voz: un nombre y cuatro invitados, o un invitado y tres nombres.
const VECINOS = [[["ga", "mo", "pa", "sa"], ["to", "no", "po"]], [["va"], ["ca"]], [["fo"], []], [["ra"], ["na"]], [["lo"], ["ro"]]];
const HACE = ["salta", "baila", "duerme"], LA = new Set(["vaca", "foca", "rana"]);
const PISTAS = [["lee", "foto", "lee", "nombra"], ["voz", "nombra", "lista", "lee"], ["lee", "frase", "sombra", "frase"], ["voz", "lista", "frase", "nombra"], ["frase", "foto", "lista", "frase", "lee"], ["lista", "voz", "frase", "lista", "frase"]];
const LUGARES = ["escenario", "mercado", "lago", "feria"], CALLADAS = new Set(["lee", "nombra", "lista", "frase"]); // las que se resuelven leyendo
const barrio = n => VECINOS.slice(0, n + 1).reduce((a, [c, d]) => [[...a[0], ...c], [...a[1], ...d]], [[], []]);
const nombre = x => x.c + x.d;
const saludo = x => es(x) === "cosa" ? ["hola-" + nombre(x)] : ["hola-" + nombre(x), "son-" + x.c], es = x => existe(x.c, x.d);
const revuelve = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
const anima = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
const confeti = donde => { const f = document.createElement("div"); f.className = "confeti"; f.innerHTML = Array.from({ length: 34 }, (_, i) => `<i style="--x:${(Math.random() * 200 - 100) | 0}%;left:${Math.random() * 100 | 0}%;--d:${(Math.random() * .35).toFixed(2)}s;--g:${(Math.random() * 900 - 450) | 0}deg;--t:${(1.1 + Math.random() * .9).toFixed(2)}s" class="k${i % 3}"></i>`).join(""); donde.append(f); setTimeout(() => f.remove(), 2600); };

export function portada(raiz, { idioma = "es", idiomas = [], elige, empezar, letras, album } = {}) {
  const t = T[idioma] || T.es, vistos = [["mo", "to"], ["ga", "po"], ["pa", "no"], ["va", "no"], ["sa", "ca"], ["lo", "po"]]; let i = 0, x;
  raiz.innerHTML = `<main class="cubierta"><section class="pista-f"><nav class="idiomas">${idiomas.map(([k, n]) => `<button class="chip ${k === idioma ? "si" : ""}" data-i="${k}" lang="${k}">${n}</button>`).join("")}</nav><button class="escena-c" aria-label="${t.toque}"><span class="rotulo" lang="es"></span><span class="actor"></span></button></section><section class="mando"><h1 lang="es">primer renglón</h1><p class="lema">${t.lema}</p><button class="gran">${MARCHA}${t.empezar}</button><div class="dos">${album ? `<button class="enlace" data-v="album">${t.album}</button>` : ""}${letras ? `<button class="enlace" data-v="letras">${t.letras}</button>` : ""}</div></section></main>`;
  const $ = s => raiz.querySelector(s), pon = () => { const a = $(".actor"); if (!a) return clearInterval(rel); const [c, d] = x = vistos[i++ % vistos.length]; a.className = "actor baila m-" + d; a.innerHTML = bicho(c, d); $(".rotulo").innerHTML = `<b class="ya">${c}</b><b>${d}</b>`; }; let rel = setInterval(pon, 2400); pon();
  const deja = f => () => { clearInterval(rel); f(); };
  $(".escena-c").onclick = () => { clearInterval(rel); pon(); rel = setInterval(pon, 2800); voz(x[0], 60, x[1], 60, "son-" + x[0]); };
  $(".gran").onclick = deja(() => empezar?.()); raiz.querySelectorAll("[data-v]").forEach(b => b.onclick = deja(b.dataset.v === "album" ? album : letras)); $(".idiomas").onclick = e => { const b = e.target.closest("[data-i]"); if (b) deja(() => elige?.(b.dataset.i))(); };
}

// Todos los que se pueden armar: los que ya vinieron, en color; los demás, en sombra.
export function album(raiz, { idioma = "es", vinieron = [], leidas = [], atras } = {}) {
  const t = T[idioma] || T.es, todos = CABEZAS.flatMap(c => CUERPOS.map(d => ({ c, d }))).filter(x => sirve(x.c, x.d)), v = new Set([...vinieron, ...leidas]), ley = new Set(leidas), orden = [...todos.filter(es), ...todos.filter(x => !es(x))];
  const ficha = x => { const n = nombre(x), si = v.has(n); return `<button class="cromo ${si ? "" : "no"} ${ley.has(n) ? "leido" : ""}" ${si ? `data-n="${n}"` : "disabled"} lang="es">${bicho(x.c, x.d)}<b>${si ? nombre(x) : "?"}</b></button>`; };
  raiz.innerHTML = `<main class="album"><header><button class="sale-f" aria-label="${t.salir}">${EQUIS}</button><h1>${t.album}</h1><p>${todos.filter(x => v.has(nombre(x))).length} / ${todos.length}</p></header><h2>${t.verdad}</h2><div class="cromos">${orden.filter(es).map(ficha).join("")}</div><h2>${t.inventos}</h2><div class="cromos">${orden.filter(x => !es(x)).map(ficha).join("")}</div></main>`;
  raiz.querySelector(".sale-f").onclick = () => { calladita(); atras?.(); }; raiz.querySelector(".album").onclick = e => { const b = e.target.closest("[data-n]"); if (!b) return; anima(b, "brinco"); const n = b.dataset.n; voz(n, 60, "son-" + n.slice(0, 2)); };
}

export function fiesta(raiz, { idioma = "es", vuelta = 0, sigue, antes = [], conocidos = [], aciertos = {}, llego, salir, fin, otra } = {}) {
  const t = T[idioma] || T.es, [cab, cue] = barrio(vuelta), pistas = [...(sigue?.pistas || PISTAS[vuelta < PISTAS.length ? vuelta : 1 + (Math.random() * (PISTAS.length - 1) | 0)])], todos = cab.flatMap(c => cue.map(d => ({ c, d }))).filter(x => sirve(x.c, x.d));
  const vistas = new Set([...(sigue?.vistas || []), ...conocidos.flatMap(n => [n.slice(0, 2), n.slice(2)])]); // sílabas que ya salieron por la puerta: solo con ellas se pide leer sin voz
  const frases = new Set(); let ultimo = ""; const pedidos = [], salieron = new Set(sigue?.salieron), leidas = [...(sigue?.leidas || [])]; let vivos = sigue?.vivos || [], hallados = sigue?.hallados || 0;
  let cerrado = false, fase = "libre", honor = null, tipo = "", fallos = 0, extra = 0, debe = false, corte = Promise.resolve(), apura = () => {}, ocio = 0, veces = 0, recien = "", lista = { c: cab, d: cue }, g = vuelta || vivos.length ? { ...azar(todos) } : { c: "ga", d: "to" }, $, dedo;
  const lugar = LUGARES[vuelta % LUGARES.length], fondo = `style="background-image:url(img/fiesta/${lugar}.webp)"`, salida = `<button class="sale-f" aria-label="${t.salir}">${EQUIS}</button>`;
  const di = async (...k) => cerrado ? false : voz(...k), esta = x => vivos.find(v => nombre(v) === nombre(x)), pide = k => { const e = $(".dice-f"); e.textContent = t[k]; anima(e, "entra"); };
  const pon = html => { raiz.innerHTML = html; $ = s => raiz.querySelector(s); raiz.querySelectorAll(".sale-f").forEach(b => b.onclick = cierra); };
  const suma = x => { if (!esta(x)) { if (vivos.length >= 6) vivos.shift(); vivos.push({ ...x }); } salieron.add(nombre(x)); llego?.(nombre(x)); };
  // Quien se queda quieto ve un dedo que toca donde toca, y vuelve a oír la pregunta. El dedo no regala lo que hay que leer.
  const espero = donde => { clearTimeout(ocio); dedo?.remove(); dedo = null; ocio = setTimeout(() => { if (cerrado || fase !== "libre") return; const e = donde(); if (e) { const b = e.getBoundingClientRect(), r = $("main").getBoundingClientRect(); dedo = document.createElement("i"); dedo.className = "dedo"; dedo.innerHTML = DEDO; dedo.style.left = b.left - r.left + b.width / 2 + "px"; dedo.style.top = b.top - r.top + b.height * .62 + "px"; $("main").append(dedo); } if (veces++ < 3) repite(); ocio = setTimeout(() => espero(donde), 5200); }, veces ? 9000 : 5000); };
  let repite = () => {};

  // ---------- la puerta ----------
  function puerta() {
    pon(`<main class="casona"><section class="calle"><div class="casa-f"><img src="img/fiesta/casa.webp" alt=""><div class="cola" aria-hidden="true">${vivos.slice(-3).map((x, i) => plaza(x, (vivos.length - Math.min(3, vivos.length) + i) % 3)).join("")}</div><button class="vano" aria-label="${t.toque}"><i class="luz"></i><span class="quien-f"></span><i class="hoja izq-h"></i><i class="hoja der-h"></i></button><p class="rotulo" lang="es"></p></div>${salida}<button class="falta" hidden></button></section><section class="mando"><p class="dice-f"></p><div class="juego"><button class="silaba" data-s="c"></button><button class="silaba" data-s="d"></button></div></section></main>`);
    const juego = $(".juego"); $(".vano").onclick = toca; $(".falta").onclick = () => { if (fase === "libre") { anima($(".falta"), "entra"); pista(true); } }; let y0 = null, movio = false;
    juego.onpointerdown = e => { y0 = e.clientY; movio = false; }; juego.onpointerup = e => { const b = e.target.closest(".silaba"); if (b && y0 !== null && Math.abs(e.clientY - y0) > 22) { movio = true; cambia(b.dataset.s, e.clientY < y0 ? 1 : -1); } y0 = null; };
    juego.onclick = e => { const b = e.target.closest(".silaba"); if (!b) return; if (movio) { movio = false; return; } const r = b.getBoundingClientRect(); cambia(b.dataset.s, e.clientY > r.top + r.height * .72 ? -1 : 1); };
    cara("c"); cara("d"); escribe(g); fase = "libre"; }
  const plaza = (x, l) => `<span data-l="${l}" data-n="${nombre(x)}">${bicho(x.c, x.d)}</span>`, abre = (a, b) => { $(".vano").classList.toggle("a1", !!a); $(".vano").classList.toggle("a2", !!b); };
  const escribe = (x, m = 0) => { $(".rotulo").innerHTML = `<b class="${m & 1 ? "ya" : ""}">${x.c}</b><b class="${m & 2 ? "ya" : ""}">${x.d}</b>`; };
  const cara = k => { const b = $(`[data-s=${k}]`); b.innerHTML = `${FLECHA}<b lang="es">${g[k]}</b>${FLECHA}`; b.setAttribute("aria-label", `${t.sube}: ${g[k]}`); };
  const llama = que => { $(".vano").classList.toggle("llama-p", que === "puerta"); raiz.querySelectorAll(".silaba").forEach(b => b.classList.toggle("llama", que === b.dataset.s)); };
  const guia = () => { const q = honor ? (g.c !== honor.c ? "c" : g.d !== honor.d ? "d" : "") : vivos.length === 1 && !vuelta && nombre(g) === nombre(vivos[0]) ? "c" : ""; return q ? $(`[data-s=${q}]`) : $(".vano"); };
  function cambia(k, hacia) { // la sílaba gira y se oye; quién vive detrás se sabe hasta que abre
    if (cerrado || fase === "abre") return; if (fase === "baila") apura(); const l = lista[k]; g = { ...g, [k]: l[(l.indexOf(g[k]) + hacia + l.length) % l.length] }; // solo se mueve lo que se toca
    veces = 0; espero(guia); const b = $(`[data-s=${k}]`); b.classList.remove("sube", "baja"); cara(k); anima(b, hacia > 0 ? "sube" : "baja"); if (fase === "libre") { escribe(g); llama("puerta"); } ruido("pop");
    if (tipo === "voz" && honor && vuelta && !fallos && vistas.has(g[k])) return debe ? pista(true) : 0; // desde la segunda fiesta la rueda calla: hay que leerla
    di(g[k], ...(debe && tipo === "voz" ? [160, nombre(honor)] : [])).then(si => { if (si) debe = false; }); }
  const pista = async solo => { if (!honor) return; if (tipo === "voz") { debe = true; if (await di(...(solo ? [] : ["escuche", 80]), nombre(honor))) debe = false; return; } return di({ foto: "falta", sombra: "sombra" }[tipo]); };
  function falta() { // aparece el cartel del que falta: presenta sílabas nuevas
    puerta(); const p = x => (!vistas.has(x.c) + !vistas.has(x.d)) * 3 + (nombre(x) === "pano" ? 1 : 0) + Math.random(); lista = { c: cab, d: cue };
    honor = todos.filter(x => es(x) !== "animal" && !salieron.has(nombre(x)) && (x.c !== g.c || x.d !== g.d)).map(x => [p(x), x]).sort((a, b) => b[0] - a[0])[0]?.[1] || azar(todos.filter(x => nombre(x) !== nombre(g)));
    const f = $(".falta"); f.hidden = false; f.className = "falta t-" + tipo; f.innerHTML = `<span class="cinta" lang="${idioma}">${t.falta}</span><span class="medio">${tipo === "voz" ? OREJA : bicho(honor.c, honor.d)}</span>`; anima(f, "entra"); pide("p_" + tipo); pista(); repite = pista; espero(guia); }
  async function toca() {
    if (cerrado || fase === "abre") return; if (fase === "baila") return apura(); clearTimeout(ocio); dedo?.remove(); llama(""); const x = { ...g }, ya = esta(x), va = honor && nombre(honor) === nombre(x), calle = $(".calle"), cola = $(".cola"), quien = $(".quien-f"), f = $(".falta");
    fase = "abre"; calle.classList.add("ocupada"); $(".dice-f").textContent = ""; calla(); voz(); toc(); anima(calle, "golpea"); await espera(430); if (cerrado) return;
    if (!sirve(x.c, x.d)) { crujido(); abre(1, 1); await di(x.c, 40, x.d, 120, "nadie"); if (cerrado) return; abre(0, 0); crujido(); calle.classList.remove("ocupada"); fase = "libre"; pide(honor ? "p_" + tipo : "nadie"); return espero(guia); } // ese nombre no es de nadie: casa vacía
    quien.className = "quien-f dentro" + (ya ? " alreves" : ""); quien.innerHTML = bicho(x.c, x.d); if (ya) cola.querySelector(`[data-n="${nombre(x)}"]`)?.classList.add("salio");
    escribe(x, 1); crujido(); abre(1, 0); await di(x.c); if (cerrado) return; escribe(x, 3); crujido(); abre(1, 1); await di(x.d); if (cerrado) return; vistas.add(x.c); vistas.add(x.d); recien = nombre(x);
    const entra = !ya && (va || !honor || tipo === "foto"), puesto = vivos.length % 3; if (entra) suma(x); else llego?.(nombre(x)); if (va) { honor = null; hallados++; } // ya cuenta, aunque se salga mientras baila
    corte = new Promise(r => { apura = r; }); fase = "baila"; quien.className = `quien-f baila m-${x.d}${ya ? " alreves" : ""}`; golpe(es(x) || va); if (va) { f.classList.add("vino"); confeti(calle); ruido("sorpresa"); cola.classList.add("saltan"); }
    await Promise.race([corte, di(40, ...(va ? ["si"] : ya ? ["otravez"] : []), ...(ya ? ["son-" + x.c] : honor && tipo !== "foto" ? [nombre(x)] : saludo(x))).then(() => espera(200))]); if (cerrado) return; apura = () => {};
    quien.className = "quien-f seva" + (ya ? " alreves" : ""); await espera(330); if (cerrado) return; quien.innerHTML = ""; cola.classList.remove("saltan"); cola.querySelectorAll(".salio").forEach(e => e.classList.remove("salio"));
    if (entra) { cola.querySelector(`[data-l="${puesto}"]`)?.remove(); cola.insertAdjacentHTML("beforeend", plaza(x, puesto)); ruido("pop"); } abre(0, 0); crujido(); calle.classList.remove("ocupada"); fase = "libre"; if (va) { await espera(250); return cerrado || llega(); } escribe(g); espero(guia);
    if (honor) { const c = x.c === honor.c, d = x.d === honor.d; f.classList.toggle("c-ok", c); f.classList.toggle("d-ok", d); fallos++; pide("p_" + tipo); if (fallos === 2) for (const k of ["c", "d"]) lista[k] = revuelve([...new Set([honor[k], g[k], azar(lista[k])])]); // a la segunda quedan pocas
      if (c || d) di("casi", ...(tipo === "voz" ? [120, nombre(honor)] : [])); else if (fallos % 2 === 0) pista(true); return; }
    if (!vuelta && vivos.length < 2) { pide("cambie"); llama("c"); repite = () => di("cambie"); return di("cambie"); } llega(); }

  // ---------- el cerro: leer sin voz ----------
  // Se pide a alguien hecho de sílabas ya vistas; primero las palabras de verdad que aún no ha leído. Los demás se le parecen en una sílaba.
  function elige(n) {
    const p = x => (vistas.has(x.c) + vistas.has(x.d)) * 9 + (leidas.includes(nombre(x)) ? -30 : 0) + (pedidos.at(-1) === nombre(x) ? -60 : 0) + (aciertos[nombre(x)] === 1 ? (pedidos.includes(nombre(x)) ? 12 : 6) : pedidos.includes(nombre(x)) ? -9 : 0) - (recien === nombre(x) ? 30 : 0) + (antes.includes(nombre(x)) ? 0 : es(x) ? 3 : 2) + Math.random(); const x = todos.map(z => [p(z), z]).sort((a, b) => b[0] - a[0])[0][1];
    const q = z => (z.c === x.c ? 2 : 0) + (z.d === x.d ? 2 : 0) + Math.random() * 1.5, r = todos.filter(z => nombre(z) !== nombre(x)).sort(() => Math.random() - .5).map(z => [q(z), z]).sort((a, b) => b[0] - a[0]).map(z => z[1]), a = r.find(z => z.c === x.c), b = r.find(z => z.d === x.d); return [x, revuelve([...new Set([x, a, b, ...r].filter(Boolean))].slice(0, n))]; }
  // Acertar una vez puede ser suerte: se cuenta como leída cuando acierta la misma palabra dos veces, con otras opciones.
  const acerto = x => { const n = nombre(x), v = aciertos[n] = (aciertos[n] || 0) + 1; vistas.add(x.c); vistas.add(x.d); suma(x); const ya = v >= 2 && !leidas.includes(n); if (ya) leidas.push(n); llego?.(n, v >= 2 ? "leyo" : "acerto"); return v >= 2; };
  const marca = z => `<b>${z.c}</b><b>${z.d}</b>`, plantel = (op, m = "") => `<div class="grupo ${m}">${op.map((z, i) => `<button class="inv espera" data-i="${i}" aria-label="${i + 1}" style="--r:-${i * .4}s">${bicho(z.c, z.d)}</button>`).join("")}</div>`;
  function cerro() {
    if (tipo === "lista") return enLista(); if (tipo === "frase") return enFrase(); const lee = tipo === "lee", [x, op] = elige(lee ? 4 : 3); honor = x; fallos = 0; pedidos.push(nombre(x));
    pon(lee ? `<main class="casona cerro"><section class="pista-f" ${fondo}>${salida}<p class="carta" lang="es">${marca(x)}</p>${plantel(op)}</section><div class="mando corto"><p class="dice-f"></p></div></main>`
      : `<main class="casona cerro"><section class="pista-f" ${fondo}>${salida}<div class="solo"><span class="inv espera">${bicho(x.c, x.d)}</span><p class="carta vacia" lang="es">?</p></div></section><div class="mando corto"><p class="dice-f"></p><div class="nombres" lang="es">${op.map((z, i) => `<button class="tarja" data-i="${i}">${marca(z)}</button>`).join("")}</div></div></main>`);
    pide("p_" + tipo); fase = "libre"; repite = () => di(lee ? "invita" : "nombra"); repite(); veces = 0; espero(() => null); const carta = $(".carta");
    raiz.querySelectorAll("[data-i]").forEach(b => b.onclick = async () => { if (fase !== "libre" || cerrado) return; const z = op[b.dataset.i], va = z === x; clearTimeout(ocio); veces = 0;
      if (!va) { fallos++; b.classList.add("no"); b.disabled = true; ruido("pop"); await di(nombre(z), 120, ...(fallos > 1 ? [x.c, 60, x.d] : [])); if (!cerrado && fase === "libre") espero(() => null); return; } // el que no era dice su propio nombre
      fase = "abre"; let leyo = false; if (!fallos) leyo = acerto(x); else { delete aciertos[nombre(x)]; vistas.add(x.c); vistas.add(x.d); suma(x); llego?.(nombre(x), "ayuda"); if (extra < 1) { extra++; pistas.splice(hallados + 2, 0, tipo); } } honor = null; hallados++;
      const quien = lee ? b : $(".solo .inv"); b.classList.add("era"); carta.classList.remove("vacia"); carta.innerHTML = marca(x); celebra([quien], [x], [x.c, 40, x.d, 80, nombre(x), 100, leyo ? (Math.random() < .5 ? "leyo" : "leyo2") : "si", ...saludo(x)]); }); }
  async function celebra(quienes, xs, dice) { $("main").classList.add("resuelto"); quienes.forEach((q, i) => { q.classList.remove("espera"); q.classList.add("baila", "era", "m-" + xs[i].d); }); $(".carta").classList.add("ya"); confeti($(".pista-f")); golpe(true); ruido("sorpresa");
    corte = new Promise(r => { apura = r; }); fase = "baila"; setTimeout(() => $("main")?.addEventListener("click", e => { if (!e.target.closest(".sale-f")) apura(); }), 500); await Promise.race([corte, di(60, ...dice).then(() => espera(250))]); if (!cerrado) llega(); }
  // Una lista de invitados: se lee y se tocan en ese orden. Dos nombres primero, tres después.
  function enLista() {
    const n = vuelta < 3 ? 2 : 3, xs = []; for (let i = 0; i < n; i++) { let x, k = 0; do x = elige(4)[0]; while (xs.some(y => nombre(y) === nombre(x)) && k++ < 20 && pedidos.push(nombre(x))); xs.push(x); pedidos.push(nombre(x)); }
    const mas = revuelve(todos.filter(z => !xs.some(y => nombre(y) === nombre(z)) && xs.some(y => y.c === z.c || y.d === z.d))).slice(0, 6 - n), op = revuelve([...xs, ...mas]); let i = 0; honor = xs[0]; fallos = 0;
    pon(`<main class="casona cerro"><section class="pista-f" ${fondo}>${salida}<ol class="carta lista-c" lang="es">${xs.map(x => `<li>${marca(x)}</li>`).join("")}</ol>${plantel(op, "seis")}</section><div class="mando corto"><p class="dice-f"></p></div></main>`);
    pide("p_lista"); fase = "libre"; repite = () => di("lista"); repite(); veces = 0; espero(() => null); const li = [...raiz.querySelectorAll(".carta li")], hechos = []; li[0].classList.add("va"); let mal = false;
    raiz.querySelectorAll("[data-i]").forEach(b => b.onclick = async () => { if (fase !== "libre" || cerrado || hechos.includes(b)) return; const z = op[b.dataset.i], x = xs[i]; clearTimeout(ocio); veces = 0;
      if (z !== x) { fallos++; mal = true; anima(b, "duda"); ruido("pop"); await di(nombre(z), 120, ...(fallos > 1 ? [x.c, 60, x.d] : [])); if (!cerrado && fase === "libre") espero(() => null); return; }
      hechos.push(b); b.classList.remove("espera"); b.classList.add("baila", "m-" + x.d); li[i].classList.replace("va", "hecho"); ruido("sorpresa"); let leyo = false; if (!mal) leyo = acerto(x); else { delete aciertos[nombre(x)]; suma(x); llego?.(nombre(x), "ayuda"); } mal = false; fallos = 0; i++;
      if (i < xs.length) { honor = xs[i]; li[i].classList.add("va"); di(nombre(x), ...(leyo ? [80, "leyo2"] : [])); return espero(() => null); }
      honor = null; hallados++; celebra(hechos, xs, [nombre(x), 100, leyo ? "leyo" : "si", ...xs.map(y => "son-" + y.c)]); }); }

  // Una frase de verdad: dos animales y dos cosas que hacen. Hay que leer las dos partes para saber quién es.
  function enFrase() {
    const an = revuelve(todos.filter(x => es(x) === "animal")).sort((a, b) => (leidas.includes(nombre(b)) - leidas.includes(nombre(a)))).slice(0, 4), [x, y] = revuelve(an), [v, w] = revuelve(HACE), op = revuelve([[x, v], [x, w], [y, v], [y, w]]), [q, h] = revuelve(op).find(([z, k]) => !frases.has(nombre(z)) && k !== ultimo) || op[0]; frases.add(nombre(q)); ultimo = h;
    honor = q; fallos = 0; const art = LA.has(nombre(q)) ? "La" : "El", clip = (z, k) => `q-${nombre(z)}-${k}`;
    pon(`<main class="casona cerro"><section class="pista-f" ${fondo}>${salida}<p class="carta frase-c" lang="es"><i>${art}</i> <span>${marca(q)}</span> <i>${h}</i></p>${plantel(op.map(z => z[0]))}</section><div class="mando corto"><p class="dice-f"></p></div></main>`);
    const bs = [...raiz.querySelectorAll("[data-i]")]; bs.forEach((b, i) => { b.classList.replace("espera", "h-" + op[i][1]); if (op[i][1] === "duerme") b.insertAdjacentHTML("beforeend", `<em aria-hidden="true">z z</em>`); });
    pide("p_frase"); fase = "libre"; repite = () => di("frase"); repite(); veces = 0; espero(() => null);
    bs.forEach((b, i) => b.onclick = async () => { if (fase !== "libre" || cerrado) return; const [z, k] = op[i]; clearTimeout(ocio); veces = 0;
      if (z !== q || k !== h) { fallos++; b.classList.add("no"); b.disabled = true; ruido("pop"); await di(clip(z, k)); if (!cerrado && fase === "libre") espero(() => null); return; }
      fase = "abre"; const n = nombre(q); let leyo = false; if (!fallos) leyo = acerto(q); else { suma(q); llego?.(n, "ayuda"); } honor = null; hallados++; b.classList.add("era"); $("main").classList.add("resuelto"); $(".carta").classList.add("ya"); confeti($(".pista-f")); golpe(true); ruido("sorpresa");
      corte = new Promise(r => { apura = r; }); fase = "baila"; setTimeout(() => $("main")?.addEventListener("click", e => { if (!e.target.closest(".sale-f")) apura(); }), 500);
      await Promise.race([corte, di(60, clip(q, h), 120, leyo ? "leyo2" : "si", "son-" + q.c).then(() => espera(250))]); if (!cerrado) llega(); }); }

  function llega() { apura = () => {}; if (hallados >= pistas.length) return festejo(); tipo = pistas[hallados]; fallos = 0; veces = 0; CALLADAS.has(tipo) ? cerro() : falta(); }
  // Ya vinieron todos: bailan. Aquí termina, sin contador ni prisa por seguir.
  async function festejo() {
    clearTimeout(ocio); fase = "abre"; const l = [...vivos].slice(-6), nueva = VECINOS[vuelta + 1]?.[0][0], atras = l.length > 3 ? l.length - 3 : 0, inv = (x, i) => `<button class="inv baila m-${x.d}" data-i="${i}" lang="es" style="--r:-${i * .17}s">${bicho(x.c, x.d)}<b class="${leidas.includes(nombre(x)) ? "ya" : ""}">${nombre(x)}</b></button>`;
    pon(`<main class="casona festejo"><section class="pista-f" ${fondo}>${salida}${nueva ? `<div class="viene t-sombra"><span class="cinta">${t.viene}</span><span class="medio">${mitad("c", nueva)}</span></div>` : ""}<div class="fila-i">${l.slice(0, atras).map(inv).join("")}</div><div class="fila-i delante">${l.slice(atras).map((x, i) => inv(x, i + atras)).join("")}</div></section><div class="mando"><p class="dice-f entra">${leidas.length ? `${t.leyo} <span lang="es">${leidas.join(", ")}</span>` : t.foto}</p><button class="gran otra">${t.otra}</button></div></main>`);
    $(".sale-f").onclick = () => cierra(true); confeti($(".pista-f")); $(".fila-i").parentNode.addEventListener("click", e => { const b = e.target.closest(".inv"); if (!b) return; const x = l[b.dataset.i]; anima(b, "brinco"); di(nombre(x), 60, "son-" + x.c); });
    const nace = Date.now(); $(".otra").onclick = () => { if (Date.now() - nace < 900) return; para(); otra?.(); }; fin?.(vuelta + 1); await di("fiesta"); if (!cerrado) marimba.toca(); }
  const medio = () => $(".festejo") || !vivos.length ? null : { vuelta, pistas, vivos, hallados, vistas: [...vistas], salieron: [...salieron], leidas };
  const para = () => { cerrado = true; clearTimeout(ocio); calladita(); }, cierra = listo => { const m = listo === true ? null : medio(); para(); salir?.(m); };
  if (vuelta || vivos.length > 1) llega(); else { puerta(); pide("toque"); llama("puerta"); repite = () => di("quien"); setTimeout(() => { if (!cerrado && fase === "libre") di("quien"); }, 450); espero(guia); }
  return { para, medio, get estado() { return { g, vivos, honor, tipo, fase, hallados, leidas, pistas }; } };
}
