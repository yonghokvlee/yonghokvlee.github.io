// Arma las imágenes de Google Play con capturas de verdad de la app: 8 por idioma (1080×1920), el gráfico de funciones (1024×500) y el icono (512).
// Uso: primero `ANCHO=412 ALTO=772 ESCALA=2.1 node scripts/capturas.mjs CAPTURAS/es es` (también en y ko); después `node scripts/tienda.mjs CAPTURAS SALIDA`
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import sharp from 'sharp';
const { chromium } = createRequire(import.meta.url)('playwright'), [, , de, a] = process.argv, b64 = (f, t) => `data:${t};base64,${readFileSync(f).toString('base64')}`;
const V = '#00623A', AM = '#FFB21A', AS = '#3E4347', CL = '#EEF2EE', LETRA = `@font-face{font-family:O;font-weight:800;src:url(${b64('assets/letras/Overpass_800ExtraBold.ttf', 'font/ttf')})}@font-face{font-family:O;font-weight:600;src:url(${b64('assets/letras/Overpass_600SemiBold.ttf', 'font/ttf')})}*{box-sizing:border-box;margin:0}body{font-family:O,"Noto Sans CJK KR","Noto Sans KR",sans-serif;font-weight:800;overflow:hidden}`;
// captura, fondo, letra, título en es, en y ko
const TOMAS = [
  ['37-hoy', AM, '#14201B', 'Abrís y ya sabés qué te toca hoy', 'Open it and see what to study today', '열면 오늘 공부할 것이 바로 보여요'],
  ['9-velocidad', V, '#fff', 'Cada tema en pocas tarjetas', 'Each topic in just a few cards', '주제마다 짧은 카드 몇 장'],
  ['12-cruce', AS, '#fff', 'Preguntas con dibujos del cruce', 'Questions with drawn intersections', '교차로 그림으로 푸는 문제'],
  ['18-respuesta', AM, '#14201B', 'Memorizá con pregunta y respuesta', 'Memorize with question cards', '묻고 답하는 카드로 외우기'],
  ['30-senales', V, '#fff', 'Las 54 señales y qué significan', '54 road signs and what they mean', '표지판 54개와 그 뜻'],
  ['23-nota', CL, '#14201B', 'Tu examen de prueba dice qué repasar', 'The practice test shows what to review', '모의시험 뒤 복습할 것까지'],
  ['27-articulo', AS, '#fff', 'Cada respuesta, con su artículo', 'Every answer shows its source', '답마다 근거가 되는 조항'],
  ['32-multas', V, '#fff', 'Buscá de cuánto es una multa', 'Look up what a fine costs', '범칙금이 얼마인지 찾기'],
];
const BANNER = { es: ['Examen teórico', 'de manejo, Guatemala'], en: ['Guatemala’s written', 'driving test'], ko: ['과테말라', '운전면허 필기'] };
const nav = await chromium.launch(), foto = async (w, h, html, f) => { const p = await nav.newPage({ viewport: { width: w, height: h } }); await p.setContent(`<style>${LETRA}</style>${html}`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150); await sharp(await p.screenshot()).flatten({ background: '#fff' }).png().toFile(f); await p.close(); };
mkdirSync(a, { recursive: true });
await sharp('assets/icon.png').resize(512).ensureAlpha().png().toFile(`${a}/icono-512.png`);
for (const [k, i] of ['es', 'en', 'ko'].entries()) {
  mkdirSync(`${a}/${i}`, { recursive: true });
  for (const [n, t] of TOMAS.entries()) await foto(1080, 1920, `<body style="background:${t[1]};color:${t[2]}"><div style="height:312px;padding:${i === 'ko' ? 0 : 14}px 84px 0;display:flex;align-items:center;justify-content:center;text-align:center;font-size:${i === 'ko' ? 66 : 70}px;line-height:1.16;letter-spacing:-1px;word-break:keep-all;text-wrap:balance">${t[3 + k]}</div><img src="${b64(`${de}/${i}/${t[0]}.png`, 'image/png')}" style="display:block;margin:0 auto;width:832px;border-radius:44px;box-shadow:0 14px 44px rgba(0,0,0,.28)"></body>`, `${a}/${i}/${n + 1}.png`);
  const c = (n, x, y, g, w, dy, z, h = 330) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:14px;overflow:hidden;background:#fff;transform:rotate(${g}deg);box-shadow:0 10px 28px rgba(5,25,15,.42)"><img src="${b64(`${de}/${i}/${n}.png`, 'image/png')}" style="position:absolute;left:${-(z - 1) * w / 2}px;top:${dy}px;width:${w * z}px"></div>`;
  await foto(1024, 500, `<body style="background:${V};color:#fff;position:relative;height:500px">${c('12-cruce', 545, 118, -7, 240, -124, 1.12, 256)}${c('30-senales', 800, 82, 6, 236, -56, 1, 318)}${c('9-velocidad', 668, 66, -1.5, 240, -38, 1, i === 'es' ? 200 : 236)}
<div style="position:absolute;left:64px;top:0;height:500px;width:470px;display:flex;flex-direction:column;justify-content:center"><svg width="84" height="66" viewBox="258 292 542 440" style="margin-bottom:26px"><path transform="translate(512 512)" d="M-250 60V-20Q-250 -110 -160 -110H70V-215L280 -30L70 155V50H-90V60V215H-250Z" fill="${AM}"/></svg><div style="font-size:88px;line-height:1;letter-spacing:-3px">Pidevías</div><div style="font-weight:600;font-size:34px;line-height:1.28;margin-top:16px">${BANNER[i].join('<br>')}</div></div></body>`, `${a}/${i}/grafico-1024x500.png`);
}
await nav.close();
