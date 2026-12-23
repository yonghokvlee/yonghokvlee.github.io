/* node tests/simular.js <자료 폴더 A> <자료 폴더 B> [번호,번호]  : 가상 사용자 32명이 실제 화면을 눌러 서류 2장씩 처리하고, 저장된 엑셀을 정답과 비교해 채점한다.
 * 자료는 muestras/의 생성기로 만든다. 사용자는 표시된 칸은 모두 고치고, 표시 없이 틀린 칸은 10번 중 7번만 알아챈다고 가정한다. */
const { chromium } = require("playwright"), fs = require("fs"), os = require("os"), path = require("path"), http = require("http");
const APP = path.join(__dirname, "../app"), XL = require(APP + "/xlsx.js"), TABLA = require(APP + "/tabla.js"), U = require("./usuarios.js");
const NOM = { Fecha: ["Fecha", "Fecha compra", "날짜"], Factura: ["No. Factura", "Factura", "Documento"], Ticket: ["Ticket", "No. Ticket"], Proveedor: ["Proveedor", "거래처"], "Descripción": ["Descripción", "Producto", "품명"], Cantidad: ["Cantidad", "Cant.", "Qty", "수량"], "Precio unitario": ["P. Unitario", "Precio", "단가"], Total: ["Total", "Monto"], Producto: ["Producto", "Artículo"], Importe: ["Importe", "Monto Q"], "PO No.": ["PO", "PO No.", "오더번호"], Style: ["Style", "Estilo", "스타일"], Color: ["Color", "색상"], Size: ["Talla", "Size", "사이즈"], Qty: ["Qty", "Cantidad", "수량"], Cartons: ["Cajas", "Cartons"], Nombre: ["Nombre", "Empleado"], Horas: ["Horas", "Horas ordinarias"], Extras: ["Extras", "Horas extras"], 품명: ["품명", "Descripción"], 수량: ["수량", "Cantidad"], 단가: ["단가", "Precio unitario"], 금액: ["금액", "Total"] };
const [dA, dB, solo] = process.argv.slice(2), DOCS = (dA + "," + dB).split(",").flatMap((d) => JSON.parse(fs.readFileSync(d + "/truth.json")).map((t) => ({ ...t, foto: `${d}/${t.id}.jpg` })));
const MIME = { html: "text/html", js: "text/javascript", css: "text/css", wasm: "application/wasm", jpg: "image/jpeg" };
const servir = () => new Promise((k) => { const s = http.createServer((q, r) => { const f = path.join(APP, q.url === "/" ? "index.html" : decodeURIComponent(q.url.split("?")[0])); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MIME[f.split(".").pop()] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); }).listen(0, () => k({ url: "http://localhost:" + s.address().port + "/", s })); });
const igual = (tipo, v, x) => { if (v === "") return x === "" || x === null || x === undefined; if (tipo === "number") { const p = XL.parseNumber(x ?? ""); return !!p && Math.abs(p.v - v) < 1e-6; } if (tipo === "date") return String(x) === String(v); return TABLA.tight(x) === TABLA.tight(v); };

