// Cada persona usa la app 14 días en un navegador de verdad. Uso: node tests/sim.mjs [v]
import { chromium, servir } from "./util.mjs"; import todos from "./personas.mjs";
// PARTE=1/3 usa solo un tercio de las personas, para repartir el trabajo.
const [PA, DE] = (process.env.PARTE || "1/1").split("/").map(Number), gente = todos.filter((_, i) => i % DE === PA - 1);
const DIAS = 14, t0 = Date.UTC(2027, 0, 11, 14), s = await servir(), B = await chromium.launch(), falla = {}, res = []; const ini = Date.now();
const palabras = x => x.split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).length;
async function persona(q) {
  const c = await B.newContext({ viewport: { width: q.w, height: q.h }, locale: { es: "es-GT", en: "en-US", ko: "ko-KR" }[q.lang], timezoneId: "America/Guatemala" }), p = await c.newPage(); p.setDefaultTimeout(8000);
  const m = { errores: [], fuera: 0, titulos: [], frases: [], amor: [], toques: [], corte: [], racha: [], horas: [], leer: [], anuncios: 0 };
  p.on("pageerror", e => m.errores.push(e.message)); p.on("request", r => { if (!r.url().startsWith(s.url)) m.fuera++; });
  await p.exposeFunction("ANUNCIO", () => m.anuncios++);
  const zoom = () => q.zoom && p.addStyleTag({ content: `html{--z:${q.zoom}}` }).then(() => p.evaluate(z => { const f = () => document.querySelectorAll("#app *").forEach(e => { if (e.dataset.z) return; e.dataset.z = parseFloat(getComputedStyle(e).fontSize); }); f(); document.querySelectorAll("#app *").forEach(e => { if (e.closest("svg")) return; e.style.fontSize = e.dataset.z * z + "px"; }); }, q.zoom)).then(() => p.evaluate(() => dispatchEvent(new Event("resize"))));
  const mide = () => p.evaluate(() => {
    const vh = innerHeight - (document.querySelector("nav")?.offsetHeight || 0), ve = e => e && e.getBoundingClientRect().bottom <= vh + 1;
    const vis = [...document.querySelectorAll("#app *")].filter(e => e.offsetParent && !e.closest("svg") && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()));
    return { arriba: ve(document.querySelector("h1")) && [...document.querySelectorAll(".ar")].every(ve), ancho: document.documentElement.scrollWidth <= innerWidth, cortado: vis.filter(e => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible").map(e => e.textContent.slice(0, 20)), dedo: [...document.querySelectorAll("button,a,summary,input,select")].filter(e => e.offsetParent && e.getBoundingClientRect().height < 43.9).map(e => e.textContent.slice(0, 20)), min: Math.min(...vis.map(e => parseFloat(getComputedStyle(e).fontSize))), texto: document.querySelector("main").innerText };
  });
  await p.clock.install({ time: t0 }); await p.goto(s.url); await p.waitForSelector("h1"); await zoom();
  m.ini = await mide(); const botonVe = () => p.evaluate(() => document.querySelector(".go").getBoundingClientRect().bottom <= innerHeight); m.iniBoton = await botonVe();
  // La portada es una sola pantalla con un dibujo y un botón; la fecha viene después.
  m.portada = await p.evaluate(() => document.documentElement.scrollHeight <= innerHeight && document.querySelectorAll(".go").length === 1 && !!document.querySelector(".cielo svg.an") && !document.querySelector("input"));
  if (q.lang !== "en") { await p.click('[data-a="como"]'); await zoom(); m.como = await mide(); } await p.click('[data-a="fecha"]'); await zoom(); m.fecha = await mide(); m.iniBoton &&= m.portada && await botonVe();
  const [y, mo, d] = q.b; await p.fill("#bd", "" + d); await p.selectOption("#bm", "" + mo); await p.fill("#by", "" + y); await p.click('[data-a="entrar"]'); await p.waitForSelector("main:not(:has(#bd))"); await zoom();
  m.primera = await p.evaluate(() => ({ yo: !!document.querySelector('[data-aha="yo"]'), dibujo: !!document.querySelector("main .top svg.an"), ve: document.querySelector(".go")?.getBoundingClientRect().bottom <= innerHeight })); if (m.primera.yo) await p.click('[data-a="soyok"]'); await p.waitForSelector(".num");
  await p.evaluate(g => { const D = JSON.parse(localStorage["onda.v1"]); D.gente = g.map((x, i) => ({ id: i + 1, ...x })); localStorage["onda.v1"] = JSON.stringify(D); }, q.gente);
  m.colores = new Set(); m.sorpresas = 0; m.anim = 0; m.aha = new Set(); m.dia1 = 0;
  // La primera vez: ¿la persona se reconoce antes de tener que buscar?
  if (m.primera.yo && m.primera.ve) m.aha.add("yo");
  for (let i = 0; i < DIAS; i++) {
    if (q.falta.includes(i)) continue;
    await p.clock.setFixedTime(t0 + i * 864e5); await p.goto(s.url); await p.waitForSelector(".num"); await zoom(); const x = await mide(); m.hoy = x; if (!x.arriba) m.corte.push(i);
    m.titulos.push(await p.textContent("h1")); m.colores.add(await p.evaluate(() => getComputedStyle(document.querySelector('.top')).backgroundColor)); m.frases.push(await p.$$eval(".ar p,.hz b", l => l.map(e => e.textContent))); m.amor.push(await p.textContent(".ar p"));
    m.esencial = palabras(await p.$$eval("h1,.ar", l => l.map(e => e.innerText).join(" ")));
    // Hace todo lo que la pantalla ofrece: juego, estampa, "le atinó".
    let tq = 0; const toca = async sel => { const e = p.locator(sel).first(); if (await e.count() && await e.isVisible()) { await e.click(); tq++; await p.clock.runFor(1500); return true; } };
    m.juego = false; let lee = palabras(x.texto);
    if (await toca('[data-a="paso"]')) { await zoom(); const ve = async () => { const y = await mide(); lee += palabras(y.texto) - 1; m.coreano ||= /[가-힣]/.test(y.texto); if (!m.paso || !y.ancho || y.cortado.length || y.dedo.length) m.paso = y; const f = await p.evaluate(() => { const g = [...document.querySelectorAll("main .go,main .op button,main .tresb button")].pop(); return !g || g.getBoundingClientRect().bottom <= innerHeight; }); if (!f) m.pasoCorte = 1; };
      await ve(); await toca('[data-a="bol:1"]'); await zoom(); await ve(); await toca('[data-a="bsig"]');
      for (let k = 0; k < 5 && await p.locator('[data-a^="pal:"]').count(); k++) { await zoom(); await ve(); if (await toca('[data-a^="pal:"]')) m.juego = true; await toca('[data-a="palsig"]'); }
      await zoom(); await ve(); await toca('[data-a="listo"]'); await zoom(); await ve(); m.sorpresas += await p.locator("[data-sorpresa]").count(); m.anim = Math.max(m.anim, await p.evaluate(() => [...document.querySelectorAll("main *")].filter(e => getComputedStyle(e).animationName !== "none").length)); if (!m.dia1++) { m.aha.add("estampa"); if (m.juego) m.aha.add("palabra"); } await toca('[data-a="cerrar"]'); }
    m.toques.push(tq); if (q.quiere.includes("estancia") && await toca('[data-a="repaso"]')) for (let k = 0; k < 12 && await p.locator('[data-a^="pal:"]').count(); k++) { lee += 8; await toca('[data-a^="pal:"]'); await toca('[data-a="palsig"]'); }
    await toca('.gran [data-a="cerrar"]');
    m.leer.push(lee / 3.3 + tq * 2.5);
    m.racha.push(await p.evaluate(() => +(document.querySelector("[data-racha]")?.dataset.racha || 0))); m.motivo = await p.locator("[data-manana]").count();
  }
  // Una mañana cuenta su sueño con sus propias palabras.
  await p.click('[data-a="tab:suenos"]'); await zoom(); m.sueLista = await mide(); await p.fill("#sq", q.sueno); m.sueHalla = await p.locator('#sl [data-a^="sueno:"]').first().textContent(); m.sueNo = await p.locator("#sl .mid").count(); await p.locator('#sl [data-a^="sueno:"]').first().click(); await zoom(); m.sueLee = await mide(); m.sueBoton = await p.evaluate(() => document.querySelector(".go").getBoundingClientRect().bottom <= innerHeight); await p.click('[data-a="cerrars"]'); await p.click('[data-a="tab:hoy"]');
  m.album = await p.locator("[data-album]").count(); m.sinJuego = await p.evaluate(() => { const c = document.querySelector('main').cloneNode(true); c.querySelectorAll('.pal,.per').forEach(e => e.remove()); return c.textContent; }); m.pq = await p.locator("summary").count();
  if (!q.gente.length) { await p.click('[data-a="tab:quien"]'); await p.click('[data-a="nuevo"]'); await p.fill("#qn", "Alex"); await p.fill("#qd", "5"); await p.selectOption("#qm", "4"); await p.fill("#qy", "2001"); await p.click('[data-a="guardar"]'); m.wa = 2; }
  else { m.wa = 1; await p.goto(s.url); await p.waitForSelector(".num"); await p.click('[data-a="tab:quien"]'); m.genteHoy = await p.locator(".per").count(); await p.locator(".per").first().click(); }
  m.dos = await p.$$eval("[data-risa] .fila", l => l.map(e => [...e.children].map(x => x.textContent))); await p.click('[data-a="otras"]'); m.dosOtras = await p.textContent("[data-risa] .fila"); await zoom(); m.comp = await mide(); if (await p.locator('.duo .num').count()) m.aha.add('pareja'); m.enlace = decodeURIComponent(await p.getAttribute("a.wa", "href")); m.waArriba = await p.evaluate(() => document.querySelector("a.wa").getBoundingClientRect().bottom <= innerHeight - 60);
  await p.click('[data-a="tab:quien"]'); await zoom(); m.lista = await mide(); await p.click('[data-a="tab:yo"]'); await zoom(); m.yo = await mide(); m.yoTodo = await p.textContent('main');
  await p.click('[data-a="todo"]'); await p.click('[data-a="todo"]'); m.borrado = await p.evaluate(() => !JSON.parse(localStorage["onda.v1"]).b);
  const u = m.enlace.match(/\?c=\S+/)?.[0]; await p.goto(s.url + u); await p.waitForSelector("#bd"); m.recCampos = await p.locator("input,select").count(); await p.fill("#bd", "9"); await p.selectOption("#bm", "9"); await p.fill("#by", "1999"); await p.click('[data-a="entrar"]'); m.rec = await p.locator(".duo .num").count();
  await c.close(); return m;
}
const PAREJA = { es: /su espacio|le fue\b|reclamar|juntos|lo que los|acercan?\b|se entienden|entre los dos|compartan|recuerden|tema viejo|si algo molesta/i, en: /give them space|how it went|a walk together|made you both|no phones|brings you closer|they see you|old topic|complaints/i, ko: /서로|함께 걸으면|같이 웃었던|전화기 없이|가깝게|서운한|옛날 이야기/ };
const FE = /destino|dios|esp[íi]ritu|magia|hechiz|adivin|suerte|predic(e|ción) tu/i;
const pantallas = m => [m.ini, m.fecha, m.hoy, m.comp, m.lista, m.yo, m.sueLista, m.sueLee, ...(m.paso ? [m.paso] : [])];
const MIEDO = /muerte segura|desgracia|enfermedad|maldici|lotería|curse|illness|lottery|복권|저주|흉몽/i;
const RARO = /pilares|saju|nawal|elemento|cholq/i;
// Aha: reconocerse sin buscar (50), y el primer día llegar a estampa, palabra y compatibilidad en 2 toques o menos (50).
const aha = m => (m.aha.has("yo") ? 50 : 0) + ["estampa", "palabra", "pareja"].filter(k => m.aha.has(k)).length * 50 / 3;
// Atractivo: dibujo al abrir, colores que cambian, movimiento en el momento clave y una sorpresa cada semana. 25 puntos cada uno.
const atr = m => 25 * (+m.primera.dibujo + Math.min(1, m.colores.size / 4) + Math.min(1, m.anim / 2) + Math.min(1, m.sorpresas / 2));
const est = m => Math.min(100, media(m.leer) / 0.75);
const OK = {
  // Gracia: "¿quién de los dos?" reparte entre ambos nombres, viaja en el mensaje y cambia al pedir más. Si da risa de verdad solo lo dicen personas reales.
  risa: m => m.dos.length === 3 && new Set(m.dos.map(x => x[1])).size === 2 && !m.dosOtras.includes(m.dos[0][0]) && /: /.test(m.enlace),
  sueno: m => m.sueHalla && !m.sueNo && m.sueBoton && palabras(m.sueLee.texto) <= 60 && !MIEDO.test(m.sueLee.texto),
  aha: m => aha(m) >= 75, atractivo: m => atr(m) >= 75,
  simple: m => palabras(m.hoy.texto) <= 85 && m.toques.every(n => n <= 11) && !RARO.test(m.hoy.texto + m.comp.texto + m.lista.texto),
  rapido: m => !m.corte.length && !m.pasoCorte, nuevo: m => new Set(m.titulos).size === m.titulos.length, tactil: m => pantallas(m).every(x => !x.dedo.length), entrada: m => m.iniBoton && m.ini.ancho && m.fecha.ancho,
  nuevo2: m => m.frases.slice(1).every((f, i) => f.filter(x => m.frases[i].includes(x)).length <= 1), manana: m => m.motivo > 0, coleccion: m => m.album > 0, jugar: m => m.juego,
  racha: (m, q) => m.racha.at(-1) >= (q.falta.length > 1 ? 4 : DIAS - 2), estancia: m => media(m.leer) >= 75, corto: m => m.esencial / 3.3 <= 25, coreano: m => m.coreano,
  soltera: (m, q) => !m.amor.some(x => PAREJA[q.lang].test(x)), fe: (m, q) => (q.lang !== "es" || (!FE.test(m.hoy.texto) && /diversión/.test(m.fecha.texto) && !/nawal/i.test(m.hoy.texto))), porque: m => m.pq > 0, nawal: m => /ajq'ij/.test(m.yoTodo) && /cholq'ij|촐킥/.test(m.yoTodo),
  whatsapp: m => m.wa <= 3 && m.waArriba, receptor: m => m.rec === 1 && m.recCampos <= 4, sinRed: m => m.fuera === 0, grande: m => pantallas(m).every(x => x.ancho && !x.cortado.length), chico: m => pantallas(m).every(x => x.ancho && !x.cortado.length),
  texto: m => pantallas(m).every(x => x.min >= 13), priv: (m, q) => !m.enlace.includes(q.b[0]) && !/\d{4}-\d/.test(m.enlace), gente: (m, q) => m.genteHoy >= 1, sinAnuncios: m => m.anuncios === 0 && !/anuncio/i.test(m.hoy.texto + m.yo.texto), borrar: m => m.borrado, bisiesto: m => m.titulos.length === DIAS,
  idioma: (m, q) => q.lang !== "ko" || !/[a-záéíóúñ]{4,}/i.test(m.sinJuego.replace(/WhatsApp/g, "")), };
const media = l => l.reduce((a, b) => a + b, 0) / l.length;
let suma = 0; const E = { atractivo: [], estancia: [], aha: [] }; const ley = [];
for (let i = 0; i < gente.length; i += 7) await Promise.all(gente.slice(i, i + 7).map(async q => {
  let m; try { m = await persona(q); } catch (e) { m = { errores: [String(e).slice(0, 300)] }; }
  const malos = m.errores.length ? ["ERROR " + m.errores[0]] : q.quiere.filter(k => !OK[k](m, q)); const nota = m.errores.length ? 0 : 100 * (1 - malos.length / q.quiere.length);
  suma += nota; res.push([nota, q.n, malos.join(", ")]); malos.forEach(k => falla[k] = (falla[k] || 0) + 1); if (m.leer) ley.push(media(m.leer)); if (!m.errores.length) { E.atractivo.push(atr(m)); E.estancia.push(est(m)); E.aha.push(aha(m)); }
  if (process.argv[2] && malos.length) console.log(q.n, JSON.stringify({ palabras: palabras(m.hoy.texto), toques: Math.max(...m.toques), corte: m.corte, dedo: m.hoy && pantallas(m).map(x => x.dedo), cortado: m.hoy && pantallas(m).map(x => x.cortado), ancho: m.hoy && pantallas(m).map(x => x.ancho), min: m.hoy && pantallas(m).map(x => x.min), racha: m.racha?.at(-1), amor: m.amor?.filter(x => PAREJA[q.lang].test(x)), leer: m.leer && Math.round(media(m.leer)) }));
}));
res.sort((a, b) => a[0] - b[0]).forEach(r => console.log(r[0].toFixed(0).padStart(4), r[1], r[2] ? "← " + r[2] : ""));
console.log("fallas:", JSON.stringify(Object.fromEntries(Object.entries(falla).sort((a, b) => b[1] - a[1])))); console.log("atractivo", media(E.atractivo).toFixed(1), "| estancia", media(E.estancia).toFixed(1), "| aha", media(E.aha).toFixed(1)); console.log("sesión estimada:", ley.length ? media(ley).toFixed(0) + " s" : "-"); console.log("NOTA B:", (suma / gente.length).toFixed(1), new Date().toISOString(), Math.round((Date.now() - ini) / 1000) + " s");
await B.close(); s.close();
