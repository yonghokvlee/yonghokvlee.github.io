// Carpeta para ver la app en el navegador con una agenda inventada: node scripts/vista.mjs carpeta
import fs from 'node:fs';
const o = process.argv[2]; fs.rmSync(o, { recursive: true, force: true }); fs.cpSync('www', o, { recursive: true }); fs.rmSync(o + '/sw.js');
fs.writeFileSync(o + '/js/ejemplo.js', fs.readFileSync('tests/ejemplo.mjs', 'utf8').replaceAll('../www/js/', './'));
fs.writeFileSync(o + '/js/vista.js', `// Solo en la vista: agenda de ejemplo la primera vez, y WhatsApp con un enlace normal.
import { ejemplo } from './ejemplo.js'; import { empaca, ahora } from './core.js';
window.open = u => { const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; document.body.append(a); a.click(); a.remove(); return null; };
try { const l = navigator.language.slice(0, 2); if (!localStorage.getItem('silla-a') && !localStorage.getItem('silla-b')) localStorage.setItem('silla-a', empaca(ejemplo(ahora().d, ['es', 'en', 'ko'].includes(l) ? l : 'es'), new Date().toISOString())); } catch { /* sin almacenamiento, empieza vacía */ }
await import('./app.js');
`);
const h = fs.readFileSync('www/index.html', 'utf8').replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\n/, '').replace(/<link rel="manifest"[^>]*>\n/, '').replace('js/app.js', 'js/vista.js')
  .replace('</title>', '</title>\n<meta name="claude:search" content="Appointment book for nail artists, hair salons, barbers and lash technicians, in Spanish, English and Korean. Shows the day as blocks in nail-polish colours with free time left white, offers open slots as a ready message, and lists clients due back. Sample data only.">');
fs.writeFileSync(o + '/index.html', h);
