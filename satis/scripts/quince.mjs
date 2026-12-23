// ¿Dan ganas de quedarse 15 minutos o más? 34 personas virtuales con 40 minutos libres usan la lógica REAL de la app durante 30 días.
// OJO: cuándo se cansa alguien es un SUPUESTO escrito abajo (PESOS). Sirve para ver en qué minuto y por qué se irían, no para prometer minutos reales.
// Uso: node scripts/quince.mjs [antes|ahora] [--json]   PESOS='{"cansa":1.5}' mueve un supuesto.
import { ITEMS, POR_ID, abrir } from '../src/data/banco.ts';
import { rapida } from '../src/data/rapidas.ts';
import { MATERIAS } from '../src/data/materias.ts';
import { conSemilla } from '../src/logic/azar.ts';
import { armarDesquite, cobrada, deber, pendiente } from '../src/logic/desquite.ts';
import { recoger, SIN_MORRAL } from '../src/logic/hallazgos.ts';
import { acampar, acertar, anotar, nivel, nueva, PRENDAS, regalo, salida, SIN_MARCA } from '../src/logic/neblina.ts';
import { altura, armar, CADA, CORTAS, responder, retoDe } from '../src/logic/repaso.ts';
import { cuantasCaben, EXTRA_SEG, META_SEG, nuevoRitmo, RITMO_INICIAL } from '../src/logic/ritmo.ts';
import { GENTE } from './simular.mjs';

/** Las ganas empiezan en 1 y la persona se va cuando llegan a 0. */
export const PESOS = { cansa: 0.045, igual: 0.06, salidaSinMeta: 0.3, salidaConMeta: 0.1, repetida: 0.08, trabada: 0.12, facil: 0.05, premio: 0.12, ...JSON.parse(process.env.PESOS ?? '{}') };
const LIBRE = 40, sig = (x) => 1 / (1 + Math.exp(-x)), med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)] ?? 0;

