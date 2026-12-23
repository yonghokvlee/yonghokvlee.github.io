// 24 personas virtuales usan 60 días la lógica REAL de la app (qué preguntas salen, cuándo se repasan, la racha).
// OJO: cómo aprende y olvida cada persona es un SUPUESTO. Sirve para encontrar causas y ordenar mejoras, no para predecir aprobados ni usuarios.
// Uso: node scripts/simular.mjs [--json]
import { abrir, ITEMS, POR_ID } from '../src/data/banco.ts';
import { MATERIAS } from '../src/data/materias.ts';
import { conSemilla } from '../src/logic/azar.ts';
import { anotarCorte, tocaCorte } from '../src/logic/cortes.ts';
import { cuantasCaben, nuevoRitmo, RITMO_INICIAL } from '../src/logic/ritmo.ts';
import { marcarDia, SIN_RACHA } from '../src/logic/dias.ts';
import { altura, armar, dominio, POR_SUBIDA, responder } from '../src/logic/repaso.ts';

// Reparto según datos: aspirantes 2024 (n = 407): 65.6 % mujeres, 50.1 % privado, 46.9 % público, 3 % cooperativa, edades 15-52 con más gente de 19-22.
// base: qué tanto sabe (−1 flojo, 1 fuerte). va: chance de tener un rato cualquier día. min: minutos que tiene. ppm: palabras por minuto. SUPUESTOS.
const P = (n, edad, sexo, de, mats, base, va, min, ppm, nota) => ({ n, edad, sexo, de, mats, base, va, min, ppm, nota });
const T5 = ['len', 'mat', 'bio', 'qui', 'fis'];
export const GENTE = [
  P('Andrea', 18, 'M', 'público, Mixco', ['len', 'fis', 'qui', 'mat'], 0.2, 0.85, 8, 200, 'Medicina, segunda oportunidad'), P('Josué', 19, 'H', 'privado, Zona 18', ['len', 'fis'], 0, 0.7, 6, 180, 'Ingeniería, trabaja medio tiempo'),
  P('María José', 17, 'M', 'privado, Xela', T5, 0.5, 0.9, 10, 220, 'Farmacia, muy aplicada'), P('Kevin', 20, 'H', 'público, Villa Nueva', ['len'], -0.6, 0.5, 5, 140, 'Derecho, estudia en la camioneta'),
  P('Lesly', 18, 'M', 'público, Jutiapa', ['len', 'bio'], -0.3, 0.65, 6, 160, 'Enfermería, datos prepago'), P('Diego', 18, 'H', 'privado, Antigua', ['len', 'mat'], 0.4, 0.6, 5, 200, 'Arquitectura, se aburre rápido'),
  P('Ixchel', 19, 'M', 'público, Sololá', ['len'], -0.2, 0.75, 7, 140, 'Trabajo Social, el kaqchikel es su primera lengua'), P('Sofía', 21, 'M', 'privado, Zona 11', ['len', 'bio', 'mat'], 0.1, 0.6, 6, 190, 'Psicología, tercera vez'),
  P('Brandon', 19, 'H', 'público, Escuintla', ['mat'], -0.7, 0.5, 5, 150, 'Económicas, le tiene miedo a mate'), P('Gabriela', 22, 'M', 'privado, Mixco', ['mat'], -0.1, 0.7, 5, 200, 'Económicas, trabaja de día'),
  P('Marvin', 27, 'H', 'público, Cobán', ['len'], 0, 0.55, 5, 170, 'Derecho, tiene un hijo'), P('Ana Lucía', 18, 'M', 'privado, Zona 15', ['len', 'fis', 'qui', 'mat'], 0.7, 0.85, 12, 230, 'Medicina, va a academia'),
  P('Yesenia', 20, 'M', 'público, Huehuetenango', ['len', 'mat'], -0.5, 0.6, 5, 140, 'Profesorado, teléfono viejo'), P('Luis Pedro', 17, 'H', 'privado, Zona 10', ['len', 'fis'], 0.6, 0.55, 5, 220, 'Ingeniería, juega mucho en el teléfono'),
  P('Rosa', 34, 'M', 'público, Chimaltenango', ['len'], -0.4, 0.65, 6, 130, 'Humanidades, regresa a estudiar'), P('Daniela', 19, 'M', 'privado, Villa Nueva', T5, 0, 0.75, 8, 190, 'Odontología, abrumada por cinco pruebas'),
  P('Carlos', 23, 'H', 'cooperativa, Retalhuleu', ['len'], -0.3, 0.5, 5, 150, 'Agronomía, sin internet en casa'), P('Paola', 18, 'M', 'privado, Zona 7', ['len', 'mat'], 0.2, 0.7, 6, 200, 'Comunicación, comparte todo'),
  P('Heidy', 20, 'M', 'público, Totonicapán', ['len', 'bio'], -0.1, 0.8, 7, 150, 'Enfermería, estudia de noche'), P('Mynor', 41, 'H', 'público, Zona 6', ['len'], -0.5, 0.45, 5, 130, 'Derecho, usa letra grande'),
  P('Valeria', 17, 'M', 'privado, Zona 14', ['len', 'mat', 'qui', 'fis', 'bio'], 0.4, 0.65, 7, 210, 'Veterinaria, quiere ver avance'), P('Fernanda', 19, 'M', 'público, Puerto Barrios', ['len'], 0.1, 0.7, 5, 180, 'Historia, le gusta competir'),
  P('Estuardo', 18, 'H', 'privado, Zacapa', ['len', 'fis'], -0.2, 0.6, 5, 170, 'Física, se frustra si falla'), P('Claudia', 25, 'M', 'privado, Zona 1', ['len', 'mat'], 0, 0.55, 5, 190, 'Zootecnia, trabaja turnos'),
];
// Supuestos que se pueden mover para ver si las conclusiones aguantan: olvido (cuánto dura lo aprendido), aprende, ganas (abrir la app) y lento (tiempo por pregunta).
const S = { olvido: 1, aprende: 1, ganas: 1, lento: 1, ...JSON.parse(process.env.SUPUESTOS ?? '{}') };
const PAUSA = Number(process.env.PAUSA ?? 0), NOTA = Number(process.env.NOTA ?? 30), DIAS = Number(process.env.DIAS ?? 60), sig = (x) => 1 / (1 + Math.exp(-x)), med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)] ?? 0;

