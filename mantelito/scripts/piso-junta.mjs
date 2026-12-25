// Junta el juego y three.js en www/js/piso-junto.js. Uso: node scripts/piso-junta.mjs (necesita npm ci)
import { build } from 'esbuild'; await build({ entryPoints: ['www/js/piso.js'], bundle: true, minify: true, format: 'esm', charset: 'utf8', outfile: 'www/js/piso-junto.js' });
