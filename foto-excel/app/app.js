/* app.js: 화면과 흐름. 찍기 → 읽기 → 사진과 비교해 확인 → 저장. 확인하지 않은 줄이 하나라도 있으면 저장되지 않는다. */
{
  "use strict";
  const $ = (id) => document.getElementById(id), G = GUARDADO, vista = $("vista"), pie = $("pie");
  const el = (tag, p, ...h) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(p || {})) if (v !== undefined && v !== null && v !== false) { if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (k === "class") e.className = v; else if (k in e && k !== "list") e[k] = v; else e.setAttribute(k, v); } e.append(...h.flat().filter((x) => x !== null && x !== undefined && x !== false)); return e; };
  const S = { lang: "es", destinos: [], destino: null, cola: [], r: null, hist: [], total: { filas: 0, celdas: 0 }, enlaces: [], trabajos: [], error: "" };
  let t = TEXTOS.de("es");
  const poner = (...x) => { vista.replaceChildren(...x.flat().filter(Boolean)); window.scrollTo(0, 0); };
  const pieCon = (...x) => { pie.hidden = !x.length; pie.replaceChildren(el("div", { class: "ancho" }, ...x)); if (!x.length) pie.replaceChildren(); };
  let avisoT = 0; const aviso = (s) => { const a = $("aviso"); a.textContent = s; a.classList.add("ver"); clearTimeout(avisoT); avisoT = setTimeout(() => a.classList.remove("ver"), 3500); };
  const motivo = (e) => { const k = "e_" + (e && e.code || ""); return TEXTOS.T.es[k] ? t(k) : t("e_otro", { e: String(e && e.message || e).slice(0, 120) }); };
  const atras = (f) => { const b = $("atras"); b.hidden = !f; b.textContent = t("volver"); b.onclick = f; };
  const num = (v) => (typeof v === "number" ? v.toLocaleString(S.lang === "es" ? "es-GT" : S.lang, { maximumFractionDigits: 4 }) : String(v));
  const fecha = (iso) => { const d = new Date(iso + "T12:00:00"); return isNaN(d) ? iso : d.toLocaleDateString(S.lang === "es" ? "es-GT" : S.lang, { day: "numeric", month: "long", year: "numeric" }); };

  // ---------- 언어 ----------
  function idioma(l) { S.lang = l; t = TEXTOS.de(l); document.documentElement.lang = l; $("idioma").value = l; $("idioma-t").textContent = t("idioma"); $("visor-cerrar").textContent = t("cerrar"); try { localStorage.setItem("fe.idioma", l); } catch { /* 저장이 막힌 기기 */ } }
  for (const [k, v] of Object.entries(TEXTOS.NOMBRES)) $("idioma").append(el("option", { value: k, textContent: v }));

  // ---------- 글자 읽는 작업자 ----------
  let obrero = null, turno = 0; const espera = new Map(); let alBajar = () => {}, alLeer = () => {}, alVer = () => {};
  function trabajador() {
    if (obrero) return obrero;
    obrero = new Worker("lector.js", { type: "module" });
    const caer = (msg) => { for (const p of espera.values()) p.no(new Error(msg)); espera.clear(); obrero && obrero.terminate(); obrero = null; };
    obrero.onerror = (e) => { e.preventDefault(); caer(e.message || "worker"); };
    obrero.onmessage = ({ data: m }) => {
      if (m.t === "bajando") alBajar(m.n / m.de); else if (m.t === "listo") alBajar(1); else if (m.t === "leyendo") alLeer(m.p); else if (m.t === "cajas" || m.t === "leidas" || m.t === "giro") alVer(m); else if (m.t === "coreano") alLeer(-1);
      else if (m.t === "leido") { espera.get(m.id)?.ok(m.cajas); espera.delete(m.id); }
      else if (m.t === "error") { if (m.id === undefined) return; espera.get(m.id)?.no(new Error(m.msg)); espera.delete(m.id); }
    };
    return obrero;
  }
  const pedir = (m) => new Promise((ok, no) => { m.id = ++turno; espera.set(m.id, { ok, no }); trabajador().postMessage(m); });
  const preparar = () => { try { trabajador().postMessage({ t: "preparar" }); } catch { /* 읽을 때 다시 알린다 */ } };
  const imagenDe = (c) => { const d = c.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, c.width, c.height); return { data: d.data, width: d.width, height: d.height }; };

  // ---------- 넣을 곳 ----------
  const nombreDestino = (d) => (!d ? t("nuevo") : d.nombre);
  const subDestino = (d) => (!d ? t("nuevoSub") : (d.tipo === "pc" ? "PC, " : "") + t("hoja").toLowerCase() + " " + d.hoja);
  const descDe = (d) => (d.tipo === "pc" ? d.desc : XL.describe(XL.open(d.bytes), d.hoja, d.fila || undefined));
  const guardarDestinos = () => G.poner("destinos", S.destinos.filter((d) => d.tipo !== "pc"));
  const elegirDestino = (d) => { S.destino = d; G.poner("elegido", d ? d.id : ""); };

  const minutos = (celdas) => Math.max(1, Math.round(celdas * 3.5 / 60)); // 칸 하나를 손으로 치는 데 3.5초로 본 추정
  // ---------- 첫 화면 ----------
  const DIBUJO = `<svg viewBox="0 0 400 230" aria-hidden="true"><g transform="rotate(-7 95 118)"><rect x="28" y="20" width="136" height="188" rx="3" fill="#fff"/><rect x="42" y="36" width="62" height="9" fill="#10211e"/><rect x="42" y="51" width="88" height="5" fill="#a9b8b2"/><path d="M42 72h108" stroke="#10211e" stroke-width="2"/>${[0, 1, 2, 3].map((i) => `<rect x="42" y="${84 + i * 22}" width="14" height="7" fill="#53645f"/><rect x="64" y="${84 + i * 22}" width="${[42, 34, 48, 38][i]}" height="7" fill="#53645f"/><rect x="${122 + (i % 2) * 4}" y="${84 + i * 22}" width="${28 - (i % 2) * 4}" height="7" fill="#ff6f59"/>`).join("")}<path d="M96 176h54" stroke="#10211e" stroke-width="2"/><rect x="112" y="184" width="38" height="9" fill="#10211e"/></g><g>${[0, 1, 2, 3].map((i) => `<path d="M166 ${[92, 112, 133, 154][i]}C190 ${[88, 108, 130, 152][i]} 196 ${[82, 108, 134, 160][i]} 218 ${[82, 108, 134, 160][i]}" fill="none" stroke="#ff6f59" stroke-width="2.5"/><circle cx="218" cy="${82 + i * 26}" r="4" fill="#ff6f59"/>`).join("")}</g><g transform="translate(222 30)"><rect width="160" height="170" rx="6" fill="#e6f5c8"/><path d="M0 6a6 6 0 0 1 6-6h148a6 6 0 0 1 6 6v20H0z" fill="#b9d98a"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M0 ${39 + i * 26}h160" stroke="#9cbc74"/>`).join("")}<path d="M34 0v170M104 0v170" stroke="#9cbc74"/>${[0, 1, 2, 3].map((i) => `<rect x="10" y="${49 + i * 26}" width="14" height="7" fill="#00463c"/><rect x="44" y="${49 + i * 26}" width="${[42, 34, 48, 38][i]}" height="7" fill="#00463c"/><rect x="${118 + (i % 2) * 4}" y="${49 + i * 26}" width="${28 - (i % 2) * 4}" height="7" fill="#00463c"/>`).join("")}<rect x="10" y="9" width="14" height="8" fill="#00463c"/><rect x="44" y="9" width="40" height="8" fill="#00463c"/><rect x="118" y="9" width="28" height="8" fill="#00463c"/></g></svg>`;
  function inicio() {
    S.donde = inicio; atras(null); pieCon(); const caja = el("div", { class: "ancho" }); caja.innerHTML = DIBUJO;
    caja.append(el("h1", { textContent: t("lema") }),
      el("button", { id: "b-destino", class: "destino", onclick: destinos }, el("span", {}, el("small", { textContent: t("destino") }), el("b", { textContent: nombreDestino(S.destino) }), el("small", { textContent: subDestino(S.destino) })), el("u", { textContent: t("cambiar") })),
      el("button", { id: "b-foto", class: "gran", textContent: t("foto"), onclick: () => { preparar(); $("camara").click(); } }),
      el("div", { class: "dos" }, el("button", { id: "b-galeria", class: "seg", textContent: t("elegir"), onclick: () => { preparar(); $("galeria").click(); } }), el("button", { id: "b-muestra", class: "seg", textContent: t("muestra"), onclick: muestra })),
      el("p", { class: "ayuda", textContent: t("privado") }));
    const abajo = el("div", { class: "ancho" });
    if (S.borrador) abajo.append(el("div", { class: "nota" }, el("b", { textContent: t("borrador") }), el("div", { class: "fichas" }, el("button", { id: "b-seguir", textContent: t("continuar"), onclick: retomar }), el("button", { class: "si", textContent: t("descartar"), onclick: () => { S.borrador = null; G.quitar("borrador"); inicio(); } }))));
    if (S.hist.length) abajo.append(el("h2", { textContent: t("recientes") }), S.total.filas ? el("p", { class: "ayuda", textContent: t("total", { n: num(S.total.filas), m: num(minutos(S.total.celdas)) }) }) : "", el("ul", { class: "lista" }, S.hist.slice(0, 5).map(filaHist)));
    poner(el("section", { class: "portada" }, caja), abajo.children.length ? abajo : null);
  }
  function filaHist(h) {
    const j = h.trabajo && S.trabajos.find((x) => x.id === h.trabajo), d = S.destinos.find((x) => x.id === h.destino);
    const sub = h.trabajo ? (j ? estadoTrabajo(j) : t("enviado")) : t("donde", { f: h.nombre, h: h.hoja, a: h.a, b: h.b });
    return el("li", {}, el("div", {}, el("b", { textContent: h.nombre }), el("div", { class: "ayuda", textContent: new Date(h.at).toLocaleString(S.lang) + ". " + sub })), d && d.bytes && el("button", { class: "seg", textContent: t("bajar"), onclick: () => descargar(d) }), j && j.estado === "error" && el("button", { class: "seg", textContent: t("reintentar"), onclick: () => reintentar(j) }));
  }
  const estadoTrabajo = (j) => (j.estado === "listo" ? t("escrito", { f: j.nombre, a: j.a, b: j.b }) + " " + t("respaldo") : j.estado === "error" ? t("errPc", { e: motivo({ code: j.error, message: j.detalle }) }) : t("enviado") + ". " + t("enviadoSub"));
  const reintentar = async (j) => { const n = await G.conectar(); if (n) await n.doc("job_" + j.id).update({ estado: "espera", error: "", antes: "", despues: "" }); };

  // ---------- 넣을 곳 고르기 ----------
  function destinos() {
    S.donde = destinos; atras(inicio); pieCon(); const de = (d) => el("button", { class: "opcion", "aria-pressed": String((S.destino && S.destino.id) === (d && d.id) || (!S.destino && !d)), onclick: () => { elegirDestino(d); inicio(); } }, el("b", { textContent: nombreDestino(d) }), el("span", { class: "ayuda", textContent: subDestino(d) }));
    const lista = S.destinos.concat(S.enlaces);
    poner(el("div", { class: "ancho" }, el("h2", { textContent: t("destino") }), lista.map((d) => el("div", {}, de(d), d.tipo !== "pc" && el("button", { class: "plano ayuda", textContent: t("olvidar"), onclick: () => { S.destinos = S.destinos.filter((x) => x !== d); if (S.destino === d) elegirDestino(null); guardarDestinos(); destinos(); } }))), de(null),
      el("button", { id: "b-abrir", class: "opcion", onclick: () => $("archivo").click() }, el("b", { textContent: t("abrir") }), el("span", { class: "ayuda", textContent: t("abrirSub") })),
      el("button", { id: "b-pc", class: "opcion", onclick: ayudaPc }, el("b", { textContent: t("pc") }), el("span", { class: "ayuda", textContent: t("pcSub") }))));
  }
  async function ayudaPc() {
    S.donde = ayudaPc; atras(destinos); const n = await G.conectar(), dk = await PC.instalacion();
    poner(el("div", { class: "ancho" }, el("h2", { textContent: t("pc") }), n ? el("ol", { class: "pasos" }, t("pcPasos").map((x) => el("li", { textContent: x }))) : el("p", { class: "nota", textContent: t("pcSinCuenta") }), dk && el("button", { class: "gran", textContent: t(dk.estado === "installed" ? "pcAbrir" : "pcInstalar"), onclick: () => dk.hacer().catch((e) => aviso(motivo(e))) }), el("p", { class: "ayuda", textContent: t("pcDatos") }), el("h2", { textContent: S.enlaces.length ? t("destino") : t("pcNinguno") }), S.enlaces.map((d) => el("button", { class: "opcion", onclick: () => { elegirDestino(d); inicio(); } }, el("b", { textContent: d.nombre }), el("span", { class: "ayuda", textContent: subDestino(d) })))));
  }
  async function abrirArchivo(f) {
    try { const bytes = new Uint8Array(await f.arrayBuffer()), book = XL.open(bytes); elegirHoja({ nombre: f.name, book, bytes, volver: destinos, usar: (hoja, fila) => { const d = { id: G.id(), tipo: "archivo", nombre: f.name, hoja, fila, bytes }; S.destinos.unshift(d); guardarDestinos(); elegirDestino(d); if (S.pendiente) { const p = S.pendiente; S.pendiente = null; p(); } else inicio(); } }); } catch (e) { aviso(motivo(e)); }
  }
  // 탭과 제목 줄 고르기. PC 화면도 같이 쓴다
  function elegirHoja({ nombre, book, volver, usar }) {
    let hoja = book.sheets.find((s) => !s.hidden && XL.describe(book, s.name).headerRow)?.name || book.sheets[0].name, fila; atras(volver); pieCon();
    const pinta = () => {
      let d; try { d = XL.describe(book, hoja, fila); } catch (e) { d = { columns: [], error: motivo(e) }; }
      const cols = d.columns.filter((c) => c.type !== "formula" && !c.seq);
      poner(el("div", { class: "ancho" }, el("h2", { textContent: nombre }),
        book.sheets.length > 1 && el("label", { class: "campo" }, t("hoja"), el("select", { id: "s-hoja", onchange: (e) => { hoja = e.target.value; fila = undefined; pinta(); } }, book.sheets.map((s) => el("option", { value: s.name, selected: s.name === hoja, textContent: s.name + (s.hidden ? " (" + t("ocultas") + ")" : "") })))),
        cols.length ? el("div", { class: "nota bien" }, el("b", { textContent: t("columnas") }), el("p", { textContent: cols.map((c) => c.name).join(" · ") }), el("p", { class: "ayuda", textContent: t("filas", { n: d.count }) })) : el("p", { class: "nota", textContent: d.error || t("sinTitulos") }),
        el("details", { open: !cols.length }, el("summary", { textContent: t("encabezado") + (d.headerRow ? ": " + d.headerRow : "") }), el("label", { class: "campo" }, t("encabezado"), el("input", { id: "s-fila", type: "number", min: 1, max: 200, value: d.headerRow || 1, inputMode: "numeric", onchange: (e) => { fila = Math.max(1, +e.target.value || 1); pinta(); } }))),
        el("button", { id: "b-usar", class: "gran", textContent: t("usar"), disabled: !cols.length, onclick: () => usar(hoja, fila || d.headerRow) })));
    };
    pinta();
  }

  // ---------- 사진 읽기 ----------
  async function lienzo(blob) {
    let b; try { b = await createImageBitmap(blob, { imageOrientation: "from-image" }); } catch { b = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("image")); i.src = URL.createObjectURL(blob); }); }
    const w = b.width, h = b.height, k = Math.min(1, 3200 / Math.max(w, h)), c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k); const x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; x.drawImage(b, 0, 0, c.width, c.height); b.close && b.close(); return c;
  }
  async function muestra() { preparar(); try { const r = await fetch("ejemplo.jpg"); procesar(await r.blob(), { muestra: true }); } catch (e) { aviso(motivo(e)); } }
  function recibir(files) { const f = [...files]; if (!f.length) return; S.cola = f.slice(1); procesar(f[0], {}); }
  let corrida = 0;
  async function procesar(blob, op) {
    const yo = ++corrida, sigue = () => yo === corrida; S.donde = null; S.foto = null;
    const salir = () => { corrida++; S.cola = []; inicio(); }; atras(salir); pieCon();
    const caja = el("div", { class: "leer" }), barra = el("i"), que = el("h2", { textContent: t("leyendo") }), sub = el("p", { class: "ayuda", textContent: t("privado") });
    poner(caja, el("div", { class: "ancho" }, que, el("div", { class: "avance" }, barra), sub));
    alBajar = (p) => { if (!sigue()) return; if (p < 1) { que.textContent = t("bajando"); barra.style.width = p * 100 + "%"; } else { que.textContent = t("leyendo"); barra.style.width = "4%"; } };
    alLeer = (p) => { if (!sigue()) return; if (p < 0) que.textContent = t("coreano"); else { que.textContent = t("leyendo"); barra.style.width = 12 + p * 80 + "%"; } };
    try {
      const c = await lienzo(blob); if (!sigue()) return; S.foto = c; let vis = mini(c), lz = vis.getContext("2d"), kv = vis.width / c.width, qs = [], giro = 0; caja.append(vis);
      // 찾은 글자 줄을 표시하고, 읽은 줄은 불을 켠다
      const marca = (q, lleno) => { lz.beginPath(); q.forEach(([x, y], i) => (i ? lz.lineTo(x * kv, y * kv) : lz.moveTo(x * kv, y * kv))); lz.closePath(); if (lleno) { lz.fillStyle = "#b9e36055"; lz.fill(); } lz.strokeStyle = lleno ? "#00463c" : "#ff6f59"; lz.lineWidth = 1.5; lz.stroke(); };
      alVer = (m) => { if (!sigue()) return; if (m.t === "giro") { giro = m.g; S.foto = girar(c, giro); const v = mini(S.foto); vis.replaceWith(v); vis = v; lz = v.getContext("2d"); kv = v.width / S.foto.width; } else if (m.t === "cajas") { qs = m.q; qs.forEach((q) => marca(q)); } else m.i.forEach((i) => qs[i] && marca(qs[i], true)); };
      const img = imagenDe(c), luz = brillo(img); let cajas = await pedir({ t: "leer", img }); if (!sigue()) return; que.textContent = t("casi");
      const d = op.muestra ? null : S.destino, desc = d ? descDe(d) : TABLA.nuevo(cajas, t("columnas")), mem = (d && await G.leer("mem." + d.id)) || {}; mem.dateOrder = mem.dateOrder || await G.leer("fechas");
      let m = TABLA.map(cajas, desc, mem); if (m.want && m.want.length) { cajas = cajas.concat(await pedir({ t: "releer", quads: m.want })); if (!sigue()) return; m = TABLA.map(cajas, desc, mem); }
      if (!m.rows.length || !desc.columns.length || !m.rows.some((r) => Object.values(r).some((x) => x.text))) return nada();
      const hs = cajas.map((b) => Math.hypot(b.q[3][0] - b.q[0][0], b.q[3][1] - b.q[0][1])).sort((a, b) => a - b), med = hs[hs.length >> 1], conf = cajas.reduce((s, b) => s + b.conf, 0) / cajas.length;
      const otro = d && m.table ? m.header.filter((h) => h.col).length < Math.min(m.header.filter((h) => h.label).length, editables(desc).length) * .5 : false;
      S.r = nuevaRevision({ otro, m, desc, cajas, mem, destino: d, muestra: !!op.muestra, pega: luz < 55 ? "oscura" : med < 15 ? "lejos" : conf < .8 ? "borrosa" : "" });
      if (giro) blob = await new Promise((ok) => S.foto.toBlob(ok, "image/jpeg", .92)); if (!sigue()) return;
      S.blob = blob; guardarBorrador(); revisar();
    } catch (e) { if (sigue()) { console.error(e); nada(motivo(e)); } }
  }
  const girar = (c, g) => { const o = document.createElement("canvas"), v = g % 180; o.width = v ? c.height : c.width; o.height = v ? c.width : c.height; const x = o.getContext("2d", { willReadFrequently: true }); x.translate(o.width / 2, o.height / 2); x.rotate(g * Math.PI / 180); x.drawImage(c, -c.width / 2, -c.height / 2); return o; };
  const mini = (c) => { const k = Math.min(1, 900 / Math.max(c.width, c.height)), o = document.createElement("canvas"); o.width = c.width * k; o.height = c.height * k; o.getContext("2d").drawImage(c, 0, 0, o.width, o.height); return o; };
  const brillo = (g) => { let s = 0, n = 0; for (let i = 0; i < g.data.length; i += 4 * 997) { s += g.data[i] * .3 + g.data[i + 1] * .6 + g.data[i + 2] * .1; n++; } return s / n; };
  function nada(detalle) { atras(inicio); poner(el("div", { class: "ancho" }, el("h2", { textContent: t("nada") }), el("p", { textContent: detalle || t("nadaSub") }), el("button", { class: "gran", textContent: t("otra"), onclick: () => $("camara").click() }), el("button", { class: "seg", textContent: t("elegir"), onclick: () => $("galeria").click() }))); }

  // ---------- 확인 ----------
  const editables = (desc) => desc.columns.filter((c) => c.type !== "formula" && !c.seq);
  function nuevaRevision(x) {
    const r = { ...x, cols: editables(x.desc), ok: x.m.rows.map(() => false), comunOk: false, sumaVista: false, dupVista: false, id: G.id(), t0: Date.now(), quitadas: [] };
    r.original = x.m.rows.map((f) => Object.fromEntries(Object.entries(f).map(([c, v]) => [c, { raw: v.raw, text: v.text }])));
    for (const f of x.m.rows) for (const c of r.cols) comoEnFoto(f[c.c], c); return r;
  }
  // 숫자는 사진에 적힌 모양("53,822.80") 그대로 보여 줘야 눈으로 비교하기 쉽다. 값은 같다
  function comoEnFoto(x, c) { if (!x || !x.raw || x.text === "" || (c.type !== "number" && x.num === undefined)) return; const a = XL.parseNumber(x.raw), b = XL.parseNumber(x.text); if (a && b && !a.odd && a.v === b.v && !a.pct && !b.pct) x.text = x.raw.replace(/[^\d.,()-]/g, ""); }
  const filasDe = (r) => r.m.rows;
  const duda = (x) => x.flags && x.flags.length > 0 && !x.seguro;
  const esComun = (r, c) => filasDe(r).length > 0 && filasDe(r).every((f) => f[c.c].shared || f[c.c].comun);
  const esVacia = (r, c) => filasDe(r).every((f) => f[c.c].none && !f[c.c].comun);
  const revisa = (r) => TABLA.check(r.m, r.desc, r.cols);
  const sumasMal = (r) => (r.m.sums || []).filter((s) => !s.ok && s.sum !== null);
  function duplicado(r) { const k = r.desc.keyCol; if (!k || !r.desc.keys || !r.desc.keys.length) return null; const col = r.cols.find((c) => c.c === k); if (!col || TABLA.concept(col.name) !== "docno") return null; const v = filasDe(r).map((f) => f[k]?.text).find((v) => v && r.desc.keys.includes(XL.normKey(v))); return v || null; }
  const hayComun = (r) => r.cols.some((c) => esComun(r, c));
  const faltan = (r) => r.ok.filter((x) => !x).length + (hayComun(r) && !r.comunOk ? 1 : 0) + (sumasMal(r).length && !r.sumaVista ? 1 : 0) + (duplicado(r) && !r.dupVista ? 1 : 0);

  // 칸 둘레만 사진에서 오려 똑바로 보여 준다
  function recorte(qs, alto = 36) {
    const p = qs.flat(), q = qs[0], a = Math.atan2(q[1][1] - q[0][1], q[1][0] - q[0][0]), co = Math.cos(-a), si = Math.sin(-a), R = p.map(([x, y]) => [x * co - y * si, x * si + y * co]);
    let x0 = Math.min(...R.map((v) => v[0])), x1 = Math.max(...R.map((v) => v[0])), y0 = Math.min(...R.map((v) => v[1])), y1 = Math.max(...R.map((v) => v[1])); const g = Math.min(y1 - y0, Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1])) * .22; x0 -= g * 2; x1 += g * 2; y0 -= g; y1 += g;
    const k = alto * Math.min(3, devicePixelRatio || 1) / (y1 - y0), c = document.createElement("canvas"); c.width = Math.max(1, Math.min(1600, Math.round((x1 - x0) * k))); c.height = Math.round((y1 - y0) * k);
    const x = c.getContext("2d"); x.fillStyle = "#e9ece9"; x.fillRect(0, 0, c.width, c.height); x.scale(k, k); x.translate(-x0, -y0); x.rotate(-a); x.drawImage(S.foto, 0, 0); return c;
  }
  function verFoto(qs) {
    const c = $("visor-lienzo"), f = S.foto; c.width = f.width; c.height = f.height; const x = c.getContext("2d"); x.drawImage(f, 0, 0); $("visor").hidden = false; const caja = $("visor-caja");
    const w = qs ? Math.min(f.width, Math.max(caja.clientWidth * 2, 1300)) : caja.clientWidth; c.style.width = w + "px"; const k = w / f.width;
    if (qs) { x.strokeStyle = "#ff6f59"; x.lineWidth = 6; for (const q of qs) { x.beginPath(); q.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.closePath(); x.stroke(); } caja.scrollTo(qs[0][0][0] * k - 40, qs[0][0][1] * k - caja.clientHeight / 2); } else caja.scrollTo(0, 0);
    $("visor-cerrar").focus();
  }
  $("visor-cerrar").onclick = () => { $("visor").hidden = true; }; addEventListener("keydown", (e) => { if (e.key === "Escape") $("visor").hidden = true; });

  function fijar(r, filas, c, texto, seguro) {
    for (const f of filas) { const x = f[c.c]; x.text = texto; x.flags = []; x.seguro = seguro; x.tocado = true; x.none = false; delete x.hint; const p = c.type === "number" || c.type === "auto" ? XL.parseNumber(texto) : null; x.num = p ? p.v : undefined; const i = filasDe(r).indexOf(f); if (i >= 0 && filas.length === 1) r.ok[i] = false; }
    if (filas.length > 1 || esComun(r, c)) r.comunOk = false; r.sumaVista = r.dupVista = false; revisa(r); guardarBorrador();
  }
  function celda(r, c, filas, repinta) {
    const x = filas[0][c.c], mal = duda(x), abierta = mal || !x.text, id = "c" + c.c + "-" + (filas.length > 1 ? "t" : filasDe(r).indexOf(filas[0])), largo = String(x.text).length > (c.type === "number" ? 14 : 12);
    const inp = el("input", { id, type: c.type === "date" && (!x.text || /^\d{4}-\d\d-\d\d$/.test(x.text)) ? "date" : "text", value: x.text, inputMode: c.type === "number" ? "decimal" : "text", autocomplete: "off", enterKeyHint: "done", oninput: () => { fijar(r, filas, c, inp.value.trim(), true); cuentaPie(r); }, onchange: () => setTimeout(repinta, 250), onkeydown: (e) => { if (e.key === "Enter") inp.blur(); } });
    const ver = abierta ? null : el("button", { class: "valor", id: id + "v", textContent: c.type === "date" ? fecha(x.text) : x.text, "aria-label": c.name + ": " + x.text, onclick: () => { ver.replaceWith(inp); inp.focus(); inp.select && inp.type === "text" && inp.select(); } });
    const f = (x.flags || [])[0], fichas = [];
    if (mal) {
      const pon = (v, extra) => () => { extra && extra(); fijar(r, filas, c, v, true); repinta(); };
      if (x.flags.includes("date_order") && /^\d{4}-/.test(x.text)) { const [y, m, d] = x.text.split("-"), otra = `${y}-${d}-${m}`; fichas.push(el("button", { textContent: fecha(x.text), onclick: pon(x.text, () => (r.mem.dateOrder = r.mem.dateOrder || "dmy")) }), el("button", { textContent: fecha(otra), onclick: pon(otra, () => (r.mem.dateOrder = r.mem.dateOrder === "mdy" ? "dmy" : "mdy")) })); }
      else { if (x.hint !== undefined && x.hint !== x.text) fichas.push(el("button", { textContent: x.hint, onclick: pon(x.hint) })); fichas.push(el("button", { class: "si", textContent: t("esta"), onclick: () => { for (const g of filas) g[c.c].seguro = true; guardarBorrador(); repinta(); } })); }
    }
    return el("div", { class: "celda" + (mal ? " duda" : "") + (largo ? " larga" : ""), "data-duda": mal ? "1" : undefined }, el("label", { htmlFor: id, textContent: c.name }), x.qs && x.qs.length ? el("button", { class: "recorte", "aria-label": t("verFoto") + ": " + c.name, onclick: () => verFoto(x.qs) }, recorte(x.qs)) : null, abierta ? inp : ver, mal ? el("span", { class: "por", textContent: t("f_" + f) }) : null, fichas.length ? el("div", { class: "fichas" }, fichas) : null);
  }
  const confirmar = (r, card, filas, cols, listo) => { const primera = cols.find((c) => duda(filas[0][c.c])); if (primera) { aviso(t("falta1")); const e = card.querySelector("[data-duda]"); e && e.scrollIntoView({ block: "center", behavior: "smooth" }); return; } listo(); guardarBorrador(); };
  function tarjetaFila(r, i) {
    const f = filasDe(r)[i], cols = r.cols.filter((c) => !esComun(r, c) && !esVacia(r, c));
    if (r.ok[i]) return el("article", { class: "fila hecha", id: "fila-" + i }, el("button", { class: "res", onclick: () => { r.ok[i] = false; pintaFila(r, i); cuentaPie(r); } }, el("small", { textContent: t("okCorto") }), el("span", { textContent: cols.map((c) => f[c.c].text).filter(Boolean).join(" · ") }), el("u", { class: "ayuda", textContent: t("cambiar") })));
    const n = cols.filter((c) => duda(f[c.c])).length, card = el("article", { class: "fila", id: "fila-" + i }), rep = () => { filasDe(r).forEach((g, k) => { if (k === i || !r.ok[k]) pintaFila(r, k, k !== i); else if (r.cols.some((c) => duda(g[c.c]))) { r.ok[k] = false; pintaFila(r, k); } }); pintaAvisos(r); cuentaPie(r); };
    card.append(el("header", {}, el("b", { textContent: t("fila", { n: i + 1 }) }), el("span", { class: n ? "" : "bien", textContent: n ? t("dudas", { n }) : "" }), el("button", { class: "plano ayuda", textContent: t("borrar"), onclick: () => quitarFila(r, i) })), el("div", { class: "celdas" }, cols.map((c) => celda(r, c, [f], rep))), el("button", { class: "ok", textContent: t("ok"), onclick: () => confirmar(r, card, [f], cols, () => { r.ok[i] = true; pintaFila(r, i); cuentaPie(r); siguiente(r, i); }) }));
    return card;
  }
  const pintaFila = (r, i, quieta) => { const e = $("fila-" + i); if (!e || (quieta && e.contains(document.activeElement))) return; e.replaceWith(tarjetaFila(r, i)); };
  function siguiente(r, i) { const n = r.ok.findIndex((x, k) => k > i && !x), k = n >= 0 ? n : r.ok.findIndex((x) => !x), e = k >= 0 ? $("fila-" + k) : null; if (e) e.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); }
  function quitarFila(r, i) { const [f] = r.m.rows.splice(i, 1), [k] = r.ok.splice(i, 1), [o] = r.original.splice(i, 1); r.quitadas.push([i, f, k, o]); r.sumaVista = false; revisa(r); guardarBorrador(); pintaTodo(r); }
  function agregarFila(r) { const base = filasDe(r)[0], f = {}; for (const c of r.cols) { const x = base && base[c.c]; f[c.c] = x && (x.shared || x.comun) ? { ...x } : { text: "", flags: [], none: x ? x.none : false }; } r.m.rows.push(f); r.ok.push(false); r.original.push({}); guardarBorrador(); pintaTodo(r); $("fila-" + (r.ok.length - 1)).scrollIntoView({ block: "center" }); }
  function tarjetaComun(r) {
    const cols = r.cols.filter((c) => esComun(r, c)); if (!cols.length) return null; const filas = filasDe(r);
    if (r.comunOk) return el("article", { class: "fila hecha", id: "comun" }, el("button", { class: "res", onclick: () => { r.comunOk = false; pintaComun(r); cuentaPie(r); } }, el("small", { textContent: t("okCorto") }), el("span", { textContent: cols.map((c) => (c.type === "date" ? fecha(filas[0][c.c].text) : filas[0][c.c].text)).filter(Boolean).join(" · ") }), el("u", { class: "ayuda", textContent: t("cambiar") })));
    const card = el("article", { class: "fila", id: "comun" }), n = cols.filter((c) => duda(filas[0][c.c])).length;
    card.append(el("header", {}, el("b", { textContent: t("comun") }), el("span", { textContent: n ? t("dudas", { n }) : "" })), el("div", { class: "celdas" }, cols.map((c) => celda(r, c, filas, () => { pintaComun(r); pintaAvisos(r); cuentaPie(r); }))), el("button", { class: "ok", textContent: t("ok"), onclick: () => confirmar(r, card, filas, cols, () => { r.comunOk = true; pintaComun(r); cuentaPie(r); siguiente(r, -1); }) })); return card;
  }
  const pintaComun = (r) => $("comun")?.replaceWith(tarjetaComun(r));
  function avisos(r) {
    const caja = el("div", { id: "avisos", class: "filas" }), nom = (c) => r.cols.find((k) => k.c === c)?.name || "";
    for (const s of r.m.sums || []) if (s.ok) caja.append(el("p", { class: "nota bien", textContent: t("sumaOk", { c: nom(s.c), v: num(s.doc) }) })); else if (s.sum !== null) caja.append(el("div", { class: "nota" }, el("b", { textContent: t("sumaMal", { c: nom(s.c), s: num(s.sum), v: num(s.doc) }) }), r.sumaVista ? null : el("div", { class: "fichas" }, el("button", { class: "si", textContent: t("sumaVi"), onclick: () => { r.sumaVista = true; pintaAvisos(r); cuentaPie(r); } }))));
    const d = duplicado(r); if (d) caja.append(el("div", { class: "nota" }, el("b", { textContent: t("dup", { v: d }) }), r.dupVista ? null : el("div", { class: "fichas" }, el("button", { class: "si", textContent: t("dupVi"), onclick: () => { r.dupVista = true; pintaAvisos(r); cuentaPie(r); } }))));
    return caja;
  }
  const pintaAvisos = (r) => $("avisos")?.replaceWith(avisos(r));
  function cuentaPie(r) {
    const n = faltan(r), k = filasDe(r).length; let b = $("b-guardar"); if (!b) { b = el("button", { id: "b-guardar", class: "gran", onclick: () => guardar(r) }); pieCon(b); }
    b.disabled = n > 0 || !k; b.textContent = n > 0 ? t("quedan", { n }) : t("guardarN", { n: k });
  }
  function mapa(r) {
    const filas = r.m.header.filter((h) => h.label || h.sample.length), sobra = r.desc.nuevo ? [] : filas.filter((h) => !h.col).map((h) => h.label || h.sample[0]);
    const cambiar = (h, v) => { const mem = r.mem; mem.aliases = mem.aliases || {}; const k = TABLA.tight(h.label), col = r.cols.find((c) => c.c === +v); for (const a of Object.keys(mem.aliases)) if (col && mem.aliases[a] === col.name) delete mem.aliases[a]; mem.aliases[k] = col ? col.name : null; for (const o of filas) if (o !== h && col && o.col === col.c) mem.aliases[TABLA.tight(o.label)] = null; rehacer(r); };
    return el("details", { id: "mapa" }, el("summary", { textContent: t("mapa") + (sobra.length ? ". " + t("sobra", { l: sobra.join(", ") }) : "") }), el("div", { class: "filas" }, r.desc.nuevo
      ? r.cols.map((c) => el("div", { class: "mapa" }, el("span", { class: "ayuda", textContent: filasDe(r)[0]?.[c.c]?.text || "" }), el("input", { "aria-label": t("nombreCol"), value: c.name, onchange: (e) => { c.name = e.target.value.trim() || c.name; pintaTodo(r); } }), el("button", { class: "plano ayuda", textContent: t("quitarCol"), onclick: () => { if (r.cols.length < 2) return; r.desc.columns = r.desc.columns.filter((x) => x !== c); r.cols = editables(r.desc); pintaTodo(r); } })))
      : [el("p", { class: "ayuda", textContent: t("mapaSub") }), ...filas.filter((h) => h.label).map((h) => el("div", { class: "mapa" }, el("span", { textContent: h.label }), el("select", { "aria-label": h.label, onchange: (e) => cambiar(h, e.target.value) }, el("option", { value: "", textContent: t("noPoner") }), r.cols.map((c) => el("option", { value: c.c, textContent: c.name, selected: c.c === h.col })))))]));
  }
  function aNuevo(r) { const desc = TABLA.nuevo(r.cajas, t("columnas")), m = TABLA.map(r.cajas, desc, {}); if (!m.rows.length) return; elegirDestino(null); S.r = nuevaRevision({ m, desc, cajas: r.cajas, mem: {}, destino: null, muestra: false, pega: r.pega }); guardarBorrador(); revisar(); }
  function rehacer(r) { const m = TABLA.map(r.cajas, r.desc, r.mem); if (!m.rows.length) return; const n = nuevaRevision({ m, desc: r.desc, cajas: r.cajas, mem: r.mem, destino: r.destino, muestra: r.muestra, pega: r.pega }); S.r = n; aviso(t("cambioMapa")); guardarBorrador(); revisar(); }
  function pintaTodo(r) { const y = scrollY; revisar(); scrollTo(0, y); }
  function revisar() {
    const r = S.r; S.donde = revisar; atras(() => { S.cola = []; leerBorrador().then(inicio); });
    const vacias = r.cols.filter((c) => esVacia(r, c));
    poner(el("div", { class: "ancho amplio" }, el("div", {}, el("h2", { textContent: t("revisar") }), el("p", { class: "ayuda", textContent: t("revisarSub") + " " + nombreDestino(r.destino) })),
      r.pega ? el("div", { class: "nota" }, el("b", { textContent: t(r.pega) }), el("div", { class: "fichas" }, el("button", { textContent: t("otra"), onclick: () => $("camara").click() }), el("button", { class: "si", textContent: t("seguir"), onclick: () => { r.pega = ""; pintaTodo(r); } }))) : null,
      r.otro ? el("div", { class: "nota" }, el("b", { textContent: t("otroTipo", { f: nombreDestino(r.destino) }) }), el("div", { class: "fichas" }, el("button", { id: "b-otro", textContent: t("otroNuevo"), onclick: () => aNuevo(r) }), el("button", { class: "si", textContent: t("seguir"), onclick: () => { r.otro = false; pintaTodo(r); } }))) : null,
      avisos(r), el("div", { class: "filas" }, tarjetaComun(r), filasDe(r).map((f, i) => tarjetaFila(r, i))),
      el("div", { class: "fichas", style: "display:flex;gap:8px;flex-wrap:wrap" }, el("button", { class: "seg", textContent: t("agregar"), onclick: () => agregarFila(r) }), r.quitadas.length ? el("button", { class: "seg", textContent: t("deshacer"), onclick: () => { const [i, f, k, o] = r.quitadas.pop(); r.m.rows.splice(i, 0, f); r.ok.splice(i, 0, k); r.original.splice(i, 0, o); revisa(r); pintaTodo(r); } }) : null, el("button", { class: "seg", textContent: t("verFoto"), onclick: () => verFoto() })),
      vacias.length ? el("details", {}, el("summary", { textContent: t("vacias") + ": " + vacias.map((c) => c.name).join(", ") }), el("div", { class: "celdas" }, vacias.map((c) => celda(r, c, filasDe(r), () => { if (filasDe(r)[0][c.c].text) { filasDe(r).forEach((f) => { f[c.c].comun = true; }); pintaTodo(r); } })))) : null,
      mapa(r)));
    pie.replaceChildren(); cuentaPie(r);
  }

  // ---------- 확인하다 만 서류 ----------
  let borradorT = 0;
  function guardarBorrador() { clearTimeout(borradorT); const r = S.r; if (!r || r.muestra) return; borradorT = setTimeout(() => { if (S.r !== r) return; G.poner("borrador", { blob: S.blob, r: { ...r, destino: r.destino ? r.destino.id : null }, at: Date.now() }).catch(() => {}); }, 400); }
  const leerBorrador = async () => { S.borrador = (await G.leer("borrador")) || null; };
  async function retomar() { const b = S.borrador; try { S.foto = await lienzo(b.blob); S.blob = b.blob; const d = b.r.destino ? S.destinos.concat(S.enlaces).find((x) => x.id === b.r.destino) : null; if (b.r.destino && !d) throw new Error("destino"); S.r = { ...b.r, destino: d }; S.r.cols = editables(S.r.desc); revisar(); } catch { S.borrador = null; G.quitar("borrador"); inicio(); } }

  // ---------- 저장 ----------
  let guardando = false;
  async function guardar(r) {
    if (guardando || faltan(r) > 0 || !filasDe(r).length) return; // 확인이 끝나지 않으면 어떤 길로도 저장하지 않는다
    guardando = true; const b = $("b-guardar"); b && (b.disabled = true);
    try {
      const filas = filasDe(r).map((f) => Object.fromEntries(r.cols.map((c) => [c.c, f[c.c].text]).filter(([, v]) => v !== ""))); let d = r.destino, res;
      if (!d) {
        const cols = r.desc.columns, tabla = filasDe(r).map((f) => cols.map((c) => f[c.c].text)), nombre = nombreNuevo(); const bytes = XL.create("Datos", cols.map((c) => c.name), tabla, cols.map((c) => c.type));
        d = { id: G.id(), tipo: "archivo", nombre, hoja: "Datos", fila: 1, bytes, propio: true }; res = { start: 2, end: tabla.length + 1 }; if (!r.muestra) { S.destinos.unshift(d); elegirDestino(d); }
      } else if (d.tipo === "pc") {
        const n = await G.conectar(); if (!n) throw new Error(t("pcSinCuenta")); await n.doc("job_" + r.id).set({ tipo: "job", id: r.id, enlace: d.id, nombre: d.nombre, hoja: d.hoja, filas, estado: "espera", at: Date.now() }); res = { trabajo: r.id };
      } else {
        const antes = d.bytes, book = XL.open(antes); res = XL.append(book, d.hoja, d.fila, filas); const despues = XL.save(book); XL.verify(antes, despues, d.hoja, res); d.bytes = despues;
      }
      if (!r.muestra) { await guardarDestinos(); const links = r.m.header.filter((h) => h.label && r.mem.aliases && TABLA.tight(h.label) in r.mem.aliases).map((h) => ({ label: h.label, col: h.col })); await G.poner("mem." + d.id, TABLA.learn(r.mem, r.desc, r.original, filasDe(r).map((f) => Object.fromEntries(r.cols.map((c) => [c.c, f[c.c].text]))), r.desc.nuevo ? [] : links, r.mem.dateOrder)); S.hist.unshift({ at: Date.now(), nombre: d.nombre, hoja: d.hoja, a: res.start, b: res.end, n: filas.length, destino: d.id, trabajo: res.trabajo }); S.hist = S.hist.slice(0, 20); G.poner("hist", S.hist); S.total = { filas: S.total.filas + filas.length, celdas: S.total.celdas + filas.length * r.cols.length }; G.poner("total", S.total); if (r.mem.dateOrder) G.poner("fechas", r.mem.dateOrder); ANUNCIOS.contar(); clearTimeout(borradorT); S.r = null; S.borrador = null; await G.quitar("borrador"); }
      hecho(d, res, filas.length, filas.length * r.cols.length);
    } catch (e) { console.error(e); aviso(motivo(e)); cuentaPie(r); } finally { guardando = false; }
  }
  function nombreNuevo() { const d = new Date(), base = "Documentos " + d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); let n = base + ".xlsx", i = 2; while (S.destinos.some((x) => x.nombre === n)) n = base + " (" + i++ + ").xlsx"; return n; }
  async function descargar(d) {
    try {
      const dl = window.claude?.use ? await window.claude.use("downloads") : null, nombre = d.propio ? d.nombre : d.nombre.replace(/(\.xls[xm])$/i, " (actualizado)$1"), blob = new Blob([d.bytes], { type: /m$/i.test(nombre) ? "application/vnd.ms-excel.sheet.macroEnabled.12" : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      if (dl) await dl.save({ filename: nombre, data: blob }); else if (!window.claude) { const a = el("a", { href: URL.createObjectURL(blob), download: nombre }); a.click(); } else return aviso(t("noDescargo"));
      aviso(t("descargado"));
    } catch (e) { if (!/declin|cancel|denied/i.test(String(e && (e.code || e.message)))) aviso(motivo(e)); }
  }
  function hecho(d, res, n, celdas) {
    S.donde = () => hecho(d, res, n, celdas); atras(inicio); pieCon(); const j = res.trabajo && S.trabajos.find((x) => x.id === res.trabajo);
    const sig = async () => { await ANUNCIOS.despuesDeGuardar(); if (S.cola.length) { const f = S.cola.shift(); procesar(f, {}); } else { inicio(); $("camara").click(); } };
    poner(el("section", { class: "portada" }, el("div", { class: "ancho", style: "grid-template-columns:minmax(0,1fr)" }, el("h1", { textContent: res.trabajo && !(j && j.estado === "listo") ? t("enviado") : t("listo", { n }) }), el("p", { id: "estado", textContent: res.trabajo ? (j ? estadoTrabajo(j) : t("enviadoSub")) : t("donde", { f: d.nombre, h: d.hoja, a: res.start, b: res.end }) }), !res.trabajo ? el("button", { id: "b-bajar", class: "gran", textContent: t("bajar"), onclick: () => descargar(d) }) : null, el("p", { textContent: t("ahorro", { m: minutos(celdas) }) }), !res.trabajo && !d.propio ? el("p", { class: "ayuda", textContent: t("bajarSub") }) : null, el("button", { id: "b-siguiente", class: res.trabajo ? "gran" : "seg", textContent: S.cola.length ? t("siguienteN", { n: S.cola.length }) : t("siguiente"), onclick: sig }))));
  }

  // ---------- 시작 ----------
  for (const id of ["camara", "galeria"]) $(id).onchange = (e) => { const f = [...e.target.files]; e.target.value = ""; recibir(f); };
  $("archivo").onchange = (e) => { const f = e.target.files[0]; e.target.value = ""; if (f) abrirArchivo(f); };
  addEventListener("dragover", (e) => e.preventDefault()); addEventListener("drop", (e) => { e.preventDefault(); const f = [...(e.dataTransfer?.files || [])]; if (!f.length) return; if (/\.xls[xm]$/i.test(f[0].name)) abrirArchivo(f[0]); else recibir(f.filter((x) => x.type.startsWith("image/"))); });
  $("idioma").onchange = (e) => { idioma(e.target.value); S.donde && S.donde(); };
  async function nube() {
    const n = await G.conectar(); if (!n) return;
    n.col.onSnapshot((s) => {
      const docs = s.docs.map((d) => d.data()).filter(Boolean); S.enlaces = docs.filter((x) => x.tipo === "enlace" && !x.quitado).map((x) => ({ id: x.id, tipo: "pc", nombre: x.nombre, hoja: x.hoja, desc: JSON.parse(x.desc) })); S.trabajos = docs.filter((x) => x.tipo === "job");
      if (S.destino?.tipo === "pc") S.destino = S.enlaces.find((x) => x.id === S.destino.id) || null; else if (!S.destino && S.elegido) { const d = S.enlaces.find((x) => x.id === S.elegido); if (d) { S.destino = d; S.elegido = ""; } }
      if (S.donde && S.donde !== revisar) S.donde();
    }, () => {});
  }
  (async () => {
    let l; try { l = localStorage.getItem("fe.idioma"); } catch { /* 저장이 막힌 기기 */ } idioma(TEXTOS.T[l] ? l : TEXTOS.T[(navigator.language || "es").slice(0, 2)] ? navigator.language.slice(0, 2) : "es");
    inicio(); const [ds, sel, hist, total] = await Promise.all([G.leer("destinos"), G.leer("elegido"), G.leer("hist"), G.leer("total")]); S.total = total || S.total; S.destinos = ds || []; S.elegido = sel || ""; S.destino = S.destinos.find((d) => d.id === sel) || null; S.hist = hist || []; await leerBorrador(); if (S.donde === inicio) inicio();
    const pc = await PC.escritorio(); if (pc) return PC.iniciar(pc, { el, poner, t: (...a) => t(...a), aviso, motivo, elegirHoja, atras, pieCon, S }); nube();
  })();
  window.FOTOEXCEL = { S, faltan, guardar, procesar }; // 시험용
}
