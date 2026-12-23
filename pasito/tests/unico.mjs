// Une la app en un solo HTML para probarla con un enlace: node tests/unico.mjs salida.html
import fs from "fs";
const r = f => fs.readFileSync("www/" + f, "utf8"), b64 = f => fs.readFileSync("www/" + f).toString("base64");
const css = r("style.css").replace(/url\((fonts\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${b64(f)})`);
const strip = s => s.replace(/^import .*?;\s*$/gm, "").replace(/^export /gm, "");
const js = ["data-a.js", "data-b.js", "data-c.js", "data-en.js"].map(f => strip(r(f))).join("\n") + "\nconst E = (() => {\n" + strip(r("engine.js")) + "\nreturn { AREAS, MATS, BASIC, ACTS, BY, W, isoOf, need, steps, checkDue, planDay, planWeek, stats, change, firsts, safe, hasMats };\n})();\n" + strip(r("i18n.js")) + "\n" + strip(r("vacunas.js")) + "\n(() => {\n" + strip(r("app.js")).replace(/^if \("serviceWorker".*$/m, "") + "\n})();";
fs.writeFileSync(process.argv[2], `<!DOCTYPE html>\n<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Pasito</title><style>${css}</style></head><body><div id="app"></div><script type="module">${js.replace(/<\/script/g, "<\\/script")}</script></body></html>`);
