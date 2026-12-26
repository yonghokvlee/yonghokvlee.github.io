// Ícono, splash y favicon: el volcán con el sendero y Canche, dibujados desde src/Volcan.tsx a mano.
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';
const CONO = 'M40 850 Q330 660 420 300 Q445 262 480 280 Q512 296 548 276 Q584 262 604 306 Q700 660 984 850 Z';
const dibujo = `<defs><clipPath id="c"><path d="${CONO}"/></clipPath></defs><path d="${CONO}" fill="#1D6A8F"/>
<g clip-path="url(#c)"><path d="M505 250 Q540 470 480 610 Q440 760 540 860 H0 V250 Z" fill="#06222A" opacity=".34"/><path d="M380 250 H660 L650 410 L590 372 L556 432 L512 370 L474 440 L432 384 L370 420 Z" fill="#7FB0C6"/><path d="M380 250 H505 L516 376 L474 440 L432 384 L370 420 Z" fill="#4E8299"/></g>
<path d="M330 800 C520 740 420 590 540 420" stroke="#FFC63A" stroke-width="26" stroke-linecap="round" fill="none"/>
<path d="M512 286 V150" stroke="#fff" stroke-width="18" stroke-linecap="round"/><path d="M518 146 L640 190 L518 234 Z" fill="#E4572E"/>
<g transform="translate(600 822) scale(8.4)"><path d="M-15 -12 C-24 -16 -25 -25 -20 -28" stroke="#C98A2B" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-15 0 V-9 M-8 0 V-9 M7 0 V-9 M13 0 V-9" stroke="#C98A2B" stroke-width="5" stroke-linecap="round"/><path d="M-17 -9 Q-18 -21 -6 -21 H10 Q17 -21 16 -9 Z" fill="#E8AE4A"/><path d="M-7 -21 Q-8 -32 1 -32 Q8 -32 7 -21 Z" fill="#C23B2A"/><path d="M-4 -26 H4" stroke="#F6D58A" stroke-width="2.5"/><path d="M9 -17 Q8 -34 18 -34 Q27 -34 28 -27 L34 -24 Q35 -18 27 -18 Q22 -15 16 -15 Z" fill="#E8AE4A"/><path d="M14 -33 Q8 -34 9 -24 Q13 -23 17 -30 Z" fill="#A86C1C"/><circle cx="22" cy="-27" r="2" fill="#12233F"/><ellipse cx="33" cy="-23.5" rx="2.4" ry="2" fill="#12233F"/></g>`;
const svg = (fondo) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">${fondo ? '<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset=".1" stop-color="#0D3B45"/><stop offset=".5" stop-color="#5E9492"/><stop offset=".82" stop-color="#F5C795"/></linearGradient></defs><rect width="1024" height="1024" fill="url(#a)"/><path d="M0 806 Q500 770 1024 806 V1024 H0 Z" fill="#0B2E2B"/>' : ''}${dibujo}</svg>`);
mkdirSync('assets', { recursive: true }); mkdirSync('store/play', { recursive: true });
await sharp(svg(true)).flatten({ background: '#0D3B45' }).removeAlpha().png().toFile('assets/icon.png');
const chico = await sharp(svg(false)).resize(640).png().toBuffer();
await sharp({ create: { width: 1024, height: 1024, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: chico, left: 192, top: 175 }]).png().toFile('assets/icon-adaptable.png');
await sharp(svg(false)).resize(800).png().toFile('assets/splash.png'); await sharp(svg(true)).resize(64).png().toFile('assets/favicon.png'); await sharp('assets/icon.png').resize(512).png().toFile('store/play/icono-512.png');
