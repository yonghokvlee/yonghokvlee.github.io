// Arma en <carpeta> la página de prueba para el navegador, con los mismos archivos de la app.
import fs from 'fs'; import path from 'path';
const R = new URL('..', import.meta.url).pathname, sal = process.argv[2]; fs.rmSync(sal, { recursive: true, force: true }); fs.cpSync(R + 'www', sal, { recursive: true }); fs.copyFileSync(R + 'web/prueba.js', path.join(sal, 'js/prueba.js'));
for (const f of ['sw.js', 'manifest.webmanifest']) fs.rmSync(path.join(sal, f));
let h = fs.readFileSync(path.join(sal, 'index.html'), 'utf8').replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\n?/, '').replace('<link rel="manifest" href="manifest.webmanifest">', '').replace('</title>', '</title><meta name="claude:search" content="Cuaderno de fiado para una tienda de barrio. Se dice o se escribe quién llevó qué y a cómo, y la app hace la cuenta en un vale. Español, inglés y coreano. Verde botella, blanco y rojo, como un talonario de papel.">').replace('<script src="js/capacitor.js"></script>', '<script src="js/prueba.js"></script>');
fs.writeFileSync(path.join(sal, 'index.html'), h);
