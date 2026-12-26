// Dibuja el icono, el icono adaptable, el favicon y la pantalla de entrada. Uso: node scripts/iconos.mjs
import sharp from 'sharp';
const flecha = (e) => `<g transform="translate(512 512) scale(${e})"><path d="M-250 60V-20Q-250 -110 -160 -110H70V-215L280 -30L70 155V50H-90V60V215H-250Z" fill="#FFB21A"/></g>`;
const filo = (m, r) => `<rect x="${m}" y="${m}" width="${1024 - 2 * m}" height="${1024 - 2 * m}" rx="${r}" fill="none" stroke="#fff" stroke-width="30"/>`;
const svg = (c, f) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">${f ? '<rect width="1024" height="1024" fill="#00623A"/>' : ''}${c}</svg>`);
// Play recorta las esquinas del icono: el filo lleva una curva amplia para que no lo corte.
await sharp(svg(filo(76, 226) + flecha(1.06), true)).resize(1024).flatten({ background: '#00623A' }).png().toFile('assets/icon.png');
await sharp(svg(flecha(0.86))).resize(1024).png().toFile('assets/icon-adaptable.png');
await sharp(svg(flecha(1.3))).resize(512).png().toFile('assets/splash.png');
await sharp(svg(filo(76, 226) + flecha(1.06), true)).resize(64).png().toFile('assets/favicon.png');
