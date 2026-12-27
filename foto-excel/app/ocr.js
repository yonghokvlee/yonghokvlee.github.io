/* ocr.js: 기기 안에서 글자를 찾고 읽는다(PP-OCR ONNX 모델). 사진은 밖으로 나가지 않는다.
 * 입력 이미지: {data: RGBA Uint8, width, height}. 결과: [{q:[[x,y]*4], text, conf, chars:[{ch,p,x}] }] */
(function (root) {
  "use strict";
  // ---------- 이미지 ----------
  function resize(img, w, h) { // 면적 평균(축소) + 쌍선형(확대)
    const { data: s, width: W, height: H } = img, out = new Uint8ClampedArray(w * h * 4), fx = W / w, fy = H / h;
    if (fx <= 1.01 && fy <= 1.01) {
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) sample(img, (x + .5) * fx - .5, (y + .5) * fy - .5, out, (y * w + x) * 4);
      return { data: out, width: w, height: h };
    }
    const nx = Math.max(1, Math.min(4, Math.round(fx))), ny = Math.max(1, Math.min(4, Math.round(fy)));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0;
      for (let j = 0; j < ny; j++) { const yy = Math.min(H - 1, ((y + (j + .5) / ny) * fy) | 0) * W; for (let i = 0; i < nx; i++) { const p = (yy + Math.min(W - 1, ((x + (i + .5) / nx) * fx) | 0)) * 4; r += s[p]; g += s[p + 1]; b += s[p + 2]; } }
      const n = nx * ny, o = (y * w + x) * 4; out[o] = r / n; out[o + 1] = g / n; out[o + 2] = b / n; out[o + 3] = 255;
    }
    return { data: out, width: w, height: h };
  }
  function sample(img, x, y, out, o) {
    const W = img.width, H = img.height, s = img.data;
    x = x < 0 ? 0 : x > W - 1 ? W - 1 : x; y = y < 0 ? 0 : y > H - 1 ? H - 1 : y;
    const x0 = x | 0, y0 = y | 0, x1 = x0 + 1 < W ? x0 + 1 : x0, y1 = y0 + 1 < H ? y0 + 1 : y0, a = x - x0, b = y - y0;
    const p = (y0 * W + x0) * 4, q = (y0 * W + x1) * 4, r = (y1 * W + x0) * 4, t = (y1 * W + x1) * 4;
    for (let k = 0; k < 3; k++) out[o + k] = (s[p + k] * (1 - a) + s[q + k] * a) * (1 - b) + (s[r + k] * (1 - a) + s[t + k] * a) * b;
    out[o + 3] = 255;
  }
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  function crop(img, q, h) { // 네모를 똑바로 펴서 높이 h로
    const w0 = Math.max(dist(q[0], q[1]), dist(q[3], q[2])), h0 = Math.max(dist(q[0], q[3]), dist(q[1], q[2]), 1), w = Math.max(8, Math.round(w0 / h0 * h));
    const out = new Uint8ClampedArray(w * h * 4), ss = Math.max(1, Math.min(3, Math.round(h0 / h)));
    const tmp = [0, 0, 0, 0];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0;
      for (let j = 0; j < ss; j++) for (let i = 0; i < ss; i++) {
        const u = (x + (i + .5) / ss) / w, v = (y + (j + .5) / ss) / h;
        const X = (q[0][0] * (1 - u) + q[1][0] * u) * (1 - v) + (q[3][0] * (1 - u) + q[2][0] * u) * v, Y = (q[0][1] * (1 - u) + q[1][1] * u) * (1 - v) + (q[3][1] * (1 - u) + q[2][1] * u) * v;
        sample(img, X, Y, tmp, 0); r += tmp[0]; g += tmp[1]; b += tmp[2];
      }
      const o = (y * w + x) * 4, n = ss * ss; out[o] = r / n; out[o + 1] = g / n; out[o + 2] = b / n; out[o + 3] = 255;
    }
    return { data: out, width: w, height: h };
  }

  // ---------- 글자 줄 찾기 ----------
  function hull(P) {
    P.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), L = [], U = [];
    for (const p of P) { while (L.length > 1 && c(L[L.length - 2], L[L.length - 1], p) <= 0) L.pop(); L.push(p); }
    for (const p of P.slice().reverse()) { while (U.length > 1 && c(U[U.length - 2], U[U.length - 1], p) <= 0) U.pop(); U.push(p); }
    return L.slice(0, -1).concat(U.slice(0, -1));
  }
  function minRect(P) {
    const H = hull(P); let best = null;
    for (let i = 0; i < H.length; i++) {
      const a = H[i], b = H[(i + 1) % H.length], l = dist(a, b); if (!l) continue;
      const ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l; let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
      for (const p of H) { const u = p[0] * ux + p[1] * uy, v = -p[0] * uy + p[1] * ux; if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v; }
      const A = (u1 - u0) * (v1 - v0); if (!best || A < best.A) best = { A, ux, uy, u0, u1, v0, v1 };
    }
    if (!best) return null;
    let { ux, uy, u0, u1, v0, v1 } = best;
    if (Math.abs(ux) < Math.abs(uy)) { [ux, uy, u0, u1, v0, v1] = [-uy, ux, v0, v1, -u1, -u0]; } // 가로 방향으로
    if (ux < 0) { ux = -ux; uy = -uy; [u0, u1] = [-u1, -u0]; [v0, v1] = [-v1, -v0]; }
    return { ux, uy, u0, u1, v0, v1 };
  }
  async function detect(img, det, opt) {
    const max = opt.detSide || 1600, s = Math.min(max / Math.max(img.width, img.height), 1.5);
    const w = Math.max(32, Math.round(img.width * s / 32) * 32), h = Math.max(32, Math.round(img.height * s / 32) * 32), r = resize(img, w, h), n = w * h, x = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const p = i * 4; x[i] = (r.data[p + 2] / 255 - .485) / .229; x[n + i] = (r.data[p + 1] / 255 - .456) / .224; x[2 * n + i] = (r.data[p] / 255 - .406) / .225; }
    const P = await det(x, [1, 3, h, w]), seen = new Uint8Array(n), out = [], kx = img.width / w, ky = img.height / h, st = [];
    for (let i = 0; i < n; i++) {
      if (seen[i] || P[i] < .3) continue;
      let sum = 0, cnt = 0; const edge = []; st.length = 0; st.push(i); seen[i] = 1;
      while (st.length) {
        const p = st.pop(), px = p % w, py = (p / w) | 0; sum += P[p]; cnt++; let e = false;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue; const X = px + dx, Y = py + dy;
          if (X < 0 || Y < 0 || X >= w || Y >= h) { e = true; continue; }
          const q = Y * w + X; if (P[q] < .3) e = true; else if (!seen[q]) { seen[q] = 1; st.push(q); }
        }
        if (e) edge.push([px, py]);
      }
      if (cnt < 12 || sum / cnt < (opt.boxThresh || .5)) continue;
      const m = minRect(edge); if (!m) continue;
      let bw = m.u1 - m.u0 + 1, bh = m.v1 - m.v0 + 1; if (Math.min(bw, bh) < 2.5) continue;
      const d = bw * bh * (opt.unclip || 1.6) / (2 * (bw + bh)), pt = (u, v) => [((u * m.ux - v * m.uy) + .5) * kx, ((u * m.uy + v * m.ux) + .5) * ky];
      out.push({ q: [pt(m.u0 - d, m.v0 - d), pt(m.u1 + d, m.v0 - d), pt(m.u1 + d, m.v1 + d), pt(m.u0 - d, m.v1 + d)], score: sum / cnt });
    }
    return out;
  }

  // ---------- 읽기 ----------
  function decode(P, off, T, C, dict, scale) {
    let last = 0; const chars = [];
    for (let t = 0; t < T; t++) {
      let k = 0, m = -1, k2 = 0, m2 = -1; const o = off + t * C;
      for (let c = 0; c < C; c++) { const v = P[o + c]; if (v > m) { m2 = m; k2 = k; m = v; k = c; } else if (v > m2) { m2 = v; k2 = c; } }
      const alt = k2 ? dict[k2 - 1] ?? " " : "";
      if (k && k !== last) chars.push({ ch: dict[k - 1] ?? " ", p: m, x: (t + .5) / scale, k, alt, ap: m2 });
      else if (k && k === last && chars.length && m > chars[chars.length - 1].p) Object.assign(chars[chars.length - 1], { p: m, alt, ap: m2 });
      last = k;
    }
    return chars;
  }
  async function read(img, boxes, rec, dict, opt) {
    const L = boxes.map((b, i) => ({ i, im: b.im || (b.im = crop(img, b.q, 48)) })).sort((a, b) => b.im.width - a.im.width), res = [], B = opt.batch || 6;
    const par = rec.par || 1; let sig = 0, hechos = 0; // par: 동시에 돌릴 수 있는 묶음 수
    const tanda = async (puesto) => { while (sig < L.length) {
      if (par > 1) await new Promise((r) => setTimeout(r)); // 옆 작업자의 답을 받을 틈
      if (sig >= L.length) break; const g = L.slice(sig, (sig += B)), w = Math.min(3200, Math.max(160, Math.ceil(Math.max(...g.map((x) => x.im.width)) / 8) * 8)), n = 48 * w, x = new Float32Array(g.length * 3 * n);
      g.forEach((e, bi) => {
        const im = e.im.width > w ? resize(e.im, w, 48) : e.im; e.used = im.width;
        for (let y = 0; y < 48; y++) for (let X = 0; X < im.width; X++) { const p = (y * im.width + X) * 4, o = bi * 3 * n + y * w + X; x[o] = im.data[p + 2] / 127.5 - 1; x[o + n] = im.data[p + 1] / 127.5 - 1; x[o + 2 * n] = im.data[p] / 127.5 - 1; }
      });
      const { data, dims } = await rec(x, [g.length, 3, 48, w], puesto), [, T, C] = dims;
      g.forEach((e, bi) => { res[e.i] = decode(data, bi * T * C, T, C, dict, T * e.used / w); });
      opt.done && opt.done(g.map((e) => e.i)); hechos += g.length; opt.progress && opt.progress(hechos / L.length);
    } };
    await Promise.all(Array.from({ length: par }, (_, i) => tanda(par - 1 - i)));
    return res;
  }
  const avg = (c) => (c.length ? c.reduce((s, x) => s + x.p, 0) / c.length : 0);
  const trim = (c) => { let a = 0, b = c.length; while (a < b && c[a].ch.trim() === "") a++; while (b > a && c[b - 1].ch.trim() === "") b--; return c.slice(a, b); };
  // 상자 안에 읽히지 않은 넓은 자리가 있는가(글자를 빠뜨렸다는 신호)
  function gapIn(c, box) {
    const v = c.filter((x) => x.ch.trim()); if (!v.length || !box.im) return false;
    const w = box.im.width / 48, cw = Math.max(.3, v.length > 2 ? Math.min(.9, (v[v.length - 1].x - v[0].x) * w / (v.length - 1)) : .5);
    if (v[0].x * w > 1.1 + cw || (1 - v[v.length - 1].x) * w > 1.1 + cw) return true;
    for (let i = 1; i < v.length; i++) { const wide = /[가-힣]/.test(v[i].ch + v[i - 1].ch) ? .95 : cw; if ((v[i].x - v[i - 1].x) * w > 1.15 + wide) return true; }
    return false;
  }
  // 정해 준 자리만 다시 읽는다
  async function readAt(img, quads, engine, opt = {}) {
    const B = quads.map((x) => ({ q: x.q })), r = await read(img, B, engine.rec, engine.dict, opt);
    return B.map((b, i) => { const c = trim(r[i]); return { q: b.q, again: true, text: c.map((x) => x.ch).join(""), conf: avg(c), chars: c }; }).filter((b) => b.text && b.conf > .45 && !/^[|\\\-_.,'l]+$/.test(b.text));
  }
  function rotate(img, g) { // 시계 방향 90, 180, 270도
    const { data, width: W, height: H } = img, s = new Uint32Array(data.buffer.slice(data.byteOffset, data.byteOffset + W * H * 4)), w = g === 180 ? W : H, h = g === 180 ? H : W, d = new Uint32Array(w * h);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = s[y * W + x]; if (g === 90) d[x * w + (H - 1 - y)] = p; else if (g === 180) d[(H - 1 - y) * w + (W - 1 - x)] = p; else d[(W - 1 - x) * w + y] = p; }
    return { data: new Uint8ClampedArray(d.buffer), width: w, height: h };
  }
  const HAN = /[\u3400-\u9fff\u3040-\u30ff\uff00-\uffef]/;

  // engine: {det, rec, dict, ko?:{rec, dict}}
  async function run(img, engine, opt = {}) {
    let boxes = await detect(img, engine.det, opt), giro = 0;
    // 옆으로 누운 사진: 글자 상자가 대부분 세로로 길면 돌려서 다시 찾는다
    const forma = (b) => dist(b.q[0], b.q[1]) / (dist(b.q[0], b.q[3]) || 1), alto = boxes.filter((b) => forma(b) < .55).length, ancho = boxes.filter((b) => forma(b) > 1.8).length;
    if (alto >= 3 && alto > 1.5 * ancho) { giro = 90; img = rotate(img, 90); opt.giro && opt.giro(90); boxes = await detect(img, engine.det, opt); }
    // 거꾸로 된 사진: 긴 줄 몇 개를 먼저 읽어 보고, 자신 없으면 뒤집어서도 읽어 비교한다
    const muestra = boxes.filter((b) => forma(b) > 2.5).sort((a, b) => b.score * Math.min(forma(b), 9) - a.score * Math.min(forma(a), 9)).slice(0, 6);
    if (muestra.length >= 3) {
      const conf = (r) => r.reduce((s, c) => s + avg(c), 0) / r.length, alReves = muestra.map((b) => ({ q: [b.q[2], b.q[3], b.q[0], b.q[1]] })); let bien = conf(await read(img, muestra, engine.rec, engine.dict, {}));
      if (bien < .85) {
        let rev = conf(await read(img, alReves, engine.rec, engine.dict, {}));
        // 한글은 기본 모델이 못 읽으므로 뒤집혔다고 정하기 전에 한국어 모델로도 견준다
        if (rev > bien + .08 && engine.ko) { const k = await engine.ko(); bien = Math.max(bien, conf(await read(img, muestra, k.rec, k.dict, {}))); rev = Math.max(rev, conf(await read(img, alReves, k.rec, k.dict, {}))); }
        if (rev > bien + .08) { img = rotate(img, 180); giro += 180; opt.giro && opt.giro(giro); const W = img.width, H = img.height, v = (p) => [W - p[0], H - p[1]]; boxes = boxes.map((b) => ({ q: [v(b.q[2]), v(b.q[3]), v(b.q[0]), v(b.q[1])], score: b.score })); }
      }
    }
    opt.boxes && opt.boxes(boxes.map((b) => b.q)); opt.progress && opt.progress(0);
    let res = await read(img, boxes, engine.rec, engine.dict, opt);
    if (engine.ko) {
      // 한국어 서류인지 본다: 기본 모델이 한자 모양으로 읽거나 자신 없어 하는 줄만 한국어 모델로 다시 읽는다
      const T = (c) => c.map((x) => x.ch).join(""), hole = (i) => gapIn(res[i], boxes[i]), numeric = (t) => /^[\d.,\s/%$Q()-]+$/.test(t);
      const again = async (idx, all) => {
        if (!idx.length) return 0;
        const k = await engine.ko(), r = await read(img, idx.map((i) => boxes[i]), k.rec, k.dict, { batch: opt.batch }); let hits = 0;
        idx.forEach((i, j) => {
          const a = res[i], b = r[j], ta = T(a), tb = T(b), h = /[가-힣]/.test(tb), han = HAN.test(ta); if (h && avg(b) > .5) hits++;
          if (h ? han || all || hole(i) || avg(b) > avg(a) : avg(b) > avg(a) + (all ? 0 : .1) || (han && avg(b) > .5)) res[i] = b;
        });
        return hits;
      };
      const all = boxes.map((b, i) => i), first = all.filter((i) => HAN.test(T(res[i])) || avg(res[i]) < .8 || hole(i) || opt.lang === "ko");
      const hits = await again(first, false);
      // 한글이 여러 줄이면 한국어 서류다. 숫자가 아닌 나머지 줄도 한국어 모델로 읽는다
      if (hits >= 3) await again(all.filter((i) => !first.includes(i) && (!numeric(T(res[i])) || /[()]/.test(T(res[i])))), true);
    }
    const fin = boxes.map((b, i) => { const gap = gapIn(res[i], b), c = trim(res[i]); return { q: b.q, gap, text: c.map((x) => x.ch).join(""), conf: avg(c), min: c.reduce((m, x) => Math.min(m, x.p), 1), chars: c.map((x) => ({ ch: x.ch, p: x.p, x: x.x, alt: x.alt, ap: x.ap })) }; }).filter((b) => b.text && b.conf > .3);
    fin.giro = giro; return fin;
  }
  const api = { run, readAt, rotate, detect, crop, resize };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.OCR = api;
})(typeof self !== "undefined" ? self : globalThis);
