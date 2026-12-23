// Compara la app con 18 apps rivales (tiendas de Guatemala, México, Corea y EE. UU., 23-12-2026). Uso: node tests/competencia.mjs
// "apps" = cuántas de las 18 lo anuncian en su ficha. No se instalaron: es lo que prometen, no lo que cumplen.
// Lo que ofrecen se comprueba usando nuestra app; lo que decidimos no hacer lleva su razón y no suma.
import fs from "node:fs"; import { chromium, servir, sembrar } from "./util.mjs";
const s = await servir(), B = await chromium.launch(), R = new URL("..", import.meta.url), lee = f => fs.readFileSync(new URL(f, R), "utf8");
const p = await (await B.newContext({ viewport: { width: 360, height: 740 }, locale: "es-GT", timezoneId: "America/Guatemala" })).newPage(); let fuera = 0; p.on("request", r => { if (!r.url().startsWith(s.url)) fuera++; });
const hay = x => p.locator(x).count(), P = {};
await p.goto(s.url); P.idiomas = await p.evaluate(() => [...document.querySelectorAll(".len button")].map(b => b.textContent).join()) === "Español,English,한국어";
let toques = 0; const toca = async x => { await p.locator(`[data-a^="${x}"]`).first().click(); toques++; };
await p.fill("#bd", "17"); await p.selectOption("#bm", "5"); await p.fill("#by", "1998"); P.sinCuenta = !await hay("input[type=email],input[type=password],input[type=tel]"); await toca("entrar"); P.diario = await hay(".num") > 0 && toques <= 1;
await toca("paso"); await toca("bol:"); await toca("bsig"); while (await hay('[data-a^="pal:"]')) { await toca("pal:"); await toca("palsig"); } await toca("listo"); await toca("cerrar"); P.racha = await hay("[data-racha]") > 0;
await toca("tab:suenos"); P.suenos = await hay('[data-a^="sueno:"]') >= 8;
await toca("tab:quien"); await toca("nuevo"); await p.fill("#qd", "3"); await p.selectOption("#qm", "11"); await p.fill("#qy", "1996"); await toca("guardar"); P.compat = await hay(".duo .num") > 0; const enlace = await p.getAttribute("a.wa", "href");
await p.goto(s.url + "?c=" + encodeURIComponent(decodeURIComponent(enlace).match(/\?c=(\S+)/)[1])); P.amigos = await hay(".duo .num") > 0; await toca("tab:yo"); P.idiomaYo = await p.evaluate(() => document.querySelector(".len").getBoundingClientRect().bottom < innerHeight - 60);
await toca("tab:mas"); P.anio = await hay('[data-a="anio"]') > 0; if (P.anio) { await toca("anio"); P.anio = await hay(".anio h1") > 0; }
await toca("cerrar"); await toca("dias"); P.dias = await hay(".cal .si") > 0; await toca("tab:mas"); await toca("carta"); await toca("saca:"); P.tarot = await hay(".naipe") > 0; await toca("tab:mas"); await toca("mano"); for (let i = 0; i < 3; i++) await toca("parece:"); P.mano = await hay(".dice p") === 3;
P.aviso = /LocalNotifications/.test(lee("www/app.js")); P.widget = /HoyWidget/.test(lee("android-extra/preparar.sh")) && fs.existsSync(new URL("android-extra/java/HoyWidget.java", R));
P.sinRed = fuera === 0; const peso = d => fs.readdirSync(new URL(d, R), { withFileTypes: true }).reduce((a, f) => a + (f.isDirectory() ? peso(d + f.name + "/") : fs.statSync(new URL(d + f.name, R)).size), 0); P.ligera = peso("www/") < 2e6;
const LISTA = [ // clave, qué es, cuántas rivales, peso
  ["diario", "Lectura de cada día", 15, 15], ["compat", "Compatibilidad", 15, 15], ["anio", "Lectura del año", 11, 11], ["amigos", "Compartir con amistades", 10, 10], ["suenos", "Sueños", 8, 8], ["tarot", "Tarot", 8, 8], ["dias", "Calendario de días buenos", 4, 4], ["mano", "Mano o rostro (sin cámara)", 2, 2], ["aviso", "Aviso diario", 3, 3], ["widget", "Widget en la pantalla de inicio", 3, 3], ["racha", "Racha", 1, 1],
  // Quejas repetidas en las reseñas de las rivales, que aquí deben estar resueltas.
  ["sinCuenta", "Se usa sin crear cuenta (queja: Co-Star, Forceteller)", 0, 6], ["sinRed", "Funciona sin internet (queja: errores de conexión)", 0, 6], ["idiomas", "Tres idiomas a la vista (queja: lecturas en inglés)", 0, 6], ["idiomaYo", "Cambiar de idioma sin buscar", 0, 3], ["ligera", "Pesa menos de 2 MB (rivales: 44 a 488 MB)", 0, 3]];
const NO = [["Chat con IA o asesor", 12, "cuesta por mensaje y manda datos afuera"]];
let a = 0, b = 0; for (const [k, n, r, w] of LISTA) { b += w; if (P[k]) a += w; console.log(P[k] ? "✓" : "✗", n, r ? `· ${r} de 18 rivales` : ""); } for (const [n, r, x] of NO) console.log("–", n, `· ${r} de 18 · no se hace: ${x}`);
console.log("NOTA D:", (100 * a / b).toFixed(1), new Date().toISOString()); await B.close(); s.close();
