// La fiesta de los revueltos. Una sola regla: se cambia una sílaba, se toca la puerta y sale quien diga el nombre.
// La primera sílaba trae la cabeza y la segunda el cuerpo. Todo el que sale es bienvenido; la fiesta empieza cuando llegan los que faltaban. Sin puntos, vidas ni reloj.
import { calla, ruido } from "./voz.js"; import { bicho, existe, mitad, sirve, OTRAS, CABEZAS, CUERPOS } from "./bichos.js"; import { marimba, toc, golpe, crujido } from "./marimba.js";
const espera = ms => new Promise(r => setTimeout(r, ms)), azar = l => l[Math.random() * l.length | 0];
const T = {
  es: { salir: "Salir", toque: "Toque la puerta", cambie: "Cambie una sílaba", libre: "¿Quién más viene?", falta: "Falta", foto: "Toque a sus invitados", otra: "Otra fiesta", sube: "Otra", p_foto: "Busque al que falta", p_sombra: "¿De quién es la sombra?", p_voz: "Escuche. ¿Quién falta?", p_letrero: "Lea y ármelo", lema: "Cambie una sílaba y vea quién sale.", empezar: "Empezar", letras: "Lecciones de letras", album: "Mis invitados", viene: "Pronto", leyo: "Usted leyó:" },
  en: { salir: "Exit", toque: "Knock on the door", cambie: "Change a syllable", libre: "Who else is coming?", falta: "Missing", foto: "Tap your guests", otra: "Another party", sube: "Another", p_foto: "Find who’s missing", p_sombra: "Whose shadow is it?", p_voz: "Listen. Who’s missing?", p_letrero: "Read it and build it", lema: "Read Spanish: change a syllable, see who comes out.", empezar: "Start", letras: "Letter lessons", album: "My guests", viene: "Soon", leyo: "You read:" },
  ko: { salir: "나가기", toque: "문을 두드려 보세요", cambie: "음절을 바꿔 보세요", libre: "또 누가 올까요?", falta: "안 온 손님", foto: "손님을 눌러 보세요", otra: "파티 또 하기", sube: "다른 것", p_foto: "안 온 손님을 찾아보세요", p_sombra: "누구의 그림자일까요?", p_voz: "잘 듣고 찾아보세요", p_letrero: "읽고 만들어 보세요", lema: "음절을 바꾸면 다른 동물이 나와요. 스페인어 읽기 놀이", empezar: "시작", letras: "글자 배우기", album: "내 손님들", viene: "다음 손님", leyo: "혼자 읽은 말:" }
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
// Cada fiesta suma vecinos y cambia la pista del que falta: su foto, su sombra, su voz. Los dos últimos siempre se leen sin voz.
const VECINOS = [[["ga", "mo", "pa", "sa"], ["to", "no", "po"]], [["va"], ["ca"]], [["fo"], []], [["ra"], ["na"]], [["lo"], ["ro"]]];
const PISTAS = [["foto", "letrero", "letrero"], ["voz", "sombra", "letrero", "letrero"], ["voz", "voz", "letrero", "letrero"], ["sombra", "voz", "letrero", "letrero"], ["foto", "letrero", "voz", "letrero", "letrero"], ["voz", "letrero", "sombra", "letrero", "letrero"]];
const barrio = n => VECINOS.slice(0, n + 1).reduce((a, [c, d]) => [[...a[0], ...c], [...a[1], ...d]], [[], []]);
const nombre = x => x.c + x.d, propio = x => existe(x.c, x.d) ? nombre(x) : nombre(x)[0].toUpperCase() + nombre(x).slice(1); // los inventados llevan mayúscula: son nombres
const saludo = x => es(x) === "cosa" ? [nombre(x)] : ["hola-" + nombre(x), "son-" + x.c], es = x => existe(x.c, x.d);
const revuelve = l => [...l].sort(() => Math.random() - .5);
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
  const ficha = x => { const n = nombre(x), si = v.has(n); return `<button class="cromo ${si ? "" : "no"} ${ley.has(n) ? "leido" : ""}" ${si ? `data-n="${n}"` : "disabled"} lang="es">${bicho(x.c, x.d)}<b>${si ? propio(x) : "?"}</b></button>`; };
  raiz.innerHTML = `<main class="album"><header><button class="sale-f" aria-label="${t.salir}">${EQUIS}</button><h1>${t.album}</h1><p>${todos.filter(x => v.has(nombre(x))).length} / ${todos.length}</p></header><div class="cromos">${orden.map(ficha).join("")}</div></main>`;
  raiz.querySelector(".sale-f").onclick = () => { calladita(); atras?.(); }; raiz.querySelector(".cromos").onclick = e => { const b = e.target.closest("[data-n]"); if (!b) return; anima(b, "brinco"); const n = b.dataset.n; voz(n, 60, "son-" + n.slice(0, 2)); };
}

