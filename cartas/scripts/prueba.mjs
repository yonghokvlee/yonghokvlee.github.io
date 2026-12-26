// Arma la copia de prueba que se abre como página privada de claude.ai: solo la pantalla principal, sin service worker.
// Uso: node scripts/prueba.mjs carpeta-de-salida
import fs from 'fs'; const sal = process.argv[2], www = new URL('../www/', import.meta.url).pathname;
fs.rmSync(sal, { recursive: true, force: true }); fs.mkdirSync(sal + '/js', { recursive: true });
for (const f of ['index.html', 'cachar.css', 'js/telefono.js', 'js/privado.js', 'js/cachar', 'fonts']) fs.cpSync(www + f, `${sal}/${f}`, { recursive: true });
for (const f of ['albert-sans', 'sansita']) fs.renameSync(`${sal}/fonts/LICENSE-${f}`, `${sal}/fonts/LICENSE-${f}.txt`);
let s = fs.readFileSync(sal + '/index.html', 'utf8');
for (const [a, b] of [[/<meta http-equiv="Content-Security.*?>\n/, ''], [/<meta (property|name)="(og:[^"]*|description)".*?>\n?/g, ''], ['<link rel="manifest" href="manifest.webmanifest">', ''], ['<link rel="icon" href="icono.svg">', ''], ['<script src="js/capacitor.js"></script>', ''], [/<title>.*?<\/title>/, `<title>딱 걸렸네 · ¡Te caché!</title>
<meta name="claude:search" content="Juego corto en español, inglés y coreano: escogés un animal para una amiga o un amigo, atrapás una por una las cosas que siempre hace y sale su foto de «¡Te caché!» para mandarla. Colores planos lima, celeste y maíz con doce animales de caricatura.">`]]) { const n = s.replace(a, b); if (n === s) throw Error('no encontré ' + a); s = n; }
fs.writeFileSync(sal + '/index.html', s);
