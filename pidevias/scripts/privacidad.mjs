// Hace store/privacidad.html con el mismo texto que se lee en la app. Uso: node --no-warnings scripts/privacidad.mjs
import { writeFileSync } from 'node:fs';
import { CORREO, PRIVACIDAD } from '../src/data/privacidad.ts';
const NOMBRE = { es: 'Español', en: 'English', ko: '한국어' };
const cuerpo = Object.entries(PRIVACIDAD).map(([l, p]) => `<section lang="${l}" id="${l}"><h1>${p.titulo}</h1><p>${p.fecha}</p>\n${[...p.partes, [p.contacto, CORREO || '<!-- PENDIENTE: correo público -->']].map(([a, b]) => `<h2>${a}</h2><p>${b}</p>`).join('\n')}</section>`).join('\n');
writeFileSync('store/privacidad.html', `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Privacidad de Pidevías</title>
<style>body{margin:0;background:#fff;color:#14201B;font:18px/1.6 system-ui,sans-serif}nav{background:#00623A;padding:16px 22px;display:flex;gap:22px}nav a{color:#fff;padding:8px 0}section{max-width:640px;margin:auto;padding:28px 22px 36px;border-bottom:1px solid #D9E0DA}h1{margin:0;font-size:30px;line-height:1.2}h2{font-size:20px;margin:26px 0 2px}p{margin:6px 0}</style></head>
<body><nav>${Object.keys(PRIVACIDAD).map((l) => `<a href="#${l}">${NOMBRE[l]}</a>`).join('')}</nav>
${cuerpo}
</body></html>
`);