export function fiesta(raiz, { idioma = "es", vuelta = 0, sigue, antes = [], conocidos = [], salir, fin, otra } = {}) {
  const t = T[idioma] || T.es, [cab, cue] = barrio(vuelta), pistas = [...(sigue?.pistas || PISTAS[vuelta < PISTAS.length ? vuelta : 1 + (Math.random() * (PISTAS.length - 1) | 0)])];
  const oidas = new Set(sigue?.oidas), vistas = new Set([...(sigue?.vistas || []), ...conocidos.flatMap(n => [n.slice(0, 2), n.slice(2)])]); // sílabas que ya sonaron y que ya salieron por la puerta: solo con ellas se pide leer sin voz
  const salieron = new Set(sigue?.salieron), leidas = [...(sigue?.leidas || [])]; let vivos = sigue?.vivos || [], hallados = sigue?.hallados || 0;
  let ayuda = false, cerrado = false, fase = "libre", honor = null, tipo = "foto", fallos = 0, extra = 0, debe = false, corte = Promise.resolve(), apura = () => {}, ocio = 0, veces = 0, lista = { c: cab, d: cue };
  let g = vuelta || vivos.length ? { c: azar(cab), d: azar(cue) } : { c: "ga", d: "to" }; while (!sirve(g.c, g.d)) g.d = azar(cue);
  raiz.innerHTML = `<main class="casona"><section class="calle"><div class="casa-f"><img src="img/fiesta/casa.webp" alt=""><div class="cola" aria-hidden="true"></div><button class="vano" aria-label="${t.toque}"><i class="luz"></i><span class="quien-f"></span><i class="hoja izq-h"></i><i class="hoja der-h"></i></button><p class="rotulo" lang="es"></p></div>
    <button class="sale-f" aria-label="${t.salir}">${EQUIS}</button><button class="falta" hidden></button></section><section class="mando"><p class="dice-f"></p><div class="juego"><button class="silaba" data-s="c"></button><button class="silaba" data-s="d"></button></div></section><i class="dedo" hidden>${DEDO}</i></main>`;
  const $ = s => raiz.querySelector(s), calle = $(".calle"), vano = $(".vano"), quien = $(".quien-f"), rot = $(".rotulo"), dice = $(".dice-f"), juego = $(".juego"), cola = $(".cola"), falta = $(".falta"), dedo = $(".dedo");
  const di = async (...k) => { if (cerrado) return false; k.forEach(x => (cab.includes(x) || cue.includes(x)) && oidas.add(x)); return voz(...k); }, esta = x => vivos.find(v => nombre(v) === nombre(x)), dibujos = () => honor && tipo === "letrero";
  const puerta = (a, b) => { vano.classList.toggle("a1", !!a); vano.classList.toggle("a2", !!b); };
  const escribe = (x, m = 0) => { rot.innerHTML = !m && dibujos() ? `<b>?</b>` : `<b class="${m & 1 ? "ya" : ""}">${x.c}</b><b class="${m & 2 ? "ya" : ""}">${x.d}</b>`; };
  const cara = k => { const b = juego.querySelector(`[data-s=${k}]`); b.innerHTML = `${FLECHA}<b lang="es">${dibujos() ? mitad(k, g[k]) : g[k]}</b>${FLECHA}`; b.setAttribute("aria-label", dibujos() ? t.sube : `${t.sube}: ${g[k]}`); b.classList.toggle("dibujo", !!dibujos()); };
  const pide = k => { dice.textContent = t[k]; anima(dice, "entra"); }, llama = que => { vano.classList.toggle("llama-p", que === "puerta"); juego.querySelectorAll(".silaba").forEach(b => b.classList.toggle("llama", que === b.dataset.s)); };
  // Quien se queda quieto ve un dedo que toca donde toca, y vuelve a oír la pregunta.
  const espero = () => { clearTimeout(ocio); dedo.hidden = true; ocio = setTimeout(() => { if (cerrado || fase !== "libre") return; const q = honor ? (g.c !== honor.c && lista.c.length > 1 ? "c" : g.d !== honor.d ? "d" : "puerta") : vivos.length === 1 && !vuelta && nombre(g) === nombre(vivos[0]) ? "c" : "puerta";
    const b = (tipo === "letrero" && honor ? juego.querySelector(`[data-s=${veces % 2 ? "d" : "c"}]`) : q === "puerta" ? vano : juego.querySelector(`[data-s=${q}]`)).getBoundingClientRect(), r = $("main").getBoundingClientRect(); dedo.style.left = b.left - r.left + b.width / 2 + "px"; dedo.style.top = b.top - r.top + b.height * .62 + "px"; dedo.hidden = false;
    if (veces++ < 3) honor ? pista() : di(q === "puerta" ? "quien" : "cambie"); ocio = setTimeout(espero, 5200); }, veces ? 9000 : 5000); };

  function cambia(k, hacia) { // la sílaba gira y se oye; quién vive detrás se sabe hasta que abre
    if (cerrado || fase === "abre") return; if (fase === "baila") apura(); const l = lista[k]; let i = l.indexOf(g[k]), x, n = 0; do { i = (i + hacia + l.length) % l.length; x = { ...g, [k]: l[i] }; } while (!dibujos() && !sirve(x.c, x.d) && n++ < 12); g = x; veces = 0; espero();
    const b = juego.querySelector(`[data-s=${k}]`); b.classList.remove("sube", "baja"); cara(k); anima(b, hacia > 0 ? "sube" : "baja"); if (fase === "libre") { escribe(g); llama("puerta"); } ruido("pop"); if (dibujos()) return;
    if (tipo === "voz" && honor && vuelta && !fallos && oidas.has(g[k])) return debe ? pista(true) : 0; // desde la segunda fiesta la rueda calla: hay que leerla
    di(g[k], ...(debe && tipo === "voz" ? [160, nombre(honor)] : [])).then(si => { if (si) debe = false; }); }
  const pista = async solo => { if (!honor) return; if (tipo === "voz") { debe = true; if (await di(...(solo ? [] : ["escuche", 80]), nombre(honor))) debe = false; return; } if (solo && tipo === "letrero") { ayuda = true; falta.classList.add("lee"); await di(honor.c, 60, honor.d); return falta.classList.remove("lee"); } return di({ foto: "falta", sombra: "sombra", letrero: "lea" }[tipo]); };
  // Para leer sin voz: alguien que no haya salido, hecho de sílabas que ya se oyeron y ya se vieron; primero las palabras de verdad.
  const porLeer = () => { const l = lista.c.flatMap(c => lista.d.map(d => ({ c, d }))).filter(x => sirve(x.c, x.d) && !salieron.has(nombre(x)) && x.c !== g.c && x.d !== g.d), p = x => (vistas.has(x.c) + vistas.has(x.d)) * 4 + (antes.includes(nombre(x)) ? 0 : es(x) ? 3 : 2) - (OTRAS.has(nombre(x)) ? 6 : 0) + Math.random(); return l.map(x => [p(x), x]).sort((a, b) => b[0] - a[0])[0]?.[1]; };
  // Las otras pistas presentan sílabas nuevas y nunca usan una palabra que signifique otra cosa.
  const porHallar = () => { const p = x => (!vistas.has(x.c) + !vistas.has(x.d)) * 3 + ((x.c === "pa" && x.d === "no") ? 1 : 0) + Math.random(); return cab.flatMap(c => cue.map(d => ({ c, d }))).filter(x => sirve(x.c, x.d) && es(x) !== "animal" && !OTRAS.has(nombre(x)) && !salieron.has(nombre(x)) && x.c !== g.c && x.d !== g.d).map(x => [p(x), x]).sort((a, b) => b[0] - a[0])[0]?.[1]; };
  function llega() { // aparece el cartel del que falta
    lista = { c: cab, d: cue }; tipo = pistas[hallados]; if (tipo === "letrero") { const x = { ...g }; g = { c: "", d: "" }; honor = porLeer(); g = x; if (honor) { const n = l => k => l.filter(z => z !== honor[k]); g = { c: azar(n(cab)("c")), d: azar(n(cue)("d")) }; lista = { c: revuelve(cab), d: revuelve(cue) }; } } else honor = porHallar();
    if (!honor) { tipo = "foto"; do honor = { c: azar(cab), d: azar(cue) }; while (!sirve(honor.c, honor.d) || nombre(honor) === nombre(g)); } fallos = 0; ayuda = false; veces = 0;
    falta.hidden = false; falta.className = "falta t-" + tipo; falta.innerHTML = `<span class="cinta" lang="${idioma}">${t.falta}</span><span class="medio">${tipo === "voz" ? OREJA : tipo === "letrero" ? `<span class="nombre" lang="es"><b>${honor.c}</b><b>${honor.d}</b></span>` : bicho(honor.c, honor.d)}</span>`; anima(falta, "entra"); cara("c"); cara("d"); escribe(g); pide("p_" + tipo); llama(""); pista(); espero(); }
  const facil = () => { for (const k of ["c", "d"]) { const o = lista[k].filter(z => z !== honor[k]); lista[k] = revuelve([honor[k], g[k] !== honor[k] ? g[k] : azar(o)]); } }; // a la segunda, solo quedan dos y dos
  const forma = (x, m = "") => { const v = cola.querySelector(`[data-l="${vivos.length % 3}"]`); v?.remove(); cola.insertAdjacentHTML("beforeend", `<span data-l="${vivos.length % 3}" data-n="${nombre(x)}">${bicho(x.c, x.d)}</span>`); vivos.push({ ...x }); };

  async function toca() {
    if (cerrado || fase === "abre") return; if (fase === "baila") return apura(); clearTimeout(ocio); dedo.hidden = true; llama(""); const x = { ...g }, ya = esta(x), va = honor && nombre(honor) === nombre(x), lee = honor && tipo === "letrero";
    if (!sirve(x.c, x.d)) { calla(); toc(); anima(calle, "golpea"); fallos++; di("casi"); return espero(); }
    fase = "abre"; calle.classList.add("ocupada"); dice.textContent = ""; salieron.add(nombre(x));
    calla(); voz(); toc(); anima(calle, "golpea"); await espera(430); if (cerrado) return;
    quien.className = "quien-f dentro" + (ya ? " alreves" : ""); quien.innerHTML = bicho(x.c, x.d); if (ya) cola.querySelector(`[data-n="${nombre(x)}"]`)?.classList.add("salio");
    escribe(x, 1); crujido(); puerta(1, 0); await di(x.c); if (cerrado) return; escribe(x, 3); crujido(); puerta(1, 1); await di(x.d); if (cerrado) return; vistas.add(x.c); vistas.add(x.d);
    corte = new Promise(r => { apura = r; }); fase = "baila"; quien.className = `quien-f baila m-${x.d}${ya ? " alreves" : ""}`; golpe(es(x) || va); const sola = va && lee && !ayuda && !fallos;
    if (va) { falta.classList.add("vino"); confeti(calle); ruido("sorpresa"); cola.classList.add("saltan"); if (sola) leidas.push(nombre(x)); }
    await Promise.race([corte, di(40, ...(va ? [sola ? "leyo" : "si"] : ya ? ["otravez"] : []), ...(ya ? ["son-" + x.c] : honor && !va && tipo !== "foto" ? [nombre(x)] : saludo(x))).then(() => espera(200))]); if (cerrado) return; apura = () => {};
    quien.className = "quien-f seva" + (ya ? " alreves" : ""); await espera(330); if (cerrado) return; quien.innerHTML = ""; cola.classList.remove("saltan"); cola.querySelectorAll(".salio").forEach(e => e.classList.remove("salio"));
    if (!ya && (va || !honor || tipo === "foto") && vivos.length < 6) { forma(x); ruido("pop"); }
    puerta(0, 0); crujido(); calle.classList.remove("ocupada"); fase = "libre";
    if (va) { if (lee && !sola && extra < 2) { extra++; pistas.splice(hallados + 1, 0, "letrero"); } // si hizo falta ayuda, viene otro para leer solo
      honor = null; if (++hallados >= pistas.length) { fase = "abre"; await espera(400); return cerrado || todos(); } falta.hidden = true; return llega(); }
    escribe(g); espero();
    if (honor) { const c = x.c === honor.c, d = x.d === honor.d; falta.classList.toggle("c-ok", c); falta.classList.toggle("d-ok", d); fallos++; pide("p_" + tipo); if (fallos === 2) { facil(); } if (c || d) di("casi", ...(tipo === "voz" ? [120, nombre(honor)] : [])); else if (fallos % 2 === 0) pista(true); return; }
    if (!vuelta && vivos.length < 2) { pide("cambie"); llama("c"); return di("cambie"); } llega();
  }
  // Ya vinieron todos: bailan. Aquí termina, sin contador ni prisa por seguir.
  async function todos() {
    clearTimeout(ocio); const l = [...vivos].slice(-6), nueva = VECINOS[vuelta + 1]?.[0][0]; const atras = l.length > 3 ? l.length - 3 : 0;
    const inv = (x, i) => `<button class="inv baila m-${x.d}" data-i="${i}" lang="es" style="animation-delay:-${i * .17}s">${bicho(x.c, x.d)}<b class="${leidas.includes(nombre(x)) ? "ya" : ""}">${propio(x)}</b></button>`;
    raiz.innerHTML = `<main class="casona festejo"><section class="pista-f"><button class="sale-f" aria-label="${t.salir}">${EQUIS}</button>${nueva ? `<div class="viene t-sombra"><span class="cinta">${t.viene}</span><span class="medio">${mitad("c", nueva)}</span></div>` : ""}<div class="fila-i">${l.slice(0, atras).map(inv).join("")}</div><div class="fila-i delante">${l.slice(atras).map((x, i) => inv(x, i + atras)).join("")}</div></section><div class="mando"><p class="dice-f entra">${leidas.length ? `${t.leyo} <span lang="es">${leidas.map(n => propio({ c: n.slice(0, 2), d: n.slice(2) })).join(", ")}</span>` : t.foto}</p><button class="gran otra">${t.otra}</button></div></main>`;
    confeti($(".pista-f")); $(".pista-f").onclick = e => { if (e.target.closest(".sale-f")) return cierra(true); const b = e.target.closest(".inv"); if (!b) return; const x = l[b.dataset.i]; anima(b, "brinco"); di(nombre(x), 60, "son-" + x.c); };
    $(".otra").onclick = () => { para(); otra?.(); }; fin?.({ vuelta: vuelta + 1, vinieron: [...salieron], leidas }); await di("fiesta"); if (!cerrado) marimba.toca();
  }
  const medio = () => vivos.length ? { vuelta, pistas, vivos, hallados, oidas: [...oidas], vistas: [...vistas], salieron: [...salieron], leidas } : null;
  const para = () => { cerrado = true; clearTimeout(ocio); calladita(); }, cierra = listo => { para(); salir?.(listo === true ? null : medio()); };
  $(".sale-f").onclick = cierra; vano.onclick = toca; falta.onclick = () => { if (fase === "libre") { anima(falta, "entra"); pista(true); } }; let y0 = null, movio = false;
  juego.onpointerdown = e => { y0 = e.clientY; movio = false; }; juego.onpointerup = e => { const b = e.target.closest(".silaba"); if (b && y0 !== null && Math.abs(e.clientY - y0) > 22) { movio = true; cambia(b.dataset.s, e.clientY < y0 ? 1 : -1); } y0 = null; };
  juego.onclick = e => { const b = e.target.closest(".silaba"); if (!b) return; if (movio) { movio = false; return; } const r = b.getBoundingClientRect(); cambia(b.dataset.s, e.clientY > r.top + r.height * .72 ? -1 : 1); };
  cara("c"); cara("d"); escribe(g); if (vivos.length) { const v = vivos; vivos = []; v.forEach(x => forma(x)); } if (vuelta || vivos.length > 1) setTimeout(() => cerrado || llega(), 350); else { pide("toque"); llama("puerta"); setTimeout(() => { if (!cerrado && fase === "libre") di("quien"); }, 450); espero(); }
  return { para, medio, get estado() { return { g, vivos, honor, tipo, fase, hallados, leidas, pistas }; } };
}
