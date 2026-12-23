// Arma la copia de prueba que se abre como página privada de claude.ai: sin service worker, con historial propio
// y mostrando el mensaje en vez de abrir WhatsApp. Uso: node scripts/prueba.mjs carpeta-de-salida
import fs from 'fs'; const sal = process.argv[2], www = new URL('../www/', import.meta.url).pathname;
fs.rmSync(sal, { recursive: true, force: true }); fs.cpSync(www, sal, { recursive: true });
for (const f of ['sw.js', 'manifest.webmanifest', 'js/capacitor.js', 'vista.png']) fs.rmSync(`${sal}/${f}`);
for (const f of ['albert-sans', 'sansita']) fs.renameSync(`${sal}/fonts/LICENSE-${f}`, `${sal}/fonts/LICENSE-${f}.txt`);
const cambia = (f, l) => { let s = fs.readFileSync(`${sal}/${f}`, 'utf8'); for (const [a, b] of l) { const n = s.replace(a, () => b); if (n === s) throw Error(`${f}: no encontré ${a}`); s = n; } fs.writeFileSync(`${sal}/${f}`, s); };
cambia('index.html', [[/<meta http-equiv="Content-Security.*?>\n/, ''], [/<meta (property|name)="(og:[^"]*|description)".*?>\n?/g, ''], ['<link rel="manifest" href="manifest.webmanifest">', ''], ['<script src="js/capacitor.js"></script>', ''], [',viewport-fit=cover', ''], ['lang="es"', 'lang="ko"'],
  [/<title>.*?<\/title>/, `<title>딱 걸렸네 (¡Te caché!)</title>
<meta name="claude:search" content="A playable preview of a funny personality quiz app in Korean, Spanish and English. You answer seven quick questions and get a teasing nickname with a drawn character, play would-you-rather dilemmas, guess who a line is about, and fill in checklists. Bright flat colours with black ink drawings, similar to KakaoTalk psychology tests.">`]]);
cambia('js/telefono.js', [[/export const whatsapp[\s\S]*?(?=export async function permiso)/, `function muestra(titulo, nodo) {
  const v = document.createElement('div'), c = document.createElement('div'), t = document.createElement('p'), b = document.createElement('button');
  v.style.cssText = 'position:fixed;inset:0;z-index:99;background:rgba(23,21,15,.6);display:flex;align-items:center;justify-content:center;padding:20px';
  c.style.cssText = 'background:#fff;color:#17150F;padding:22px;max-width:420px;max-height:86vh;overflow:auto;border:3px solid #17150F;font-size:17px';
  t.style.cssText = 'margin:0 0 14px;font-weight:800'; t.textContent = titulo; b.className = 'bt'; b.textContent = '닫기'; b.style.marginTop = '16px';
  c.append(t, nodo, b); v.append(c); document.body.append(v); b.addEventListener('click', () => v.remove()); v.addEventListener('click', e => e.target === v && v.remove()); b.focus();
}
export const whatsapp = t => { const p = document.createElement('p'); p.style.cssText = 'margin:0;white-space:pre-wrap;overflow-wrap:anywhere'; p.textContent = t; muestra('체험판이라 WhatsApp은 열리지 않아요. 앱에서는 이 글이 전송됩니다.', p); };
export async function compartirImagen(url) { const i = document.createElement('img'); i.src = url; i.alt = ''; i.style.cssText = 'width:100%;display:block'; muestra('앱에서는 이 그림이 공유됩니다.', i); }
`]]);
cambia('js/app.js', [[/history(?=\.(back|replaceState|state|length)|\[reemplaza)/g, 'H'], ["addEventListener('popstate', e =>", 'H.vuelve(e =>'], ['idioma: idiomaInicial()', "idioma: 'ko'"], [/\n  if \('serviceWorker' in navigator.*/, ''],
  ['// ---- navegación', `// ---- navegación
const H = { p: [], f: null, get state() { return this.p.at(-1); }, get length() { return this.p.length; }, pushState(v) { this.p.push(v); }, replaceState(v) { this.p.splice(-1, 1, v); }, back() { if (this.p.length > 1) this.p.pop(); this.f({ state: this.p.at(-1) }); }, vuelve(f) { this.f = f; } };`]]);
// En la copia de prueba las piezas van juntas en un archivo, para no subir más de cien.
const pz = {}; for (const f of fs.readdirSync(`${sal}/js/piezas`)) pz[f.slice(0, -3)] = (await import(`../www/js/piezas/${f}`)).default;
fs.writeFileSync(`${sal}/js/piezas.js`, `export default ${JSON.stringify(pz)};\n`); fs.rmSync(`${sal}/js/piezas`, { recursive: true });
cambia('js/gente.js', [['import(`./piezas/${n}.js`).then(m => P[n] = m.default,', "import('./piezas.js').then(m => P[n] = m.default[n],"]]);
