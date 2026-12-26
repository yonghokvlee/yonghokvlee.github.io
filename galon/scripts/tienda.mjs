// Imágenes de la ficha de Google Play en los tres idiomas: npm run build:web && node scripts/tienda.mjs [idioma]
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import sharp from 'sharp';
import { servir } from './servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const AHORA = '2026-12-26T11:00:00-06:00', srv = await servir('dist'), nav = await chromium.launch();
const letra = (n, p) => `@font-face{font-family:${n};src:url(data:font/ttf;base64,${readFileSync(p).toString('base64')})}`;
const base = `<meta charset=utf-8><style>${letra('BC', 'node_modules/@expo-google-fonts/barlow-condensed/700Bold/BarlowCondensed_700Bold.ttf')}*{margin:0;box-sizing:border-box}body{font-family:BC,'Noto Sans CJK KR','Noto Sans KR',sans-serif;font-weight:700;color:#101C19;word-break:keep-all}</style>`;
const lugar = async (p, busca, id) => { await p.getByTestId('abrir-lugar').click(); await p.getByTestId('buscar').fill(busca); await p.getByTestId(id).click(); };
const ir = (k) => (p) => p.getByTestId(`ir-${k}`).click();
const PASOS = [
  async () => {},
  async (p) => { await ir('revisar')(p); for (const k of '3060') await p.getByTestId(`t-${k}`).click(); },
  async (p) => { await p.getByTestId('cerca').click(); await p.getByTestId('mejor').waitFor(); await p.getByTestId('mejor').evaluate((x) => x.scrollIntoView()); },
  async (p) => lugar(p, 'quich', 'mun-Quiché-Santa Cruz del Quiché'),
  ir('precios'),
  ir('calcular'),
];
const TEXTOS = {
  'es-419': { locale: 'es-GT', lema: 'Hasta cuánto pagar por el galón en Guatemala', t: ['Sabé hasta cuánto pagar', '¿Está caro? Marcá el precio del rótulo', 'La gasolinera que te conviene', '¿Vas de viaje? Llená donde cuesta menos', 'Cómo se ha movido el precio', '¿Para cuánto te alcanza?'] },
  'en-US': { locale: 'en-US', lema: 'The most to pay for gas in Guatemala', t: ['Know the most you should pay', 'Too expensive? Type the price on the sign', 'The station that works for you', 'Leaving town? Fill up where it costs less', 'How prices have moved', 'How far will it take you?'] },
  'ko-KR': { locale: 'ko-KR', lema: '과테말라 기름값, 얼마까지 괜찮을까요', t: ['얼마까지 내도 되는지 바로', '비싼가요? 간판 가격만 누르세요', '나에게 맞는 주유소', '다른 주로 가세요? 더 싼 곳에서 채우세요', '그동안의 기름값', '이 돈이면 어디까지 갈까요?'] },
};
const dibuja = async (html, w, h, a) => { const p = await nav.newPage({ viewport: { width: w, height: h } }); await p.setContent(base + html); await p.evaluate(() => document.fonts.ready); await sharp(await p.screenshot()).removeAlpha().png({ compressionLevel: 9 }).toFile(a); await p.close(); };
const icono = `data:image/png;base64,${readFileSync('assets/icon.png').toString('base64')}`;
mkdirSync('tienda/play', { recursive: true }); await sharp('assets/icon.png').resize(512, 512).png().toFile('tienda/play/icono-512.png');
for (const [k, { locale, lema, t }] of Object.entries(TEXTOS)) {
  if (process.argv[2] && process.argv[2] !== k) continue;
  const dir = `tienda/play/${k}`; mkdirSync(dir, { recursive: true });
  await dibuja(`<body style="width:1024px;height:500px;background:#101C19;color:#F6F7F4;display:flex;align-items:center;padding:0 72px;gap:44px"><img src="${icono}" style="width:300px"><div><p style="font-size:112px;line-height:1">Galón Justo</p><p style="font-size:44px;line-height:1.2;margin-top:14px;color:#FFB81C">${lema}</p></div>`, 1024, 500, `${dir}/grafico-1024x500.png`);
  for (const [i, paso] of PASOS.entries()) {
    const c = await nav.newContext({ reducedMotion: 'reduce', locale, viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, geolocation: { latitude: 14.6, longitude: -90.52 }, permissions: ['geolocation'] }), p = await c.newPage();
    await c.route((u) => u.hostname !== '127.0.0.1', (r) => r.abort()); await p.clock.setFixedTime(new Date(AHORA)); await p.goto(srv.url); for (const _ of [1, 2]) await p.getByTestId('intro-sigue').click(); await paso(p); await p.waitForTimeout(400);
    const foto = (await p.screenshot()).toString('base64'); await c.close();
    await dibuja(`<body style="width:1080px;height:1920px;background:#FFB81C;overflow:hidden"><div style="height:330px;display:flex;align-items:center;padding:0 80px"><p style="font-size:${k === 'ko-KR' ? 78 : 96}px;line-height:1.08;text-wrap:balance">${t[i]}</p></div><img src="data:image/png;base64,${foto}" style="display:block;width:880px;margin:0 auto;border:10px solid #101C19;border-radius:28px">`, 1080, 1920, `${dir}/captura-${i + 1}.png`);
  }
}
await nav.close(); srv.cerrar();
