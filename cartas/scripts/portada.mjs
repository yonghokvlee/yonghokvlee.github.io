// Dibuja el ícono, su versión para Android y la imagen que se ve al mandar el enlace. Uso: node scripts/portada.mjs
import { createRequire } from 'module'; import fs from 'fs'; import { dibujo, color, cartas } from '../www/js/cartas.js';
const { chromium } = createRequire('/')('playwright'), R = new URL('..', import.meta.url).pathname;
// Un globo de chat con un gato adentro: el resultado que alguien te manda.
const globo = `<path d="M-150 -40 a150 134 0 1 1 236 110 l34 78 l-92 -46 a164 146 0 0 1 -28 2 a150 134 0 0 1 -150 -144 Z" fill="#fff"/><g transform="translate(-92 -140) scale(1.84)">${dibujo('gato').replace(/<\/?svg[^>]*>/g, '')}</g>`;
const svg = (dentro, fondo = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${fondo}${dentro}</svg>`;
fs.writeFileSync(R + 'www/icono.svg', svg(`<g transform="translate(256 262) scale(1.14)">${globo}</g>`, `<rect width="512" height="512" fill="${color.r}"/>`));
fs.writeFileSync(R + 'scripts/icono-frente.svg', svg(`<g transform="translate(256 262) scale(.74)">${globo}</g>`)); // Android recorta los bordes
const f = 'data:font/woff2;base64,' + fs.readFileSync(R + 'www/fonts/passion-one-latin-400-normal.woff2').toString('base64'), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.setContent(`<style>@font-face{font-family:P;src:url(${f})}body{margin:0;background:${color.y};width:1200px;height:630px;font-family:P;color:${color.k};text-align:center}h1{font-size:124px;margin:64px 0 60px;font-weight:400;line-height:1}.f{display:flex;justify-content:center;gap:22px;font-size:36px}.c{width:200px}.d{border-radius:50%;padding:34px;margin-bottom:14px;border:10px solid #fff}</style><h1>¿Qué carta sos?</h1><div class=f>${['volcan', 'camioneta', 'olla', 'gato', 'pinata'].map(c => `<div class=c><div class=d style="background:${color[cartas[c][3]]}">${dibujo(c)}</div>${cartas[c][0]}</div>`).join('')}</div>`);
await p.waitForTimeout(300); await p.screenshot({ path: R + 'www/vista.png' });
if (process.argv[2]) { await p.setContent(`<body style="margin:0;display:flex;gap:20px;background:#999"><div style="width:400px">${fs.readFileSync(R + 'www/icono.svg')}</div><div style="width:400px;background:${color.r}">${fs.readFileSync(R + 'scripts/icono-frente.svg')}</div>`); await p.screenshot({ path: process.argv[2] }); }
await b.close();
