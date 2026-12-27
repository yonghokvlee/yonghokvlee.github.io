// Capturas: node tests/shot.mjs <carpeta> [idioma] [ancho] [alto] [escala]
import { chromium, servir, sembrar } from "./util.mjs";
const [dir, lang = "es", w = 360, h = 740, k = 1] = process.argv.slice(2); const s = await servir(), B = await chromium.launch();
const c = await B.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +k, locale: lang, reducedMotion: "reduce" }), p = await c.newPage(); p.on("pageerror", e => console.log("ERROR", e.message));
const f = (n, full = true) => p.screenshot({ path: `${dir}/${lang}-${n}.png`, fullPage: full });
await p.goto(s.url); await p.waitForSelector("h1"); await f("inicio", false); await p.fill("#bd", "15"); await p.selectOption("#bm", "5"); await p.fill("#by", "1995"); await p.click('[data-a="entrar"]'); await p.waitForSelector(".num"); await f("primera", false);
await sembrar(p, lang); await p.goto(s.url); await p.waitForSelector(".num"); await f("hoy", false); await f("hoy-todo");
await p.click('[data-a="paso"]'); await f("p1", false); await p.click('[data-a="bol:0"]'); await f("p2", false); await p.click('[data-a="bsig"]'); await p.click('[data-a^="pal:"]'); await f("p3", false); await p.click('[data-a="palsig"]'); await p.click('[data-a^="pal:"]'); await p.click('[data-a="palsig"]'); await f("p4", false); await p.click('[data-a="listo"]'); await p.waitForTimeout(1600); await f("p5", false); await p.click('[data-a="cerrar"]'); await f("hoy2"); await p.click('[data-a="album"]'); await f("album");
await p.click('[data-a="tab:suenos"]'); await f("suenos", false); await p.click('[data-a^="sueno:"]'); await f("sueno", false); await p.click('[data-a="cerrars"]'); await p.click('[data-a="tab:quien"]'); await f("quien", false); await p.click(".per"); await f("comp"); await p.click('nav [data-a="tab:yo"]'); await f("yo");
await B.close(); s.close();
