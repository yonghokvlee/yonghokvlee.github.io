// Genera www/privacidad.html, la dirección pública que pide Google Play: node scripts/privacidad.mjs
import { writeFileSync } from 'node:fs';
import { CORREO, CONTACTO, FECHA, PRIVACIDAD, TITULO } from '../www/js/privacidad.js';
const L = [['es', 'Español'], ['en', 'English'], ['ko', '한국어']];
const parte = ([id], i) => `<section id="${id}" lang="${id}"><h1>${TITULO[i]}: Molde Cabal</h1><p>${FECHA[i]}</p>${PRIVACIDAD.map(p => `<h2>${p[i]}</h2><p>${p[i + 3]}</p>`).join('')}<h2>${CONTACTO[i]}</h2><p>${CORREO ? `<a href="mailto:${CORREO}">${CORREO}</a>` : ['Pendiente', 'To be added', '준비 중'][i]}</p></section>`;
writeFileSync(new URL('../www/privacidad.html', import.meta.url), `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Privacidad: Molde Cabal</title><link rel="stylesheet" href="app.css">
<style>body{max-width:640px;margin:auto;padding:20px 16px 60px}h1{font-size:30px}section{padding:26px 0;border-top:1px solid var(--linea)}nav a{display:inline-block;padding:12px 18px 12px 0;color:inherit}</style></head>
<body><nav>${L.map(([id, n]) => `<a href="#${id}" lang="${id}">${n}</a>`).join('')}</nav>${L.map(parte).join('')}</body></html>
`);
