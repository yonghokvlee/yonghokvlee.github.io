// Dibuja el ícono, su versión para Android y la imagen que se ve al mandar el enlace. Uso: node scripts/portada.mjs
import { createRequire } from 'module'; import fs from 'fs'; import { figura, leer } from '../www/js/gente.js';
const { chromium } = createRequire('/')('playwright'), R = new URL('..', import.meta.url).pathname, TINTA = '#17150F', LIMA = '#CDEB45';
// Alguien recién cachado, asomado detrás de una línea.
await Promise.all(Object.keys((await import('../www/js/gente.js')).gente).map(leer));
const quien = (k, alto, x, y, w) => figura(k, alto).replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${w * alto}" `);
const svg = (dentro, fondo = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${fondo}${dentro}</svg>`;
fs.writeFileSync(R + 'www/icono.svg', svg(quien('tarde0', .86, 8, 86, 496), `<rect width="512" height="512" fill="${LIMA}"/>`));
fs.writeFileSync(R + 'scripts/icono-frente.svg', svg(quien('tarde0', 1, 76, 116, 360))); // Android recorta los bordes
const f = 'data:font/woff2;base64,' + fs.readFileSync(R + 'www/fonts/sansita-latin-700-normal.woff2').toString('base64'), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.setContent(`<style>@font-face{font-family:P;src:url(${f})}body{margin:0;background:${LIMA};width:1200px;height:630px;font-family:P;color:${TINTA};text-align:center;overflow:hidden}h1{font-size:150px;margin:54px 0 34px;font-weight:400;line-height:1}.f{display:flex;justify-content:center;align-items:end;gap:14px;height:388px}.f svg{width:270px;height:351px}</style><h1>¡Te caché!</h1><div class=f>${['toxico0', 'tarde0', 'familia3', 'senora0'].map(k => figura(k, 1.3)).join('')}</div>`);
await p.waitForTimeout(300); await p.screenshot({ path: R + 'www/vista.png' });
if (process.argv[2]) { await p.setContent(`<body style="margin:0;display:flex;gap:20px;background:#999"><div style="width:400px">${fs.readFileSync(R + 'www/icono.svg')}</div><div style="width:400px;background:${LIMA}">${fs.readFileSync(R + 'scripts/icono-frente.svg')}</div>`); await p.screenshot({ path: process.argv[2] }); }
await b.close();
