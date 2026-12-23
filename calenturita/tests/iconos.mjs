import { createRequire } from "module"; import fs from "fs"; const { chromium } = createRequire("/")("playwright");
const b = await chromium.launch(), svg = fs.readFileSync("www/icon.svg", "utf8");
for (const n of [192, 512]) { const p = await b.newPage({ viewport: { width: n, height: n } }); await p.setContent(`<style>*{margin:0}svg{width:${n}px;display:block}</style>${svg}`); await p.screenshot({ path: `www/icon-${n}.png` }); }
await b.close();
