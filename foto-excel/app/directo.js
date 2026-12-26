/* directo.js: 계정 없이 이 기기의 엑셀 파일에 바로 저장한다(File System Access). PC의 크롬과 엣지, 안드로이드 크롬에서 된다. 안 되는 브라우저에서는 예전처럼 사본을 내려받는다. */
(function (root) {
  "use strict";
  const G = root.GUARDADO, falla = (code) => Object.assign(new Error(code), { code });
  // 다른 페이지 안에 끼워진 화면에서는 브라우저가 막는다
  const hay = () => typeof root.showOpenFilePicker === "function" && root.self === root.top;
  const iguales = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  const leer = async (h) => new Uint8Array(await (await h.getFile()).arrayBuffer());
  async function elegir() {
    try { const [h] = await root.showOpenFilePicker({ types: [{ description: "Excel", accept: { "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"], "application/vnd.ms-excel.sheet.macroEnabled.12": [".xlsm"] } }] }); return h; } catch (e) { if (e && e.name === "AbortError") return null; throw e; }
  }
  const permiso = async (h, pedir) => { const q = { mode: "readwrite" }; return (await h.queryPermission(q)) === "granted" || (!!pedir && (await h.requestPermission(q)) === "granted"); };
  const buscar = async (h) => { try { return await leer(h); } catch (e) { throw falla(e && e.name === "NotFoundError" ? "noexiste" : "abierto"); } };
  const titulos = (d) => d.columns.map((c) => c.c + ":" + c.name).join("|");
  // 허락을 이미 받았으면 그 사이 엑셀에서 고친 내용까지 읽어 온다. 묻지는 않는다
  async function refrescar(d) { if (!d || !d.handle) return; try { if (await permiso(d.handle)) d.bytes = await leer(d.handle); } catch { /* 저장할 때 다시 확인한다 */ } }
  // hacer(bytes)는 새 파일 내용을 돌려준다. 쓰기 바로 전에 파일이 그대로인지 보고, 쓴 뒤에 다시 읽어 확인한다
  async function escribir(d, hacer) {
    if (!(await permiso(d.handle, true))) throw falla("permiso");
    const antes = await buscar(d.handle), X = root.XL, t = (b) => titulos(X.describe(X.open(b), d.hoja, d.fila || undefined)); if (d.bytes && t(antes) !== t(d.bytes)) throw falla("cambio");
    const despues = await hacer(antes); await G.poner("respaldo." + d.id, antes); if (!iguales(await buscar(d.handle), antes)) throw falla("abierto");
    try { const w = await d.handle.createWritable(); await w.write(despues); await w.close(); } catch (e) { throw falla(e && e.name === "NotFoundError" ? "noexiste" : e && e.name === "NotAllowedError" ? "permiso" : "abierto"); }
    if (!iguales(await buscar(d.handle), despues)) throw falla("verify_failed"); d.bytes = despues;
  }
  const api = { hay, elegir, refrescar, escribir, leer };
  root.DIRECTO = api;
})(self);
