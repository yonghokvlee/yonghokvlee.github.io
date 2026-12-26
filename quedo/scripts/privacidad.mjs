// Escribe www/privacidad.html desde www/js/privacidad.js. Uso: node scripts/privacidad.mjs
import fs from 'fs'; import { fileURLToPath } from 'url';
import { POLITICA, CORREO, FECHA } from '../www/js/privacidad.js';
const N = { es: 'Español', en: 'English', ko: '한국어' };
export const pagina = () => `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Me Quedó · Privacidad</title>
<style>body{max-width:40em;margin:auto;padding:24px 20px 60px;font:17px/1.55 system-ui,sans-serif;color:#16191C}h1{font-size:30px;margin:48px 0 4px}h2{font-size:18px;margin:24px 0 2px}p{margin:0}nav a{color:inherit;margin-right:18px;display:inline-block;padding:12px 0}</style></head><body>
<b>Me Quedó</b><nav>${Object.keys(N).map(k => `<a href="#${k}">${N[k]}</a>`).join('')}</nav>
${Object.entries(POLITICA).map(([k, x]) => `<section id="${k}" lang="${k}"><h1>${x.tit}</h1><p>${x.pie.replace('{f}', FECHA)}</p>\n${x.P.map(([a, b]) => `<h2>${a}</h2><p>${b}</p>`).join('\n')}\n<p style="margin-top:24px">${x.contacto.replace('{c}', CORREO || x.falta)}</p></section>`).join('\n')}
</body></html>
`;
if (process.argv[1] === fileURLToPath(import.meta.url)) fs.writeFileSync(new URL('../www/privacidad.html', import.meta.url), pagina());
