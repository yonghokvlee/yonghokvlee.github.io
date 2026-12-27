/* xlsx.js: 기존 엑셀 파일을 다시 만들지 않고, 필요한 행만 XML에 끼워 넣는다.
 * 그림, 차트, 매크로, 서식, 다른 탭은 원본 바이트 그대로 남는다. */
(function (root) {
  "use strict";
  const ff = root.fflate || require("./fflate.js");
  const dec = new TextDecoder("utf-8"), enc = new TextEncoder();

  class XlsxError extends Error {
    constructor(code, detail) { super(code + (detail ? ": " + detail : "")); this.code = code; this.detail = detail; }
  }

  // ---------- 작은 도구 ----------
  const unesc = (s) => s.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(lt|gt|amp|quot|apos));/gi, (m, h, d, n) =>
    h ? String.fromCodePoint(parseInt(h, 16)) : d ? String.fromCodePoint(+d) : { lt: "<", gt: ">", amp: "&", quot: '"', apos: "'" }[n.toLowerCase()]);
  const esc = (s) => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const attr = (a, name) => { const m = new RegExp("(?:^|\\s)" + name + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\')').exec(a || ""); return m ? unesc(m[1] ?? m[2]) : undefined; };
  const setAttr = (a, name, v) => {
    const re = new RegExp("(^|\\s)" + name + '\\s*=\\s*(?:"[^"]*"|\'[^\']*\')');
    return re.test(a) ? a.replace(re, (m, sp) => `${sp}${name}="${esc(v)}"`) : `${a.replace(/\s+$/, "")} ${name}="${esc(v)}"`;
  };
  const colNum = (s) => { let n = 0; for (const ch of s) n = n * 26 + ch.charCodeAt(0) - 64; return n; };
  const colName = (n) => { let s = ""; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = (n - m - 1) / 26; } return s; };
  const splitRef = (ref) => { const m = /^\$?([A-Z]+)\$?(\d+)$/.exec(ref); return m && { c: colNum(m[1]), r: +m[2] }; };
  const textOf = (xml) => { let s = ""; xml = xml.replace(/<rPh\b[\s\S]*?<\/rPh>/g, ""); for (const m of xml.matchAll(/<t\b[^>]*?(?:\/>|>([\s\S]*?)<\/t>)/g)) s += m[1] ? unesc(m[1]) : ""; return s.replace(/_x([0-9A-F]{4})_/g, (m, h) => String.fromCharCode(parseInt(h, 16))); };
  const blank = (v) => v === null || v === undefined || (typeof v === "string" && v.trim() === "");

  // ---------- 날짜 ----------
  const isoToSerial = (iso, d1904) => {
    const m = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/.exec(String(iso).trim());
    if (!m) return null;
    const t = Date.UTC(+m[1], +m[2] - 1, +m[3]), d = new Date(t);
    if (d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3]) return null;
    const day = Math.round((t - Date.UTC(1899, 11, 30)) / 864e5) - (d1904 ? 1462 : 0);
    if (day < 1) return null;
    return day + ((+m[4] || 0) * 3600 + (+m[5] || 0) * 60 + (+m[6] || 0)) / 86400;
  };
  const serialToIso = (n, d1904) => {
    const ms = Math.round((n + (d1904 ? 1462 : 0)) * 86400) * 1000, d = new Date(Date.UTC(1899, 11, 30) + ms);
    if (isNaN(d)) return String(n);
    const s = d.toISOString();
    if (n < 1) return s.slice(11, 16);
    return s.slice(0, 10) + (n % 1 > 1e-6 ? " " + s.slice(11, 16) : "");
  };
  const isDateFmt = (id, code) => {
    if ((id >= 14 && id <= 22) || (id >= 27 && id <= 36) || (id >= 45 && id <= 47) || (id >= 50 && id <= 58)) return true;
    if (!code) return false;
    const c = code.split(";")[0].replace(/"[^"]*"|\\.|\[(?!h|m|s)[^\]]*\]|_.|\*./gi, "");
    return /[ymdhs]/i.test(c) && !/general/i.test(c) && !/[0#]/.test(c.replace(/s\.0+/gi, ""));
  };

  // ---------- 수식 참조 이동 ----------
  const REF = /"(?:[^"]|"")*"|((?:'(?:[^']|'')+'|(?:\[\d+\])?[A-Za-z_\u0080-\uffff][\w.\u0080-\uffff]*)!)?(?:(\$?[A-Z]{1,3})(\$?)(\d+)(?::(\$?[A-Z]{1,3})(\$?)(\d+))?|(\$?)(\d+):(\$?)(\d+))(?![\w(.!\u0080-\uffff])|[A-Za-z_\u0080-\uffff][\w.\u0080-\uffff]*(?:\[[^\]]*\])?|\d+(?:\.\d+)?(?:E[+-]?\d+)?/g;
  // fn(startRow, endRow|null, {prefix, abs1, abs2}) -> [start, end] 또는 null(그대로)
  function mapRefs(f, fn) {
    return f.replace(REF, (m, pre, c1, a1, r1, c2, a2, r2, ra1, rr1, ra2, rr2) => {
      if (r1 !== undefined) {
        const out = fn(+r1, r2 === undefined ? null : +r2, { prefix: pre, abs1: !!a1, abs2: !!a2, c1, c2 });
        if (!out) return m;
        return (pre || "") + c1 + a1 + out[0] + (r2 === undefined ? "" : ":" + c2 + a2 + out[1]);
      }
      if (rr1 !== undefined) {
        const out = fn(+rr1, +rr2, { prefix: pre, abs1: !!ra1, abs2: !!ra2 });
        return out ? (pre || "") + ra1 + out[0] + ":" + ra2 + out[1] : m;
      }
      return m;
    });
  }
  const translate = (f, d) => mapRefs(f, (a, b, i) => [i.abs1 ? a : a + d, b === null ? null : i.abs2 ? b : b + d]);
  // 열 방향까지 옮기기(공유 수식 풀기용)
  function translate2(f, dr, dc) {
    const col = (c) => (c[0] === "$" ? c : colName(colNum(c) + dc));
    return f.replace(REF, (m, pre, c1, a1, r1, c2, a2, r2) => r1 === undefined ? m :
      (pre || "") + col(c1) + a1 + (a1 ? r1 : +r1 + dr) + (r2 === undefined ? "" : ":" + col(c2) + a2 + (a2 ? r2 : +r2 + dr)));
  }
  const prefixSheet = (p) => p && p.slice(0, -1).replace(/^'|'$/g, "").replace(/''/g, "'");
  // k가 음수면 at 앞의 |k|줄이 지워진 것이다. 지워진 줄 하나만 가리키던 수식은 옮길 수 없다
  const shiftPair = (a, b, at, k) => { if (k < 0) { const d0 = at + k, fuera = (x) => x >= d0 && x < at; if (b === null) { if (fuera(a)) throw new XlsxError("cannot_shift", "ref"); return [a >= at ? a + k : a, null]; } const p = fuera(a) ? d0 : a >= at ? a + k : a, q = fuera(b) ? d0 - 1 : b >= at ? b + k : b; if (q < p) throw new XlsxError("cannot_shift", "ref"); return [p, q]; } return [a >= at ? a + k : a, b === null ? null : b >= at ? b + k : b]; };
  const shiftFormula = (f, at, k, own, sheet) => mapRefs(f, (a, b, i) => (i.prefix ? prefixSheet(i.prefix) === sheet : own) ? shiftPair(a, b, at, k) : null);
  const shiftSqref = (s, at, k) => s.split(/\s+/).map((x) => { try { return mapRefs(x, (a, b) => shiftPair(a, b, at, k)); } catch (e) { if (k < 0 && e instanceof XlsxError) return ""; throw e; } }).filter(Boolean).join(" ") || "XFD1048576";

  // ---------- 열기 ----------
  function open(bytes) {
    if (bytes[0] === 0xd0 && bytes[1] === 0xcf) throw new XlsxError("old_or_locked");
    if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) throw new XlsxError("not_excel");
    let files;
    try { files = ff.unzipSync(bytes); } catch (e) { throw new XlsxError("broken_zip", e.message); }
    const read = (p) => (files[p] ? dec.decode(files[p]).replace(/^\ufeff/, "") : "");
    const relsOf = (p) => {
      const i = p.lastIndexOf("/"), base = p.slice(0, i + 1), out = {};
      for (const m of read(base + "_rels/" + p.slice(i + 1) + ".rels").matchAll(/<Relationship\b([^>]*?)\/?>/g)) {
        const t = attr(m[1], "Target") || "";
        if (attr(m[1], "TargetMode") === "External") continue;
        const parts = (t[0] === "/" ? t.slice(1) : base + t).split("/"), st = [];
        for (const x of parts) x === ".." ? st.pop() : x !== "." && st.push(x);
        out[attr(m[1], "Id")] = { type: (attr(m[1], "Type") || "").split("/").pop(), path: st.join("/") };
      }
      return out;
    };
    const wbPath = Object.values(relsOf("x").length ? {} : rootRels()).find((r) => r.type === "officeDocument")?.path || "xl/workbook.xml";
    function rootRels() { const o = {}; for (const m of read("_rels/.rels").matchAll(/<Relationship\b([^>]*?)\/?>/g)) o[attr(m[1], "Id")] = { type: (attr(m[1], "Type") || "").split("/").pop(), path: (attr(m[1], "Target") || "").replace(/^\//, "") }; return o; }
    const wb = read(wbPath);
    if (!wb) throw new XlsxError("not_excel");
    if (!/<sheets\b/.test(wb)) throw new XlsxError("unsupported_xml");
    const rels = relsOf(wbPath), sheets = [];
    for (const m of wb.matchAll(/<sheet\b([^>]*?)\/?>/g)) {
      const r = rels[attr(m[1], "r:id") || attr(m[1], "\\w+:id")];
      if (r && r.type === "worksheet") sheets.push({ name: attr(m[1], "name"), path: r.path, hidden: !!attr(m[1], "state") && attr(m[1], "state") !== "visible" });
    }
    const sstPath = Object.values(rels).find((r) => r.type === "sharedStrings")?.path;
    const sst = sstPath ? [...read(sstPath).matchAll(/<si\b[^>]*?(?:\/>|>([\s\S]*?)<\/si>)/g)].map((m) => textOf(m[1] || "")) : [];
    const stylesPath = Object.values(rels).find((r) => r.type === "styles")?.path;
    const st = stylesPath ? read(stylesPath) : "";
    const codes = {};
    for (const m of st.matchAll(/<numFmt\b([^>]*?)\/?>/g)) codes[attr(m[1], "numFmtId")] = attr(m[1], "formatCode");
    const xfs = (/<cellXfs\b[^>]*>([\s\S]*?)<\/cellXfs>/.exec(st) || [, ""])[1];
    const styles = [...xfs.matchAll(/<xf\b([^>]*?)(?:\/>|>)/g)].map((m) => {
      const id = +(attr(m[1], "numFmtId") || 0), code = codes[id];
      return { id, date: isDateFmt(id, code), pct: id === 9 || id === 10 || /%/.test(code || ""), text: id === 49 || code === "@" };
    });
    const d1904 = /<workbookPr\b[^>]*date1904\s*=\s*"(1|true)"/.test(wb);
    return { files, read, relsOf, wbPath, sheets, sst, styles, stylesPath, d1904, cache: {} };
  }

  function parseSheet(book, name) {
    const info = book.sheets.find((s) => s.name === name);
    if (!info) throw new XlsxError("no_sheet", name);
    if (book.cache[info.path]) return book.cache[info.path];
    const xml = book.read(info.path);
    const m = /<sheetData\b[^>]*?(?:\/>|>([\s\S]*?)<\/sheetData>)/.exec(xml);
    if (!m) throw new XlsxError("unsupported_xml");
    const rows = []; let auto = 0;
    for (const x of (m[1] || "").matchAll(/<row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g)) {
      const r = +(attr(x[1], "r") || auto + 1); auto = r;
      const cells = new Map(); let ac = 0;
      for (const y of (x[2] || "").matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const ref = attr(y[1], "r"), c = ref ? splitRef(ref).c : ac + 1; ac = c;
        cells.set(c, { attrs: y[1].trim(), inner: y[2] || "" });
      }
      rows.push({ r, attrs: x[1].trim(), cells });
    }
    const sh = { info, head: xml.slice(0, m.index), tail: xml.slice(m.index + m[0].length), rows, byR: new Map(rows.map((r) => [r.r, r])), merges: [] };
    for (const g of sh.tail.matchAll(/<mergeCell\b([^>]*?)\/?>/g)) { const [a, b] = attr(g[1], "ref").split(":"); const p = splitRef(a), q = splitRef(b || a); sh.merges.push({ r1: p.r, c1: p.c, r2: q.r, c2: q.c }); }
    sh.shared = {};
    for (const row of rows) for (const [c, cell] of row.cells) {
      const f = /<f\b([^>]*?)>([\s\S]*?)<\/f>/.exec(cell.inner);
      if (f && attr(f[1], "t") === "shared" && f[2]) sh.shared[attr(f[1], "si")] = { r: row.r, c, f: unesc(f[2]) };
    }
    return (book.cache[info.path] = sh);
  }

  const styleOf = (book, cell) => book.styles[+(attr(cell?.attrs, "s") || 0)] || { id: 0 };
  function valueOf(book, cell) {
    if (!cell) return null;
    const t = attr(cell.attrs, "t"), v = /<v\b[^>]*>([\s\S]*?)<\/v>/.exec(cell.inner)?.[1];
    if (t === "inlineStr") return textOf(cell.inner);
    if (v === undefined) return null;
    if (t === "s") return book.sst[+v] ?? null;
    if (t === "str" || t === "e" || t === "d") return unesc(v);
    if (t === "b") return v === "1";
    return +v;
  }
  function formulaOf(sh, r, c) {
    const cell = sh.byR.get(r)?.cells.get(c), f = cell && /<f\b([^>]*?)(?:\/>|>([\s\S]*?)<\/f>)/.exec(cell.inner);
    if (!f) return null;
    const t = attr(f[1], "t");
    if (t === "array" || t === "dataTable") return { special: true };
    if (t === "shared" && !f[2]) { const m = sh.shared[attr(f[1], "si")]; return m ? { text: translate2(m.f, r - m.r, c - m.c) } : { special: true }; }
    return { text: unesc(f[2] || "") };
  }
  function showCell(book, cell) {
    const v = valueOf(book, cell);
    if (typeof v === "number" && styleOf(book, cell).date) return serialToIso(v, book.d1904);
    if (typeof v === "number") return String(+v.toPrecision(15));
    return v === null ? "" : String(v);
  }

  // ---------- 표 알아보기 ----------
  const TOTAL = /^\s*(?:(?:sub|gran|grand)?\s*-?\s*total(?:es|s)?\b|suma\b|sumas\b|saldo final|합\s*계|총\s*계|소\s*계|총\s*합|누\s*계|계\s*$)/i;
  function guessHeader(book, sh) {
    const tab = tableOf(book, sh);
    if (tab) return tab.r1;
    let best = null;
    for (const row of sh.rows.slice(0, 60)) {
      if (row.r > 100) break;
      let txt = 0, num = 0, below = 0; const seen = new Set();
      for (const [c, cell] of row.cells) {
        const v = valueOf(book, cell);
        if (blank(v)) continue;
        if (typeof v === "string" && !/^[\d.,\s/-]+$/.test(v) && v.length < 60) { txt++; seen.add(v.trim().toLowerCase()); } else num++;
        for (let d = 1; d <= 3; d++) if (!blank(valueOf(book, sh.byR.get(row.r + d)?.cells.get(c)))) { below++; break; }
      }
      if (seen.size < 2) continue;
      const s = seen.size * 2 + below * 0.6 - num * 2.5 - (txt - seen.size);
      if (!best || s > best.s + 0.01) best = { s, r: row.r };
    }
    return best ? best.r : null;
  }
  function tablePaths(book, sh) { return Object.values(book.relsOf(sh.info.path)).filter((r) => r.type === "table").map((r) => r.path); }
  function tableOf(book, sh, headerRow) {
    for (const p of tablePaths(book, sh)) {
      const x = book.read(p), a = /<table\b([^>]*)>/.exec(x)?.[1]; if (!a) continue;
      const [s, e] = attr(a, "ref").split(":").map(splitRef);
      if (!e || attr(a, "headerRowCount") === "0") continue;
      if (headerRow === undefined || headerRow === s.r) return { path: p, r1: s.r, c1: s.c, r2: e.r, c2: e.c, totals: +(attr(a, "totalsRowCount") || 0) };
    }
    return null;
  }

  function describe(book, name, headerRow) {
    const sh = parseSheet(book, name);
    headerRow = headerRow || guessHeader(book, sh);
    const hr = headerRow && sh.byR.get(headerRow);
    if (!hr) return { sheet: name, headerRow: null, columns: [], count: 0, examples: [] };
    const table = tableOf(book, sh, headerRow), cols = [];
    const inMerge = (r, c) => sh.merges.find((m) => r >= m.r1 && r <= m.r2 && c >= m.c1 && c <= m.c2);
    const width = Math.max(...hr.cells.keys());
    for (let c = 1; c <= width; c++) {
      if (table && (c < table.c1 || c > table.c2)) continue;
      const mg = inMerge(headerRow, c);
      if (mg && c > mg.c1) continue;
      let label = showCell(book, sh.byR.get(mg ? mg.r1 : headerRow)?.cells.get(c)).replace(/\s+/g, " ").trim();
      // 두 줄 제목: 위 칸이 옆으로 합쳐져 있으면 앞에 붙인다
      const up = headerRow > 1 && inMerge(headerRow - 1, c);
      if (up && up.c2 > up.c1 && up.r2 < headerRow && up.c2 - up.c1 + 1 < width * 0.7) {
        const p = showCell(book, sh.byR.get(up.r1)?.cells.get(up.c1)).replace(/\s+/g, " ").trim();
        if (p && label) label = p + " " + label;
      } else if (!label && headerRow > 1) label = "";
      if (label) cols.push({ c, name: label.slice(0, 80) });
    }
    // 데이터가 끝나는 줄 찾기
    const cset = cols.map((x) => x.c), after = sh.rows.filter((r) => r.r > headerRow);
    const inputs = (row) => cset.filter((c) => { const cell = row.cells.get(c); return cell && !/<f\b/.test(cell.inner) && !blank(valueOf(book, cell)); });
    const isTotal = (row) => {
      for (const c of row.cells.keys()) {
        const v = valueOf(book, row.cells.get(c));
        if (typeof v === "string" && TOTAL.test(v)) return true;
        const f = /<f\b/.test(row.cells.get(c).inner) && formulaOf(sh, row.r, c);
        if (f && f.text && /^(SUM|SUBTOTAL|AGGREGATE)\(/i.test(f.text)) {
          let vert = false; mapRefs(f.text, (a, b, i) => { if (b && b > a && b < row.r && i.c1.replace("$", "") === i.c2.replace("$", "") && b >= row.r - 40 && a <= headerRow + 5) vert = true; return null; });
          if (vert) return true;
        }
      }
      return false;
    };
    let last = headerRow, footer = null, total = false; const data = [], filled = [];
    let seq = null;
    const seqCheck = () => {
      if (data.length < 2) return null;
      for (const c of cset) {
        const nm = cols.find((x) => x.c === c).name;
        if (!/^(?:no|n|num|n[uú]mero|item|[ií]tem|#|번호|순번|연번)?\s*[.º°#]*$/i.test(nm.trim()) && !(c === cset[0] && data.length >= 4)) continue;
        const tail = data.slice(-6).map((r) => valueOf(book, r.cells.get(c)));
        if (tail.every((v, i) => Number.isInteger(v) && (i === 0 || v === tail[i - 1] + 1)) && !styleOf(book, data[0].cells.get(c)).date) return c;
      }
      return null;
    };
    const limit = table ? table.r2 - table.totals : Infinity;
    for (const row of after) {
      if (row.r > limit) { footer = footer || (table.totals ? table.r2 : null); break; }
      const inp = inputs(row);
      if (isTotal(row)) { footer = row.r; total = true; break; }
      if (!inp.length) {
        const other = [...row.cells].some(([c, cell]) => !cset.includes(c) && !/<f\b/.test(cell.inner) && !blank(valueOf(book, cell)));
        if (other && row.r > last + 1) { footer = row.r; break; }
        continue;
      }
      seq = seq || seqCheck();
      if (seq && inp.length === 1 && inp[0] === seq) continue; // 번호만 미리 적힌 빈 줄
      const typical = filled.length ? filled.slice().sort((a, b) => a - b)[filled.length >> 1] : 0;
      if (row.r > last + 1 && typical && inp.length < Math.max(2, Math.ceil(typical / 2))) { footer = row.r; break; }
      data.push(row); filled.push(inp.length); last = row.r;
    }
    if (table && !footer) { const nx = sh.rows.find((r) => r.r > table.r2 && [...r.cells.values()].some((c) => c.inner)); if (nx) footer = nx.r; }
    seq = seq || seqCheck();
    const lastRow = data[data.length - 1], sample = data.slice(-200);
    for (const col of cols) {
      const f = lastRow && formulaOf(sh, lastRow.r, col.c);
      if (f) { col.type = "formula"; continue; }
      let d = 0, n = 0, t = 0, pct = 0; const uniq = new Set();
      for (const r of sample) {
        const cell = r.cells.get(col.c), v = valueOf(book, cell);
        if (blank(v)) continue;
        uniq.add(String(v));
        const s = styleOf(book, cell);
        if (typeof v === "number") { if (s.date) d++; else { n++; if (s.pct) pct++; } } else t++;
      }
      const tot = d + n + t;
      if (tot) col.type = d >= n && d >= t ? "date" : n >= t ? "number" : "text";
      else {
        const s = styleOf(book, sh.byR.get(last + 1)?.cells.get(col.c));
        col.type = s.date ? "date" : s.text ? "text" : s.id ? "number" : "auto";
        if (s.pct) pct = 1;
      }
      if (col.type === "auto" && /fecha|date\b|날짜|일자|납기/i.test(col.name)) col.type = "date";
      if (pct && col.type === "number") col.pct = true;
      if (seq === col.c) col.seq = true;
      const vals = sample.map((r) => valueOf(book, r.cells.get(col.c)));
      if (n >= 3 && col.type === "number") { const N = vals.filter((v) => typeof v === "number"); col.dec = Math.max(...N.map((v) => (String(+v.toFixed(6)).split(".")[1] || "").length)); if (n >= 12) { col.min = Math.min(...N); col.max = Math.max(...N); } }
      if (col.type === "text") col.lex = [...uniq].slice(-300);
      if (d && col.type === "date") col.lastDate = serialToIso(Math.max(...vals.filter((v) => typeof v === "number")), book.d1904).slice(0, 10);
      col.uniq = tot >= 3 && uniq.size === tot;
      if (col.type === "text" && uniq.size > 1 && uniq.size <= 25 && tot >= uniq.size * 2.5) col.options = [...uniq];
    }
    const examples = data.slice(-3).map((r) => cols.map((x) => showCell(book, r.cells.get(x.c))));
    // 같은 서류를 두 번 넣는 것을 알아채기 위한 열쇠 열
    const idRe = /factura|invoice|serie|\bn(?:[º°.]|o\b)|n[uú]m\b|n[uú]mero|folio|recibo|\bpo\b|orden|번호|오더|\bdte\b|code|c[oó]digo/i;
    const keyCol = cols.find((x) => !x.seq && x.type !== "formula" && x.type !== "date" && idRe.test(x.name) && data.length) || null;
    const keys = keyCol ? data.slice(-1500).map((r) => normKey(showCell(book, r.cells.get(keyCol.c)))).filter(Boolean) : [];
    return { sheet: name, headerRow, columns: cols, count: data.length, lastRow: last, footer, total: total || !!(table && table.totals), table: !!table, examples, keyCol: keyCol && keyCol.c, keys, relations: relations(book, data, cols) };
  }
  const normKey = (s) => String(s).toLowerCase().replace(/[\s\-_.]/g, "").replace(/^0+(?=\d)/, "");

  // 기존 데이터에서 "A × B = C", "A + B = C" 관계를 배워 새 값을 검산한다
  function relations(book, data, cols) {
    const nums = cols.filter((c) => !c.seq && (c.type === "number" || c.type === "formula")).slice(0, 14), rows = data.slice(-40);
    if (rows.length < 3) return [];
    const M = nums.map((c) => rows.map((r) => valueOf(book, r.cells.get(c.c)))), out = [];
    const test = (a, b, c, op) => {
      let ok = 0, n = 0, varied = new Set(), razon = new Set();
      for (let i = 0; i < rows.length; i++) {
        const x = M[a][i], y = M[b][i], z = M[c][i];
        if (typeof x !== "number" || typeof y !== "number" || typeof z !== "number" || !x || !y || (op === "*" && (x === 1 || y === 1))) continue;
        n++; const w = op === "*" ? x * y : x + y; varied.add(z); razon.add((x / z).toFixed(3));
        if (Math.abs(w - z) <= Math.max(0.011, Math.abs(z) * 1e-4)) ok++;
      }
      return n >= 3 && varied.size >= 3 && ok >= n * 0.9 && !(op === "+" && razon.size < 2); // 사이즈 비율이 늘 같은 재단표에서 S + XL = M은 우연이다
    };
    const talla = nums.map((k) => /^(?:\d?X{0,4}[SML]|\d{1,2}T?|\d{1,2}\s?-\s?\d{1,2}|L\d{1,2})$/i.test(String(k.name).trim())); // 사이즈, 시간대, 라인 열은 다른 열의 합이 아니다
    for (let c = 0; c < nums.length; c++) for (let a = 0; a < nums.length; a++) for (let b = a + 1; b < nums.length; b++) {
      if (a === c || b === c || talla[c]) continue;
      for (const op of ["*", "+"]) if (out.length < 6 && test(a, b, c, op)) out.push({ a: nums[a].c, b: nums[b].c, c: nums[c].c, op });
    }
    return out;
  }

  // ---------- 값 해석 ----------
  function parseNumber(raw) {
    if (typeof raw === "number") return { v: raw };
    let s = String(raw).trim().replace(/[\u00a0\u202f\s]/g, "").replace(/^(?:(?:GTQ|USD|KRW|US|Q|S)[.]?)?[$₩€Q]?(?=[-(\d.,])/i, "").replace(/(?:원|개|장|pcs|pzs?|uds?|yds?|kg|lbs?|GTQ|USD)\.?$/i, "");
    let neg = false, pct = false;
    if (/^\(.*\)$/.test(s)) { neg = true; s = s.slice(1, -1); }
    if (/%$/.test(s)) { pct = true; s = s.slice(0, -1); }
    if (/^[-−–]/.test(s)) { neg = !neg; s = s.slice(1); }
    s = s.replace(/^[$₩€Q]/, "").replace(/['’]/g, "");
    if (!/^[\d.,]+$/.test(s) || !/\d/.test(s)) return null;
    let odd = false; const lc = s.lastIndexOf(","), ld = s.lastIndexOf(".");
    if (lc >= 0 && ld >= 0) { const d = lc > ld ? "," : ".", t = d === "," ? "." : ","; const [i, ...rest] = s.split(d); if (rest.length > 1) return null; if (!/^\d{1,3}([.,]\d{2,3})*$/.test(i)) odd = true; s = i.split(t).join("") + "." + rest[0]; }
    else if (lc >= 0) { if (/^\d{1,3}(,\d{3})+$/.test(s)) s = s.replace(/,/g, ""); else if (/^\d+,\d{1,2}$/.test(s)) { s = s.replace(",", "."); odd = true; } else return null; }
    else if (ld >= 0 && s.split(".").length > 2) { if (!/^\d{1,3}(\.\d{3})+$/.test(s)) return null; s = s.replace(/\./g, ""); }
    else if (/^[1-9]\d{0,2}\.\d{3}$/.test(s)) odd = true; // 1.703이 1703인지 1.703인지 사람이 봐야 한다
    const v = +s * (neg ? -1 : 1);
    return isFinite(v) ? { v: pct ? +(v / 100).toPrecision(12) : v, odd, pct } : null;
  }
  // 화면의 글자를 엑셀에 넣을 값으로 바꾼다. {kind:'n'|'s'|'d', v} 또는 {error}
  function toCell(col, raw, d1904) {
    if (blank(raw)) return null;
    const s = String(raw).trim();
    if (col.type === "number") {
      const p = parseNumber(s);
      if (!p) return { error: "not_number", kind: "s", v: s };
      return { kind: "n", v: col.pct && !p.pct && Math.abs(p.v) > 1 ? +(p.v / 100).toPrecision(12) : p.v, odd: p.odd };
    }
    if (col.type === "date") {
      const t = /^(\d{1,2}):(\d{2})$/.exec(s);
      if (t) return { kind: "d", v: (+t[1] * 60 + +t[2]) / 1440 };
      const n = isoToSerial(s, d1904);
      return n === null ? { error: "not_date", kind: "s", v: s } : { kind: "d", v: n };
    }
    if (col.type === "auto") {
      if (/^\d{4}-\d{2}-\d{2}$/.test(s)) { const n = isoToSerial(s, d1904); if (n !== null) return { kind: "d", v: n }; }
      if (!/^0\d/.test(s) && !/[a-z가-힣]/i.test(s.replace(/^(Q|GTQ|USD)/i, "")) && s.replace(/\D/g, "").length < 12) { const p = parseNumber(s); if (p) return { kind: "n", v: p.v, odd: p.odd }; }
    }
    return { kind: "s", v: s };
  }

  // ---------- 행 끼워 넣기(아래에 합계 등이 있을 때) ----------
  function insertRows(book, name, at, k) {
    const sh = parseSheet(book, name);
    for (const r of sh.rows) for (const [c] of r.cells) { const f = formulaOf(sh, r.r, c); if (f && f.special) throw new XlsxError("cannot_shift", "array"); }
    const relsAll = Object.values(book.relsOf(sh.info.path));
    for (const rel of relsAll) if (/comments/i.test(rel.type) || rel.type === "threadedComment")
      for (const m of book.read(rel.path).matchAll(/<(?:comment|threadedComment)\b([^>]*)>/g)) if (splitRef(attr(m[1], "ref") || "A1").r >= at) throw new XlsxError("cannot_shift", "comments");
    const setF = (cell, f) => { cell.inner = cell.inner.replace(/<f\b[^>]*?(?:\/>|>[\s\S]*?<\/f>)/, () => `<f>${esc(f)}</f>`); };
    // 이 탭: 공유 수식을 풀고, 참조와 줄 번호를 옮긴다
    const resolved = [];
    for (const r of sh.rows) for (const [c, cell] of r.cells) { const f = formulaOf(sh, r.r, c); if (f) resolved.push([cell, shiftFormula(f.text, at, k, true, name)]); }
    for (const [cell, f] of resolved) setF(cell, f);
    sh.shared = {};
    for (const r of sh.rows) if (r.r >= at) {
      r.r += k; r.attrs = setAttr(r.attrs, "r", r.r);
      for (const [c, cell] of r.cells) cell.attrs = setAttr(cell.attrs, "r", colName(c) + r.r);
    }
    sh.byR = new Map(sh.rows.map((r) => [r.r, r]));
    for (const m of sh.merges) { [m.r1, m.r2] = shiftPair(m.r1, m.r2, at, k); }
    const refAttrs = (xml) => xml
      .replace(/<(mergeCell|autoFilter|hyperlink|conditionalFormatting|dataValidation|ignoredError|protectedRange|sortState|sortCondition)\b([^>]*?)(\/?)>/g, (m, tag, a, end) => {
        for (const n of ["ref", "sqref"]) { const v = attr(a, n); if (v) a = setAttr(a, n, shiftSqref(v, at, k)); }
        return `<${tag}${a}${end}>`;
      })
      .replace(/(<xm:sqref>)([\s\S]*?)(<\/xm:sqref>)/g, (m, a, b, c) => a + shiftSqref(b, at, k) + c)
      .replace(/(<(formula|formula1|formula2|xm:f)>)([\s\S]*?)(<\/\2>)/g, (m, a, t, f, z) => a + esc(shiftFormula(unesc(f), at, k, true, name)) + z)
      .replace(/(<brk\b[^>]*?\bid=")(\d+)"/g, (m, a, n) => a + (+n >= at ? +n + k : n) + '"');
    sh.tail = refAttrs(sh.tail);
    for (const p of tablePaths(book, sh)) book.files[p] = enc.encode(book.read(p).replace(/\bref="([^"]*)"/g, (m, r) => `ref="${shiftSqref(r, at, k)}"`));
    for (const rel of relsAll) if (rel.type === "drawing")
      book.files[rel.path] = enc.encode(book.read(rel.path).replace(/(<(?:\w+:)?row>)(\d+)(<\/(?:\w+:)?row>)/g, (m, a, n, z) => a + (+n + 1 >= at ? +n + k : n) + z));
    // 다른 탭, 이름 정의, 차트, 피벗의 참조
    const other = (xml, re) => xml.replace(re, (m, a, f, z) => a + esc(shiftFormula(unesc(f), at, k, false, name)) + z);
    for (const s of book.sheets) if (s.path !== sh.info.path) {
      const x = book.read(s.path), y = other(x, /(<f\b[^>\/]*>)([\s\S]*?)(<\/f>)/g);
      if (y !== x) { book.files[s.path] = enc.encode(y); delete book.cache[s.path]; }
    }
    let wb = book.read(book.wbPath);
    book.files[book.wbPath] = enc.encode(other(wb, /(<definedName\b[^>]*>)([\s\S]*?)(<\/definedName>)/g));
    for (const p of Object.keys(book.files)) {
      if (/^xl\/charts\/chart[^/]*\.xml$/.test(p)) book.files[p] = enc.encode(other(book.read(p), /(<c:f>|<f>)([\s\S]*?)(<\/c:f>|<\/f>)/g));
      if (/^xl\/pivotCache\/pivotCacheDefinition[^/]*\.xml$/.test(p)) book.files[p] = enc.encode(book.read(p).replace(/<worksheetSource\b([^>]*?)(\/?)>/, (m, a, e) => attr(a, "sheet") === name && attr(a, "ref") ? `<worksheetSource${setAttr(a, "ref", shiftSqref(attr(a, "ref"), at, k))}${e}>` : m));
    }
    book.shifted = true;
  }

  // ---------- 추가 ----------
  // 날짜(14)나 퍼센트(10) 서식이 파일에 없으면 하나 더한다
  function estilo(book, id) {
    const K = "xf" + id; if (book[K] !== undefined) return book[K]; let x = book.read(book.stylesPath); const m = /<cellXfs\b([^>]*)>([\s\S]*?)<\/cellXfs>/.exec(x); if (!m) return (book[K] = 0); const n = book.styles.length;
    x = x.replace(m[0], () => `<cellXfs${setAttr(m[1], "count", n + 1)}>${m[2]}<xf numFmtId="${id}" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs>`); book.files[book.stylesPath] = enc.encode(x); book.styles.push(id === 14 ? { id, date: true } : { id, pct: true }); return (book[K] = n);
  }
  // rows: [{ [열번호]: 화면값 }]
  // "잔량 = 윗줄 잔량 + 들어온 것 - 나간 것"이 자재마다 이어지는 표: 새 줄의 자재가 윗줄과 다르면 윗줄이 아니라 그 자재의 마지막 줄에서 잇는다. 처음 나온 자재면 첫 줄의 수식을 쓴다
  const CLAVE = /c[oó]digo|\bcode\b|\bsku\b|art[ií]culo|producto|material|insumo|cuenta|moneda|estilo|품번|품명|자재|코드/i;
  function seguido(book, sh, d, modelF) {
    const de = (r, c) => { const x = sh.byR.get(r)?.cells.get(c), v = x ? valueOf(book, x) : null; return blank(v) ? "" : normKey(String(v)); }, plan = new Map(), ref = (c, r) => new RegExp("(^|[^A-Z$!])" + colName(c) + r + "(?!\\d)", "g");
    for (const c of modelF.keys()) {
      const F = []; for (let r = d.headerRow + 1; r <= d.lastRow; r++) { const f = formulaOf(sh, r, c); if (f && !f.special) F.push({ r, t: f.text, arriba: ref(c, r - 1).test(f.text) }); }
      const S = F.filter((x) => x.arriba); if (S.length < 2 || !S.some((x) => x.r === d.lastRow)) continue;
      const k = d.columns.find((x) => x.type !== "number" && x.type !== "date" && x.type !== "formula" && CLAVE.test(x.name) && S.every((y) => de(y.r, x.c) && de(y.r, x.c) === de(y.r - 1, x.c))); if (k) plan.set(c, { k: k.c, cero: F.find((x) => !x.arriba) });
    }
    const nuevas = new Map();
    return (c, r, vals, normal) => {
      const p = plan.get(c); if (!p) return normal; const mio = normKey(String(vals[p.k] ?? "")); nuevas.set(r, new Map([...(nuevas.get(r) || []), [p.k, mio]])); if (!mio) return normal; const en = (q) => nuevas.get(q)?.get(p.k) ?? de(q, p.k);
      if (en(r - 1) === mio) return normal; let q = r - 2; while (q > d.headerRow && en(q) !== mio) q--; if (q > d.headerRow) return normal.replace(ref(c, r - 1), (m, a) => a + colName(c) + q); return p.cero ? translate(p.cero.t, r - p.cero.r) : normal;
    };
  }
  function append(book, name, headerRow, rows, tipos) {
    if (!rows.length) throw new XlsxError("no_rows");
    const d = describe(book, name, headerRow), sh = parseSheet(book, name);
    if (!d.columns.length) throw new XlsxError("no_header");
    if (/<sheetProtection\b[^>]*\bsheet="(1|true)"/.test(sh.tail)) throw new XlsxError("protected");
    if (/<autoFilter\b/.test(sh.tail) && /<filterColumn\b/.test(sh.tail)) d.filtered = true;
    for (const t of tipos || []) { const c = d.columns.find((x) => x.c === t.c); if (c) { c.type = t.type; if (t.pct) c.pct = true; } } // 방금 더한 열은 아직 값이 없어서 종류를 알려 줘야 한다
    const cols = new Map(d.columns.map((c) => [c.c, c])), log = { inserted: 0, sums: 0, formulas: 0 };
    const start = d.lastRow + 1, need = rows.length, model = d.count ? sh.byR.get(d.lastRow) : null;
    const modelF = new Map(); if (model) for (const c of model.cells.keys()) { const f = formulaOf(sh, d.lastRow, c); if (f && !f.special) modelF.set(c, f.text); }
    // 합계 위 빈 줄이 모자라면 그만큼 끼워 넣는다
    if (d.footer) {
      const free = Math.max(0, d.footer - start - (d.total || d.footer === start ? 0 : 1)); // 아래에 다른 표가 있으면 사이의 빈 줄을 하나 남긴다. 붙어 버리면 다음 서류가 그 표 밑으로 들어간다
      if (free < need) { insertRows(book, name, d.footer, need - free); log.inserted = need - free; }
    }
    const end = start + need - 1;
    const dateStyle = () => estilo(book, 14), pctStyle = () => estilo(book, 10);
    let seqNext = null; const seq = d.columns.find((c) => c.seq);
    if (seq && model) seqNext = valueOf(book, model.cells.get(seq.c)) + 1;
    const written = [], corre = seguido(book, sh, d, modelF, name);
    rows.forEach((vals, i) => {
      const r = start + i; let row = sh.byR.get(r);
      if (!row) {
        row = { r, attrs: `r="${r}"`, cells: new Map() };
        for (const n of ["spans", "s", "customFormat", "ht", "customHeight"]) { const v = model && attr(model.attrs, n); if (v) row.attrs = setAttr(row.attrs, n, v); }
        let j = sh.rows.length; while (j && sh.rows[j - 1].r > r) j--;
        sh.rows.splice(j, 0, row); sh.byR.set(r, row);
      }
      row.attrs = row.attrs.replace(/\s*\bhidden="(1|true)"/, "");
      const all = new Set([...(model ? model.cells.keys() : []), ...cols.keys()]);
      const rec = {};
      for (const c of [...all].sort((a, b) => a - b)) {
        const col = cols.get(c), had = row.cells.get(c), ref = colName(c) + r;
        let s = had ? attr(had.attrs, "s") : undefined;
        if (s === undefined || (+s === 0 && model)) s = (model && attr(model.cells.get(c)?.attrs, "s")) ?? s;
        const A = (extra) => `r="${ref}"${s ? ` s="${s}"` : ""}${extra || ""}`;
        if (had && /<f\b/.test(had.inner)) { rec[c] = "=" ; continue; }
        if (modelF.has(c)) { row.cells.set(c, { attrs: A(), inner: `<f>${esc(corre(c, r, vals, translate(modelF.get(c), r - d.lastRow)))}</f>` }); log.formulas++; rec[c] = "="; continue; }
        let raw = col ? vals[c] : undefined;
        if (col && col.seq && seqNext !== null && (vals[c] === undefined || vals[c] === "")) { const cur = had && valueOf(book, had); raw = typeof cur === "number" ? cur : seqNext; seqNext = raw + 1; }
        const v = col ? toCell(col, raw, book.d1904) : null;
        if (!v) { if (!had && s) row.cells.set(c, { attrs: A(), inner: "" }); continue; }
        if (v.kind === "d" && !(book.styles[+(s || 0)] || {}).date) s = String(dateStyle());
        if (v.kind === "n" && /%\s*$/.test(String(raw)) && !/%/.test((book.styles[+(s || 0)] || {}).code || "") && !(book.styles[+(s || 0)] || {}).pct && ![9, 10].includes((book.styles[+(s || 0)] || {}).id)) s = String(pctStyle());
        if (v.kind === "s") row.cells.set(c, { attrs: A(' t="inlineStr"'), inner: `<is><t xml:space="preserve">${esc(v.v)}</t></is>` });
        else row.cells.set(c, { attrs: A(), inner: `<v>${v.v}</v>` });
        rec[c] = v.v;
      }
      row.cells = new Map([...row.cells].sort((a, b) => a[0] - b[0]));
      written.push({ r, cells: rec });
    });
    // 표(ListObject)와 합계 범위 늘리기
    const tb = tableOf(book, sh, d.headerRow);
    if (tb && end > tb.r2 - tb.totals) {
      const nr = `${colName(tb.c1)}${tb.r1}:${colName(tb.c2)}${end}`;
      book.files[tb.path] = enc.encode(book.read(tb.path).replace(/(<table\b[^>]*?\bref=")[^"]*"/, `$1${tb.totals ? nr.replace(/\d+$/, end + tb.totals) : nr}"`).replace(/(<autoFilter\b[^>]*?\bref=")[^"]*"/, `$1${nr}"`));
    }
    for (const row of sh.rows) {
      if (row.r > d.headerRow && row.r <= end) continue;
      for (const [c, cell] of row.cells) {
        const f = formulaOf(sh, row.r, c); if (!f || !f.text) continue;
        const g = mapRefs(f.text, (a, b, i) => (!i.prefix || prefixSheet(i.prefix) === name) && b && b > a && a >= d.headerRow && a <= d.lastRow && b >= d.lastRow && b < end ? [a, end] : null);
        if (g !== f.text) { cell.inner = `<f>${esc(g)}</f>`; log.sums++; }
      }
    }
    // 표의 마지막 줄까지 걸려 있던 조건부 서식, 목록 상자, 필터도 새 줄까지 늘린다
    const crece = (v) => v.split(" ").map((x) => { const [p, q] = x.split(":"), a = splitRef(p), b = splitRef(q || p); return a && b && a.r >= d.headerRow && a.r <= d.lastRow && b.r >= d.lastRow && b.r < end ? `${colName(a.c)}${a.r}:${colName(b.c)}${end}` : x; }).join(" ");
    if (d.count) sh.tail = sh.tail.replace(/<(autoFilter|conditionalFormatting|dataValidation)\b([^>]*?)(\/?)>/g, (m, tag, a, z) => { for (const n of ["ref", "sqref"]) { const v = attr(a, n); if (v && !v.includes("$")) a = setAttr(a, n, crece(v)); } return `<${tag}${a}${z}>`; });
    // 다른 탭의 합계와 차트가 이 표의 끝까지를 가리키면 새 줄까지 늘린다
    const grow = (f) => mapRefs(f, (a, b, i) => i.prefix && prefixSheet(i.prefix) === name && b && a <= d.headerRow + 1 && a >= d.headerRow && b === d.lastRow && a <= b ? [a, end] : null);
    for (const p of Object.keys(book.files)) {
      const re = p !== sh.info.path && book.sheets.some((s) => s.path === p) ? /(<f\b[^>\/]*>)([\s\S]*?)(<\/f>)/g : /^xl\/charts\/chart[^/]*\.xml$/.test(p) ? /(<c:f>|<f>)([\s\S]*?)(<\/c:f>|<\/f>)/g : null;
      if (!re || !d.count) continue;
      const x = book.read(p), y = x.replace(re, (m, a, f, z) => { const g = grow(unesc(f)); if (g === unesc(f)) return m; log.sums++; return a + esc(g) + z; });
      if (y !== x) { book.files[p] = enc.encode(y); for (const s of book.sheets) if (s.path === p) delete book.cache[p]; }
    }
    sh.head = sh.head.replace(/(<dimension\b[^>]*?\bref=")([^"]*)"/, (m, a, ref) => { const [p, q] = ref.split(":"); const s = splitRef(p), e = splitRef(q || p); if (!s || !e) return m; const mr = sh.rows[sh.rows.length - 1].r; return `${a}${colName(s.c)}${s.r}:${colName(Math.max(e.c, ...cols.keys()))}${Math.max(e.r + log.inserted, mr)}"`; });
    // sst를 못 쓰게 된 값은 없다. 이 탭만 다시 쓴다
    escribe(book, sh);
    return { start, end, written, log, filtered: d.filtered };
  }
  // 앱이 넣은 줄을 엑셀에서도 뺀다. 넣은 값이 그대로 있을 때만 하고, 아래 줄과 합계 범위를 당긴다. esperado: [{ [열번호]: 넣은 화면값 }]
  function removeRows(book, name, headerRow, a, esperado, cols) {
    const d = describe(book, name, headerRow), sh = parseSheet(book, name), k = esperado.length, z = a + k - 1; if (/<sheetProtection\b[^>]*\bsheet="(1|true)"/.test(sh.tail)) throw new XlsxError("protected"); if (a <= d.headerRow || z > d.lastRow) throw new XlsxError("cambiado");
    esperado.forEach((f, i) => { for (const c of cols) { const cell = sh.byR.get(a + i)?.cells.get(c.c); if (cell && /<f\b/.test(cell.inner)) continue; const v = toCell(c, f[c.c], book.d1904), hay = cell ? valueOf(book, cell) : null; if (v ? hay !== v.v : !blank(hay)) throw new XlsxError("cambiado"); } });
    const tb = tableOf(book, sh, d.headerRow); if (tb && d.count <= k) throw new XlsxError("cannot_shift", "table"); if (sh.merges.some((m) => m.r1 <= z && m.r2 >= a)) throw new XlsxError("cannot_shift", "merge");
    for (const r of sh.rows) if (r.r >= a && r.r <= z) for (const c of r.cells.keys()) { const f = formulaOf(sh, r.r, c); if (f && f.special) throw new XlsxError("cannot_shift", "array"); }
    // 지울 줄의 공유 수식을 다른 줄이 쓰고 있을 수 있으니 먼저 모두 푼다
    for (const r of sh.rows) for (const [c, cell] of r.cells) { const f = formulaOf(sh, r.r, c); if (f && !f.special) cell._f = f.text; } for (const r of sh.rows) for (const cell of r.cells.values()) if (cell._f !== undefined) { const f = cell._f; delete cell._f; cell.inner = cell.inner.replace(/<f\b[^>]*?(?:\/>|>[\s\S]*?<\/f>)/, () => `<f>${esc(f)}</f>`); } sh.shared = {};
    // 바로 아래 줄의 잔액 수식이 지울 줄의 잔액을 이어받고 있으면, 지울 줄의 윗줄에서 이어받게 한다
    if (a - 1 > d.headerRow) for (const [c, cell] of sh.byR.get(z + 1)?.cells || []) { const m = /<f>([\s\S]*?)<\/f>/.exec(cell.inner); if (!m) continue; const f = unesc(m[1]), re = new RegExp("(^|[^A-Z$!:])" + colName(c) + z + "(?![\\d:])", "g"), g = f.replace(re, (x, y) => y + colName(c) + (a - 1)); if (g !== f) cell.inner = cell.inner.replace(m[0], () => `<f>${esc(g)}</f>`); }
    // 표 아래가 비어 있고 "SUM(F4:F500)"처럼 넉넉히 잡은 범위면, 줄을 지워도 끝을 그대로 둔다
    const fin = Math.max(...sh.rows.filter((r) => [...r.cells.values()].some((c) => c.inner)).map((r) => r.r)); if (fin <= d.lastRow) for (const r of sh.rows) if (r.r < a) for (const cell of r.cells.values()) { const m = /<f>([\s\S]*?)<\/f>/.exec(cell.inner); if (!m || !/:/.test(m[1])) continue; const g = mapRefs(unesc(m[1]), (x, y, i) => (y === null || y <= d.lastRow || (i.prefix && !i.prefix.includes(name)) ? null : [x, y + k])); if (g !== unesc(m[1])) cell.inner = cell.inner.replace(m[0], () => `<f>${esc(g)}</f>`); }
    sh.rows = sh.rows.filter((r) => r.r < a || r.r > z); sh.byR = new Map(sh.rows.map((r) => [r.r, r])); insertRows(book, name, z + 1, -k); escribe(book, sh); return { k, a };
  }
  // 새 줄에 복사될 수식들: 표의 마지막 줄에 있는 것
  function modelo(book, name, headerRow) { const d = describe(book, name, headerRow), sh = parseSheet(book, name), o = {}; if (!d.count) return null; for (const c of sh.byR.get(d.lastRow)?.cells.keys() || []) { const f = formulaOf(sh, d.lastRow, c); if (f && !f.special) o[c] = f.text; } return { fila: d.lastRow, f: o }; }
  // 표 오른쪽의 빈 자리에 제목을 더한다. 서류에는 있는데 엑셀에는 없던 열을 함께 저장할 때 쓴다
  function libre(book, name, headerRow) { const sh = parseSheet(book, name); let c = 0; for (const r of sh.rows) if (r.r >= headerRow) for (const [k, cell] of r.cells) if (cell.inner && k > c) c = k; for (const m of sh.merges) if (m.r2 >= headerRow && m.c2 > c) c = m.c2; return c + 1; }
  function addColumns(book, name, headerRow, cols) {
    const sh = parseSheet(book, name), row = sh.byR.get(headerRow); if (!row || tableOf(book, sh, headerRow)) throw new XlsxError("no_header"); if (/<sheetProtection\b[^>]*\bsheet="(1|true)"/.test(sh.tail)) throw new XlsxError("protected");
    const c0 = libre(book, name, headerRow), s = attr(row.cells.get(Math.max(...[...row.cells].filter(([, x]) => x.inner).map(([c]) => c)))?.attrs || "", "s");
    cols.forEach((x, i) => { const c = c0 + i; row.cells.set(c, { attrs: `r="${colName(c)}${headerRow}"${s ? ` s="${s}"` : ""} t="inlineStr"`, inner: `<is><t xml:space="preserve">${esc(x.name)}</t></is>` }); }); row.attrs = row.attrs.replace(/\s*\bspans="[^"]*"/, ""); escribe(book, sh); return c0;
  }
  // 표에 이미 있는 줄들(화면에 보이는 글자 그대로). 같은 서류를 두 번 넣는 것을 막는 데 쓴다
  function filas(book, name, headerRow) { const d = describe(book, name, headerRow), sh = parseSheet(book, name), o = []; for (const r of sh.rows) if (r.r > d.headerRow && r.r <= d.lastRow) o.push({ r: r.r, v: Object.fromEntries(d.columns.map((c) => { const v = valueOf(book, r.cells.get(c.c)); return [c.c, typeof v === "number" && c.type === "date" ? serialToIso(v, book.d1904).slice(0, 10) : v]; })) }); return { columns: d.columns, filas: o }; }
  // 새로 넣은 줄의 수식과 합계를 미리 셈해 값도 적어 둔다. 휴대폰의 미리 보기는 수식을 다시 셈하지 않아 빈칸으로 보인다. 모르는 수식은 그대로 둔다
  function precalcula(book, sh) {
    const listo = new Map(), num = (l) => { let n = 0; for (const ch of l) n = n * 26 + ch.charCodeAt(0) - 64; return n; };
    const celda = (r, c, n) => { const k = r + ":" + c; if (listo.has(k)) return listo.get(k); const cell = sh.byR.get(r)?.cells.get(c); if (!cell) return null; if (!/<f\b/.test(cell.inner)) { const v = valueOf(book, cell); return v === "" ? null : v; } listo.set(k, undefined); const f = n < 60 && formulaOf(sh, r, c), v = f && !f.special ? evalua(f.text, n + 1) : undefined; listo.set(k, v); return v; };
    function evalua(txt, n) {
      if (/["!%&<>=;{}]/.test(txt)) return undefined; const s = txt.replace(/\s+/g, "").toUpperCase(); let i = 0, mal = false;
      const falla = () => { mal = true; return 0; }, rango = () => { const m = /^\$?([A-Z]{1,3})\$?(\d+)(?::\$?([A-Z]{1,3})\$?(\d+))?/.exec(s.slice(i)); if (!m) return null; i += m[0].length; const a = num(m[1]), z = m[3] ? num(m[3]) : a, r1 = +m[2], r2 = m[4] ? +m[4] : r1, o = []; if ((z - a + 1) * (Math.min(r2, 20000) - r1 + 1) > 60000) { falla(); return o; } for (const r of r1 === r2 ? [r1] : [...sh.byR.keys()].filter((x) => x >= r1 && x <= r2)) for (let c = a; c <= z; c++) { const v = celda(r, c, n); if (v === undefined) mal = true; o.push(v); } return o; };
      const suma = () => { let v = prod(); while (s[i] === "+" || s[i] === "-") v = s[i++] === "+" ? v + prod() : v - prod(); return v; }, prod = () => { let v = uno(); while (s[i] === "*" || s[i] === "/") { if (s[i++] === "*") v *= uno(); else { const d = uno(); if (!d) mal = true; v /= d || 1; } } return v; };
      const uno = () => {
        if (s[i] === "-") { i++; return -uno(); } if (s[i] === "+") { i++; return uno(); } if (s[i] === "(") { i++; const v = suma(); if (s[i++] !== ")") falla(); return v; }
        const f = /^(SUM|ROUND)\(/.exec(s.slice(i)); if (f) { i += f[0].length; if (f[1] === "SUM") { let v = 0; for (;;) { const k = i, L = rango(); if (L && /[,)]/.test(s[i] || "")) for (const x of L) v += typeof x === "number" ? x : 0; else { i = k; v += suma(); } if (s[i] === ",") { i++; continue; } if (s[i++] !== ")") falla(); return v; } } const v = suma(); if (s[i++] !== ",") return falla(); const d = suma(); if (s[i++] !== ")") falla(); const p = 10 ** d; return Math.sign(v) * Math.round(Math.abs(v) * p + 1e-9) / p; }
        const m = /^\d+(?:\.\d+)?/.exec(s.slice(i)); if (m) { i += m[0].length; return +m[0]; } const L = rango(); if (!L || L.length !== 1) return falla(); const x = L[0]; return x === null ? 0 : typeof x === "number" ? x : falla();
      };
      const v = suma(); return mal || i !== s.length || !isFinite(v) ? undefined : +v.toPrecision(15);
    }
    for (const r of sh.rows) for (const [c, cell] of r.cells) { if (!/<f\b/.test(cell.inner) || /\bt="(?:str|s|b|e|inlineStr)"/.test(cell.attrs)) continue; const v = celda(r.r, c, 0); if (v !== undefined && typeof v === "number") cell.inner = cell.inner.replace(/<v\b[^>]*>[\s\S]*?<\/v>|<v\/>/g, "") + `<v>${v}</v>`; }
  }
  function escribe(book, sh) {
    try { precalcula(book, sh); } catch { /* 엑셀이 열 때 셈한다 */ }
    const body = sh.rows.map((r) => `<row ${r.attrs}>${[...r.cells.values()].map((c) => (c.inner ? `<c ${c.attrs}>${c.inner}</c>` : `<c ${c.attrs}/>`)).join("")}</row>`).join("");
    book.files[sh.info.path] = enc.encode(`${sh.head}<sheetData>${body}</sheetData>${sh.tail}`);
    delete book.cache[sh.info.path];
    recalc(book);
  }
  function recalc(book) {
    // 새 수식이 생겼으니 계산 순서표를 지우고, 열 때 전체 계산하게 한다
    const cc = Object.keys(book.files).find((p) => /calcChain\.xml$/.test(p));
    if (cc) {
      delete book.files[cc];
      const rp = book.wbPath.replace(/([^/]+)$/, "_rels/$1.rels");
      book.files[rp] = enc.encode(book.read(rp).replace(/<Relationship\b[^>]*calcChain[^>]*?\/>/g, ""));
      book.files["[Content_Types].xml"] = enc.encode(book.read("[Content_Types].xml").replace(/<Override\b[^>]*calcChain[^>]*?\/>/g, ""));
    }
    let wb = book.read(book.wbPath);
    if (/<calcPr\b/.test(wb)) wb = wb.replace(/<calcPr\b([^>]*?)(\/?)>/, (m, a, e) => `<calcPr${setAttr(a, "fullCalcOnLoad", "1")}${e}>`);
    else wb = wb.replace(/(<\/definedNames>|<\/externalReferences>|<\/sheets>)(?![\s\S]*(?:<\/definedNames>|<\/externalReferences>|<\/sheets>))/, '$1<calcPr calcId="191029" fullCalcOnLoad="1"/>');
    book.files[book.wbPath] = enc.encode(wb);
  }
  const save = (book) => ff.zipSync(Object.fromEntries(Object.entries(book.files).map(([k, v]) => [k, [v, { level: /\.(png|jpe?g|gif|emf|wmf|bin)$/i.test(k) ? 0 : 6 }]])));

  // 저장한 파일을 다시 열어, 원래 값이 그대로이고 새 값만 들어갔는지 확인한다
  // 이미 저장한 칸 하나만 바꾼다. 그 칸에 우리가 넣은 값이 그대로 있을 때만 하고, 수식은 건드리지 않는다
  function fix(book, name, r, col, antes, ahora) {
    const sh = parseSheet(book, name); if (/<sheetProtection\b[^>]*\bsheet="(1|true)"/.test(sh.tail)) throw new XlsxError("protected");
    const row = sh.byR.get(r), had = row && row.cells.get(col.c), a = toCell(col, antes, book.d1904), v = toCell(col, ahora, book.d1904), hay = had ? valueOf(book, had) : null;
    if (!row || (had && /<f\b/.test(had.inner)) || (a ? hay !== a.v && !(typeof hay === "number" && parseNumber(String(antes))?.v === hay) : !blank(hay))) throw new XlsxError("cambiado");
    let s = had && attr(had.attrs, "s"); if (!s || s === "0") for (const q of sh.rows) { const z = q.r > 1 && q.r !== r && q.cells.get(col.c), w = z && typeof valueOf(book, z) === "number" && attr(z.attrs, "s"); if (w && w !== "0") { s = w; if (Math.abs(q.r - r) < 2) break; } } // 비어 있던 칸은 같은 열의 숫자 서식을 따른다
    const at = `r="${colName(col.c) + r}"${s ? ` s="${s}"` : ""}`;
    row.cells.set(col.c, !v ? { attrs: at, inner: "" } : v.kind === "s" ? { attrs: at + ' t="inlineStr"', inner: `<is><t xml:space="preserve">${esc(v.v)}</t></is>` } : { attrs: at, inner: `<v>${v.v}</v>` });
    row.cells = new Map([...row.cells].sort((x, y) => x[0] - y[0])); escribe(book, sh); return { r, c: col.c, v: v ? v.v : null };
  }
  function verify(beforeBytes, afterBytes, name, res) {
    const a = open(beforeBytes), b = open(afterBytes);
    if (a.sheets.map((s) => s.name).join("\0") !== b.sheets.map((s) => s.name).join("\0")) throw new XlsxError("verify_failed", "sheets");
    for (const s of a.sheets) {
      const x = parseSheet(a, s.name), y = parseSheet(b, s.name), own = s.name === name;
      const at = own && res.log.inserted ? res.end - res.log.inserted + 1 : Infinity;
      for (const r of x.rows) {
        const nr = r.r >= at ? r.r + res.log.inserted : r.r;
        for (const [c, cell] of r.cells) {
          if (/<f\b/.test(cell.inner)) { if (!/<f\b/.test(y.byR.get(nr)?.cells.get(c)?.inner || "")) throw new XlsxError("verify_failed", s.name + " " + colName(c) + r.r); continue; }
          const v = valueOf(a, cell);
          if (blank(v)) continue;
          if (valueOf(b, y.byR.get(nr)?.cells.get(c)) !== v) throw new XlsxError("verify_failed", s.name + " " + colName(c) + r.r);
        }
      }
      if (own) for (const w of res.written) for (const [c, v] of Object.entries(w.cells)) {
        const cell = y.byR.get(w.r)?.cells.get(+c);
        if (v === "=" ? !/<f\b/.test(cell?.inner || "") : valueOf(b, cell) !== v) throw new XlsxError("verify_failed", colName(+c) + w.r);
      }
    }
    for (const p of Object.keys(a.files)) if (/^xl\/(media|embeddings)\/|vbaProject/.test(p) && (!b.files[p] || b.files[p].length !== a.files[p].length)) throw new XlsxError("verify_failed", p);
    return true;
  }

  // ---------- 새 파일 ----------
  function create(name, headers, rows, types) {
    const H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', ns = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"', R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships", P = "http://schemas.openxmlformats.org/package/2006/relationships";
    const safe = (name || "Datos").replace(/[\\/?*[\]:]/g, " ").replace(/^'+|'+$/g, "").trim().slice(0, 31) || "Datos";
    const str = (ref, v, s) => `<c r="${ref}"${s ? ` s="${s}"` : ""} t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`;
    const w = headers.map((h, i) => Math.min(42, Math.max(9, ...[h, ...rows.map((r) => r[i])].map((v) => [...String(v ?? "")].reduce((n, ch) => n + (ch > "\u1100" ? 2 : 1), 0) + 2))));
    // 소수가 하나라도 있는 열은 모두 소수 둘째 자리까지 보여 준다(78과 135.50이 섞이지 않게)
    const pct = headers.map((h, i) => { const v = rows.map((r) => String(r[i] ?? "").trim()).filter(Boolean); return v.length > 0 && v.filter((x) => /%$/.test(x)).length > v.length / 2; }), T = (i) => ({ type: (types && types[i]) || "auto", pct: pct[i] });
    const deci = headers.map((h, i) => rows.some((r) => { const v = toCell(T(i), r[i]); return v && v.kind === "n" && !Number.isInteger(v.v); }));
    let body = `<row r="1">${headers.map((h, i) => str(colName(i + 1) + 1, h, 1)).join("")}</row>`;
    rows.forEach((r, k) => { body += `<row r="${k + 2}">${headers.map((h, i) => { const v = toCell(T(i), r[i]), ref = colName(i + 1) + (k + 2); return !v ? "" : v.kind === "s" ? str(ref, v.v) : `<c r="${ref}"${v.kind === "d" ? ' s="2"' : pct[i] || /%\s*$/.test(String(r[i])) ? ' s="4"' : deci[i] ? ' s="3"' : ""}><v>${v.v}</v></c>`; }).join("")}</row>`; });
    const f = {
      "[Content_Types].xml": `${H}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
      "_rels/.rels": `${H}<Relationships xmlns="${P}"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
      "xl/workbook.xml": `${H}<workbook ${ns} xmlns:r="${R}"><sheets><sheet name="${esc(safe)}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
      "xl/_rels/workbook.xml.rels": `${H}<Relationships xmlns="${P}"><Relationship Id="rId1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${R}/styles" Target="styles.xml"/></Relationships>`,
      "xl/styles.xml": `${H}<styleSheet ${ns}><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF00463C"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="5"><xf xfId="0"/><xf fontId="1" fillId="2" applyFont="1" applyFill="1" xfId="0"/><xf numFmtId="14" applyNumberFormat="1" xfId="0"/><xf numFmtId="4" applyNumberFormat="1" xfId="0"/><xf numFmtId="10" applyNumberFormat="1" xfId="0"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
      "xl/worksheets/sheet1.xml": `${H}<worksheet ${ns}><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${w.map((x, i) => `<col min="${i + 1}" max="${i + 1}" width="${x}" customWidth="1"/>`).join("")}</cols><sheetData>${body}</sheetData></worksheet>`,
    };
    return ff.zipSync(Object.fromEntries(Object.entries(f).map(([k, v]) => [k, enc.encode(v)])));
  }

  const api = { removeRows, modelo, libre, addColumns, filas, open, describe, append, fix, save, verify, create, parseNumber, toCell, serialToIso, isoToSerial, normKey, colName, XlsxError, _: { translate, shiftFormula, mapRefs, parseSheet, valueOf, formulaOf } };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.XL = api;
})(typeof self !== "undefined" ? self : globalThis);
