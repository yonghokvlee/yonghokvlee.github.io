// Arma www/privacidad.html con el mismo texto que muestra la app. Play pide una dirección web.
import fs from 'fs'; import { privado } from '../www/js/privado.js';
const N = { es: ['Español', '¡Te caché! Política de privacidad'], en: ['English', 'Caught You! Privacy policy'], ko: ['한국어', '딱 걸렸네 개인정보처리방침'] }, h = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const pagina = () => `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>¡Te caché! Privacidad</title><link rel="icon" href="icono.svg">
<style>@font-face{font-family:Albert;font-weight:400;src:url(fonts/albert-sans-latin-400-normal.woff2)}@font-face{font-family:Albert;font-weight:800;src:url(fonts/albert-sans-latin-800-normal.woff2)}body{margin:0 auto;max-width:640px;padding:20px 22px 60px;font:17px/1.6 Albert,"Noto Sans KR",sans-serif;color:#17150F;background:#fff}a{color:inherit;font-weight:800;display:inline-block;padding:12px 14px 12px 0}h1{font-size:28px;line-height:1.2;border-top:3px solid #17150F;padding-top:26px;margin-top:30px}h2{font-size:19px;margin:24px 0 0}p{margin:4px 0 0}</style></head>
<body><nav>${Object.entries(N).map(([k, [n]]) => `<a href="#${k}" lang="${k}">${n}</a>`).join('')}</nav>
${Object.entries(N).map(([k, [, t]]) => `<section id="${k}" lang="${k}"><h1>${h(t)}</h1>${privado[k].map(([a, b]) => `<h2>${h(a)}</h2><p>${h(b)}</p>`).join('')}</section>`).join('\n')}
</body></html>
`;
if (process.argv[1].endsWith('privacidad.mjs')) fs.writeFileSync(new URL('../www/privacidad.html', import.meta.url), pagina());
