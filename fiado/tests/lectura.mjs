// En el emulador: la app instalada lee una foto de cuaderno con el lector de verdad (solo alfabeto latino dentro del APK).
import { execFileSync } from 'child_process'; import sharp from 'sharp';
const APP = 'com.yonghokvlee.apuntemelo', adb = (...a) => execFileSync('adb', a, { encoding: 'utf8' }).trim();
const filas = ['Marta 45', 'Beto 120', 'Rosa 30'];
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="700"><rect width="1000" height="700" fill="#fff"/>${filas.map((f, i) => `<text x="80" y="${180 + i * 190}" font-size="96" font-family="DejaVu Sans, Liberation Sans, sans-serif">${f}</text>`).join('')}</svg>`;
await sharp(Buffer.from(svg)).png().toFile('pruebas/cuaderno.png');
adb('push', 'pruebas/cuaderno.png', '/data/local/tmp/cuaderno.png'); adb('shell', 'chmod', '644', '/data/local/tmp/cuaderno.png');
adb('shell', 'run-as', APP, 'cp', '/data/local/tmp/cuaderno.png', 'files/cuaderno.png');
adb('forward', 'tcp:9333', `localabstract:webview_devtools_remote_${adb('shell', 'pidof', APP)}`);
const pag = (await (await fetch('http://127.0.0.1:9333/json')).json()).find(x => x.type === 'page');
const ws = new WebSocket(pag.webSocketDebuggerUrl); await new Promise((si, no) => { ws.onopen = si; ws.onerror = no; });
const expression = `Capacitor.Plugins.TextRecognition.processImage({ path: 'file:///data/data/${APP}/files/cuaderno.png' }).then(r => r.text)`;
const r = await new Promise((si, no) => { setTimeout(() => no(new Error('sin respuesta en 60 s')), 60000).unref(); ws.onmessage = m => si(JSON.parse(m.data)); ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } })); });
ws.close(); adb('shell', 'run-as', APP, 'rm', 'files/cuaderno.png');
const texto = r.result?.result?.value ?? JSON.stringify(r); console.log('leído:', JSON.stringify(texto));
for (const f of filas) for (const x of f.split(' ')) if (!texto.includes(x)) { console.log('NO LEYÓ', x); process.exit(1); }
console.log('foto leída');
