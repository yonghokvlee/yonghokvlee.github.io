// Cada persona juega la app de verdad (toques reales sobre el lienzo). El reloj se adelanta, así que
// (Ganas: modelo supuesto, no medido con gente. Cada cosa nueva da ganas de seguir y cada minuto las gasta;
// al llegar a cero la persona cierra la app. Sirve para hallar ratos vacíos, no para probar que divierte.)
// se cuentan minutos de juego, no minutos de espera. Uso: node tests/gente-juega.mjs [ronda] [desdeNudo]
import { abrir } from './util.mjs'; import { GENTE } from './gente.mjs'; import { writeFileSync, mkdirSync } from 'node:fs';
const ronda = process.argv[2] || 'x', desde = +(process.argv[3] || 0);

async function jugar(p, semilla) {
  const N = await import('/js/nucleo.js'), H = window.hebra, tela = document.getElementById('tela'); H.mano = 'ciego';
  let a = semilla * 7919 + 13; const r = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gauss = () => (r() + r() + r() - 1.5) * 1.6; let reloj = 0, espera = 0, maxEspera = 0;
  const pasa = (ms) => { const J = H.J; if (J && J.entrada === null && !J.fin && !Object.values(J.corre).some(Boolean) && !J.vuelos.length && !J.revisar) { H.tic(ms / 1000); reloj += ms / 1000; return; } for (let k = 0; k < ms / 33; k++) { H.tic(0.033); reloj += 0.033; } };
  const ev = (t, x, y) => tela.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, bubbles: true, pointerId: 1 }));
  const M = { nudos: [], locas: [], aja: null, fallos: 0, toques: 0, porque: 'tiempo' };
  if (H.escena === 'inicio') { pasa(p.ms * 1.5); dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); for (let k = 0; k < 400 && H.escena === 'inicio'; k++) pasa(33); }
  if (p.desde) H.ir(p.desde);
  M.entrada = reloj;
  const cede = async () => { for (let k = 0; k < 5; k++) await null; };
  const vio = new Set(); let ganas = 4 + p.aguante * 0.6, ultNov = 0, tAntes = reloj, regalos = 0; M.novedad = []; M.sequia = 0;
  const nuevo = (k, v) => { if (vio.has(k)) return 0; vio.add(k); M.novedad.push([+(reloj / 60).toFixed(1), k]); M.sequia = Math.max(M.sequia, reloj - ultNov); ultNov = reloj; return v; };
  while (reloj < 45 * 60) {
    { const m = (reloj - tAntes) / 60; tAntes = reloj; ganas -= m * (1.3 + reloj / 60 / 14); if (ganas <= 0) { M.porque = `sin ganas (${((reloj - ultNov) / 60).toFixed(1)} min sin nada nuevo)`; break; } }
    if (H.J.loca) { // ronda loca: toca lo que ve, sin pensar
      for (let k = 0; k < 400 && !document.getElementById('sigL'); k++) { const J = H.J; pasa(p.ms * 0.42); if (H.J !== J || J.entrada !== null) continue; const ls = J.n.hilos.filter((h) => !J.jal.includes(h.id)); if (!ls.length) continue; const h = ls[Math.floor(r() * ls.length)], s = J.vis[h.id] + 4 + r() * (h.largo - J.vis[h.id] - 8), [x, y] = H.aPantalla(h.id, s); ev('pointerdown', x + gauss() * p.pulso, y + gauss() * p.pulso); ev('pointerup', x, y); }
      M.locas.push(+document.querySelector('.gana h1').textContent.match(/\d+/)[0]); pasa(p.ms * 2); document.getElementById('sigL').click(); ganas += nuevo('loca', 2.5) || 0.8; await cede(); continue;
    }
    const J = H.J, n = J.n, t0 = reloj; M.habiaOculto = Object.keys(J.oculto).length > 0; let atascos = 0, errados = 0, cad = 0, rec = 0; const malos = new Set(); let ult = null, decide = 0, vueltas = 0;
    while (!J.fin && vueltas++ < 400) {
      pasa(120); while (Object.values(J.corre).some(Boolean) || J.entrada !== null || J.vuelos.length) { pasa(66); cad = Math.max(cad, J.mejorCadena); if (M.aja === null && J.mejorCadena > 1) M.aja = reloj; if (J.fin) break; }
      if (J.fin) break; if (n.hilos.every((h) => J.jal.includes(h.id))) { pasa(66); continue; }
      const volver = document.getElementById('volv');
      if (volver) { atascos++; if (atascos > p.aguante) { M.porque = 'harto en ' + (J.idx + 1); break; } pasa(p.ms * 1.6); if (ult && r() < 0.8) malos.add(ult); volver.click(); rec++; continue; }
      const jal = J.jal, oc = N.ocupados(n, jal), pos = N.reposo(n, jal);
      let elige = null; const pend = n.hilos.filter((h) => oc.includes(h.color) && !jal.includes(h.id));
      if (J.idx === 0 && !jal.length) elige = n.hilos.find((h) => N.traba(n, h, pos))?.id ?? 0; // sigue el aro
      else if (pend.length && r() < 0.93) elige = pend[Math.floor(r() * pend.length)].id;
      else {
        // Planea: cuántos colores alcanza a terminar si abre cada uno, mirando `mira` pasos. Lee mal algunos cruces.
        const ab = n.colores.filter((c) => !n.hilos.some((h) => h.color === c && jal.includes(h.id)));
        if (!ab.length) { elige = pend[0]?.id ?? null; if (elige === null) break; }
        else {
          const val = (abiertos, d) => { const j = n.hilos.filter((h) => abiertos.includes(h.color)).map((h) => h.id), q = N.reposo(n, j), fin = abiertos.filter((c) => N.listo(n, q, c)).length, ocu = abiertos.length - fin;
            let v = fin + 0.4 * abiertos.reduce((s, c) => { const hs = n.hilos.filter((h) => h.color === c); return s + hs.reduce((x, h) => x + q[h.id], 0) / hs.reduce((x, h) => x + h.largo, 0); }, 0); if (ocu >= n.carretes) v -= 3;
            else if (d > 1) v = Math.max(v, ...n.colores.filter((c) => !abiertos.includes(c)).map((c) => val([...abiertos, c], d - 1))); return v; };
          if (J.sugerido !== null) { elige = J.sugerido; } else {
          const ya = n.colores.filter((c) => !ab.includes(c)); const pts = ab.map((c) => ({ c, v: p.mira === 0 ? r() * 0.8 + val([...ya, c], 1) * 0.35 : val([...ya, c], p.mira) + (r() < p.ve ? 0 : (r() - 0.5) * 2.4) })).sort((x, y) => y.v - x.v); const clave = (c) => [...ya].join() + '>' + c; const sinMalos = pts.filter((q) => !malos.has(clave(q.c))); if (sinMalos.length) pts.splice(0, pts.length, ...sinMalos); // recuerda lo que ya falló
          const e = J.est.ver(J.est.mascara(jal)); decide++; if (e.gana && e.sig.length < ab.length && !e.sig.includes(n.colores.indexOf(pts[0].c))) errados++;
          pasa(p.ms * (0.5 + 0.12 * n.hilos.length * (0.4 + 0.3 * p.mira)));
          const hs = n.hilos.filter((h) => h.color === pts[0].c); elige = hs[Math.floor(r() * hs.length)].id; if (e.gana && !e.sig.includes(n.colores.indexOf(pts[0].c)) || !ult) ult = clave(pts[0].c);
          }
        }
      }
      // Toca un punto visible del hilo, con el pulso de cada quien.
      const h = n.hilos[elige], s = pos[elige] + 4 + r() * (h.largo - pos[elige] - 8), [x, y] = H.aPantalla(elige, s), antes = jal.length;
      pasa(p.ms * (0.7 + r() * 0.6)); espera = p.ms; M.toques++; ev('pointerdown', x + gauss() * p.pulso, y + gauss() * p.pulso); ev('pointerup', x, y);
      if (H.J.jal.length === antes || H.J.jal.at(-1) !== elige) { M.fallos++; if (H.J.jal.length > antes) { pasa(p.ms); H.deshacer(); } }
    }
    M.nudos.push({ i: J.idx, s: +(reloj - t0).toFixed(1), atascos, errados, cad, decide, fin: !!J.fin }); if (!J.fin) break;
    ganas += nuevo('prenda ' + J.prenda.id, 0.7) + (J.gata ? nuevo('gata dormida', 2) || 0.25 : 0) + (n.nivel.p?.length ? nuevo('alfiler', 2) || 0.2 : 0) + (J.oro !== null ? (nuevo('estrellas', 2) || 0.3) + (J.oroOk ? 0.5 : 0) : 0) + (M.habiaOculto ? nuevo('color escondido', 2) || 0.3 : 0) + (cad > 2 ? 0.35 : 0) + nuevo(n.hilos.length + ' hilos', 0.4) - atascos * 0.8 + 0.12;
    pasa(2200 + p.ms); const sig = document.getElementById('sig'); if (!sig) { M.porque = 'sin botón'; break; } const lok = document.getElementById('lok'); if (lok && r() < 0.45) { lok.click(); await cede(); continue; }
    if (H.D.finCap !== null) ganas += nuevo('capítulo ' + H.D.finCap, 3); if (H.D.regalo >= 3) { regalos++; ganas += nuevo('regalo ' + regalos, 0) + Math.max(0.5, 1.6 * 0.9 ** regalos); }
    sig.click(); for (let k = 0; k < 6 && document.getElementById('sig2'); k++) { pasa(1500 + p.ms); document.getElementById('sig2').click(); } await cede();
  }
  M.total = reloj; void maxEspera; void espera; return M;
}
const res = []; let k = 0; const t0 = Date.now();
await Promise.all([0, 1, 2, 3].map(async () => { while (k < GENTE.length) { const i = k++, g = GENTE[i]; const { p, errores, cerrar } = await abrir({ w: g.w, h: g.h, lang: { es: 'es-GT', en: 'en-US', ko: 'ko-KR' }[g.idioma] }); const m = await p.evaluate(jugar.toString().replace(/^async function jugar/, '(async function') + `)(${JSON.stringify({ ...g, desde })}, ${i + 1})`); res[i] = { g, m, errores }; await cerrar(); } }));
const med = (v) => v.reduce((a, b) => a + b, 0) / (v.length || 1), filas = [];
for (const { g, m, errores } of res) { const ns = m.nudos, bien = ns.filter((n) => n.fin); filas.push([g.nombre.padEnd(20), `nudos ${bien.length}`.padEnd(9), `min ${(m.total / 60).toFixed(1)}`.padEnd(9), `ajá ${m.aja === null ? '—' : m.aja.toFixed(0) + 's'}`.padEnd(9), `seg/nudo ${med(bien.map((n) => n.s)).toFixed(0)}`.padEnd(13), `atascos/nudo ${med(ns.map((n) => n.atascos)).toFixed(2)}`, `cadena≥2 ${(100 * med(ns.map((n) => +(n.cad > 1)))).toFixed(0)}%`, `toque fallido ${(100 * m.fallos / m.toques).toFixed(0)}%`, m.porque, errores.join('|')].join('  ')); }
const todos = res.flatMap((x) => x.m.nudos), porNudo = {}; for (const n of todos) (porNudo[n.i] ||= []).push(n);
const sal = [...filas, '', `Tiempo de juego sumado: ${(res.reduce((a, x) => a + x.m.total, 0) / 3600).toFixed(2)} h (espera real ${((Date.now() - t0) / 60000).toFixed(1)} min)`, `15 minutos o más por gusto (modelo supuesto): ${res.filter((x) => x.m.total >= 900).length} de ${res.length}; mediana ${(res.map((x) => x.m.total).sort((a, b) => a - b)[18] / 60).toFixed(1)} min`, `Rato más largo sin nada nuevo en los primeros 15 min: mediana ${(res.map((x) => { const v = [0, ...x.m.novedad.map((q) => q[0]).filter((q) => q < 15), Math.min(15, x.m.total / 60)]; return Math.max(...v.slice(1).map((q, i) => q - v[i])); }).sort((a, b) => a - b)[18]).toFixed(1)} min`, `Se van hartos: ${res.filter((x) => x.m.porque.startsWith('harto')).length} de ${res.length}`, `Ajá mediano: ${res.map((x) => x.m.aja ?? 999).sort((a, b) => a - b)[18].toFixed(0)}s`, `Nudos con atasco: ${(100 * med(todos.map((n) => +(n.atascos > 0)))).toFixed(0)}%  con cadena: ${(100 * med(todos.map((n) => +(n.cad > 1)))).toFixed(0)}%`, `Ronda loca, hilos por ronda: ${(() => { const l = res.flatMap((x) => x.m.locas).sort((a, b) => a - b); return `de ${l[0]} a ${l.at(-1)}, mediana ${l[l.length >> 1]} (${l.length} rondas)`; })()}`, `Toques fallidos: ${(100 * res.reduce((a, x) => a + x.m.fallos, 0) / res.reduce((a, x) => a + x.m.toques, 0)).toFixed(1)}%`, 'Por nudo (personas, segundos, atascos medios, abandonos):', Object.entries(porNudo).map(([i, v]) => `${+i + 1}: ${v.length}p ${med(v.map((n) => n.s)).toFixed(0)}s ${med(v.map((n) => n.atascos)).toFixed(1)}a ${v.filter((n) => !n.fin && n.atascos).length}x`).join(' | ')].join('\n');
mkdirSync(new URL('../docs/rondas/', import.meta.url), { recursive: true }); writeFileSync(new URL(`../docs/rondas/${ronda}.txt`, import.meta.url), sal + '\n'); console.log(sal); if (process.argv.includes('ver')) for (const x of [res[0], res[14], res[33]]) console.log(x.g.nombre, x.m.novedad.map((q) => q.join(' ')).join(' | '));
process.exit(0);
