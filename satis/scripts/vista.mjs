// Junta la versión web en un solo archivo para abrirla en cualquier teléfono. Uso: node scripts/vista.mjs salida.html (necesita dist/)
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
const TIPO = { ttf: 'font/ttf', wav: 'audio/wav', mp3: 'audio/mpeg', png: 'image/png' }, dir = 'dist/_expo/static/js/web';
let js = readFileSync(`${dir}/${readdirSync(dir).find((f) => f.endsWith('.js'))}`, 'utf8');
js = js.replace(/"(\/assets\/[^"]+\.(ttf|wav|mp3|png))"/g, (m, u, t) => (existsSync(`dist${decodeURI(u)}`) ? `"data:${TIPO[t]};base64,${readFileSync(`dist${decodeURI(u)}`).toString('base64')}"` : m)).replaceAll('</script', '<\\/script');
const base = readFileSync('dist/index.html', 'utf8'), estilo = base.match(/<style[\s\S]*?<\/style>/)[0];
writeFileSync(process.argv[2], `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Satis: vista previa</title><meta name="claude:search" content="Vista previa de Satis, una app para practicar las pruebas básicas de la USAC cinco minutos al día. Se escoge la carrera y se sube un volcán contestando preguntas de opción múltiple; también tiene reto diario, ráfaga de 60 segundos y simulacro con nota."><meta name="viewport" content="width=device-width, initial-scale=1">${estilo}</head><body><div id="root"></div><script>${js}</script></body></html>`);
