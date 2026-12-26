import http from "http"; import fs from "fs"; import path from "path";
const M = { html: "text/html", js: "text/javascript", css: "text/css", webp: "image/webp", mp3: "audio/mpeg", woff2: "font/woff2", svg: "image/svg+xml", webmanifest: "application/json" };
export const sirve = (raiz = process.env.LEO_WWW || new URL("../www", import.meta.url).pathname) => new Promise(r => { const s = http.createServer((q, a) => { const f = path.join(raiz, decodeURIComponent(q.url.split("?")[0]).replace(/\/$/, "/index.html")); if (!f.startsWith(raiz) || !fs.existsSync(f)) { a.writeHead(404); return a.end(); } a.writeHead(200, { "content-type": M[f.split(".").pop()] || "text/plain" }); fs.createReadStream(f).pipe(a); }).listen(0, () => r({ url: `http://localhost:${s.address().port}/`, fin: () => s.close() })); });

// De la portada a las lecciones, como un adulto: el enlace, el número y el botón.
export const aAdulto = async p => { await p.waitForTimeout(460); if (await p.$('[data-a="inicio"]')) await p.click('[data-a="inicio"]'); await p.waitForTimeout(460); await p.click("[data-v=letras]"); await p.waitForTimeout(460); await p.evaluate(() => document.querySelector(`[data-a="abre:${LEO.P.n}"]`).click()); await p.waitForTimeout(460); };
export const aLetras = async p => { await aAdulto(p); await p.click('[data-a="casa"]'); await p.waitForTimeout(460); };
