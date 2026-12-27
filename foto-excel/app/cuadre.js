/* cuadre.js: 엑셀에 들어갈 줄의 합이 종이가 청구하는 금액과 같은지 본다. 쓰던 엑셀의 수식 열도 셈해 본다. 화면 없이 도는 계산만 둔다(tests/logica.js). */
(function (root) {
  "use strict";
  const { concept, cobro, tight } = root.TABLA || require("./tabla.js"), XL = root.XL || require("./xlsx.js");
  const val = (f, c) => { const x = f[c], p = x && x.text !== "" ? XL.parseNumber(String(x.text)) : null; return p ? p.v : null; }, redondo = (v) => Math.round(v * 100) / 100, igual = (a, b, n = 1) => Math.abs(a - b) <= .011 + n * .005;

  // "F4*G4", "SUM(F2:H2)-I2"처럼 같은 줄만 쓰는 쉬운 수식을 셈한다. 모르는 모양이면 null
  function calcula(texto, fila, celda) {
    let s = String(texto).replace(/\s+/g, ""), mal = false;
    const col = (l) => { let n = 0; for (const ch of l) n = n * 26 + ch.charCodeAt(0) - 64; return n; }, num = (l, r) => { if (+r !== fila) mal = true; return `(${celda(col(l)) ?? 0})`; };
    s = s.replace(/SUM\(\$?([A-Z]{1,3})\$?(\d+):\$?([A-Z]{1,3})\$?(\d+)\)/gi, (m, a, r1, b, r2) => { if (r1 !== r2 || +r1 !== fila) { mal = true; return "0"; } const L = []; for (let c = col(a.toUpperCase()); c <= col(b.toUpperCase()); c++) L.push(`(${celda(c) ?? 0})`); return `(${L.join("+")})`; });
    s = s.replace(/ROUND\((.*),\d\)/i, "($1)").replace(/\$?\b([A-Z]{1,3})\$?(\d+)\b/g, (m, a, r) => num(a, r)); if (mal || !/^[\d.+\-*/()]+$/.test(s)) return null;
    let i = 0; const suma = () => { let v = prod(); while (s[i] === "+" || s[i] === "-") v = s[i++] === "+" ? v + prod() : v - prod(); return v; }, prod = () => { let v = uno(); while (s[i] === "*" || s[i] === "/") v = s[i++] === "*" ? v * uno() : v / uno(); return v; }, uno = () => { if (s[i] === "-") { i++; return -uno(); } if (s[i] === "(") { i++; const v = suma(); i++; return v; } const m = /^[\d.]+/.exec(s.slice(i)); if (!m) return NaN; i += m[0].length; return +m[0]; };
    const v = suma(); return i === s.length && isFinite(v) ? v : null;
  }
  // 수식이 다른 수식 열을 쓰면 차례로 셈한다. de(c)는 그 줄에 적힌 값
  function valor(M, c, de, n = 0) { const hay = de(c); if (!M.f[c] || hay !== null) return hay; let mal = n > 6; const v = mal ? null : calcula(M.f[c], M.fila, (k) => { const x = valor(M, k, de, n + 1); if (x === null && M.f[k]) mal = true; return x; }); return mal ? null : v; }
  // 엑셀이 수식으로 채우는 열과, 이번 줄들에서 나올 값
  function formulas(r) {
    const M = r.modelo; if (!M) return [];
    return r.desc.columns.filter((c) => c.type === "formula" && M.f[c.c]).map((c) => { const v = r.m.rows.map((f) => valor(M, c.c, (k) => val(f, k))); return { c: c.c, name: c.name, v, s: v.every((x) => x !== null) ? redondo(v.reduce((a, b) => a + b, 0)) : null }; });
  }
  const DINERO = (n) => !/^(?:price|qty|disc|weight)$/.test(concept(n) || "") && !/\b(?:prendas|piezas|unidades|cajas|yardas|metros|libras|kilos|horas|kgs?|peso)\b/i.test(n) && (concept(n) === "amount" || /\b(?:cobrado|pagado|neto|recibe)\b/i.test(n));
  // 이름이 "Gasto", "Cobrar"처럼 낯설어도 수량에 단가를 곱하는 수식이면 돈이다
  const porPrecio = (r, c) => { const m = /^=?\(?\$?([A-Z]{1,2})\$?\d+\*\$?([A-Z]{1,2})\$?\d+\)?$/.exec(String(r.modelo.f[c]).replace(/\s/g, "")), n = (l) => [...l].reduce((a, ch) => a * 26 + ch.charCodeAt(0) - 64, 0); return !!m && [m[1], m[2]].some((l) => { const x = r.desc.columns.find((y) => y.c === n(l)); return x && concept(x.name) === "price"; }); };
  // 돈이 모이는 열을 고른다: 수식 열, 금액 열, 이름을 몰라도 합이 종이와 맞는 열, 한 줄짜리 쪽지는 항목들의 합
  function partes(r, t, cargos) {
    const N = r.cols.filter((c) => c.type === "number"), suma = (c, F) => { const v = F.map((f) => val(f, c.c)); return v.every((x) => x === null) ? null : redondo(v.reduce((a, b) => a + (b || 0), 0)); }, F = r.m.rows, O = r.original.filter((f) => Object.keys(f).length), con = (s) => s !== null && (igual(s, t, F.length) || !!combina(s, t, cargos, F.length));
    const f = formulas(r).filter((x) => (DINERO(x.name) || porPrecio(r, x.c)) && x.s !== null)[0]; if (f) return { f, cs: [], s: f.s };
    const a = N.find((c) => concept(c.name) === "amount"), L = a ? [a, ...N.filter((c) => c !== a)] : N, o = L.find((c) => con(suma(c, O.length ? O : F))) || a; if (o) return { cs: [o.c], s: suma(o, F), debil: !con(suma(o, O.length ? O : F)) };
    if (F.length === 1 && N.length < 9) { const v = N.map((c) => val(O[0] || F[0], c.c) || 0); for (let b = 3; b < 1 << N.length; b++) { const I = N.filter((_, i) => b >> i & 1); if (I.length > 1 && igual(I.reduce((x, c) => x + v[N.indexOf(c)], 0), t)) return { cs: I.map((c) => c.c), s: redondo(I.reduce((x, c) => x + (val(F[0], c.c) || 0), 0)) }; } }
    return null;
  }
  // 할인, 보증금, 운임 가운데 어느 것을 더하면 종이의 금액이 되는가
  function combina(s, t, cargos, n) { if (!cargos.length || cargos.length > 6) return null; for (let b = 1; b < 1 << cargos.length; b++) { const I = cargos.filter((_, i) => b >> i & 1); if (igual(s + I.reduce((a, x) => a + x.v, 0), t, n)) return I; } return null; }
  // estado: "ok" 맞음, "faltan" 표 밖의 금액을 더하면 맞음, "no" 맞지 않음, "" 견줄 것이 없음
  function cuadre(r) {
    const p = (r.papel = r.papel === undefined ? (() => { try { return cobro(r.cajas || []); } catch { return null; } })() : r.papel), t = p && p.t; if (!p || r.m.viene) return { estado: "", t: null };
    const q = partes(r, t, p.cargos); if (!q || q.s === null) return { estado: "", t };
    const base = { t, s: q.s, cs: q.cs, f: q.f || null, debil: !!q.debil, nombre: q.f ? q.f.name : r.cols.filter((c) => q.cs.includes(c.c)).map((c) => c.name).join(" + ") }; if (igual(q.s, t, r.m.rows.length)) return { ...base, estado: "ok" };
    const ya = r.m.rows.map((f) => Object.values(f).map((x) => tight(x?.text || "")).join(" ")), libres = p.cargos.filter((x) => !ya.some((s) => s.includes(tight(x.n)))), I = combina(q.s, t, libres, r.m.rows.length); return I ? { ...base, estado: "faltan", cargos: I } : { ...base, estado: "no" };
  }
  // 표 밖의 금액을 한 줄로 더할 때 어느 칸에 무엇을 넣는가
  function filaCargo(r, x) {
    const k = (n) => r.cols.find((c) => concept(c.name) === n), texto = k("desc") || r.cols.find((c) => c.type !== "number" && c.type !== "date" && !/^(party|docno|nit|code|unit|po)$/.test(concept(c.name) || "") && !r.m.rows.every((f) => f[c.c]?.shared || f[c.c]?.comun || f[c.c]?.none)), q = cuadre(r), o = {}; if (!texto) return null; o[texto.c] = x.n;
    if (q.f) { const c = k("qty"), p = k("price"); if (!c || !p) return null; o[c.c] = "1"; o[p.c] = String(x.v); if (calcula(r.modelo.f[q.f.c], r.modelo.fila, (z) => (o[z] === undefined ? null : +o[z])) !== x.v) return null; } else if (q.cs && q.cs.length === 1) o[q.cs[0]] = String(x.v); else return null; return o;
  }
  // 쓰던 엑셀이 서류 한 장을 한 줄로 적는 장부면(품명, 수량, 단가 열이 없고 번호나 상호와 금액이 있음) 여러 줄을 합계 한 줄로 모은다. 품명 열이 있으면 사람이 고를 때(forzar)만 모은다
  const DETALLE = /^(?:desc|code|style|size|qty|price|color|name|hours|debit|credit|in|out|cartons|pack|weight|extra|boxno|final)$/;
  function unir(r, cols, forzar) {
    const F = r.m.rows, k = (c) => concept(c.name), ks = r.desc.columns.map(k), a = cols.find((c) => c.type === "number" && k(c) === "amount"); if (r.desc.nuevo || r.m.viene || F.length < 2 || !a || !ks.some((x) => x === "docno" || x === "party") || (forzar ? ks.some((x) => /^(?:qty|price|code|style|size|hours|debit|credit|in|out|name)$/.test(x)) : ks.some((x) => DETALLE.test(x || "")))) return null;
    // 줄마다 번호나 날짜나 상호가 다르면 여러 서류를 적은 목록이다. 그런 것은 모으지 않는다
    const igual1 = (c) => new Set(F.map((f) => tight(f[c.c]?.text || "")).filter(Boolean)).size < 2; if (cols.some((c) => /^(?:docno|party|nit|date|customer)$/.test(k(c) || (c.type === "date" ? "date" : "")) && !igual1(c))) return null;
    const p = (() => { try { return cobro(r.cajas || []); } catch { return null; } })(), v = F.map((f) => val(f, a.c)), s = v.some((x) => x === null) ? null : redondo(v.reduce((x, y) => x + y, 0)), t = p ? p.t : (r.m.sums || []).find((x) => x.c === a.c && x.doc)?.doc ?? s; if (t === null || t === undefined) return null;
    const seguro = s !== null && (igual(s, t, F.length) || !!(p && combina(s, t, p.cargos, F.length))), o = {};
    for (const c of cols) {
      const L = F.map((f) => f[c.c]).filter(Boolean), con = L.filter((x) => x.text), y = con.find((x) => x.flags?.length) || con[0]; if (c === a) { o[c.c] = { text: t.toFixed(2).replace(/\.00$/, Number.isInteger(t) && F.every((f) => !/[.,]\d/.test(f[c.c]?.text || "")) ? "" : ".00"), num: t, flags: seguro || p && p.p > .97 && s === null ? [] : ["low"], qs: p ? [p.q] : undefined, none: false }; continue; }
      if (y && con.length === F.length && igual1(c)) { o[c.c] = { ...y }; continue; }
      if (c.type === "number" && k(c) === "tax" && con.length === F.length) { const z = F.map((f) => val(f, c.c)); if (!z.includes(null)) { const w = redondo(z.reduce((x, q) => x + q, 0)); o[c.c] = { text: String(w), num: w, flags: [], none: false }; continue; } }
      if (forzar && k(c) === "desc" && con.length) { const T = [...new Set(con.map((x) => x.text))]; o[c.c] = { text: T.slice(0, 3).join(", ") + (T.length > 3 ? "…" : ""), flags: [], qs: con[0].qs, none: false }; continue; }
      o[c.c] = { text: "", flags: [], none: true };
    }
    return { ...r.m, rows: [o], sums: [], totals: [], fuera: [], vacias: [], titulos: [], faltaCol: false, unida: F.length };
  }
  const api = { unir, cuadre, valor, formulas, calcula, filaCargo, combina };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.CUADRE = api;
})(typeof self !== "undefined" ? self : globalThis);
