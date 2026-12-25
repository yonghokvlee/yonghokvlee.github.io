// Junta la versión web en un solo HTML para compartirla como prueba. Uso: npm run build:web && node scripts/una-pagina.mjs salida.html
import { readFileSync, writeFileSync } from 'node:fs';
const html = readFileSync('dist/index.html', 'utf8'), ruta = html.match(/<script src="([^"]+)"/)[1];
const js = readFileSync('dist' + ruta, 'utf8').replace(/"(\/assets\/[^"]+\.ttf)"/g, (_, r) => `"data:font/ttf;base64,${readFileSync('dist' + r.split('?')[0]).toString('base64')}"`).replace(/<\/script/gi, '<\\/script');
const busca = 'App de prueba para saber hasta cuánto pagar por el galón de gasolina en Guatemala y en qué gasolinera conviene echar. Trae mapa de las más baratas de la capital, teclado para saber si el precio de un rótulo está caro, gráfica de un año, calculadora y registro de cargas. Negro y ámbar, como una bomba.';
writeFileSync(process.argv[2], html.replace(/<title>[^<]*<\/title>/, `<title>Galón Justo</title><meta name="claude:search" content="${busca}">`).replace(/<link rel="(icon|shortcut icon)"[^>]*>/g, '').replace(/<script src="[^"]+"[^>]*><\/script>/, () => `<script>${js}</script>`));