function vivir(g, k, modo, ds0) {
  const ds = ds0 + Number(process.env.SEMILLA ?? 0);
  const r = conSemilla(1000 + k * 97 + ds * 7), azar = conSemilla(5000 + k * 31 + ds), saber = {}, rec = {};
  const hab = (m, t) => (saber[`${m}${t}`] ??= g.base + 0.5 * (r() * 2 - 1));
  for (const m of g.mats) MATERIAS[m].temas.forEach((_, t) => hab(m, t));
  const sin = (i) => 0.25 + 0.75 * sig(1.4 * (hab(i.m, i.t) - (i.d - 2) * 0.8 - 0.45));
  const sabe = (i, d) => { const x = rec[i.id]; return x ? 1 - (1 - 2 ** (-(d - x.d) / (x.h * S.olvido))) * (1 - sin(i)) : sin(i); };
  let ritmo = RITMO_INICIAL, mem = {}, ra = SIN_RACHA; const s = { porDia: [], min: [], bien: 0, vistas: 0, antes: 0, vacias: 0, aja: false, temas14: 0, dias: 0, metros: [], alto7: 0, nota0: 0, nota30: 0, falta: 0, rachaMax: 0, seguidas: 0, largos: 0, duros: 0, tropiezos: 0, cortes: 0, conCorte: 0 };
  // Nota esperada en un examen con los pesos de la guía, sobre todo el banco (visto o no).
  const nota = (d) => 100 * g.mats.reduce((a, m) => { const { pesos } = MATERIAS[m], tot = pesos.reduce((x, y) => x + y, 0); return a + pesos.reduce((x, p, t) => { const l = ITEMS.filter((i) => i.m === m && i.t === t); return x + (p / tot) * l.reduce((y, i) => y + sabe(i, d), 0) / l.length; }, 0) / g.mats.length; }, 0);
  s.nota0 = nota(0);
  const dado = conSemilla(9000 + k);
  for (let d = 0; d < DIAS; d++) {
    const abre = dado() < Math.min(0.97, g.va * S.ganas) || d === 0; if (d === NOTA) s.nota30 = nota(NOTA); if (d === 14) s.temas14 = g.mats.flatMap((m) => MATERIAS[m].temas.map((_, t) => ITEMS.some((i) => i.m === m && i.t === t && mem[i.id]))).filter((x) => !x).length;
    if (!abre || (PAUSA && d >= PAUSA && d < PAUSA + 14)) continue; // PAUSA=20 imita dos semanas sin abrir la app
    const pool = ITEMS.filter((i) => g.mats.includes(i.m)), ids = modo === 'azar' ? Array.from({ length: cuantasCaben(ritmo) }, () => pool[Math.floor(azar() * pool.length)].id) : armar(mem, g.mats, d, azar, cuantasCaben(ritmo));
    s.antes += ids.filter((i) => mem[i] && mem[i].v > d).length; if (!ids.some((i) => !mem[i] || mem[i].v <= d)) s.vacias++;
    let seg = 0; const fallas = []; let seguidas = 0, peorHoy = 0;
    const antesM = g.mats.reduce((a, m) => a + altura(mem, m), 0);
    const una = (id, repite) => {
      const i = POR_ID.get(id), v = abrir(id, d * 31 + k), pal = (v.q + ' ' + v.op.join(' ') + ' ' + (v.l && !repite ? v.l : '')).split(/\s+/).length;
      const bien = r() < (repite ? 0.93 : sabe(i, d));
      seg += S.lento * ((pal / g.ppm) * 60 * (repite ? 0.5 : 1) + (repite ? 2 : 4) + (i.calc ? i.d * (repite ? 6 : 12) : i.d * 1.5) + (bien ? 2 : 3 + (v.x.split(' ').length / g.ppm) * 60));
      const x = rec[id], salto = x ? d - x.d : 0;
      rec[id] = { d, h: !x ? (bien ? 4 : 2) : repite || !salto ? x.h : bien ? x.h * (1 + 1.4 * Math.min(1, salto / x.h)) : Math.max(1.5, x.h * 0.6) };
      if (!repite) { saber[`${i.m}${i.t}`] += 0.03 * S.aprende; s.vistas++; if (bien) s.bien++; mem = responder(mem, id, bien, d); seguidas = bien ? 0 : seguidas + 1; s.seguidas = Math.max(s.seguidas, seguidas); peorHoy = Math.max(peorHoy, seguidas); if (!bien) fallas.push(id); }
      else if (bien && d === 0) s.aja = true;
      return bien;
    };
    ids.forEach((i) => una(i, false)); for (const f of fallas) { let n = 0; while (!una(f, true) && n++ < 3); }
    ritmo = nuevoRitmo(ritmo, seg, ids.length); s.min.push(seg / 60); s.dias++; s.porDia.push([d, 1 - fallas.length / ids.length]); if (seg / 60 > g.min) s.largos++; if (fallas.length > ids.length / 2) s.duros++; if (peorHoy >= 4) s.tropiezos++;
    // Anuncios con la regla real: al salir de la subida y, algunos días, de una ráfaga dos minutos después.
    { let c = { dia: -1, n: 0, hora: 0 }, t = 0; for (const espera of [0, ...(r() < 0.35 ? [4] : [])]) { t += espera * 60000; if (tocaCorte(c, d, t, s.dias)) { c = anotarCorte(c, d, t); s.cortes++; } } if (c.n) s.conCorte++; } ra = marcarDia(ra, d + 1); s.rachaMax = ra.mejor; s.metros.push(g.mats.reduce((a, m) => a + altura(mem, m), 0) - antesM);
    if (d <= 7) s.alto7 = Math.max(...g.mats.map((m) => altura(mem, m) / MATERIAS[m].metros));
  }
  s.quedan = armar(mem, g.mats, DIAS, azar).filter((i) => !mem[i] || mem[i].v <= DIAS).length;
  s.final = g.mats.map((m) => altura(mem, m) / MATERIAS[m].metros); void dominio;
  return s;
}
const lim = (x) => Math.max(0, Math.min(1, x));
export function simular(vueltas = 5) {
  const filas = GENTE.map((g, k) => {
    const v = Array.from({ length: vueltas }, (_, i) => vivir(g, k, 'app', i)), z = Array.from({ length: vueltas }, (_, i) => vivir(g, k, 'azar', i)), pro = (f, l = v) => l.reduce((a, x) => a + f(x), 0) / l.length;
    const prom = (l) => l.reduce((a, y) => a + y[1], 0) / Math.max(1, l.length), f = { n: g.n, antesP: pro((x) => prom(x.porDia.filter(([d]) => d < PAUSA).slice(-3))), despuesP: pro((x) => prom(x.porDia.filter(([d]) => d >= PAUSA).slice(0, 3))), nota: g.nota, min: pro((x) => med(x.min)), max: pro((x) => Math.max(...x.min)), acierto: pro((x) => x.bien / x.vistas), antes: pro((x) => x.antes), vacias: pro((x) => x.vacias), quedan: pro((x) => x.quedan), aja: pro((x) => +x.aja), falta14: pro((x) => x.temas14), dias: pro((x) => x.dias), racha: pro((x) => x.rachaMax), n0: pro((x) => x.nota0), n30: pro((x) => x.nota30), azar30: pro((x) => x.nota30, z), alto7: pro((x) => x.alto7), sinMetros: pro((x) => x.metros.filter((m) => m <= 0).length / x.metros.length), final: pro((x) => Math.min(...x.final)), largos: pro((x) => x.largos / x.dias), duros: pro((x) => x.duros / x.dias), tropiezos: pro((x) => x.tropiezos / x.dias), cortes: pro((x) => x.cortes / x.dias), limite: g.min };
    // Qué tan contenta queda cada persona, de 0 a 100, con cosas medidas (20 puntos cada una).
    f.puntos = { tiempo: 20 * lim(1 - Math.max(0, f.min - g.min) / 3), novedad: 20 * lim(1 - f.antes / (f.dias * POR_SUBIDA) * 4) , reto: 20 * lim(1 - Math.max(0, 0.62 - f.acierto, f.acierto - 0.88) / 0.2), avance: 20 * lim(1 - f.sinMetros * 2), aprende: 20 * lim((f.n30 - f.n0) / 12) };
    f.total = Object.values(f.puntos).reduce((a, b) => a + b, 0);
    return f;
  });
  const f = { B1: [], B2: [], B3: [], C1: [], C2: [], C3: [] }, pro = (k) => filas.reduce((a, x) => a + x[k], 0) / filas.length;
  const mm = med(filas.map((x) => x.min)); if (mm < 3 || mm > 6) f.B1.push(`mediana ${mm.toFixed(1)} min`); for (const x of filas) if (x.min > 8) f.B1.push(`${x.n}: ${x.min.toFixed(1)} min`);
  for (const x of filas) { if (x.antes > 0) f.B2.push(`${x.n}: ${x.antes.toFixed(0)} repetidas antes de tiempo`); if (x.quedan < POR_SUBIDA) f.B2.push(`${x.n}: al día ${DIAS} le quedan ${x.quedan.toFixed(1)} de ${POR_SUBIDA}`); if (x.acierto < 0.55 || x.acierto > 0.9) f.B3.push(`${x.n}: acierta ${(100 * x.acierto).toFixed(0)} %`); if (x.falta14 > 0) f.C2.push(`${x.n}: ${x.falta14.toFixed(1)} temas sin ver a los 14 días`); }
  const gana = filas.filter((x) => x.n30 > x.azar30).length; if (gana < 20 || pro('n30') <= pro('azar30')) f.C1.push(`gana en ${gana} de 24`); const aj = filas.filter((x) => x.aja >= 0.5).length; if (aj < 20) f.C3.push(`${aj} de 24 lo viven el primer día`);
  return { f, filas, resumen: { contentos: pro('total'), min: mm, acierto: pro('acierto'), n0: pro('n0'), n30: pro('n30'), azar30: pro('azar30'), gana, aja: aj, antes: pro('antes'), quedan: pro('quedan'), largos: pro('largos'), duros: pro('duros'), tropiezos: pro('tropiezos'), sinMetros: pro('sinMetros'), cortes: pro('cortes') } };
}
if (process.argv[1].endsWith('simular.mjs')) {
  const x = simular();
  if (process.argv.includes('--json')) console.log(JSON.stringify(x));
  else {
    console.log('persona | min | acierto | adelantadas | quedan d60 | temas sin ver d14 | nota 0→30 (al azar) | sin metros | días largos | días duros | 4 fallas seguidas | contenta: tiempo novedad reto avance aprende');
    for (const a of x.filas) console.log(`${a.n.padEnd(11)}| ${a.min.toFixed(1)} | ${(100 * a.acierto).toFixed(0)}% | ${a.antes.toFixed(0)} | ${a.quedan.toFixed(1)} | ${a.falta14.toFixed(1)} | ${a.n0.toFixed(0)}→${a.n30.toFixed(0)} (${a.azar30.toFixed(0)}) | ${(100 * a.sinMetros).toFixed(0)}% | ${(100 * a.largos).toFixed(0)}% | ${(100 * a.duros).toFixed(0)}% | ${(100 * a.tropiezos).toFixed(0)}% | ${a.total.toFixed(0)}: ${Object.values(a.puntos).map((y) => y.toFixed(0)).join(' ')}`);
    if (PAUSA) for (const a of x.filas) console.log(`${a.n}: antes de la pausa ${(100 * a.antesP).toFixed(0)}%, al volver ${(100 * a.despuesP).toFixed(0)}%`);
    console.log(JSON.stringify(x.resumen, (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v))); for (const [k, v] of Object.entries(x.f)) console.log(k, v.length ? `NO: ${v.slice(0, 6).join('; ')}${v.length > 6 ? ` … (${v.length})` : ''}` : 'sí');
  }
}
