// Icono, splash y favicon: la aguja de la app sobre el negro de la bomba.
import sharp from 'sharp';
const pt = (r, g) => { const a = (g * Math.PI) / 180; return `${(512 + r * Math.sin(a)).toFixed(1)} ${(640 - r * Math.cos(a)).toFixed(1)}`; };
const dibujo = `<g fill="none" stroke-linecap="butt">${[-78, -39, 0, 39, 78].map((g) => `<path d="M${pt(g % 78 ? 285 : 250, g)} L${pt(350, g)}" stroke="#F6F7F4" stroke-width="${g % 78 ? 30 : 46}"/>`).join('')}<path d="M${pt(-40, -52)} L${pt(270, -52)}" stroke="#FFB81C" stroke-width="54"/></g><circle cx="512" cy="640" r="58" fill="#FFB81C"/>`;
const svg = (fondo) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">${fondo ? '<rect width="1024" height="1024" fill="#101C19"/>' : ''}${dibujo}</svg>`);
await sharp(svg(true)).removeAlpha().png().toFile('assets/icon.png');
const chico = await sharp(svg(false)).resize(700).png().toBuffer();
await sharp({ create: { width: 1024, height: 1024, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: chico, left: 162, top: 162 }]).png().toFile('assets/icon-adaptable.png');
await sharp(svg(false)).resize(600).png().toFile('assets/splash.png');
await sharp(svg(true)).resize(64).png().toFile('assets/favicon.png');
await sharp(Buffer.from(svg(false).toString().replace(/#F6F7F4|#FFB81C/g, '#FFFFFF'))).trim().resize(80, 80, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).extend({ top: 8, bottom: 8, left: 8, right: 8, background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toFile('assets/notificacion.png');
