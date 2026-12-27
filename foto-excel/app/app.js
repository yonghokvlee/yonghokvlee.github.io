/* app.js: 화면과 흐름. 찍기 → 읽기 → 사진과 비교해 확인 → 저장. 확인하지 않은 줄이 하나라도 있으면 저장되지 않는다. */
{
  "use strict";
  const $ = (id) => document.getElementById(id), G = GUARDADO, vista = $("vista"), pie = $("pie");
  const el = (tag, p, ...h) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(p || {})) if (v !== undefined && v !== null && v !== false) { if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (k === "class") e.className = v; else if (k in e && k !== "list") e[k] = v; else e.setAttribute(k, v); } e.append(...h.flat().filter((x) => x !== null && x !== undefined && x !== false)); return e; };
  const S = { leyendo: null, docs: [], sinFotos: false, lang: "es", destinos: [], destino: null, cola: [], r: null, hist: [], total: { filas: 0, celdas: 0 }, enlaces: [], trabajos: [], error: "" };
  let t = TEXTOS.de("es");
  const poner = (...x) => { vista.replaceChildren(...x.flat().filter(Boolean)); vista.classList.toggle("con-lado", !!vista.querySelector(":scope > .lado")); for (const p of vista.querySelectorAll(".portada")) p.classList.toggle("sola", !p.querySelector(".figura")); window.scrollTo(0, 0); };
  const pieCon = (...x) => { pie.hidden = !x.length; pie.replaceChildren(el("div", { class: "ancho" }, ...x)); if (!x.length) pie.replaceChildren(); document.documentElement.style.setProperty("--pie", (x.length ? pie.offsetHeight : 0) + "px"); };
  let avisoT = 0; const aviso = (s, ms = 3500, boton) => { const a = $("aviso"); a.replaceChildren(el("span", { textContent: s }), ...(boton ? [el("button", { textContent: boton[0], onclick: () => { a.classList.remove("ver"); boton[1](); } })] : [])); a.style.bottom = (pie.hidden ? 0 : pie.offsetHeight) + 14 + "px"; a.classList.toggle("toca", !!boton); a.classList.add("ver"); clearTimeout(avisoT); avisoT = setTimeout(() => a.classList.remove("ver"), ms); };
  const quitaAviso = () => $("aviso").classList.remove("ver");
  const motivo = (e) => { const k = "e_" + (e && e.code || ""); return TEXTOS.T.es[k] ? t(k) : t("e_otro", { e: String(e && e.message || e).slice(0, 120) }); };
  const atras = (f) => { const b = $("atras"); b.hidden = !f; b.setAttribute("aria-label", t("volver")); b.replaceChildren(icono("atras")); b.onclick = f; if (f && !tope && self === top) { tope = true; history.pushState({ fe: 1 }, ""); } };
  let tope = false; addEventListener("popstate", () => { if (!tope) return; tope = false; const b = $("atras"); if (!$("visor").hidden) { $("visor").hidden = true; tope = true; history.pushState({ fe: 1 }, ""); } else if (!b.hidden && b.onclick) b.onclick(); else history.back(); });
  const num2 = (v, w) => (typeof v !== "number" || Number.isInteger(v) && (typeof w !== "number" || Number.isInteger(w)) ? num(v) : v.toLocaleString(S.lang === "es" ? "es-GT" : S.lang, { minimumFractionDigits: 2, maximumFractionDigits: 4 }));
  const num = (v) => (typeof v === "number" ? v.toLocaleString(S.lang === "es" ? "es-GT" : S.lang, { maximumFractionDigits: 4 }) : String(v));
  const fecha = (iso) => { const d = new Date(iso + "T12:00:00"); return isNaN(d) ? iso : d.toLocaleDateString(S.lang === "es" ? "es-GT" : S.lang, { day: "numeric", month: "short", year: "numeric" }); };

  // ---------- 언어 ----------
  function idioma(l) { S.lang = l; t = TEXTOS.de(l); document.documentElement.lang = l; $("idioma").value = l; $("idioma-t").textContent = t("idioma"); $("visor-cerrar").textContent = t("cerrar"); try { localStorage.setItem("fe.idioma", l); } catch { /* 저장이 막힌 기기 */ } }
  for (const [k, v] of Object.entries(TEXTOS.NOMBRES)) $("idioma").append(el("option", { value: k, textContent: v }));

  // ---------- 글자 읽는 작업자 ----------
  let obrero = null, turno = 0; const espera = new Map(); let alBajar = () => {}, alCoreano = () => {};
  function trabajador() {
    if (obrero) return obrero;
    obrero = new Worker("lector.js", { type: "module" });
    const caer = (msg) => { for (const p of espera.values()) p.no(new Error(msg)); espera.clear(); obrero && obrero.terminate(); obrero = null; };
    obrero.onerror = (e) => { e.preventDefault(); caer(e.message || "worker"); };
    obrero.onmessage = ({ data: m }) => {
      if (m.t === "bajando") { alBajar(m.n / m.de); lector(m.n / m.de); } else if (m.t === "listo") { alBajar(1); lector(1); try { localStorage.setItem("fe.lector", "1"); } catch { /* 저장이 막힌 기기 */ } } else if (m.t === "leyendo" || m.t === "cajas" || m.t === "leidas" || m.t === "giro") espera.get(m.id)?.ver?.(m); else if (m.t === "coreano") alCoreano();
      else if (m.t === "leido") { espera.get(m.id)?.ok(m.cajas); espera.delete(m.id); }
      else if (m.t === "error") { if (m.id === undefined) return; espera.get(m.id)?.no(new Error(m.msg)); espera.delete(m.id); }
    };
    return obrero;
  }
  // 첫 화면에서 읽기 도구를 받는 중이면 얼마나 받았는지 보여 준다. 아직 안 받았으면 크기를 미리 알린다
  let recibido = 0; const MB = 17; // 서버가 압축해서 보내는 실제 양. 푼 크기는 31MB
  function lector(p) { recibido = p; const e = $("lector"); if (!e) return; let antes = false; try { antes = !!localStorage.getItem("fe.lector"); } catch { /* 저장이 막힌 기기 */ } if (p >= 1 && !e.hidden && e.firstChild.textContent) e.classList.add("fin"); else e.hidden = false; if (e.classList.contains("fin")) return; if (p >= 1 || antes) { e.firstChild.textContent = enPc() ? "" : t("variasF"); e.lastChild.hidden = true; e.hidden = enPc(); return; } e.firstChild.textContent = p ? t("preparando", { n: Math.min(99, Math.floor(p * 100)) }) : t("pesa", { n: MB }); e.lastChild.hidden = !p; e.lastChild.firstChild.style.width = p * 100 + "%"; }
  // 데이터 요금이 들지 않을 때(와이파이나 컴퓨터)만 첫 화면 뒤에 스스로 받는다
  const gratis = () => { const c = navigator.connection || {}; if (c.saveData) return false; return /^(wifi|ethernet)$/.test(c.type || "") || (c.type !== "cellular" && matchMedia("(pointer:fine)").matches); };
  const pedir = (m, ver) => new Promise((ok, no) => { m.id = ++turno; espera.set(m.id, { ok, no, ver }); trabajador().postMessage(m); });
  const preparar = () => { try { trabajador().postMessage({ t: "preparar" }); } catch { /* 읽을 때 다시 알린다 */ } };
  const imagenDe = (c) => { const d = c.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, c.width, c.height); return { data: d.data, width: d.width, height: d.height }; };

  // ---------- 넣을 곳 ----------
  const nombreDestino = (d) => (!d ? t("nuevo") : d.nombre);
  const subDestino = (d) => (!d ? t("nuevoSub") : (d.tipo === "pc" ? "PC, " : "") + t("hoja").toLowerCase() + " " + d.hoja);
  // 종이에 번호가 적혀 있으면("Ingreso 5101") 엑셀의 번호 열에 다음 수를 지어 넣지 않고 종이의 번호를 쓴다
  function conNumero(desc, m) { const c = desc.columns.find((x) => x.seq); if (!c || !m.header.some((h) => !h.col && h.label && TABLA.labelScore(h.label, { name: c.name, type: "number" }, {}) >= .7 && (h.sample || []).length && h.sample.every((x) => /^\d{3,}$/.test(String(x).trim())))) return null; return { ...desc, columns: desc.columns.map((x) => (x === c ? { ...x, seq: false, type: "number" } : x)) }; }
  const descDe = (d) => (d.tipo === "pc" ? d.desc : XL.describe(XL.open(d.bytes), d.hoja, d.fila || undefined));
  const guardarDestinos = () => G.poner("destinos", S.destinos.filter((d) => d.tipo !== "pc"));
  const elegirDestino = (d, mano) => { S.destino = d; G.poner("elegido", d ? d.id : ""); if (mano !== undefined) { S.mano = !!mano; G.poner("mano", S.mano); } };
  // 사람이 고른 곳은 앱이 바꾸지 않는다. 고른 적이 없으면 마지막에 쓴 엑셀을 따라간다
  const sigueA = (d) => { if (!S.mano || !S.destino) elegirDestino(d); };

  const minutos = (celdas) => Math.max(1, Math.round(celdas * 3.5 / 60)); // 칸 하나를 손으로 치는 데 3.5초로 본 추정
  // ---------- 첫 화면 ----------
  const LETRA = (i) => String.fromCharCode(65 + i % 26);
  // 엑셀처럼 열 글자와 줄 번호가 있는 작은 표. 첫 화면의 예시와 저장 결과에 같이 쓴다
  const masLado = (h) => { const f = () => h.classList.toggle("mas", h.scrollWidth - h.clientWidth - h.scrollLeft > 6); h.onscroll = f; for (const ms of [60, 700]) setTimeout(f, ms); return h; };
  const hojita = (titulos, filas, desde, letras) => masLado(el("div", { class: "hoja", tabIndex: titulos.length > 4 ? 0 : undefined }, el("table", {}, el("thead", {}, el("tr", { "aria-hidden": "true" }, el("th", { class: "esq" }), titulos.map((_, i) => el("th", { textContent: letras?.[i] || LETRA(i) })))),
    el("tbody", {}, el("tr", { class: "tit" }, el("th", { textContent: desde > 2 ? "" : "1" }), titulos.map((x) => el("td", { textContent: x }))), filas.map((f, k) => el("tr", {}, el("th", { textContent: desde + k }), f.map((v) => el("td", { class: /^[\d.,-]+$/.test(v) ? "n" : String(v).length > 30 ? "largo" : "", textContent: v }))))))));
  const EJEMPLO = { es: ["Cantidad", "Descripción", "Precio", "Total"], en: ["Qty", "Item", "Price", "Total"], ko: ["수량", "품명", "단가", "금액"] };
  // 예시 계산서: 소개 그림에 쓴다
  const FILAS = { es: ["Mercería El Carrete", "Factura B-0418", [["12", "Hilo blanco 40/2", "Q 8.50", "Q 102.00"], ["5", "Agujas No. 11", "Q 14.00", "Q 70.00"], ["3", "Cinta métrica", "Q 12.50", "Q 37.50"]], "Q 209.50"], en: ["Reel & Thread Supply", "Invoice B-0418", [["12", "White thread 40/2", "8.50", "102.00"], ["5", "Needles No. 11", "14.00", "70.00"], ["3", "Tape measure", "12.50", "37.50"]], "209.50"], ko: ["실과바늘 상회", "거래명세서 0418", [["12", "흰 실 40/2", "8,500", "102,000"], ["5", "바늘 11호", "14,000", "70,000"], ["3", "줄자", "12,500", "37,500"]], "209,500"] };
  // 서류 종류마다 색이 다른 서류철. 사무실에서 색지 서류철로 나누는 방식 그대로
  const COLOR = [[/pack|패킹/i, "celeste"], [/planilla|payroll|급여|asistencia|hora|hour|근무/i, "amarillo"], [/invent|k[aá]rdex|stock|재고|수불/i, "verde"], [/factur|invoic|계산서|명세/i, "rosa"], [/[oó]rden|purchase|발주|cotiza|quot|견적/i, "lila"], [/exporta|carta de porte/i, "celeste"], [/corte|cutting|producci|defecto|auditor|tonos|재단/i, "naranja"], [/recib|receipt|영수증|env|deliver|납품/i, "naranja"]];
  const colorDe = (n) => (COLOR.find(([re]) => re.test(n)) || ["", "gris"])[1], corto = (n) => n.replace(/\.xls[xm]$/i, "").replace(/\s*\d{4}-\d\d-\d\d/, "");
  const carpeta = ({ nombre, color, hojas = [], frente, onclick, ...x }) => el(onclick ? "button" : "div", { class: "carpeta " + color, onclick, ...x }, el("span", { class: "lengua" }, el("span", { textContent: nombre })), el("span", { class: "dentro" }, hojas), el("span", { class: "frente" }, frente || null));
  const papelito = (k) => el("span", { class: "papelito", style: `--k:${k}` }, [0, 1, 2, 3].map(() => el("i")));
  function dibujo() {
    const n = t("tipos"), c = ["amarillo", "celeste", "rosa"]; return el("figure", { class: "archivo muestra" }, c.map((x, i) => carpeta({ nombre: n[i], color: x, hojas: i === 2 ? [papelito(1), papelito(0)] : [papelito(0)], frente: i === 2 ? el("p", { class: "seguro" }, icono("candado"), el("span", { textContent: t("seguro", { a: aparato() }) })) : null })));
  }
  // 아이콘: Iconoir (MIT). 출처는 docs/출처.md
  const ICONOS = { candado: "M16 12H17.4C17.7314 12 18 12.2686 18 12.6V19.4C18 19.7314 17.7314 20 17.4 20H6.6C6.26863 20 6 19.7314 6 19.4V12.6C6 12.2686 6.26863 12 6.6 12H8M16 12V8C16 6.66667 15.2 4 12 4C8.8 4 8 6.66667 8 8V12M16 12H8", enviar: "M22.1525 3.55321L11.1772 21.0044L9.50686 12.4078L2.00002 7.89795L22.1525 3.55321ZM9.45557 12.4436L22.1524 3.55321", imagen: "M21 3.6V20.4C21 20.7314 20.7314 21 20.4 21H3.6C3.26863 21 3 20.7314 3 20.4V3.6C3 3.26863 3.26863 3 3.6 3H20.4C20.7314 3 21 3.26863 21 3.6ZM3 16L10 13L21 18M16 10C14.8954 10 14 9.10457 14 8C14 6.89543 14.8954 6 16 6C17.1046 6 18 6.89543 18 8C18 9.10457 17.1046 10 16 10Z", camara: "M2 19V9C2 7.89543 2.89543 7 4 7H4.5C5.12951 7 5.72229 6.70361 6.1 6.2L8.32 3.24C8.43331 3.08892 8.61115 3 8.8 3H15.2C15.3889 3 15.5667 3.08892 15.68 3.24L17.9 6.2C18.2777 6.70361 18.8705 7 19.5 7H20C21.1046 7 22 7.89543 22 9V19C22 20.1046 21.1046 21 20 21H4C2.89543 21 2 20.1046 2 19ZM12 17C14.2091 17 16 15.2091 16 13C16 10.7909 14.2091 9 12 9C9.79086 9 8 10.7909 8 13C8 15.2091 9.79086 17 12 17Z", si: "M5 13L9 17L19 7", atras: "M21 12L3 12M3 12L11.5 3.5M3 12L11.5 20.5", quitar: "M6.75827 17.2426L12.0009 12M17.2435 6.75736L12.0009 12M12.0009 12L6.75827 6.75736M12.0009 12L17.2435 17.2426", ir: "M9 6L15 12L9 18", lupa: "M17 17L21 21M3 11C3 15.4183 6.58172 19 11 19C15.4183 19 19 15.4183 19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11Z", bajar: "M6 20L18 20M12 4V16M12 16L15.5 12.5M12 16L8.5 12.5" };
  // 형광펜: Rough Notation (MIT). 화면에 들어올 때 한 번 긋는다
  const quieto = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
  const ojo = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { ojo.unobserve(e.target); if (e.target.isConnected && window.RoughNotation) RoughNotation.annotate(e.target, e.target._raya).show(); } }, { rootMargin: "0px 0px -60px" });
  const rayar = (e, op) => { e._raya = { type: "highlight", color: getComputedStyle(document.documentElement).getPropertyValue("--marca-r").trim() || "#ffe45c", animate: !quieto(), animationDuration: 420, iterations: 1, multiline: true, padding: [1, 3], ...op }; (document.fonts?.ready || Promise.resolve()).then(() => requestAnimationFrame(() => ojo.observe(e))); return e; };
  function icono(n) { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), p = document.createElementNS("http://www.w3.org/2000/svg", "path"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); s.setAttribute("class", "ico"); p.setAttribute("d", ICONOS[n]); s.append(p); return s; }
  const enPc = () => matchMedia("(pointer:fine)").matches, aparato = () => t(enPc() ? "compu" : "tele");
  // 읽기 도구가 돌지 않는 옛 브라우저에서는 사진을 찍게 한 뒤에 실패하지 않고 먼저 알린다
  const puedeLeer = (() => { try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])) && !!new WebAssembly.Memory({ initial: 1, maximum: 1, shared: true }); } catch { return false; } })();
  function inicio() {
    S.donde = inicio; S.repite = null; atras(null); const con = S.docs.length > 0, pc = enPc();
    const foto = el("button", { id: "b-foto", class: pc ? "seg" : "gran", onclick: () => { preparar(); $("camara").click(); } }, icono("camara"), t("fotoC")), subir = el("button", { id: "b-galeria", class: pc ? "gran" : "seg", title: t("elegir"), "aria-label": t("elegir"), onclick: () => { preparar(); $("galeria").click(); } }, icono("imagen"), el("span", { textContent: t(pc ? "elegir" : "subir") }));
    const donde = el("button", { id: "b-destino", class: "destino", onclick: destinos }, el("small", { textContent: t("destino") }), el("i", { class: "punto " + (S.destino ? colorDe((S.destino.tipos || [""])[0] || S.destino.nombre) : "gris") }), el("b", { textContent: S.destino ? corto(S.destino.nombre) + (S.destino.propio ? "" : ", " + S.destino.hoja) : t("nuevo") }), icono("ir")), carga = el("div", { id: "lector", class: "ayuda" }, el("span"), el("div", { class: "avance" }, el("i")));
    if (!pc) pieCon(donde, el("div", { class: "botones" }, foto, subir), carga); else pieCon();
    const zona = pc ? el("div", { class: "zona" }, donde, subir, el("p", { class: "ayuda", textContent: t("pegue") }), carga) : null;
    const seguro = el("p", { class: "seguro" }, icono("candado"), el("span", { textContent: t("seguro", { a: aparato() }) })), enlaces = el("nav", { class: "pri" }, !con && el("button", { id: "b-muestra", class: "plano", textContent: t("muestra"), onclick: muestra }), el("button", { id: "b-como", class: "plano", textContent: t("como"), onclick: () => intro() }), el("button", { id: "b-privacidad", class: "plano", textContent: PRIVACIDAD.P[S.lang][0], onclick: privacidad }));
    // 확인하다 만 서류와 아직 안 본 사진은 한 곳에서 이어서 한다
    const n = S.cola.length + (S.borrador ? 1 : 0), medio = !puedeLeer ? el("div", { class: "nota", id: "nav-viejo" }, el("b", { textContent: t("navViejo") })) : n ? el("div", { class: "nota" }, el("b", { textContent: S.borrador && n === 1 ? t("borrador") : t("enCola", { n }) }), el("div", { class: "fichas" }, el("button", { id: S.borrador ? "b-seguir" : "b-cola", class: "si", textContent: t("continuar"), onclick: () => (S.borrador ? retomar() : sigueCola(S.cola.shift())) }), el("button", { id: "b-tirar", textContent: t("descartar"), onclick: (e) => { const b = e.currentTarget; if (n > 1 && !b.dataset.si) { b.dataset.si = 1; b.textContent = t("vaciarSi", { n }); return; } const B0 = S.borrador, C0 = S.cola, T0 = S.tanda; soltar(); S.cola = []; S.tanda = null; guardarCola(); inicio(); aviso(t("borrado", { n }), 9000, [t("deshacer"), () => { S.borrador = B0; S.cola = C0.concat(S.cola); S.tanda = T0; if (B0) G.poner("borrador", B0); guardarCola(); inicio(); }]); } }))) : null;
    const viejos = con ? S.hist.filter((h) => !h.doc) : S.hist, lista = viejos.length ? [el("h2", { textContent: t("recientes") }), el("ul", { class: "lista" }, viejos.slice(0, 5).map(filaHist))] : [];
    poner(con ? el("div", { class: "casa" }, el("div", { class: "ancho" }, B.resumen(), medio, zona, B.buscador()), B.archivo(), el("div", { class: "ancho" }, B.recientes(), lista, seguro, enlaces))
      : el("div", { class: "casa nueva" }, el("div", { class: "ancho" }, el("h1", { textContent: t("lema", { a: aparato() }) }), medio, zona), dibujo(), el("div", { class: "ancho" }, lista, enlaces)));
    lector(recibido);
  }
  // 처음 여는 사람에게만 보이는 소개 세 장: 찍기, 비교하기, 엑셀. 건너뛸 수 있고 한 번 보면 다시 나오지 않는다
  const vioIntro = () => { try { return !!localStorage.getItem("fe.intro"); } catch { return false; } };
  function intro(k = 0) {
    S.donde = () => intro(k); atras(k ? () => intro(k - 1) : null);
    const fin = () => { try { localStorage.setItem("fe.intro", "1"); } catch { /* 저장이 막힌 기기 */ } inicio(); }, [tienda, doc, filas, total] = FILAS[S.lang], sinQ = (x) => x.replace(/^Q /, "");
    const papel = () => el("div", { class: "papel" }, el("div", { class: "cab" }, el("b", { textContent: tienda }), el("span", { textContent: doc })), filas.map((f) => el("div", { class: "ren" }, f.map((x) => el("span", { textContent: x })))), el("div", { class: "ren tot" }, el("span"), el("span", { textContent: S.lang === "ko" ? "합계" : "TOTAL" }), el("span"), el("span", { textContent: total })));
    const pareja = (x, y, c) => el("div", { class: "par" + (c ? " ojo" : "") }, el("span", { class: "trozo", textContent: x }), el("b", { textContent: y }), icono("si"));
    const cuadro = [() => el("div", { class: "visor" }, papel()), () => el("div", { class: "pares" }, pareja(filas[1][1], filas[1][1]), pareja(filas[1][2], sinQ(filas[1][2]), 1), pareja(filas[1][3], sinQ(filas[1][3]))), () => el("div", { class: "archivo" }, carpeta({ nombre: t("tipos")[2], color: "rosa", hojas: [papelito(0)], frente: hojita(EJEMPLO[S.lang], filas.map((f) => f.map(sinQ)), 2) }))][k]();
    const [titulo, texto] = t("intro")[k], ultimo = k === 2;
    poner(el("section", { class: "portada intro" }, el("figure", { class: "figura f" + k, "aria-hidden": "true" }, cuadro), el("div", { class: "ancho" }, el("p", { class: "ayuda", textContent: t("paso", { n: k + 1 }) }), el("h1", { textContent: titulo }), el("p", { textContent: texto.replace("{a}", aparato()) }),
      el("div", { class: "botones" }, el("button", { id: "b-intro", class: "gran", textContent: t(ultimo ? "empezar" : "sigue"), onclick: ultimo ? fin : () => intro(k + 1) }), el("button", { id: "b-saltar", class: "plano" + (ultimo ? " hueco" : ""), textContent: t("saltar"), onclick: fin })))));
    pieCon();
  }
  function privacidad() {
    S.donde = privacidad; atras(inicio); pieCon(); const [titulo, desde, partes, contacto, falta] = PRIVACIDAD.P[S.lang];
    poner(el("div", { class: "ancho texto" }, el("h1", { textContent: titulo }), el("p", { class: "ayuda", textContent: desde }), partes.map(([a, b]) => [a, window.claude ? b : PRIVACIDAD.sinCuenta(b)]).flatMap(([a, b]) => [el("h2", { textContent: a }), el("p", { textContent: b })]), el("h2", { textContent: contacto }), el("p", {}, PRIVACIDAD.CORREO ? el("a", { href: "mailto:" + PRIVACIDAD.CORREO, textContent: PRIVACIDAD.CORREO }) : falta), el("button", { id: "b-creditos", class: "plano", textContent: t("creditos"), onclick: creditos })));
  }
  // 가져다 쓴 것들과 라이선스 전문. 펼칠 때만 읽어 온다
  const CREDITOS = [["Schibsted Grotesk", "OFL 1.1", "schibsted-grotesk"], ["IBM Plex Sans KR", "OFL 1.1", "ibm-plex-sans-kr"], ["Iconoir", "MIT", "iconoir"], ["Rough Notation", "MIT", "rough-notation"], ["PaddleOCR (PP-OCRv5, PP-OCRv6)", "Apache 2.0", "paddleocr"], ["ONNX Runtime Web", "MIT", "onnxruntime"], ["ONNX Runtime, third-party notices", "", "onnxruntime-terceros"], ["PDF.js", "Apache 2.0", "pdfjs"], ["OpenJPEG", "BSD 2-Clause", "openjpeg"], ["fflate", "MIT", "fflate"]];
  function creditos() {
    S.donde = creditos; atras(privacidad); pieCon();
    poner(el("div", { class: "ancho texto" }, el("h1", { textContent: t("creditos") }), el("p", { textContent: t("creditosSub") }), el("div", {}, CREDITOS.map(([nombre, lic, f]) => { const pre = el("pre", { tabIndex: 0 }); return el("details", { class: "lic", ontoggle: async (e) => { if (!e.target.open || pre.textContent) return; try { const x = await fetch("licencias/" + f + ".txt"); if (!x.ok) throw new Error(x.status); pre.textContent = await x.text(); } catch (err) { e.target.open = false; aviso(motivo(err)); } } }, el("summary", {}, el("span", { textContent: nombre }), el("small", { textContent: lic })), pre); }))));
  }
  function filaHist(h) {
    const j = h.trabajo && S.trabajos.find((x) => x.id === h.trabajo), d = S.destinos.find((x) => x.id === h.destino);
    const sub = h.trabajo ? (j ? estadoTrabajo(j) : t("enviado")) : t(h.a === h.b ? "donde1" : "donde", { f: h.nombre, h: h.hoja, a: h.a, b: h.b });
    return el("li", {}, el("div", {}, el("b", { textContent: h.nombre }), el("div", { class: "ayuda", textContent: new Date(h.at).toLocaleString(S.lang) + ". " + sub })), d && d.bytes && el("button", { class: "seg", textContent: t("bajar"), onclick: () => descargar(d) }), j && j.estado === "error" && el("button", { class: "seg", textContent: t("reintentar"), onclick: () => reintentar(j) }));
  }
  const estadoTrabajo = (j) => (j.estado === "listo" ? t("escrito", { f: j.nombre, a: j.a, b: j.b }) + " " + t("respaldo") : j.estado === "error" ? t("errPc", { e: motivo({ code: j.error, message: j.detalle }) }) : t("enviado") + ". " + t("enviadoSub"));
  const reintentar = async (j) => { const n = await G.conectar(); if (n) await n.doc("job_" + j.id).update({ estado: "espera", error: "", antes: "", despues: "" }); };

  // ---------- 넣을 곳 고르기 ----------
  function destinos() {
    S.donde = destinos; atras(inicio); pieCon(); const de = (d) => el("button", { class: "opcion", "aria-pressed": String((S.destino && S.destino.id) === (d && d.id) || (!S.destino && !d)), onclick: () => { elegirDestino(d, !!d); inicio(); } }, el("b", { textContent: nombreDestino(d) }), el("span", { class: "ayuda", textContent: subDestino(d) }));
    const lista = S.destinos.filter((d) => !d.oculto).concat(S.enlaces);
    poner(el("div", { class: "ancho" }, el("h2", { textContent: t("destino") }), el("div", { class: "opciones" }, lista.map((d) => el("div", {}, de(d), el("div", { class: "dos" }, masHojas(d) && el("button", { class: "plano ayuda", textContent: t("otraHoja"), onclick: () => elegirHoja({ nombre: d.nombre, book: XL.open(d.bytes), volver: destinos, usar: (hoja, fila) => { usarHoja(d, hoja, fila); inicio(); } }) }), d.tipo !== "pc" && el("button", { class: "plano ayuda", textContent: t("olvidar"), onclick: (e) => { const b = e.currentTarget; if (!b.dataset.si) { b.dataset.si = 1; b.textContent = t(d.propio ? "olvidarSi" : "olvidarSi2"); return; } const y = scrollY, i = S.destinos.indexOf(d), era = S.destino === d; if (i < 0) return; const tiene = S.docs.some((x) => x.destino === d.id); if (tiene) d.oculto = true; else S.destinos = S.destinos.filter((x) => x !== d); if (era) elegirDestino(null); guardarDestinos(); destinos(); scrollTo(0, y); aviso(t("olvidado", { f: d.nombre }), 8000, [t("deshacer"), () => { if (tiene) delete d.oculto; else S.destinos.splice(i, 0, d); if (era) elegirDestino(d); guardarDestinos(); destinos(); }]); } })))), de(null),
      el("button", { id: "b-abrir", class: "opcion", onclick: abrirExcel }, el("b", { textContent: t(DIRECTO.hay() ? "abrirD" : "abrir", { a: aparato() }) }), el("span", { class: "ayuda", textContent: t(DIRECTO.hay() ? "abrirDSub" : "abrirSub") })),
      window.claude ? el("button", { id: "b-pc", class: "opcion", onclick: ayudaPc }, el("b", { textContent: t("pc") }), el("span", { class: "ayuda", textContent: t("pcSub") })) : null),
      !window.claude && !(enPc() && DIRECTO.hay()) ? el("button", { id: "b-pc", class: "plano", textContent: t("pcDuda"), onclick: ayudaPc }) : null));
  }
  // 한 파일의 여러 시트를 쓰면 저장한 내용을 서로 나눠 갖는다. 그래야 어느 쪽을 받아도 다 들어 있다
  const masHojas = (d) => { if (d.tipo === "pc" || d.propio || !d.bytes) return false; try { return XL.open(d.bytes).sheets.filter((s) => !s.hidden).length > 1; } catch { return false; } };
  const hermanas = (d) => S.destinos.filter((x) => x !== d && d.libro && x.libro === d.libro), sincro = (d) => { for (const x of hermanas(d)) x.bytes = d.bytes; };
  function usarHoja(d, hoja, fila) {
    const ya = [d, ...hermanas(d)].find((x) => x.hoja === hoja); if (ya) { delete ya.oculto; if (fila) ya.fila = fila; guardarDestinos(); elegirDestino(ya, true); return ya; }
    d.libro = d.libro || d.id; const x = { id: G.id(), tipo: "archivo", nombre: d.nombre, hoja, fila, bytes: d.bytes, libro: d.libro, ...(d.handle ? { handle: d.handle } : {}) }; S.destinos.unshift(x); guardarDestinos(); elegirDestino(x, true); return x;
  }
  // 앱에서 받은 "(actualizado)" 파일이나 같은 파일을 다시 열면 새 서류철을 만들지 않고 하던 곳에 잇는다
  function yaAbierto(f, bytes, book, handle) {
    const base = (n) => TABLA.tight(n.replace(/\.xls[xm]$/i, "").replace(/\s*\(\d+\)$/, "").replace(/\s*\(actualizado\)$/i, "")), cols = (b, d) => XL.describe(b, d.hoja, d.fila || undefined);
    return S.destinos.find((d) => { if (d.tipo === "pc" || d.oculto || !d.bytes || !!handle !== !!d.handle || base(d.nombre) !== base(f.name)) return false; try { const a = cols(XL.open(d.bytes), d), b = cols(book, d), n = (x) => x.columns.map((c) => c.c + c.name).join("|"); return n(a) === n(b) && b.count >= a.count; } catch { return false; } });
  }
  async function ayudaPc() {
    if (!window.claude) { // 앱을 그냥 연 사람: 계정 없이 PC에서 바로 쓰는 방법
      S.donde = ayudaPc; atras(destinos); pieCon(); return poner(el("div", { class: "ancho" }, el("h2", { textContent: t("pc") }), el("ol", { class: "pasos" }, t("pcDirecto").map((x) => el("li", { textContent: x.replace("{w}", location.host) }))), el("p", { class: "ayuda", textContent: t("pcDirectoSub") }), DIRECTO.hay() ? el("button", { id: "b-directo", class: "gran", textContent: t("pcElegir"), onclick: abrirExcel }) : null));
    }
    S.donde = ayudaPc; atras(destinos); const n = await G.conectar(), dk = await PC.instalacion();
    poner(el("div", { class: "ancho" }, el("h2", { textContent: t("pc") }), n ? el("ol", { class: "pasos" }, t("pcPasos").map((x) => el("li", { textContent: x }))) : el("p", { class: "nota", textContent: t("pcSinCuenta") }), dk && el("button", { class: "gran", textContent: t(dk.estado === "installed" ? "pcAbrir" : "pcInstalar"), onclick: () => dk.hacer().catch((e) => aviso(motivo(e))) }), el("p", { class: "ayuda", textContent: t("pcDatos") }), el("h2", { textContent: S.enlaces.length ? t("destino") : t("pcNinguno") }), S.enlaces.map((d) => el("button", { class: "opcion", onclick: () => { elegirDestino(d, !!d); inicio(); } }, el("b", { textContent: d.nombre }), el("span", { class: "ayuda", textContent: subDestino(d) })))));
  }
  // 고른 파일에 바로 쓸 수 있는 브라우저면 파일 자체를 연결한다. 아니면 읽기만 한다
  async function abrirExcel() { if (!DIRECTO.hay()) return $("archivo").click(); try { const h = await DIRECTO.elegir(); if (h) await abrirArchivo(await h.getFile(), h); } catch (e) { console.error(e); $("archivo").click(); } }
  async function abrirArchivo(f, handle) {
    try { const bytes = new Uint8Array(await f.arrayBuffer()), book = XL.open(bytes); elegirHoja({ nombre: f.name, book, bytes, volver: destinos, usar: (hoja, fila) => { const era = yaAbierto(f, bytes, book, handle); if (era) { era.bytes = bytes; if (handle) era.handle = handle; sincro(era); usarHoja(era, hoja, fila); } else { const d = { id: G.id(), tipo: "archivo", nombre: f.name.replace(/(?:\s*\(actualizado\))+(?=(?:\s*\(\d+\))?\.xls[xm]$)/i, ""), hoja, fila, bytes, ...(handle ? { handle } : {}) }; S.destinos.unshift(d); guardarDestinos(); elegirDestino(d, true); } if (S.pendiente) { const p = S.pendiente; S.pendiente = null; p(); } else inicio(); } }); } catch (e) { aviso(motivo(e)); }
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
  // 아직 확인하지 않은 사진도 기기에 남긴다. 새로 고치거나 창을 닫아도 사라지지 않는다. 확인하다 만 서류도 여기에 줄을 선다
  const sinHacer = () => (S.leyendo ? [S.leyendo] : []).concat(S.cola);
  const guardarCola = () => { const L = sinHacer().map(({ blob, cajas, r }) => ({ blob, cajas: cajas || null, r: r || null })); return L.length ? G.poner("cola", L) : G.quitar("cola"); };
  const paquete = (r) => ({ ...r, destino: r.destino ? r.destino.id : null });
  // 확인하던 서류를 놓아두고 다른 사진을 시작할 때: 고친 내용까지 줄 뒤에 세운다
  function apartar() { const b = S.r && !S.r.muestra && S.blob ? { blob: S.blob, r: paquete(S.r) } : S.borrador; soltar(); if (b && b.r) S.cola.push({ blob: b.blob, r: b.r }); }
  function soltar() { clearTimeout(borradorT); S.r = null; S.borrador = null; G.quitar("borrador"); }
  const otraFoto = (id) => { S.repite = S.r; $(id).click(); }; // 같은 서류를 다시 찍는 것이니 먼저 찍은 것은 버린다
  async function lienzo(blob) {
    let b; try { b = await createImageBitmap(blob, { imageOrientation: "from-image" }); } catch { b = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("image")); i.src = URL.createObjectURL(blob); }); }
    const w = b.width, h = b.height, k = Math.min(1, 3200 / Math.max(w, h)), c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k); const x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; x.drawImage(b, 0, 0, c.width, c.height); b.close && b.close(); return c;
  }
  async function muestra() { preparar(); try { const r = await fetch("ejemplo.jpg"); procesar(await r.blob(), { muestra: true }); } catch (e) { aviso(motivo(e)); } }
  async function recibir(files) {
    const f = []; for (const x of files) { if (!PDFS.es(x)) { f.push({ blob: x }); continue; } aviso(t("abriendoPdf"), 60000); try { let de = 0; f.push(...await PDFS.paginas(x, (n, m, todas) => { de = todas; if (m > 1) aviso(t("pdfPag", { n, m }), 60000); })); if (de > 100) aviso(t("pdfLargo", { n: 100, m: de }), 12000); else $("aviso").classList.remove("ver"); } catch (e) { console.error(e); aviso(t(e && e.name === "PasswordException" ? "pdfClave" : "pdfMalo")); } }
    if (!f.length) return; if (S.perdida) { S.perdida = false; S.tanda && S.tanda.malas.pop(); } // 못 읽은 사진을 다시 찍은 것
    if (S.leyendo || S.mas) { S.mas = false; if (S.leyendo || S.r) { S.cola.push(...f); guardarCola(); S.contar && S.contar(); if (S.r) { pintaTodo(S.r); adelantar(); } return aviso(t("agregada", { n: f.length })); } }
    if (S.r && S.repite === S.r) soltar(); else apartar(); S.repite = null; S.cola = f.slice(1).concat(S.leyendo || [], S.cola); S.leyendo = null; sigueCola(f[0]);
  }
  const sigueCola = (x) => { S.tanda = S.tanda || { docs: 0, filas: 0, malas: [], sitios: new Map(), sin: new Set() }; if (x.r) { S.borrador = { blob: x.blob, r: x.r }; G.poner("borrador", S.borrador); guardarCola(); return retomar(); } S.leyendo = x; guardarCola(); return procesar(x.blob, x); };
  // 확인하는 동안 남은 사진을 차례로 미리 읽어 둔다. 여러 장을 이어서 넣을 때 기다리지 않는다
  let adelante = false;
  async function adelantar() {
    if (adelante) return; adelante = true;
    try {
      for (let x; (x = S.cola.find((y) => !y.r && !y.cajas && !y.pronto && !y.fallo));) {
        x.pronto = (async () => pedir({ t: "leer", img: imagenDe(await lienzo(x.blob)) }, (m) => { if (m.t === "giro") x.giro = m.g; x.ver && x.ver(m); }))();
        try { await x.pronto; } catch { x.pronto = null; x.fallo = true; }
      }
    } finally { adelante = false; }
  }
  // 여러 장을 이어서 넣는 동안의 셈. 장마다 결과 화면에 멈추지 않고 마지막에 한 번 보여 준다
  const enTanda = () => S.tanda && (S.tanda.docs + S.tanda.malas.length + S.cola.length > 0);
  const numero = () => S.tanda.docs + S.tanda.malas.length + 1, cuantos = () => numero() + S.cola.length;
  let corrida = 0;
  async function procesar(blob, op) {
    const yo = ++corrida, sigue = () => yo === corrida; S.donde = null; S.foto = null;
    const salir = () => { corrida++; S.contar = null; if (S.leyendo) { S.cola.unshift(S.leyendo); S.leyendo = null; } inicio(); }; atras(salir); let leidas = 0, bajo = false, desde = 0;
    const caja = el("div", { class: "leer" }), barra = el("i"), cual = el("p", { class: "ayuda", id: "cual" }), que = el("h2", { textContent: t("leyendo") }), sub = el("p", { class: "ayuda", textContent: t("privado", { a: aparato() }) }), espero = el("div", { id: "espero" });
    S.contar = () => { cual.textContent = !op.muestra && enTanda() && cuantos() > 1 ? t("docDe", { n: numero(), m: cuantos() }) : ""; cual.hidden = !cual.textContent; }; S.contar();
    if (op.muestra) pieCon(); else pieCon(el("button", { id: "b-otramas", class: "seg", onclick: () => { S.mas = true; $(enPc() ? "galeria" : "camara").click(); } }, icono(enPc() ? "imagen" : "camara"), t(enPc() ? "subirMas" : "otraMas")));
    poner(caja, el("div", { class: "ancho" }, cual, que, el("div", { class: "avance" }, barra), sub, espero));
    // 처음 받는 동안: 남은 양과 시간, 그리고 다 되면 어떤 엑셀이 되는지
    alBajar = (p) => { if (!sigue()) return; if (p >= 1) { que.textContent = t("leyendo"); barra.style.width = "4%"; sub.textContent = t("privado", { a: aparato() }); espero.replaceChildren(); caja.classList.remove("espera"); return; }
      if (!bajo) { bajo = true; caja.classList.add("espera"); desde = performance.now() - 1; S.p0 = p; que.textContent = t("bajando"); const [, , filas] = FILAS[S.lang]; espero.replaceChildren(el("h3", { textContent: t("asiQueda") }), hojita(EJEMPLO[S.lang], filas.map((f) => f.map((v) => v.replace(/^Q /, ""))), 2)); }
      barra.style.width = p * 100 + "%"; const seg = (performance.now() - desde) / 1000, falta = seg > 1.5 && p > S.p0 ? Math.ceil(seg / (p - S.p0) * (1 - p) / 5) * 5 : 0; sub.textContent = t("vaPor", { n: Math.round(p * MB), m: MB }) + (falta ? " " + (falta > 90 ? t("faltaMin", { n: Math.ceil(falta / 60) }) : t("faltaSeg", { n: falta })) : ""); };
    alCoreano = () => { if (sigue()) que.textContent = t("coreano"); }; let qs = [];
    try {
      const c = await lienzo(blob); if (!sigue()) return; S.foto = c; let vis = mini(c), lz = vis.getContext("2d"), kv = vis.width / c.width, giro = 0, t1 = performance.now(); caja.append(vis);
      // 찾은 글자 줄을 표시하고, 읽은 줄은 불을 켠다
      const marca = (q, lleno) => { lz.beginPath(); q.forEach(([x, y], i) => (i ? lz.lineTo(x * kv, y * kv) : lz.moveTo(x * kv, y * kv))); lz.closePath(); if (lleno) { lz.fillStyle = "#1b3a9e33"; lz.fill(); } lz.strokeStyle = "#1b3a9e"; lz.lineWidth = lleno ? 1.5 : .75; lz.stroke(); };
      const ver = (m) => { if (!sigue()) return; if (m.t === "leyendo") { que.textContent = leidas && qs.length ? t("leyendoN", { n: leidas, m: qs.length }) : t("leyendo"); { const seg = (performance.now() - t1) / 1000, u = leidas / (qs.length || 1), f = seg > 4 && u > .12 ? Math.ceil(seg / u * (1 - u) / 5) * 5 : 0; if (f >= 10) sub.textContent = t("faltaSeg", { n: f }) + " " + t("privado", { a: aparato() }); else if (seg > 4) sub.textContent = t("privado", { a: aparato() }); } barra.style.width = 12 + m.p * 80 + "%"; } else if (m.t === "giro") { giro = m.g; S.foto = girar(c, giro); const v = mini(S.foto); vis.replaceWith(v); vis = v; lz = v.getContext("2d"); kv = v.width / S.foto.width; } else if (m.t === "cajas") { t1 = performance.now(); qs = m.q; qs.forEach((q) => marca(q)); } else { leidas += m.i.length; m.i.forEach((i) => qs[i] && marca(qs[i], true)); } }; op.ver = op.giro ? null : ver;
      const img = imagenDe(c), luz = brillo(img); let cajas = op.cajas || (op.pronto ? await op.pronto : await pedir({ t: "leer", img }, ver)); if (!sigue()) return; if (op.pronto && op.giro && !giro) { giro = op.giro; S.foto = girar(c, giro); } que.textContent = t("casi");
      const de = async (d) => { await DIRECTO.refrescar(d); let desc = d ? descDe(d) : TABLA.nuevo(cajas, t("columnaN")), mem = (d && await G.leer("mem." + d.id)) || {}; mem.dateOrder = mem.dateOrder || await G.leer("fechas"); let m = TABLA.map(cajas, desc, mem); const num = d && conNumero(desc, m); if (num) { desc = num; m = TABLA.map(cajas, desc, mem); } ponMoneda(m, desc, cajas); return { d, desc, mem, m }; };
      // 제목 없이 이어지는 둘째 장에는 바로 앞 장의 제목을 얹는다
      if (S.titulos === undefined) try { S.titulos = JSON.parse(sessionStorage.getItem("fe.titulos")); } catch { S.titulos = null; }
      if (!op.muestra && !op.cajas && S.titulos) cajas = TABLA.continua(cajas, TABLA.map(cajas, { columns: [], relations: [] }, {}), S.titulos) || cajas;
      let { d, desc, mem, m } = await de(op.muestra ? null : S.destino); if (!op.cajas && m.want && m.want.length) { cajas = cajas.concat(await pedir({ t: "releer", img: imagenDe(S.foto), quads: m.want })); if (!sigue()) return; m = TABLA.map(cajas, desc, mem); ponMoneda(m, desc, cajas); }
      const vale = () => m.rows.length && desc.columns.length && m.rows.some((r) => Object.values(r).some((x) => x.text)), tipo = ARCHIVO.tipo(cajas.map((c) => c.text), "es");
      const cabe = () => { const N = TABLA.nuevo(cajas, t("columnaN")).columns; return N.filter((c) => editables(desc).some((x) => TABLA.labelScore(c.name, x, {}) >= .7)).length / (N.length || 1); };
      const manda = d && S.tanda && S.tanda.fijo === d.id;
      const unida = () => d && !d.propio && CUADRE.unir({ m, desc, cajas }, editables(desc), mem.filas === "una"), suyo = () => { if (!d || d.propio) return false; const X = cajas.map((c) => TABLA.tight(c.text)).join("|"), L = new Set(); for (const c of desc.columns) for (const l of c.lex || []) { const k = TABLA.tight(l); if (k.length > 4 && /\p{L}{4}/u.test(k) && X.includes(k)) L.add(k); } return L.size > 1; }, pocas = () => !manda && !unida() && !suyo() && (d && d.propio ? cabe() < .7 : m.table ? m.header.filter((h) => h.col).length < Math.min(m.header.filter((h) => h.label || h.sample.length).length, editables(desc).length) * .5 : false), titulos = (x) => (x.m.table ? x.m.header.map((h) => h.label) : x.desc.nuevo ? x.desc.columns.map((c) => c.name) : []), rotulos = () => titulos({ m, desc });
      // 쓰던 엑셀과 종류가 다른 서류면 섞지 않는다. 더 맞는 엑셀이나 새 엑셀로 옮기고, 되돌리는 버튼을 보여 준다
      const mon = ARCHIVO.moneda(cajas.map((c) => c.text)), otraMon = (x) => !!(x.propio && x.moneda && mon && x.moneda !== mon); let cambio = "", mejor = null;
      // 방금 손으로 고른 내 엑셀은 앱이 마음대로 바꾸지 않는다. 달라 보이면 그 자리에서 묻기만 한다
      const terco = d && S.mano && !d.propio && vale();
      if (d && !terco && (!vale() || pocas() || (d.propio && tipo && d.tipos && d.tipos.length && !d.tipos.includes(tipo) && !manda) || otraMon(d))) {
        const antes = { d, desc, mem, m }, sirve = vale(), cerca = cabe(), nuevo = await de(null), otro = ARCHIVO.mejor(S.destinos.filter((x) => !x.oculto && !otraMon(x) && (!tipo || !x.tipos || !x.tipos.length || x.tipos.includes(tipo))), d, titulos(nuevo), descDe);
        ({ d, desc, mem, m } = otro ? await de(otro) : nuevo); if (!vale() && otro) ({ d, desc, mem, m } = nuevo); if (!vale()) ({ d, desc, mem, m } = antes); else { cambio = { id: antes.d.id, sirve: sirve && (!antes.d.propio || (cerca >= .5 && !(S.tanda && S.tanda.docs))) }; sigueA(d); }
      } else if (!d && !op.muestra) mejor = ARCHIVO.mejor(S.destinos.filter((x) => !x.oculto && !otraMon(x) && (!tipo || !x.tipos || !x.tipos.length || x.tipos.includes(tipo))), null, rotulos(), descDe);
      if (!vale()) { S.sobra = cajas; return nada(); } if (!sigue()) return;
      const hs = cajas.map((b) => Math.hypot(b.q[3][0] - b.q[0][0], b.q[3][1] - b.q[0][1])).sort((a, b) => a - b), med = hs[hs.length >> 1], conf = cajas.reduce((s, b) => s + b.conf, 0) / cajas.length;
      if (!op.muestra) blancos(m, desc.columns);
      if (!op.muestra) { S.titulos = TABLA.plantilla(m) || S.titulos; try { sessionStorage.setItem("fe.titulos", JSON.stringify(S.titulos || null)); } catch { /* 없어도 된다 */ } }
      S.r = nuevaRevision({ mejor: mejor ? mejor.id : "", cambio, otro: !!d && pocas(), m, desc, cajas, mem, destino: d, muestra: !!op.muestra, pega: op.cajas ? "" : luz < 55 ? "oscura" : med < 15 ? "lejos" : conf < .8 ? "borrosa" : "" });
      if (giro) blob = await new Promise((ok) => S.foto.toBlob(ok, "image/jpeg", .92)); if (!sigue()) return;
      S.contar = null; S.blob = blob; S.leyendo = null; await guardarBorrador(true); guardarCola(); revisar(); adelantar();
    } catch (e) { if (sigue()) { console.error(e); const red = !navigator.onLine || /worker|download|fetch|network|import/i.test(String(e && e.message)); if (red) { if (S.leyendo) S.cola.unshift(S.leyendo); nada(t("sinRed"), t("sinRedT")); } else nada(/^image$/.test(e && e.message || "") ? t("noFoto") : motivo(e)); guardarCola(); } }
  }
  const girar = (c, g) => { const o = document.createElement("canvas"), v = g % 180; o.width = v ? c.height : c.width; o.height = v ? c.width : c.height; const x = o.getContext("2d", { willReadFrequently: true }); x.translate(o.width / 2, o.height / 2); x.rotate(g * Math.PI / 180); x.drawImage(c, -c.width / 2, -c.height / 2); return o; };
  const mini = (c) => { const k = Math.min(1, 900 / Math.max(c.width, c.height)), o = document.createElement("canvas"); o.width = c.width * k; o.height = c.height * k; o.getContext("2d").drawImage(c, 0, 0, o.width, o.height); return o; };
  const brillo = (g) => { let s = 0, n = 0; for (let i = 0; i < g.data.length; i += 4 * 997) { s += g.data[i] * .3 + g.data[i + 1] * .6 + g.data[i + 2] * .1; n++; } return s / n; };
  function nada(detalle, titulo) { S.contar = null; if (S.leyendo && S.tanda && !titulo) { S.tanda.malas.push(S.leyendo.blob); S.perdida = true; } S.leyendo = null; S.donde = null; guardarCola(); if (!titulo && !detalle && !S.cola.length && S.tanda && S.tanda.docs) return finTanda(); atras(inicio); pieCon(); const x = S.cola[0]; poner(el("div", { class: "ancho" }, el("h2", { textContent: titulo || t("nada") }), el("p", { textContent: detalle || t("nadaSub") }), x ? el("button", { id: "b-salta", class: "gran", textContent: titulo ? t("reintentar") : t("siguienteN", { n: S.cola.length }), onclick: () => { S.perdida = false; sigueCola(S.cola.shift()); } }) : S.tanda && S.tanda.docs ? el("button", { id: "b-fin", class: "gran", textContent: t("verGuardado"), onclick: finTanda }) : null, el("button", { class: x || S.tanda && S.tanda.docs ? "seg" : "gran", textContent: t("otra"), onclick: () => $("camara").click() }), el("button", { class: "seg", textContent: t("elegir"), onclick: () => $("galeria").click() }))); }

  // ---------- 확인 ----------
  const editables = (desc) => desc.columns.filter((c) => c.type !== "formula" && !c.seq);
  function nuevaRevision(x) {
    if (x.destino && !x.muestra && x.mem?.filas !== "todas") { const u = CUADRE.unir(x, editables(x.desc), x.mem?.filas === "una"); if (u) x = { ...x, m: u }; }
    // 쓰던 엑셀에 표의 열이 하나도 안 맞으면 줄마다 똑같은 줄이 된다. 그런 서류는 한 줄로 적는다
    if (x.destino && !x.muestra && !x.desc.nuevo && x.m.table && x.m.rows.length > 1 && x.m.header.length && x.m.header.every((h) => !h.col)) x = { ...x, m: { ...x.m, rows: x.m.rows.slice(0, 1), sums: [] } };
    if (x.m.sums) x.m.sums = x.m.sums.filter((s) => s.ok || TABLA.concept(x.desc.columns.find((c) => c.c === s.c)?.name) !== "final"); // 잔액은 더하는 값이 아니다
    for (const c of editables(x.desc)) if (TABLA.concept(c.name) === "seq") { const F = x.m.rows, v = F.map((f) => +(f[c.c]?.text || NaN)), k = v.map((n, i) => n - i).filter((n) => !isNaN(n)), z = k.sort((a, b) => a - b)[k.length >> 1]; if (F.length > 3 && k.filter((n) => n === z).length >= F.length * .6) F.forEach((f, i) => { const y = f[c.c]; if (!y) return; if (v[i] - i === z) y.flags = []; else if (y.text && y.hint === undefined) { y.hint = String(z + i); if (!y.flags.length) y.flags.push("low"); } }); }
    const r = { ...x, cols: editables(x.desc), mirada: false, abierta: null, sumaVista: false, dupVista: false, id: G.id(), t0: Date.now(), pasos: x.pasos || [] };
    // 쓰던 엑셀이 수식으로 셈하는 열. 저장하면 나올 합계를 미리 알려 주는 데 쓴다
    if (r.modelo === undefined) { r.modelo = null; try { if (r.destino && r.destino.bytes && !r.desc.nuevo && r.desc.columns.some((c) => c.type === "formula")) r.modelo = XL.modelo(XL.open(r.destino.bytes), r.destino.hoja, r.desc.headerRow); } catch { /* 못 읽으면 합계를 미리 견주지 않는다 */ } }
    r.original = x.m.rows.map((f) => Object.fromEntries(Object.entries(f).map(([c, v]) => [c, { raw: v.raw, text: v.text }])));
    for (const f of x.m.rows) for (const c of r.cols) comoEnFoto(f[c.c], c);
    // 같은 열에서 "1,202"와 "2773"이 섞이지 않게 천 단위 쉼표를 맞춘다
    for (const c of r.cols) if (c.type === "number") { const v = x.m.rows.map((f) => f[c.c]).filter((y) => y && y.text); if (v.some((y) => /\d,\d{3}/.test(y.text))) for (const y of v) if (/^-?\d{4,}(\.\d+)?$/.test(y.text)) y.text = y.text.replace(/\d+/, (e) => e.replace(/\B(?=(\d{3})+(?!\d))/g, ",")); }
    return r;
  }
  // 숫자는 사진에 적힌 모양("53,822.80") 그대로 보여 줘야 눈으로 비교하기 쉽다. 값은 같다
  function comoEnFoto(x, c) { if (!x || !x.raw || x.text === "" || (c.type !== "number" && x.num === undefined)) return; if (c.type === "number" && /^0\d+$/.test(x.text)) { x.text = String(+x.text); return; } // 숫자 칸에는 앞의 0이 들어가지 않는다. 저장될 모양을 미리 보여 준다
    const a = XL.parseNumber(x.raw), b = XL.parseNumber(x.text); if (a && b && (!a.odd || /^-?\d{1,3}(\.\d{3})*,\d{2}$/.test(x.raw.trim())) && a.v === b.v && !a.pct && !b.pct) x.text = x.raw.replace(/[^\d.,()-]/g, ""); }
  const filasDe = (r) => r.m.rows;
  const duda = (x) => x.flags && x.flags.length > 0 && !x.seguro;
  const leve = (x) => x.text && x.flags.every((f) => f === "guess"); // 서류 맨 위에서 짐작한 상호는 표시만 하고, 저장하기 전 마지막 비교에서 함께 본다
  const seria = (x) => duda(x) && !leve(x);
  // 품목마다 다른 값(코드, 수량, 단가)은 서류에 한 번만 적혀 있어도 줄마다 고칠 수 있게 둔다
  const esComun = (r, c) => filasDe(r).length > 0 && !(filasDe(r).length > 1 && !r.desc.nuevo && /^(?:code|desc|qty|price|lista|disc|size)$/.test(TABLA.concept(c.name) || "") && filasDe(r).every((f) => !f[c.c].comun)) && filasDe(r).every((f) => f[c.c].shared || f[c.c].comun);
  const esVacia = (r, c) => filasDe(r).every((f) => f[c.c].none && !f[c.c].comun);
  const revisa = (r) => TABLA.check(r.m, r.desc, r.cols);
  // 끝에 적힌 총액과 이미 맞은 합계는 "종이에 없다"고 다시 묻지 않는다
  const sumasDe = (r) => { const L = r.m.sums || []; if (!L.some((s) => !s.ok && s.sum !== null)) return L; const q = CUADRE.cuadre(r); return q.estado === "ok" ? L.filter((s) => s.ok || !(q.cs || []).includes(s.c)) : L; };
  const sumasMal = (r) => sumasDe(r).filter((s) => !s.ok && s.sum !== null);
  // 쓰던 엑셀에 금액 열이 있는데 서류에서 금액을 못 찾았으면 저장하기 전에 묻는다
  // 엑셀의 수식이 0이 되는 까닭이 빈 칸 하나일 때("Tipo de cambio"): 그 칸을 짚어 준다
  const usaFx = (r, c0) => { const M = r.modelo.f, U = new Set(), ve = (k, n) => { for (const m of String(M[k] || "").matchAll(/\$?\b([A-Z]{1,2})\$?(\d+)\b/g)) { if (+m[2] !== r.modelo.fila) continue; const c = [...m[1]].reduce((a, ch) => a * 26 + ch.charCodeAt(0) - 64, 0); if (M[c] && n < 5) ve(c, n + 1); else U.add(c); } }; ve(c0, 0); return r.cols.filter((c) => U.has(c.c) && c.type === "number"); };
  function faltaFx(r) {
    if (r.muestra || r.desc.nuevo || r.montoVisto || !r.destino || !r.modelo) return null; const F = CUADRE.formulas(r);
    for (const f of F) { if (f.s || !r.cols.some((c) => c.type === "number" && !esVacia(r, c))) continue; const L = usaFx(r, f.c); if (L.length < 2) continue; const V = L.filter((c) => esVacia(r, c)); if (V.length === 1) return { ...V[0], para: f.name }; }
    return null;
  }
  // 줄 하나에서만 빈 칸을 엑셀이 0으로 셈해 엉뚱한 값이 나오는 경우(세지 않은 품목의 "Físico")
  const vacioFx = (r) => { if (r.muestra || r.desc.nuevo || !r.modelo || r.vacioVisto || r.m.unida || filasDe(r).length < 3) return null; for (const f of CUADRE.formulas(r)) { if (!/-/.test(r.modelo.f[f.c] || "")) continue; const L = usaFx(r, f.c).filter((c) => !esVacia(r, c)); for (const c of L) { const F = filasDe(r), V = F.map((g, i) => (g[c.c].text === "" && !g[c.c].raya ? i : -1)).filter((i) => i >= 0); if (V.length && V.length <= F.length * .34) { const i = V.find((i) => f.v[i]); if (i !== undefined) return { n: i + 1, c: c.name, f: f.name, v: num(Math.round(f.v[i] * 100) / 100) }; } } } return null; };
  const sinMonto = (r) => (faltaFx(r)) || (r.muestra || r.desc.nuevo || r.montoVisto || !r.destino ? null : r.cols.find((c) => c.type === "number" && TABLA.concept(c.name) === "amount" && esVacia(r, c)) || null);
  function duplicado(r) { const k = r.desc.keyCol; if (!k || !r.desc.keys || !r.desc.keys.length) return null; const col = r.cols.find((c) => c.c === k); if (!col || TABLA.concept(col.name) !== "docno") return null; const v = filasDe(r).map((f) => f[k]?.text).find((v) => v && r.desc.keys.includes(XL.normKey(v))); return v || null; }
  // 엑셀에 들어갈 줄의 합과 종이가 청구하는 금액. 표 밖의 할인, 보증금, 운임이 말없이 빠지지 않게 묻는다
  const cuadre = (r) => { if (r.muestra || r.m.failed) return { estado: "" }; const q = CUADRE.cuadre(r); if (q.estado === "no" && (q.debil || sumasMal(r).length)) q.estado = ""; return q; };
  // 엑셀의 수식이 종이와 다른 값을 내는 열(앞줄의 수식에 "*7.1"처럼 그 줄만의 숫자가 들어 있을 때)
  const formulaMal = (r) => { if (r.muestra || r.desc.nuevo || r.m.unida || !r.m.table || r.formulaVista) return null; const T = r.m.table.rows, F = filasDe(r); if (T.length !== F.length) return null; for (const f of CUADRE.formulas(r)) { if (usaFx(r, f.c).some((x) => esVacia(r, x))) continue; const c = r.desc.columns.find((x) => x.c === f.c), h = r.m.header.find((x) => !x.col && x.i !== undefined && TABLA.labelScore(x.label, c, {}) >= .8); if (!h) continue; const n = T.findIndex((g, i) => { const v = g[h.i] && ARCHIVO.numero(g[h.i].text); return v !== null && v !== undefined && f.v[i] !== null && Math.abs(v - f.v[i]) > .011 + Math.abs(v) * .002 && !F[i][h.i]?.tocado; }); if (n >= 0) return { c: c.name, n: n + 1, s: Math.round(f.v[n] * 100) / 100, v: T[n][h.i].text, q: T[n][h.i].qs }; } return null; };
  const cuadreMal = (r, q = cuadre(r)) => !faltaFx(r) && (q.estado === "faltan" ? r.cargoVisto !== q.t : q.estado === "no" && r.cuadreVisto !== q.s);
  const vaciasJuntas = (r) => { const L = filasDe(r).flatMap((f) => colsFila(r).map((c) => f[c.c])).filter((x) => !x.text && !x.seguro && x.flags && x.flags.join() === "empty"); return L.length > 3 ? L : []; };
  const hayComun = (r) => r.cols.some((c) => esComun(r, c));
  const yaGuardado = (r) => (r.muestra || duplicado(r) ? null : ARCHIVO.repetido(S.docs, r) || (enLibro(r) ? { nombre: r.destino.nombre } : null));
  const libros = new WeakMap(), enLibro = (r) => { if (!r.destino || !r.destino.bytes || r.desc.nuevo || preguntaLugar(r).length || r.cols.some((c) => c.type === "date" && filasDe(r).every((f) => !f[c.c].text)) || r.cols.every((c) => c.type !== "number" || /^(?:price|lista)$/.test(TABLA.concept(c.name) || "") || esVacia(r, c))) return false; if (!libros.has(r)) { let x = null; try { x = XL.filas(XL.open(r.destino.bytes), r.destino.hoja, r.desc.headerRow); } catch { /* 못 읽으면 견주지 않는다 */ } libros.set(r, x); } const x = libros.get(r); return !!x && ARCHIVO.enExcel(x, r); };
  const dudasComun = (r) => r.cols.filter((c) => esComun(r, c) && seria(filasDe(r)[0][c.c]));
  const filaVacia = (r, i) => { const cs = colsFila(r); return cs.length > 0 && !cs.some((c) => filasDe(r)[i][c.c].text); }; // 한 장짜리 양식처럼 모든 값이 위에 있으면 줄은 비어 있어도 된다
  const filasMal = (r) => filasDe(r).map((_, i) => i).filter((i) => dudasFila(r, i).length || filaVacia(r, i));
  // 저장하기 전에 풀어야 할 것의 수: 의심되는 칸이 남은 줄, 모든 줄에 같은 값, 안 맞는 합계, 겹친 서류, 엑셀에 없는 열
  const faltan = (r) => filasMal(r).length + (dudasComun(r).length ? 1 : 0) + (sumasMal(r).length && !r.sumaVista ? 1 : 0) + ((duplicado(r) || yaGuardado(r)) && !r.dupVista ? 1 : 0) + (preguntaLugar(r).length ? 1 : 0) + (cuadreMal(r) ? 1 : 0) + (sinMonto(r) ? 1 : 0) + (formulaMal(r) ? 1 : 0) + (vacioFx(r) ? 1 : 0) + (r.m.otraTabla && !r.otraVista && !r.muestra ? 1 : 0) + (r.m.faltaCol && !r.fueraVista ? 1 : 0) + (r.m.porCaja && r.mem.porCaja === undefined ? 1 : 0);

  // 칸 둘레만 사진에서 오려 똑바로 보여 준다
  function recorte(qs, alto = 36, foto = S.foto) {
    const p = qs.flat(), q = qs[0], a = Math.atan2(q[1][1] - q[0][1], q[1][0] - q[0][0]), co = Math.cos(-a), si = Math.sin(-a), R = p.map(([x, y]) => [x * co - y * si, x * si + y * co]);
    let x0 = Math.min(...R.map((v) => v[0])), x1 = Math.max(...R.map((v) => v[0])), y0 = Math.min(...R.map((v) => v[1])), y1 = Math.max(...R.map((v) => v[1])); const g = Math.min(y1 - y0, Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1])) * .14; x0 -= g; x1 += g * 1.6; y0 -= g; y1 += g;
    const k = alto * Math.min(3, devicePixelRatio || 1) / (y1 - y0), c = document.createElement("canvas"); c.width = Math.max(1, Math.min(1600, Math.round((x1 - x0) * k))); c.height = Math.round((y1 - y0) * k);
    const x = c.getContext("2d", { willReadFrequently: true }); x.fillStyle = "#e9eaee"; x.fillRect(0, 0, c.width, c.height); x.scale(k, k); x.translate(-x0, -y0); x.rotate(-a); x.drawImage(foto, 0, 0); limpia(c); return c;
  }
  // 못 읽은 빈칸이 종이에서도 정말 비었는지 사진에서 본다. 그 자리에 잉크가 전혀 없으면 묻지 않는다
  function blancos(m, cols) {
    const F = m.rows, C = cols.map((c) => c.c), q = (i, c) => { const x = F[i][c]; return x && x.qs && x.qs.length === 1 && !x.shared && !x.comun ? x.qs[0] : null; };
    F.forEach((f, i) => C.forEach((c, n) => {
      const x = f[c]; if (!x || x.text || !x.flags || x.flags.join() !== "empty") return;
      const k = C.slice().sort((a, b) => Math.abs(C.indexOf(a) - n) - Math.abs(C.indexOf(b) - n)).find((a) => a !== c && q(i, a) && F.some((_, j) => q(j, c) && q(j, a))); if (k === undefined) return;
      const J = F.map((_, j) => j).filter((j) => q(j, c) && q(j, k)).sort((a, b) => Math.abs(a - i) - Math.abs(b - i)).slice(0, 4), ancho = (s) => Math.hypot(s[1][0] - s[0][0], s[1][1] - s[0][1]);
      const j = J.sort((a, b) => ancho(q(b, c)) - ancho(q(a, c)))[0], de = q(j, k), a = q(i, k), dy = (a[0][1] + a[3][1] - de[0][1] - de[3][1]) / 2, z = recorte([q(j, c).map(([u, v]) => [u - dy * (q(j, c)[1][1] - q(j, c)[0][1]) / Math.max(1, q(j, c)[1][0] - q(j, c)[0][0]), v + dy])], 24);
      const w = z.width, h = z.height, D = z.getContext("2d").getImageData(0, 0, w, h).data, oscuro = (u, y) => { const o = (y * w + u) * 4; return u >= 0 && u < w && D[o] * .3 + D[o + 1] * .6 + D[o + 2] * .1 < 185; };
      const raya = (u) => { let v = 0; for (let y = 0; y < h; y++) if (oscuro(u - 1, y) || oscuro(u, y) || oscuro(u + 1, y)) v++; return v >= h * .95; }; // 위에서 아래까지 이어진 것은 글자가 아니라 표의 선이다
      let tinta = 0, n2 = 0; for (let u = 0; u < w; u++) { if ((u < w * .2 || u > w * .8) && (raya(u - 1) || raya(u) || raya(u + 1))) continue; for (let y = Math.round(h * .24); y < h * .76; y++) { n2++; if (oscuro(u, y)) tinta++; } } if (n2 > w * h * .3 && tinta / n2 < .004) x.flags = [];
    }));
  }
  // 조각마다 다른 종이 그늘을 고르게 편다. 글자의 진하기와 색은 그대로 두고 바탕만 같은 밝기로 맞춘다
  function limpia(c) {
    const x = c.getContext("2d"), w = c.width, h = c.height, D = x.getImageData(0, 0, w, h), d = D.data, n = Math.max(1, Math.min(24, Math.round(w / 28))), P = [];
    for (let i = 0; i < n; i++) { const v = [], a = Math.floor(i * w / n), b = Math.max(a + 1, Math.floor((i + 1) * w / n)); for (let y = 0; y < h; y += 2) for (let q = a; q < b; q += 2) { const o = (y * w + q) * 4; v.push(d[o] * .3 + d[o + 1] * .6 + d[o + 2] * .1); } v.sort((a, b) => a - b); P.push(v[Math.floor(v.length * .8)]); }
    if (Math.max(...P) < 95) return; const base = P.slice().sort((a, b) => a - b)[n >> 1];
    for (let q = 0; q < w; q++) { const u = Math.max(0, Math.min(n - 1, q * n / w - .5)), i = Math.floor(u), l = P[i] + ((P[i + 1] ?? P[i]) - P[i]) * (u - i), k = 247 / Math.max(l, base * .7, 60); for (let y = 0; y < h; y++) { const o = (y * w + q) * 4; d[o] *= k; d[o + 1] *= k; d[o + 2] *= k; } }
    // 조각 가장자리에 걸린 표의 선은 지운다. 위에서 아래까지(또는 옆으로 끝까지) 이어진 것만 선으로 본다
    const osc = (q, y) => { const o = (y * w + q) * 4; return d[o] * .3 + d[o + 1] * .6 + d[o + 2] * .1 < 190; }, borra = (q, y) => { const o = (y * w + q) * 4; d[o] = 251; d[o + 1] = 246; d[o + 2] = 234; }, mx = Math.min(w * .2, h * .6), my = h * .2;
    for (let q = 0; q < w; q++) if (q < mx || q > w - mx) { let v = 0; for (let y = 0; y < h; y++) if (osc(q, y) || (q && osc(q - 1, y)) || (q < w - 1 && osc(q + 1, y))) v++; if (v > h * .93) for (let y = 0; y < h; y++) borra(q, y); }
    for (let y = 0; y < h; y++) if (y < my || y > h - my) { let v = 0; for (let q = 0; q < w; q++) if (osc(q, y) || (y && osc(q, y - 1)) || (y < h - 1 && osc(q, y + 1))) v++; if (v > w * .8) for (let q = 0; q < w; q++) borra(q, y); }
    x.putImageData(D, 0, 0);
  }
  function verFoto(qs, foto) {
    const c = $("visor-lienzo"), f = foto || S.foto; c.width = f.width; c.height = f.height; const x = c.getContext("2d"); x.drawImage(f, 0, 0); $("visor").hidden = false; const caja = $("visor-caja");
    const w = qs ? Math.min(f.width, Math.max(caja.clientWidth * 2, 1300)) : caja.clientWidth; c.style.width = w + "px"; const k = w / f.width;
    if (qs) { x.strokeStyle = "#ff6f59"; x.lineWidth = 6; for (const q of qs) { x.beginPath(); q.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.closePath(); x.stroke(); } caja.scrollTo(qs[0][0][0] * k - 40, qs[0][0][1] * k - caja.clientHeight / 2); } else caja.scrollTo(0, 0);
    $("visor-cerrar").focus();
  }
  $("visor-cerrar").onclick = () => { $("visor").hidden = true; }; addEventListener("keydown", (e) => { if (e.key === "Escape") $("visor").hidden = true; });

  // 쉼표가 소수점인 서류("1.234,50")인지. 그런 서류에서 12.500은 만이천오백이다
  const deComa = (r) => (r.coma = r.coma ?? (() => { const v = r.cajas.flatMap((b) => b.text.match(/\d[\d.,]*\d/g) || []); return v.filter((x) => /\d,\d\d$/.test(x)).length > 1.5 * v.filter((x) => /\d\.\d\d$/.test(x)).length; })());
  const conComa = (x) => (/^-?\d{1,3}(\.\d{3})+$/.test(x) ? x.replace(/\./g, "") : x), fechaRara = (v) => /^\d{4,}-\d\d-\d\d$/.test(v) && !(+v.split("-")[0] >= 1990 && +v.split("-")[0] <= 2100);
  // 고친 숫자도 같은 열의 다른 숫자와 같은 모양으로 적는다: 소수 자리, 천 단위
  function comoOtros(v, otros, coma) {
    const n = XL.parseNumber(v), T = otros.filter((x) => /\d/.test(x) && x !== v); if (n && !n.pct && T.filter((x) => /%\s*$/.test(x)).length > T.length / 2) return v + "%"; if (!n || n.pct || !T.length) return v; const dec = T.every((x) => /[.,]\d\d$/.test(x)) ? 2 : 0, falta = (String(n.v).split(".")[1] || "").length, mil = T.some((x) => /\d[.,]\d{3}(?!\d)/.test(x));
    let [e, d] = Math.abs(n.v).toFixed(Math.max(dec, Math.min(falta, 6))).split("."); if (mil) e = e.replace(/\B(?=(\d{3})+$)/g, coma ? "." : ","); return (n.v < 0 ? "-" : "") + e + (d ? (coma ? "," : ".") + d : "");
  }
  function acomoda(r, c, filas) {
    if (c.type === "date") { for (const f of filas) { const x = f[c.c], d = x.text && !/^\d{4}-\d\d-\d\d$/.test(x.text) && TABLA.findDate(x.text, r.mem.dateOrder || "dmy"); if (d && d.iso) { x.text = d.iso; x.flags = []; x.seguro = true; } } return; }
    if (c.type !== "number") return; for (const f of filas) { const x = f[c.c], y = comoOtros(deComa(r) ? conComa(x.text) : x.text, filasDe(r).filter((g) => g !== f).map((g) => g[c.c].text), deComa(r)); const p = XL.parseNumber(y); if (p && x.text && !p.odd | deComa(r)) { x.text = y; x.num = p.v; } } revisa(r); }
  // 서류 한 장에 한 번 있는 돈("Pagado 1,580.75")은 첫 줄에만 적는다. 줄마다 되풀이하면 엑셀의 합계가 몇 배가 된다
  const UNA_VEZ = /pagad|\bpag[oó]\b|cobrad|\babon|anticipo|adelanto|\btotal\b|importe|\bmonto\b|saldo|propina|descuento|\benv[ií]o\b|flete|\bpaid\b|\bamount\b|\btip\b|지급|금액|합계|선금|잔액/i;
  function fijar(r, filas, c, texto, seguro) {
    if (filas.length === 1 && filasDe(r).length > 1 && c.type === "number" && filas[0][c.c].comun) for (const f of filasDe(r)) f[c.c].comun = false; // 아래에서 한 번에 적은 값도 줄마다 다르게 고칠 수 있다
    if (filas.length > 1 && filas.length === filasDe(r).length && c.type === "number" && !/^(?:price|qty|code)$/.test(TABLA.concept(c.name) || "") && !/\b(?:por|per|x|unit\w*|tarifa)\b|%/i.test(c.name) && UNA_VEZ.test(c.name) && filas.slice(1).every((f) => f[c.c].none || f[c.c].una || !f[c.c].text)) { if (texto && !filas[0][c.c].una) aviso(t("unaVez", { c: c.name }), 7000); for (const f of filas.slice(1)) Object.assign(f[c.c], { text: "", flags: [], una: true, num: undefined }); filas[0][c.c].una = true; filas = [filas[0]]; }
    for (const f of filas) { const x = f[c.c]; x.text = texto; x.flags = []; x.seguro = seguro; x.tocado = true; x.none = false; delete x.hint; if (c.type === "number" && texto && !XL.parseNumber(texto)) { x.flags.push("not_number"); x.seguro = false; } if (c.type === "date" && fechaRara(texto)) { x.flags.push("not_date"); x.seguro = false; } const p = c.type === "number" || c.type === "auto" ? XL.parseNumber(deComa(r) ? conComa(texto) : texto) : null; x.num = p ? p.v : undefined; }
    r.sumaVista = r.dupVista = false; revisa(r); for (const f of filas) if (f[c.c].flags && f[c.c].flags.includes("math")) f[c.c].seguro = false; // 방금 고친 칸 때문에 셈이 안 맞으면 그 칸에서 바로 알린다
    if (/^(hours|extra)$/.test(TABLA.concept(c.name) || "")) for (const f of filas) if (f[c.c].flags.includes("unusual")) f[c.c].seguro = false; guardarBorrador();
  }
  // 같은 물건을 지난번에 얼마에 샀는지. 참고로만 보여 주고 확인을 더 시키지 않는다
  const monedaDe = (r) => (r.mon = r.mon ?? ARCHIVO.moneda(r.cajas.map((c) => c.text)));
  // 화폐가 다른 계산서는 다른 엑셀에 둔다. 한 열에 달러와 케찰이 섞이면 합계가 틀린다
  const conMoneda = (r, tipo) => { const m = r.cols.some((c) => /^(price|amount)$/.test(TABLA.concept(c.name) || "")) ? monedaDe(r) : ""; return m && S.destinos.some((d) => d.propio && d.moneda && d.moneda !== m) ? (tipo || t("archivoNuevo")) + " " + { Q: "GTQ", $: "USD", "₩": "KRW", "€": "EUR" }[m] : tipo; };
  // 쓰던 엑셀의 "Moneda" 열은 서류의 화폐 표시로 채운다. 비워 두면 화폐별 합계 수식에서 빠진다
  function ponMoneda(m, desc, cajas) {
    const c = editables(desc).find((x) => /^(?:moneda|currency|divisa|통화|화폐)$/i.test(x.name.trim())), k = ARCHIVO.moneda(cajas.map((b) => b.text)); if (!c || !k || !m.rows.length || m.rows.some((f) => f[c.c]?.text)) return;
    const F = { Q: /^(?:q|gtq|quetzal(?:es)?)\.?$/i, $: /^(?:\$|us\$|usd|d[oó]lar(?:es)?)$/i, "₩": /^(?:₩|krw|원|won)$/i, "€": /^(?:€|eur|euros?)$/i }[k], v = (c.lex || []).find((x) => F.test(String(x).trim())) || { Q: "GTQ", $: "USD", "₩": "KRW", "€": "EUR" }[k]; for (const f of m.rows) f[c.c] = { text: String(v), flags: ["guess"], comun: true, none: false };
  }
  function precioAntes(r, f) { if (r.muestra || !S.docs.length) return null; const de = (k) => { const c = r.cols.find((x) => TABLA.concept(x.name) === k); return c && f[c.c]?.text || ""; }, fe = r.cols.find((x) => x.type === "date"), hoy = fe && f[fe.c]?.text; return ARCHIVO.antes(S.docs, de("desc"), ARCHIVO.numero(de("price")), /^\d{4}-/.test(hoy || "") ? hoy : "", monedaDe(r), ["style", "code", "size"].map((k) => TABLA.tight(de(k))).join("|")); }
  const textoAntes = (a) => t("antesP", { v: B.plata(a.p, a.d.moneda), f: [a.d.prov, fecha(a.dia)].filter(Boolean).join(", "), c: t(a.cambio > 0 ? "subioC" : "bajoC", { n: Math.abs(a.cambio) }) });
  function celda(r, c, filas, repinta, campo) {
    const x = filas[0][c.c], mal = duda(x), suave = mal && leve(x), abierta = campo || (mal && !suave) || !x.text, id = "c" + c.c + "-" + (filas.length > 1 ? "t" : filasDe(r).indexOf(filas[0])), largo = String(x.text).length > (c.type === "number" ? 14 : 12);
    const inp = el("input", { id, type: c.type === "date" && (!x.text || /^\d{4}-\d\d-\d\d$/.test(x.text)) ? "date" : "text", value: x.text, min: "1990-01-01", max: "2100-12-31", inputMode: c.type === "number" ? "decimal" : "text", autocomplete: "off", enterKeyHint: "done", oninput: () => { fijar(r, filas, c, inp.value.trim(), true); cuentaPie(r); }, onfocus: () => { inp._antes = inp._antes || filas.map((g) => ({ ...g[c.c], flags: [...(g[c.c].flags || [])] })); }, onchange: () => { const A = inp._antes, de = A && A[0].text; if (A && de !== inp.value.trim()) { inp._antes = null; r.pasos.push({ q: "celda", c: c.c, i: filas.map((g) => filasDe(r).indexOf(g)), x: A }); if (r.pasos.length > 60) r.pasos.shift(); acomoda(r, c, filas); if (de) aviso(t("cambioDe", { c: c.name, v: c.type === "date" ? fecha(de) : de }), 6000, [t("deshacer"), () => S.r === r && $("tabla") && deshacer(r)]); pintaDeshacer(r); } setTimeout(() => S.r === r && $("lista") && repinta(), 250); }, onkeydown: (e) => { if (e.key === "Enter") inp.blur(); } });
    // 결제 방법, 종류처럼 쓰던 엑셀에 몇 가지 값만 되풀이되는 칸은 그 값을 골라 넣게 한다
    const suele = campo && c.type === "text" && !/^(?:desc|docno|code|note|po)$/.test(TABLA.concept(c.name) || "") && c.lex && c.lex.length && c.lex.length <= 8 && c.lex.every((v) => String(v).length < 26) ? el("span", { class: "fichas suele" }, c.lex.map((v) => el("button", { textContent: String(v), "aria-pressed": String(x.text === String(v)), onclick: (e) => { inp.value = String(v); fijar(r, filas, c, String(v), true); for (const b of e.currentTarget.parentNode.children) b.setAttribute("aria-pressed", String(b === e.currentTarget)); if (filas.length === filasDe(r).length) filas.forEach((f) => { f[c.c].comun = true; }); guardarBorrador(); cuentaPie(r); } }))) : null;
    const ver = abierta ? null : el("button", { class: "valor", id: id + "v", textContent: c.type === "date" ? fecha(x.text) : x.text, "aria-label": c.name + ": " + x.text, onclick: () => { ver.replaceWith(inp); inp.focus(); inp.select && inp.type === "text" && inp.select(); } });
    const f = (x.flags || [])[0], fichas = [];
    if (mal) {
      const pon = (v, extra) => () => { extra && extra(); fijar(r, filas, c, v, true); repinta(); };
      if (x.flags.includes("date_order") && /^\d{4}-/.test(x.text)) { const [y, m, d] = x.text.split("-"), otra = `${y}-${d}-${m}`; fichas.push(el("button", { textContent: fecha(x.text), onclick: pon(x.text, () => (r.mem.dateOrder = r.mem.dateOrder || "dmy")) }), el("button", { textContent: fecha(otra), onclick: pon(otra, () => (r.mem.dateOrder = r.mem.dateOrder === "mdy" ? "dmy" : "mdy")) })); }
      else { if (x.hint !== undefined && x.hint !== x.text) fichas.push(el("button", { textContent: x.hint, onclick: pon(x.hint) })); if (!suave) fichas.push(el("button", { class: "si", textContent: t(x.text ? "esta" : "vacia"), onclick: () => { for (const g of filas) { g[c.c].seguro = true; if (g[c.c].flags.includes("math")) for (const k of r.cols) { const y = g[k.c]; if (y.flags && y.flags.length && y.flags.every((q) => q === "math")) y.seguro = true; } } guardarBorrador(); repinta(); } }));
        const J = filas.length > 1 || suave ? [] : filasDe(r).filter((g) => seria(g[c.c]) && g[c.c].text && !g[c.c].flags.includes("math")); if (J.length > 2 && J[J.length - 1] === filas[0]) fichas.push(el("button", { class: "todas", textContent: t("estanBien", { n: J.length, c: c.name }), onclick: () => { for (const g of J) g[c.c].seguro = true; r.pasos.push({ q: "vacias", L: J.map((g) => [filasDe(r).indexOf(g), c.c]) }); guardarBorrador(); pintaTodo(r); siguiente(r); } })); }
    }
    const a = filas.length === 1 && TABLA.concept(c.name) === "price" ? precioAntes(r, filas[0]) : null;
    return el("div", { class: "celda" + (mal && !suave ? " duda" : "") + (largo || a ? " larga" : ""), "data-duda": mal && !suave ? "1" : undefined }, el("label", { htmlFor: id, textContent: c.name }), x.qs && x.qs.length ? el("button", { class: "recorte", "aria-label": t("verFoto") + ": " + c.name, onclick: () => verFoto(x.qs) }, recorte(x.qs)) : null, abierta ? (mal && x.flags.includes("date_order") && x.text ? null : inp) : ver, abierta && inp.type === "date" && /^\d{4}-/.test(x.text) && !x.flags.includes("date_order") ? el("span", { class: "antes", textContent: fecha(x.text) }) : null, mal ? (suave ? el("span", { class: "por", textContent: t("f_" + f) }) : rayar(el("span", { class: "por raya", textContent: t("f_" + f, { v: x.junto || "" }) + (f === "math" && x.cuenta ? ": " + x.cuenta : "") }))) : null, a ? el("span", { class: "antes" + (a.cambio > 0 ? " sube" : ""), textContent: textoAntes(a) }) : null, suele, fichas.length ? el("div", { class: "fichas" }, fichas) : null);
  }
  const colsFila = (r) => r.cols.filter((c) => !esComun(r, c) && !esVacia(r, c)), dudasFila = (r, i) => colsFila(r).filter((c) => seria(filasDe(r)[i][c.c]));
  // 카드로 크게 보여 줄 줄: 의심 칸이 남은 줄과 사람이 고치려고 연 줄. 나머지는 아래 표에 모인다
  const enTarjeta = (r, i) => r.abierta === i || dudasFila(r, i).length > 0 || filaVacia(r, i);
  const chica = (x, c) => [x.qs && x.qs.length ? recorte(x.qs, innerWidth < 900 ? 25 : 28) : el("i", { class: "hueco" }), el("span", { class: c.type !== "number" && c.type !== "date" && x.text.length > 22 ? "largo" : null, textContent: c.type === "date" && x.text ? fecha(x.text) : x.text })];
  const abrirFila = (r, i, c) => { const antes = r.abierta; r.abierta = i; if (S.marcar) S.marcar(i); pintaFilas(r); cuentaPie(r); const f = $("fila-" + i); if (antes === i) return; f.scrollIntoView({ block: "center" }); const x = c && $("c" + c.c + "-" + i); if (x) { x.focus({ preventScroll: true }); x.type === "text" && x.select(); } };
  // 의심되는 칸이 있는 줄은 그 칸만 크게 보여 준다. 사람이 누른 줄은 모든 칸을 바로 고칠 수 있게 연다
  function tarjetaFila(r, i) {
    const f = filasDe(r)[i], cols = colsFila(r), D = dudasFila(r, i), toda = r.abierta === i || !D.length, otras = r.abierta === i && filasDe(r).length > 1 ? r.cols.filter((c) => esVacia(r, c) || filasDe(r).every((g) => g[c.c].comun && !g[c.c].qs) && c.type === "number") : [], ver = toda ? cols.concat(otras.length < 9 ? otras : []) : D, resto = toda ? [] : cols.filter((c) => !D.includes(c));
    const rep = () => { const a = document.activeElement, otra = a && a.tagName === "INPUT" && $("lista").contains(a), sale = !enTarjeta(r, i); if (!otra) pintaFilas(r); else if (!sale && !$("fila-" + i)?.contains(a)) $("fila-" + i).replaceWith(tarjetaFila(r, i)); pintaAvisos(r); cuentaPie(r); if (sale && !otra) { recien($("fila-" + i)); siguiente(r, i); } };
    return el("article", { class: "fila" + (toda ? " abierta" : ""), id: "fila-" + i }, el("b", { class: "nf", "aria-label": t("fila", { n: i + 1 }), textContent: i + 1 }), el("div", { class: "celdas" }, ver.map((c) => celda(r, c, [f], rep, toda))), resto.length ? el("button", { class: "tira", "aria-label": t("cambiarFila", { n: i + 1 }), onclick: () => abrirFila(r, i) }, resto.filter((c) => f[c.c].text).map((c) => el("span", {}, chica(f[c.c], c)))) : "",
      toda ? el("div", { class: "fin" }, el("button", { class: "ok", disabled: D.length > 0 && r.abierta !== i, onclick: () => { r.abierta = null; pintaFilas(r); recien($("fila-" + i)); cuentaPie(r); if (D.length) siguiente(r, i - 1); } }, icono("si"), t("hecho")), el("button", { class: "plano fuera", textContent: t("borrar"), onclick: () => quitarFila(r, i) })) : null);
  }
  // 또렷한 줄은 엑셀처럼 한 표에 모은다. 칸마다 위에는 사진에서 오린 글자, 아래에는 엑셀에 들어갈 값
  function tablaFilas(r) {
    const I = filasDe(r).map((_, i) => i).filter((i) => !enTarjeta(r, i)), cols = colsFila(r); if (!I.length || !cols.length) return el("div", { id: "tabla" });
    // 단위가 섞인 수량(10 rollos, 5 cajas)은 더하지 않는다. 열이 많으면 이름 열을 옆에 붙잡아 둔다
    const uni = cols.find((c) => /^(?:unidad(?: de medida)?|u\.?\s?\/?m\.?|unit|uom|단위)$/i.test(c.name.trim())), mezcla = uni && new Set(filasDe(r).map((f) => TABLA.tight(f[uni.c].text))).size > 1;
    const fija = cols.length < 4 ? null : cols.find((c) => TABLA.concept(c.name) === "desc" && c.type !== "number") || cols.find((c) => c.type !== "number" && c.type !== "date" && filasDe(r).filter((f) => /\p{L}{3}/u.test(f[c.c].text)).length > filasDe(r).length * .6), clase = (c) => [c.type === "number" && "n", c === fija && "fija"].filter(Boolean).join(" ");
    const suma = (c) => { const v = filasDe(r).map((f) => ARCHIVO.numero(f[c.c].text)); return c.type === "number" && filasDe(r).length > 2 && !(mezcla && TABLA.concept(c.name) === "qty") && (/^(qty|amount|cartons|weight|hours|extra|tax|debit|credit)$/.test(TABLA.concept(c.name) || "") || (r.m.totals || []).some((x) => x.c === c.c)) && v.every((x) => x !== null) ? Math.round(v.reduce((a, b) => a + b, 0) * 100) / 100 : null; }, sumas = cols.map(suma);
    return el("div", { id: "tabla" }, el("div", { class: "marco" }, el("div", { class: "rejilla", tabIndex: 0, role: "region", "aria-label": t("columnas") }, el("table", {}, el("thead", {}, el("tr", {}, el("th", {}), cols.map((c) => el("th", { class: clase(c), textContent: c.name })))), el("tbody", {}, I.flatMap((i) => { const f = filasDe(r)[i], p = cols.find((c) => TABLA.concept(c.name) === "price"), a = p && precioAntes(r, f); return [
      el("tr", { id: "fila-" + i, onclick: (e) => abrirFila(r, i, cols[e.target.closest("td")?.cellIndex - 1]) }, el("th", {}, el("button", { "aria-label": t("cambiarFila", { n: i + 1 }), title: t("cambiarFila", { n: i + 1 }) }, String(i + 1))), cols.map((c) => el("td", { class: clase(c) }, chica(f[c.c], c)))),
      a ? el("tr", { class: "aviso" }, el("th", {}), el("td", { colSpan: cols.length }, el("span", { class: "antes" + (a.cambio > 0 ? " sube" : ""), textContent: textoAntes(a) }))) : null]; }).filter(Boolean)),
      sumas.some((x) => x !== null) ? el("tfoot", {}, el("tr", {}, el("th", { textContent: "Σ", "aria-label": t("suma") }), cols.map((c, k) => el("td", { class: "n" + (c === fija ? " fija" : ""), textContent: sumas[k] === null ? "" : sumas[k].toLocaleString(deComa(r) ? "de-DE" : "en-US", { minimumFractionDigits: filasDe(r).some((f) => /[.,]\d\d$/.test(f[c.c].text)) ? 2 : 0, maximumFractionDigits: 4 }) })))) : null))), el("p", { class: "ayuda", textContent: t("tocaCorrige") }));
  }
  const listaFilas = (r) => el("div", { class: "filas", id: "lista" }, filasDe(r).map((f, i) => (enTarjeta(r, i) ? tarjetaFila(r, i) : null)).filter(Boolean));
  function pintaFilas(r) { const x = $("tabla").querySelector(".rejilla")?.scrollLeft || 0; $("lista").replaceWith(listaFilas(r)); $("tabla").replaceWith(tablaFilas(r)); const q = $("tabla").querySelector(".rejilla"); if (q) q.scrollLeft = x; sombra(); }
  // 오른쪽에 열이 더 있으면 가장자리에 그림자를 드리운다
  const sombra = () => { const q = $("tabla")?.querySelector(".rejilla"); if (!q) return; const f = () => { const mas = q.scrollWidth - q.clientWidth - q.scrollLeft > 6; $("tabla")?.classList.toggle("mas", mas); if (S.r && !S.r.mirada && q.clientWidth && S.r.lado !== !mas && !(S.r.lado && mas && q.scrollLeft)) { S.r.lado = !mas; vio(S.r); } }; q.onscroll = f; f(); };
  // 끝까지 내려 보았고 오른쪽 열까지 보았으면 비교한 것이다
  addEventListener("resize", () => { if (S.r && $("tabla")) { S.r.lado = undefined; sombra(); } });
  const vio = (r) => { r.mirada = !!r.abajo && r.lado !== false; if ($("b-guardar")) cuentaPie(r); };
  const recien = (e) => { e && e.classList.add("recien"); try { navigator.vibrate && navigator.vibrate(12); } catch { /* 진동이 없는 기기 */ } };
  const ira = (e, b) => e && e.scrollIntoView({ block: b, behavior: quieto() ? "auto" : "smooth" });
  // 다음에 볼 곳: 물어볼 것, 의심되는 줄, 마지막으로 표 전체
  function siguiente(r, i = -1) {
    const L = filasMal(r), k = L.find((x) => x > i) ?? L[0], nota = $("lugar") || [...vista.querySelectorAll(".nota")].find((x) => x.querySelector(".fichas")); if (dudasComun(r).length) return ira($("comun"), "center"); if (nota && i < 0) { const c = nota.getBoundingClientRect(); nota.classList.remove("mire"); void nota.offsetWidth; nota.classList.add("mire"); if (c.top > 50 && c.bottom < innerHeight - 70) return aviso(t("elijaUna"), 4000); return ira(nota, "center"); } if (k !== undefined) return ira($("fila-" + k), "center"); if (nota) return ira(nota, "center"); ira($("tabla"), "start");
  }
  function quitarFila(r, i) { if (r.m.rows.length < 2) return aviso(t("unica"), 6000); if (Date.now() - (r.quito || 0) < 600) return; r.quito = Date.now(); r.abierta = null; const [f] = r.m.rows.splice(i, 1), [o] = r.original.splice(i, 1); r.pasos.push({ q: "fila", i, f, o }); r.sumaVista = false; revisa(r); guardarBorrador(); pintaTodo(r); aviso(t("filaFuera", { n: i + 1 }), 7000, [t("deshacer"), () => S.r === r && $("tabla") && deshacer(r)]); }
  // 고친 칸, 뺀 줄, 더한 줄, 바꾼 열을 한 일의 거꾸로 하나씩 되돌린다
  function deshacer(r) {
    const p = r.pasos.pop(); if (!p) return; quitaAviso(); r.abierta = null; r.sumaVista = false;
    if (p.q === "todo") { r.m = p.m; r.desc = p.desc; r.mem = p.mem; r.original = p.original; r.cols = editables(r.desc); r.fueraVista = p.fueraVista; r.visto = p.visto; r.lugares = r.mas = null; } else if (p.q === "fila") { r.m.rows.splice(p.i, 0, p.f); r.original.splice(p.i, 0, p.o); } else if (p.q === "nueva") { r.m.rows.splice(p.i, 1); r.original.splice(p.i, 1); } else if (p.q === "vacias") { for (const [i, c] of p.L) if (r.m.rows[i]) r.m.rows[i][c].seguro = false; } else p.i.forEach((i, k) => { if (r.m.rows[i]) r.m.rows[i][p.c] = p.x[k]; });
    revisa(r); guardarBorrador(); pintaTodo(r);
  }
  const foto0 = (r) => ({ q: "todo", m: r.m, desc: { ...r.desc, columns: r.desc.columns.slice() }, mem: JSON.parse(JSON.stringify(r.mem || {})), original: r.original, fueraVista: r.fueraVista, visto: r.visto });
  const botonDeshacer = (r) => el("button", { id: "b-deshacer", class: "plano", textContent: t("deshacer"), hidden: !r.pasos.length, onclick: () => deshacer(r) }), pintaDeshacer = (r) => { const b = $("b-deshacer"); if (b) b.hidden = !r.pasos.length; };
  // 표 밖에 적힌 할인이나 보증금을 줄로 더한다
  function agregarCargos(r, L) { const base = filasDe(r)[0]; for (const x of L) { const o = CUADRE.filaCargo(r, x); if (!o) continue; const f = {}; for (const c of r.cols) { const y = base[c.c]; f[c.c] = o[c.c] !== undefined ? { text: o[c.c], flags: [], tocado: true, seguro: true } : y && (y.shared || y.comun) && c.type !== "number" ? { ...y } : { text: "", flags: [], none: true }; if (c.type === "number" && f[c.c].text) { const x = f[c.c], n = XL.parseNumber(x.text); x.num = n ? n.v : undefined; x.text = comoOtros(x.text, filasDe(r).map((g) => g[c.c].text), deComa(r)); } } r.pasos.push({ q: "nueva", i: r.m.rows.length }); r.m.rows.push(f); r.original.push({}); } revisa(r); guardarBorrador(); pintaTodo(r); recien($("fila-" + (r.m.rows.length - 1))); }
  function agregarFila(r) { const base = filasDe(r)[0], f = {}; for (const c of r.cols) { const x = base && base[c.c]; f[c.c] = x && (x.shared || x.comun) && c.type !== "number" ? { ...x } : { text: "", flags: [], none: x ? x.none : false }; } r.pasos.push({ q: "nueva", i: r.m.rows.length }); r.m.rows.push(f); r.original.push({}); r.abierta = r.m.rows.length - 1; guardarBorrador(); pintaTodo(r); $("fila-" + r.abierta).scrollIntoView({ block: "center" }); }
  function tarjetaComun(r) {
    const cols = r.cols.filter((c) => esComun(r, c)); if (!cols.length) return null; const filas = filasDe(r);
    return el("article", { class: "comun", id: "comun", "aria-label": t("comun") }, el("div", { class: "celdas" }, cols.map((c) => celda(r, c, filas, () => { pintaComun(r); pintaAvisos(r); const antes = $("comun").contains(document.activeElement); cuentaPie(r); if (!dudasComun(r).length && !antes && faltan(r)) siguiente(r); }))));
  }
  const pintaComun = (r) => $("comun")?.replaceWith(tarjetaComun(r));
  function avisos(r) {
    const caja = el("div", { id: "avisos", class: "filas" }), nom = (c) => r.cols.find((k) => k.c === c)?.name || "";
    // 합계가 맞아도 열이 빠질 수 있다. 표 안에 있는데 옮기지 못한 글자는 사진 조각으로 보여 준다
    const F = r.muestra ? [] : r.m.fuera || []; if (F.length) { const vistos = F.filter((x, i) => F.findIndex((y) => y.text === x.text) === i).slice(0, 6); caja.append(el("div", { class: "nota", id: "fuera" }, el("b", { textContent: r.m.titulos?.length ? t("faltanCols", { l: r.m.titulos.join(", ") }) : t("fuera", { n: F.length }) }), r.m.titulos?.length || !S.foto ? null : el("div", { class: "trozos" }, vistos.map((x) => { const c = recorte([x.q], 26); c.setAttribute("role", "img"); c.setAttribute("aria-label", x.text); return c; })), r.m.faltaCol && !r.fueraVista ? el("div", { class: "fichas" }, r.m.cuadro ? el("button", { id: "b-cuadro", class: "si", textContent: t("traerCols"), onclick: () => { r.pasos.push(foto0(r)); r.mem = { ...r.mem, cuadro: true }; if (r.desc.nuevo) r.desc = TABLA.nuevo(r.cajas, t("columnaN"), r.mem); rehacer(r); } }) : null, el("button", { id: "b-fuera", class: r.m.cuadro ? "" : "si", textContent: t("fueraNo"), onclick: () => { r.fueraVista = true; pintaAvisos(r); cuentaPie(r); } })) : null)); }
    if (!r.muestra && r.m.vacias?.length) { const V = r.m.vacias.filter((n) => { const c = r.cols.find((x) => TABLA.labelScore(n, x, {}) >= .8); return !c || filasDe(r).every((f) => !f[c.c].text); }); if (V.length) caja.append(el("p", { class: "nota", id: "vacias", textContent: t("colVacia", { l: V.join(", ") }) })); }
    if (r.m.otraTabla && !r.otraVista && !r.muestra) caja.append(el("div", { class: "nota", id: "otratabla" }, el("b", { textContent: t("otraTabla", { l: r.m.otraTabla.join(", ") }) }), el("div", { class: "fichas" }, el("button", { textContent: t("verFoto"), onclick: () => verFoto() }), el("button", { id: "b-otratabla", class: "si", textContent: t("entendido"), onclick: () => { r.otraVista = true; guardarBorrador(); pintaAvisos(r); cuentaPie(r); } }))));
    const fm = formulaMal(r); if (fm) caja.append(el("div", { class: "nota", id: "formula" }, el("b", { textContent: t("formulaNo", { c: fm.c, n: fm.n, s: String(fm.s), v: fm.v }) }), el("div", { class: "fichas" }, el("button", { id: "b-formula", class: "si", textContent: t("sumaVi"), onclick: () => { r.formulaVista = true; guardarBorrador(); pintaAvisos(r); cuentaPie(r); } }))));
    const vf = vacioFx(r); if (vf) caja.append(el("div", { class: "nota", id: "vaciofx" }, el("b", { textContent: t("vacioFx", vf) }), el("div", { class: "fichas" }, el("button", { id: "b-vaciofx", class: "si", textContent: t("sumaVi"), onclick: () => { r.vacioVisto = true; guardarBorrador(); pintaAvisos(r); cuentaPie(r); } }))));
    const n1 = r.m.failed ? 0 : filasDe(r).filter((f) => Object.values(f).some((x) => x.ok)).length; if (n1 > 1 && !(r.m.sums || []).some((s) => s.ok && s.doc)) caja.append(el("p", { class: "cuadra" }, icono("si"), t("cuentasOk", { n: n1 })));
    const bien = (r.m.sums || []).filter((s) => s.ok && s.doc), q = cuadre(r), M = (v) => B.plata(v, monedaDe(r));
    if (q.estado === "faltan") { const L = q.cargos.map((x) => x.n + " " + M(x.v)).join(", "), puede = q.cargos.every((x) => CUADRE.filaCargo(r, x)), visto = r.cargoVisto === q.t; caja.append(el("div", { class: "nota", id: "cargos" }, el("b", { textContent: t("cargos", { l: L, s: M(q.s), v: M(q.t) }) }), visto ? null : el("div", { class: "fichas" }, puede ? el("button", { id: "b-cargos", class: "si", textContent: t("cargosSi", { n: q.cargos.length }), onclick: () => agregarCargos(r, q.cargos) }) : null, el("button", { id: "b-sincargos", class: puede ? "" : "si", textContent: t("cargosNo"), onclick: () => { r.cargoVisto = q.t; guardarBorrador(); pintaAvisos(r); cuentaPie(r); if (faltan(r)) siguiente(r); } })))); }
    else if (q.estado === "no" && !faltaFx(r)) caja.append(el("div", { class: "nota", id: "cuadre" }, el("b", { textContent: t(q.f ? "cuadreEx" : "sumaMal", { c: q.nombre, s: M(q.s), v: M(q.t) }) }), r.cuadreVisto === q.s ? null : el("div", { class: "fichas" }, el("button", { id: "b-cuadre", class: "si", textContent: t("sumaVi"), onclick: () => { r.cuadreVisto = q.s; guardarBorrador(); pintaAvisos(r); cuentaPie(r); } }))));
    else if (q.estado === "ok" && !bien.length) caja.append(el("p", { class: "cuadra" }, icono("si"), t(q.f ? "sumaOkEx" : "sumaOk", { c: q.nombre, t: "", v: M(q.t) })));
    const V = vaciasJuntas(r); if (V.length) caja.append(el("div", { class: "nota", id: "blancas" }, el("b", { textContent: t("blancas", { n: V.length }) }), el("div", { class: "fichas" }, el("button", { id: "b-blancas", class: "si", textContent: t("blancasSi"), onclick: () => { const L = []; filasDe(r).forEach((f, i) => { for (const c of r.cols) if (V.includes(f[c.c])) { f[c.c].seguro = true; L.push([i, c.c]); } }); r.pasos.push({ q: "vacias", L }); guardarBorrador(); pintaTodo(r); } }))));
    if (bien.length > 2) caja.append(el("p", { class: "cuadra" }, icono("si"), t("sumasOk", { n: bien.length })));
    { const c = sinMonto(r); if (c) caja.append(el("div", { class: "nota", id: "monto" }, el("b", { textContent: t(c.para ? "sinDatoFx" : "sinMonto", { c: c.name, f: c.para }) }), el("div", { class: "fichas" }, el("button", { id: "b-monto", class: "si", textContent: t("escribirlo"), onclick: () => { const d = $("faltantes"); if (!d) return; d.open = true; const x = $("c" + c.c + "-" + (filasDe(r).length > 1 ? "t" : 0)); ira(x || d, "center"); x && x.focus({ preventScroll: true }); } }), el("button", { id: "b-sinmonto", textContent: t("dejarVacio"), onclick: () => { r.montoVisto = true; guardarBorrador(); pintaAvisos(r); cuentaPie(r); if (faltan(r)) siguiente(r); } })))); }
    for (const s of sumasDe(r)) if (s.ok) s.doc && bien.length < 3 && caja.append(el("p", { class: s.sub ? "nota" : "cuadra", id: s.sub ? "subtotal" : null }, s.sub ? null : icono("si"), t(s.sub ? "sumaSub" : "sumaOk", { c: nom(s.c), t: s.sub ? num(s.sub) : "", v: s.doc.toLocaleString(S.lang === "es" ? "es-GT" : S.lang, { minimumFractionDigits: Number.isInteger(s.doc) ? 0 : 2, maximumFractionDigits: 2 }) }))); else if (s.sum !== null) caja.append(el("div", { class: "nota" }, el("b", { textContent: t(s.doc === null ? "sumaNo" : "sumaMal", { c: nom(s.c), s: num2(s.sum, s.doc), v: num2(s.doc, s.sum) }) }), r.sumaVista ? null : el("div", { class: "fichas" }, el("button", { class: "si", textContent: t("sumaVi"), onclick: () => { r.sumaVista = true; pintaAvisos(r); cuentaPie(r); } }))));
    if (r.m.porCaja) caja.append(el("div", { class: "nota", id: "por-caja" }, el("b", { textContent: t("porCaja") }), el("div", { class: "fichas" }, [[false, "porCajaTotal"], [true, "porCajaUna"]].map(([v, k]) => el("button", { class: (r.mem.porCaja ?? null) === v ? "si" : "", "aria-pressed": String((r.mem.porCaja ?? null) === v), textContent: t(k), onclick: () => { r.mem.porCaja = v; rehacer(r); } })))));
    const d = duplicado(r), y = yaGuardado(r); if ((d || y) && r.dupVista) caja.append(el("p", { class: "nota bien", textContent: t("dupSi") })); else if (d || y) caja.append(el("div", { class: "nota" }, el("b", { textContent: d ? t("dup", { v: d }) : y.docno && y.prov ? t("dup2", { v: y.docno, f: fecha(ARCHIVO.dia(y)) }) : t("dup3", { f: y.nombre }) }), r.dupVista ? null : el("div", { class: "fichas" }, el("button", { class: "si", textContent: t("dupVi"), onclick: () => { r.dupVista = true; pintaAvisos(r); cuentaPie(r); } }), el("button", { id: "b-nodup", textContent: t("dupNo"), onclick: () => { S.r = null; S.borrador = null; clearTimeout(borradorT); G.quitar("borrador"); if (S.cola.length) sigueCola(S.cola.shift()); else inicio(); } }))));
    return caja;
  }
  const pintaAvisos = (r) => $("avisos")?.replaceWith(avisos(r));
  // 표 끝까지 한 번은 눈에 들어와야 저장 버튼이 된다
  const fondo = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting && S.r && $("fondo") === e.target) { fondo.disconnect(); S.r.abajo = true; vio(S.r); } }, { rootMargin: "0px 0px -70px" });
  // 끝으로 건너뛰지 않고 한 화면씩 내려간다. 모든 줄이 눈앞을 지나가야 한다
  const bajaUno = () => scrollBy({ top: Math.max(160, innerHeight - 56 - $("pie").offsetHeight - 110), behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  const alLado = () => { const q = $("tabla")?.querySelector(".rejilla"); if (!q) return; ira($("tabla"), $("tabla").offsetHeight < innerHeight * .6 ? "center" : "start"); q.scrollBy({ left: Math.max(100, q.clientWidth - 50 - (q.querySelector("thead .fija")?.offsetWidth || 0) - 70), behavior: quieto() ? "auto" : "smooth" }); };
  function cuentaPie(r) {
    const n = faltan(r), k = filasDe(r).length; let b = $("b-guardar"); if (!b) { b = el("button", { id: "b-guardar", class: "gran" }); pieCon(b); }
    const antes = b.dataset.paso; // 다른 말이 적혀 있던 자리가 저장 버튼으로 바뀌는 순간에 누른 것은 저장이 아니다
    b.onclick = () => (faltan(r) ? siguiente(r) : !r.mirada ? (r.abajo ? alLado() : bajaUno()) : guardar(r)); b.dataset.paso = n ? "duda" : r.mirada ? "listo" : "mirar"; if (b.dataset.paso !== "listo") r.pausa = 0; else if (antes && antes !== "listo") { r.pausa = Date.now() + 700; setTimeout(() => { if (S.r === r && $("b-guardar")) cuentaPie(r); }, 720); } b.disabled = !k || Date.now() < (r.pausa || 0); b.textContent = n ? t("quedan", { n }) : t(r.mirada ? "guardarN" : r.abajo ? "verLado" : "compararN", { n: k });
  }
  // 서류에는 있는데 쓰던 엑셀에는 자리가 없는 값. 답을 들어야 저장한다. 한 번 "없이 계속"을 고르면 그 엑셀에서는 다시 묻지 않는다
  // 엑셀이 수식으로 계산하는 열("Total" = 수량 x 단가)은 빠진 열이 아니다
  const conFormula = (r, h) => r.desc.columns.some((c) => c.type === "formula" && TABLA.labelScore(h.label, c, {}) >= .8) || calculada(r, h.sample || []);
  // 제목이 달라도 값이 모두 엑셀의 셈과 같으면("Son" = 수량 x 단가) 엑셀이 채우는 열이다
  function calculada(r, L) { const v = L.map((x) => ARCHIVO.numero(x)); if (!r.modelo || !v.length || v.some((x) => x === null)) return false; r.calc = r.calc || CUADRE.formulas(r).filter((f) => f.v.every((x) => x !== null)); return r.calc.some((f) => v.every((x) => f.v.some((y) => Math.abs(x - y) < .011))); }
  function sinLugar(r) {
    if (!r.destino || r.desc.nuevo || r.m.unida) return []; if (r.lugares) return r.lugares; const puesto = (x) => !!(r.mem.aliases && r.mem.aliases[TABLA.tight(x)]); const L = r.m.header.filter((h) => !h.col && !conFormula(r, h) && h.label && TABLA.concept(h.label) !== "seq" && (h.sample || []).length && /\p{L}/u.test(h.label)).map((h) => h.label);
    if (!r.cols.some((c) => c.type === "date" || TABLA.concept(c.name) === "date") && r.cajas.some((c) => TABLA.findDate(c.text))) L.push(t("fechaDoc"));
    // 제목 줄이 없는 영수증이나 "이름: 값" 서류도 자리가 없는 값을 말해 준다. 조용히 빠지면 안 된다
    try {
      const n = TABLA.nuevo(r.cajas, t("columnaN")), m = TABLA.map(r.cajas, n, r.mem); for (const c of n.columns) {
        const v = m.rows.map((f) => f[c.c]?.text || ""), k = TABLA.concept(c.name) || ""; if (!v.some(Boolean) || calculada(r, v.filter(Boolean)) || c.name.startsWith(t("columnaN") + " ") || (r.m.table ? !/^(qty|price|amount|desc|hours|name)$/.test(k) : /^(party|date)$/.test(k)) || L.some((x) => TABLA.labelScore(x, c, {}) >= .7)) continue;
        if (r.desc.columns.some((x) => TABLA.labelScore(c.name, x, {}) >= .7) || r.cols.some((x) => v.every((y, i) => !y || TABLA.tight(r.m.rows[i]?.[x.c]?.text || "") === TABLA.tight(x.type === "date" ? TABLA.findDate(y, r.mem.dateOrder || "dmy")?.iso || y : y)))) continue; L.push(c.name);
      }
    } catch { /* 새 표로 읽지 못하면 위의 목록만 묻는다 */ }
    return (r.lugares = [...new Set(L)].filter((x) => !puesto(x)));
  }
  const preguntaLugar = (r) => (r.visto || r.mejor ? [] : sinLugar(r).filter((x) => !(r.mem.sin || []).includes(x)));
  // 빠진 열을 쓰던 엑셀의 표 오른쪽에 더한다. 실제 파일은 저장할 때 바뀐다
  function ponerColumnas(r, L) {
    const nuevo = TABLA.nuevo(r.cajas, t("columnaN")), c0 = XL.libre(XL.open(r.destino.bytes), r.destino.hoja, r.desc.headerRow) + r.desc.columns.filter((c) => c.nueva).length, de = (n) => { const c = n === t("fechaDoc") ? { type: "date" } : nuevo.columns.find((c) => TABLA.tight(c.name) === TABLA.tight(n)); return { type: c?.type || (/venc|fecha|\bdue\b|entrega|만기|날짜|일자/i.test(n) ? "date" : "auto"), ...(c?.pct ? { pct: true } : {}) }; }; r.desc.columns.push(...L.map((name, i) => ({ c: c0 + i, name, ...de(name), nueva: true }))); rehacer(r);
  }
  function mapa(r) {
    const filas = r.m.header.filter((h) => h.label || h.sample.length), sobra = r.desc.nuevo ? [] : filas.filter((h) => !h.col && !conFormula(r, h) && !(TABLA.concept(h.label) === "seq" && r.desc.columns.some((c) => c.seq))).map((h) => h.label || h.sample[0]);
    const cambiar = (h, v) => { const mem = r.mem; mem.aliases = mem.aliases || {}; const k = TABLA.tight(h.label), col = r.cols.find((c) => c.c === +v); for (const a of Object.keys(mem.aliases)) if (col && mem.aliases[a] === col.name) delete mem.aliases[a]; mem.aliases[k] = col ? col.name : null; for (const o of filas) if (o !== h && col && o.col === col.c) mem.aliases[TABLA.tight(o.label)] = null; mem.quietos = filas.filter((o) => o !== h && !o.col && o.label).map((o) => TABLA.tight(o.label)); rehacer(r); }; // 사람이 고른 열만 바뀌고, 남은 열을 앱이 다시 짝짓지 않는다
    return el("details", { id: "mapa" }, el("summary", { textContent: t("mapa") + (sobra.length ? ". " + t("sobra", { l: sobra.join(", ") }) : "") }), el("div", { class: "filas" }, r.desc.nuevo
      ? r.cols.map((c) => el("div", { class: "mapa" }, el("span", { class: "ayuda", textContent: filasDe(r)[0]?.[c.c]?.text || "" }), el("input", { "aria-label": t("nombreCol"), value: c.name, onchange: (e) => { c.name = e.target.value.trim() || c.name; guardarBorrador(); pintaTodo(r); } }), el("button", { class: "plano ayuda", textContent: t("quitarCol"), onclick: () => { if (r.cols.length < 2) return; r.pasos.push(foto0(r)); r.desc = { ...r.desc }; r.desc.columns = r.desc.columns.filter((x) => x !== c); r.cols = editables(r.desc); guardarBorrador(); pintaTodo(r); } })))
      : [el("p", { class: "ayuda", textContent: t("mapaSub") }), ...filas.filter((h) => h.label).map((h) => el("div", { class: "mapa" }, el("span", { textContent: h.label }), el("select", { "aria-label": h.label, onchange: (e) => cambiar(h, e.target.value) }, el("option", { value: "", textContent: t("noPoner") }), r.cols.map((c) => el("option", { value: c.c, textContent: c.name, selected: c.c === h.col })))))]));
  }
  // 자리가 없는 글 열이 하나, 비어 있는 글 열도 하나면 바로 짝지어 준다("Detalle" → "Motivo")
  function pareja1(r, L) { const T = L.filter((l) => { const h = r.m.header.find((x) => x.label === l && !x.col); return h && (h.sample || []).some((s) => /\p{L}{3}/u.test(s)); }), V = r.cols.filter((c) => esVacia(r, c) && c.type !== "number" && c.type !== "date" && !/^(?:party|customer|nit|docno|po|unit|size|color|line|addr|loc)$/.test(TABLA.concept(c.name) || "") && !/pag[oó]|moneda|currency/i.test(c.name)); return T.length === 1 && V.length === 1 ? { l: T[0], c: V[0] } : null; }
  function aNuevo(r) { const desc = TABLA.nuevo(r.cajas, t("columnaN")), m = TABLA.map(r.cajas, desc, {}); if (!m.rows.length) return aviso(t("noCabe")); S.r = nuevaRevision({ m, desc, cajas: r.cajas, mem: {}, destino: null, muestra: false, pega: r.pega }); guardarBorrador(); revisar(); scrollTo(0, 0); }
  async function aOtro(r, d) { let desc = descDe(d); const mem = (await G.leer("mem." + d.id)) || {}; mem.dateOrder = mem.dateOrder || r.mem.dateOrder; let m = TABLA.map(r.cajas, desc, mem); const num = conNumero(desc, m); if (num) { desc = num; m = TABLA.map(r.cajas, desc, mem); } if (!m.rows.length) return; ponMoneda(m, desc, r.cajas); sigueA(d); S.r = nuevaRevision({ m, desc, cajas: r.cajas, mem, destino: d, muestra: false, pega: r.pega }); guardarBorrador(); revisar(); }
  // 이 서류만 다른 엑셀에 넣고 싶을 때
  function cambiarDestino(r) {
    S.donde = () => cambiarDestino(r); atras(revisar); pieCon(); const L = S.destinos.filter((d) => !d.oculto).concat(S.enlaces), op = (d) => el("button", { class: "opcion", "aria-pressed": String((r.destino ? r.destino.id : null) === (d ? d.id : null)), onclick: async () => { if ((r.destino || null) === d) return revisar(); if (d) await aOtro(r, d); else aNuevo(r); if (S.r === r) { aviso(t("noCabe")); revisar(); } } }, el("b", { textContent: nombreDestino(d) }), el("span", { class: "ayuda", textContent: subDestino(d) }));
    poner(el("div", { class: "ancho" }, el("h2", { textContent: t("dondeEste") }), el("div", { class: "opciones" }, L.map(op), op(null), el("button", { id: "b-abrir2", class: "opcion", onclick: () => { S.pendiente = async () => { const d = S.destino; if (d && d !== r.destino) await aOtro(r, d); if (S.r === r) { aviso(t("noCabe")); revisar(); } }; abrirExcel(); } }, el("b", { textContent: t("abrir") }), el("span", { class: "ayuda", textContent: t("abrirSub") })))));
  }
  // 스스로 옮긴 것을 되돌리면, 그 엑셀은 이 종류의 서류도 받는 것으로 기억한다
  async function volverA(r) { const d = S.destinos.concat(S.enlaces).find((x) => x.id === r.cambio.id), k = ARCHIVO.tipo(r.cajas.map((c) => c.text), "es"); if (!d) return; if (S.tanda) S.tanda.fijo = d.id; if (k && d.tipos) d.tipos = [...new Set(d.tipos.concat(k))]; guardarDestinos(); await aOtro(r, d); }
  // 새 엑셀: 표 위에 적힌 다른 항목(담당자, 교대)도 열로 넣을 수 있게 한다
  function tambien(r) {
    if (r.destino || r.muestra || !r.desc.nuevo) return null; const L = (r.mas = r.mas ?? TABLA.rotulos(r.cajas, r.desc)); if (!L.length) return null;
    return el("p", { class: "tambien" }, el("span", { textContent: t("tambien", { l: L.join(", ") }) + " " }), el("button", { id: "b-mas", class: "plano", textContent: t("agregarMas"), onclick: () => { const c0 = Math.max(...r.desc.columns.map((c) => c.c)); r.desc.columns.push(...L.map((name, i) => ({ c: c0 + 1 + i, name, type: r.m.pie?.some((x) => TABLA.tight(x.nombre) === TABLA.tight(name)) || (r.m.pares || []).some((x) => TABLA.tight(x.nombre) === TABLA.tight(name) && /^\D{0,4}\d[\d,]*\.\d\d$/.test(String(x.valor).trim())) ? "number" : /^(?:vence|venc\p{L}*|fecha|due|due date|만기일?)(?:$|\s)/iu.test(name) ? "date" : "text" }))); rehacer(r); } }));
  }
  // 쓰던 엑셀의 번호가 줄마다 다르면 서류 한 장을 한 줄로 적어 온 것이다
  const cadaDoc = (r) => { const K = (r.desc.keys || []).filter(Boolean), c = r.desc.columns.find((x) => x.c === r.desc.keyCol); return !!c && TABLA.concept(c.name) === "docno" && K.length > 3 && new Set(K).size >= K.length * .9 && K.length >= (r.desc.count || 0) * .8; };
  function rehacer(r) { const m = TABLA.map(r.cajas, r.desc, r.mem); if (!m.rows.length) return; ponMoneda(m, r.desc, r.cajas); if (S.foto && !r.muestra) blancos(m, r.desc.columns); const n = nuevaRevision({ m, desc: r.desc, cajas: r.cajas, mem: r.mem, destino: r.destino, muestra: r.muestra, pega: r.pega, pasos: r.pasos, modelo: r.modelo, papel: r.papel, cargoVisto: r.cargoVisto, cambio: r.cambio, vistoCambio: r.vistoCambio }); n.otro = r.otro; n.mejor = r.mejor; n.visto = r.visto; n.montoVisto = r.montoVisto; if (r.m.rows.length === n.m.rows.length && !r.m.unida === !n.m.unida) r.m.rows.forEach((f, i) => { for (const c of n.cols) { const x = f[c.c]; const y = n.m.rows[i][c.c]; if (x && y && (x.tocado || x.seguro || x.shared && y.shared && x.text && /^(?:party|docno)$/.test(TABLA.concept(c.name) || ""))) n.m.rows[i][c.c] = x; else if (y && y.qs && y.qs.length && !y.shared && !y.tocado) { const k = JSON.stringify(y.qs), o = Object.values(f).filter((z) => z && z.qs && JSON.stringify(z.qs) === k).length === 1 && Object.values(f).find((z) => z && z.tocado && !z.shared && z.text && z.qs && JSON.stringify(z.qs) === k); if (o && (c.type !== "number" || XL.parseNumber(o.text))) n.m.rows[i][c.c] = { ...o, flags: [] }; } } }); revisa(n); S.r = n; guardarBorrador(); pintaTodo(n); }
  // PC: 사진을 왼쪽에 붙여 두고, 표의 줄에 마우스를 올리면 사진의 그 자리를 표시한다
  function ladoFoto(r) {
    if (!S.foto || innerWidth < 1000) return null; const c = mini(S.foto), ns = "http://www.w3.org/2000/svg", luz = document.createElementNS(ns, "svg"), poli = document.createElementNS(ns, "polygon"); luz.setAttribute("viewBox", `0 0 ${S.foto.width} ${S.foto.height}`); luz.append(poli);
    S.marcar = (i) => { const f = r.m.rows[i], Q = f ? r.cols.filter((k) => f[k.c]?.qs?.length && !esComun(r, k)).flatMap((k) => f[k.c].qs) : []; if (!Q.length) return poli.setAttribute("points", ""); const a = Q.reduce((x, q) => (q[0][0] < x[0][0] ? q : x)), b = Q.reduce((x, q) => (q[1][0] > x[1][0] ? q : x)); poli.setAttribute("points", [a[0], b[1], b[2], a[3]].map((p) => p.join(",")).join(" ")); };
    return el("aside", { class: "lado" }, el("button", { "aria-label": t("verFoto"), onclick: () => verFoto() }, el("div", { class: "hoja-foto" }, c, luz)));
  }
  vista.addEventListener("pointerover", (e) => { const f = e.target.closest?.("[id^=fila-]"); if (f && S.marcar && $("lista") && S.r && S.r.abierta === null) S.marcar(+f.id.slice(5)); });
  function pintaTodo(r) { const y = scrollY, a = $("mapa")?.open; revisar(); if (a && $("mapa")) $("mapa").open = true; scrollTo(0, y); }
  function revisar() {
    const r = S.r; S.donde = revisar; atras(() => { clearTimeout(borradorT); Promise.resolve(guardarBorrador(true)).then(leerBorrador).then(inicio); });
    const vacias = r.cols.filter((c) => esVacia(r, c)), mejor = r.mejor && S.destinos.find((x) => x.id === r.mejor), L = preguntaLugar(r), puede = L.length && r.destino.tipo !== "pc" && r.destino.bytes && !r.desc.table;
    const nd = r.destino ? corto(r.destino.nombre) : corto(nombreNuevo(conMoneda(r, claseDe(r)))), chapa = el(r.muestra ? "p" : "button", { id: "b-chapa", class: "chapa " + colorDe(nd), ...(r.muestra ? {} : { "aria-label": t("destino") + ": " + nd, onclick: () => cambiarDestino(r) }) }, el("span", { textContent: nd }), !r.destino && !r.muestra ? el("small", { textContent: t("nuevaC") }) : null, r.muestra ? null : icono("ir"));
    poner(ladoFoto(r), el("div", { class: "ancho amplio" }, !r.muestra && S.tanda && cuantos() > 1 ? el("p", { class: "ayuda", id: "cual", textContent: t("docDe", { n: numero(), m: cuantos() }) }) : null, el("div", { class: "cabeza" }, el("h2", { textContent: t("revisar") }), chapa),
      r.pega ? el("div", { class: "nota" }, el("b", { textContent: t(r.pega) }), el("div", { class: "fichas" }, el("button", { textContent: t("otra"), onclick: () => otraFoto("camara") }), el("button", { class: "si", textContent: t("seguir"), onclick: () => { r.pega = ""; pintaTodo(r); } }))) : null,
      r.cambio && !r.vistoCambio && !(S.destinos.find((x) => x.id === r.cambio.id) || {}).propio ? el("div", { class: "nota" }, el("b", { textContent: t(r.destino ? "seFueA" : "seFueNuevo", { f: r.destino ? r.destino.nombre : "", v: (S.destinos.concat(S.enlaces).find((x) => x.id === r.cambio.id) || {}).nombre || "" }) }), r.cambio.sirve ? el("div", { class: "fichas" }, el("button", { id: "b-volver", textContent: t("mejorAhi", { v: corto((S.destinos.concat(S.enlaces).find((x) => x.id === r.cambio.id) || {}).nombre || "") }), onclick: () => volverA(r) })) : null) : r.cambio && !r.vistoCambio && r.cambio.sirve ? el("p", { class: "tambien" }, el("span", { textContent: t("aparte", { v: corto((S.destinos.find((x) => x.id === r.cambio.id) || {}).nombre || "") }) + " " }), el("button", { id: "b-volver", class: "plano", textContent: t("guardarAhi", { v: corto((S.destinos.find((x) => x.id === r.cambio.id) || {}).nombre || "") }), onclick: () => volverA(r) })) : null,
      mejor ? el("div", { class: "nota" }, el("b", { textContent: t("otroMejor", { f: mejor.nombre }) }), el("div", { class: "fichas" }, el("button", { id: "b-mejor", textContent: t("otroAhi"), onclick: () => aOtro(r, mejor) }), el("button", { class: "si", textContent: t("esteNo"), onclick: () => { r.mejor = ""; r.otro = false; pintaTodo(r); } }))) : r.otro ? el("div", { class: "nota" }, el("b", { textContent: t("otroTipo", { f: nombreDestino(r.destino) }) }), el("div", { class: "fichas" }, el("button", { id: "b-otro", textContent: t("otroNuevo"), onclick: () => aNuevo(r) }), el("button", { class: "si", textContent: t("esteNo"), onclick: () => { r.otro = false; pintaTodo(r); } }))) : null,
      L.length ? el("div", { class: "nota", id: "lugar" }, el("b", { textContent: t("sobra", { l: L.join(", ") }) }), el("div", { class: "fichas" }, pareja1(r, L) ? el("button", { id: "b-pareja", textContent: t("ponerEn", { l: pareja1(r, L).l, c: pareja1(r, L).c.name }), onclick: () => { const p = pareja1(r, L); r.pasos.push(foto0(r)); r.mem = { ...r.mem, aliases: { ...(r.mem.aliases || {}), [TABLA.tight(p.l)]: p.c.name } }; rehacer(r); } }) : null, puede ? el("button", { id: "b-columnas", class: "si", textContent: t("ponerCols", { n: L.length }), onclick: () => ponerColumnas(r, L) }) : null, el("button", { id: "b-sin", class: puede ? "" : "si", textContent: t("sinEsos"), onclick: () => { r.visto = true; r.mem.sin = [...new Set((r.mem.sin || []).concat(L))]; pintaTodo(r); siguiente(r); } }), r.m.table ? el("button", { id: "b-otracol", textContent: t("otraCol"), onclick: () => { $("mapa").open = true; ira($("mapa"), "start"); } }) : null)) : null,
      r.m.unida ? el("p", { class: "tambien", id: "unida" }, el("span", { textContent: t("unida", { n: r.m.unida }) + " " }), el("button", { id: "b-todas", class: "plano", textContent: t("unidaNo", { n: r.m.unida }), onclick: () => { r.pasos.push(foto0(r)); r.mem = { ...r.mem, filas: "todas" }; r.visto = false; rehacer(r); } })) : r.destino && !r.muestra && (r.mem.filas === "todas" || cadaDoc(r)) && CUADRE.unir(r, r.cols, true) ? el("p", { class: "tambien", id: "unida" }, el("span", { textContent: t("unir") + " " }), el("button", { id: "b-una", class: "plano", textContent: t("unirSi"), onclick: () => { r.pasos.push(foto0(r)); r.mem = { ...r.mem, filas: "una" }; rehacer(r); } })) : null,
      avisos(r), el("div", { class: "filas" }, tarjetaComun(r)), tambien(r), listaFilas(r), tablaFilas(r), el("div", { id: "fondo" }),
      el("div", { class: "dos" }, el("button", { class: "plano", textContent: t("agregar"), onclick: () => agregarFila(r) }), botonDeshacer(r), el("button", { class: "plano", textContent: t("verFoto"), onclick: () => verFoto() })),
      vacias.length ? el("details", { class: "pon", id: "faltantes", ontoggle: (e) => { const f = e.target.open && document.activeElement?.tagName !== "INPUT" && e.target.querySelector(".celdas"); if (f && f.getBoundingClientRect().top > innerHeight - 220) e.target.scrollIntoView({ block: "center", behavior: "smooth" }); } }, el("summary", { textContent: t("vacias", { l: vacias.map((c) => c.name).join(", ") }) }), el("div", { class: "celdas" }, vacias.map((c) => celda(r, c, filasDe(r), () => { const v = filasDe(r)[0][c.c].text; if (v) filasDe(r).forEach((f) => { f[c.c].comun = true; }); guardarBorrador(); const a = document.activeElement; if (a && a.tagName === "INPUT" && $("faltantes")?.contains(a)) { pintaAvisos(r); return cuentaPie(r); } if (v) { pintaTodo(r); const V = $("faltantes"); if (V) V.open = true; } })))) : null,
      mapa(r)));
    pie.replaceChildren(); cuentaPie(r); sombra(); if (r.abierta !== null && S.marcar) S.marcar(r.abierta); fondo.disconnect(); if (!r.mirada) fondo.observe($("fondo"));
  }

  // ---------- 확인하다 만 서류 ----------
  let borradorT = 0;
  function guardarBorrador(ya) { clearTimeout(borradorT); const r = S.r; if (!r || r.muestra) return; const f = () => (S.r === r ? G.poner("borrador", { blob: S.blob, r: paquete(r), at: Date.now() }).catch(() => {}) : null); if (ya) return f(); borradorT = setTimeout(f, 400); }
  const leerBorrador = async () => { S.borrador = (await G.leer("borrador")) || null; };
  async function retomar() { const b = S.borrador; try { S.foto = await lienzo(b.blob); S.blob = b.blob; const d = b.r.destino ? S.destinos.concat(S.enlaces).find((x) => x.id === b.r.destino) : null; if (b.r.destino && !d) throw new Error("destino"); S.r = { ...b.r, destino: d }; S.r.cols = editables(S.r.desc); S.r.pasos = S.r.pasos || []; S.r.abierta = S.r.abierta ?? null; S.r.lugares = null; revisar(); } catch (e) { console.error(e); soltar(); sigueCola({ blob: b.blob }); } }

  // ---------- 저장 ----------
  let guardando = false;
  // 다른 창에서 저장한 엑셀과 서류 목록을 다시 읽는다. 두 창에서 저장해도 하나가 다른 하나를 덮어쓰지 않는다
  async function recargar(r) {
    const [ds, docs, hist, total] = await Promise.all(["destinos", "docs", "hist", "total"].map(G.leer)); if (ds) { const por = new Map(S.destinos.map((d) => [d.id, d])); S.destinos = ds.map((d) => (por.has(d.id) ? Object.assign(por.get(d.id), d) : d)); if (S.destino && S.destino.tipo !== "pc") S.destino = S.destinos.find((d) => d.id === S.destino.id) || null; if (r && r.destino && r.destino.tipo !== "pc" && !S.destinos.includes(r.destino)) S.destinos.unshift(r.destino); } if (docs) S.docs = docs; if (hist) S.hist = hist; if (total) S.total = total;
  }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && !guardando) recargar(S.r).then(() => { if (S.donde === inicio) inicio(); }); });
  async function guardar(r) {
    if (guardando || faltan(r) > 0 || !r.mirada || !filasDe(r).length) return; // 확인이 끝나지 않으면 어떤 길로도 저장하지 않는다
    guardando = true; const b = $("b-guardar"); b && (b.disabled = true);
    let abrir = () => {}; const turnoMio = navigator.locks ? new Promise((ok) => { navigator.locks.request("foto-excel", () => { ok(); return new Promise((fin) => { abrir = fin; }); }).catch(ok); }) : null;
    try {
      await turnoMio; if (!r.muestra) await recargar(r);
      const filas = filasDe(r).map((f) => Object.fromEntries(r.cols.map((c) => [c.c, f[c.c].text]).filter(([, v]) => v !== ""))); let d = r.destino, res; const cambios = filasDe(r).filter((f) => precioAntes(r, f)).length;
      if (!d) {
        renumera(r); const cols = r.desc.columns, tabla = filasDe(r).map((f) => cols.map((c) => f[c.c].text)), nombre = nombreNuevo(conMoneda(r, claseDe(r))); const bytes = XL.create(t("hojaNueva"), cols.map((c) => c.name), tabla, cols.map((c) => c.type));
        d = { id: G.id(), tipo: "archivo", nombre, hoja: t("hojaNueva"), fila: 1, bytes, propio: true, moneda: monedaDe(r) }; res = { start: 2, end: tabla.length + 1 }; if (!r.muestra) { S.destinos.unshift(d); sigueA(d); }
      } else if (d.tipo === "pc") {
        const n = await G.conectar(); if (!n) throw new Error(t("pcSinCuenta")); await n.doc("job_" + r.id).set({ tipo: "job", id: r.id, enlace: d.id, nombre: d.nombre, hoja: d.hoja, filas, estado: "espera", at: Date.now() }); res = { trabajo: r.id };
      } else {
        const nuevas = r.desc.columns.filter((c) => c.nueva), hacer = (antes) => { const book = XL.open(antes); if (nuevas.length && XL.addColumns(book, d.hoja, r.desc.headerRow, nuevas) !== nuevas[0].c) throw Object.assign(new Error("cambio"), { code: "cambio" }); res = XL.append(book, d.hoja, d.fila, filas, nuevas); const despues = XL.save(book); XL.verify(antes, despues, d.hoja, res); return despues; };
        if (d.handle) await DIRECTO.escribir(d, hacer); else d.bytes = hacer(d.bytes); sincro(d);
      }
      if (!r.muestra) { const k = ARCHIVO.tipo(r.cajas.map((c) => c.text), "es"); if (k && d.tipo !== "pc") d.tipos = [...new Set((d.tipos || []).concat(k))]; await guardarDestinos(); const links = r.m.header.filter((h) => h.label && r.mem.aliases && TABLA.tight(h.label) in r.mem.aliases).map((h) => ({ label: h.label, col: h.col })); await G.poner("mem." + d.id, TABLA.learn(r.mem, r.desc, r.original, filasDe(r).map((f) => Object.fromEntries(r.cols.map((c) => [c.c, f[c.c].text]))), r.desc.nuevo ? [] : links, r.mem.dateOrder)); S.hist.unshift({ at: Date.now(), nombre: d.nombre, hoja: d.hoja, a: res.start, b: res.end, n: filas.length, destino: d.id, trabajo: res.trabajo, doc: r.id }); S.hist = S.hist.slice(0, 20); G.poner("hist", S.hist); S.total = { filas: S.total.filas + filas.length, celdas: S.total.celdas + filas.length * r.cols.length }; G.poner("total", S.total); if (r.mem.dateOrder) G.poner("fechas", r.mem.dateOrder); ANUNCIOS.contar(); clearTimeout(borradorT); S.r = null; S.borrador = null; await G.quitar("borrador"); res.sin = sinLugar(r).filter((x) => !r.cols.some((c) => c.name === x)); r.cuadre = CUADRE.cuadre(r); try { const x = await B.archivar(r, d, res, ARCHIVO.tipo(r.cajas.map((c) => c.text), S.lang)); if (d.tipo !== "pc") res.doc = x; } catch (e) { console.error(e); } res.cambios = cambios; }
      const vals = (c) => filasDe(r).map((f) => String(f[c.c].text)), llenas = r.cols.filter((c) => vals(c).some(Boolean)), propias = llenas.filter((c) => new Set(vals(c)).size > 1), ver = propias.length > 1 ? propias : llenas; if (ver === propias) res.comunes = llenas.filter((c) => !propias.includes(c) && !/^0*(?:\.0+)?$/.test(vals(c)[0])).map((c) => [c.name, c.type === "date" ? fecha(vals(c)[0]) : vals(c)[0]]);
      const T = S.tanda; if (T && !r.muestra) { T.docs++; T.filas += filas.length; (res.sin || []).forEach((x) => T.sin.add(x)); const q = T.sitios.get(d.id) || { d, docs: 0, filas: 0 }; q.d = d; q.docs++; q.filas += filas.length; T.sitios.set(d.id, q); }
      if (T && !r.muestra && S.cola.length) { aviso(t("guardadoEn", { n: filas.length, f: corto(d.nombre) }), 2200); return void sigueCola(S.cola.shift()); }
      if (T && !r.muestra && T.docs > 1) return void finTanda(); if (!r.muestra) S.tanda = null;
      hecho(d, res, filas.length, filas.length * r.cols.length, [ver.map((c) => c.name), filasDe(r).slice(0, filas.length > 8 ? 6 : 8).map((f) => ver.map((c) => String(f[c.c].text))), ver.map((c) => LETRA(c.c - 1)), ver.map((c) => c.c)]);
    } catch (e) { console.error(e); aviso(motivo(e)); if (S.r === r) cuentaPie(r); } finally { guardando = false; abrir(); }
  }
  // 열을 빼면 뒤의 열이 엑셀에서 앞으로 당겨진다. 저장한 뒤에도 고칠 칸을 바로 찾게 번호를 맞춘다
  function renumera(r) {
    const N = new Map(r.desc.columns.map((c, i) => [c.c, i + 1])); if ([...N].every(([a, b]) => a === b)) return; const pasa = (f) => Object.fromEntries(Object.entries(f).filter(([k]) => N.has(+k)).map(([k, v]) => [N.get(+k), v]));
    r.m.rows = r.m.rows.map(pasa); r.original = r.original.map(pasa); r.desc = { ...r.desc, columns: r.desc.columns.map((c) => ({ ...c, c: N.get(c.c) })) }; r.cols = editables(r.desc); for (const h of r.m.header || []) h.col = N.get(h.col) ?? null; for (const x of [...(r.m.sums || []), ...(r.m.totals || [])]) x.c = N.get(x.c) ?? null; r.pasos = [];
  }
  const claseDe = (r) => { const T = r.cajas.map((c) => c.text); return ARCHIVO.tipo(T, S.lang) || ARCHIVO.encabezado(T); };
  function nombreNuevo(tipo) { const d = new Date(), base = (tipo || t("archivoNuevo")) + " " + d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); let n = base + ".xlsx", i = 2; while (S.destinos.some((x) => x.nombre === n)) n = base + " (" + i++ + ").xlsx"; return n; }
  const nombreFinal = (d) => (d.propio || d.handle ? d.nombre : d.nombre.replace(/(\.xls[xm])$/i, " (actualizado)$1")), tipoExcel = (n) => (/m$/i.test(n) ? "application/vnd.ms-excel.sheet.macroEnabled.12" : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  // 왓츠앱이나 메일로 보내기. 크롬은 웹페이지가 엑셀을 다른 앱에 넘기는 것을 막아서, 막힌 곳에서는 내려받은 뒤 첨부하는 방법을 알려 준다
  async function enviar(d) {
    const n = nombreFinal(d), f = new File([d.bytes], n, { type: tipoExcel(n) });
    let puede = false; try { puede = !!navigator.canShare && navigator.canShare({ files: [f] }); } catch { /* 공유가 없는 브라우저 */ }
    if (puede) { try { return await navigator.share({ files: [f] }); } catch (e) { if (e && e.name === "AbortError") return; } }
    if (await descargar(d, true)) aviso(t("adjuntar", { f: n }), 9000);
  }
  async function descargar(d, callado) {
    try {
      const dl = window.claude?.use ? await window.claude.use("downloads") : null, nombre = nombreFinal(d), blob = new Blob([d.bytes], { type: tipoExcel(nombre) });
      if (dl) await dl.save({ filename: nombre, data: blob }); else if (!window.claude) { const a = el("a", { href: URL.createObjectURL(blob), download: nombre }); a.click(); } else return aviso(t("noDescargo"));
      if (!callado) aviso(t("descargado", { f: nombre }), 6000); return true;
    } catch (e) { if (!/declin|cancel|denied/i.test(String(e && (e.code || e.message)))) aviso(motivo(e)); }
  }
  // 여러 장을 다 끝냈을 때: 엑셀마다 몇 장, 몇 행이 들어갔는지 한 번에 보여 준다
  function finTanda() {
    const T = S.tanda; S.tanda = null; S.perdida = false; if (!T) return inicio(); const L = [...T.sitios.values()], B = L.filter(({ d }) => !d.handle && d.tipo !== "pc"), malas = el("div", { class: "malas" }); quitaAviso();
    T.malas.forEach(async (b) => { try { const c = await lienzo(b), k = 96 / c.height, m = el("canvas", { width: Math.round(c.width * k), height: 96 }); m.getContext("2d").drawImage(c, 0, 0, m.width, 96); malas.append(m); } catch { /* 그림으로 열리지 않는 파일 */ } });
    const ver = () => {
      S.donde = ver; atras(inicio); pieCon(el("div", { class: "botones" }, B.length ? el("button", { id: "b-bajar", class: "gran", onclick: async (e) => { const b = e.currentTarget; b.disabled = true; for (const [i, { d }] of B.entries()) { if (B.length > 1) b.lastChild.textContent = t("docDe", { n: i + 1, m: B.length }); await descargar(d, B.length > 1); await new Promise((k) => setTimeout(k, 600)); } b.disabled = false; if (B.length > 1) { b.lastChild.textContent = t("bajarTodos", { n: B.length }); aviso(t("descargados"), 6000); } } }, icono("bajar"), B.length > 1 ? t("bajarTodos", { n: B.length }) : t("bajarC")) : null, el("button", { id: "b-siguiente", class: B.length ? "seg" : "gran", textContent: t("terminar"), onclick: async () => { await ANUNCIOS.despuesDeGuardar(); inicio(); } })));
      poner(el("div", { class: "ancho listo" }, el("h1", { textContent: t("listoTanda", { n: T.docs }) }), el("p", { id: "estado", textContent: t("listoTandaSub", { n: T.filas, m: L.length }) }),
        T.malas.length ? el("p", { class: "nota", id: "malas", textContent: t("malas", { n: T.malas.length }) }) : null, T.malas.length ? malas : null, T.sin.size ? el("p", { class: "nota", id: "sin", textContent: t("quedoFuera", { l: [...T.sin].join(", ") }) }) : null,
        el("ul", { class: "sitios" }, L.map(({ d, docs, filas }) => el("li", {}, el("div", { class: "chapa " + colorDe((d.tipos || [""])[0] || d.nombre) }, el("span", { textContent: corto(d.nombre) })), el("p", { textContent: t("nDocs", { n: docs }) + ", " + t("filas", { n: filas }) }), d.handle ? el("p", { class: "ayuda", textContent: t("directoOk", { f: d.nombre }) }) : d.tipo === "pc" ? el("p", { class: "ayuda", textContent: t("enviadoSub") }) : el("div", { class: "dos" }, L.length > 1 ? el("button", { class: "plano", "data-bajar": d.id, textContent: t("bajarC"), onclick: () => descargar(d) }) : null, el("button", { class: "plano", textContent: L.length > 1 ? t("enviarC") : t("enviar"), onclick: () => enviar(d) })))))));
    }; ver();
  }
  // 할인이나 공제를 뺀 총액은 엑셀에 들어간 줄의 합과 다르다. 그럴 때 "합계"라고 부르지 않는다
  const noSuma = (doc) => { const i = doc.cols.findIndex((c) => TABLA.concept(c.n) === "amount" && c.t === "number"); if (i < 0) return true; const s = doc.filas.reduce((a, f) => a + (ARCHIVO.numero(f[i]) || 0), 0); return Math.abs(s - doc.total) > .02; };
  function hecho(d, res, n, celdas, tabla) {
    S.donde = () => hecho(d, res, n, celdas, tabla); atras(inicio); pieCon(); if ($("aviso").classList.contains("toca")) $("aviso").classList.remove("ver"); const j = res.trabajo && S.trabajos.find((x) => x.id === res.trabajo);
    const sig = async () => { await ANUNCIOS.despuesDeGuardar(); if (S.cola.length) { sigueCola(S.cola.shift()); } else { inicio(); if (!enPc()) $("camara").click(); } };
    const baja = !d.handle && !res.trabajo; if (res.doc && tabla[3]) { const I = tabla[3].map((c) => res.doc.cols.findIndex((k) => k.c === c)); if (I.every((k) => k >= 0)) { tabla[1] = res.doc.filas.slice(0, tabla[1].length).map((f) => I.map((k) => f[k])); if (res.comunes) res.comunes = res.comunes.map(([a, b]) => { const k = res.doc.cols.findIndex((x) => x.n === a), v = k < 0 ? "" : res.doc.filas[0][k]; return [a, v ? res.doc.cols[k].t === "date" ? fecha(v) : v : b]; }); } }
    poner(el("div", { class: "ancho listo" }, el("div", { class: "chapa " + colorDe((d.tipos || [""])[0] || d.nombre) }, el("span", { textContent: corto(d.nombre) })), el("h1", { textContent: res.trabajo && !(j && j.estado === "listo") ? t("enviado") : t("listo", { n }) }), el("p", { id: "estado", textContent: res.trabajo ? (j ? estadoTrabajo(j) : t("enviadoSub")) : t(res.start === res.end ? "donde1" : "donde", { f: d.nombre, h: d.hoja, a: res.start, b: res.end }) }), d.handle ? el("p", { class: "nota bien", id: "directo", textContent: t("directoOk", { f: d.nombre }) }) : null, res.sin && res.sin.length ? el("p", { class: "nota", id: "sin", textContent: t("quedoFuera", { l: res.sin.join(", ") }) }) : null, res.comunes && res.comunes.length ? el("dl", { class: "datos" }, res.comunes.map(([a, b]) => el("div", {}, el("dt", { textContent: a }), el("dd", { textContent: b })))) : null, res.doc && res.doc.total !== null ? el("div", { class: "total" }, el("strong", { textContent: res.doc.medida ? num(res.doc.total) : B.plata(res.doc.total, res.doc.moneda) }), el("span", { class: "ayuda", textContent: res.doc.medida || t(noSuma(res.doc) ? "totalPapel" : "suma") })) : null, hojita(tabla[0], tabla[1], res.start || 2, tabla[2]), n > tabla[1].length ? el("p", { class: "ayuda", textContent: t("yMas", { n: n - tabla[1].length }) }) : null, res.cambios ? el("p", { class: "nota bien", textContent: t("cambiosP", { n: res.cambios }) }) : null, baja && !d.propio ? el("p", { class: "ayuda", textContent: t("bajarSub") }) : null,
      el("div", { class: "dos" }, !res.trabajo ? el("button", { id: "b-enviar", class: "plano", onclick: () => enviar(d), textContent: t("enviar") }) : null, res.doc ? el("button", { id: "b-corregir", class: "plano", textContent: t("corregir"), onclick: () => B.ver(res.doc, undefined, S.donde, true) }) : null, d.handle ? el("button", { id: "b-respaldo", class: "plano", textContent: t("copiaAntes"), onclick: async () => { const b = await G.leer("respaldo." + d.id); if (b) descargar({ bytes: b, nombre: d.nombre.replace(/(\.xls[xm])$/i, " (" + t("deAntes") + ")$1"), propio: true }); } }) : null)));
    const cola = S.cola.length > 0; pieCon(el("div", { class: "botones" }, baja ? el("button", { id: "b-bajar", class: cola ? "seg" : "gran", onclick: () => descargar(d) }, icono("bajar"), t("bajarC")) : null, el("button", { id: "b-siguiente", class: baja && !cola ? "seg" : "gran", textContent: cola ? t("siguienteN", { n: S.cola.length }) : t("siguiente"), onclick: sig })));
  }

  // ---------- 저장한 서류 ----------
  // 쓰던 엑셀에 상호나 번호 열이 없어도 나중에 찾을 수 있게 서류에서 따로 읽어 둔다
  function otros(r) { const o = {}; try { const de = TABLA.nuevo(r.cajas, t("columnaN")), m = TABLA.map(r.cajas, de, r.mem || {}); for (const c of de.columns) { const k = c.type === "date" ? (ARCHIVO.PLAZO.test(c.name) ? "" : "date") : TABLA.concept(c.name); if (/^(party|docno|date)$/.test(k || "") && !o[k]) o[k] = m.rows.map((f) => f[c.c]?.text).find(Boolean) || ""; } const p = !o.date && TABLA.periodo(r.cajas), d = p && TABLA.findDate(p.inicio, r.mem?.dateOrder || "dmy"); if (d) o.date = d.iso; if (!o.date) { const M = { enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6, julio: 7, agosto: 8, septiembre: 9, setiembre: 9, octubre: 10, noviembre: 11, diciembre: 12, january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12 }; for (const c of r.cajas.slice(0, 14)) { const m = c.text.length < 45 && (/(?:^|[\s,(-])([a-z]{3,10})\s+(?:del?\s+)?(20\d\d)\b/i.exec(c.text) || /(20\d\d)\s?년\s?(\d{1,2})\s?월/.exec(c.text)), k = m && (/^\d/.test(m[1]) ? +m[2] : M[m[1].toLowerCase()]); if (k) { o.mes = (/^\d/.test(m[1]) ? m[1] : m[2]) + "-" + String(k).padStart(2, "0"); break; } } } } catch { /* 없어도 저장은 된다 */ } return o; }
  const B = BIBLIOTECA.crear({ sincro, comoOtros, deComa, carpeta, colorDe, corto, elegirDestino, S, $, el, t: (...a) => t(...a), poner, pieCon, atras, icono, num, fecha, aviso, hojita, inicio, descargar, enviar, estadoTrabajo, verFoto, lienzo, recorte, motivo, guardarDestinos, otros, bajarBytes: (bytes, nombre) => descargar({ bytes, nombre, propio: true }) });

  // ---------- 시작 ----------
  for (const id of ["camara", "galeria"]) $(id).onchange = (e) => { const f = [...e.target.files]; e.target.value = ""; recibir(f); };
  $("archivo").onchange = (e) => { const f = e.target.files[0]; e.target.value = ""; if (f) abrirArchivo(f); };
  const sobre = (si) => document.body.classList.toggle("sobre", si); addEventListener("dragover", (e) => { e.preventDefault(); sobre(true); }); addEventListener("dragleave", (e) => { if (!e.relatedTarget) sobre(false); }); addEventListener("drop", (e) => { e.preventDefault(); sobre(false); const f = [...(e.dataTransfer?.files || [])]; if (!f.length) return; if (/\.xls[xm]$/i.test(f[0].name)) abrirArchivo(f[0]); else recibir(f.filter((x) => x.type.startsWith("image/") || PDFS.es(x))); });
  // 왓츠앱 웹에서 복사한 사진을 Ctrl+V로 바로 넣는다
  addEventListener("paste", (e) => { const f = [...(e.clipboardData?.files || [])].filter((x) => x.type.startsWith("image/") || PDFS.es(x)); if (f.length && !/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || "")) { e.preventDefault(); recibir(f); } });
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
    (vioIntro() ? inicio : intro)(); const [ds, sel, hist, total, docs, sinFotos] = await Promise.all([G.leer("destinos"), G.leer("elegido"), G.leer("hist"), G.leer("total"), G.leer("docs"), G.leer("sinFotos"), G.leer("cola").then((c) => { S.cola = c || []; })]); S.docs = docs || []; S.sinFotos = !!sinFotos; S.total = total || S.total; S.destinos = ds || []; S.elegido = sel || ""; S.destino = S.destinos.find((d) => d.id === sel) || null; S.mano = !!(await G.leer("mano")) && !!S.destino; S.hist = hist || []; await leerBorrador(); if (S.donde === inicio) inicio();
    const pc = await PC.escritorio(); if (pc) return PC.iniciar(pc, { el, poner, t: (...a) => t(...a), aviso, motivo, elegirHoja, atras, pieCon, S }); nube();
    // 읽기 도구를 이미 받아 둔 기기면 사진을 찍는 동안 미리 켜 둔다. 처음이면 데이터 요금이 들지 않는 연결에서만 화면이 다 그려진 뒤에 받는다
    let ya = false; try { ya = !!localStorage.getItem("fe.lector"); } catch { /* 저장이 막힌 기기 */ } if (ya || gratis()) setTimeout(preparar, ya ? 300 : 1500);
  })();
  // 공개 주소로 연 경우에만: 한 번 연 뒤에는 인터넷 없이도 열린다
  if (self === top && !window.claude && navigator.serviceWorker && /\.github\.io$|^localhost$/.test(location.hostname)) {
    // 처음 연 사람의 소개 첫 장에서, 아직 아무것도 누르기 전이면 한 번 조용히 다시 연다. 그래야 첫 사진부터 빨리 읽는다
    let tocado = false; addEventListener("pointerdown", () => { tocado = true; }, { once: true, capture: true });
    navigator.serviceWorker.addEventListener("controllerchange", () => { let ya = true; try { ya = !!sessionStorage.getItem("fe.vuelta"); sessionStorage.setItem("fe.vuelta", "1"); } catch { /* 저장이 막힌 기기 */ } if (!ya && !tocado && navigator.onLine && !self.crossOriginIsolated && !vioIntro() && !obrero && performance.now() < 4000) location.reload(); });
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
  window.FOTOEXCEL = { S, faltan, guardar, procesar, preparar }; // 시험용
}
