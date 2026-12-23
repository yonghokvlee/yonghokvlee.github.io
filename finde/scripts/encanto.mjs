// 36 padres simulados usan la app real siete días seguidos, desde la instalación. Supuestos y límites: docs/encanto.md.
// Es un modelo con reglas fijas: sirve para comparar versiones, no para predecir minutos ni usuarios reales.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { servir } from './servidor.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const TIPO = Object.fromEntries(JSON.parse(readFileSync('datos/eventos.json', 'utf8')).eventos.map((e) => [e.id, e.categoria]));
const etiqueta = process.argv[2] ?? 'actual', control = process.argv[3] === 'control';
// [nombre, edad, zona, siesta, qué busca primero, segundos de paciencia, palabras por segundo, primer día]
// busca: cerca | gratis | techo | siesta. gusto: lo que hace que se quede (novedad, juego, orden, compartir).
const FIJOS = [
  ['Ana', 3, 'Zona 10', '13-15', 'siesta', 'novedad', 90, 3.3, '2026-12-26'], ['Luis', 1, 'Zona 11', '12-14', 'techo', 'juego', 60, 3, '2026-12-28'],
  ['Marta', 4, 'Mixco', null, 'gratis', 'orden', 120, 3.3, '2026-12-27'], ['Jorge', 6, 'Zona 18', null, 'gratis', 'novedad', 45, 2.5, '2026-12-29'],
  ['Sofía', 2, 'Zona 14', '13-15', 'cerca', 'compartir', 75, 4, '2026-12-26'], ['Pablo', 5, 'Zona 16', null, 'techo', 'novedad', 60, 3.3, '2026-12-27'],
  ['Karla', 3, 'Villa Nueva', '12-14', 'gratis', 'juego', 120, 3, '2026-12-30'], ['Diego', 7, 'Zona 7', null, 'cerca', 'novedad', 45, 3.3, '2026-12-23'],
  ['Lucía', 0, 'Zona 15', '14-16', 'techo', 'juego', 90, 4, '2026-12-29'], ['Mario', 4, 'Zona 1', null, 'gratis', 'orden', 60, 2.5, '2027-01-02'],
  ['Elena', 3, 'Zona 13', '13-15', 'siesta', 'compartir', 90, 3.3, '2026-12-28'], ['Óscar', 8, 'Zona 12', null, 'cerca', 'novedad', 45, 3, '2027-01-03'],
  ['Rosa', 2, 'Zona 6', '12-14', 'gratis', 'juego', 120, 2.5, '2027-01-05'], ['Hugo', 5, 'Zona 2', null, 'techo', 'novedad', 60, 3.3, '2027-01-04'],
  ['Gaby', 3, 'Carretera a El Salvador', '13-15', 'cerca', 'orden', 90, 4, '2027-01-10'], ['Iván', 9, 'Zona 5', null, 'cerca', 'juego', 45, 3, '2026-12-30'],
  ['Paola', 1, 'Zona 9', '12-14', 'siesta', 'compartir', 75, 3.3, '2026-12-27'], ['Beto', 4, 'Zona 21', null, 'gratis', 'novedad', 60, 2.5, '2026-12-26'],
  ['Mina', 3, 'Zona 14', '13-15', 'techo', 'novedad', 90, 3, '2026-12-26'], ['Rony', 6, 'Zona 17', null, 'cerca', 'orden', 60, 3.3, '2026-12-28'],
  ['Inés', 2, 'Zona 4', '14-16', 'siesta', 'juego', 90, 3.3, '2027-01-06'], ['Carlos', 5, 'Mixco', null, 'techo', 'novedad', 45, 3, '2027-01-08'],
  ['Wendy', 4, 'Zona 11', null, 'gratis', 'compartir', 120, 3.3, '2027-01-09'], ['Julio', 3, 'Zona 10', '13-15', 'cerca', 'orden', 60, 3, '2026-12-27'],
  ['Abuela Tita', 4, 'Zona 7', null, 'cerca', 'juego', 150, 1.8, '2026-12-28'], ['Fer', 0, 'Zona 10', '12-14', 'cerca', 'compartir', 60, 4, '2027-01-02'],
  ['Nati', 5, 'Zona 12', null, 'gratis', 'juego', 90, 3, '2026-12-29'], ['Chepe', 7, 'Villa Nueva', null, 'gratis', 'novedad', 45, 2.5, '2027-01-04'],
  ['Majo', 2, 'Zona 16', '13-15', 'siesta', 'orden', 120, 3.6, '2026-12-26'], ['Tono', 6, 'Zona 13', null, 'cerca', 'juego', 60, 3, '2027-01-11'],
  ['Lili', 1, 'Zona 5', '12-14', 'techo', 'compartir', 75, 3.3, '2026-12-30'], ['Edgar', 8, 'Zona 6', null, 'gratis', 'orden', 45, 2.8, '2026-12-27'],
  ['Vale', 3, 'Zona 15', '14-16', 'cerca', 'novedad', 90, 4, '2027-01-07'], ['Nana Chon', 2, 'Zona 14', '13-15', 'siesta', 'juego', 150, 1.8, '2027-01-05'],
  ['Kevin', 4, 'Zona 18', null, 'techo', 'juego', 60, 3, '2027-01-09'], ['Sara', 5, 'Carretera a El Salvador', null, 'cerca', 'compartir', 75, 3.6, '2027-01-03'],
].map(([nombre, edad, zona, siesta, busca, gusto, paciencia, lee, dia]) => ({ nombre, edad, zona, siesta, busca, gusto, paciencia, lee, dia }));
/** Otros 72 al azar (semilla fija), que no se usan para ajustar la app. */
function otros(n = 72) {
  let s = 4711; const al = (l) => { s = (s * 1103515245 + 12345) % 2147483648; return l[Math.floor(s / 2147483648 * l.length)]; }, zonas = [...new Set(FIJOS.map((x) => x.zona))];
  return Array.from({ length: n }, (_, i) => { const edad = al([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), duerme = al([null, null, '12-14', '13-15', '14-16']), siesta = edad > 5 ? null : duerme; return { nombre: `C${i + 1}`, edad, zona: al(zonas), siesta, busca: al(['cerca', 'gratis', 'techo', ...(siesta ? ['siesta'] : [])]), gusto: al(['novedad', 'juego', 'orden', 'compartir']), paciencia: al([45, 60, 90, 120]), lee: al([1.8, 2.5, 3, 3.3, 4]), dia: new Date(Date.parse('2026-12-26') + al([...Array(16).keys()]) * 864e5).toISOString().slice(0, 10) }; });
}
const P = control ? otros() : FIJOS, DIAS = 7, TOQUE = 1.5;
const PRUEBA = { cerca: /En tu zona|Cerca|≈[1-9] km/, gratis: /Gratis/, techo: /Bajo techo/, siesta: /siesta/i };
const paraEdad = (e) => (e === 0 ? /beb[eé]/i : new RegExp(`\\b${e} año`));
const srv = await servir(process.env.DIST ?? 'dist'), nav = await chromium.launch(), res = new Array(P.length);

const uno = async (p, n) => {
  const ctx = await nav.newContext({ reducedMotion: 'reduce', viewport: { width: 360, height: 740 } }); await ctx.route((u) => u.hostname !== '127.0.0.1', (r) => r.abort());
  ctx.setDefaultTimeout(4000); const g = await ctx.newPage(), leido = new Set(), quizas = new Set(); let aha = null, reloj = 0, gastado = 0, toques = 0; const dias = [];
  // Leer cuesta palabras / velocidad. Lo ya leído otro día se salta casi gratis y no cuenta como algo nuevo.
  const leer = async (sel) => {
    const l = await g.locator(sel).evaluateAll((xs) => xs.flatMap((x) => [...x.querySelectorAll('[dir=auto]')].filter((y) => !y.parentElement.closest('[dir=auto]')).map((y) => y.textContent.trim())).filter(Boolean));
    let nuevas = 0, seg = 0; for (const t of l) { const w = t.split(/\s+/).length; if (leido.has(t)) seg += 0.15 * w / p.lee; else { leido.add(t); nuevas += w; seg += w / p.lee; } }
    reloj += seg; return { texto: l.join(' | '), nuevas };
  };
  const hay = async (id) => (await g.getByTestId(id).count()) > 0;
  const tocar = async (id) => { await g.getByTestId(id).first().click(); reloj += TOQUE; toques++; await g.waitForTimeout(40); };
  const cartas = () => g.locator('[data-testid^="pick-"]').evaluateAll((x) => x.map((y) => y.dataset.testid));
  // El "ajá": la primera tarjeta que dice con palabras que sirve para la edad de su peque y para lo que busca.
  const buscarAha = async () => { const titulo = await g.locator('[role=heading]').allTextContents().then((x) => x.join(' ')), perfil = await g.getByTestId('perfil').textContent(); for (const c of await cartas()) { const { texto } = await leer(`[data-testid="${c}"]`); if (aha === null && PRUEBA[p.busca].test(p.busca === 'siesta' ? perfil : texto) && paraEdad(p.edad).test(`${titulo} ${texto}`)) aha = { seg: gastado + reloj, toques }; } };
  for (let d = 0; d < DIAS; d++) {
    const f = new Date(Date.parse(p.dia) + d * 864e5).toISOString().slice(0, 10), finde = [0, 6].includes(new Date(f).getUTCDay());
    await g.clock.setFixedTime(new Date(`${f}T${process.env.HORA ?? '09:00'}:00-06:00`)); await g.goto(srv.url); await g.getByTestId('listo').waitFor(); await g.waitForTimeout(120);
    gastado += reloj; reloj = 0; const antes = leido.size, hizo = [];
    if (await hay('intro')) for (let k = 0; k < 2; k++) { await leer('[data-testid="intro"]'); await tocar('intro-sigue'); }
    const guiado = d === 0 && await hay(`p-edad-${p.edad}`);
    if (guiado) { // la app pregunta de entrada: contesta y mira los planes
      await leer('[data-testid="inicio3"]'); await tocar(`p-edad-${p.edad}`); await leer('[data-testid="inicio3"]'); await tocar(`p-zona-${p.zona}`);
      if (await hay('inicio3')) { await leer('[data-testid="inicio3"]'); await tocar(p.siesta ? `p-siesta-${p.siesta}` : 'p-siesta-no'); }
      if (p.busca === 'gratis') await tocar('gratis');
      if (p.busca === 'techo') await tocar('lluvia');
    }
    await buscarAha();
    if (d === 0 && !guiado) { // primera vez: configura si algo en la pantalla lo invita
      await tocar('perfil'); await leer('[data-testid="ajustes"]');
      for (const id of [`edad-${p.edad}`, `zona-${p.zona}`, ...(p.siesta ? [`siesta-${p.siesta}`] : [])]) if (await hay(id)) await tocar(id);
      if (await hay('cerrar-ajustes')) await tocar('cerrar-ajustes');
      if (p.busca === 'gratis') await tocar('gratis');
      if (p.busca === 'techo') await tocar('lluvia');
      if (aha === null) await buscarAha();
    } else if (p.busca === 'techo' && d % 3 === 0) { await tocar('lluvia'); await buscarAha(); }
    // Atractivo: qué tarjetas dan una razón para ir, sin tocarlas.
    const info = await g.locator('[data-testid^="pick-"]').evaluateAll((x) => x.map((y) => ({ id: y.dataset.testid.slice(5), texto: y.innerText, gancho: !!y.querySelector('[data-testid^="gancho-"]'), foto: !!y.querySelector('[data-testid^="escena-"]') })));
    const nuevasHoy = info.filter((x) => !quizas.has(x.id));
    const atrae = info.length ? (40 * info.filter((x) => x.gancho).length + 25 * info.filter((x) => /Solo ese día|Último día|Gratis|Nuevo/.test(x.texto)).length + 20 * info.filter((x) => (p.busca === 'siesta' || PRUEBA[p.busca].test(x.texto))).length) / info.length + 15 * new Set(info.map((x) => TIPO[x.id])).size / 3 : 0;
    info.forEach((x) => quizas.add(x.id));
    const queda = () => reloj < p.paciencia;
    // Abre lo que no conocía y le llama la atención; el fin de semana mira más.
    for (const x of nuevasHoy.slice(0, finde || p.gusto === 'novedad' ? 2 : 1)) if (queda()) { await tocar(`abrir-${x.id}`); await leer(`[data-testid="pick-${x.id}"]`); hizo.push('abrir'); if (p.gusto === 'compartir') { reloj += TOQUE; toques++; hizo.push('mandar'); } if (p.gusto === 'orden') await tocar(`guardar-${x.id}`); }
    if (await hay('manana')) await leer('[data-testid="manana"]');
    if (queda() && p.gusto === 'orden' && d % 3 === 0 && await hay('ver-semana')) { await tocar('ver-semana'); await leer('[data-testid="semana"]'); hizo.push('semana'); }
    if (queda() && p.gusto === 'novedad' && await hay('ver-mas')) { await tocar('ver-mas'); for (const id of (await g.locator('[data-testid^="evento-"]').evaluateAll((x) => x.map((y) => y.dataset.testid)))) if (queda()) await leer(`[data-testid="${id}"]`); hizo.push('más'); }
    const manana = await hay('manana');
    let juego = 0, eligio = false, sorpresa = false; const puntadas = () => g.locator('[data-testid^="van-"]').getAttribute('data-testid', { timeout: 300 }).then((y) => +y.slice(4), () => 0);
    if (queda() && d % 2 === 0 && await hay('que-elija')) { await tocar('que-elija'); await g.waitForTimeout(350); await tocar(`carta-${d % 3 === 2 ? 0 : 1}`); sorpresa = await hay('salio'); await leer('[data-testid="sorteo"]'); await tocar('cerrar-sorteo'); await g.waitForTimeout(350); hizo.push('sorteo'); }
    else sorpresa = await hay('que-elija');
    if (queda() && await hay('ver-casa')) { if (await hay('ir-casa')) await leer('[data-testid="ir-casa"]'); await tocar('ver-casa'); }
    if (queda() && await hay('reto')) { juego = (await leer('[data-testid="reto"]')).nuevas; if (juego > 8 && (!finde || p.gusto === 'juego')) { if (await hay('hacer-reto')) { await tocar('hacer-reto'); await leer('[data-testid="reto"]'); hizo.push('juego'); if (await hay('figura-0')) { const antesTela = await puntadas(); await tocar(`figura-${d % 3}`); eligio = await puntadas() > antesTela; if (await hay('tela')) await leer('[data-testid="tela"]'); hizo.push('figura'); } } } }
    if (queda() && await hay('trivia')) { const v = await leer('[data-testid="trivia"]'); if (v.nuevas > 5) { await tocar('trivia-0'); await leer('[data-testid="trivia"]'); hizo.push('trivia'); } }
    // Motivos para volver mañana, a la vista hoy.
    const motivos = [d === 0 ? 0 : nuevasHoy.length > 0, juego > 8, await hay('racha'), manana];
    dias.push({ f, seg: Math.min(reloj, p.paciencia), nuevo: leido.size - antes, atrae, motivos: motivos.filter(Boolean).length, diversion: 25 * (juego > 8) + 25 * sorpresa + 25 * eligio + 25 * (await puntadas() > d * 0.5), fresco: d === 0 || nuevasHoy.length > 0, hizo });
  }
  await ctx.close();
  const m = (k) => dias.reduce((a, x) => a + x[k], 0) / DIAS, vuelta = dias.slice(1);
  const nota = {
    aha: aha ? Math.max(0, Math.min(100, 100 - (aha.seg - 15) * 100 / 60)) : 0, // 15 s o menos = 100; 75 s o nunca = 0
    atractivo: m('atrae'),
    tiempo: Math.min(100, 100 * vuelta.reduce((a, x) => a + x.seg, 0) / vuelta.length / 60), // un minuto por visita = 100
    diversion: m('diversion'),
    volver: 100 * vuelta.reduce((a, x) => a + (0.5 * x.fresco + 0.5 * Math.min(1, x.motivos / 3)), 0) / vuelta.length,
  };
  res[n] = { ...p, aha, nota, total: 0.25 * nota.aha + 0.2 * nota.atractivo + 0.15 * nota.tiempo + 0.2 * nota.volver + 0.2 * nota.diversion, antes: 0.3 * nota.aha + 0.25 * nota.atractivo + 0.2 * nota.tiempo + 0.25 * nota.volver, dias };
};
let k = 0; await Promise.all(Array.from({ length: 6 }, async () => { while (k < P.length) { const n = k++; try { await uno(P[n], n); } catch (e) { console.log('FALLA', P[n].nombre, e.message.split('\n')[0]); } } }));
await nav.close(); srv.cerrar(); const R = res.filter(Boolean), m = (f) => R.reduce((a, x) => a + f(x), 0) / R.length;
mkdirSync('pruebas', { recursive: true }); writeFileSync(`pruebas/encanto-${etiqueta}.json`, JSON.stringify(R, null, 1));
const con = R.filter((x) => x.aha), ord = con.map((x) => x.aha.seg).sort((a, b) => a - b);
console.log(`ENCANTO ${etiqueta} ${m((x) => x.total).toFixed(1)} / 100 (fórmula anterior ${m((x) => x.antes).toFixed(1)})`, JSON.stringify({ personas: R.length, ...Object.fromEntries(['aha', 'atractivo', 'tiempo', 'volver', 'diversion'].map((c) => [c, +m((x) => x.nota[c]).toFixed(0)])) }));
console.log(`ajá: ${con.length} de ${R.length}, mediana ${ord.length ? ord[ord.length >> 1].toFixed(0) : '-'} s, toques ${con.length ? (con.reduce((a, x) => a + x.aha.toques, 0) / con.length).toFixed(1) : '-'} | visita: primera ${m((x) => x.dias[0].seg).toFixed(0)} s, después ${m((x) => x.dias.slice(1).reduce((a, y) => a + y.seg, 0) / (DIAS - 1)).toFixed(0)} s, por día ${Array.from({ length: DIAS }, (_, d) => m((x) => x.dias[d].seg).toFixed(0)).join(' ')} | días con plan nuevo ${(100 * m((x) => x.dias.slice(1).filter((y) => y.fresco).length / (DIAS - 1))).toFixed(0)}%`);
console.log('los más flojos', R.slice().sort((a, b) => a.total - b.total).slice(0, 5).map((x) => `${x.nombre} ${x.total.toFixed(0)}`).join(', '));
