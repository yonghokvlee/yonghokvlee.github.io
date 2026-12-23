// Junta los cincos en un solo HTML para probarla sin instalar. Uso: node scripts/cincos-un-archivo.mjs salida.html <ruta a esbuild>
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const esbuild = createRequire(import.meta.url)(path.resolve(process.argv[3])), b64 = f => fs.readFileSync(f).toString('base64');
const js = (await esbuild.build({ entryPoints: ['www/js/cincos.js'], bundle: true, minify: true, write: false, format: 'iife', charset: 'utf8' })).outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const usa = fs.readFileSync('www/js/cincos.js', 'utf8'), fotos = Object.fromEntries(fs.readdirSync('www/cincos').map(f => f.replace('.webp', '')).filter(k => usa.includes(`'${k}'`)).map(k => [k, 'data:image/webp;base64,' + b64(`www/cincos/${k}.webp`)]));
const html = fs.readFileSync('www/cincos.html', 'utf8').replace(/url\(fonts\/([\w-]+\.woff2)\)/g, (_, f) => `url(data:font/woff2;base64,${b64('www/fonts/' + f)})`);
fs.writeFileSync(process.argv[2], html.replace('<script type="module" src="js/cincos.js"></script>', () => `<script>window.CINCOS_FOTOS=${JSON.stringify(fotos)};${js}</script>`));
