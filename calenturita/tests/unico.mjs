// Une la app en un solo HTML para probarla con un enlace: node tests/unico.mjs salida.html
import fs from "fs";
const r = f => fs.readFileSync("www/" + f, "utf8"), strip = s => s.replace(/^import .*$/gm, "").replace(/^export /gm, "");
const css = r("style.css").replace(/url\((fonts\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${fs.readFileSync("www/" + f).toString("base64")})`);
const names = s => [...s.matchAll(/^export (?:const|function|async function) (\w+)/gm)].map(m => m[1]).join(", "), core = r("core.js"), js = `const C = (() => {\n${strip(core)}\nreturn { ${names(core)} };\n})();\n${strip(r("i18n.js")).replace("let L = 0", "let L = 0")}\n(() => {\n${strip(r("app.js")).replace(/^if \("serviceWorker".*$/m, "")}\n})();`;
fs.writeFileSync(process.argv[2], `<!DOCTYPE html>\n<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Calenturita</title><style>${css}</style></head><body><div id="app"></div><script type="module">${js.replace(/<\/script/g, "<\\/script")}</script></body></html>`);
