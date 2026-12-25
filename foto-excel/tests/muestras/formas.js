// node formas.js 폴더 [-v]: gen5.py가 만든 모양별 가짜 서류를 새 엑셀로 옮겼을 때 맞은 칸. 글자는 폴더의 p0.json(미리 읽어 둔 것)에서 가져온다
const fs = require("fs"), path = require("path"), T = require(path.join(__dirname, "../../app/tabla.js")), [, , D, v] = process.argv;
const N = (s) => String(s ?? "").replace(/^(\d\d)-(\d\d)-(\d\d)$/, "20$3-$2-$1").normalize("NFKC").toLowerCase().replace(/[\s,.]/g, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC"), O = JSON.parse(fs.readFileSync(D + "/p0.json")), res = {};
for (const t of JSON.parse(fs.readFileSync(D + "/truth.json"))) {
  const d = T.nuevo(O[t.id], "Col"), m = d.columns.length ? T.map(O[t.id], d, {}) : { rows: [] }, cs = d.columns.slice(-t.cols.length), x = (res[t.kind] ||= { n: 0, ok: 0, mudo: 0 }), des = m.rows.findIndex((r) => cs.some((c) => N(r[c.c]?.text) && N(r[c.c].text) === N(t.rows[0][t.kind === "mano" ? 0 : 1])));
  t.rows.forEach((r, i) => { const o = m.rows[i + Math.max(0, des)] || {}; r.forEach((w, k) => { const c = cs[k], y = c && o[c.c]; if (!w && !y?.text) return; x.n++; if (N(y?.text) === N(w)) x.ok++; else { const f = y?.flags?.length; if (!f) x.mudo++; if (v) console.log(t.id, t.kind, i + 1, t.cols[k], "정답", w, "읽음", y?.text, f ? "표시함" : "몰래"); } }); });
  if (v) console.log(t.id, t.kind, d.columns.map((c) => c.name).join(" | "), m.rows.length + "/" + t.rows.length);
}
for (const [k, x] of Object.entries(res)) console.log(k.padEnd(11), `${x.ok}/${x.n}`, (100 * x.ok / x.n).toFixed(1) + "%", "몰래", x.mudo);
