// Carpeta para ver la app en el navegador sin instalar nada: node scripts/vista.mjs carpeta
import fs from 'node:fs';
const o = process.argv[2]; fs.rmSync(o, { recursive: true, force: true }); fs.cpSync('www', o, { recursive: true }); fs.rmSync(o + '/sw.js');
fs.writeFileSync(o + '/js/vista.js', `// Solo en la vista: WhatsApp con un enlace normal, y la portada una vez más cuando cambia.
window.open = u => { const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; document.body.append(a); a.click(); a.remove(); return null; };
try { if (localStorage.getItem('silla-vista') !== '9') { localStorage.removeItem('silla-a'); localStorage.removeItem('silla-b'); localStorage.removeItem('silla-hay'); localStorage.setItem('silla-vista', '9'); } } catch { /* sin almacenamiento */ }
await import('./app.js');
`);
const h = fs.readFileSync('www/index.html', 'utf8').replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\n/, '').replace(/<link rel="manifest"[^>]*>\n/, '').replace('js/app.js', 'js/vista.js')
  .replace('</title>', '</title>\n<meta name="claude:search" content="Appointment book for nail artists, hair salons, barbers and lash technicians, in Spanish, English and Korean. Shows the day as blocks in nail-polish colours with free time left white, offers open slots as a ready message, and lists clients due back.">');
fs.writeFileSync(o + '/index.html', h);
