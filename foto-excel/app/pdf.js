/* pdf.js: PDF 서류. 글자가 들어 있는 PDF는 인식하지 않고 그 글자를 그대로 쓴다. 스캔한 PDF는 그림으로 바꿔 사진처럼 읽는다.
 * 큰 도구(pdfjs.js, Mozilla pdf.js 4.10.38, Apache-2.0)는 PDF를 고른 때에만 받는다. 파일은 기기 밖으로 나가지 않는다. */
(function (root) {
  "use strict";
  const MAX = 100;
  // 글자 조각을 줄 상자로 잇는다. 넓은 틈은 다른 칸이다
  function cajas(items, T) {
    const P = items.filter((i) => i.str && i.str.trim()).map((i) => {
      const [a, b, c, d, e, f] = T(i.transform), h = Math.hypot(c, d) || 1, l = Math.hypot(a, b) || 1; return { s: i.str, x: e, y: f, h, w: i.width * T.k, ux: a / l, uy: b / l };
    }).filter((i) => i.w > 0);
    const out = []; P.sort((a, b) => (Math.abs(a.y - b.y) > .4 * Math.min(a.h, b.h) ? a.y - b.y : a.x - b.x));
    for (const p of P) {
      const u = out.find((o) => Math.abs(o.uy - p.uy) < .02 && Math.abs(o.y - p.y) < .3 * Math.min(o.h, p.h) && p.x - (o.x + o.w) < .5 * Math.max(o.h, p.h) && p.x - (o.x + o.w) > -.3 * p.h);
      if (!u) { out.push({ ...p, t: [p] }); continue; } u.t.push(p); u.w = p.x + p.w - u.x; u.h = Math.max(u.h, p.h);
    }
    return out.map((o) => {
      const ch = []; let fin = null;
      for (const p of o.t) { const s = [...p.s.normalize("NFC")]; if (fin !== null && p.x - fin > .12 * p.h && ch.length && ch[ch.length - 1].ch !== " " && s[0] !== " ") ch.push({ ch: " ", p: 1, x: ((fin + p.x) / 2 - o.x) / o.w }); s.forEach((c, k) => ch.push({ ch: c, p: 1, x: (p.x - o.x + p.w * (k + .5) / s.length) / o.w })); fin = p.x + p.w; }
      while (ch.length && !ch[0].ch.trim()) ch.shift(); while (ch.length && !ch[ch.length - 1].ch.trim()) ch.pop();
      const q = (u, v) => [o.x + u * o.ux - v * o.uy, o.y + u * o.uy + v * o.ux];
      return { q: [q(-2, -.92 * o.h), q(o.w + 2, -.92 * o.h), q(o.w + 2, .3 * o.h), q(-2, .3 * o.h)], gap: false, text: ch.map((c) => c.ch).join(""), conf: 1, min: 1, chars: ch };
    }).filter((b) => b.text);
  }
  async function paginas(file, avisa) {
    const L = await import("./pdfjs.js"); L.GlobalWorkerOptions.workerSrc = new URL("pdfjs-worker.js", document.baseURI).href;
    const doc = await L.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false, useSystemFonts: true }).promise, out = [];
    for (let n = 1; n <= Math.min(MAX, doc.numPages); n++) {
      avisa && avisa(n, Math.min(MAX, doc.numPages), doc.numPages); const pg = await doc.getPage(n), v1 = pg.getViewport({ scale: 1 }), k = Math.min(4, 2200 / Math.max(v1.width, v1.height)), v = pg.getViewport({ scale: k }), c = document.createElement("canvas"); c.width = Math.round(v.width); c.height = Math.round(v.height);
      const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); await pg.render({ canvasContext: x, viewport: v }).promise;
      const T = (m) => L.Util.transform(v.transform, m); T.k = k; const b = cajas((await pg.getTextContent()).items, T);
      out.push({ blob: await new Promise((ok) => c.toBlob(ok, "image/jpeg", .92)), cajas: b.length >= 6 ? b : null });
    }
    await doc.destroy(); return out;
  }
  root.PDFS = { es: (f) => f.type === "application/pdf" || /\.pdf$/i.test(f.name || ""), paginas, cajas };
})(typeof self !== "undefined" ? self : globalThis);
