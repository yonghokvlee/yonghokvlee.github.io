// Abre todas las lecciones y comprueba que el botón de abajo no cambie solo. Nació de cuatro lecciones donde «Seguir leyendo» y «Practicar» se turnaban sin parar en teléfonos chicos.
// Uso: node tests/parpadeo.mjs 360x640 [360x740 …]
import { createRequire } from 'node:module';
import { servir } from '../scripts/servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), MATS = ['len', 'mat', 'fis', 'qui', 'bio'];
const srv = await servir('dist'), nav = await chromium.launch(), malas = []; let vistas = 0;
const revisar = async (tam, m) => {
  const [width, height] = tam.split('x').map(Number), ctx = await nav.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, reducedMotion: 'reduce', locale: 'es-GT' });
  await ctx.addInitScript((m) => { if (!localStorage.getItem('satis:v1')) localStorage.setItem('satis:v1', JSON.stringify({ mats: [m], ubicadas: [m], presentada: true, idioma: 'es' })); }, m);
  const p = await ctx.newPage(); p.setDefaultTimeout(15000); await p.goto(srv.url); await p.getByTestId(`materia-${m}`).click();
  const subs = p.locator(`[data-testid^="sub-${m}-"]`); await subs.first().waitFor();
  for (const id of await subs.evaluateAll((l) => l.map((x) => x.dataset.testid))) {
    await p.getByTestId(id).evaluate((x) => x.click()); await p.locator('[data-testid=leer-mas],[data-testid=practicar]').first().waitFor(); vistas++;
    const cambios = await p.evaluate(async () => { let n = 0, antes = ''; await new Promise((ok) => setTimeout(ok, 250)); for (let i = 0; i < 20; i++) { await new Promise((ok) => setTimeout(ok, 16)); const b = document.querySelector('[data-testid=leer-mas],[data-testid=practicar]')?.dataset.testid ?? ''; if (antes && b !== antes) n++; antes = b; } return n; });
    if (cambios > 1) malas.push(`${tam} ${id}: ${cambios} cambios en 0.3 s`);
    await p.getByTestId('atras').evaluate((x) => x.click()); await subs.first().waitFor();
  }
  await ctx.close();
};
for (const tam of process.argv.slice(2).length ? process.argv.slice(2) : ['360x640']) await Promise.all(MATS.map((m) => revisar(tam, m)));
await nav.close(); srv.cerrar?.(); console.log(malas.length ? malas.join('\n') : `Ningún botón parpadea en ${vistas} lecciones.`); process.exit(malas.length || !vistas ? 1 : 0);
