// Arma dist/index.html: un solo archivo con todo adentro (dibujos, letras y código).
import fs from 'node:fs'; import esbuild from 'esbuild'; import { execFileSync } from 'node:child_process';
const D = new URL('../', import.meta.url).pathname, b64 = f => fs.readFileSync(f).toString('base64'); fs.mkdirSync(D + 'dist', { recursive: true });
const { T, CUENTOS } = await import(D + 'src/textos.js'); const ko = [...new Set(JSON.stringify(T.ko) + '늘먹던걸로한일째0123456789Q+/ ' + JSON.stringify(CUENTOS))].join('');
const fnt = (pk, f) => D + `node_modules/@fontsource/${pk}/files/${f}.woff2`;
fs.writeFileSync(D + 'dist/ko.txt', ko); execFileSync('pyftsubset', [fnt('do-hyeon', 'do-hyeon-korean-400-normal'), '--text-file=' + D + 'dist/ko.txt', '--flavor=woff2', '--output-file=' + D + 'dist/ko.woff2']);
// dist/ = para la app: solo lo que se ve primero carga primero. dist-uno/ = todo en un archivo, para compartir.
for (const d of ['dist/letras', 'dist/arte', 'dist-uno']) fs.mkdirSync(D + d, { recursive: true });
const letras = [['Poetsen One', 400, fnt('poetsen-one', 'poetsen-one-latin-400-normal'), 'titulo'], ['Asap Condensed', 600, fnt('asap-condensed', 'asap-condensed-latin-600-normal'), 'texto'], ['Do Hyeon', '400 700', D + 'dist/ko.woff2', 'coreano', 'unicode-range:U+1100-11FF,U+3130-318F,U+AC00-D7A3;']];
const css = src => letras.map(l => `@font-face{font-family:"${l[0]}";font-weight:${l[1]};font-display:block;${l[4] || ''}src:url(${src(l)})}`).join('') + fs.readFileSync(D + 'src/estilo.css', 'utf8');
const lic = { LICENCIAS: JSON.stringify(fs.readdirSync(D + 'licencias').sort().map(f => `===== ${f.replace('.txt', '')} =====\n\n${fs.readFileSync(D + 'licencias/' + f, 'utf8').trim()}`).join('\n\n\n')) };
const js = (await esbuild.build({ entryPoints: [D + 'src/juego.js'], bundle: true, write: false, define: lic, format: 'iife', target: 'es2020' })).outputFiles[0].text, min = (await esbuild.build({ entryPoints: [D + 'src/juego.js'], bundle: true, minify: true, write: false, define: lic, format: 'iife', target: 'es2020' })).outputFiles[0].text;
const arte = {}; for (const f of fs.readdirSync(D + 'www/arte')) { fs.copyFileSync(D + 'www/arte/' + f, D + 'dist/arte/' + f); arte[f.replace('.webp', '')] = 'data:image/webp;base64,' + b64(D + 'www/arte/' + f); }
const pag = (c, a, j) => fs.readFileSync(D + 'src/pagina.html', 'utf8').replace('/*CSS*/', () => c).replace('/*ARTE*/', () => a).replace('/*JS*/', () => j.replace(/<\/script/g, '<\\/script'));
fs.writeFileSync(D + 'dist-uno/index.html', pag(css(l => 'data:font/woff2;base64,' + b64(l[2])), 'window.ARTE=' + JSON.stringify(arte), js));
fs.copyFileSync(D + 'privacidad.html', D + 'dist/privacidad.html'); for (const l of letras) fs.copyFileSync(l[2], D + `dist/letras/${l[3]}.woff2`); fs.writeFileSync(D + 'dist/index.html', pag(css(l => `letras/${l[3]}.woff2`), '', min));
for (const f of ['ko.txt', 'ko.woff2']) fs.unlinkSync(D + 'dist/' + f); console.log('dist-uno', (fs.statSync(D + 'dist-uno/index.html').size / 1e6).toFixed(2) + ' MB');