// claude 흉내: 본인 전용 저장소와 PC 앱의 파일 접근
async function falsoClaude(ctx, nube, pc) {
  const paginas = new Set(); nube.avisar = () => { for (const p of paginas) p.evaluate((d) => window.__snap && window.__snap(d), Object.entries(nube.docs)).catch(() => {}); };
  await ctx.exposeBinding("__db", ({ page }, op, k, v) => { paginas.add(page); if (op === "set") nube.docs[k] = v; if (op === "update") nube.docs[k] = { ...nube.docs[k], ...v }; if (op !== "oir") setTimeout(nube.todos, 5); return Object.entries(nube.docs); });
  if (pc) await ctx.exposeBinding("__fs", async (_, op, ...a) => { const F = fs.promises; if (op === "readFile") return (await F.readFile(a[0])).toString("base64"); if (op === "writeFile") return void (await F.writeFile(a[0], Buffer.from(a[1], "base64"))); if (op === "exists") return fs.existsSync(a[0]); if (op === "mkdir") return void (await F.mkdir(a[0], { recursive: true })); if (op === "rename") return void (await F.rename(a[0], a[1])); if (op === "rm") return void (await F.rm(a[0], { force: true })); });
  await ctx.addInitScript((pc) => {
    const snap = (d) => ({ docs: d.map(([k, v]) => ({ id: k.split("/").pop(), exists: true, data: () => Object.freeze(structuredClone(v)) })) }), b64 = (u) => { let s = ""; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); }; let oyentes = []; window.__snap = (d) => oyentes.forEach((f) => f(snap(d)));
    const db = { collection: (c) => ({ onSnapshot: (f) => { oyentes.push(f); window.__db("oir").then((d) => f(snap(d))); return () => {}; } }), doc: (k) => ({ set: (v) => window.__db("set", k, v), update: (v) => window.__db("update", k, v) }) };
    const fsx = { readFile: async (p) => Uint8Array.from(atob(await window.__fs("readFile", p)), (c) => c.charCodeAt(0)), writeFile: (p, u) => window.__fs("writeFile", p, b64(u)), exists: (p) => window.__fs("exists", p), mkdir: (p) => window.__fs("mkdir", p), rename: (a, b) => window.__fs("rename", a, b), rm: (p) => window.__fs("rm", p) };
    const desk = pc ? { fs: fsx, os: { platform: async () => "linux" }, childProcess: { exec: async () => ({ stdout: "" }) }, shell: { showItemInFolder: async () => {} }, app: { dock: { setIcon: async () => ({}) } }, install: { state: async () => "installed" } } : { install: { state: async () => "unavailable" } };
    window.claude = { use: async (n) => ({ db, user: { id: async () => "u1" }, desktop: desk, downloads: { save: async (o) => { window.__bajado = { n: o.filename, b: b64(new Uint8Array(await o.data.arrayBuffer())) }; } } })[n] || null };
  }, !!pc);
}

