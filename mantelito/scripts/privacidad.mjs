// Hace la página pública de privacidad (la que pide Google Play) con el mismo texto de la app. Uso: node scripts/privacidad.mjs
import fs from 'fs'; import { PRIVACIDAD, CORREO, FECHA } from '../www/js/privacidad.js';
const parte = ([k, t]) => `<section lang="${k}" id="${k}"><h1>${t.titulo}</h1><p>Mantelito · ${t.fecha}: ${FECHA}</p>${t.partes.map(([a, b]) => `<h2>${a}</h2><p>${b}</p>`).join('')}<h2>${t.contacto}</h2><p>${CORREO || `(${t.falta})`}</p></section>`;
fs.writeFileSync('www/privacidad.html', `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mantelito: privacidad · privacy · 개인정보</title>
<style>body{font:1.1rem/1.55 system-ui,sans-serif;color:#38241F;max-width:38rem;margin:0 auto;padding:20px}nav a{color:#1E5A41;margin-right:18px;display:inline-block;padding:10px 0}section{border-top:12px solid #F3BDB0;margin-top:28px;padding-top:12px}h2{font-size:1.1rem;margin:1.2em 0 0}p{margin:.3em 0}[lang=ko]{word-break:keep-all}</style></head>
<body><nav><a href="#es">Español</a><a href="#en">English</a><a href="#ko">한국어</a></nav>${Object.entries(PRIVACIDAD).map(parte).join('')}</body></html>
`);
