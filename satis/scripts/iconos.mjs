// Ícono, splash y favicon: el volcán con el sendero y Canche, dibujados desde src/Volcan.tsx a mano.
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';
const dibujo = `<path d="M70 830 Q330 640 420 300 Q445 262 480 280 Q512 296 548 276 Q584 262 604 306 Q700 640 954 830 Z" fill="#1F6FB2"/>
<path d="M420 300 Q445 262 480 280 Q512 296 548 276 Q584 262 604 306 L632 392 L590 362 L556 412 L512 360 L474 418 L436 372 L388 398 Z" fill="#fff"/>
<path d="M330 800 C520 740 420 590 540 420" stroke="#FFD76A" stroke-width="26" stroke-linecap="round" fill="none"/>
<path d="M512 286 V150" stroke="#12233F" stroke-width="20" stroke-linecap="round"/><path d="M518 146 L640 190 L518 234 Z" fill="#FF7A2F"/>
<g transform="translate(600 822) scale(8.4)"><path d="M-15 -12 C-24 -16 -25 -25 -20 -28" stroke="#C98A2B" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-15 0 V-9 M-8 0 V-9 M7 0 V-9 M13 0 V-9" stroke="#C98A2B" stroke-width="5" stroke-linecap="round"/><path d="M-17 -9 Q-18 -21 -6 -21 H10 Q17 -21 16 -9 Z" fill="#E8AE4A"/><path d="M-7 -21 Q-8 -32 1 -32 Q8 -32 7 -21 Z" fill="#C23B2A"/><path d="M-4 -26 H4" stroke="#F6D58A" stroke-width="2.5"/><path d="M9 -17 Q8 -34 18 -34 Q27 -34 28 -27 L34 -24 Q35 -18 27 -18 Q22 -15 16 -15 Z" fill="#E8AE4A"/><path d="M14 -33 Q8 -34 9 -24 Q13 -23 17 -30 Z" fill="#A86C1C"/><circle cx="22" cy="-27" r="2" fill="#12233F"/><ellipse cx="33" cy="-23.5" rx="2.4" ry="2" fill="#12233F"/></g>`;
const svg = (fondo) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">${fondo ? '<rect width="1024" height="1024" fill="#CFE8F3"/><rect y="806" width="1024" height="218" fill="#1D4D3B"/>' : ''}${dibujo}</svg>`);
mkdirSync('assets', { recursive: true }); mkdirSync('store/play', { recursive: true });
await sharp(svg(true)).flatten({ background: '#CFE8F3' }).removeAlpha().png().toFile('assets/icon.png');
const chico = await sharp(svg(false)).resize(640).png().toBuffer();
await sharp({ create: { width: 1024, height: 1024, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: chico, left: 192, top: 175 }]).png().toFile('assets/icon-adaptable.png');
await sharp(svg(false)).resize(800).png().toFile('assets/splash.png'); await sharp(svg(true)).resize(64).png().toFile('assets/favicon.png'); await sharp('assets/icon.png').resize(512).png().toFile('store/play/icono-512.png');