async function usuario(nav, url, u, i) {
  const L = DOCS.filter((d) => d.kind === u.doc), k = U.slice(0, i).filter((x) => x.doc === u.doc).length, docs = [L[(k * 2) % L.length], L[(k * 2 + 1) % L.length]], hist = L[(k * 2 + 2) % L.length] || L[0], R = { n: u.n, doc: u.doc, destino: u.destino, docs: [], fallos: [] };
  const V = docs[0].cols.map((c, j) => { const v = NOM[c] || [c]; return v[(i * 7 + j * 3) % v.length]; }), dir = fs.mkdtempSync(os.tmpdir() + "/fe-"), ruta = dir + "/Registro.xlsx"; if (u.destino !== "nuevo") fs.writeFileSync(ruta, XL.create("Datos", V, hist.rows.map((r) => r.map(String)), docs[0].types));
  const nube = { docs: {}, todos: () => {} }, ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: { es: "es-GT", en: "en-US", ko: "ko-KR" }[u.lang] }); ctx.setDefaultTimeout(15000); await falsoClaude(ctx, nube, false); const av1 = nube.avisar; nube.todos = av1;
  let cpc = null, ppc = null; if (u.destino === "pc") { cpc = await nav.newContext({ viewport: { width: 900, height: 700 } }); await falsoClaude(cpc, nube, true); const av2 = nube.avisar; nube.todos = () => { av1(); av2(); }; ppc = await cpc.newPage(); ppc.on("pageerror", (e) => R.fallos.push("PC " + e.message)); await ppc.goto(url); await ppc.click("summary"); await ppc.fill("#pc-ruta", ruta); await ppc.click("details .seg"); await ppc.click("#b-usar"); await ppc.waitForSelector(".lista li"); }
  const p = await ctx.newPage(); p.on("pageerror", (e) => R.fallos.push(e.message)); const abre = Date.now(); await p.goto(url); await p.waitForSelector("#b-foto");
  // 매력: 첫 화면이 글 몇 줄로, 스크롤 없이, 자기 말로 무엇을 하는 앱인지 보여 주는가
  R.cara = await p.evaluate((l) => { const b = document.querySelector("#b-foto").getBoundingClientRect(), v = document.querySelector("#vista"), palabras = (v.innerText.replace(document.querySelector(".figura")?.innerText || "", "")).trim().split(/\s+/).length; return { boton: b.bottom <= 640, palabras, idioma: document.documentElement.lang === l, dibujo: !!v.querySelector(".figura img"), miedo: /no sale|never leaves|나가지/.test(v.innerText), ancho: document.documentElement.scrollWidth <= innerWidth }; }, u.lang); let toques = 0; const toca = async (s) => { await p.click(s); toques++; };
  if (u.destino === "tel") { await toca("#b-destino"); await p.setInputFiles("#archivo", ruta); await toca("#b-usar"); }
  if (u.destino === "pc") { await toca("#b-destino"); await p.waitForSelector(".opcion:has-text('Registro')"); await toca(".opcion:has-text('Registro')"); }
  R.preparar = toques;
  for (let q = 0; q < 2; q++) {
    const t = docs[q], D = { id: t.foto.split("/").slice(-2).join("/"), celdas: 0, mal: 0, callado: 0, cambios: 0, filas: t.rows.length }; toques = 1; let t0 = Date.now();
    // 실제로는 "찍기"를 누른 때부터 찍는 8초 동안 읽기 도구가 켜진다. 느린 전화기에서는 그 8초가 이 컴퓨터의 8/lento초에 해당한다
    await p.evaluate(() => FOTOEXCEL.preparar()); await p.waitForTimeout(8000 / u.lento); t0 = Date.now(); await p.setInputFiles("#galeria", t.foto); await p.waitForFunction(() => document.querySelector("#b-guardar") || (document.querySelector("main .gran") && !document.querySelector("#b-foto") && !document.querySelector(".leer")), null, { timeout: 60000 }); D.lectura = (Date.now() - t0) / 1000;
    if (q === 0) { const dl = 8 + ((Date.now() - t0) / 1000) * u.lento + R.preparar * 1.5 + 4; R.aha = { s: dl }; }
    if (!(await p.$("#b-guardar"))) { D.nada = true; D.celdas = t.rows.length * t.cols.length; D.mal = D.celdas; R.docs.push(D); continue; }
    if (await p.$("#b-otro")) { await toca("#b-otro"); D.otro = true; }
    const M = async () => p.evaluate(() => { const r = FOTOEXCEL.S.r; return { cols: r.cols.map((c) => ({ c: c.c, name: c.name, type: c.type })), filas: r.m.rows.map((f) => Object.fromEntries(r.cols.map((c) => { const x = f[c.c]; return [c.c, { t: x.text, f: (x.flags || []).length > 0 && !x.seguro, com: !!(x.shared || x.comun), no: !!x.none }]; }))) }; });
    let m = await M(); const de = {}; t.cols.forEach((c, j) => { if (u.destino === "nuevo") { const b = m.cols.map((k) => [TABLA.labelScore(k.name, { name: c }, {}), k.c]).sort((a, b) => b[0] - a[0])[0]; de[j] = b && b[0] >= .6 && !Object.values(de).includes(b[1]) ? b[1] : null; } else de[j] = m.cols.find((k) => k.name === V[j])?.c; });
    // 행 수가 다르면 사람이 빼거나 넣는다
    const parecido = (f, r) => t.cols.reduce((s, c, j) => s + (de[j] && f && igual(t.types[j], r[j], f[de[j]].t) ? 1 : 0), 0);
    for (let g = 0; g < 12 && m.filas.length > t.rows.length; g++) { const nota = m.filas.map((f) => Math.max(...t.rows.map((r) => parecido(f, r)))), b = nota.indexOf(Math.min(...nota)); await toca(`#fila-${b} .fuera`); D.cambios++; m = await M(); }
    for (let g = 0; g < 12 && m.filas.length < t.rows.length; g++) { await p.evaluate(() => [...document.querySelectorAll("main .dos .plano")][0].click()); toques++; D.cambios++; m = await M(); }
    D.alto = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let j = 0; j < t.cols.length; j++) for (let f = 0; f < t.rows.length; f++) {
      D.celdas++; const x = de[j] && m.filas[f][de[j]]; if (!de[j]) { D.mal++; D.sinCol = (D.sinCol || 0) + (f === 0); continue; }
      if (igual(t.types[j], t.rows[f][j], x.t)) continue; D.mal++; if (!x.f && !x.no) D.callado++; (D.que = D.que || []).push(`${t.cols[j]}: ${t.rows[f][j]} / ${x.t}${x.f || x.no ? "" : " !!"}`);
      if (!x.f && !x.no && [...D.id + j + f].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 10 >= 7) continue; const junto = m.filas.every((g) => g[de[j]].com) || m.filas.every((g) => g[de[j]].no); if (junto && f > 0) { D.celdas--; D.mal--; if (!x.f && !x.no) D.callado--; D.que.pop(); continue; }
      const id = `c${de[j]}-${junto && m.filas.length > 1 ? "t" : f}`; await p.evaluate((id) => { const e = document.getElementById(id) || document.getElementById(id + "v"); e.closest("details") && (e.closest("details").open = true); }, id); if (await p.$(`[id="${id}v"]`)) await toca(`[id="${id}v"]`); await p.fill(`[id="${id}"]`, String(t.rows[f][j])); await p.press(`[id="${id}"]`, "Enter"); D.cambios++; await p.waitForTimeout(300); m = await M();
    }
    // 확인 단추를 누른다. 다 누르기 전에는 저장 단추가 막혀 있어야 한다
    if (!(await p.isDisabled("#b-guardar"))) R.fallos.push("확인 전에 저장이 열림"); await p.evaluate(() => FOTOEXCEL.guardar(FOTOEXCEL.S.r)); if (!(await p.$("#b-guardar"))) R.fallos.push("확인 없이 저장됨");
    for (let g = 0; g < 90; g++) { const s = ["[data-duda] .fichas button.si", "[data-duda] .fichas button", "#avisos .fichas button", ".fila .ok"]; let h = false; for (const z of s) if (await p.$(z)) { await toca(z); h = true; break; } if (!h) break; await p.waitForTimeout(20); }
    if (q === 0) R.aha.bien = 1 - D.mal / D.celdas; D.toques = toques + 1; try { await p.click("#b-guardar"); if (u.destino === "pc") await p.waitForFunction(() => /[0-9]/.test(document.querySelector("#estado")?.textContent || ""), null, { timeout: 9000 }); else await p.waitForSelector("#b-bajar"); } catch (e) { R.fallos.push("저장 안 됨: " + (await p.textContent("#aviso"))); break; }
    // 저장된 파일을 연다
    let bytes; if (u.destino === "pc") bytes = fs.readFileSync(ruta); else { await p.evaluate(() => { window.__bajado = null; }); await toca("#b-bajar"); await p.waitForFunction(() => window.__bajado); bytes = Buffer.from(await p.evaluate(() => window.__bajado.b), "base64"); D.toques++; }
    const book = XL.open(new Uint8Array(bytes)), sh = XL._.parseSheet(book, "Datos"), base = (u.destino === "nuevo" ? 0 : hist.rows.length) + (q && !D.otro ? docs[0].rows.length : 0) + 2; D.final = 0;
    t.rows.forEach((r, f) => r.forEach((v, j) => { if (!de[j]) { D.final++; return; } let x = XL._.valueOf(book, sh.byR.get(base + f)?.cells.get(de[j])); if (t.types[j] === "date" && typeof x === "number") x = XL.serialToIso(x).slice(0, 10); if (!igual(t.types[j], v, x === null || x === undefined ? "" : String(x))) { D.final++; (D.malo = D.malo || []).push(`${t.cols[j]}${base + f}: ${v} / ${x}`); } }));
    D.segundos = 8 + D.lectura * u.lento + D.celdas * .8 + D.cambios * 7 + D.toques * 1.1; D.aMano = t.rows.length * t.cols.length * 3.5 + 10; R.docs.push(D);
    if (q === 0) { R.fin = /\d+ ?(min|분)/.test(await p.textContent("#vista")); await toca("#b-siguiente"); const d = await p.textContent("#b-destino b").catch(() => ""); if (u.destino !== "nuevo" && !/Registro/.test(d)) R.fallos.push("두 번째 서류에서 파일을 잊음"); }
  }
  await ctx.close(); if (cpc) await cpc.close(); fs.rmSync(dir, { recursive: true, force: true }); return R;
}
function nota(R, u) {
  const D = R.docs, s = (k) => D.reduce((a, d) => a + (d[k] || 0), 0), cel = s("celdas") || 1, filas = s("filas"), N = {};
  const largo = D.filter((d) => (d.segundos || 999) > u.paciencia).length;
  N.exacto = R.fallos.length || D.length < 2 ? 0 : 25 * Math.max(0, 1 - s("final") / cel * 10);        // 저장된 엑셀이 정답과 같은가
  N.aviso = 15 * Math.max(0, 1 - s("callado") / cel * 50);                                                // 틀리면 알려 주는가
  N.rapido = 15 * Math.max(0, Math.min(1, (1 - s("segundos") / s("aMano")) / .5));                         // 손으로 칠 때의 절반 이하면 만점
  const extra = (s("toques") - filas) / (2 * D.length || 1); N.simple = 10 * Math.max(0, Math.min(1, 1 - (extra - 3) / 8)); // 줄마다 한 번 확인 말고 더 누르는 횟수
  const a = R.aha || { s: 999, bien: 0 }; N.aha = 15 * Math.max(0, Math.min(1, (90 - a.s) / 60)) * Math.max(0, 1 - (1 - (a.bien || 0)) * 5); // 처음 열어서 내 서류가 맞는 칸에 들어간 화면을 보기까지: 30초면 만점, 90초면 0
  const c = R.cara || {}; N.encanto = 2 * (!!c.boton + !!c.idioma + !!c.dibujo * .5 + !!c.miedo * .5 + !!R.fin) + 2 * Math.max(0, Math.min(1, (60 - (c.palabras || 99)) / 25)) ; // 매력: 버튼이 바로 보임, 자기 언어, 그림, 걱정에 답함, 끝에 아낀 시간, 글이 짧음
  N.vuelve = D.length < 2 || R.fallos.length ? 0 : 10 * (1 - largo / 2 * .6) * Math.max(0, 1 - (D[1].cambios || 0) / Math.max(4, D[1].filas));     // 끝까지 마치고 두 번째 서류도 막힘없이 하는가
  N.total = Object.values(N).reduce((a, b) => a + b, 0); return N;
}
(async () => {
  const { url, s } = await servir(), nav = await chromium.launch(), idx = U.map((_, i) => i).filter((i) => !solo || solo.split(",").includes(String(i + 1))), out = []; let sig = 0;
  await Promise.all([1, 2, 3, 4].map(async () => { while (sig < idx.length) { const i = idx[sig++]; try { out[i] = await usuario(nav, url, U[i], i); } catch (e) { out[i] = { n: U[i].n, doc: U[i].doc, destino: U[i].destino, docs: [], fallos: [e.message.slice(0, 300)] }; } out[i].nota = nota(out[i], U[i]); } }));
  await nav.close(); s.close(); const f1 = (x) => (x ?? 0).toFixed(1);
  for (const i of idx) { const R = out[i], N = R.nota, g = (k) => R.docs.reduce((a, d) => a + (d[k] || 0), 0); console.log(`${String(i + 1).padStart(2)} ${f1(N.total).padStart(5)}점 ${R.n} [${R.doc}, ${R.destino}] 정확 ${f1(N.exacto)} 경고 ${f1(N.aviso)} 속도 ${f1(N.rapido)} 단순 ${f1(N.simple)} 아하 ${f1(N.aha)}(${Math.round(R.aha?.s || 0)}초) 매력 ${f1(N.encanto)}(${R.cara?.palabras}낱말) 완주 ${f1(N.vuelve)} | 줄 ${g("filas")} 누름 ${g("toques")} 고침 ${g("cambios")} 몰래 ${g("callado")} 최종틀림 ${g("final")} 읽기 ${R.docs.map((d) => f1(d.lectura)).join("/")}초 전체 ${R.docs.map((d) => Math.round(d.segundos || 0)).join("/")}초 손 ${R.docs.map((d) => Math.round(d.aMano || 0)).join("/")}초`); for (const d of R.docs) if (d.que || d.malo || d.sinCol || d.nada) console.log("     ", d.id, d.nada ? "표를 못 읽음" : "", d.sinCol ? "없는 열 " + d.sinCol : "", (d.que || []).slice(0, 5).join(" ; "), d.malo ? "최종: " + d.malo.slice(0, 4).join(" ; ") : ""); for (const x of R.fallos) console.log("      실패:", x); }
  const T = idx.map((i) => out[i].nota), m = (k) => T.reduce((a, n) => a + n[k], 0) / T.length; console.log(`평균 ${f1(m("total"))}점 | 정확 ${f1(m("exacto"))}/25 경고 ${f1(m("aviso"))}/15 속도 ${f1(m("rapido"))}/15 단순 ${f1(m("simple"))}/10 아하 ${f1(m("aha"))}/15 매력 ${f1(m("encanto"))}/10 완주 ${f1(m("vuelve"))}/10 | 최저 ${f1(Math.min(...T.map((n) => n.total)))}`);
})();
