// Arma la app en un solo HTML para la versión de prueba. Uso: node herramientas/demo.mjs <esbuild> <salida.html>
import fs from "node:fs"; import { execFileSync } from "node:child_process";
const [esb, out] = process.argv.slice(2), W = new URL("../www/", import.meta.url).pathname, js = execFileSync(esb, [W + "app.js", "--bundle", "--format=iife", "--charset=utf8"], { maxBuffer: 1e8 }).toString().replaceAll("</script", "<\\/script");
const css = fs.readFileSync(W + "style.css", "utf8").replace(/url\((fonts\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${fs.readFileSync(W + f).toString("base64")})`);
fs.writeFileSync(out, `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>Doce Animales</title>
<meta name="claude:search" content="Versión de prueba de una app de horóscopo coreano en español, inglés y coreano. Se escribe la fecha de nacimiento y salen el animal, el día, la compatibilidad con otra persona y el significado de los sueños. Se ve como una carta del cielo antigua, con animales dibujados como constelaciones.">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#16181A"><style>:root{color-scheme:light}${css}</style></head>
<body><div id="app"></div><script>${js}</script></body></html>`);
