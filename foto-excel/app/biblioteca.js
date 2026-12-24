/* biblioteca.js: 저장한 서류를 다시 보는 화면들(찾기, 서류 한 장, 물건 값, 한 달 모음). 계산은 archivo.js, 공통 도구는 app.js가 넘겨준다. */
(function (root) {
  "use strict";
  const A = root.ARCHIVO, G = root.GUARDADO;
  function crear(X) {
    const { S, el, poner, pieCon, atras, icono, num, fecha, aviso, hojita, inicio, descargar, estadoTrabajo, verFoto, lienzo, bajarBytes } = X, t = (...a) => X.t(...a);
    const guardar = () => G.poner("docs", S.docs), plata = (v, m) => (m === "₩" ? "₩" : m ? m + " " : "") + num2(v, m), num2 = (v, m) => v.toLocaleString(S.lang === "es" ? "es-GT" : S.lang, { minimumFractionDigits: m && m !== "₩" || !Number.isInteger(v) ? 2 : 0, maximumFractionDigits: 2 });
    const nombreMes = (m, corto) => { const d = new Date(m + "-15T12:00:00"), s = d.toLocaleDateString(S.lang === "es" ? "es-GT" : S.lang, { month: corto ? "short" : "long", ...(d.getFullYear() === new Date().getFullYear() ? {} : { year: "numeric" }) }); return s[0].toUpperCase() + s.slice(1); };
    const quien = (d) => d.prov || [d.tipo, d.docno].filter(Boolean).join(" ") || A.nombreDe(d, d.filas[0] || []) || d.nombre, pie2 = (d) => [d.prov && d.docno, fecha(A.dia(d)), t("filas", { n: d.filas.length })].filter(Boolean).join(" · ");
    const carita = (d) => (d.mini ? el("img", { src: d.mini, alt: "", loading: "lazy" }) : el("span", { class: "sinfoto" }));
    const item = (d) => { const j = d.trabajo && S.trabajos.find((x) => x.id === d.trabajo); return el("li", {}, el("button", { class: "doc", onclick: () => ver(d) }, carita(d), el("span", { class: "que" }, el("b", { textContent: quien(d) }), el("small", { textContent: pie2(d) }), d.trabajo && el("small", { textContent: j ? estadoTrabajo(j) : t("enviado") })), d.total !== null && el("span", { class: "cuanto", textContent: plata(d.total, d.moneda) }))); };

    // 첫 화면 위쪽: 이번 달의 내 서류. 예시 그림 대신 내 종이가 책상 위에 놓인다
    function resumen() {
      const m = A.dia(S.docs[0]).slice(0, 7), r = A.mes(S.docs, m), s = r.sumas[0];
      return el("div", { class: "figura mia" }, el("button", { id: "b-mes", class: "mesa", onclick: () => lista(m) }, el("span", { class: "mes", textContent: nombreMes(m) }), el("strong", { textContent: s ? plata(s.v, s.m) : t("nDocs", { n: r.docs.length }) }), el("span", { textContent: (s ? t("nDocs", { n: r.docs.length }) + " · " : "") + t("filas", { n: r.filas }) })),
        el("div", { class: "papeles" }, S.docs.slice(0, 3).map((d) => el("button", { "aria-label": quien(d), onclick: () => ver(d) }, carita(d)))));
    }
    const recientes = () => [...cambiaron(), el("div", { class: "cabeza" }, el("h2", { textContent: t("docs") }), S.docs.length > 3 && el("button", { id: "b-todos", class: "plano", textContent: t("verTodos", { n: S.docs.length }), onclick: () => lista() })), el("ul", { class: "docs" }, S.docs.slice(0, 3).map(item))];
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
        caja.replaceChildren(...(q.trim() ? hallazgos(q) : mesA ? delMes(mesA) : [el("ul", { class: "docs" }, S.docs.map(item)), ajustes()]).flat().filter(Boolean));
      };
      poner(el("div", { class: "ancho biblio" }, el("h1", { class: "oculto", textContent: t("docs") }), el("div", { class: "campoq" }, icono("lupa"), inp), chips, caja)); pinta();
    }
    function hallazgos(q) {
      const r = A.buscar(S.docs, q); if (!r.filas.length && !r.docs.length) return [el("p", { class: "vacio", textContent: t("sinHallar", { q }) })];
      // 같은 물건은 한 줄로 모으고 마지막 값을 보여 준다
      const cosas = new Map(); for (const { d, i } of r.filas) { const f = d.filas[i], w = root.TABLA.norm(q).split(" "), toca = f.filter((v, j) => v && !/^(date|party|docno)$/.test(d.cols[j].k || "") && w.some((x) => root.TABLA.norm(v).includes(x))), n = A.nombreDe(d, f), k = n ? root.TABLA.tight(n) : d.id + i; if (!cosas.has(k)) cosas.set(k, { n: n || [...new Set([...toca, ...f.filter((v, j) => v && !/^(date|party|docno)$/.test(d.cols[j].k || ""))])].slice(0, 3).join(" · "), otro: n ? toca.find((v) => v !== n) : "", d, i, v: 0 }); cosas.get(k).v++; }
      return [cosas.size ? el("ul", { class: "docs cosas" }, [...cosas.values()].slice(0, 30).map((c) => { const p = A.precios(S.docs, c.n), u = p[0]; return el("li", {}, el("button", { class: "doc", onclick: () => (p.length > 1 ? cosa(c.n) : ver(c.d, c.i)) }, el("span", { class: "que" }, el("b", {}, marcado(c.n, q)), c.otro && el("small", {}, marcado(c.otro, q)), el("small", { textContent: [(u || c).d.prov, fecha(A.dia((u || c).d)), c.v > 1 && t("veces", { n: c.v })].filter(Boolean).join(" · ") })), u && el("span", { class: "cuanto", textContent: plata(u.p, u.d.moneda) }))); })) : null,
        r.docs.length ? [el("h2", { textContent: t("docs") }), el("ul", { class: "docs" }, r.docs.slice(0, 30).map(item))] : null].flat();
    }
    const marcado = (s, q) => { const w = q.trim().split(/\s+/)[0], sin = (x) => x.normalize("NFC").replace(/[áéíóúüñÁÉÍÓÚÜÑ]/g, (c) => c.normalize("NFD")[0]).toLowerCase(), i = sin(s).indexOf(sin(w)); return i < 0 ? s : [s.slice(0, i), el("mark", { textContent: s.slice(i, i + w.length) }), s.slice(i + w.length)]; };
    function delMes(m) {
      const r = A.mes(S.docs, m), s = r.sumas[0], P = r.prov.filter((x) => s && x.moneda === s.m), top = P.slice(0, 5), otros = P.slice(5);
      if (otros.length) top.push({ n: t("otros"), moneda: s.m, v: otros.reduce((a, x) => a + x.v, 0), c: otros.reduce((a, x) => a + x.c, 0) });
      return [r.sumas.length ? el("div", { class: "total" }, r.sumas.map((x) => el("strong", { textContent: plata(x.v, x.m) })), el("span", { class: "ayuda", textContent: t("sumaDocs", { n: r.docs.filter((d) => d.total !== null).length }) })) : null,
        top.length > 1 ? el("ul", { class: "barras" }, top.map((x) => el("li", {}, el("span", { textContent: x.n || t("sinProv") }), el("b", { textContent: plata(Math.round(x.v * 100) / 100, x.moneda) }), el("i", { style: `width:${Math.max(1, x.v / Math.max(...top.map((y) => y.v)) * 100)}%` })))) : null,
        el("button", { id: "b-reporte", class: "seg", onclick: () => reporte(m, r) }, icono("bajar"), t("reporte")), el("ul", { class: "docs" }, r.docs.map(item))];
    }
    // 회계 담당에게 보낼 한 달 목록: 서류 한 장이 한 줄
    async function reporte(m, r) { const h = t("reporteCols"), b = root.XL.create(m, h, r.docs.slice().sort((a, b) => (A.dia(a) < A.dia(b) ? -1 : 1)).map((d) => [A.dia(d), d.prov, d.docno, d.moneda, d.total === null ? "" : String(d.total), String(d.filas.length), d.nombre]), ["date", "text", "text", "text", "number", "number", "text"]); await bajarBytes(b, t("docs") + " " + m + ".xlsx"); }
    // 물건 하나의 값이 어떻게 바뀌었나
    function cosa(n, volver) {
      S.donde = () => cosa(n, volver); atras(volver || (() => lista(null))); pieCon(); const p = A.precios(S.docs, n), u = p[0], mon = u.d.moneda, L = p.filter((x) => x.d.moneda === mon), c = L[1] ? Math.round((u.p / L[1].p - 1) * 100) : null, min = Math.min(...L.map((x) => x.p)), max = Math.max(...L.map((x) => x.p));
      poner(el("div", { class: "ancho biblio" }, el("h1", { textContent: n }), el("div", { class: "total" }, el("strong", { textContent: plata(u.p, mon) }), el("span", { class: "ayuda", textContent: c === null ? "" : c ? t(c > 0 ? "subio" : "bajo", { n: Math.abs(c) }) : t("igualP") })), min < max && el("p", { class: "nota bien", textContent: t("mejorP", { v: plata(min, mon), p: L.filter((x) => x.p === min)[0].d.prov || "", f: fecha(L.filter((x) => x.p === min)[0].dia) }).replace(/ ,/g, ",").replace(/^\s+/, "") }),
        el("ul", { class: "barras tocar" }, p.map((x) => el("li", {}, el("button", { onclick: () => ver(x.d, x.i, () => cosa(n, volver)) }, el("span", { textContent: fecha(x.dia) + (x.d.prov ? " · " + x.d.prov : "") }), el("b", { textContent: plata(x.p, x.d.moneda) }), x.d.moneda === mon && el("i", { style: `width:${x.p / max * 100}%` })))))));
    }

    // 서류 한 장: 사진과 저장한 값. 줄을 누르면 사진의 그 자리를 보여 준다
    async function ver(d, i, volver, arregla) {
      const atr = volver || (S.donde && S.donde !== inicio ? S.donde : inicio), yo = () => ver(d, i, atr, arregla), puede = !d.trabajo && S.destinos.some((x) => x.id === d.destino && x.bytes); S.donde = yo; atras(atr); pieCon();
      const marco = el("div", { class: "leer foto" }), dest = S.destinos.find((x) => x.id === d.destino), j = d.trabajo && S.trabajos.find((x) => x.id === d.trabajo), llenas = d.cols.map((c, k) => k).filter((k) => d.filas.some((f) => f[k])), comunes = d.filas.length > 1 ? llenas.filter((k) => new Set(d.filas.map((f) => f[k])).size === 1) : [], ver1 = llenas.filter((k) => !comunes.includes(k)), T = !ver1.length ? llenas : arregla ? ver1.concat(comunes) : ver1;
      const tabla = hojita(T.map((k) => d.cols[k].n), d.filas.map((f) => T.map((k) => f[k])), d.a || 2, T.map((k) => root.XL.colName(d.cols[k].c || k + 1))), trs = [...tabla.querySelectorAll("tbody tr:not(.tit)")]; let foto = null; const q4 = ([a, b, c, e]) => [[a, b], [c, b], [c, e], [a, e]];
      trs.forEach((tr, k) => { if (k === i) tr.classList.add("esta"); if (d.sitios[k]) { tr.classList.add("va"); tr.onclick = () => foto && !arregla && verFoto([q4(d.sitios[k])], foto); } if (arregla) [...tr.querySelectorAll("td")].forEach((td, z) => { td.classList.add("toca"); td.onclick = () => editar(d, k, T[z], atr); }); });
      poner(marco, el("div", { class: "ancho biblio" }, el("div", {}, el("h1", { textContent: quien(d) }), el("p", { class: "ayuda", textContent: pie2(d) }), d.trabajo && el("p", { class: "ayuda", textContent: j ? estadoTrabajo(j) : t("enviado") })), arregla && el("p", { class: "nota", textContent: t("queCorrige") }), !arregla && d.total !== null && el("div", { class: "total" }, el("strong", { textContent: plata(d.total, d.moneda) })),
        !arregla && comunes.length && ver1.length ? el("dl", { class: "datos" }, comunes.filter((k) => d.filas[0][k] !== d.prov && d.filas[0][k] !== d.docno && d.filas[0][k] !== d.fecha).map((k) => el("div", {}, el("dt", { textContent: d.cols[k].n }), el("dd", { textContent: d.cols[k].t === "date" ? fecha(d.filas[0][k]) : d.filas[0][k] })))) : null, tabla, el("p", { class: "ayuda", id: "tocafila", textContent: t("tocaFila"), hidden: true }),
        puede && !arregla && el("button", { id: "b-corregir", class: "seg", textContent: t("corregir"), onclick: () => ver(d, undefined, atr, true) }), !arregla && dest && dest.bytes && el("button", { id: "b-bajar", class: "gran", onclick: () => descargar(dest) }, icono("bajar"), t("bajar")), el("div", { class: "dos" }, el("button", { id: "b-copiar", class: "plano", textContent: t("copiar"), onclick: () => copiar(d) }), el("button", { id: "b-borrar", class: "plano", textContent: t("borrarDoc"), onclick: (e) => { const b = e.currentTarget; if (b.dataset.si) return quitar(d); b.dataset.si = 1; b.textContent = t("borrarSi"); } })), el("p", { class: "ayuda", textContent: t("borrarNota") })));
      if (arregla) for (const e of vista().querySelectorAll(".dos,.dos+.ayuda")) e.hidden = true;
      const b = d.foto && await G.leer("foto." + d.id); if (S.donde !== yo) return; if (!b) return marco.replaceWith(el("p", { class: "ancho ayuda", textContent: t("sinFoto") }));
      try { foto = await lienzo(b); } catch { return marco.remove(); } if (S.donde !== yo) return; X.$("tocafila").hidden = arregla || !d.sitios.some(Boolean);
      const c = document.createElement("canvas"), k = Math.min(1, 1000 / foto.width), x = c.getContext("2d"); c.width = foto.width * k; c.height = foto.height * k; x.drawImage(foto, 0, 0, c.width, c.height); const s = i !== undefined && d.sitios[i];
      if (s) { x.globalCompositeOperation = "multiply"; x.fillStyle = "#ffe45c"; x.fillRect(s[0] * k - 6, s[1] * k - 4, (s[2] - s[0]) * k + 12, (s[3] - s[1]) * k + 8); }
      const bt = el("button", { id: "b-foto2", "aria-label": t("verFoto"), onclick: () => verFoto(s ? [q4(s)] : null, foto) }, c); marco.replaceChildren(bt); if (s) bt.scrollTop = Math.max(0, (s[1] * k) * (bt.clientWidth / c.width) - bt.clientHeight / 2);
    }
    // 저장한 칸 하나 고치기: 사진의 그 줄을 보며 값을 바꾼다. 엑셀에서도 그 칸만 바뀐다
    async function editar(d, i, k, volver) {
      const atr = () => ver(d, undefined, volver, true), yo = () => editar(d, i, k, volver); S.donde = yo; atras(atr); pieCon(); const c = d.cols[k], v = d.filas[i][k], hueco = el("div", { class: "leer renglon" });
      const inp = el("input", { id: "e-valor", type: c.t === "date" ? "date" : "text", inputMode: c.t === "number" ? "decimal" : "text", value: v, autocomplete: "off", oninput: () => { b.disabled = inp.value.trim() === v; } }), b = el("button", { id: "b-cambiar", class: "gran", disabled: true, textContent: t("guardarCambio"), onclick: async () => {
        const nuevo = inp.value.trim(); if (c.t === "number" && nuevo && A.numero(nuevo) === null) return aviso(t("f_not_number")); const dest = S.destinos.find((x) => x.id === d.destino), col = { c: c.c, type: c.t }; b.disabled = true;
        try { const antes = dest.bytes, book = root.XL.open(antes), h = root.XL.describe(book, dest.hoja, dest.fila || undefined).columns.find((x) => x.c === c.c) || col, w = root.XL.fix(book, dest.hoja, d.a + i, h, v, nuevo), bytes = root.XL.save(book), otra = root.XL.open(bytes), q = root.XL._.valueOf(otra, root.XL._.parseSheet(otra, dest.hoja).byR.get(w.r)?.cells.get(w.c)); if ((q ?? null) !== (w.v ?? null) && !(w.v === null && !q)) throw Object.assign(new Error("verify"), { code: "verify_failed" }); dest.bytes = bytes; await X.guardarDestinos(); } catch (e) { console.error(e); b.disabled = false; return aviso(X.motivo(e)); }
        d.filas[i][k] = nuevo; A.resumen(d); await guardar(); aviso(t("cambiado")); ver(d, i, volver);
      } });
      poner(hueco, el("div", { class: "ancho biblio" }, el("label", { class: "campo grande" }, c.n, inp), b, el("p", { class: "ayuda", textContent: t("soloEse") }))); inp.focus(); inp.select?.();
      const f = d.foto && d.sitios[i] && await G.leer("foto." + d.id); if (!f || S.donde !== yo) return hueco.remove(); const foto = await lienzo(f), s = d.sitios[i], g = (s[3] - s[1]) * .7, x0 = Math.max(0, s[0] - g), y0 = Math.max(0, s[1] - g), w = Math.min(foto.width - x0, s[2] - s[0] + 2 * g), h = s[3] - s[1] + 2 * g, l = document.createElement("canvas"); l.width = w; l.height = h; l.getContext("2d").drawImage(foto, x0, y0, w, h, 0, 0, w, h); hueco.append(l);
    }
    const vista = () => X.$("vista");
    async function copiar(d) { const s = A.tsv(d); try { await navigator.clipboard.writeText(s); } catch { const a = el("textarea", { value: s, class: "oculto" }); document.body.append(a); a.select(); const ok = document.execCommand("copy"); a.remove(); if (!ok) return aviso(t("noCopio")); } aviso(t("copiado")); }
    function quitar(d) { S.docs = S.docs.filter((x) => x !== d); G.quitar("foto." + d.id); guardar(); inicio(); }
    function ajustes() {
      const con = !S.sinFotos; return el("div", { class: "ajustes" }, el("p", { class: "ayuda", textContent: t("dondeDocs") }), el("label", { class: "marca" }, el("input", { id: "c-fotos", type: "checkbox", checked: con, onchange: (e) => { S.sinFotos = !e.target.checked; G.poner("sinFotos", S.sinFotos); } }), t("guardaFotos")),
        el("button", { id: "b-vaciar", class: "plano", textContent: t("vaciar"), onclick: (e) => { const b = e.currentTarget; if (!b.dataset.si) { b.dataset.si = 1; b.textContent = t("vaciarSi", { n: S.docs.length }); return; } for (const d of S.docs) G.quitar("foto." + d.id); S.docs = []; guardar(); inicio(); } }));
    }

    // 저장을 마친 서류를 남긴다. 자리가 모자라면 사진 없이 값만 남긴다
    async function archivar(r, d, res, tipo) {
      const f = S.foto, k = f ? Math.min(1, 1600 / Math.max(f.width, f.height)) : 1, x = A.ficha(r, d, res, k, X.otros(r)), chico = (n, ca) => { const z = n / Math.max(f.width, f.height), c = document.createElement("canvas"); c.width = Math.round(f.width * Math.min(1, z)); c.height = Math.round(f.height * Math.min(1, z)); const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(f, 0, 0, c.width, c.height); return ca ? c.toDataURL("image/jpeg", .6) : new Promise((ok) => c.toBlob(ok, "image/jpeg", .74)); };
      x.tipo = tipo; if (f && !S.sinFotos) { x.foto = await G.poner("foto." + x.id, await chico(1600)); if (x.foto) x.mini = chico(260, true); }
      S.docs.unshift(x); await guardar(); return x;
    }
    return { resumen, recientes, buscador, lista, ver, cosa, archivar, plata };
  }
  root.BIBLIOTECA = { crear };
})(self);
