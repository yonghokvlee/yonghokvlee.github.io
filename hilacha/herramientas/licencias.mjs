// Junta los textos completos de licencias/ en www/licencias.html, que se abre desde Ajustes.
import { readFileSync, writeFileSync } from 'node:fs';
const D = new URL('../licencias/', import.meta.url), W = new URL('../www/', import.meta.url);
const QUE = [['Bagel Fat One', 'BagelFatOne-OFL.txt'], ['Nunito', 'Nunito-OFL.txt'], ['Gowun Dodum', 'GowunDodum-OFL.txt'], ['Tabler Icons', 'Tabler-MIT.txt'], ['FluidR3 GM', 'FluidR3-CC-BY-3.0.txt'], ['Capacitor', 'Capacitor-MIT.txt'], ['AndroidX, Apache Cordova', 'AndroidX-Cordova-Apache-2.0.txt']];
const limpia = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const estilo = readFileSync(new URL('privacidad.html', W), 'utf8').match(/<style>[\s\S]*?<\/style>/)[0].replace('</style>', 'pre{white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.5 system-ui,sans-serif}\n</style>');
writeFileSync(new URL('licencias.html', W), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Hilacha · Licencias</title>
${estilo}
</head>
<body><main>
<nav><a href="index.html">←&nbsp;Hilacha</a></nav>
${QUE.map(([n, f]) => `<section><h2>${n}</h2><pre>${limpia(readFileSync(new URL(f, D), 'utf8').trim())}</pre></section>`).join('\n')}
</main></body></html>
`);
