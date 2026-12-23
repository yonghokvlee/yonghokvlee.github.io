// Arma dist/index.html: un solo archivo con todo adentro (dibujos, letras y código).
import fs from 'node:fs'; import esbuild from 'esbuild'; import { execFileSync } from 'node:child_process';
const D = new URL('../', import.meta.url).pathname, b64 = f => fs.readFileSync(f).toString('base64'); fs.mkdirSync(D + 'dist', { recursive: true });
const { T } = await import(D + 'src/textos.js'); const ko = [...new Set(JSON.stringify(T.ko) + '늘먹던걸로한일째0123456789Q+/ '+JSON.stringify((await import(D + 'src/textos.js')).CUENTOS)+JSON.stringify((await import(D + 'src/textos.js')).MAS_CUENTOS))].join('');
const fnt = (pk, f) => D + `node_modules/@fontsource/${pk}/files/${f}.woff2`;
fs.writeFileSync(D + 'dist/ko.txt', ko); execFileSync('pyftsubset', [fnt('do-hyeon', 'do-hyeon-korean-400-normal'), '--text-file=' + D + 'dist/ko.txt', '--flavor=woff2', '--output-file=' + D + 'dist/ko.woff2']);
const cara = (n, w, f) => `@font-face{font-family:"${n}";font-weight:${w};src:url(data:font/woff2;base64,${b64(f)})}`;
const css = cara('Chicle', 400, fnt('chicle', 'chicle-latin-400-normal')) + cara('Asap Condensed', 600, fnt('asap-condensed', 'asap-condensed-latin-600-normal')) + cara('Do Hyeon', '400 700', D + 'dist/ko.woff2') + fs.readFileSync(D + 'src/estilo.css', 'utf8');
const js = (await esbuild.build({ entryPoints: [D + 'src/juego.js'], bundle: true, write: false, format: 'iife', target: 'es2020' })).outputFiles[0].text;
const arte = {}; for (const f of fs.readdirSync(D + 'www/arte')) arte[f.replace('.webp', '')] = 'data:image/webp;base64,' + b64(D + 'www/arte/' + f);
const html = fs.readFileSync(D + 'src/pagina.html', 'utf8').replace('/*CSS*/', () => css).replace('/*ARTE*/', () => 'window.ARTE=' + JSON.stringify(arte)).replace('/*JS*/', () => js.replace(/<\/script/g, '<\\/script'));
fs.writeFileSync(D + 'dist/index.html', html); for (const f of ['ko.txt', 'ko.woff2']) fs.unlinkSync(D + 'dist/' + f); console.log((html.length / 1e6).toFixed(2) + ' MB');
