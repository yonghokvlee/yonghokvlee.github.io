// Junta la versión web en un solo HTML para probarla en el teléfono sin instalar nada.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const dir = 'dist/_expo/static/js/web', js0 = readFileSync(`${dir}/${readdirSync(dir).find((f) => f.endsWith('.js'))}`, 'utf8');
const js = js0.replace(/"(\/assets\/[^"]+\.(ttf|wav))"/g, (_, ruta, t) => `"data:${t === 'ttf' ? 'font/ttf' : 'audio/wav'};base64,${readFileSync(`dist${ruta}`).toString('base64')}"`).replaceAll('</script', '<\\/script');
writeFileSync('.cache/demo.html', `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>¡Púchica!</title>
<meta name="claude:search" content="Party game for one phone in Guatemalan Spanish, with three games: find the impostor with a secret word, charades on the forehead, and a Guatemala trivia quiz, plus a daily challenge with streaks and stickers to collect. Painted chicken buses on a bright yellow home screen. Similar to Heads Up and imposter word games.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>html,body{height:100%;margin:0;background:#FFC61A}body{overflow:hidden}#root{display:flex;height:100%;flex:1}</style></head>
<body><div id="root"></div><script>${js}</script></body></html>`);
