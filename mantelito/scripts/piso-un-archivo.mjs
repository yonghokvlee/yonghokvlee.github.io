// Junta ¡Al piso! en un solo HTML para probarlo sin instalar. Uso: node scripts/piso-un-archivo.mjs salida.html
import fs from 'fs'; const b64 = f => fs.readFileSync(f).toString('base64'), js = fs.readFileSync('www/js/piso-junto.js', 'utf8').replace(/<\/script/g, '<\\/script');
const fotos = Object.fromEntries(fs.readdirSync('www/piso').map(f => [f.replace('.webp', ''), 'data:image/webp;base64,' + b64('www/piso/' + f)]));
const html = fs.readFileSync('www/piso.html', 'utf8').replace(/url\(fonts\/([\w-]+\.woff2)\)/g, (_, f) => `url(data:font/woff2;base64,${b64('www/fonts/' + f)})`);
fs.writeFileSync(process.argv[2], html.replace('<script type="module" src="js/piso-junto.js"></script>', () => `<script>window.PISO_FOTOS=${JSON.stringify(fotos)}</script><script type="module">${js}</script>`));
