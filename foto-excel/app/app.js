/* app.js: 화면과 흐름. 찍기 → 읽기 → 사진과 비교해 확인 → 저장. 확인하지 않은 줄이 하나라도 있으면 저장되지 않는다. */
{
  "use strict";
  const $ = (id) => document.getElementById(id), G = GUARDADO, vista = $("vista"), pie = $("pie");
  const el = (tag, p, ...h) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(p || {})) if (v !== undefined && v !== null && v !== false) { if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (k === "class") e.className = v; else if (k in e && k !== "list") e[k] = v; else e.setAttribute(k, v); } e.append(...h.flat().filter((x) => x !== null && x !== undefined && x !== false)); return e; };
  const S = { docs: [], sinFotos: false, lang: "es", destinos: [], destino: null, cola: [], r: null, hist: [], total: { filas: 0, celdas: 0 }, enlaces: [], trabajos: [], error: "" };
  let t = TEXTOS.de("es");
  const poner = (...x) => { vista.replaceChildren(...x.flat().filter(Boolean)); window.scrollTo(0, 0); };
  const pieCon = (...x) => { pie.hidden = !x.length; pie.replaceChildren(el("div", { class: "ancho" }, ...x)); if (!x.length) pie.replaceChildren(); };
  let avisoT = 0; const aviso = (s) => { const a = $("aviso"); a.textContent = s; a.classList.add("ver"); clearTimeout(avisoT); avisoT = setTimeout(() => a.classList.remove("ver"), 3500); };
  const motivo = (e) => { const k = "e_" + (e && e.code || ""); return TEXTOS.T.es[k] ? t(k) : t("e_otro", { e: String(e && e.message || e).slice(0, 120) }); };
  const atras = (f) => { const b = $("atras"); b.hidden = !f; b.setAttribute("aria-label", t("volver")); b.replaceChildren(icono("atras")); b.onclick = f; };
  const num = (v) => (typeof v === "number" ? v.toLocaleString(S.lang === "es" ? "es-GT" : S.lang, { maximumFractionDigits: 4 }) : String(v));
  const fecha = (iso) => { const d = new Date(iso + "T12:00:00"); return isNaN(d) ? iso : d.toLocaleDateString(S.lang === "es" ? "es-GT" : S.lang, { day: "numeric", month: "short", year: "numeric" }); };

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
      if (m.t === "bajando") { alBajar(m.n / m.de); lector(m.n / m.de); } else if (m.t === "listo") { alBajar(1); lector(1); try { localStorage.setItem("fe.lector", "1"); } catch { /* 저장이 막힌 기기 */ } } else if (m.t === "leyendo") alLeer(m.p); else if (m.t === "cajas" || m.t === "leidas" || m.t === "giro") alVer(m); else if (m.t === "coreano") alLeer(-1);
      else if (m.t === "leido") { espera.get(m.id)?.ok(m.cajas); espera.delete(m.id); }
      else if (m.t === "error") { if (m.id === undefined) return; espera.get(m.id)?.no(new Error(m.msg)); espera.delete(m.id); }
    };
    return obrero;
  }
  // 첫 화면에서 읽기 도구를 받는 중이면 얼마나 받았는지 보여 준다. 아직 안 받았으면 크기를 미리 알린다
  let recibido = 0; const MB = 31;
  function lector(p) { recibido = p; const e = $("lector"); if (!e) return; let antes = false; try { antes = !!localStorage.getItem("fe.lector"); } catch { /* 저장이 막힌 기기 */ } if (p >= 1 && !e.hidden && e.firstChild.textContent) e.classList.add("fin"); else e.hidden = p >= 1 || antes; if (e.classList.contains("fin")) return; e.firstChild.textContent = p ? t("preparando", { n: Math.min(99, Math.floor(p * 100)) }) : t("pesa", { n: MB }); e.lastChild.hidden = !p; e.lastChild.firstChild.style.width = p * 100 + "%"; }
  // 데이터 요금이 들지 않을 때(와이파이나 컴퓨터)만 첫 화면 뒤에 스스로 받는다
  const gratis = () => { const c = navigator.connection || {}; if (c.saveData) return false; return /^(wifi|ethernet)$/.test(c.type || "") || (c.type !== "cellular" && matchMedia("(pointer:fine)").matches); };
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
  const LETRA = (i) => String.fromCharCode(65 + i % 26);
  // 엑셀처럼 열 글자와 줄 번호가 있는 작은 표. 첫 화면의 예시와 저장 결과에 같이 쓴다
  const hojita = (titulos, filas, desde, letras) => el("div", { class: "hoja", tabIndex: titulos.length > 4 ? 0 : undefined }, el("table", {}, el("thead", {}, el("tr", { "aria-hidden": "true" }, el("th", { class: "esq" }), titulos.map((_, i) => el("th", { textContent: letras?.[i] || LETRA(i) })))),
    el("tbody", {}, el("tr", { class: "tit" }, el("th", { textContent: desde > 2 ? "" : "1" }), titulos.map((x) => el("td", { textContent: x }))), filas.map((f, k) => el("tr", {}, el("th", { textContent: desde + k }), f.map((v) => el("td", { class: /^[\d.,-]+$/.test(v) ? "n" : "", textContent: v })))))));
  const EJEMPLO = { es: ["Cantidad", "Descripción", "Precio", "Total"], en: ["Qty", "Item", "Price", "Total"], ko: ["수량", "품명", "단가", "금액"] };
  // 첫 화면 그림: 종이 위로 형광펜이 한 줄씩 지나가면, 그 줄이 아래 엑셀에 적힌다
  const FILAS = { es: ["Mercería El Carrete", "Factura B-0418", [["12", "Hilo blanco 40/2", "Q 8.50", "Q 102.00"], ["5", "Agujas No. 11", "Q 14.00", "Q 70.00"], ["3", "Cinta métrica", "Q 12.50", "Q 37.50"]], "Q 209.50"], en: ["Reel & Thread Supply", "Invoice B-0418", [["12", "White thread 40/2", "8.50", "102.00"], ["5", "Needles No. 11", "14.00", "70.00"], ["3", "Tape measure", "12.50", "37.50"]], "209.50"], ko: ["실과바늘 상회", "거래명세서 0418", [["12", "흰 실 40/2", "8,500", "102,000"], ["5", "바늘 11호", "14,000", "70,000"], ["3", "줄자", "12,500", "37,500"]], "209,500"] };
  function dibujo() {
    const [tienda, doc, filas, total] = FILAS[S.lang], f = el("figure", { class: "figura", "aria-hidden": "true" },
      el("div", { class: "papel" }, el("div", { class: "cab" }, el("b", { textContent: tienda }), el("span", { textContent: doc })), filas.map((r, i) => el("div", { class: "ren", style: `--i:${i}` }, r.map((x) => el("span", { textContent: x })))), el("div", { class: "ren tot", style: "--i:3" }, el("span"), el("span", { textContent: S.lang === "ko" ? "합계" : "TOTAL" }), el("span"), el("span", { textContent: total }))),
      hojita(EJEMPLO[S.lang], [...filas, ["", "", "", total]].map((f) => f.map((x) => x.replace(/^Q /, ""))), 2));
    f.querySelectorAll(".hoja tbody tr:not(.tit)").forEach((r, i) => r.style.setProperty("--i", i)); return f;
  }
  // 아이콘: Iconoir (MIT). 출처는 docs/출처.md
  const ICONOS = { camara: "M2 19V9C2 7.89543 2.89543 7 4 7H4.5C5.12951 7 5.72229 6.70361 6.1 6.2L8.32 3.24C8.43331 3.08892 8.61115 3 8.8 3H15.2C15.3889 3 15.5667 3.08892 15.68 3.24L17.9 6.2C18.2777 6.70361 18.8705 7 19.5 7H20C21.1046 7 22 7.89543 22 9V19C22 20.1046 21.1046 21 20 21H4C2.89543 21 2 20.1046 2 19ZM12 17C14.2091 17 16 15.2091 16 13C16 10.7909 14.2091 9 12 9C9.79086 9 8 10.7909 8 13C8 15.2091 9.79086 17 12 17Z", si: "M5 13L9 17L19 7", atras: "M21 12L3 12M3 12L11.5 3.5M3 12L11.5 20.5", quitar: "M6.75827 17.2426L12.0009 12M17.2435 6.75736L12.0009 12M12.0009 12L6.75827 6.75736M12.0009 12L17.2435 17.2426", ir: "M9 6L15 12L9 18", lupa: "M17 17L21 21M3 11C3 15.4183 6.58172 19 11 19C15.4183 19 19 15.4183 19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11Z", bajar: "M6 20L18 20M12 4V16M12 16L15.5 12.5M12 16L8.5 12.5" };
  // 형광펜: Rough Notation (MIT). 화면에 들어올 때 한 번 긋는다
  const quieto = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
  const ojo = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { ojo.unobserve(e.target); if (e.target.isConnected && window.RoughNotation) RoughNotation.annotate(e.target, e.target._raya).show(); } }, { rootMargin: "0px 0px -60px" });
  const rayar = (e, op) => { e._raya = { type: "highlight", color: getComputedStyle(document.documentElement).getPropertyValue("--marca-r").trim() || "#ffe45c", animate: !quieto(), animationDuration: 420, iterations: 1, multiline: true, padding: [1, 3], ...op }; (document.fonts?.ready || Promise.resolve()).then(() => requestAnimationFrame(() => ojo.observe(e))); return e; };
  function icono(n) { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), p = document.createElementNS("http://www.w3.org/2000/svg", "path"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); s.setAttribute("class", "ico"); p.setAttribute("d", ICONOS[n]); s.append(p); return s; }
  function inicio() {
    S.donde = inicio; atras(null); pieCon(); const caja = el("div", { class: "ancho" });
    const lema = el("h1", { class: S.docs.length ? "oculto" : "" }), [antes, clave, luego] = t("lema").split("*"); lema.append(antes, S.docs.length ? clave : rayar(el("span", { class: "raya", textContent: clave })), luego); caja.append(lema,
      el("button", { id: "b-foto", class: "gran", onclick: () => { preparar(); $("camara").click(); } }, icono("camara"), t("foto")), el("div", { id: "lector", class: "ayuda" }, el("span"), el("div", { class: "avance" }, el("i"))),
      el("button", { id: "b-destino", class: "destino", onclick: destinos }, el("small", { textContent: t("destino") }), el("b", { textContent: nombreDestino(S.destino) + (S.destino ? ", " + S.destino.hoja : "") }), icono("ir")),
      el("div", { class: "dos" }, el("button", { id: "b-galeria", class: "plano", textContent: t("elegir"), onclick: () => { preparar(); $("galeria").click(); } }), S.docs.length ? null : el("button", { id: "b-muestra", class: "plano", textContent: t("muestra"), onclick: muestra })), S.docs.length ? B.buscador() : "",
      el("p", { class: "ayuda pri" }, el("span", { textContent: t("privado") }), el("button", { id: "b-privacidad", class: "plano", textContent: PRIVACIDAD.P[S.lang][0], onclick: privacidad }), el("button", { id: "b-como", class: "plano", textContent: t("como"), onclick: () => intro() }), el("button", { id: "b-creditos", class: "plano", textContent: t("creditos"), onclick: creditos })));
    const abajo = el("div", { class: "ancho" });
    if (S.borrador) abajo.append(el("div", { class: "nota" }, el("b", { textContent: t("borrador") }), el("div", { class: "fichas" }, el("button", { id: "b-seguir", textContent: t("continuar"), onclick: retomar }), el("button", { class: "si", textContent: t("descartar"), onclick: () => { S.borrador = null; G.quitar("borrador"); inicio(); } }))));
    if (S.docs.length) abajo.append(...B.recientes()); const viejos = S.docs.length ? S.hist.filter((h) => !h.doc) : S.hist;
    if (viejos.length || S.docs.length) abajo.append(viejos.length ? el("h2", { textContent: t("recientes") }) : "", S.total.filas ? el("p", { class: "ayuda", textContent: t("total", { n: num(S.total.filas), m: num(minutos(S.total.celdas)) }) }) : "", el("ul", { class: "lista" }, viejos.slice(0, 5).map(filaHist)));
    poner(el("section", { class: "portada" }, S.docs.length ? B.resumen() : dibujo(), caja), abajo.children.length ? abajo : null); lector(recibido);
  }
  // 처음 여는 사람에게만 보이는 소개 세 장: 찍기, 비교하기, 엑셀. 건너뛸 수 있고 한 번 보면 다시 나오지 않는다
  const vioIntro = () => { try { return !!localStorage.getItem("fe.intro"); } catch { return false; } };
  function intro(k = 0) {
    S.donde = () => intro(k); atras(k ? () => intro(k - 1) : null);
    const fin = () => { try { localStorage.setItem("fe.intro", "1"); } catch { /* 저장이 막힌 기기 */ } inicio(); }, [tienda, doc, filas, total] = FILAS[S.lang], sinQ = (x) => x.replace(/^Q /, "");
    const papel = () => el("div", { class: "papel" }, el("div", { class: "cab" }, el("b", { textContent: tienda }), el("span", { textContent: doc })), filas.map((f) => el("div", { class: "ren" }, f.map((x) => el("span", { textContent: x })))), el("div", { class: "ren tot" }, el("span"), el("span", { textContent: S.lang === "ko" ? "합계" : "TOTAL" }), el("span"), el("span", { textContent: total })));
    const pareja = (x, y, c) => el("div", { class: "par" + (c ? " ojo" : "") }, el("span", { class: "trozo", textContent: x }), el("b", { textContent: y }), icono("si"));
    const cuadro = [() => el("div", { class: "visor" }, papel()), () => el("div", { class: "pares" }, pareja(filas[1][1], filas[1][1]), pareja(filas[1][2], sinQ(filas[1][2]), 1), pareja(filas[1][3], sinQ(filas[1][3]))), () => hojita(EJEMPLO[S.lang], [...filas, ["", "", "", total]].map((f) => f.map(sinQ)), 2)][k]();
    const [titulo, texto] = t("intro")[k], ultimo = k === 2;
    poner(el("section", { class: "portada intro" }, el("figure", { class: "figura f" + k, "aria-hidden": "true" }, cuadro), el("div", { class: "ancho" }, el("p", { class: "ayuda", textContent: t("paso", { n: k + 1 }) }), el("h1", { textContent: titulo }), el("p", { textContent: texto }),
      el("button", { id: "b-intro", class: "gran", textContent: t(ultimo ? "empezar" : "sigue"), onclick: ultimo ? fin : () => intro(k + 1) }), !ultimo && el("button", { id: "b-saltar", class: "plano", textContent: t("saltar"), onclick: fin }))));
    pieCon();
  }
  function privacidad() {
    S.donde = privacidad; atras(inicio); pieCon(); const [titulo, desde, partes, contacto, falta] = PRIVACIDAD.P[S.lang];
    poner(el("div", { class: "ancho texto" }, el("h1", { textContent: titulo }), el("p", { class: "ayuda", textContent: desde }), partes.flatMap(([a, b]) => [el("h2", { textContent: a }), el("p", { textContent: b })]), el("h2", { textContent: contacto }), el("p", {}, PRIVACIDAD.CORREO ? el("a", { href: "mailto:" + PRIVACIDAD.CORREO, textContent: PRIVACIDAD.CORREO }) : falta)));
  }
  // 가져다 쓴 것들과 라이선스 전문. 펼칠 때만 읽어 온다
  const CREDITOS = [["Libre Franklin", "OFL 1.1", "libre-franklin"], ["IBM Plex Sans KR", "OFL 1.1", "ibm-plex-sans-kr"], ["Iconoir", "MIT", "iconoir"], ["Rough Notation", "MIT", "rough-notation"], ["PaddleOCR (PP-OCRv5, PP-OCRv6)", "Apache 2.0", "paddleocr"], ["ONNX Runtime Web", "MIT", "onnxruntime"], ["ONNX Runtime, third-party notices", "", "onnxruntime-terceros"], ["PDF.js", "Apache 2.0", "pdfjs"], ["OpenJPEG", "BSD 2-Clause", "openjpeg"], ["fflate", "MIT", "fflate"]];
  function creditos() {
    S.donde = creditos; atras(inicio); pieCon();
    poner(el("div", { class: "ancho texto" }, el("h1", { textContent: t("creditos") }), el("p", { textContent: t("creditosSub") }), el("div", {}, CREDITOS.map(([nombre, lic, f]) => { const pre = el("pre", { tabIndex: 0 }); return el("details", { class: "lic", ontoggle: async (e) => { if (!e.target.open || pre.textContent) return; try { const x = await fetch("licencias/" + f + ".txt"); if (!x.ok) throw new Error(x.status); pre.textContent = await x.text(); } catch (err) { e.target.open = false; aviso(motivo(err)); } } }, el("summary", {}, el("span", { textContent: nombre }), el("small", { textContent: lic })), pre); }))));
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
    poner(el("div", { class: "ancho" }, el("h2", { textContent: t("destino") }), el("div", { class: "opciones" }, lista.map((d) => el("div", {}, de(d), d.tipo !== "pc" && el("button", { class: "plano ayuda", textContent: t("olvidar"), onclick: () => { S.destinos = S.destinos.filter((x) => x !== d); G.quitar("mem." + d.id); if (S.destino === d) elegirDestino(null); guardarDestinos(); destinos(); } }))), de(null),
      el("button", { id: "b-abrir", class: "opcion", onclick: () => $("archivo").click() }, el("b", { textContent: t("abrir") }), el("span", { class: "ayuda", textContent: t("abrirSub") })),
      el("button", { id: "b-pc", class: "opcion", onclick: ayudaPc }, el("b", { textContent: t("pc") }), el("span", { class: "ayuda", textContent: t("pcSub") })))));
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
  async function recibir(files) {
    const f = []; for (const x of files) { if (!PDFS.es(x)) { f.push({ blob: x }); continue; } aviso(t("abriendoPdf")); try { f.push(...await PDFS.paginas(x)); } catch (e) { console.error(e); aviso(t(e && e.name === "PasswordException" ? "pdfClave" : "pdfMalo")); } }
    if (!f.length) return; S.cola = f.slice(1); sigueCola(f[0]);
  }
  const sigueCola = (x) => procesar(x.blob, x);
  // 확인하는 동안 다음 장을 미리 읽어 둔다. 여러 장을 이어서 넣을 때 기다리지 않는다
  function adelantar() {
    const x = S.cola[0]; if (!x || x.cajas || x.pronto) return;
    x.pronto = (async () => { const img = imagenDe(await lienzo(x.blob)); alLeer = () => {}; alVer = (m) => { if (m.t === "giro") x.giro = m.g; }; return pedir({ t: "leer", img }); })(); x.pronto.catch(() => { x.pronto = null; });
  }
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
      const marca = (q, lleno) => { lz.beginPath(); q.forEach(([x, y], i) => (i ? lz.lineTo(x * kv, y * kv) : lz.moveTo(x * kv, y * kv))); lz.closePath(); if (lleno) { lz.fillStyle = "#1b3a9e33"; lz.fill(); } lz.strokeStyle = "#1b3a9e"; lz.lineWidth = lleno ? 1.5 : .75; lz.stroke(); };
      if (!op.pronto) alVer = (m) => { if (!sigue()) return; if (m.t === "giro") { giro = m.g; S.foto = girar(c, giro); const v = mini(S.foto); vis.replaceWith(v); vis = v; lz = v.getContext("2d"); kv = v.width / S.foto.width; } else if (m.t === "cajas") { qs = m.q; qs.forEach((q) => marca(q)); } else m.i.forEach((i) => qs[i] && marca(qs[i], true)); };
      const img = imagenDe(c), luz = brillo(img); let cajas = op.cajas || (op.pronto ? await op.pronto : await pedir({ t: "leer", img })); if (!sigue()) return; if (op.pronto && op.giro) { giro = op.giro; S.foto = girar(c, giro); } que.textContent = t("casi");
      const d = op.muestra ? null : S.destino, desc = d ? descDe(d) : TABLA.nuevo(cajas, t("columnas")), mem = (d && await G.leer("mem." + d.id)) || {}; mem.dateOrder = mem.dateOrder || await G.leer("fechas");
      let m = TABLA.map(cajas, desc, mem); if (!op.cajas && m.want && m.want.length) { cajas = cajas.concat(await pedir({ t: "releer", quads: m.want })); if (!sigue()) return; m = TABLA.map(cajas, desc, mem); }
      if (!m.rows.length || !desc.columns.length || !m.rows.some((r) => Object.values(r).some((x) => x.text))) return nada();
      const hs = cajas.map((b) => Math.hypot(b.q[3][0] - b.q[0][0], b.q[3][1] - b.q[0][1])).sort((a, b) => a - b), med = hs[hs.length >> 1], conf = cajas.reduce((s, b) => s + b.conf, 0) / cajas.length;
      const otro = d && m.table ? m.header.filter((h) => h.col).length < Math.min(m.header.filter((h) => h.label).length, editables(desc).length) * .5 : false;
      const rot = m.table ? m.header.map((h) => h.label) : [], mejor = !op.muestra && (otro || !d) ? ARCHIVO.mejor(S.destinos, d, rot, descDe) : null;
      S.r = nuevaRevision({ mejor: mejor ? mejor.id : "", otro, m, desc, cajas, mem, destino: d, muestra: !!op.muestra, pega: op.cajas ? "" : luz < 55 ? "oscura" : med < 15 ? "lejos" : conf < .8 ? "borrosa" : "" });
      if (giro) blob = await new Promise((ok) => S.foto.toBlob(ok, "image/jpeg", .92)); if (!sigue()) return;
      S.blob = blob; guardarBorrador(); revisar(); adelantar();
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
  const leve = (x) => x.text && x.flags.every((f) => f === "guess"), facil = (x) => x.text && x.hint === undefined && x.flags.every((f) => /^(low|guess|unusual|gap)$/.test(f)); // 서류 맨 위에서 짐작한 상호는 줄을 확인할 때 함께 확인한다
  const esComun = (r, c) => filasDe(r).length > 0 && filasDe(r).every((f) => f[c.c].shared || f[c.c].comun);
  const esVacia = (r, c) => filasDe(r).every((f) => f[c.c].none && !f[c.c].comun);
  const revisa = (r) => TABLA.check(r.m, r.desc, r.cols);
  const sumasMal = (r) => (r.m.sums || []).filter((s) => !s.ok && s.sum !== null);
  function duplicado(r) { const k = r.desc.keyCol; if (!k || !r.desc.keys || !r.desc.keys.length) return null; const col = r.cols.find((c) => c.c === k); if (!col || TABLA.concept(col.name) !== "docno") return null; const v = filasDe(r).map((f) => f[k]?.text).find((v) => v && r.desc.keys.includes(XL.normKey(v))); return v || null; }
  const hayComun = (r) => r.cols.some((c) => esComun(r, c));
  const yaGuardado = (r) => (r.muestra || duplicado(r) ? null : ARCHIVO.repetido(S.docs, r));
  const faltan = (r) => r.ok.filter((x) => !x).length + (hayComun(r) && !r.comunOk ? 1 : 0) + (sumasMal(r).length && !r.sumaVista ? 1 : 0) + ((duplicado(r) || yaGuardado(r)) && !r.dupVista ? 1 : 0);

  // 칸 둘레만 사진에서 오려 똑바로 보여 준다
  function recorte(qs, alto = 36) {
    const p = qs.flat(), q = qs[0], a = Math.atan2(q[1][1] - q[0][1], q[1][0] - q[0][0]), co = Math.cos(-a), si = Math.sin(-a), R = p.map(([x, y]) => [x * co - y * si, x * si + y * co]);
    let x0 = Math.min(...R.map((v) => v[0])), x1 = Math.max(...R.map((v) => v[0])), y0 = Math.min(...R.map((v) => v[1])), y1 = Math.max(...R.map((v) => v[1])); const g = Math.min(y1 - y0, Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1])) * .22; x0 -= g * 2; x1 += g * 2; y0 -= g; y1 += g;
    const k = alto * Math.min(3, devicePixelRatio || 1) / (y1 - y0), c = document.createElement("canvas"); c.width = Math.max(1, Math.min(1600, Math.round((x1 - x0) * k))); c.height = Math.round((y1 - y0) * k);
    const x = c.getContext("2d"); x.fillStyle = "#e9eaee"; x.fillRect(0, 0, c.width, c.height); x.scale(k, k); x.translate(-x0, -y0); x.rotate(-a); x.drawImage(S.foto, 0, 0); return c;
  }
  function verFoto(qs, foto) {
    const c = $("visor-lienzo"), f = foto || S.foto; c.width = f.width; c.height = f.height; const x = c.getContext("2d"); x.drawImage(f, 0, 0); $("visor").hidden = false; const caja = $("visor-caja");
    const w = qs ? Math.min(f.width, Math.max(caja.clientWidth * 2, 1300)) : caja.clientWidth; c.style.width = w + "px"; const k = w / f.width;
    if (qs) { x.strokeStyle = "#ff6f59"; x.lineWidth = 6; for (const q of qs) { x.beginPath(); q.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.closePath(); x.stroke(); } caja.scrollTo(qs[0][0][0] * k - 40, qs[0][0][1] * k - caja.clientHeight / 2); } else caja.scrollTo(0, 0);
    $("visor-cerrar").focus();
  }
  $("visor-cerrar").onclick = () => { $("visor").hidden = true; }; addEventListener("keydown", (e) => { if (e.key === "Escape") $("visor").hidden = true; });

  function fijar(r, filas, c, texto, seguro) {
    for (const f of filas) { const x = f[c.c]; x.text = texto; x.flags = []; x.seguro = seguro; x.tocado = true; x.none = false; delete x.hint; const p = c.type === "number" || c.type === "auto" ? XL.parseNumber(texto) : null; x.num = p ? p.v : undefined; const i = filasDe(r).indexOf(f); if (i >= 0 && filas.length === 1) r.ok[i] = false; }
    if (filas.length > 1 || esComun(r, c)) r.comunOk = false; r.sumaVista = r.dupVista = false; revisa(r); guardarBorrador();
  }
  // 같은 물건을 지난번에 얼마에 샀는지. 참고로만 보여 주고 확인을 더 시키지 않는다
  const monedaDe = (r) => (r.mon ??= ARCHIVO.moneda(r.cajas.map((c) => c.text)));
  function precioAntes(r, f) { if (r.muestra || !S.docs.length) return null; const de = (k) => { const c = r.cols.find((x) => TABLA.concept(x.name) === k); return c && f[c.c]?.text || ""; }, fe = r.cols.find((x) => x.type === "date"), hoy = fe && f[fe.c]?.text; return ARCHIVO.antes(S.docs, de("desc"), ARCHIVO.numero(de("price")), /^\d{4}-/.test(hoy || "") ? hoy : "", monedaDe(r)); }
  const textoAntes = (a) => t("antesP", { v: B.plata(a.p, a.d.moneda), f: fecha(a.dia), c: t(a.cambio > 0 ? "subioC" : "bajoC", { n: Math.abs(a.cambio) }) });
  function celda(r, c, filas, repinta, solo) {
    const x = filas[0][c.c], mal = duda(x), suave = mal && (leve(x) || (solo && facil(x))), abierta = (mal && !suave) || !x.text, id = "c" + c.c + "-" + (filas.length > 1 ? "t" : filasDe(r).indexOf(filas[0])), largo = String(x.text).length > (c.type === "number" ? 14 : 12);
    const inp = el("input", { id, type: c.type === "date" && (!x.text || /^\d{4}-\d\d-\d\d$/.test(x.text)) ? "date" : "text", value: x.text, inputMode: c.type === "number" ? "decimal" : "text", autocomplete: "off", enterKeyHint: "done", oninput: () => { fijar(r, filas, c, inp.value.trim(), true); cuentaPie(r); }, onchange: () => setTimeout(repinta, 250), onkeydown: (e) => { if (e.key === "Enter") inp.blur(); } });
    const ver = abierta ? null : el("button", { class: "valor", id: id + "v", textContent: c.type === "date" ? fecha(x.text) : x.text, "aria-label": c.name + ": " + x.text, onclick: () => { ver.replaceWith(inp); inp.focus(); inp.select && inp.type === "text" && inp.select(); } });
    const f = (x.flags || [])[0], fichas = [];
    if (mal) {
      const pon = (v, extra) => () => { extra && extra(); fijar(r, filas, c, v, true); repinta(); };
      if (x.flags.includes("date_order") && /^\d{4}-/.test(x.text)) { const [y, m, d] = x.text.split("-"), otra = `${y}-${d}-${m}`; fichas.push(el("button", { textContent: fecha(x.text), onclick: pon(x.text, () => (r.mem.dateOrder = r.mem.dateOrder || "dmy")) }), el("button", { textContent: fecha(otra), onclick: pon(otra, () => (r.mem.dateOrder = r.mem.dateOrder === "mdy" ? "dmy" : "mdy")) })); }
      else { if (x.hint !== undefined && x.hint !== x.text) fichas.push(el("button", { textContent: x.hint, onclick: pon(x.hint) })); if (!suave) fichas.push(el("button", { class: "si", textContent: t("esta"), onclick: () => { for (const g of filas) g[c.c].seguro = true; guardarBorrador(); repinta(); } })); }
    }
    const a = filas.length === 1 && TABLA.concept(c.name) === "price" ? precioAntes(r, filas[0]) : null;
    return el("div", { class: "celda" + (mal ? " duda" : "") + (largo || a ? " larga" : ""), "data-duda": mal && !suave ? "1" : undefined }, el("label", { htmlFor: id, textContent: c.name }), x.qs && x.qs.length ? el("button", { class: "recorte", "aria-label": t("verFoto") + ": " + c.name, onclick: () => verFoto(x.qs) }, recorte(x.qs)) : null, abierta ? (mal && x.flags.includes("date_order") && x.text ? null : inp) : ver, mal ? rayar(el("span", { class: "por raya", textContent: t("f_" + f) })) : null, a ? el("span", { class: "antes" + (a.cambio > 0 ? " sube" : ""), textContent: textoAntes(a) }) : null, fichas.length ? el("div", { class: "fichas" }, fichas) : null);
  }
  const confirmar = (r, card, filas, cols, listo) => { const D = cols.filter((c) => duda(filas[0][c.c])), primera = D.find((c) => !leve(filas[0][c.c]) && !(D.length === 1 && filas.length === 1 && facil(filas[0][c.c]))); if (primera) { aviso(t("falta1")); const e = card.querySelector("[data-duda]"); e && e.scrollIntoView({ block: "center", behavior: "smooth" }); return; } listo(); guardarBorrador(); };
  function tarjetaFila(r, i) {
    const f = filasDe(r)[i], cols = r.cols.filter((c) => !esComun(r, c) && !esVacia(r, c));
    if (r.ok[i]) return el("article", { class: "fila hecha", id: "fila-" + i }, el("button", { class: "res", onclick: () => { r.ok[i] = false; pintaFila(r, i); cuentaPie(r); } }, el("b", { class: "nf", textContent: i + 1 }), el("span", { textContent: cols.map((c) => f[c.c].text).filter(Boolean).join("   ") }), el("small", { class: "oculto", textContent: t("okCorto") }), icono("si")));
    const n = cols.filter((c) => duda(f[c.c])).length, card = el("article", { class: "fila" + (n ? "" : " clara"), id: "fila-" + i }), rep = () => { filasDe(r).forEach((g, k) => { if (k === i || !r.ok[k]) pintaFila(r, k, k !== i); else if (r.cols.some((c) => duda(g[c.c]))) { r.ok[k] = false; pintaFila(r, k); } }); pintaAvisos(r); cuentaPie(r); };
    card.append(el("b", { class: "nf", "aria-label": t("fila", { n: i + 1 }), textContent: i + 1 }), n > 1 ? el("p", { class: "cuantas", textContent: t("dudas", { n }) }) : "", el("div", { class: "celdas" }, cols.map((c) => celda(r, c, [f], rep, n === 1))), el("div", { class: "fin" }, el("button", { class: "ok", "aria-label": t("ok") + ", " + t("fila", { n: i + 1 }), onclick: () => confirmar(r, card, [f], cols, () => { for (const c of cols) if (duda(f[c.c])) f[c.c].seguro = true; r.ok[i] = true; pintaFila(r, i); recien($("fila-" + i)); cuentaPie(r); siguiente(r, i); }) }, icono("si"), n ? t("ok") : ""), el("button", { class: "fuera", "aria-label": t("borrar"), title: t("borrar"), onclick: () => quitarFila(r, i) }, icono("quitar"))));
    return card;
  }
  const recien = (e) => { e && e.classList.add("recien"); try { navigator.vibrate && navigator.vibrate(12); } catch { /* 진동이 없는 기기 */ } };
  const pintaFila = (r, i, quieta) => { const e = $("fila-" + i); if (!e || (quieta && e.contains(document.activeElement))) return; e.replaceWith(tarjetaFila(r, i)); };
  function siguiente(r, i) { const n = r.ok.findIndex((x, k) => k > i && !x), k = n >= 0 ? n : r.ok.findIndex((x) => !x), e = k >= 0 ? $("fila-" + k) : null; if (e) e.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); }
  function quitarFila(r, i) { const [f] = r.m.rows.splice(i, 1), [k] = r.ok.splice(i, 1), [o] = r.original.splice(i, 1); r.quitadas.push([i, f, k, o]); r.sumaVista = false; revisa(r); guardarBorrador(); pintaTodo(r); }
  function agregarFila(r) { const base = filasDe(r)[0], f = {}; for (const c of r.cols) { const x = base && base[c.c]; f[c.c] = x && (x.shared || x.comun) ? { ...x } : { text: "", flags: [], none: x ? x.none : false }; } r.m.rows.push(f); r.ok.push(false); r.original.push({}); guardarBorrador(); pintaTodo(r); $("fila-" + (r.ok.length - 1)).scrollIntoView({ block: "center" }); }
  function tarjetaComun(r) {
    const cols = r.cols.filter((c) => esComun(r, c)); if (!cols.length) return null; const filas = filasDe(r);
    if (r.comunOk) return el("article", { class: "fila hecha", id: "comun" }, el("button", { class: "res", onclick: () => { r.comunOk = false; pintaComun(r); cuentaPie(r); } }, el("b", { class: "nf" }), el("span", { textContent: cols.map((c) => (c.type === "date" ? fecha(filas[0][c.c].text) : filas[0][c.c].text)).filter(Boolean).join("   ") }), el("small", { class: "oculto", textContent: t("okCorto") }), icono("si")));
    const card = el("article", { class: "fila", id: "comun" }), n = cols.filter((c) => duda(filas[0][c.c])).length;
    card.append(el("header", {}, el("b", { textContent: t("comun") }), el("span", { textContent: n > 1 ? t("dudas", { n }) : "" })), el("div", { class: "celdas" }, cols.map((c) => celda(r, c, filas, () => { pintaComun(r); pintaAvisos(r); cuentaPie(r); }))), el("div", { class: "fin" }, el("button", { class: "ok", onclick: () => confirmar(r, card, filas, cols, () => { r.comunOk = true; pintaComun(r); recien($("comun")); cuentaPie(r); siguiente(r, -1); }) }, icono("si"), t("ok")))); return card;
  }
  const pintaComun = (r) => $("comun")?.replaceWith(tarjetaComun(r));
  function avisos(r) {
    const caja = el("div", { id: "avisos", class: "filas" }), nom = (c) => r.cols.find((k) => k.c === c)?.name || "";
    for (const s of r.m.sums || []) if (s.ok) caja.append(el("p", { class: "cuadra" }, icono("si"), t("sumaOk", { c: nom(s.c), v: num(s.doc) }))); else if (s.sum !== null) caja.append(el("div", { class: "nota" }, el("b", { textContent: t(s.doc === null ? "sumaNo" : "sumaMal", { c: nom(s.c), s: num(s.sum), v: num(s.doc) }) }), r.sumaVista ? null : el("div", { class: "fichas" }, el("button", { class: "si", textContent: t("sumaVi"), onclick: () => { r.sumaVista = true; pintaAvisos(r); cuentaPie(r); } }))));
    const d = duplicado(r), y = yaGuardado(r); if (d || y) caja.append(el("div", { class: "nota" }, el("b", { textContent: d ? t("dup", { v: d }) : t("dup2", { v: y.docno, f: fecha(ARCHIVO.dia(y)) }) }), r.dupVista ? null : el("div", { class: "fichas" }, el("button", { class: "si", textContent: t("dupVi"), onclick: () => { r.dupVista = true; pintaAvisos(r); cuentaPie(r); } }))));
    return caja;
  }
  const pintaAvisos = (r) => $("avisos")?.replaceWith(avisos(r));
  function cuentaPie(r) {
    const n = faltan(r), k = filasDe(r).length; let b = $("b-guardar"); if (!b) { b = el("button", { id: "b-guardar", class: "gran", onclick: () => guardar(r) }); pieCon(b); }
    const todo = r.ok.length + (hayComun(r) ? 1 : 0), hechas = r.ok.filter(Boolean).length + (hayComun(r) && r.comunOk ? 1 : 0); b.style.setProperty("--p", (todo ? hechas / todo * 100 : 0) + "%"); $("claras")?.replaceWith(claras(r)); b.disabled = n > 0 || !k; b.textContent = n > 0 ? t("quedan", { n }) : t("guardarN", { n: k });
  }
  // 의심 칸이 없는 줄이 셋 넘게 남았으면 목록 맨 끝에서 한 번에 확인할 수 있다. 의심 칸이 있는 줄은 하나씩 본다
  const pendClaras = (r) => r.ok.map((x, i) => i).filter((i) => !r.ok[i] && !r.cols.some((c) => !esComun(r, c) && !esVacia(r, c) && duda(filasDe(r)[i][c.c])));
  function claras(r) { const L = pendClaras(r); return el("div", { id: "claras" }, L.length < 3 ? null : el("button", { id: "b-claras", class: "seg", onclick: () => { for (const i of L) { r.ok[i] = true; pintaFila(r, i); recien($("fila-" + i)); } guardarBorrador(); cuentaPie(r); siguiente(r, -1); } }, icono("si"), t("claras", { n: L.length }))); }
  function mapa(r) {
    const filas = r.m.header.filter((h) => h.label || h.sample.length), sobra = r.desc.nuevo ? [] : filas.filter((h) => !h.col).map((h) => h.label || h.sample[0]);
    const cambiar = (h, v) => { const mem = r.mem; mem.aliases = mem.aliases || {}; const k = TABLA.tight(h.label), col = r.cols.find((c) => c.c === +v); for (const a of Object.keys(mem.aliases)) if (col && mem.aliases[a] === col.name) delete mem.aliases[a]; mem.aliases[k] = col ? col.name : null; for (const o of filas) if (o !== h && col && o.col === col.c) mem.aliases[TABLA.tight(o.label)] = null; rehacer(r); };
    return el("details", { id: "mapa" }, el("summary", { textContent: t("mapa") + (sobra.length ? ". " + t("sobra", { l: sobra.join(", ") }) : "") }), el("div", { class: "filas" }, r.desc.nuevo
      ? r.cols.map((c) => el("div", { class: "mapa" }, el("span", { class: "ayuda", textContent: filasDe(r)[0]?.[c.c]?.text || "" }), el("input", { "aria-label": t("nombreCol"), value: c.name, onchange: (e) => { c.name = e.target.value.trim() || c.name; pintaTodo(r); } }), el("button", { class: "plano ayuda", textContent: t("quitarCol"), onclick: () => { if (r.cols.length < 2) return; r.desc.columns = r.desc.columns.filter((x) => x !== c); r.cols = editables(r.desc); pintaTodo(r); } })))
      : [el("p", { class: "ayuda", textContent: t("mapaSub") }), ...filas.filter((h) => h.label).map((h) => el("div", { class: "mapa" }, el("span", { textContent: h.label }), el("select", { "aria-label": h.label, onchange: (e) => cambiar(h, e.target.value) }, el("option", { value: "", textContent: t("noPoner") }), r.cols.map((c) => el("option", { value: c.c, textContent: c.name, selected: c.c === h.col })))))]));
  }
  function aNuevo(r) { const desc = TABLA.nuevo(r.cajas, t("columnas")), m = TABLA.map(r.cajas, desc, {}); if (!m.rows.length) return; elegirDestino(null); S.r = nuevaRevision({ m, desc, cajas: r.cajas, mem: {}, destino: null, muestra: false, pega: r.pega }); guardarBorrador(); revisar(); }
  async function aOtro(r, d) { const desc = descDe(d), mem = (await G.leer("mem." + d.id)) || {}; mem.dateOrder = mem.dateOrder || r.mem.dateOrder; const m = TABLA.map(r.cajas, desc, mem); if (!m.rows.length) return; elegirDestino(d); S.r = nuevaRevision({ m, desc, cajas: r.cajas, mem, destino: d, muestra: false, pega: r.pega }); guardarBorrador(); revisar(); }
  function rehacer(r) { const m = TABLA.map(r.cajas, r.desc, r.mem); if (!m.rows.length) return; const n = nuevaRevision({ m, desc: r.desc, cajas: r.cajas, mem: r.mem, destino: r.destino, muestra: r.muestra, pega: r.pega }); S.r = n; aviso(t("cambioMapa")); guardarBorrador(); revisar(); }
  function pintaTodo(r) { const y = scrollY; revisar(); scrollTo(0, y); }
  function revisar() {
    const r = S.r; S.donde = revisar; atras(() => { S.cola = []; leerBorrador().then(inicio); });
    const vacias = r.cols.filter((c) => esVacia(r, c)), mejor = r.mejor && S.destinos.find((x) => x.id === r.mejor), sinLugar = !r.destino || r.desc.nuevo ? [] : r.m.header.filter((h) => !h.col && /^(qty|price|amount|desc|color|size|po|style|hours|extra|name|weight|cartons)$/.test(TABLA.concept(h.label) || "")).map((h) => h.label);
    poner(el("div", { class: "ancho amplio" }, el("div", {}, el("h2", { textContent: t("revisar") }), el("p", { class: "ayuda", textContent: t("revisarSub") })),
      r.pega ? el("div", { class: "nota" }, el("b", { textContent: t(r.pega) }), el("div", { class: "fichas" }, el("button", { textContent: t("otra"), onclick: () => $("camara").click() }), el("button", { class: "si", textContent: t("seguir"), onclick: () => { r.pega = ""; pintaTodo(r); } }))) : null,
      mejor ? el("div", { class: "nota" }, el("b", { textContent: t("otroMejor", { f: mejor.nombre }) }), el("div", { class: "fichas" }, el("button", { id: "b-mejor", textContent: t("otroAhi"), onclick: () => aOtro(r, mejor) }), el("button", { class: "si", textContent: t("esteNo"), onclick: () => { r.mejor = ""; r.otro = false; pintaTodo(r); } }))) : r.otro || (sinLugar.length && !r.visto) ? el("div", { class: "nota" }, el("b", { textContent: sinLugar.length ? t("sobra", { l: sinLugar.join(", ") }) : t("otroTipo", { f: nombreDestino(r.destino) }) }), el("div", { class: "fichas" }, el("button", { id: "b-otro", textContent: t(sinLugar.length ? "todoNuevo" : "otroNuevo"), onclick: () => aNuevo(r) }), el("button", { class: "si", textContent: t(sinLugar.length ? "sinEsos" : "esteNo"), onclick: () => { r.otro = false; r.visto = true; pintaTodo(r); } }))) : null,
      avisos(r), el("div", { class: "filas" }, tarjetaComun(r), filasDe(r).map((f, i) => tarjetaFila(r, i))),
      claras(r),
      el("div", { class: "dos" }, el("button", { class: "plano", textContent: t("agregar"), onclick: () => agregarFila(r) }), r.quitadas.length ? el("button", { class: "plano", textContent: t("deshacer"), onclick: () => { const [i, f, k, o] = r.quitadas.pop(); r.m.rows.splice(i, 0, f); r.ok.splice(i, 0, k); r.original.splice(i, 0, o); revisa(r); pintaTodo(r); } }) : null, el("button", { class: "plano", textContent: t("verFoto"), onclick: () => verFoto() })),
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
      const filas = filasDe(r).map((f) => Object.fromEntries(r.cols.map((c) => [c.c, f[c.c].text]).filter(([, v]) => v !== ""))); let d = r.destino, res; const cambios = filasDe(r).filter((f) => precioAntes(r, f)).length;
      if (!d) {
        const cols = r.desc.columns, tabla = filasDe(r).map((f) => cols.map((c) => f[c.c].text)), nombre = nombreNuevo(ARCHIVO.tipo(r.cajas.map((c) => c.text), S.lang)); const bytes = XL.create(t("hojaNueva"), cols.map((c) => c.name), tabla, cols.map((c) => c.type));
        d = { id: G.id(), tipo: "archivo", nombre, hoja: t("hojaNueva"), fila: 1, bytes, propio: true }; res = { start: 2, end: tabla.length + 1 }; if (!r.muestra) { S.destinos.unshift(d); elegirDestino(d); }
      } else if (d.tipo === "pc") {
        const n = await G.conectar(); if (!n) throw new Error(t("pcSinCuenta")); await n.doc("job_" + r.id).set({ tipo: "job", id: r.id, enlace: d.id, nombre: d.nombre, hoja: d.hoja, filas, estado: "espera", at: Date.now() }); res = { trabajo: r.id };
      } else {
        const antes = d.bytes, book = XL.open(antes); res = XL.append(book, d.hoja, d.fila, filas); const despues = XL.save(book); XL.verify(antes, despues, d.hoja, res); d.bytes = despues;
      }
      if (!r.muestra) { await guardarDestinos(); const links = r.m.header.filter((h) => h.label && r.mem.aliases && TABLA.tight(h.label) in r.mem.aliases).map((h) => ({ label: h.label, col: h.col })); await G.poner("mem." + d.id, TABLA.learn(r.mem, r.desc, r.original, filasDe(r).map((f) => Object.fromEntries(r.cols.map((c) => [c.c, f[c.c].text]))), r.desc.nuevo ? [] : links, r.mem.dateOrder)); S.hist.unshift({ at: Date.now(), nombre: d.nombre, hoja: d.hoja, a: res.start, b: res.end, n: filas.length, destino: d.id, trabajo: res.trabajo, doc: r.id }); S.hist = S.hist.slice(0, 20); G.poner("hist", S.hist); S.total = { filas: S.total.filas + filas.length, celdas: S.total.celdas + filas.length * r.cols.length }; G.poner("total", S.total); if (r.mem.dateOrder) G.poner("fechas", r.mem.dateOrder); ANUNCIOS.contar(); clearTimeout(borradorT); S.r = null; S.borrador = null; await G.quitar("borrador"); try { const x = await B.archivar(r, d, res, ARCHIVO.tipo(r.cajas.map((c) => c.text), S.lang)); if (d.tipo !== "pc") res.doc = x; } catch (e) { console.error(e); } res.cambios = cambios; }
      const vals = (c) => filasDe(r).map((f) => String(f[c.c].text)), llenas = r.cols.filter((c) => vals(c).some(Boolean)), propias = llenas.filter((c) => new Set(vals(c)).size > 1), ver = propias.length > 1 ? propias : llenas; hecho(d, res, filas.length, filas.length * r.cols.length, [ver.map((c) => c.name), filasDe(r).slice(0, 6).map((f) => ver.map((c) => String(f[c.c].text))), ver.map((c) => LETRA(c.c - 1))]);
    } catch (e) { console.error(e); aviso(motivo(e)); cuentaPie(r); } finally { guardando = false; }
  }
  function nombreNuevo(tipo) { const d = new Date(), base = (tipo || t("archivoNuevo")) + " " + d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); let n = base + ".xlsx", i = 2; while (S.destinos.some((x) => x.nombre === n)) n = base + " (" + i++ + ").xlsx"; return n; }
  async function descargar(d) {
    try {
      const dl = window.claude?.use ? await window.claude.use("downloads") : null, nombre = d.propio ? d.nombre : d.nombre.replace(/(\.xls[xm])$/i, " (actualizado)$1"), blob = new Blob([d.bytes], { type: /m$/i.test(nombre) ? "application/vnd.ms-excel.sheet.macroEnabled.12" : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      if (dl) await dl.save({ filename: nombre, data: blob }); else if (!window.claude) { const a = el("a", { href: URL.createObjectURL(blob), download: nombre }); a.click(); } else return aviso(t("noDescargo"));
      aviso(t("descargado"));
    } catch (e) { if (!/declin|cancel|denied/i.test(String(e && (e.code || e.message)))) aviso(motivo(e)); }
  }
  function hecho(d, res, n, celdas, tabla) {
    S.donde = () => hecho(d, res, n, celdas, tabla); atras(inicio); pieCon(); const j = res.trabajo && S.trabajos.find((x) => x.id === res.trabajo);
    const sig = async () => { await ANUNCIOS.despuesDeGuardar(); if (S.cola.length) { sigueCola(S.cola.shift()); } else { inicio(); $("camara").click(); } };
    poner(el("section", { class: "portada listo" }, el("div", { class: "ancho" }, el("h1", {}, rayar(el("span", { class: "raya", textContent: res.trabajo && !(j && j.estado === "listo") ? t("enviado") : t("listo", { n }) }), { animationDuration: 700 })), el("p", { id: "estado", textContent: res.trabajo ? (j ? estadoTrabajo(j) : t("enviadoSub")) : t("donde", { f: d.nombre, h: d.hoja, a: res.start, b: res.end }) }), hojita(tabla[0], tabla[1], res.start || 2, tabla[2]), !res.trabajo ? el("button", { id: "b-bajar", class: "gran", onclick: () => descargar(d) }, icono("bajar"), t("bajar")) : null, res.cambios ? el("p", { class: "nota bien", textContent: t("cambiosP", { n: res.cambios }) }) : null, el("p", { class: "ayuda", textContent: t("ahorro", { m: minutos(celdas) }) }), !res.trabajo && !d.propio ? el("p", { class: "ayuda", textContent: t("bajarSub") }) : null, el("button", { id: "b-siguiente", class: res.trabajo ? "gran" : "seg", textContent: S.cola.length ? t("siguienteN", { n: S.cola.length }) : t("siguiente"), onclick: sig }), res.doc ? el("button", { id: "b-corregir", class: "plano", textContent: t("corregir"), onclick: () => B.ver(res.doc, undefined, S.donde, true) }) : null)));
  }

  // ---------- 저장한 서류 ----------
  // 쓰던 엑셀에 상호나 번호 열이 없어도 나중에 찾을 수 있게 서류에서 따로 읽어 둔다
  function otros(r) { const o = {}; try { const de = TABLA.nuevo(r.cajas, t("columnas")), m = TABLA.map(r.cajas, de, r.mem || {}); for (const c of de.columns) { const k = c.type === "date" ? "date" : TABLA.concept(c.name); if (/^(party|docno|date)$/.test(k || "") && !o[k]) o[k] = m.rows.map((f) => f[c.c]?.text).find(Boolean) || ""; } } catch { /* 없어도 저장은 된다 */ } return o; }
  const B = BIBLIOTECA.crear({ S, $, el, t: (...a) => t(...a), poner, pieCon, atras, icono, num, fecha, aviso, hojita, inicio, descargar, estadoTrabajo, verFoto, lienzo, motivo, guardarDestinos, otros, bajarBytes: (bytes, nombre) => descargar({ bytes, nombre, propio: true }) });

  // ---------- 시작 ----------
  for (const id of ["camara", "galeria"]) $(id).onchange = (e) => { const f = [...e.target.files]; e.target.value = ""; recibir(f); };
  $("archivo").onchange = (e) => { const f = e.target.files[0]; e.target.value = ""; if (f) abrirArchivo(f); };
  addEventListener("dragover", (e) => e.preventDefault()); addEventListener("drop", (e) => { e.preventDefault(); const f = [...(e.dataTransfer?.files || [])]; if (!f.length) return; if (/\.xls[xm]$/i.test(f[0].name)) abrirArchivo(f[0]); else recibir(f.filter((x) => x.type.startsWith("image/") || PDFS.es(x))); });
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
    (vioIntro() ? inicio : intro)(); const [ds, sel, hist, total, docs, sinFotos] = await Promise.all([G.leer("destinos"), G.leer("elegido"), G.leer("hist"), G.leer("total"), G.leer("docs"), G.leer("sinFotos")]); S.docs = docs || []; S.sinFotos = !!sinFotos; S.total = total || S.total; S.destinos = ds || []; S.elegido = sel || ""; S.destino = S.destinos.find((d) => d.id === sel) || null; S.hist = hist || []; await leerBorrador(); if (S.donde === inicio) inicio();
    const pc = await PC.escritorio(); if (pc) return PC.iniciar(pc, { el, poner, t: (...a) => t(...a), aviso, motivo, elegirHoja, atras, pieCon, S }); nube();
    // 읽기 도구를 이미 받아 둔 기기면 사진을 찍는 동안 미리 켜 둔다. 처음이면 데이터 요금이 들지 않는 연결에서만 화면이 다 그려진 뒤에 받는다
    let ya = false; try { ya = !!localStorage.getItem("fe.lector"); } catch { /* 저장이 막힌 기기 */ } if (ya || gratis()) setTimeout(preparar, ya ? 300 : 1500);
  })();
  window.FOTOEXCEL = { S, faltan, guardar, procesar, preparar }; // 시험용
}
