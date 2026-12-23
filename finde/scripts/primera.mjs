// Primera vez: ¿cuántos toques y cuánto deslizar cuesta decir edad, zona y siesta, y cambia algo al terminar?
import { createRequire } from 'node:module';
import { servir } from './servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const srv = await servir('dist'), nav = await chromium.launch(), filas = [];
const casos = [[1, 'Zona 15', '12-14'], [3, 'Zona 10', '13-15'], [5, 'Mixco', null], [0, 'Zona 1', '14-16'], [8, 'Carretera a El Salvador', null], [2, 'Zona 18', '11-13']];
await Promise.all(casos.map(async ([edad, zona, siesta]) => {
  const c = await nav.newContext({ viewport: { width: 360, height: 640 } }); await c.route((u) => u.hostname !== '127.0.0.1', (r) => r.abort());
  const p = await c.newPage(); await p.clock.setFixedTime(new Date('2026-12-26T09:00:00-06:00')); await p.goto(srv.url); await p.getByTestId('listo').waitFor();
  const ids = () => p.locator('[data-testid^="pick-"]').evaluateAll((x) => x.map((y) => y.dataset.testid)), antes = await ids(); let toques = 0, deslizar = 0;
  const tocar = async (id) => { const b = p.getByTestId(id), q = await b.boundingBox(), h = await p.getByTestId('cerrar-ajustes').boundingBox().catch(() => null); if (id !== 'perfil' && id !== 'cerrar-ajustes' && q.y + q.height > (h?.y ?? 640)) deslizar++; await b.click(); toques++; await p.waitForTimeout(350); };
  await tocar('perfil'); await tocar(`edad-${edad}`); await tocar(`zona-${zona}`); if (siesta) await tocar(`siesta-${siesta}`); await tocar('cerrar-ajustes');
  const despues = await ids(); filas.push({ edad, zona, toques, deslizar, cambian: despues.filter((x) => !antes.includes(x)).length, visible: await p.getByTestId('perfil').innerText() }); await c.close();
}));
await nav.close(); srv.cerrar(); console.table(filas);