export function vivir(g, k, modo, semilla = 0, DIAS = 30) {
  const r = conSemilla(300 + k * 41 + semilla * 1009), dado = conSemilla(70 + k), saber = {}, rec = {}, visto = {}, aguante = 0.85 + 0.3 * conSemilla(k + 5)();
  const hab = (m, t) => (saber[`${m}${t}`] ??= g.base + 0.5 * (r() * 2 - 1)), sin = (i) => 0.25 + 0.75 * sig(1.4 * (hab(i.m, i.t) - ((i.facil ? 0.5 : i.d) - 2) * 0.8 - 0.45));
  const sabe = (i, d) => { const x = rec[i.id]; return x ? 1 - (1 - 2 ** (-(d - x.d) / x.h)) * (1 - sin(i)) : sin(i); };
  let mem = {}, ritmo = RITMO_INICIAL, morral = SIN_MORRAL, deudas = {}, marca = SIN_MARCA, record = 0; const dias = [];
  for (let d = 0; d < DIAS; d++) {
    if (d && dado() >= g.va) continue;
    let ganas = aguante, seg = 0, enEsto = 0, fuera = false; const por = {}, premios = {}, s = { rep: 0, preg: 0, quieto: 0, maxQuieto: 0, cinco: null, juegos: 0 };
    const baja = (x, c) => { ganas -= x; por[c] = (por[c] ?? 0) + x; if (ganas <= 0) fuera = true; };
    // Cada premio del mismo tipo emociona un poco menos en la misma sentada.
    const premio = (c) => { premios[c] = (premios[c] ?? 0) + 1; ganas = Math.min(aguante, ganas + PESOS.premio * 0.75 ** (premios[c] - 1)); s.quieto = 0; };
    const pasa = (x) => { seg += x; enEsto += x; s.quieto += x; s.maxQuieto = Math.max(s.maxQuieto, s.quieto); baja((x / 60) * PESOS.cansa, 'cansancio'); if (enEsto > 240) baja((x / 60) * PESOS.igual, 'siempre lo mismo'); if (seg > LIBRE * 60) fuera = true; };
    const cambio = (meta) => { enEsto = 0; baja(meta ? PESOS.salidaConMeta : PESOS.salidaSinMeta, meta ? 'pausa entre juegos' : 'nada nuevo que hacer'); };
    let malas = 0, buenas = 0;
    const toca = (bien) => { malas = bien ? 0 : malas + 1; buenas = bien ? buenas + 1 : 0; if (malas === 4) { baja(PESOS.trabada, 'se traba'); malas = 0; } if (buenas === 14) { baja(PESOS.facil, 'demasiado fácil'); buenas = 0; } };
    const una = (id, ayuda = false, corta = false) => {
      const i = POR_ID.get(id), v = abrir(id, d * 31 + k), pal = `${v.q} ${v.op.join(' ')} ${ayuda ? '' : (v.l ?? '')}`.split(/\s+/).length, bien = r() < (ayuda ? 0.93 : sabe(i, d));
      pasa((pal / g.ppm) * 60 * (ayuda ? 0.5 : 1) + (corta ? 1.5 : 4) + (i.calc ? i.d * 12 : i.d * 1.5) * (ayuda ? 0.5 : 1) + (bien ? 2 : 3 + (corta ? 0 : (v.x.split(' ').length / g.ppm) * 60)));
      s.preg++; if (!ayuda) { if (visto[id] !== undefined && d - visto[id] < 14 && !i.calc && !(mem[id] && mem[id].v <= d)) { s.rep++; baja(PESOS.repetida, 'preguntas repetidas'); } visto[id] = d; toca(bien); }
      const x = rec[id], salto = x ? d - x.d : 0; rec[id] = { d, h: !x ? (bien ? 4 : 2) : ayuda || !salto ? x.h : bien ? x.h * (1 + 1.4 * Math.min(1, salto / x.h)) : Math.max(1.5, x.h * 0.6) };
      if (!ayuda && !corta) { mem = responder(mem, id, bien, d); saber[`${i.m}${i.t}`] += 0.03; if (!bien && modo === 'ahora') deudas = deber(deudas, id); }
      return bien;
    };
    const subida = (largo, ids = armar(mem, g.mats, d, r, cuantasCaben(ritmo, largo))) => {
      const a = seg, f = []; let h = 0, bien = 0, van = 0; const vuelve = () => { for (; h < f.length && !fuera; h++) { let n = 0; while (!una(f[h], true) && n++ < 3); } };
      for (let n = 0; n < ids.length && !fuera; n++) { if (n && n % CADA === 0) vuelve(); if (una(ids[n])) { bien++; van++; if (van === 5) premio('seguidas'); } else { van = 0; f.push(ids[n]); } } vuelve();
      if (!fuera) { ritmo = nuevoRitmo(ritmo, seg - a, ids.length); const x = recoger(morral, mem, g.mats, d); morral = x.morral; if (x.hallazgo) premio('hallazgo'); if (x.tema) premio('tema'); } return bien;
    };
    const reto = () => { let b = 0; for (const id of retoDe(d, g.mats, conSemilla)) if (!fuera) b += una(id); if (b >= 4) premio('reto'); };
    const rafaga = () => { const l = CORTAS.filter((x) => g.mats.includes(x.slice(0, 3))); let n = 0; const fin = seg + 60; while (seg < fin && !fuera) if (una(l[Math.floor(r() * l.length)], false, true)) n++; if (n > record) { if (record) premio('récord'); record = n; } };
    const neblina = () => {
      let x = nueva(salida(marca.mejor), marca.trabas), usadas = [], viva = true; s.juegos++; const antes = marca.mejor, vistas = new Set(marca.vistas);
      while (viva && !fuera) {
        const p = rapida(g.mats, nivel(x.camp), vistas, r); if (vistas.has(p.k)) { s.rep++; baja(PESOS.repetida, 'preguntas repetidas'); } vistas.add(p.k); usadas.push(p.k);
        const pal = `${p.q} ${p.ok} ${p.no.join(' ')}`.split(/\s+/).length, tarda = ((pal / g.ppm) * 60 * 0.8 + 1.2 + (p.m === 'mat' || /\d/.test(p.ok) ? p.n * 1.3 : 0.4)) * (0.8 + 0.5 * r()); let prob = 0.25 + 0.75 * sig(1.4 * (g.base + 1.1 - (p.n - 1) * 0.8)); if (x.pistas && r() < 0.35) { x = { ...x, pistas: x.pistas - 1 }; prob = 0.5 + prob / 2; }
        const bien = r() < prob; s.preg++; x = { ...x, margen: x.margen - tarda }; pasa(tarda + (bien ? 0.4 : 1.6));
        if (x.margen <= 0) { if (x.cuerdas) x = { ...x, cuerdas: x.cuerdas - 1, margen: 14 }; else { viva = false; break; } }
        toca(bien); if (!bien) { x = { ...x, seguidas: 0 }; continue; }
        const y = acertar(x, regalo(p, x.camp, ritmo, x.linterna)); x = y;
        if (y.llego) { x = acampar(x, ['linterna', 'cuerda', 'pista'][Math.floor(r() * 3)]); pasa(5); premio('campamento'); if (x.camp > marca.mejor && PRENDAS.some(([, en]) => en === x.camp)) premio('prenda'); }
      }
      marca = anotar(marca, x.camp, x.aciertos, usadas); if (marca.mejor > antes) premio('récord'); return x.camp - salida(antes);
    };
    const extra = () => subida(EXTRA_SEG);
    const plan = function* () {
      if (modo === 'antes') { yield [() => subida(META_SEG), true]; yield [reto, true]; yield [rafaga, true]; for (;;) { yield [extra, false]; yield [rafaga, record > 0]; } }
      yield [() => subida(META_SEG), true]; yield [reto, true]; yield [neblina, true];
      for (let n = 0; ; n++) { const p = pendiente(deudas, g.mats, mem, d); if (p) yield [() => { const b = subida(EXTRA_SEG, armarDesquite(p.m, p.t, mem, d, r)); if (cobrada(b)) { const { [p.k]: _, ...o } = deudas; deudas = o; if (!fuera) premio('desquite'); } }, true]; yield [neblina, true]; if (n % 2) yield [extra, true]; }
    };
    let n = 0; for (const [f, meta] of plan()) { if (n++) { if (seg >= 270 && s.cinco === null) s.cinco = ganas; cambio(meta); } if (fuera) break; f(); if (fuera) break; }
    dias.push({ d, min: seg / 60, por: Object.entries(por).sort((a, b) => b[1] - a[1])[0]?.[0], razones: por, rep: s.rep / Math.max(1, s.preg), quieto: s.maxQuieto / 60, juegos: s.juegos, camp: marca.mejor });
  }
  return { n: g.n, dias, mejor: marca.mejor };
}
export function quince(modo, vueltas = 3) {
  const filas = GENTE.map((g, k) => {
    const v = Array.from({ length: vueltas }, (_, i) => vivir(g, k, modo, i)), ds = v.flatMap((x) => x.dias), pro = (f, l = ds) => l.reduce((a, x) => a + f(x), 0) / Math.max(1, l.length), de = (a, b) => ds.filter((x) => x.d >= a && x.d < b), causa = {}; for (const x of ds) for (const [c, n] of Object.entries(x.razones)) causa[c] = (causa[c] ?? 0) + n;
    return { n: g.n, uno: pro((x) => x.min, de(0, 1)), min: med(ds.map((x) => x.min)), tarde: med(de(21, 30).map((x) => x.min)), por: Object.entries(causa).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([c]) => c), causa, rep: pro((x) => x.rep), quieto: med(ds.map((x) => x.quieto)), camp: pro((x) => x.mejor, v) };
  });
  const causas = {}; for (const f of filas) { const t = Object.values(f.causa).reduce((a, b) => a + b, 0); for (const [c, n] of Object.entries(f.causa)) causas[c] = (causas[c] ?? 0) + (100 * n) / t / filas.length; }
  const S = { S1: [], S2: [], S4: [] }; for (const f of filas) { const p = Math.min(f.min, f.tarde || f.min); if (p < 15) S.S1.push(`${f.n}: ${p.toFixed(1)} min`); if (f.rep > 0.05) S.S2.push(`${f.n}: ${(100 * f.rep).toFixed(0)} % repetidas`); if (f.quieto > 5) S.S4.push(`${f.n}: ${f.quieto.toFixed(1)} min sin nada nuevo`); }
  return { filas, S, causas, resumen: { uno: med(filas.map((f) => f.uno)), min: med(filas.map((f) => f.min)), tarde: med(filas.map((f) => f.tarde)), quince: filas.filter((f) => Math.min(f.min, f.tarde || f.min) >= 15).length, rep: filas.reduce((a, f) => a + f.rep, 0) / filas.length, quieto: med(filas.map((f) => f.quieto)) } };
}
if (process.argv[1]?.endsWith('quince.mjs')) {
  const x = quince(process.argv[2] === 'antes' ? 'antes' : 'ahora', Number(process.env.VUELTAS ?? 3));
  if (process.argv.includes('--json')) console.log(JSON.stringify(x));
  else { console.log('persona | día 1 | normal | semana 4 | repetidas | sin nada nuevo | campamento | por qué se va'); for (const f of x.filas) console.log(`${f.n.padEnd(12)}| ${f.uno.toFixed(1)} | ${f.min.toFixed(1)} | ${f.tarde.toFixed(1)} | ${(100 * f.rep).toFixed(0)}% | ${f.quieto.toFixed(1)} | ${f.camp.toFixed(0)} | ${f.por.join(', ')}`); console.log(JSON.stringify(x.resumen), JSON.stringify(x.causas, (k, v) => (typeof v === 'number' ? Math.round(v) : v)), x.S.S1.length, x.S.S2.length, x.S.S4.length); }
}
