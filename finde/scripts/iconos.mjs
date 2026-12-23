// Icono, splash y favicon: un sol con cara sobre una hoja de calendario.
import sharp from 'sharp';
const rayos = Array.from({ length: 10 }, (_, i) => `<rect x="-20" y="-262" width="40" height="70" rx="20" fill="#FFD23F" transform="rotate(${i * 36})"/>`).join('');
const dibujo = `<g transform="translate(512 512)">
  <rect x="-300" y="-270" width="600" height="600" rx="90" fill="#fff"/><path d="M-300 -130 V-180 a90 90 0 0 1 90 -90 H210 a90 90 0 0 1 90 90 V-130 Z" fill="#D93A2B"/>
  <rect x="-180" y="-330" width="44" height="120" rx="22" fill="#14203A"/><rect x="136" y="-330" width="44" height="120" rx="22" fill="#14203A"/>
  <g transform="translate(0 102) scale(.76)">${rayos}<circle r="165" fill="#FFD23F"/><circle cx="-58" cy="-22" r="20" fill="#14203A"/><circle cx="58" cy="-22" r="20" fill="#14203A"/><path d="M-70 40 Q0 112 70 40" stroke="#14203A" stroke-width="22" fill="none" stroke-linecap="round"/></g></g>`;
const svg = (fondo) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">${fondo ? '<rect width="1024" height="1024" fill="#1746A2"/>' : ''}${dibujo}</svg>`);
await sharp(svg(true)).removeAlpha().png().toFile('assets/icon.png');
const chico = await sharp(svg(false)).resize(700).png().toBuffer();
await sharp({ create: { width: 1024, height: 1024, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: chico, left: 162, top: 162 }]).png().toFile('assets/icon-adaptable.png');
await sharp(svg(false)).resize(600).png().toFile('assets/splash.png');
await sharp(svg(true)).resize(64).png().toFile('assets/favicon.png');
