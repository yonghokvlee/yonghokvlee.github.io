// Carpeta para ver la app en el navegador con una agenda inventada: node scripts/vista.mjs carpeta
import fs from 'node:fs';
const o = process.argv[2]; fs.rmSync(o, { recursive: true, force: true }); fs.cpSync('www', o, { recursive: true }); fs.rmSync(o + '/sw.js');
fs.writeFileSync(o + '/js/ejemplo.js', fs.readFileSync('tests/ejemplo.mjs', 'utf8').replaceAll('../www/js/', './'));
// Al abrir la agenda con «Uñas», se llena con el ejemplo para que haya algo que ver.
const app = fs.readFileSync('www/js/app.js', 'utf8'), pega = 's.cfg.listo = true; guarda(); ve(C.ahora().d); },'; if (!app.includes(pega)) throw new Error('cambió empezar');
fs.writeFileSync(o + '/js/app.js', "import { ejemplo } from './ejemplo.js';\n" + app.replace(pega, "if (port.v.join() === 'unas') { const n = s.cfg.negocio.trim(); s = ejemplo(C.ahora().d, L); if (n) s.cfg.negocio = n; } " + pega));
fs.writeFileSync(o + '/js/vista.js', `// Solo en la vista: WhatsApp con un enlace normal, y la portada una vez más cuando cambia.
window.open = u => { const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; document.body.append(a); a.click(); a.remove(); return null; };
try { if (localStorage.getItem('silla-vista') !== '4') { localStorage.removeItem('silla-a'); localStorage.removeItem('silla-b'); localStorage.setItem('silla-vista', '4'); } } catch { /* sin almacenamiento */ }
await import('./app.js');
`);
const h = fs.readFileSync('www/index.html', 'utf8').replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\n/, '').replace(/<link rel="manifest"[^>]*>\n/, '').replace('js/app.js', 'js/vista.js')
  .replace('</title>', '</title>\n<meta name="claude:search" content="Appointment book for nail artists, hair salons, barbers and lash technicians, in Spanish, English and Korean. Shows the day as blocks in nail-polish colours with free time left white, offers open slots as a ready message, and lists clients due back. Sample data only.">');
fs.writeFileSync(o + '/index.html', h);
