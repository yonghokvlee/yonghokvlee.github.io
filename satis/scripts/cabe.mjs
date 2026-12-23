// Revisa TODAS las preguntas a 360 px: ninguna palabra partida ni texto desbordado. El recorrido de e2e solo ve unas cuantas al azar.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { abrir, ITEMS } from '../src/data/banco.ts';
const { chromium } = createRequire(import.meta.url)('playwright');
export async function cabe() {
  const f = (n) => readFileSync(`node_modules/@expo-google-fonts/bricolage-grotesque/${n}`).toString('base64'), t = ITEMS.flatMap((i) => Array.from({ length: i.calc ? 12 : 1 }, (_, s) => { const p = abrir(i.id, s * 7 + 1); return [['q', p.q], ['x', p.x], ...(p.l ? [['x', p.l]] : []), ...p.op.map((o) => ['o', o])]; }).flat());
  const nav = await chromium.launch(), p = await nav.newPage({ viewport: { width: 360, height: 640 } });
  await p.setContent(`<style>@font-face{font-family:B;src:url(data:font/ttf;base64,${f('400Regular/BricolageGrotesque_400Regular.ttf')})}@font-face{font-family:B;font-weight:700;src:url(data:font/ttf;base64,${f('700Bold/BricolageGrotesque_700Bold.ttf')})}body{font:18px/25px B;margin:0}div{white-space:pre-wrap;overflow-wrap:break-word}.q{font-weight:700;font-size:24px;width:324px}.x{font-size:17px;width:284px}.o{width:236px}</style>`);
  const mal = await p.evaluate(async (t) => {
    await Promise.all([document.fonts.load('18px B'), document.fonts.load('700 18px B')]); const out = new Set(), g = document.createRange();
    for (const [c, s] of t) { const d = document.createElement('div'); d.className = c; d.textContent = s; document.body.append(d); const n = d.firstChild; for (const m of s.matchAll(/[^ \n]+/g)) { g.setStart(n, m.index); g.setEnd(n, m.index + m[0].length); if (new Set([...g.getClientRects()].map((r) => Math.round(r.top))).size > 1 && !/\u00a0/.test(m[0])) out.add(`parte «${m[0]}» en: ${s.slice(0, 70)}`); } if (d.scrollWidth > d.clientWidth + 1) out.add(`desborda: ${s.slice(0, 70)}`); d.remove(); }
    return [...out];
  }, t);
  await nav.close(); return mal;
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) { const m = await cabe(); console.log(m.length ? m.join('\n') : 'Todo cabe.'); process.exit(m.length ? 1 : 0); }
