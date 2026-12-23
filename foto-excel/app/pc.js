/* pc.js: PC에 앱으로 설치했을 때만 도는 부분. 고른 엑셀에 폰에서 확인한 줄을 써 넣는다.
 * 순서: 파일을 새로 읽음 → 제목이 그대로인지 확인 → 원본 복사 → 임시 파일에 쓰고 검사 → 바꿔치기.
 * 같은 줄이 두 번 들어가지 않도록 쓰기 전후 파일의 지문을 작업에 먼저 적어 둔다. */
(function (root) {
  "use strict";
  const COPIAS = "Copias Foto a Excel", G = root.GUARDADO;
  let desk = null; const pedirDesk = () => (desk = desk || (root.claude?.use ? root.claude.use("desktop").catch(() => null) : Promise.resolve(null)));
  const escritorio = async () => { const d = await pedirDesk(); return d && d.fs ? d : null; };
  const instalacion = async () => { const d = await pedirDesk(); if (!d || !d.install) return null; const estado = await d.install.state().catch(() => "unavailable"); return estado === "available" || (estado === "installed" && d.install.open) ? { estado, hacer: () => (estado === "installed" ? d.install.open() : d.install.request()) } : null; };
  const huella = async (u) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", u))].map((b) => b.toString(16).padStart(2, "0")).join("");
  const partes = (ruta) => { const i = Math.max(ruta.lastIndexOf("/"), ruta.lastIndexOf("\\")); return { dir: ruta.slice(0, i), sep: ruta[i] || "/", nombre: ruta.slice(i + 1) }; };
  const corto = (d) => JSON.stringify({ ...d, keys: (d.keys || []).slice(-600), columns: d.columns.map((c) => (c.lex ? { ...c, lex: c.lex.slice(-150).map((x) => String(x).slice(0, 80)) } : c)) });
  const titulos = (d) => d.columns.map((c) => c.c + ":" + c.name).join("|");
  const falla = (code, message) => Object.assign(new Error(message || code), { code });
  const traduce = (e) => { const m = String(e && e.message || e); return e && e.code && !/^E[A-Z]+$/.test(e.code) ? e : /^(EBUSY|EPERM|EACCES)/.test(m) ? falla("abierto", m) : /^ENOENT/.test(m) ? falla("noexiste", m) : falla("otro", m); };

  // 엑셀 한 파일에 한 작업을 쓴다. fs만 받아서 시험하기 쉽게 했다
  async function escribir(fs, enlace, job, anotar) {
    const XL = root.XL, p = partes(enlace.ruta), une = (...x) => x.join(p.sep);
    let antes; try { antes = await fs.readFile(enlace.ruta); } catch (e) { throw traduce(e); }
    const h = await huella(antes);
    if (job.despues && h === job.despues) return { ya: true, a: job.a, b: job.b, bytes: antes }; // 지난번에 이미 들어갔다
    if (job.antes && job.antes !== h && job.estado === "escribiendo") throw falla("dudoso");
    if (await fs.exists(une(p.dir, "~$" + p.nombre)).catch(() => false)) throw falla("abierto");
    const book = XL.open(antes), d = XL.describe(book, enlace.hoja, enlace.fila);
    if (titulos(d) !== enlace.titulos) throw falla("cambio");
    const res = XL.append(book, enlace.hoja, enlace.fila, job.filas), despues = XL.save(book); XL.verify(antes, despues, enlace.hoja, res);
    const hd = await huella(despues), sello = new Date().toISOString().slice(0, 19).replace(/[-:]/g, "").replace("T", "-"), punto = p.nombre.lastIndexOf("."), copia = une(p.dir, COPIAS, p.nombre.slice(0, punto) + " " + sello + p.nombre.slice(punto)), tmp = une(p.dir, ".foto-excel-" + job.id + ".tmp");
    try {
      await fs.mkdir(une(p.dir, COPIAS), { recursive: true }); await fs.writeFile(copia, antes);
      if (await huella(await fs.readFile(copia)) !== h) throw falla("verify_failed");
      await fs.writeFile(tmp, despues); if (await huella(await fs.readFile(tmp)) !== hd) throw falla("verify_failed");
      await anotar({ estado: "escribiendo", antes: h, despues: hd, a: res.start, b: res.end });
      if (await huella(await fs.readFile(enlace.ruta)) !== h) throw falla("abierto"); // 그 사이 누가 고쳤다: 다음에 다시
      await fs.rename(tmp, enlace.ruta);
    } catch (e) { await fs.rm(tmp, { force: true }).catch(() => {}); throw traduce(e); }
    if (await huella(await fs.readFile(enlace.ruta)) !== hd) throw falla("dudoso");
    return { a: res.start, b: res.end, copia, bytes: despues };
  }

  const b64 = (s) => { let r = ""; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); r += String.fromCharCode(c & 255, c >> 8); } return btoa(r); };
  async function dialogo(d) {
    const os = await d.os.platform();
    if (os === "win32") {
      const ps = "Add-Type -AssemblyName System.Windows.Forms;$f=New-Object System.Windows.Forms.OpenFileDialog;$f.Filter='Excel (*.xlsx;*.xlsm)|*.xlsx;*.xlsm';$o=New-Object System.Windows.Forms.Form -Property @{TopMost=$true};if($f.ShowDialog($o) -eq 'OK'){[Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($f.FileName))}";
      const r = await d.childProcess.exec("powershell -NoProfile -STA -EncodedCommand " + b64(ps)); const s = r.stdout.trim(); return s ? new TextDecoder().decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0))) : "";
    }
    if (os === "darwin") { const r = await d.childProcess.exec(`osascript -e 'POSIX path of (choose file of type {"org.openxmlformats.spreadsheetml.sheet","org.openxmlformats.spreadsheetml.sheet.macroenabled"})'`); return r.stdout.trim(); }
    const r = await d.childProcess.exec("zenity --file-selection --file-filter='*.xlsx *.xlsm'"); return r.stdout.trim();
  }
  function icono() {
    const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"); x.fillStyle = "#00463c"; x.beginPath(); x.roundRect(0, 0, 256, 256, 56); x.fill();
    x.save(); x.translate(84, 128); x.rotate(-.12); x.fillStyle = "#fff"; x.fillRect(-44, -68, 88, 136); x.fillStyle = "#ff6f59"; for (let i = 0; i < 4; i++) x.fillRect(-30, -44 + i * 26, 60, 10); x.restore();
    x.fillStyle = "#e6f5c8"; x.fillRect(138, 66, 84, 124); x.fillStyle = "#00463c"; for (let i = 1; i < 4; i++) x.fillRect(138, 66 + i * 31, 84, 4); x.fillRect(174, 66, 4, 124); return c.toDataURL("image/png");
  }

  async function iniciar(d, ui) {
    const { el, poner, t, aviso, motivo, elegirHoja, atras, pieCon } = ui; d.app.dock.setIcon(icono()).catch(() => {});
    let pcId = await G.leer("pcId"); if (!pcId) { pcId = G.id(); await G.poner("pcId", pcId); }
    const n = await G.conectar(); let docs = [], ocupado = false, otra = 0;
    const mios = () => docs.filter((x) => x.tipo === "enlace" && !x.quitado && x.pc === pcId), jobs = (e) => docs.filter((x) => x.tipo === "job" && x.enlace === e.id);
    async function conectar(ruta) {
      ruta = ruta.trim().replace(/^"|"$/g, ""); if (!ruta) return;
      try {
        const bytes = await d.fs.readFile(ruta), book = root.XL.open(bytes), nombre = partes(ruta).nombre;
        elegirHoja({ nombre, book, volver: pinta, usar: async (hoja, fila) => { try { const desc = root.XL.describe(book, hoja, fila), id = G.id(); await n.doc("link_" + id).set({ tipo: "enlace", id, nombre, hoja, fila, ruta, pc: pcId, titulos: titulos(desc), desc: corto(desc), at: Date.now() }); pinta(); } catch (e) { aviso(motivo(e)); } } });
      } catch (e) { aviso(motivo(e.code ? e : traduce(e))); }
    }
    function pinta() {
      ui.S.donde = pinta; atras(null); pieCon(); if (!n) return poner(el("div", { class: "ancho" }, el("p", { class: "nota", textContent: t("pcSinCuenta") })));
      const E = mios(), ruta = el("input", { id: "pc-ruta", type: "text", autocomplete: "off", spellcheck: false });
      poner(el("section", { class: "portada" }, el("div", { class: "ancho", style: "grid-template-columns:minmax(0,1fr)" }, el("h1", { textContent: E.length ? t("pcTitulo") : t("pcElegir") }), el("p", { textContent: t("pcLema") }), el("button", { id: "b-elegir", class: E.length ? "seg" : "gran", textContent: t("pcElegir"), onclick: () => dialogo(d).then(conectar, (e) => aviso(motivo(traduce(e)))) }))),
        el("div", { class: "ancho" }, E.length ? el("ul", { class: "lista" }, E.map((e) => { const J = jobs(e), falta = J.filter((j) => j.estado !== "listo").length, ult = J.filter((j) => j.estado === "listo").sort((a, b) => b.fin - a.fin)[0], mal = J.find((j) => j.estado === "error"); return el("li", {}, el("div", {}, el("b", { textContent: e.nombre + ", " + e.hoja }), el("div", { class: "ayuda", textContent: mal ? t("errPc", { e: motivo({ code: mal.error, message: mal.detalle }) }) : falta ? t("pcPendientes", { n: falta }) : ult ? t("escrito", { f: e.nombre, a: ult.a, b: ult.b }) : t("pcEspera") })), mal && el("button", { class: "seg", textContent: t("reintentar"), onclick: () => n.doc("job_" + mal.id).update({ estado: "espera", error: "", antes: "", despues: "" }) }), el("button", { class: "seg", textContent: t("pcVer"), onclick: () => d.shell.showItemInFolder(e.ruta).catch((x) => aviso(motivo(traduce(x)))) }), el("button", { class: "plano ayuda", textContent: t("pcQuitar"), onclick: () => n.doc("link_" + e.id).update({ quitado: true }) })); })) : null,
          el("details", {}, el("summary", { textContent: t("pcRuta") }), el("label", { class: "campo" }, t("pcRuta"), ruta), el("button", { class: "seg", textContent: t("pcConectar"), onclick: () => conectar(ruta.value) })), el("p", { class: "ayuda", textContent: t("pcCopias", { c: COPIAS }) }), el("p", { class: "ayuda", textContent: t("pcDatos") })));
    }
    async function trabaja() {
      if (ocupado) return; ocupado = true; clearTimeout(otra);
      try {
        for (;;) {
          const vivos = new Map(mios().map((e) => [e.id, e])), j = docs.filter((x) => x.tipo === "job" && vivos.has(x.enlace) && (x.estado === "espera" || x.estado === "escribiendo") && !(x.luego > Date.now())).sort((a, b) => a.at - b.at)[0]; if (!j) break;
          const e = vivos.get(j.enlace), ref = n.doc("job_" + j.id), cambia = async (v) => { Object.assign(j, v); await ref.update(v); docs = docs.map((x) => (x.tipo === "job" && x.id === j.id ? { ...x, ...v } : x)); };
          j.filas = j.filas || [];
          try { const r = await escribir(d.fs, e, j, cambia); await cambia({ estado: "listo", a: r.a, b: r.b, fin: Date.now(), filas: [], error: "" }); await n.doc("link_" + e.id).update({ desc: corto(root.XL.describe(root.XL.open(r.bytes), e.hoja, e.fila)) }).catch(() => {}); }
          catch (x) { const y = x.code ? x : traduce(x); if (y.code === "abierto") { await cambia({ estado: "espera", antes: "", despues: "", error: "abierto", luego: Date.now() + 8000 }); } else await cambia({ estado: "error", error: y.code, detalle: String(y.message).slice(0, 200) }); }
        }
      } catch (e) { console.error(e); } finally { ocupado = false; if (docs.some((x) => x.tipo === "job" && x.estado === "espera")) otra = setTimeout(trabaja, 9000); if (ui.S.donde === pinta && !$abierto()) pinta(); }
    }
    const $abierto = () => document.activeElement && document.activeElement.id === "pc-ruta";
    pinta(); if (n) n.col.onSnapshot((s) => { docs = s.docs.map((x) => ({ ...x.data() })); if (ui.S.donde === pinta && !$abierto()) pinta(); trabaja(); }, (e) => aviso(motivo(e)));
  }
  root.PC = { escritorio, instalacion, iniciar, _: { escribir, huella, partes, corto, titulos, dialogo } };
})(typeof self !== "undefined" ? self : globalThis);
