// La fiesta de los revueltos. Una sola regla: se cambia una sílaba, se toca la puerta y sale quien diga el nombre.
// La primera sílaba trae la cabeza y la segunda el cuerpo. Todo el que sale es bienvenido; la fiesta empieza cuando llegan los que faltaban. Sin puntos, vidas ni reloj.
import { calla, ruido } from "./voz.js"; import { bicho, existe, mitad, sirve } from "./bichos.js"; import { marimba, toc, golpe, crujido } from "./marimba.js";
const espera = ms => new Promise(r => setTimeout(r, ms)), azar = l => l[Math.random() * l.length | 0];
const T = {
  es: { salir: "Salir", toque: "Toque la puerta", cambie: "Cambie una sílaba", libre: "¿Quién más viene?", falta: "Falta", foto: "Toque a sus invitados", otra: "Otra fiesta", sube: "Otra", p_foto: "Busque al que falta", p_sombra: "¿De quién es la sombra?", p_voz: "Escuche. ¿Quién falta?", p_letrero: "Lea y ármelo", lema: "Cambie una sílaba y vea quién sale.", empezar: "Empezar", letras: "Lecciones de letras" },
  en: { salir: "Exit", toque: "Knock on the door", cambie: "Change a syllable", libre: "Who else is coming?", falta: "Missing", foto: "Tap your guests", otra: "Another party", sube: "Another", p_foto: "Find who’s missing", p_sombra: "Whose shadow is it?", p_voz: "Listen. Who’s missing?", p_letrero: "Read it and build it", lema: "Read Spanish: change a syllable, see who comes out.", empezar: "Start", letras: "Letter lessons" },
  ko: { salir: "나가기", toque: "문을 두드려 보세요", cambie: "음절을 바꿔 보세요", libre: "또 누가 올까요?", falta: "안 온 손님", foto: "손님을 눌러 보세요", otra: "파티 또 하기", sube: "다른 것", p_foto: "안 온 손님을 찾아보세요", p_sombra: "누구의 그림자일까요?", p_voz: "잘 듣고 찾아보세요", p_letrero: "읽고 만들어 보세요", lema: "음절을 바꾸면 다른 동물이 나와요. 스페인어 읽기 놀이", empezar: "시작", letras: "글자 배우기" }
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
const OREJA = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 24v16h11l15 13V11L19 24z" fill="#22317A"/><path d="M43 22c6 5 6 15 0 20M50 14c11 9 11 27 0 36" fill="none" stroke="#22317A" stroke-width="5" stroke-linecap="round"/></svg>`;
// Cada fiesta suma vecinos y cambia la pista del que falta: su foto, su sombra, su voz o su nombre escrito.
const VECINOS = [[["ga", "mo", "pa", "sa"], ["to", "no", "po"]], [["va"], ["ca"]], [["fo"], []], [["ra"], ["na"]], [["lo"], ["ro"]]];
const PISTAS = [["foto", "letrero", "letrero"], ["voz", "voz", "sombra", "voz"], ["letrero", "letrero", "voz", "letrero"], ["sombra", "letrero", "voz", "letrero"]];
const barrio = n => VECINOS.slice(0, n + 1).reduce((a, [c, d]) => [[...a[0], ...c], [...a[1], ...d]], [[], []]);
const nombre = x => x.c + x.d, saludo = x => ["hola-" + nombre(x), "son-" + x.c];
const anima = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
const confeti = donde => { const f = document.createElement("div"); f.className = "confeti"; f.innerHTML = Array.from({ length: 34 }, (_, i) => `<i style="--x:${(Math.random() * 200 - 100) | 0}%;left:${Math.random() * 100 | 0}%;--d:${(Math.random() * .35).toFixed(2)}s;--g:${(Math.random() * 900 - 450) | 0}deg;--t:${(1.1 + Math.random() * .9).toFixed(2)}s" class="k${i % 3}"></i>`).join(""); donde.append(f); setTimeout(() => f.remove(), 2600); };

export function portada(raiz, { idioma = "es", idiomas = [], elige, empezar, letras } = {}) {
  const t = T[idioma] || T.es, vistos = [["mo", "to"], ["ga", "po"], ["pa", "no"], ["va", "na"], ["sa", "ca"], ["lo", "po"]]; let i = 0;
  raiz.innerHTML = `<main class="cubierta"><section class="pista-f"><nav class="idiomas">${idiomas.map(([k, n]) => `<button class="chip ${k === idioma ? "si" : ""}" data-i="${k}" lang="${k}">${n}</button>`).join("")}</nav><p class="rotulo" lang="es"></p><div class="actor"></div></section><section class="mando"><h1 lang="es">primer renglón</h1><p class="lema">${t.lema}</p><button class="gran">${t.empezar}</button>${letras ? `<button class="enlace">${t.letras}</button>` : ""}</section></main>`;
  const $ = s => raiz.querySelector(s), pon = () => { const [c, d] = vistos[i++ % vistos.length], a = $(".actor"); if (!a) return clearInterval(rel); a.className = "actor baila m-" + d; a.innerHTML = bicho(c, d); $(".rotulo").innerHTML = `<b class="ya">${c}</b><b>${d}</b>`; }, rel = setInterval(pon, 2200); pon();
  $(".gran").onclick = () => { clearInterval(rel); empezar?.(); }; if (letras) $(".enlace").onclick = () => { clearInterval(rel); letras(); }; $(".idiomas").onclick = e => { const b = e.target.closest("[data-i]"); if (b) { clearInterval(rel); elige?.(b.dataset.i); } };
}

export function fiesta(raiz, { idioma = "es", vuelta = 0, salir, fin, otra } = {}) {
  const t = T[idioma] || T.es, [cab, cue] = barrio(vuelta), pistas = PISTAS[Math.min(vuelta, PISTAS.length - 1)];
  const oidas = new Set(); // sílabas que ya sonaron: solo con ellas se pide leer sin voz
  const salieron = new Set(); let ayuda = false, vivos = [], cerrado = false, fase = "libre", honor = null, tipo = "foto", hallados = 0, fallos = 0, apura = () => {}, corte = Promise.resolve();
  let g = vuelta ? { c: azar(cab), d: azar(cue) } : { c: "ga", d: "to" }; while (!sirve(g.c, g.d)) g.d = azar(cue);
  raiz.innerHTML = `<main class="casona"><section class="calle"><div class="casa-f"><img src="img/fiesta/casa.webp" alt=""><div class="cola" aria-hidden="true"></div><button class="vano" aria-label="${t.toque}"><span class="quien-f"></span><i class="hoja arriba"></i><i class="hoja abajo"></i></button><p class="rotulo" lang="es"></p></div>
    <button class="sale-f" aria-label="${t.salir}">${EQUIS}</button><button class="falta" hidden></button></section><section class="mando"><p class="dice-f"></p><div class="juego"><button class="silaba" data-s="c"></button><button class="silaba" data-s="d"></button></div></section></main>`;
  const $ = s => raiz.querySelector(s), calle = $(".calle"), vano = $(".vano"), quien = $(".quien-f"), rot = $(".rotulo"), dice = $(".dice-f"), juego = $(".juego"), cola = $(".cola"), falta = $(".falta");
  const di = async (...k) => { if (cerrado) return false; k.forEach(x => (cab.includes(x) || cue.includes(x)) && oidas.add(x)); return voz(...k); }, esta = x => vivos.find(v => nombre(v) === nombre(x)), dibujos = () => honor && tipo === "letrero";
  const puerta = (a, b) => { vano.classList.toggle("a1", !!a); vano.classList.toggle("a2", !!b); };
  const escribe = (x, m = 0) => { rot.innerHTML = !m && dibujos() ? `<b>?</b>` : `<b class="${m & 1 ? "ya" : ""}">${x.c}</b><b class="${m & 2 ? "ya" : ""}">${x.d}</b>`; };
  const cara = k => { const b = juego.querySelector(`[data-s=${k}]`); b.innerHTML = `${FLECHA}<b lang="es">${dibujos() ? mitad(k, g[k]) : g[k]}</b>${FLECHA}`; b.setAttribute("aria-label", `${t.sube}: ${g[k]}`); b.classList.toggle("dibujo", !!dibujos()); };
  const pide = k => { dice.textContent = t[k]; anima(dice, "entra"); }, llama = que => { vano.classList.toggle("llama-p", que === "puerta"); juego.querySelectorAll(".silaba").forEach(b => b.classList.toggle("llama", que === b.dataset.s)); };

  function cambia(k, hacia) { // la sílaba gira y se oye; quién vive detrás se sabe hasta que abre
    if (cerrado || fase === "abre") return; const l = k === "c" ? cab : cue; let i = l.indexOf(g[k]), x; do { i = (i + hacia + l.length) % l.length; x = { ...g, [k]: l[i] }; } while (!sirve(x.c, x.d)); g = x; apura();
    const b = juego.querySelector(`[data-s=${k}]`); b.classList.remove("sube", "baja"); cara(k); anima(b, hacia > 0 ? "sube" : "baja"); if (fase === "libre") { escribe(g); llama("puerta"); } ruido("pop"); if (!dibujos()) di(g[k]); }
  const pista = async solo => { if (!honor) return; if (tipo === "voz") return di(...(solo ? [] : ["escuche", 80]), nombre(honor)); if (solo && tipo === "letrero") { ayuda = true; falta.classList.add("lee"); await di(honor.c, 60, honor.d); return falta.classList.remove("lee"); } return di({ foto: "falta", sombra: "sombra", letrero: "lea" }[tipo]); };
  // Para leer sin voz: un animal de verdad que no haya salido, con sílabas ya oídas si se puede.
  const porLeer = () => cab.flatMap(c => cue.map(d => ({ c, d }))).filter(x => existe(x.c, x.d) && !salieron.has(nombre(x))).map(x => [oidas.has(x.c) + oidas.has(x.d) - (x.c === g.c && x.d === g.d ? 3 : 0) + Math.random() * .5, x]).sort((a, b) => b[0] - a[0])[0]?.[1];
  function llega() { // aparece el cartel del que falta
    tipo = pistas[hallados]; honor = tipo === "letrero" ? porLeer() : null; let n = 0; if (!honor) do honor = { c: azar(cab), d: azar(cue) }; while (n++ < 99 && (!sirve(honor.c, honor.d) || existe(honor.c, honor.d) || esta(honor) || honor.c === g.c || honor.d === g.d)); fallos = 0; ayuda = false;
    falta.hidden = false; falta.className = "falta t-" + tipo; falta.innerHTML = `<span class="cinta" lang="${idioma}">${t.falta}</span><span class="medio">${tipo === "voz" ? OREJA : tipo === "letrero" ? `<span class="nombre" lang="es"><b>${honor.c}</b><b>${honor.d}</b></span>` : bicho(honor.c, honor.d)}</span>`; anima(falta, "entra"); cara("c"); cara("d"); escribe(g); pide("p_" + tipo); llama(""); pista(); }

  async function toca() {
    if (cerrado || fase === "abre") return; if (fase === "baila") return apura(); fase = "abre"; llama(""); salieron.add(nombre(g)); calle.classList.add("ocupada"); const x = { ...g }, ya = esta(x), es = honor && nombre(honor) === nombre(x); dice.textContent = "";
    calla(); voz(); toc(); anima(calle, "golpea"); await espera(430); if (cerrado) return;
    quien.className = "quien-f dentro" + (ya ? " alreves" : ""); quien.innerHTML = bicho(x.c, x.d); if (ya) cola.children[vivos.indexOf(ya)]?.classList.add("salio");
    escribe(x, 1); crujido(); puerta(1, 0); await di(x.c); if (cerrado) return; escribe(x, 3); crujido(); puerta(1, 1); await di(x.d); if (cerrado) return;
    corte = new Promise(r => { apura = r; }); fase = "baila"; quien.className = `quien-f baila m-${x.d}${ya ? " alreves" : ""}`; golpe(existe(x.c, x.d) || es);
    if (es) { falta.classList.add("vino"); confeti(calle); ruido("sorpresa"); cola.classList.add("saltan"); }
    await Promise.race([corte, di(40, ...(es ? [tipo === "letrero" && !ayuda ? "leyo" : "si"] : ya ? ["otravez"] : []), ...(ya ? ["son-" + x.c] : saludo(x))).then(() => espera(200))]); if (cerrado) return; apura = () => {};
    quien.className = "quien-f seva" + (ya ? " alreves" : ""); await espera(330); if (cerrado) return; quien.innerHTML = ""; cola.classList.remove("saltan"); cola.querySelectorAll(".salio").forEach(e => e.classList.remove("salio"));
    if (!ya) { if (vivos.length >= 5) { const v = vivos.findIndex(z => !z.h); if (v >= 0) { vivos.splice(v, 1); cola.children[v].remove(); } } vivos.push({ ...x, h: es }); cola.insertAdjacentHTML("beforeend", `<span>${bicho(x.c, x.d)}</span>`); ruido("pop"); }
    puerta(0, 0); crujido(); escribe(g); calle.classList.remove("ocupada"); fase = "libre";
    if (es) { honor = null; if (++hallados >= pistas.length) { fase = "abre"; await espera(500); return cerrado || todos(); } falta.hidden = true; return llega(); }
    if (honor) { const c = x.c === honor.c, d = x.d === honor.d; if (c) falta.classList.add("c-ok"); if (d) falta.classList.add("d-ok"); fallos++; pide("p_" + tipo); if (c || d) di("casi"); else if (fallos % 2 === 0) pista(true); return; }
    if (!vuelta && vivos.length < 2) { pide("cambie"); llama("c"); return di("cambie"); } llega();
  }
  // Ya vinieron todos: bailan. Aquí termina, sin contador ni prisa por seguir.
  async function todos() {
    const l = [...vivos].slice(-5), alto = l.length;
    raiz.innerHTML = `<main class="casona festejo"><section class="pista-f n${alto}"><button class="sale-f" aria-label="${t.salir}">${EQUIS}</button>${l.map((x, i) => `<button class="inv i${i} baila m-${x.d}" data-i="${i}" lang="es">${bicho(x.c, x.d)}<b>${nombre(x)}</b></button>`).join("")}</section><div class="mando"><p class="dice-f entra">${t.foto}</p><button class="gran otra">${t.otra}</button></div></main>`;
    confeti($(".pista-f")); $(".pista-f").onclick = e => { if (e.target.closest(".sale-f")) return cierra(); const b = e.target.closest(".inv"); if (!b) return; const x = l[b.dataset.i]; anima(b, "brinco"); di(nombre(x), 60, "son-" + x.c); };
    $(".otra").onclick = () => { para(); otra?.(); }; fin?.(vuelta + 1, l.map(nombre)); await di("fiesta"); if (!cerrado) marimba.toca();
  }
  const para = () => { cerrado = true; calladita(); }, cierra = () => { para(); salir?.(); };
  $(".sale-f").onclick = cierra; vano.onclick = toca; falta.onclick = () => { if (fase === "libre") { anima(falta, "entra"); pista(true); } }; let y0 = null, movio = false;
  juego.onpointerdown = e => { y0 = e.clientY; movio = false; }; juego.onpointerup = e => { const b = e.target.closest(".silaba"); if (b && y0 !== null && Math.abs(e.clientY - y0) > 22) { movio = true; cambia(b.dataset.s, e.clientY < y0 ? 1 : -1); } y0 = null; };
  juego.onclick = e => { const b = e.target.closest(".silaba"); if (!b) return; if (movio) { movio = false; return; } const r = b.getBoundingClientRect(); cambia(b.dataset.s, e.clientY > r.top + r.height * .72 ? -1 : 1); };
  cara("c"); cara("d"); escribe(g); if (vuelta) setTimeout(() => cerrado || llega(), 350); else { pide("toque"); llama("puerta"); setTimeout(() => { if (!cerrado && fase === "libre") di("quien"); }, 450); }
  return { para, get estado() { return { g, vivos, honor, tipo, fase, hallados }; } };
}
