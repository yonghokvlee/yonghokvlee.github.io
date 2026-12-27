// Arma los doce trucos en un solo HTML para la versión de prueba. Uso: node herramientas/doce.mjs <esbuild> <salida.html>
import fs from "node:fs"; import { execFileSync } from "node:child_process";
const [esb, out] = process.argv.slice(2), W = new URL("../prototipos/", import.meta.url).pathname, js = execFileSync(esb, [W + "doce.js", "--bundle", "--minify-whitespace", "--format=iife", "--target=chrome83", "--charset=utf8"], { maxBuffer: 1e8 }).toString().replaceAll("</script", "<\\/script");
const css = (fs.readFileSync(W + "cara.css", "utf8") + fs.readFileSync(W + "doce.css", "utf8")).replace(/url\((fonts\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${fs.readFileSync(W + f).toString("base64")})`);
fs.writeFileSync(out, `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>Doce Animales</title>
<meta name="claude:search" content="Versión de prueba de un juego para teléfono en español, inglés y coreano. Doce animales del calendario coreano adivinan lo que la persona pensó, cada uno con un truco distinto, y la persona descubre cómo lo hicieron.">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#2748A0"><style>:root{color-scheme:light}${css}</style></head>
<body><div id="a"></div><script>window.DEMO = true;${js}</script></body></html>`);
