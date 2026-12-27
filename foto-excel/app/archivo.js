/* archivo.js: 저장을 마친 서류를 이 기기에 남기고 다시 찾는다. 화면 없이 도는 계산만 둔다(tests/logica.js). 사진은 "foto.<id>"에 따로 두고, 목록에는 작은 그림만 둔다. */
(function (root) {
  "use strict";
  const { concept, norm, tight } = root.TABLA || require("./tabla.js"), XL = root.XL || require("./xlsx.js");
  const numero = (s) => { const p = XL.parseNumber(String(s ?? "")); return p ? p.v : null; };
  const PLAZO = /v[aá]lid[oa] hasta|vigen|fecha l[ií]mite|\bantes del?\b|납기|만기|\bvenc|\bvence|entrega|embarque|\bdue\b|\bship/i; // 받을 날이나 낼 날은 서류의 날짜가 아니다
  const clase = (c) => (c.type === "date" ? (PLAZO.test(c.name) ? "plazo" : "date") : concept(c.name));
  // 화폐는 서류에 적힌 표시로 안다. 과테말라 세금 번호(NIT)나 SAT가 적힌 서류는 표시가 없어도 케찰로 본다. 없으면 비워 두고, 서로 다른 화폐는 더하지 않는다
  const moneda = (textos) => { const s = textos.join("\n"); return /₩|\d\s?원(?![가-힣])/.test(s) || /공급가액|세\s?액|합계\s?금액|거래\s*명\s*세/.test(s) && !/\$|USD|GTQ|(?:^|\s)Q\s?\d/m.test(s) ? "₩" : /€|\bEUR\b/.test(s) ? "€" : /(?:US\$|\$)\s?\d|\bUSD\b/.test(s) ? "$" : /(?:^|[\s:])(?:Q|GTQ)\.?\s?\d/m.test(s) || /\bN\.?I\.?T\b|\bSAT\b|\bGuatemala\b/i.test(s) ? "Q" : ""; };

  // 확인을 마친 r에서 남길 것만 뽑는다. sitios는 줄마다 사진 속 자리(네모 네 점)
  function ficha(r, d, res, escala, otros) {
    const cols = r.cols.map((c) => ({ n: c.name, t: c.type, k: clase(c), c: c.c })), filas = r.m.rows.map((f) => r.cols.map((c) => String(f[c.c]?.text ?? ""))), propia = (f, c) => f[c.c]?.qs?.length && !f[c.c].shared && !f[c.c].comun;
    const sitios = r.m.rows.map((f) => { const p = r.cols.filter((c) => propia(f, c)).flatMap((c) => f[c.c].qs.flat()); if (!p.length) return null; const qs = r.cols.filter((c) => propia(f, c)).flatMap((c) => f[c.c].qs), izq = qs.reduce((a, q) => (q[0][0] < a[0][0] ? q : a)), der = qs.reduce((a, q) => (q[1][0] > a[1][0] ? q : a)); return [izq[0], der[1], der[2], izq[3]].map((v) => v.map((n) => Math.round(n * escala))); });
    const ia = cols.findIndex((c) => c.k === "amount"), x = { id: r.id, at: Date.now(), nombre: d.nombre, hoja: d.hoja, destino: d.id, ajeno: !d.propio, a: res.start, b: res.end, trabajo: res.trabajo, cols, filas, sitios, celdas: r.m.rows.map((f) => r.cols.map((c) => (propia(f, c) ? [f[c.c].qs[0][0], f[c.c].qs[0][1], f[c.c].qs[0][2], f[c.c].qs[0][3]].flat().map((n) => Math.round(n * escala)) : null))), otros: otros || {}, moneda: ia < 0 && !r.m.gran ? "" : moneda((r.cajas || []).map((c) => c.text)) };
    const papel = (!r.m.viene && r.papel) || null, sumadas = r.cuadre && r.cuadre.cs && r.cuadre.cs.length > 1 && !r.cuadre.debil ? r.cuadre.cs : null; if (ia < 0 && r.modelo) { const f = r.desc.columns.find((c) => c.type === "formula" && r.modelo.f[c.c] && concept(c.name) === "amount"); if (f) x.fx = { f: r.modelo.f[f.c], c: f.c, F: r.modelo.f, fila: r.modelo.fila }; } if (sumadas) x.partes = sumadas.map((c) => cols.findIndex((k) => k.c === c)); if (!x.moneda && (x.fx || x.partes || papel?.t)) x.moneda = moneda((r.cajas || []).map((c) => c.text));
    x.comun = ia >= 0 && filas.length > 1 && r.m.rows.every((f) => f[r.cols[ia].c]?.shared || f[r.cols[ia].c]?.comun); const kg = ia < 0 && r.m.gran ? cols.findIndex((c, i) => c.t === "number" && [r.original || [], r.m.rows].some((F) => { const v = F.map((f) => numero(f[c.c]?.text)).filter((n) => n !== null); return v.length && Math.abs(v.reduce((a, b) => a + b, 0) - r.m.gran) < .02; })) : -1;
    // 합계 열이 없는 한 줄짜리 서류("Efectivo 1,250.00 | Cheques 3,780.65 | Total 5,030.65"): 더해서 합계가 되는 칸들을 찾아 둔다
    if (kg < 0 && ia < 0 && r.m.gran && filas.length === 1) { const N = cols.map((c, i) => [i, c.t === "number" ? numero(filas[0][i]) : null]).filter(([, v]) => v !== null).slice(0, 8); for (let b = 3; b < 1 << N.length && !x.partes; b++) { const I = N.filter((_, i) => b >> i & 1); if (I.length > 1 && Math.abs(I.reduce((a, [, v]) => a + v, 0) - r.m.gran) < .011) x.partes = I.map(([i]) => i); } }
    if (kg >= 0) { x.partes = [kg]; if (/^(?:weight|cartons|qty|pack|hours|extra)$/.test(cols[kg].k || "")) x.medida = cols[kg].n; } else if (ia < 0 && r.m.gran) { resumen(x); x.base = x.total; x.gran = r.m.gran; } else if (r.m.gran) { resumen(x); if (x.total !== null && (r.m.sums || []).some((s) => s.sub)) { x.base = x.total; x.gran = r.m.gran; } } if (!x.gran && papel?.t) { resumen(x); if (x.total !== papel.t && (x.total === null || r.cuadre && r.cuadre.estado === "faltan")) { x.base = x.total; x.gran = papel.t; } } return resumen(x);
  }
  // 서류의 상호, 번호, 날짜, 합계를 줄에서 다시 뽑는다. 엑셀에 그 열이 없으면 서류에서 읽은 것(otros)을 찾기용으로만 쓴다
  const LIQUIDO = /^(?:l[ií]quido|neto(?!\s*(?:kg|lb|peso|qq|ton))|sueldo l[ií]quido|salario l[ií]quido|net pay|실수령)/i; // 급여표에서 사람이 받는 돈
  function resumen(x) {
    const dela = (k) => { const i = x.cols.findIndex((c) => c.k === k && !(k === "party" && c.t === "number")), v = i < 0 ? "" : (x.filas.find((f) => f[i]) || [])[i]; return (k === "party" && v && !/\p{L}{2}/u.test(v) ? "" : v) || x.otros?.[k] || ""; }, neto = x.cols.findIndex((c) => c.t === "number" && LIQUIDO.test(c.n)), ia = neto >= 0 ? neto : x.cols.findIndex((c) => c.k === "amount"), v = ia < 0 ? [] : x.filas.map((f) => numero(f[ia])).filter((n) => n !== null);
    const suma = (L) => Math.round(L.reduce((a, b) => a + b, 0) * 100) / 100; if (!v.length && x.partes) for (const k of x.partes) v.push(...x.filas.map((f) => numero(f[k])).filter((n) => n !== null)); if (!v.length && x.fx && (root.CUADRE || typeof require === "function")) { const C = root.CUADRE || require("./cuadre.js"), w = x.filas.map((f) => C.valor({ f: x.fx.F || { [x.fx.c ?? 0]: x.fx.f }, fila: x.fx.fila }, x.fx.c ?? 0, (c) => { const i = x.cols.findIndex((k) => k.c === c); return i < 0 ? null : numero(f[i]); })); if (w.every((n) => n !== null)) v.push(...w); }
    x.total = !v.length ? null : x.comun ? v[0] : suma(v); if (x.gran) x.total = x.base === null || x.base === undefined || x.total === null ? x.gran : suma([x.gran, x.total, -x.base]); /* 할인이나 운임까지 더한 청구 금액. 저장한 뒤 값을 고치면 고친 만큼만 달라진다 */ x.prov = dela("party"); x.docno = dela("docno"); x.fecha = /^\d{4}-\d\d-\d\d$/.test(dela("date")) ? dela("date") : ""; return x;
  }
  const iso = (at) => { const d = new Date(at); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  const dia = (d) => d.fecha || (d.otros?.mes ? d.otros.mes + "-28" : iso(d.at)); // "Noviembre de 2026"만 적힌 서류는 그 달에 둔다
  const enDinero = (d) => (d.medida ? null : d.total); // 킬로나 상자의 합은 돈이 아니다
  const mesDe = (d) => ["es", "en", "ko"].map((l) => new Date(dia(d) + "T12:00:00").toLocaleDateString(l, { month: "long" })).join(" ");
  const col = (d, k) => d.cols.findIndex((c) => c.k === k);
  const nombreDe = (d, f) => { const i = col(d, "desc"); return i < 0 ? "" : f[i]; };
  function precio(d, f) { const p = col(d, "price"), q = col(d, "qty"), a = col(d, "amount"); if (p >= 0) return numero(f[p]); const x = q < 0 ? null : numero(f[q]), y = a < 0 ? null : numero(f[a]); return x > 0 && y !== null ? Math.round(y / x * 10000) / 10000 : null; }

  const solo = (v) => String(v).replace(/[^\d.]/g, "").replace(/\.0+$/, "").replace(/(\.\d*?)0+$/, "$1") || "-";
  // 낱말이 모두 든 줄을 찾는다. 상호, 번호, 파일 이름만 맞으면 서류를 찾은 것으로 본다
  function buscar(docs, q) {
    const w = /^[\s\dQ$₩.,]+$/.test(q) && /\d/.test(q) ? [numero(q) !== null && /[.,]/.test(q) ? String(numero(q)) : q.replace(/[^\d.]/g, "")] : String(q).trim().split(/\s+/).map((x) => (/[-/.]/.test(x) ? "=" + tight(x) : norm(x))).filter((x) => x.length > (x[0] === "=" ? 1 : 0)); if (!w.length) return { filas: [], docs: [] }; const filas = [], hojas = [];
    // 낱말의 첫머리부터 맞아야 찾은 것이다. "H-20"처럼 줄표가 든 번호는 통째로 견준다
    const partes = (s) => { const t = String(s ?? "").split(/\s+/); return { p: norm(s).split(" "), j: t.map(tight), n: norm(s) }; }, hay = (T, x) => (x[0] === "=" ? T.j.some((y) => y.startsWith(x.slice(1))) : T.p.some((y) => y.startsWith(x)) || T.j.some((y) => y.startsWith(x)) || (/[가-힣]/.test(x) && T.n.includes(x)));
    // "26 dic", "12월 26일": 날짜로 찾는 것
    const dm = /^(\d{1,2})\s+(?:de\s+)?([a-z]{3,})$/.exec(norm(q)) || (/^([a-z]{3,})\s+(\d{1,2})$/.exec(norm(q)) || []).slice(0, 3).reverse().filter((_, i, L) => L.length === 3).slice(0, 2).reduce((a, x) => a.concat(x), [""]), ko = /^(\d{1,2})월\s*(\d{1,2})일$/.exec(String(q).trim());
    const pideDia = (d) => { if (ko) return +dia(d).slice(5, 7) === +ko[1] && +dia(d).slice(8) === +ko[2]; return dm.length > 2 && dm[1] && +dia(d).slice(8) === +dm[1] && norm(mesDe(d)).split(" ").some((m) => m.startsWith(dm[2])); }, esDia = !!ko || (dm.length > 2 && ["es", "en"].some((l) => [...Array(12)].some((_, m) => norm(new Date(2026, m, 15).toLocaleDateString(l, { month: "long" })).startsWith(dm[2]))));
    for (const d of docs) {
      if (esDia) { if (pideDia(d)) hojas.push(d); continue; }
      const T = partes([d.prov, d.docno, d.nombre, dia(d), mesDe(d)].join(" ")), cab = (x) => hay(T, x) || (d.total !== null && (String(d.total) === x || /^\d{3,}$/.test(x) && String(Math.trunc(d.total)) === x)) || (x.length > 2 && tight(d.docno).startsWith(x.replace("=", ""))); if (w.every(cab)) hojas.push(d);
      d.filas.forEach((f, i) => { const V = partes(f.filter((v, j) => !/^(party|docno|date)$/.test(d.cols[j].k || "")).join(" ")), nu = (x, sin) => /^\d[\d.]*$/.test(x) && f.some((v, j) => !(sin && /^(party|docno|date)$/.test(d.cols[j].k || "")) && (solo(v) === solo(x) || numero(v) === +x)); if (w.every((x) => hay(V, x) || cab(x) || nu(x)) && w.some((x) => hay(V, x) || nu(x, true))) filas.push({ d, i }); });
    }
    return { filas, docs: hojas };
  }
  // 화폐 표시가 없는 서류는 어느 쪽과도 견줄 수 있다
  const igualM = (a, b) => !a || !b || a === b;
  // 저장한 서류에서 수량 × 단가가 금액과 맞지 않는 줄. 서류 대부분이 맞을 때만 알린다
  function noCuadra(d) { const q = col(d, "qty"), p = col(d, "price"), a = col(d, "amount"); if (q < 0 || p < 0 || a < 0 || col(d, "disc") >= 0) return []; const v = d.filas.map((f) => [q, p, a].map((k) => numero(f[k]))).map(([x, y, z], i) => (x === null || y === null || z === null ? null : { i, ok: Math.abs(x * y - z) <= Math.max(.0151, .006) })).filter(Boolean), mal = v.filter((x) => !x.ok); return mal.length <= v.length / 2 ? mal.map((x) => x.i) : []; }
  // 회계용 한 달 목록의 숫자: 부가세 열이 있으면 세금과 세금 뺀 금액
  function impuesto(d) { const k = col(d, "tax"); if (k < 0) return null; const v = d.filas.map((f) => numero(f[k])).filter((x) => x !== null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) * 100) / 100 : null; }
  const numeroDe = (d) => { const i = col(d, "po"); return d.docno || (i < 0 ? "" : (d.filas.find((f) => f[i]) || [])[i] || ""); };
  const porNombre = (d, n) => { const i = d.cols.findIndex((c) => norm(c.n) === n); return i < 0 ? "" : (d.filas.find((f) => f[i]) || [])[i] || ""; };
  // 한 계산서 안에서 같은 이름이 두 값이면(사이즈마다 값이 다른 밑창) 오르내린 것이 아니다
  const unico = (d, n, cod) => new Set(d.filas.filter((f) => tight(nombreDe(d, f)) === tight(n) && (cod === undefined || clave(d, f) === cod)).map((f) => precio(d, f)).filter((p) => p > 0)).size < 2;
  // 같은 물건을 산 기록. 최근 것부터
  const clave = (d, f) => ["style", "code", "size"].map((k) => { const i = col(d, k); return i < 0 ? "" : tight(f[i]); }).join("|"); // 품명이 같아도 스타일이나 코드가 다르면 다른 물건이다
  function precios(docs, nombre, cod) { const k = tight(nombre), o = []; if (k.length < 2) return o; for (const d of docs) d.filas.forEach((f, i) => { if (tight(nombreDe(d, f)) !== k || (cod !== undefined && clave(d, f) !== cod)) return; const p = precio(d, f); if (p !== null && p > 0) o.push({ d, i, p, dia: dia(d) }); }); return o.sort((a, b) => (a.dia < b.dia ? 1 : a.dia > b.dia ? -1 : b.d.at - a.d.at)); }
  // 지난번 값과 1% 넘게 다르면 알려 준다. 화폐가 다르거나 더 나중 날짜의 서류면 비교하지 않는다
  function antes(docs, nombre, ahora, hoy, mon, cod) { if (!(ahora > 0)) return null; const x = precios(docs, nombre, cod).find((v) => (!hoy || v.dia <= hoy) && igualM(v.d.moneda, mon)); if (!x || !unico(x.d, nombre, cod) || Math.abs(ahora / x.p - 1) < .01) return null; return { ...x, cambio: Math.round((ahora / x.p - 1) * 100) || (ahora > x.p ? 1 : -1) }; }
  // 최근 서류에서 지난번과 값이 달라진 물건. 물건마다 마지막 구매 하나만
  function cambios(docs, max) { const o = [], ya = new Set(); for (const d of docs) for (const f of d.filas) { const n = nombreDe(d, f), cod = clave(d, f), k = tight(n) + "|" + cod; if (tight(n).length < 2 || ya.has(k)) continue; ya.add(k); const P = precios(docs, n, cod), p = [P[0], P.find((y) => y.d !== P[0].d)]; if (!p[1] || p.some((y) => !unico(y.d, n, cod)) || !igualM(p[0].d.moneda, p[1].d.moneda) || Math.abs(p[0].p / p[1].p - 1) < .01) continue; o.push({ n, p: p[0], cambio: Math.round((p[0].p / p[1].p - 1) * 100) || (p[0].p > p[1].p ? 1 : -1) }); } return o.sort((a, b) => Math.abs(b.cambio) - Math.abs(a.cambio)).slice(0, max); }
  // 같은 서류를 또 저장하려는지: 상호와 번호가 같거나, 상호가 없는 서류면 같은 종류의 엑셀에 거의 같은 줄들이 이미 있다
  const huella = (v) => tight(v).replace(/^0+(?=\d)/, "");
  function repetido(docs, r) {
    const c = (k) => { const x = r.cols.find((c) => concept(c.name) === k); return x ? tight(r.m.rows.map((f) => f[x.c]?.text).find(Boolean) || "") : ""; }, n = c("docno"), p = c("party");
    if (n.length > 2 && p) return docs.find((d) => tight(d.docno) === n && tight(d.prov) === p) || null;
    const L = r.m.rows.map((f) => r.cols.map((k) => (k.type === "number" ? String(numero(f[k.c]?.text) ?? "") : huella(f[k.c]?.text || ""))).filter((v) => v.length > 1)).filter((f) => f.length > 2); if (L.length < 2) { const F = L[0]; if (!F || r.m.rows.length > 1 || F.length < 4) return null; return docs.find((d) => d.filas.length === 1 && dia(d) === (r.cols.filter((c) => c.type === "date").map((c) => r.m.rows[0][c.c]?.text)[0] || "") && (() => { const S = new Set(d.filas[0].map((v, j) => (d.cols[j].t === "number" ? String(numero(v) ?? "") : huella(v)))); return F.every((v) => S.has(v)); })()) || null; }
    return docs.find((d) => { const S = d.filas.map((f) => new Set(f.map((v, j) => (d.cols[j].t === "number" ? String(numero(v) ?? "") : huella(v))))); return L.filter((f) => S.some((s) => f.every((v) => s.has(v)))).length >= Math.max(2, L.length * .6); }) || null;
  }

  // 엑셀 파일 자체에 이미 같은 줄들이 있는지. 앱의 목록에서 지운 서류나 다른 곳에서 적은 줄도 잡는다
  function enExcel(x, r) {
    const h = (c, v) => (v === null || v === undefined || v === "" ? "" : c.type === "number" || typeof v === "number" ? String(numero(v) ?? "") : huella(String(v))), C = r.cols.filter((c) => !c.nueva), F = x.filas.slice(-3000).map((f) => Object.fromEntries(C.map((c) => [c.c, h(c, f.v[c.c])])));
    const L = r.m.rows.map((f) => C.map((c) => [c.c, h(c, f[c.c]?.text)]).filter(([, v]) => v.length > 1)).filter((f) => f.length > 2); return (L.length > 1 || L.length === 1 && r.m.rows.length === 1 && L[0].length > 3) && L.filter((f) => F.some((g) => f.every(([c, v]) => g[c] === v))).length >= L.length * .6;
  }

  // 새 엑셀의 이름: 서류 종류로 짓는다. 모르면 거래처
  const TIPOS = [[/planilla de (?:salario|sueldo|pago)|\bsueldos\b|payroll|급여/i, ["Planilla", "Payroll", "급여"]], [/k[aá]rdex|수불부/i, ["Kárdex", "Stock card", "수불부"]], [/packing\s*list|lista de empaque|패킹/i, ["Packing list", "Packing list", "패킹리스트"]], [/planilla|horas|hours|근무|잔업/i, ["Horas", "Hours", "근무 시간"]], [/inventario|inventory|existencia|재고/i, ["Inventario", "Inventory", "재고"]], [/factura|invoice|세금계산서/i, ["Facturas", "Invoices", "세금계산서"]], [/corte de caja|caja del d[ií]a/i, ["Caja del día", "Daily cash", "일일 현금"]], [/거래\s*명\s*세/i, ["Facturas", "Invoices", "거래명세서"]], [/purchase\s*order|orden de compra|발주/i, ["Órdenes", "Purchase orders", "발주서"]], [/recibo|ticket(?! de )|receipt|영수증/i, ["Recibos", "Receipts", "영수증"]], [/env[ií]o|remisi[oó]n|delivery/i, ["Envíos", "Deliveries", "납품서"]]];
  const enIdioma = (n, l) => { const x = TIPOS.find((y) => y[1][0] === n); return x ? x[1][{ es: 0, en: 1, ko: 2 }[l] ?? 0] : n; };
  // 흔한 종류가 아니면 서류 맨 위에 적힌 제목을 그대로 이름으로 쓴다("REPORTE DE CORTE" → "Reporte de corte")
  const TITULO = /^(?:reporte|libro de|corte de caja|caja del|comisiones|pedido|planilla de|ticket de|gr[aá]fica|cuadro|producci[oó]n por|lista de|carta de porte|plan de|orden de|recepci[oó]n|relaci[oó]n|detalle|programa|despacho|salida|entrada|acta|tarjeta|k[aá]rdex|boleta|comprobante|pase|vale|nota|control|hoja|auditor[ií]a|registro|listado|informe|solicitud|constancia|estado de|cotizaci[oó]n|presupuesto|bit[aá]cora|requisici[oó]n|liquidaci[oó]n|resumen|formulario|ficha|gu[ií]a|report|daily|weekly|statement|quotation|quote|summary|audit|inspection|shipping|delivery|cutting|production|voucher|cheque|p[oó]liza)\b/i;
  const EN_TITULO = /\s(?:REPORTE|GR[AÁ]FICA|PLANILLA|TICKET|LISTA|TARJETA|BOLETA|COMPROBANTE|PASE|VALE|CONTROL|HOJA|REGISTRO|LISTADO|INFORME|SOLICITUD|CONSTANCIA|ESTADO) DE\b/;
  const titulo = (textos) => { const x = textos.slice(0, 10).map((v) => { const k = v.search(EN_TITULO); return (k > 0 ? v.slice(k) : v).trim(); }).map((v) => v.split(/\s[-–—|]\s|\s*·|\s+(?:del?\s+)?\d|\s*[(:#]|\s+n[oº°]\.?\s|\s+[A-Z]{1,4}-?\d/i)[0].trim()).find((v, i) => TITULO.test(v) && !(/[:：]\s*\S/.test(textos[i]) && /\d/.test(textos[i].split(/[:：]/)[1]) && /orden|pedido|env[ií]o/i.test(v)) && !/^(?:detalle|entrada|salida|nota|control|programa|registro|resumen|vale|report|summary|delivery|production|quote)s?$/i.test(v) && v.length > 4 && v.length < 40 && !/\d{2}|\bn[oº°]\.?$|^(?:hoja|cheque)$|^vale (?:q|gtq|por)$/i.test(v)); return x ? (x[0].toUpperCase() + x.slice(1).toLowerCase()).replace(/[\s,;.:-]+$/, "").replace(/(^|\s)dia$/, "$1día") : ""; };
  const tipo = (textos, l) => { const de = (s) => TIPOS.map(([re, n]) => [s.search(re), n]).filter((v) => v[0] >= 0).sort((a, b) => a[0] - b[0])[0], h = titulo(textos), w = !(h && textos.slice(0, 3).some((v) => tight(v).includes(tight(h)))) && textos.slice(0, 5).find((v) => /^\W*(?:packing\s*list|factura|invoice|recibo|receipt)(?:\s+(?:n[oº°]|#|electr|comercial|commercial|cambiaria|especial|peque).*|\W*)$/i.test(v)), x = (w ? de(w) : null) || de(h) || (textos.slice(0, 4).some((v) => /^\s*(?:tarjeta\s*)?(?:de\s*)?k[aá]rdex/i.test(v)) ? de("kardex") : null) || (h ? null : (textos.slice(0, 16).some((v) => /^\W*(?:factura|invoice)\b(?!.*(?:orden|order|ref))/i.test(v)) ? de("factura") : null) || de(textos.join("\n"))); return x ? x[1][{ es: 0, en: 1, ko: 2 }[l] ?? 0] : h; };
  // 종류를 모르는 서류는 맨 위에 적힌 제목으로 서류철 이름을 짓는다("Huevos fiados")
  const encabezado = (textos) => { const x = textos.slice(0, 3).map((v) => v.replace(/\s*[-–—,(|].*$/, "").replace(/\s+\d[\d/.-]*$/, "").trim()).find((v) => (v.match(/\p{L}/gu) || []).length >= 5 && v.length < 41 && !/[:：@]|\d{3}|\b(?:tel|calle|avenida|zona|aldea|colonia|nit)\b/i.test(v)); return x ? (/^[^a-záéíóúñ]+$/.test(x) ? x[0] + x.slice(1).toLowerCase() : x) : ""; };
  const meses = (docs) => [...new Set(docs.map((d) => dia(d).slice(0, 7)))].sort().reverse();
  // 한 달에 쓴 돈에는 계산서, 영수증, 납품서처럼 돈을 낸 서류만 넣는다. 급여, 발주, 견적, 개수를 적은 서류의 합계는 더하지 않는다
  const NO_COMPRA = /^(?:horas|hours|근무|packing|패킹|inventar|inventory|재고|reporte|planilla|payroll|급여|k[aá]rdex|stock card|수불|estado|voucher|cheque|[oó]rdenes|orden de|purchase|발주|cuadro|cotiza|presupuesto|quot|견적|requisici|solicitud|ticket de|producci|gr[aá]fica|lista|control|plan de|programa|hoja de|detalle|resumen|libro|asistencia|attendance|liquidaci)/i;
  const esCompra = (d) => !NO_COMPRA.test(d.tipo || "") && (d.moneda === "₩" || col(d, "price") >= 0 || !!d.gran || (() => { const i = col(d, "amount"); return i >= 0 && (/Q|\$|importe|monto|valor|amount|금액/i.test(d.cols[i].n) || d.filas.some((f) => /[.,]\d\d?$/.test(f[i]))); })());
  function mes(docs, m) {
    const L = docs.filter((d) => dia(d).slice(0, 7) === m), sumas = {}, prov = {}, conCompra = new Set(docs.filter(esCompra).map((d) => d.destino)); let cuantos = 0, fuera = 0; const tipos = {};
    const M = [...new Set(L.filter((d) => enDinero(d) !== null && d.moneda).map((d) => d.moneda))], de = (d) => d.moneda || (M.length === 1 ? M[0] : ""); // 화폐 표시가 없는 서류는 그 달의 화폐가 하나뿐이면 그 화폐로 센다
    const contados = new Set(); for (const d of L) if (enDinero(d) !== null && !(esCompra(d) || d.ajeno && conCompra.has(d.destino))) fuera++; else if (enDinero(d) !== null) { cuantos++; contados.add(d); const m = de(d), kt = (d.tipo || "") + "|" + m; (tipos[kt] = tipos[kt] || { n: d.tipo || "", m, v: 0, c: 0 }).v += d.total; tipos[kt].c++; sumas[m] = (sumas[m] || 0) + d.total; const k = m + "|" + (tight(d.prov) || ""); (prov[k] = prov[k] || { n: d.prov, moneda: m, v: 0, c: 0 }).v += d.total; prov[k].c++; }
    return { docs: L, contados, de, cuantos, fuera, sinTotal: L.filter((d) => enDinero(d) === null).length, tipos: Object.values(tipos).map((x) => ({ ...x, v: Math.round(x.v * 100) / 100 })).sort((a, b) => b.v - a.v), filas: L.reduce((a, d) => a + d.filas.length, 0), sumas: Object.entries(sumas).map(([m, v]) => ({ m, v: Math.round(v * 100) / 100 })).sort((a, b) => b.v - a.v), prov: Object.values(prov).sort((a, b) => b.v - a.v) };
  }
  const tsv = (d) => [d.cols.map((c) => c.n), ...d.filas].map((f) => f.map((v) => String(v).replace(/[\t\n]/g, " ")).join("\t")).join("\n");
  // 쓰던 엑셀 가운데 이 서류의 제목과 더 잘 맞는 것
  function mejor(destinos, actual, rotulos, desc) { let b = null; const L = rotulos.filter(Boolean); if (L.length < 2) return null; for (const d of destinos) { if (d === actual || d.tipo === "pc") continue; let c; try { c = desc(d).columns.filter((x) => x.type !== "formula" && !x.seq); } catch { continue; } const n = L.filter((l) => c.some((k) => root.TABLA.labelScore(l, k, {}) >= .8)).length, s = n / Math.max(L.length, 1); if (n >= 2 && s >= .75 && (!b || s > b.s)) b = { d, s }; } return b && b.d; }

  const api = { PLAZO, enIdioma, enDinero, unico, encabezado, enExcel, igualM, noCuadra, impuesto, porNombre, numeroDe, ficha, resumen, buscar, precios, antes, cambios, repetido, meses, mes, tsv, precio, nombreDe, dia, mejor, tipo, numero, moneda };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.ARCHIVO = api;
})(typeof self !== "undefined" ? self : globalThis);
