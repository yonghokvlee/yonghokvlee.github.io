/* node tests/logica.js: 화면 없이 확인할 수 있는 규칙들 */
const assert = require("assert"), path = require("path"), A = (f) => path.join(__dirname, "../app", f);
const XL = require(A("xlsx.js")), TABLA = require(A("tabla.js")), { T } = require(A("textos.js")), AN = require(A("anuncios.js"));
globalThis.XL = XL; globalThis.GUARDADO = {}; globalThis.crypto = globalThis.crypto || require("crypto").webcrypto; globalThis.self = globalThis; require(A("pc.js")); const PC = globalThis.PC._;
const casos = {
  "세 언어의 문구 열쇠와 자리 표시가 같다"() { for (const l of ["en", "ko"]) { assert.deepEqual(Object.keys(T[l]).sort(), Object.keys(T.es).sort()); for (const k in T.es) assert.deepEqual([...String(T[l][k]).matchAll(/\{\w\}/g)].map(String).sort(), [...String(T.es[k]).matchAll(/\{\w\}/g)].map(String).sort(), l + " " + k); } },
  "광고는 첫 출시에 꺼져 있고, 켜도 처음 3번 저장과 하루 4번을 넘기지 않는다"() { assert.equal(AN.ACTIVO, false); assert(!AN.toca({ guardados: 1 })); assert(!AN.toca({ guardados: 3 })); assert(AN.toca({ guardados: 6 })); const n = Date.now(); assert(!AN.toca({ guardados: 6, ultimo: n - 1000 }, n)); assert(!AN.toca({ guardados: 6, dia: new Date(n).toDateString(), hoy: 4 }, n)); },
  "잘린 날짜와 여러 날짜 모양"() { for (const [s, iso] of [["16 de agosto de 2026", "2026-08-16"], ["18-ENE- 2026", "2026-01-18"], ["2026년 1월 5일", "2026-01-05"], ["25/04/2026", "2026-04-25"]]) assert.equal(TABLA.findDate(s, "dmy").iso, iso, s); assert(TABLA.findDate("03/04/2026").amb); assert.equal(TABLA.findDate("32/13/2026"), null); },
  "개인정보처리방침은 세 언어의 항목 수가 같다"() { const { P } = require(A("privacidad.js")); for (const l of ["en", "ko"]) assert.equal(P[l][2].length, P.es[2].length); },
  "숫자는 배우지 않는다"() { const d = { columns: [{ c: 1, name: "Cant", type: "number" }, { c: 2, name: "Producto", type: "text" }] }, m = TABLA.learn({}, d, [{ 1: { raw: "10", text: "10" }, 2: { raw: "Hllo negro", text: "Hllo negro" } }], [{ 1: "16", 2: "Hilo negro" }], []); assert(!m.fixes.Cant); assert.equal(m.fixes.Producto.hllonegro, "Hilo negro"); },
};
// PC에 쓰기: 메모리 파일 시스템으로
const libro = () => XL.create("Compras", ["Fecha", "No. Factura", "Producto", "Cantidad"], [["2026-01-02", "A-1", "Hilo", "5"], ["2026-01-03", "A-2", "Tela", "7"]], ["date", "text", "text", "number"]);
function disco(extra = {}) { const F = new Map([["C:\\d\\v.xlsx", libro()]]), op = []; return { F, op, readFile: async (p) => { if (!F.has(p)) throw new Error("ENOENT: " + p); return F.get(p).slice(); }, writeFile: async (p, b) => { op.push("w " + p); F.set(p, b.slice()); }, exists: async (p) => F.has(p), mkdir: async () => {}, rename: async (a, b) => { if (extra.bloqueado) throw new Error("EBUSY: locked"); op.push("mv"); F.set(b, F.get(a)); F.delete(a); }, rm: async (p) => { F.delete(p); } }; }
const enlace = () => { const d = XL.describe(XL.open(libro()), "Compras"); return { id: "e", ruta: "C:\\d\\v.xlsx", hoja: "Compras", fila: 1, titulos: PC.titulos(d) }; };
const job = () => ({ id: "j1", estado: "espera", filas: [{ 1: "2026-01-04", 2: "A-3", 3: "Aguja", 4: "1,200" }] });
const cuenta = (b) => XL.describe(XL.open(b), "Compras").count;
Object.assign(casos, {
  async "PC: 줄을 넣고 원본 복사본을 남긴다"() { const fs = disco(), j = job(), r = await PC.escribir(fs, enlace(), j, async (v) => Object.assign(j, v)); assert.deepEqual([r.a, r.b], [4, 4]); assert.equal(cuenta(fs.F.get("C:\\d\\v.xlsx")), 3); const c = [...fs.F].find(([k]) => k.includes("Copias")); assert.equal(cuenta(c[1]), 2); assert.equal(fs.F.size, 2); },
  async "PC: 같은 작업을 다시 해도 두 번 들어가지 않는다"() { const fs = disco(), j = job(); await PC.escribir(fs, enlace(), j, async (v) => Object.assign(j, v)); const r = await PC.escribir(fs, enlace(), j, async () => {}); assert(r.ya); assert.equal(cuenta(fs.F.get("C:\\d\\v.xlsx")), 3); },
  async "PC: 엑셀에서 열려 있으면 손대지 않는다"() { for (const f of [() => disco({ bloqueado: true }), () => { const d = disco(); d.F.set("C:\\d\\~$v.xlsx", new Uint8Array()); return d; }]) { const fs = f(); await assert.rejects(PC.escribir(fs, enlace(), job(), async () => {}), { code: "abierto" }); assert.equal(cuenta(fs.F.get("C:\\d\\v.xlsx")), 2); assert(![...fs.F.keys()].some((k) => k.endsWith(".tmp"))); } },
  async "PC: 제목이 바뀌었거나 파일이 없으면 멈춘다"() { const fs = disco(); await assert.rejects(PC.escribir(fs, { ...enlace(), titulos: "otra" }, job(), async () => {}), { code: "cambio" }); fs.F.clear(); await assert.rejects(PC.escribir(fs, enlace(), job(), async () => {}), { code: "noexiste" }); },
  async "PC: 쓰다가 끊긴 뒤 파일이 달라졌으면 사람에게 묻는다"() { const fs = disco(); await assert.rejects(PC.escribir(fs, enlace(), { ...job(), estado: "escribiendo", antes: "x", despues: "y" }, async () => {}), { code: "dudoso" }); },
});
(async () => { let mal = 0; for (const [n, f] of Object.entries(casos)) { try { await f(); console.log("통과", n); } catch (e) { mal++; console.log("실패", n, "\n  ", e.message); } } process.exit(mal ? 1 : 0); })();
