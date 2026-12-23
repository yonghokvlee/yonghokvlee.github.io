// Icono, splash y favicon: una gota sobre el rótulo de precios de una gasolinera.
import sharp from 'sharp';
const dibujo = `<g transform="translate(512 512)"><rect x="-290" y="-330" width="580" height="660" rx="90" fill="#FFF8E8"/><rect x="-225" y="110" width="450" height="150" rx="36" fill="#0F2E2A"/><path d="M-150 185 h100 M0 185 h60 M110 185 h40" stroke="#FFC629" stroke-width="44" stroke-linecap="round"/><path d="M0 -270 C70 -170 130 -100 130 -25 a130 130 0 0 1 -260 0 C-130 -100 -70 -170 0 -270 Z" fill="#E5482D"/><path d="M-62 -28 L-16 22 L70 -72" stroke="#FFF8E8" stroke-width="38" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const svg = (fondo) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">${fondo ? '<rect width="1024" height="1024" fill="#0F2E2A"/>' : ''}${dibujo}</svg>`);
await sharp(svg(true)).removeAlpha().png().toFile('assets/icon.png');
const chico = await sharp(svg(false)).resize(700).png().toBuffer();
await sharp({ create: { width: 1024, height: 1024, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: chico, left: 162, top: 162 }]).png().toFile('assets/icon-adaptable.png');
await sharp(svg(false)).resize(600).png().toFile('assets/splash.png');
await sharp(svg(true)).resize(64).png().toFile('assets/favicon.png');
