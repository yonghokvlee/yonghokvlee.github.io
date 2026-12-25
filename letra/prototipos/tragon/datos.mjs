import fs from "node:fs"; const D = "/tmp/w/c/npm/node_modules/@iconify-json/noto/", I = JSON.parse(fs.readFileSync(D + "icons.json")), C = JSON.parse(fs.readFileSync(D + "chars.json"));
const N = [], S = {}, cho = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ", c0 = { es: {}, en: {}, ko: {} };
for (const l of fs.readFileSync("palabras.txt", "utf8").trim().split("\n")) { const [e, ...n] = l.split("|"), k = [...e].map(x => x.codePointAt(0).toString(16)).filter(x => x !== "fe0f").join("-"), m = C[k] || C[k + "-fe0f"], o = I.icons[m] || I.icons[I.aliases?.[m]?.parent]; if (!o) { console.log("falta", e, k); continue; }
  S[k] = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">${o.body}</svg>`; const w = n.map(x => x.split(",")); N.push([k, ...w]);
  ["es", "en", "ko"].forEach((L, i) => { for (const a of new Set(w[i].map(x => L === "ko" ? cho[Math.floor((x.charCodeAt(0) - 0xac00) / 588)] : x[0].normalize("NFD")[0].toUpperCase()))) (c0[L][a] ||= []).push(w[i][0]); }); }
for (const k of ["1f380", "1f576"]) S[k] = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">${I.icons[C[k] || C[k + "-fe0f"]].body}</svg>`;
fs.writeFileSync("palabras.js", "export default [\n" + N.map(x => JSON.stringify(x)).join(",\n") + "\n];\n"); fs.writeFileSync("dibujos.js", "// Noto Emoji (Apache 2.0)\nexport default " + JSON.stringify(S) + ";\n");
for (const L in c0) console.log(L, Object.entries(c0[L]).sort((a, b) => b[1].length - a[1].length).map(([k, v]) => k + v.length).join(" ")); console.log(fs.statSync("dibujos.js").size);
