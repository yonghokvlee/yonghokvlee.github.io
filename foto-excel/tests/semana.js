/* node tests/semana.js <자료 폴더,...> [하루 장수] [나눔 k/n]: 가짜 서류로 한 주를 흉내 낸다. 하루치를 한꺼번에 넣고 끝까지 저장해
 * 장마다 읽은 값과 정답을 비교한다. 재는 것: 맞은 칸, 표시된 채 틀린 칸, 표시 없이 틀린 칸, 열을 더할지 물어본 칸, 앱이 묻는 칸, 기다린 시간. 사람이 보는 시간은 재지 못한다. */
const { chromium } = require("playwright"), fs = require("fs"), http = require("http"), path = require("path"), APP = path.join(__dirname, "../app"), XL = require(APP + "/xlsx.js"), TABLA = require(APP + "/tabla.js"), confirma = require("./confirmar.js");
const [dirs, nd = "6", parte = "1/1"] = process.argv.slice(2), [pk, pn] = parte.split("/").map(Number), por = dirs.split(",").map((d) => JSON.parse(fs.readFileSync(d + "/truth.json")).filter((t) => !t.ko && !t.hand && t.kind !== "ko").map((t) => ({ ...t, foto: `${d}/${t.id}.jpg` })));
const todos = []; for (let i = 0; todos.length < 30 && i < 30; i++) for (const L of por) if (L[i] && todos.length < 30) todos.push(L[i]);
const igual = (tipo, v, x) => { x = x ?? ""; if (v === "" || v === null) return x === ""; if (tipo === "number") { const p = XL.parseNumber(String(x)); return !!p && Math.abs(p.v - v) < 1e-6; } return tipo === "date" ? String(x) === String(v) : TABLA.tight(String(x)) === TABLA.tight(String(v)); };
(async () => {
  const MIME = { html: "text/html", js: "text/javascript", css: "text/css", wasm: "application/wasm" }, s = http.createServer((q, r) => { const f = path.join(APP, q.url === "/" ? "index.html" : decodeURIComponent(q.url.split("?")[0])); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MIME[f.split(".").pop()] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); }); await new Promise((k) => s.listen(0, k));
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1280, height: 800 }, locale: "es-GT" }), p = await c.newPage(); p.setDefaultTimeout(60000); p.on("pageerror", (e) => { console.log("오류", e.message); process.exitCode = 1; });
  await p.goto(`http://localhost:${s.address().port}/`); await p.waitForTimeout(1200); await p.click("#b-saltar"); const S = { docs: 0, celdas: 0, bien: 0, marcadas: 0, calladas: 0, sinFoto: 0, preguntas: 0, toques: 0, espera: 0, cero: 0 };
  for (let dia = 0; dia * +nd < todos.length; dia++) {
    if (dia % pn !== pk - 1) continue; const L = todos.slice(dia * +nd, dia * +nd + +nd); let t0 = Date.now(); await p.setInputFiles("#galeria", L.map((x) => x.foto));
    for (let i = 0; i < L.length; i++) {
      await p.waitForFunction(() => document.querySelector("#b-salta,#b-fin") || (document.querySelector("#b-guardar") && FOTOEXCEL.S.r && FOTOEXCEL.S.r !== window.__r)); S.espera += Date.now() - t0; const T = L[i]; S.docs++;
      if (!(await p.$("#b-guardar"))) { S.sinFoto++; S.celdas += T.rows.length * T.cols.length; console.log("못 읽음", T.foto); const x = await p.$("#b-salta,#b-fin"); t0 = Date.now(); await x.click(); continue; }
      const R = await p.evaluate(() => { const r = FOTOEXCEL.S.r; window.__r = r; return { cols: r.desc.columns.map((c) => c.name), filas: r.m.rows.filter((f) => f && !f.fuera).map((f) => r.desc.columns.map((c) => { const x = f[c.c] || {}; return [x.text || "", !!(x.flags && x.flags.length && !x.seguro)]; })), preg: FOTOEXCEL.faltan(r) }; });
      let malas = 0; const usadas = new Set(), det = [], lugar = await p.innerText("#lugar", { timeout: 50 }).catch(() => "");
      T.cols.forEach((n, j) => { let mejor = -1, k = -1; R.cols.forEach((_, q) => { if (usadas.has(q)) return; const a = T.rows.filter((f, y) => R.filas[y] && igual(T.types[j], f[j], R.filas[y][q][0])).length; if (a > mejor) { mejor = a; k = q; } }); if (mejor > 0) usadas.add(k); T.rows.forEach((f, y) => { S.celdas++; const x = mejor > 0 && R.filas[y] && R.filas[y][k]; if (x && igual(T.types[j], f[j], x[0])) S.bien++; else { malas++; if (x && x[1]) S.marcadas++; else if (lugar.includes(n)) S.preguntadas = (S.preguntadas || 0) + 1; else S.calladas++; if (det.length < 4) det.push(`${n}: ${f[j]} → ${x ? x[0] : "(열 없음)"}${x && x[1] ? " ?" : ""}`); } }); });
      if (R.filas.length !== T.rows.length) det.push(`행 ${T.rows.length} → ${R.filas.length}`); if (malas) console.log(lugar.split("\n")[0], T.foto.split("/").slice(-2).join("/"), T.kind, malas, det.join(" | ")); else S.cero++; S.preguntas += R.preg; if (lugar && await p.$("#b-columnas")) { await p.click("#b-columnas"); S.toques++; }
      if (!(await confirma(p, async (z) => { if (z) { S.toques++; await p.click(z); } }))) { console.log("막힘", T.foto); process.exitCode = 1; break; }
      await p.evaluate(() => { window.__r = FOTOEXCEL.S.r; }); t0 = Date.now(); await p.click("#b-guardar"); await p.waitForFunction(() => FOTOEXCEL.S.r !== window.__r || document.querySelector(".listo"));
    }
    await p.click("#b-siguiente"); await p.waitForSelector("#b-muestra,.carpeta");
  }
  console.log(JSON.stringify(S)); await b.close(); s.close();
})();
