// Hace los íconos de Android a partir de www/icono.svg.
import { writeFile, readFile } from "fs/promises"; import { abrir } from "../tests/util.mjs";
const svg = await readFile(new URL("../www/icono.svg", import.meta.url), "utf8"), b = await abrir(), p = await b.newPage(), fg = svg.replace(/<rect[^>]*>/, "").replace("0 0 108 108", "-20 -20 148 148");
const T = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
for (const [d, n] of Object.entries(T)) for (const [k, s, t] of [["ic", svg, n], ["fg", fg, n * 2.25]]) { await p.setViewportSize({ width: t, height: t }); await p.setContent(`<body style="margin:0">${s.replace("<svg", `<svg width="${t}" height="${t}" style="display:block"`)}`); await writeFile(new URL(`../android-extra/res/${k}-${d}.png`, import.meta.url), await p.screenshot({ omitBackground: true })); }
await b.close();
