// Capturas de las pantallas principales: node tests/pantallas.mjs es /tmp/salida
import fs from "fs"; import { servir, navegador } from "./servidor.mjs";
const [l = "es", out = "/tmp/cal"] = process.argv.slice(2), { s, url } = await servir(), b = await navegador().launch(); fs.mkdirSync(out, { recursive: true });
const cx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: l, timezoneId: "America/Guatemala", serviceWorkers: "block" }), p = await cx.newPage();
p.setDefaultTimeout(5000); p.on("pageerror", e => console.log("ERR", e.message)); p.on("console", m => m.type() === "error" && console.log("C", m.text()));
const day = +new Date("2026-12-23T14:00:00-06:00"); await p.clock.install({ time: day }); await p.goto(url);
const c = a => p.click(`[data-a="${a}"]`), shot = n => p.screenshot({ path: `${out}/${l}-${n}.png`, fullPage: true }), type = async t => { if (!await p.$(".pad")) await c("temp"); for (const d of t) await c("k:" + d); };
await p.waitForTimeout(3200); await shot("1inicio"); await p.click('[data-a="first"]'); await p.selectOption("#bm", "5"); await p.selectOption("#by", "2023"); await p.fill("#bn", l === "ko" ? "지우" : "Sofía"); await c("kid"); await c("home"); await p.waitForTimeout(3200); await shot("2vacio");
await type("385"); await shot("3temp"); await c("saveT"); await shot("4desde"); await c("since:1"); await shot("4verde"); await c("med"); await c("m:ace"); await p.fill("#mq", "5 ml"); await shot("5med"); await c("saveM"); await shot("6cada"); await c("ivs:6"); await shot("7casa");
await p.clock.setSystemTime(day + 3 * 36e5); await c("med"); await c("m:ace"); await c("saveM"); await shot("8antes"); await c("home");
await p.clock.setSystemTime(day + 13 * 36e5); await type("391"); await c("saveT"); await shot("9noche"); await c("signs"); await shot("10senales"); await c("sg:sangre"); await c("sg:conv"); await shot("11rojo"); await c("saveS"); await shot("12rojocasa"); await c("report"); await shot("13medico"); await c("pass"); await shot("14pasar"); await c("home"); await c("menu"); await shot("15menu");
await p.clock.setSystemTime(day + 20 * 36e5); await c("home"); await c("doc"); await type("368"); await c("saveT"); await shot("16bajo");
await b.close(); s.close();
