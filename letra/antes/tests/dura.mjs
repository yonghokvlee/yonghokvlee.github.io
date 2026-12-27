// Prueba dura: toques y texto al azar, reloj que salta días, idioma que cambia a media partida. node tests/dura.mjs [segundos=50] [semilla=1]
import { chromium, servir } from "./util.mjs";
const SEG = +process.argv[2] || 50, SEM = +process.argv[3] || 1; const s = await servir(), b = await chromium.launch(), fallas = new Map(); let pasos = 0;
const uno = async k => {
  let x = SEM * 7919 + k * 101; const r = () => (x = (x * 16807 + 11) % 2147483647) / 2147483647, de = a => a[Math.floor(r() * a.length)]; for (let i = 0; i < 9; i++) r();
  const [w, h] = de([[320, 568], [360, 640], [393, 851], [430, 932], [768, 1024], [740, 360]]), lang = de(["es-GT", "en-US", "ko-KR", "fr-FR"]), cx = await b.newContext({ viewport: { width: w, height: h }, locale: lang, hasTouch: true, timezoneId: de(["America/Guatemala", "Asia/Seoul", "Pacific/Kiritimati"]) }), g = await cx.newPage();
  await cx.route(/wa\.me/, z => z.abort()); g.on("popup", z => z.close().catch(() => {})); let ult = []; const falla = m => { if (!fallas.has(m)) fallas.set(m, `${lang} ${w}x${h}: ${ult.slice(-6).join(" > ")}`); };
  g.on("pageerror", e => falla("error: " + e.message)); g.on("console", c => c.type() === "error" && !/ERR_FAILED/.test(c.text()) && falla("consola: " + c.text()));
  await g.clock.install({ time: new Date("2026-12-28T18:00:00-06:00") }); await g.goto(s.url); await g.waitForSelector(".btn"); const fin = Date.now() + SEG * 1000;
  while (Date.now() < fin) { pasos++; const q = r();
    try {
      if (q < .55) { const n = await g.locator("[data-a]").count(); if (n) { const l = g.locator("[data-a]").nth(Math.floor(r() * n)), a = await l.getAttribute("data-a"); if (a === "borrar" && r() < .8) continue; ult.push(a); await l.dispatchEvent("click"); } }
      else if (q < .85) { const n = await g.locator("input").count(); if (n) { const l = g.locator("input").nth(Math.floor(r() * n)); const t = de(["tomate", "t", "", "  ", "<b>x</b>", "ñandú", "토마토", "ㅋㅋ", "🙂", "a".repeat(40), "Sábila", "to run", "예쁜", "'\"&", "ABCDEFG", "el", "123"]); ult.push("«" + t.slice(0, 9) + "»"); await l.fill(t, { timeout: 500 }); if (r() < .6) await g.keyboard.press("Enter"); } }
      else if (q < .93) { const ms = de([500, 5000, 30000, 95000]); ult.push("+" + ms); await g.clock.runFor(ms); }
      else if (q < .96) { ult.push("+día"); await g.clock.fastForward(864e5 * de([1, 1, 2, 9])); if (r() < .7) { ult.push("reabre"); await g.reload(); await g.waitForSelector(".btn"); } }
      else if (q < .98) { ult.push("reto"); await g.evaluate(() => { const u = globalThis.__reto?.match(/#r=\S+/)?.[0]; if (u) { location.hash = u; location.reload(); } }); await g.waitForTimeout(150); await g.waitForSelector("#app main"); }
      else { ult.push("roto"); await g.evaluate(v => localStorage["letra.v1"] = v, de(["{", "null", "[]", '{"lang":"xx"}', '{"l":{"es":{}}}', '{"l":{"es":{"cua":{},"mias":["x"],"dias":{"1":[]}}}}', '"a"', "5"])); await g.reload(); await g.waitForSelector("#app main"); }
      const m = await g.evaluate(() => { const t = document.body.innerText, v = []; if (/undefined|NaN|\[object|null/.test(t)) v.push("texto " + t.match(/.{0,20}(undefined|NaN|\[object|null).{0,20}/)[0]); if (document.documentElement.scrollWidth > innerWidth + 1) v.push("se sale a lo ancho"); if (document.querySelectorAll(".btn").length > 1) v.push("dos acciones principales"); if (!document.querySelector("#app main")) v.push("pantalla vacía"); if (document.querySelector("#app main b b, #app x")) v.push("HTML inyectado"); return v; }); m.forEach(falla);
    } catch (e) { if (!/Timeout|navigat|context was destroyed|detached/i.test(e.message)) falla("prueba: " + e.message.split("\n")[0]); if (!await g.locator("#app main").count().catch(() => 0)) { await g.waitForTimeout(500); if (!await g.locator("#app main").count()) { falla("no abre"); await g.evaluate(() => localStorage.clear()); await g.reload(); await g.waitForSelector(".btn"); } } }
  } await cx.close(); };
await Promise.all([1, 2, 3, 4].map(uno)); await b.close(); s.close(); console.log(pasos, "pasos ·", fallas.size, "fallas"); for (const [m, c] of fallas) console.log("✗", m, "\n   ", c); process.exitCode = fallas.size ? 1 : 0;
