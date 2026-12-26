// Arma palabras.js y dibujos.js desde palabras.txt y Fluent Emoji (Microsoft, MIT).
// Uso: node scripts/dibujos.mjs <carpeta de @iconify-json/fluent-emoji-flat> <carpeta de la app>
import fs from "node:fs";
const [, , D, A] = process.argv, lee = f => JSON.parse(fs.readFileSync(`${D}/${f}`)), I = lee("icons.json"), C = lee("chars.json");
const EXTRA = ["1f380", "1f576", "1f3a9", "1f451", "1f381", "1f336", "1f9e2", "1f3a7", "1f512", "1f50c", "1f393", "1f371", "1f96a", "2b50", "1f41f", "1f9a0"];
const N = [], S = {}, hex = e => [...e].map(c => c.codePointAt(0).toString(16)).filter(c => c !== "fe0f").join("-");
const pon = k => { const m = C[k] || C[k + "-fe0f"], o = I.icons[m] || I.icons[I.aliases?.[m]?.parent]; if (!o) throw new Error("falta " + k); S[k] = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 32 32">${o.body}</svg>`; };
for (const l of fs.readFileSync(`${A}/palabras.txt`, "utf8").trim().split("\n")) { const [e, ...n] = l.split("|"), k = hex(e); pon(k); N.push([k, ...n.map(x => x.split(","))]); }
EXTRA.forEach(pon);
fs.writeFileSync(`${A}/palabras.js`, "export default [\n" + N.map(x => JSON.stringify(x)).join(",\n") + "\n];\n");
fs.writeFileSync(`${A}/dibujos.js`, "// Fluent Emoji, Microsoft (MIT)\nexport default " + JSON.stringify(S) + ";\n");
console.log(N.length, "palabras,", Math.round(fs.statSync(`${A}/dibujos.js`).size / 1024), "KB");
