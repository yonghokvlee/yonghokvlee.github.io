/* biblioteca.js: 저장한 서류를 다시 보는 화면들(찾기, 서류 한 장, 물건 값, 한 달 모음). 계산은 archivo.js, 공통 도구는 app.js가 넘겨준다. */
(function (root) {
  "use strict";
  const A = root.ARCHIVO, G = root.GUARDADO;
  function crear(X) {
    const { S, el, poner, pieCon, atras, icono, num, fecha, aviso, hojita, inicio, descargar, enviar, estadoTrabajo, verFoto, lienzo, bajarBytes } = X, t = (...a) => X.t(...a);
    const guardar = () => G.poner("docs", S.docs), plata = (v, m) => (m === "₩" ? "₩" : m ? m + "\u00a0" : "") + num2(v, m), num2 = (v, m) => v.toLocaleString(S.lang === "es" ? "es-GT" : S.lang, { minimumFractionDigits: m && m !== "₩" || !Number.isInteger(v) ? 2 : 0, maximumFractionDigits: 2 });
    const nombreMes = (m, corto) => { const d = new Date(m + "-15T12:00:00"), s = d.toLocaleDateString(S.lang === "es" ? "es-GT" : S.lang, { month: corto ? "short" : "long", ...(d.getFullYear() === new Date().getFullYear() ? {} : { year: "numeric" }) }); return s[0].toUpperCase() + s.slice(1); };
    const quien = (d) => d.prov || [d.tipo, d.docno].filter(Boolean).join(" ") || A.nombreDe(d, d.filas[0] || []) || d.nombre, pie2 = (d) => [d.prov && (d.docno || A.nombreDe(d, d.filas[0] || [])), d.fecha ? fecha(d.fecha) : d.otros?.mes ? nombreMes(d.otros.mes) : t("guardadoEl", { f: fecha(A.dia(d)) }), t("filas", { n: d.filas.length })].filter(Boolean).join(" · ");
    const carita = (d) => (d.mini ? el("img", { src: d.mini, alt: "", loading: "lazy" }) : el("span", { class: "sinfoto" }));
    // 한 서류철의 서류가 모두 같은 곳에서 온 것이면(우리 회사 영수증) 손님 이름으로 구별한다
    const cliente = (d) => { const i = d.cols.findIndex((c) => c.t !== "number" && /^(?:cliente|nombre del cliente|recib[ií] de|customer|client|고객|고객명)$/i.test(c.n.trim())); return i < 0 ? "" : new Set(d.filas.map((f) => f[i])).size === 1 ? d.filas[0][i] : ""; };
    const item = (d, i, L) => { const j = d.trabajo && S.trabajos.find((x) => x.id === d.trabajo); return el("li", {}, el("button", { class: "doc", onclick: () => ver(d) }, carita(d), el("span", { class: "que" }, el("b", { textContent: L && L.length > 1 && L.every((x) => x.prov === d.prov) && cliente(d) || quien(d) }), el("small", { textContent: pie2(d) }), d.trabajo && el("small", { textContent: j ? estadoTrabajo(j) : t("enviado") })), A.enDinero(d) !== null && el("span", { class: "cuanto", textContent: plata(d.total, d.moneda) }))); };

    // 첫 화면 위쪽: 이번 달에 넣은 서류
    function resumen() {
      const m = A.dia(S.docs[0]).slice(0, 7), r = A.mes(S.docs, m), s = r.sumas.length === 1 && r.sumas[0], varios = A.meses(S.docs).length > 1, n = varios ? S.docs.length : r.docs.length;
      return el("button", { id: "b-mes", class: "mesa", onclick: () => lista(varios ? undefined : m) }, varios ? null : el("span", { textContent: nombreMes(m) }), el("strong", { textContent: t("nDocs", { n }) }), el("span", { textContent: [t("filas", { n: S.docs.reduce((a, d) => a + d.filas.length, 0) }), !varios && s && r.tipos.length === 1 && !r.fuera && plata(s.v, s.m)].filter(Boolean).join(", ") }));
    }
    // 엑셀 하나가 서류철 하나. 저장한 서류가 위로 살짝 보인다
    const enCarpeta = (d) => S.docs.filter((x) => x.destino === d.id);
    // 한 엑셀에 넣은 서류가 모두 같은 돈으로 끝나면 그 합을 이름 아래에 적는다
    const suma = (L) => { const C = L.filter((d) => A.enDinero(d) !== null), M = [...new Set(C.map((d) => d.moneda).filter(Boolean))]; return C.length > 1 && M.length < 2 ? plata(Math.round(C.reduce((a, d) => a + A.enDinero(d), 0) * 100) / 100, M[0] || "") + (C.length < L.length ? ". " + t("sumaDocs", { n: C.length }) : "") : ""; };
    function archivo() {
      const D = S.destinos.concat(S.enlaces).map((d) => ({ d, L: enCarpeta(d) })).filter((x) => x.L.length).sort((a, b) => b.L[0].at - a.L[0].at);
      return el("div", { class: "archivo" }, D.slice(0, 7).map(({ d, L }) => { return X.carpeta({ nombre: (S.destinos.some((o) => o !== d && o.nombre === d.nombre) ? d.hoja + ", " : "") + X.corto(d.nombre), color: X.colorDe((d.tipos || [""])[0] || d.nombre), hojas: L.slice(0, 2).reverse().map(carita), onclick: () => abrir(d), frente: el("span", { class: "que" }, el("b", { textContent: t("filas", { n: L.reduce((a, x) => a + x.filas.length, 0) }) }), el("small", { textContent: [t("nDocs", { n: L.length }), suma(L)].filter(Boolean).join(" · ") })) }); }));
    }
    function abrir(d) {
      const yo = () => abrir(d), L = enCarpeta(d); if (!L.length) return inicio(); S.donde = yo; atras(inicio); pieCon();
      poner(el("div", { class: "tapa " + X.colorDe((d.tipos || [""])[0] || d.nombre) }, el("div", { class: "ancho" }, el("h1", { textContent: X.corto(d.nombre) }), el("p", { textContent: [d.nombre, S.destinos.some((o) => o !== d && o.nombre === d.nombre) && d.hoja, t("filas", { n: enExcel(d) ?? L.reduce((a, x) => a + x.filas.length, 0) })].filter(Boolean).join(", ") }))), el("div", { class: "ancho biblio" }, d.bytes ? el("div", { class: "botones" }, !d.handle && el("button", { id: "b-bajar", class: "gran", onclick: () => descargar(d) }, icono("bajar"), t("bajar")), el("button", { id: "b-enviar", class: "seg", onclick: () => enviar(d) }, icono("enviar"), t("enviar"))) : null, el("ul", { class: "docs" }, L.map(item)),
        d.bytes && !d.handle && el("button", { id: "b-nombre", class: "plano", textContent: t("renombrar"), onclick: (e) => renombrar(d, e.currentTarget) }), S.destino !== d && el("button", { id: "b-aqui", class: "plano", textContent: t("aqui"), onclick: () => { if (d.oculto) { delete d.oculto; X.guardarDestinos(); } X.elegirDestino(d, true); inicio(); } })));
    }
    // Las filas que de verdad tiene el Excel: borrar un documento de aquí no las quita de allá
    const enExcel = (d) => { if (!d.bytes || d.handle) return null; try { return root.XL.describe(root.XL.open(d.bytes), d.hoja, d.fila || undefined).count; } catch { return null; } };
    function renombrar(d, b) {
      const inp = el("input", { id: "n-excel", value: X.corto(d.nombre), maxLength: 120, "aria-label": t("nombreExcel"), autocomplete: "off", onkeydown: (e) => { if (e.key === "Enter") ok.click(); } }), ok = el("button", { class: "seg", textContent: t("hecho"), onclick: async () => {
        const n = inp.value.replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").replace(/\.xlsx$/i, "").trim(); if (!n) { aviso(t("nombreVacio")); return inp.focus(); } let f = n + ".xlsx", k = 2; const era = d.nombre, ocupado = (x) => S.destinos.some((o) => o !== d && !(d.libro && o.libro === d.libro) && !o.oculto && X.corto(o.nombre).toLowerCase() === X.corto(x).toLowerCase()); if (f === era) return abrir(d); while (ocupado(f)) f = n + " (" + k++ + ").xlsx";
        const M = S.destinos.filter((o) => o === d || (d.libro && o.libro === d.libro)); for (const o of M) o.nombre = f; for (const x of S.docs.concat(S.hist)) if (M.some((o) => o.id === x.destino)) x.nombre = f; await X.guardarDestinos(); await guardar(); G.poner("hist", S.hist); abrir(d); aviso(t(k > 2 ? "nombreYa" : "renombrado", { f }));
      } });
      b.replaceWith(el("div", { class: "renombra" }, inp, ok)); inp.focus(); inp.select();
    }
    const recientes = () => [...cambiaron(), el("button", { id: "b-todos", class: "plano", textContent: t("verTodos", { n: S.docs.length }), onclick: () => lista() })];
    // 값이 달라진 물건은 다시 열어 볼 이유가 된다
    const cambiaron = () => { const L = A.cambios(S.docs, 3); return L.length ? [el("h2", { textContent: t("cambiaron") }), el("ul", { class: "docs cosas" }, L.map((x) => el("li", {}, el("button", { class: "doc", onclick: () => cosa(x.n, inicio) }, el("span", { class: "que" }, el("b", { textContent: x.n }), el("small", { textContent: t(x.cambio > 0 ? "subioC" : "bajoC", { n: Math.abs(x.cambio) }) })), el("span", { class: "cuanto", textContent: plata(x.p.p, x.p.d.moneda) })))))] : []; };
    const buscador = () => el("button", { id: "b-buscar", class: "lupa", onclick: () => { lista(); X.$("q").focus(); } }, icono("lupa"), t("buscar"));

    // 찾기와 한 달 모음
    let q = "", mesA = "";
    function lista(m) {
      if (typeof m === "string") { mesA = m; q = ""; } else if (m === undefined) { mesA = ""; q = ""; }
      S.donde = () => lista(null); atras(inicio); pieCon(); const caja = el("div", { id: "hallado", class: "hallado" }), ms = A.meses(S.docs);
      const inp = el("input", { id: "q", type: "search", value: q, placeholder: t("buscarEj"), "aria-label": t("buscar"), autocomplete: "off", enterKeyHint: "search", oninput: () => { q = inp.value; pinta(); }, onkeydown: (e) => { if (e.key === "Enter") inp.blur(); } });
      const chips = el("div", { class: "meses" }), pinta = () => {
        chips.hidden = !!q.trim(); chips.replaceChildren(...["", ...ms].map((x) => el("button", { "aria-pressed": String(x === mesA), textContent: x ? nombreMes(x, ms.length > 3) : t("todos"), onclick: () => { mesA = x; pinta(); } })));
        caja.replaceChildren(...(q.trim() ? hallazgos(q) : mesA ? delMes(mesA) : [sumaDe(todo(S.docs)), el("ul", { class: "docs" }, S.docs.map((d) => item(d))), ajustes()]).flat().filter(Boolean));
      };
      poner(el("div", { class: "ancho biblio" }, el("h1", { class: "oculto", textContent: t("docs") }), el("div", { class: "campoq" }, icono("lupa"), inp), chips, caja)); pinta();
    }
    function hallazgos(q) {
      const r = A.buscar(S.docs, q); if (!r.filas.length && !r.docs.length) return [el("p", { class: "vacio", textContent: t("sinHallar", { q }) })];
      // 같은 물건은 한 줄로 모으고 마지막 값을 보여 준다
      const cosas = new Map(); for (const { d, i } of r.filas) { const f = d.filas[i], w = root.TABLA.norm(q).split(" "), toca = f.filter((v, j) => v && !/^(date|party|docno)$/.test(d.cols[j].k || "") && w.some((x) => root.TABLA.norm(v).includes(x))), n = A.nombreDe(d, f), k = n ? root.TABLA.tight(n) : d.id + i; if (!cosas.has(k)) cosas.set(k, { n: n || [...new Set([...toca, ...f.filter((v, j) => v && !/^(date|party|docno)$/.test(d.cols[j].k || ""))])].slice(0, 3).join(" · "), otro: n ? toca.find((v) => v !== n) : "", d, i, v: 0, S: new Set() }); cosas.get(k).v++; cosas.get(k).S.add(d.id + "|" + i); }
      return [cosas.size ? el("ul", { class: "docs cosas" }, [...cosas.values()].slice(0, 30).map((c) => { const p = A.precios(S.docs, c.n), u = p.find((x) => c.S.has(x.d.id + "|" + x.i)); return el("li", {}, el("button", { class: "doc", onclick: () => (p.length > 1 ? cosa(c.n) : ver(c.d, c.i)) }, el("span", { class: "que" }, el("b", {}, marcado(c.n, q)), c.otro && el("small", {}, marcado(c.otro, q)), el("small", { textContent: [(u || c).d.prov, fecha(A.dia((u || c).d)), c.v > 1 && t("veces", { n: c.v })].filter(Boolean).join(" · ") })), u && el("span", { class: "cuanto", textContent: plata(u.p, u.d.moneda) }))); })) : null,
        r.docs.length ? [el("h2", { textContent: t("docs") }), el("ul", { class: "docs" }, r.docs.slice(0, 30).map((d) => item(d)))] : null].flat();
    }
    const marcado = (s, q) => { const w = q.trim().split(/\s+/)[0], sin = (x) => x.normalize("NFC").replace(/[áéíóúüñÁÉÍÓÚÜÑ]/g, (c) => c.normalize("NFD")[0]).toLowerCase(), i = sin(s).indexOf(sin(w)); return i < 0 ? s : [s.slice(0, i), el("mark", { textContent: s.slice(i, i + w.length) }), s.slice(i + w.length)]; };
    // 산 것과 판 것이 섞이면 한 숫자로 더하지 않고 종류마다 따로 보여 준다
    const sumaDe = (r) => { if (!r.sumas.length) return null; const nota = [t("sumaDocs", { n: r.cuantos }), r.fuera && t("fueraSuma", { n: r.fuera }), r.sinTotal && t("sinTotal", { n: r.sinTotal })].filter(Boolean).join(". ").replace(/\.\. /g, ". "); return r.tipos.length > 1 ? el("div", { class: "total tipos" }, el("ul", { class: "barras" }, r.tipos.map((x) => el("li", {}, el("span", { textContent: (A.enIdioma(x.n, document.documentElement.lang.slice(0, 2)) || t("otros")) + " (" + x.c + ")" }), el("b", { textContent: plata(x.v, x.m) })))), el("span", { class: "ayuda", textContent: nota })) : el("div", { class: "total" }, r.sumas.map((x) => el("strong", { textContent: plata(x.v, x.m) })), el("span", { class: "ayuda", textContent: nota })); };
    const todo = (L) => A.mes(L.map((x) => ({ ...x, fecha: "2000-01-01" })), "2000-01");
    function delMes(m) {
      const r = A.mes(S.docs, m), s = r.sumas[0], P = r.prov.filter((x) => s && x.moneda === s.m), top = P.slice(0, 5), otros = P.slice(5);
      if (otros.length) top.push({ n: t("otros"), moneda: s.m, v: otros.reduce((a, x) => a + x.v, 0), c: otros.reduce((a, x) => a + x.c, 0) });
      return [sumaDe(r),
        top.length > 1 ? el("ul", { class: "barras" }, top.map((x) => el("li", {}, el("span", { textContent: x.n || t("sinProv") }), el("b", { textContent: plata(Math.round(x.v * 100) / 100, x.moneda) }), el("i", { style: `width:${Math.max(1, x.v / Math.max(...top.map((y) => y.v)) * 100)}%` })))) : null,
        el("button", { id: "b-reporte", class: "seg", onclick: () => reporte(m, r) }, icono("bajar"), t("reporte")), el("ul", { class: "docs" }, r.docs.map((d) => item(d)))];
    }
    // 회계 담당에게 보낼 한 달 목록: 서류 한 장이 한 줄
    async function reporte(m, r) { if (S.docs.some((d) => A.impuesto(d) !== null || A.porNombre(d, "nit"))) return conIva(m, r); const h = t("reporteCols"), b = root.XL.create(m, h, r.docs.slice().sort((a, b) => (A.dia(a) < A.dia(b) ? -1 : 1)).map((d) => [d.fecha, d.prov, A.numeroDe(d), d.moneda, A.enDinero(d) === null ? "" : String(d.total), String(d.filas.length), d.nombre]).concat(r.tipos.length > 1 ? r.tipos.map((x) => ["", t("suma") + ": " + (A.enIdioma(x.n, document.documentElement.lang.slice(0, 2)) || t("otros")), "", x.m, String(x.v), "", ""]) : r.sumas.map((x) => ["", t("suma") + (r.fuera ? " (" + t("sumaDocs", { n: r.cuantos }) + ")" : ""), "", x.m, String(x.v), "", ""])), ["date", "text", "text", "text", "number", "number", "text"]); await bajarBytes(b, t("docs") + " " + m + ".xlsx"); }
    // 세금 계산서가 있는 달: NIT, Serie, 세금 뺀 금액, IVA를 함께 적고 맨 아래에 합계를 둔다. 서류에 없는 값은 셈해서 채우지 않는다
    async function conIva(m, r) {
      const L = r.docs.slice().sort((a, b) => (A.dia(a) < A.dia(b) ? -1 : 1)), n = (v) => (v === null ? "" : String(Math.round(v * 100) / 100)), F = L.map((d) => { const i = A.impuesto(d); return [d.fecha, d.prov, A.porNombre(d, "nit"), A.porNombre(d, "serie"), A.numeroDe(d), d.moneda, i === null || A.enDinero(d) === null ? "" : n(d.total - i), n(i), n(A.enDinero(d)), d.nombre]; });
      const F0 = F.slice(); const varios = r.tipos.length > 1; for (const x of varios ? r.tipos : r.sumas) { const G = F0.filter((_, z) => r.contados.has(L[z]) && r.de(L[z]) === x.m && (!varios || (L[z].tipo || "") === x.n)); F.push(["", t("suma") + (varios ? ": " + (A.enIdioma(x.n, document.documentElement.lang.slice(0, 2)) || t("otros")) : ""), "", "", "", x.m, ...[6, 7, 8].map((k) => n(G.reduce((a, f) => a + (+f[k] || 0), 0))), ""]); }
      await bajarBytes(root.XL.create(m, t("reporteIva"), F, ["date", "text", "text", "text", "text", "text", "number", "number", "number", "text"]), t("docs") + " " + m + ".xlsx");
    }
    // 물건 하나의 값이 어떻게 바뀌었나
    function cosa(n, volver) {
      S.donde = () => cosa(n, volver); atras(volver || (() => lista(null))); pieCon(); const p = A.precios(S.docs, n), u = p[0], mon = u.d.moneda, L = p.filter((x) => A.igualM(x.d.moneda, mon)), otra = L.find((x) => x.d !== u.d), c = otra && A.unico(u.d, n) && A.unico(otra.d, n) ? Math.round((u.p / otra.p - 1) * 100) : null, min = Math.min(...L.map((x) => x.p)), max = Math.max(...L.map((x) => x.p));
      poner(el("div", { class: "ancho biblio" }, el("h1", { textContent: n }), el("div", { class: "total" }, el("strong", { textContent: plata(u.p, mon) }), el("span", { class: "ayuda", textContent: c === null ? "" : c ? t(c > 0 ? "subio" : "bajo", { n: Math.abs(c) }) : t("igualP") })), min < max && el("p", { class: "nota bien", textContent: t("mejorP", { v: plata(min, mon), p: L.filter((x) => x.p === min)[0].d.prov || "", f: fecha(L.filter((x) => x.p === min)[0].dia) }).replace(/ ,/g, ",").replace(/^\s+/, "") }),
        el("ul", { class: "barras tocar" }, p.map((x) => el("li", {}, el("button", { onclick: () => ver(x.d, x.i, () => cosa(n, volver)) }, el("span", { textContent: fecha(x.dia) + (x.d.prov ? " · " + x.d.prov : "") }), el("b", { textContent: plata(x.p, x.d.moneda) }), A.igualM(x.d.moneda, mon) && el("i", { style: `width:${x.p / max * 100}%` })))))));
    }

    // 줄의 자리: 네 점. 예전에 저장한 것은 네모(왼쪽, 위, 오른쪽, 아래)
    const q4 = (s) => (Array.isArray(s[0]) ? s : [[s[0], s[1]], [s[2], s[1]], [s[2], s[3]], [s[0], s[3]]]);
    // 서류 한 장: 사진과 저장한 값. 줄을 누르면 사진의 그 자리를 보여 준다
    async function ver(d, i, volver, arregla) {
      const atr = volver || (S.donde && S.donde !== inicio ? S.donde : inicio), yo = () => ver(d, i, atr, arregla), puede = !d.trabajo && S.destinos.some((x) => x.id === d.destino && x.bytes); S.donde = yo; atras(atr); pieCon();
      const marco = el("div", { class: "leer foto" }), dest = S.destinos.find((x) => x.id === d.destino), j = d.trabajo && S.trabajos.find((x) => x.id === d.trabajo), llenas = d.cols.map((c, k) => k).filter((k) => d.filas.some((f) => f[k])), nada1 = arregla ? d.cols.map((c, k) => k).filter((k) => !llenas.includes(k)) : [], comunes = d.filas.length > 1 ? llenas.filter((k) => new Set(d.filas.map((f) => f[k])).size === 1) : [], ver1 = llenas.filter((k) => !comunes.includes(k)), T = (!ver1.length ? llenas : arregla ? ver1.concat(comunes) : ver1).concat(nada1);
      const tabla = hojita(T.map((k) => d.cols[k].n), d.filas.map((f) => T.map((k) => f[k])), d.a || 2, T.map((k) => root.XL.colName(d.cols[k].c || k + 1))), sola = arregla && d.filas.length === 1 ? el("div", { class: "uno" }, T.map((k) => el("button", { onclick: () => editar(d, 0, k, atr) }, el("small", { textContent: d.cols[k].n }), el("b", { textContent: !d.filas[0][k] ? t("vacioC") : d.cols[k].t === "date" ? fecha(d.filas[0][k]) : d.filas[0][k] })))) : null, trs = [...tabla.querySelectorAll("tbody tr:not(.tit)")]; let foto = null; 
      trs.forEach((tr, k) => { if (k === i) tr.classList.add("esta"); if (d.sitios[k]) { tr.classList.add("va"); tr.onclick = () => foto && !arregla && verFoto([q4(d.sitios[k])], foto); } if (arregla) [...tr.querySelectorAll("td")].forEach((td, z) => { td.classList.add("toca"); td.onclick = () => editar(d, k, T[z], atr); }); });
      poner(marco, el("div", { class: "ancho biblio" }, el("div", {}, el("h1", { textContent: quien(d) }), el("p", { class: "ayuda", textContent: pie2(d) }), d.trabajo && el("p", { class: "ayuda", textContent: j ? estadoTrabajo(j) : t("enviado") })), arregla && el("p", { class: "nota", textContent: t("queCorrige") }), !arregla && A.noCuadra(d).length ? el("p", { class: "nota", textContent: t("noCuadraF", { n: A.noCuadra(d).map((k) => (d.a || 1) + k).join(", ") }) }) : null, !arregla && d.total !== null && el("div", { class: "total" }, el("strong", { textContent: d.medida ? num2(d.total) : plata(d.total, d.moneda) }), d.medida && el("span", { class: "ayuda", textContent: d.medida })),
        !arregla && comunes.length && ver1.length ? el("dl", { class: "datos" }, comunes.filter((k) => d.filas[0][k] !== d.prov && d.filas[0][k] !== d.docno && d.filas[0][k] !== d.fecha).map((k) => el("div", {}, el("dt", { textContent: d.cols[k].n }), el("dd", { textContent: d.cols[k].t === "date" ? fecha(d.filas[0][k]) : d.filas[0][k] })))) : null, sola || tabla, el("p", { class: "ayuda", id: "tocafila", textContent: t("tocaFila"), hidden: true }),
        puede && !arregla && el("button", { id: "b-corregir", class: "seg", textContent: t("corregir"), onclick: () => ver(d, undefined, atr, true) }), !arregla && dest && dest.bytes && !dest.handle && el("button", { id: "b-bajar", class: "gran", onclick: () => descargar(dest) }, icono("bajar"), t("bajar")), !arregla && dest && dest.bytes && el("button", { id: "b-enviar", class: "seg", onclick: () => enviar(dest) }, icono("enviar"), t("enviar")), el("div", { class: "dos" }, el("button", { id: "b-copiar", class: "plano", textContent: t("copiar"), onclick: () => copiar(d) }), el("button", { id: "b-borrar", class: "plano", textContent: t("borrarDoc"), onclick: (e) => { const b = e.currentTarget; if (puede && d.a) { const antes = b.parentElement; return antes.replaceWith(el("div", { class: "nota", id: "borrar" }, el("div", { class: "fichas" }, el("button", { id: "b-borrarex", textContent: t("borrarEx", { n: d.filas.length }), onclick: () => quitarEx(d) }), el("button", { id: "b-borraraqui", textContent: t("borrarAqui"), onclick: () => quitar(d) }), el("button", { class: "si", textContent: t("cancelar"), onclick: (e) => e.currentTarget.closest(".nota").replaceWith(antes) })))); } if (b.dataset.si) return quitar(d); b.dataset.si = 1; b.textContent = t("borrarSi"); } })), puede && d.a ? null : el("p", { class: "ayuda", textContent: t("borrarNota") })));
      if (arregla) for (const e of vista().querySelectorAll(".dos,.dos+.ayuda")) e.hidden = true;
      const b = d.foto && await G.leer("foto." + d.id); if (S.donde !== yo) return; if (!b) return marco.replaceWith(el("p", { class: "ancho ayuda", textContent: t("sinFoto") }));
      try { foto = await lienzo(b); } catch { return marco.remove(); } if (S.donde !== yo) return; X.$("tocafila").hidden = arregla || !d.sitios.some(Boolean);
      const c = document.createElement("canvas"), k = Math.min(1, 1000 / foto.width), x = c.getContext("2d"); c.width = foto.width * k; c.height = foto.height * k; x.drawImage(foto, 0, 0, c.width, c.height); const s = i !== undefined && d.sitios[i];
      if (s) { x.globalCompositeOperation = "multiply"; x.fillStyle = "#ffe45c"; x.beginPath(); q4(s).forEach(([a, b], z) => { const m = [(z === 0 || z === 3 ? -6 : 6), (z < 2 ? -2 : 2)]; x[z ? "lineTo" : "moveTo"](a * k + m[0], b * k + m[1]); }); x.fill(); }
      const bt = el("button", { id: "b-foto2", "aria-label": t("verFoto"), onclick: () => verFoto(s ? [q4(s)] : null, foto) }, c); marco.replaceChildren(bt); if (s) bt.scrollTop = Math.max(0, (q4(s)[0][1] * k) * (bt.clientWidth / c.width) - bt.clientHeight / 2);
    }
    // 엑셀의 그 칸(들)만 바꾸고, 다시 열어 바뀐 값을 확인한 뒤에 기록도 바꾼다
    async function cambia(d, I, k, nuevo) {
      const dest = S.destinos.find((x) => x.id === d.destino), c = d.cols[k], XL = root.XL; if (!dest || !(dest.bytes || dest.handle)) throw Object.assign(new Error("dest"), { code: "cambiado" });
      const hacer = (antes) => { const book = XL.open(antes), h = XL.describe(book, dest.hoja, dest.fila || undefined).columns.find((x) => x.c === c.c) || { c: c.c, type: c.t }, W = I.map((i) => XL.fix(book, dest.hoja, d.a + i, h, d.filas[i][k], nuevo)), bytes = XL.save(book), otra = XL.open(bytes), sh = XL._.parseSheet(otra, dest.hoja); for (const w of W) { const q = XL._.valueOf(otra, sh.byR.get(w.r)?.cells.get(w.c)); if ((q ?? null) !== (w.v ?? null) && !(w.v === null && !q)) throw Object.assign(new Error("verify"), { code: "verify_failed" }); } return bytes; };
      if (dest.handle) await root.DIRECTO.escribir(dest, hacer); else dest.bytes = hacer(dest.bytes); X.sincro(dest); await X.guardarDestinos(); for (const i of I) d.filas[i][k] = nuevo; if (k >= 0 && c.k && d.otros && d.otros[c.k]) d.otros[c.k] = nuevo; A.resumen(d); await guardar();
    }
    // 저장한 칸 하나 고치기: 사진의 그 줄을 보며 값을 바꾼다. 엑셀에서도 그 칸만 바뀐다
    async function editar(d, i, k, volver) {
      const atr = () => ver(d, undefined, volver, true), yo = () => editar(d, i, k, volver); S.donde = yo; atras(atr); pieCon(); const c = d.cols[k], v = d.filas[i][k], hueco = el("div", { class: "leer renglon" });
      // la fecha, el proveedor o el número son de todo el documento: se corrigen en todas sus filas
      const todas = d.filas.length > 1 && (/^(date|party|docno|nit)$/.test(c.k || "") || /^(moneda|serie|currency)$/i.test(c.n)) && d.filas.every((f) => f[k] === v), I = todas ? d.filas.map((_, z) => z) : [i];
      const inp = el("input", { id: "e-valor", type: c.t === "date" ? "date" : "text", min: "1990-01-01", max: "2100-12-31", inputMode: c.t === "number" ? "decimal" : "text", value: v, autocomplete: "off", oninput: () => { b.disabled = inp.value.trim() === v; }, onkeydown: (e) => { if (e.key === "Enter" && !b.disabled) b.click(); } }), b = el("button", { id: "b-cambiar", class: "gran", disabled: true, textContent: t("guardarCambio"), onclick: async () => {
        let nuevo = inp.value.trim(); if (c.t === "date" && nuevo && !(+nuevo.split("-")[0] >= 1990 && +nuevo.split("-")[0] <= 2100)) return aviso(t("fechaRara"), 6000); if (c.t === "number" && nuevo) nuevo = X.comoOtros(nuevo, d.filas.filter((_, z) => z !== i).map((f) => f[k]).concat(v), d.coma);
        if (c.t === "number" && nuevo && A.numero(nuevo) === null && inp.dataset.si !== nuevo) { inp.dataset.si = nuevo; return aviso(t("noNumero", { v: nuevo }), 6000); } b.disabled = true;
        try { await cambia(d, I, k, nuevo); } catch (e) { console.error(e); b.disabled = false; return aviso(X.motivo(e)); }
        const dest = S.destinos.find((x) => x.id === d.destino); await ver(d, i, volver); aviso(t(dest.handle ? "cambiadoD" : "cambiado"), 9000, [t("deshacer"), async () => { try { await cambia(d, I, k, v); } catch (e) { console.error(e); return aviso(X.motivo(e)); } if (S.docs.includes(d)) ver(d, i, volver); }]);
      } });
      poner(hueco, el("div", { class: "ancho biblio" }, el("label", { class: "campo grande" }, c.n, inp), b, el("p", { class: "ayuda", textContent: t(todas ? "soloEsos" : "soloEse", { n: I.length }) }))); inp.focus(); inp.select?.();
      const f = d.foto && d.sitios[i] && await G.leer("foto." + d.id); if (!f || S.donde !== yo) return hueco.remove(); const foto = await lienzo(f), cel = d.celdas?.[i]?.[k]; if (cel) { hueco.append(X.recorte([[0, 2, 4, 6].map((z) => [cel[z], cel[z + 1]])], 40, foto)); hueco.classList.add("una"); return; } const l = X.recorte([q4(d.sitios[i])], 40, foto); hueco.append(l); { const V = d.cols.map((_, z) => z).filter((z) => z === k || new Set(d.filas.map((f) => f[z])).size > 1), a = d.filas[i].map((v) => String(v).length + 3), n = (L) => L.reduce((s, z) => s + a[z], 0); hueco.scrollLeft = l.clientWidth * (n(V.filter((z) => z < k)) + a[k] / 2) / n(V) - hueco.clientWidth / 2; }
    }
    const vista = () => X.$("vista");
    async function copiar(d) { const s = A.tsv(d); try { await navigator.clipboard.writeText(s); } catch { const a = el("textarea", { value: s, class: "oculto" }); document.body.append(a); a.select(); const ok = document.execCommand("copy"); a.remove(); if (!ok) return aviso(t("noCopio")); } aviso(t("copiado")); }
    const quitar = (d) => borrar([d]);
    // 엑셀에서도 그 줄들을 뺀다. 값이 그대로일 때만 하고, 아래에 있던 다른 서류의 자리를 당긴다
    async function quitarEx(d) {
      const dest = S.destinos.find((x) => x.id === d.destino), XL = root.XL, n = d.filas.length, antes = dest.bytes, debajo = S.docs.concat(S.hist).filter((x) => x !== d && x.destino === d.destino && x.a > d.a).map((x) => x.id || x.at), mueve = (k) => { for (const x of S.docs.concat(S.hist)) if (x !== d && x.destino === d.destino && debajo.includes(x.id || x.at)) { x.a += k; x.b += k; } }; // 되돌릴 때도 처음에 아래에 있던 서류만 옮긴다
      const hacer = (b) => { const book = XL.open(b), D = XL.describe(book, dest.hoja, dest.fila || undefined), C = d.cols.map((c) => D.columns.find((x) => x.c === c.c) || { c: c.c, type: c.t }); XL.removeRows(book, dest.hoja, dest.fila || undefined, d.a, d.filas.map((f) => Object.fromEntries(f.map((v, k) => [d.cols[k].c, v]).filter(([, v]) => v !== ""))), C); return XL.save(book); };
      try { if (dest.handle) await root.DIRECTO.escribir(dest, hacer); else dest.bytes = hacer(dest.bytes); } catch (e) { console.error(e); return aviso(/^(cambiado|cannot_shift|protected)$/.test(e && e.code) ? t("noQuito", { a: d.a, b: d.a + n - 1 }) : X.motivo(e), 9000); }
      const despues = dest.bytes, foto = d.foto ? await G.leer("foto." + d.id) : null, i = S.docs.indexOf(d), H = S.hist.filter((h) => h.doc === d.id); mueve(-n); X.sincro(dest); S.docs = S.docs.filter((x) => x !== d); S.hist = S.hist.filter((h) => h.doc !== d.id); G.quitar("foto." + d.id); await X.guardarDestinos(); await guardar(); G.poner("hist", S.hist); inicio();
      // 마지막 서류를 지우면 서류철이 사라지니, 고친 엑셀을 그 자리에서 내려받게 한다
      const solo = !dest.handle && !S.docs.some((x) => x.destino === dest.id); if (solo) { const b = el("button", { id: "b-bajar-ex", class: "seg", onclick: () => descargar(dest) }, icono("bajar"), X.corto(dest.nombre)); document.querySelector("main .ancho")?.prepend(b); }
      aviso(t(dest.handle ? "borradoExD" : "borradoEx", { n }), 9000, [t("deshacer"), async () => {
        if (dest.bytes !== despues) return aviso(t("yaCambio"), 6000); try { if (dest.handle) await root.DIRECTO.escribir(dest, () => antes); else dest.bytes = antes; } catch (e) { return aviso(X.motivo(e)); }
        mueve(n); X.sincro(dest); S.docs.splice(i, 0, d); S.hist = H.concat(S.hist); if (foto) await G.poner("foto." + d.id, foto); await X.guardarDestinos(); await guardar(); G.poner("hist", S.hist); inicio(); }]);
    }
    // 지운 서류는 잠깐 동안 사진까지 되돌릴 수 있다
    async function borrar(L) {
      const era = S.docs.slice(), F = await Promise.all(L.map((d) => (d.foto ? G.leer("foto." + d.id) : null))); S.docs = S.docs.filter((x) => !L.includes(x)); for (const d of L) G.quitar("foto." + d.id); guardar(); inicio();
      aviso(t("borrado", { n: L.length }), 9000, [t("deshacer"), async () => { S.docs = S.docs.filter((x) => !era.includes(x)).concat(era); await Promise.all(L.map((d, k) => F[k] && G.poner("foto." + d.id, F[k]))); await guardar(); inicio(); }]);
    }
    function ajustes() {
      const con = !S.sinFotos; return el("div", { class: "ajustes" }, el("p", { class: "ayuda", textContent: t("dondeDocs") }), el("label", { class: "marca" }, el("input", { id: "c-fotos", type: "checkbox", checked: con, onchange: (e) => { S.sinFotos = !e.target.checked; G.poner("sinFotos", S.sinFotos); } }), t("guardaFotos")),
        el("button", { id: "b-vaciar", class: "plano", textContent: t("vaciar"), onclick: (e) => { const b = e.currentTarget; if (!b.dataset.si) { b.dataset.si = 1; b.textContent = t("vaciarSi", { n: S.docs.length }); return; } borrar(S.docs.slice()); } }));
    }

    // 서류철 위로 보이는 작은 그림: 책상은 빼고 글자가 있는 종이만
    function cara(r, f) {
      const P = (r.cajas || []).flatMap((b) => b.q); if (!P.length) return ""; const X = P.map((p) => p[0]), Y = P.map((p) => p[1]), m = f.width * .02, x = Math.max(0, Math.min(...X) - m), y = Math.max(0, Math.min(...Y) - m), w = Math.min(f.width - x, Math.max(...X) - x + m), h = Math.min(f.height - y, Math.max(...Y) - y + m), a = Math.min(h, w * 1.35), k = 230 / w, c = document.createElement("canvas"); c.width = 230; c.height = Math.round(a * k);
      const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(f, x, y, w, a, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", .66);
    }
    // 저장을 마친 서류를 남긴다. 자리가 모자라면 사진 없이 값만 남긴다
    async function archivar(r, d, res, tipo) {
      const f = S.foto, k = f ? Math.min(1, 1600 / Math.max(f.width, f.height)) : 1, x = A.ficha(r, d, res, k, X.otros(r)), chico = (n, ca) => { const z = n / Math.max(f.width, f.height), c = document.createElement("canvas"); c.width = Math.round(f.width * Math.min(1, z)); c.height = Math.round(f.height * Math.min(1, z)); const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(f, 0, 0, c.width, c.height); return ca ? c.toDataURL("image/jpeg", .6) : new Promise((ok) => c.toBlob(ok, "image/jpeg", .74)); };
      x.tipo = tipo; if (X.deComa(r)) x.coma = true; if (f && !S.sinFotos) { x.foto = await G.poner("foto." + x.id, await chico(1600)); if (x.foto) x.mini = cara(r, f); }
      S.docs.unshift(x); await guardar(); return x;
    }
    return { abrir, resumen, archivo, recientes, buscador, lista, ver, cosa, archivar, plata };
  }
  root.BIBLIOTECA = { crear };
})(self);
