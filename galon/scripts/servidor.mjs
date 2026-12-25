import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
const TIPO = { '.html': 'text/html', '.js': 'text/javascript', '.ttf': 'font/ttf', '.wav': 'audio/wav', '.ico': 'image/x-icon', '.png': 'image/png', '.json': 'application/json' };
export function servir(dir) {
  return new Promise((ok) => {
    const s = createServer(async (q, r) => {
      const ruta = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname));
      try {
        const f = join(dir, ruta === '/' ? 'index.html' : ruta);
        r.writeHead(200, { 'content-type': TIPO[extname(f)] ?? 'application/octet-stream' }).end(await readFile(f));
      } catch { r.writeHead(404).end(); }
    }).listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}/`, cerrar: () => s.close() }));
  });
}
/** Espera a que la app abra y, si es la primera vez, salta las láminas del principio. */
export const entrar = async (p) => {
  await p.locator('[data-testid=listo],[data-testid=intro]').first().waitFor();
  if (await p.getByTestId('intro').count()) await p.getByTestId('intro-saltar').click();
  await p.getByTestId('listo').waitFor();
};
/** Como si la persona ya hubiera contestado las preguntas del principio. */
export const conPrefs = (p, x) => p.addInitScript((v) => { if (!localStorage.getItem('galon:prefs')) localStorage.setItem('galon:prefs', v); }, JSON.stringify({ visto: true, elegido: true, ...x }));
