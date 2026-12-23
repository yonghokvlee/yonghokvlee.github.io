// Simulación larga: personas al azar usan la app 30 días cada una, con descuidos de verdad (salir a medias, faltar, cambiar de idioma, botón atrás).
// Uso: node tests/larga.mjs <minutos> [semilla]. Agrupa las fallas por causa y guarda pruebas/larga.json.
import fs from "node:fs"; import { chromium, servir } from "./util.mjs";
const MIN = +process.argv[2] || 1, SEM = +process.argv[3] || 1, fin = Date.now() + MIN * 6e4, s = await servir(), B = await chromium.launch();
const causas = {}, tot = { personas: 0, dias: 0, minutos: 0, palabras: [], toques: [], tituloRep: 0, lectura: [] }; let sem = SEM * 7919;
const az = () => { let z = (sem += 104729) % 2147483647; const f = () => (z = z * 48271 % 2147483647) / 2147483647; f(); f(); return { f, n: (a, b) => a + Math.floor(f() * (b - a + 1)), de: l => l[Math.floor(f() * l.length)], si: p => f() < p }; };
const SUE = ["soñé con un chucho", "zzzz", "se me cayeron las muelas", "강아지", "my ex", "<img src=x>", "  ", "a", "똥", "volar volar volar"], NOM = ["Ana", "María Fernanda de los Ángeles", "Ñoño", "김민수", "<b>x</b>", "O'Neil", "💛", "", "Xiomara", "J&J"], w = x => x.split(/\s+/).filter(y => /[\p{L}\d]/u.test(y)).length;
async function persona() {
  const r = az(), id = ++tot.personas, [W, H] = r.de([[320, 568], [360, 640], [360, 740], [375, 667], [393, 851], [412, 915]]), z = r.de([1, 1, 1, 1.15, 1.3]), lang = r.de(["es", "es", "es", "en", "ko"]), falta = r.de([.02, .15, .4]);
  const tz = r.de(["America/Guatemala", "America/Mexico_City", "America/Los_Angeles", "Asia/Seoul"]), c = await B.newContext({ viewport: { width: W, height: H }, locale: { es: { "America/Mexico_City": "es-MX", "America/Los_Angeles": "es-US" }[tz] || "es-GT", en: "en-US", ko: "ko-KR" }[lang], timezoneId: tz }), p = await c.newPage(); p.setDefaultTimeout(8000);
  let dia = 0; const f = (k, x = "") => { const g = causas[k] ||= { n: 0, ej: [] }; g.n++; if (g.ej.length < 4) g.ej.push(`#${id} ${lang} ${W}x${H}×${z} día ${dia} ${x}`); };
  p.on("pageerror", e => f("error: " + e.message.slice(0, 80)));
  if (z > 1) await p.addInitScript(z => { new MutationObserver(() => { const l = [...document.querySelectorAll("#app *")].filter(e => !e.closest("svg") && !e.dataset.z); l.forEach(e => e.dataset.z = parseFloat(getComputedStyle(e).fontSize)); l.forEach(e => e.style.fontSize = e.dataset.z * z + "px"); dispatchEvent(new Event("resize")); }).observe(document, { childList: true, subtree: true }); }, z);
  const rev = async q => { const m = await p.evaluate(() => { const nav = document.querySelector("nav")?.getBoundingClientRect().top ?? innerHeight, L = document.querySelector("main"), vis = [...L.querySelectorAll("*")].filter(e => e.offsetParent && !e.closest("svg,nav") && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())); return { ancho: document.documentElement.scrollWidth - innerWidth, ar: (document.querySelector(".ar:last-child")?.getBoundingClientRect().bottom ?? 0) + scrollY - nav, sale: vis.filter(e => e.getBoundingClientRect().right > innerWidth + 1).map(e => e.textContent.slice(0, 20))[0], roto: /undefined|NaN|\[object|\{\w+\}/.exec(L.innerText)?.[0], texto: L.innerText }; });
    if (m.ancho > 0 || m.sale) f(`se sale de ancho: ${q}`, m.sale); if (m.roto) f(`texto roto: ${q}`, m.roto); return m; };
  const toca = async a => { const e = p.locator(`[data-a^="${a}"]`).first(); if (!await e.count()) { f("no aparece " + a); return false; } await e.click(); return true; };
  const t0 = Date.UTC(2027, r.n(0, 11), r.n(1, 28), 15); let racha = 0, com = 1, ult = -99, album = new Set(), tit = [];
  try {
    await p.clock.install({ time: t0 }); await p.goto(s.url); await rev("inicio"); if (await p.evaluate(() => document.querySelector(".go").getBoundingClientRect().bottom > innerHeight)) f("botón de inicio fuera de vista");
    await p.fill("#bd", "" + r.n(1, 28)); await p.selectOption("#bm", "" + r.n(1, 12)); await p.fill("#by", "" + r.n(1940, 2014)); await toca("entrar"); if (!await p.locator(".num").count()) f("la primera lectura no sale al primer toque");
    if (r.si(.3)) { await toca("tab:yo"); await toca("cambiar"); await rev("cambiar"); await p.fill("#nom", r.de(NOM)); await p.selectOption("#bh", "" + r.n(0, 23)); await toca("entrar"); }
    for (dia = 0; dia < 30 && Date.now() < fin; dia++) {
      if (dia && r.si(falta)) continue; tot.dias++; await p.clock.setFixedTime(t0 + dia * 864e5); await p.goto(s.url); await p.waitForSelector(".num");
      const m = await rev("hoy"), h = await p.textContent(".lee"); if (m.ar > 1) f("las tres áreas no caben"); const pw = w(m.texto); tot.palabras.push(pw); if (pw > 85) f("hoy pasa de 85 palabras", pw); if (tit.includes(h)) { tot.tituloRep++; f("titular repetido en 30 días", h); } tit.push(h);
      if (r.si(.08)) { await toca("tab:yo"); await toca("anio"); await rev("año"); await toca("cerrar"); }
      if (r.si(.12)) { await toca("tab:yo"); await rev("yo"); const nl = r.de(["es", "en", "ko"]); await toca("lang:" + nl); await rev("yo"); await toca("lang:" + lang); await toca("tab:hoy"); }
      if (r.si(.2)) { await toca("tab:suenos"); await rev("sueños"); if (r.si(.5)) await p.fill("#sq", r.de(SUE)); else if (r.si(.5)) await toca("smas"); await rev("sueños lista"); await p.locator('[data-a^="sueno:"]').nth(0).click(); await rev("sueño"); if (r.si(.3)) await p.goBack(); else await toca("cerrars"); if (!await p.locator("#sq").count()) f("volver no llega a los sueños"); await toca("tab:hoy"); tot.suenos = (tot.suenos || 0) + 1; }
      if (r.si(.15)) { await toca("tab:quien"); await toca("nuevo"); await p.fill("#qn", r.de(NOM)); await toca("tipo:" + r.de(["crush", "amistad", "familia", "chamba"])); await p.fill("#qd", "" + r.n(1, 28)); await p.selectOption("#qm", "" + r.n(1, 12)); await p.fill("#qy", "" + r.n(1940, 2020)); await rev("nuevo"); await toca("guardar"); await rev("compatibilidad"); if (await p.evaluate(() => document.querySelector("a.wa").getBoundingClientRect().bottom > document.querySelector("nav").getBoundingClientRect().top)) f("WhatsApp fuera de vista"); if (r.si(.5)) { await toca("otras"); await rev("otras tres"); } if (r.si(.5)) await p.goBack(); else await toca("salir"); if (!await p.locator(".per").count()) f("volver no llega a la lista"); await rev("lista"); await toca("tab:hoy"); }
      if (r.si(.85)) {
        let k = 1; await toca("paso"); const deja = r.si(.12) ? r.n(0, 4) : 99; let hecho = false;
        for (let i = 0; i < 14; i++) { const y = await rev("minuto"); if (i === deja) { if (r.si(.5)) await p.goBack(); else await toca("tab:hoy"); if (r.si(.5)) { await toca("paso"); continue; } break; }
          const a = await p.evaluate(() => { for (const x of ["bsig", "palsig", "pal:", "bol:", "listo", "cerrar"]) if (document.querySelector(`[data-a^="${x}"]`)) return x; }); if (!a) { f("minuto sin salida"); break; }
          const v = await p.evaluate(x => { const l = document.querySelectorAll(`[data-a^="${x}"]`); return l[l.length - 1].getBoundingClientRect().bottom <= innerHeight; }, a); if (!v) f("hay que deslizar en el minuto: " + a);
          if (a === "pal:") await p.locator('[data-a^="pal:"]').nth(r.n(0, 2)).click(); else await toca(a); k++; if (a === "listo") hecho = true; if (a === "cerrar") break; }
        if (hecho && r.si(.3) && await p.locator('[data-a="repaso"]').count()) { await toca("repaso"); for (let i = 0; i < 6 && await p.locator('[data-a^="pal:"]').count(); i++) { await rev("repaso"); await p.locator('[data-a^="pal:"]').nth(r.n(0, 2)).click(); await toca("palsig"); } await rev("repaso"); await toca("cerrar"); tot.repasos = (tot.repasos || 0) + 1; }
        if (hecho) { const g = dia - ult; if (racha && g - 1 <= com) { com -= g - 1; racha++; } else racha = 1; if (racha % 5 === 0) com = Math.min(2, com + 1); ult = dia; tot.minutos++; tot.toques.push(k); if (k > 11) f("minuto con más de 11 toques", k);
          const D = await p.evaluate(() => JSON.parse(localStorage["onda.v1"])); if (D.racha.n !== racha || D.racha.com !== com) f("racha mal contada", `${D.racha.n}/${racha}`); album.add(dia); if (Object.keys(D.album).length !== album.size) f("álbum mal contado"); if (new Set(D.sabe).size !== D.sabe.length) f("palabra contada dos veces"); }
      }
    }
  } catch (e) { f("se trabó: " + e.message.split("\n")[0].slice(0, 90)); }
  await c.close();
}
const med = l => l.length ? +(l.reduce((a, b) => a + b, 0) / l.length).toFixed(1) : 0;
const inf = () => { const r = { minutos: MIN, personas: tot.personas, dias: tot.dias, minutosCompletos: tot.minutos, suenos: tot.suenos || 0, palabrasHoy: med(tot.palabras), toquesMinuto: med(tot.toques), fallas: Object.fromEntries(Object.entries(causas).sort((a, b) => b[1].n - a[1].n)) }; fs.mkdirSync("pruebas", { recursive: true }); fs.writeFileSync("pruebas/larga.json", JSON.stringify(r, null, 1)); return r; };
const av = setInterval(() => { const r = inf(); console.log(new Date().toISOString(), r.personas, "personas", r.dias, "días", Object.entries(r.fallas).map(([k, v]) => k + " " + v.n).join(" | ") || "sin fallas"); }, 6e5);
await Promise.all(Array.from({ length: 4 }, async () => { while (Date.now() < fin) await persona(); })); clearInterval(av);
console.log(JSON.stringify(inf(), null, 1)); await B.close(); s.close();
