// Pasa los SVG del ícono a los PNG de Android. node scripts/icono.mjs
import fs from "node:fs"; import { chromium } from "../tests/util.mjs"; const R = new URL("../", import.meta.url), b = await chromium.launch(), g = await b.newPage(); fs.mkdirSync(new URL("android-extra/res", R), { recursive: true });
const pinta = async (svg, n, f, r = 0) => { await g.setViewportSize({ width: n, height: n }); await g.setContent(`<style>*{margin:0}svg{display:block;width:${n}px;height:${n}px;border-radius:${r}%}</style>` + fs.readFileSync(new URL(svg, R), "utf8")); await g.screenshot({ path: new URL("android-extra/res/" + f, R).pathname, omitBackground: true }); };
for (const [d, k] of Object.entries({ mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 })) { await pinta("www/icon.svg", 48 * k, `ic-${d}.png`, 20); await pinta("android-extra/frente.svg", 108 * k, `fg-${d}.png`); }
await pinta("www/icon.svg", 512, "../play-512.png"); await b.close();
