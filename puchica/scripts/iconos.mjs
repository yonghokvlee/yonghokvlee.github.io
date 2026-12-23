// Icono, splash y favicon: frente de camioneta.
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';
const rombos = Array.from({ length: 7 }, (_, i) => `<path d="M${-210 + i * 70} -300 l30 34 l-30 34 l-30 -34 Z" fill="${['#FFC61A', '#E94F8A', '#FFF6E0'][i % 3]}"/>`).join('');
const ojo = (x) => `<circle cx="${x}" cy="-100" r="62" fill="#fff"/><circle cx="${x + 22}" cy="-88" r="34" fill="#17120F"/><circle cx="${x + 34}" cy="-102" r="11" fill="#fff"/><path d="M${x - 66} -100 A66 66 0 0 1 ${x + 66} -100 Z" fill="#8F120D"/>`;
const frente = `
  <g transform="translate(512 545) scale(1.22)">
    <rect x="-262" y="230" width="120" height="96" rx="24" fill="#17120F"/><rect x="142" y="230" width="120" height="96" rx="24" fill="#17120F"/>
    <path d="M-216 -374 h52 M-26 -374 h52 M164 -374 h52" stroke="#F0600A" stroke-width="34" stroke-linecap="round"/>
    <rect x="-366" y="-150" width="50" height="124" rx="18" fill="#17120F"/><rect x="316" y="-150" width="50" height="124" rx="18" fill="#17120F"/>
    <rect x="-300" y="-352" width="600" height="622" rx="92" fill="#C8201A"/>
    <rect x="-262" y="-318" width="524" height="104" rx="26" fill="#17120F"/>${rombos}
    <rect x="-262" y="-192" width="524" height="170" rx="26" fill="#BFE3F2"/>${ojo(-128)}${ojo(128)}
    <rect x="-300" y="2" width="600" height="20" fill="#FFF6E0"/><rect x="-300" y="30" width="600" height="10" fill="#17479E"/>
    <rect x="-124" y="62" width="248" height="122" rx="28" fill="#17120F"/>
    <path d="M-92 94 H92 M-92 123 H92 M-92 152 H92" stroke="#D5D9DD" stroke-width="13" stroke-linecap="round"/>
    <circle cx="-212" cy="122" r="56" fill="#FFF3B0" stroke="#D5D9DD" stroke-width="16"/><circle cx="212" cy="122" r="56" fill="#FFF3B0" stroke="#D5D9DD" stroke-width="16"/>
    <rect x="-340" y="206" width="680" height="70" rx="26" fill="#D5D9DD"/><rect x="-80" y="215" width="160" height="52" rx="8" fill="#17479E"/>
  </g>`;
const svg = (fondo) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">${fondo ? '<rect width="1024" height="1024" fill="#FFC61A"/><path d="M0 900 H1024 V1024 H0 Z" fill="#005A3F"/>' : ''}${frente}</svg>`);
await sharp(svg(true)).flatten({ background: '#FFC61A' }).removeAlpha().png().toFile('assets/icon.png');
// Android recorta el ícono: el dibujo va dentro del 62% central.
const chico = await sharp(svg(false)).resize(640).png().toBuffer();
await sharp({ create: { width: 1024, height: 1024, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: chico, left: 192, top: 192 }]).png().toFile('assets/icon-adaptable.png');
await sharp(svg(false)).resize(800).png().toFile('assets/splash.png');
await sharp(svg(true)).resize(64).png().toFile('assets/favicon.png');
mkdirSync('store/play', { recursive: true });
await sharp('assets/icon.png').resize(512).png().toFile('store/play/icono-512.png');
