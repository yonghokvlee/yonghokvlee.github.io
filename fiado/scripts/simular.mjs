// 32 tenderos inventados usan el lector y las cuentas reales de la app durante 30 días.
// No son personas reales: sirve para encontrar fallas, no para probar que la app gustará.
// Uso: node scripts/simular.mjs [semilla] [--fallas]
import { norm } from '../www/js/parse.js';
import { oir } from '../www/js/mostrador.js';
// Igual que la app: si está segura apunta sin preguntar; un parecido se enseña antes de apuntar
let solo = 0, soloMal = [], hablados = 0;
const mejor = (V, C) => { const r = { ...oir(V, C, 'es')[0], texto: V[0] }; r.solo = r.seguro && !!r.centavos; if (r.parecido) { r.opciones = [r.cliente]; r.cliente = null; } return r; };
import * as K from '../www/js/core.js';
const semilla = +(process.argv[2] || 1), verFallas = process.argv.includes('--fallas');
let x = semilla * 2654435761 >>> 0; const R = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
const de = a => a[Math.floor(R() * a.length)];
// [nombre, edad, clientes, fiados/día, usa voz, ruido (prob. de que una palabra se oiga mal), seg/tecla, miedo a perder datos, privacidad]
const P = [['Rosa, zona 18', 52, 45, 9, .8, .03, .55, .9, .9], ['Chepe, Mixco', 61, 30, 6, .9, .05, .8, .7, .8], ['Lucky, Villa Nueva', 34, 60, 12, .6, .06, .3, .5, .6], ['Wendy, Xela', 27, 35, 7, .3, .03, .22, .4, .5], ['Tomasa, Sololá', 48, 25, 5, .7, .10, .75, .8, .7],
['Mynor, Escuintla', 39, 50, 10, .5, .07, .35, .5, .7], ['Vilma, Jalapa', 57, 40, 8, .8, .04, .65, .9, .8], ['Byron, Petén', 31, 28, 6, .4, .05, .28, .4, .4], ['Elsa, Cobán', 66, 22, 4, .9, .06, 1, .9, .9], ['Dina, Zacapa', 44, 38, 8, .6, .04, .4, .6, .6],
['Kim, zona 11', 50, 20, 4, .2, .12, .4, .8, .5], ['Otto, Huehue', 42, 55, 11, .6, .06, .4, .6, .6], ['Marta, Chimal', 36, 33, 7, .7, .04, .35, .6, .6], ['Selvin, Izabal', 29, 26, 5, .5, .08, .25, .3, .4], ['Aura, Antigua', 59, 48, 9, .7, .03, .6, .8, .7],
['Nery, San Marcos', 47, 31, 6, .6, .07, .5, .6, .6], ['Heidy, Amatitlán', 25, 42, 9, .3, .05, .2, .3, .5], ['Julio, Quiché', 54, 24, 5, .8, .09, .7, .7, .8], ['Sandra, Retalhuleu', 40, 52, 10, .6, .05, .38, .7, .7], ['Lety, Chiquimula', 63, 29, 6, .8, .04, .85, .9, .8],
['Petrona, Nebaj', 58, 18, 4, .9, .14, 1.1, .9, .9], ['Domingo, Carchá', 45, 34, 7, .8, .15, .7, .7, .8], ['Yoli, Mercado Terminal', 38, 90, 20, .7, .16, .35, .6, .9], ['Edwin, Boca del Monte', 22, 40, 9, .2, .05, .18, .2, .3], ['Consuelo, Tecpán', 70, 16, 3, .95, .08, 1.3, 1, .9], ['Mario, Puerto San José', 51, 65, 14, .7, .12, .55, .7, .7],
['Karin, San Cristóbal', 30, 25, 5, .3, .03, .2, .4, .6], ['Sik, Chimaltenango', 55, 22, 5, .3, .18, .5, .8, .5], ['Delmy, Jutiapa', 41, 48, 10, .6, .06, .45, .6, .7], ['Rudy, Sanarate', 35, 30, 6, .5, .05, .3, .5, .5], ['Ofelia, Totonicapán', 62, 27, 6, .85, .11, .9, .9, .9], ['Jackie, Petapa', 28, 70, 16, .5, .07, .22, .4, .6]];
const F = 'Marta Carmen Rosa Ana María Lucía Vilma Sandra Wendy Heidy Aura Elsa Gloria Irma Blanca Mirna Yesenia Karla Ingrid Floridalma Candelaria Juana Petrona Telma Dora Zoila Olga Silvia Brenda Mayra'.split(' '), H = 'José Juan Carlos Luis Mynor Byron Otto Selvin Nery Julio Mario Víctor Edgar Hugo Rolando Chepe Beto Neto Paco Kevin Brandon Elmer Wilson Erick Fredy Rigoberto Tomás Cristian Danilo Marvin'.split(' '), A = 'López García Pérez Hernández Morales Méndez Cux Tzoc Chávez Ramírez Castillo Ajú Xicay Barrios De León Coc Choc Juárez Cifuentes Sical'.replace('De León', 'De_León').split(' ').map(s => s.replace('_', ' ')), L = ['del taller', 'de la esquina', 'de la panadería', 'del bus', 'del callejón', 'de la iglesia', 'del segundo nivel'];
const CON = [['dos aguas', 1000], ['un pan', 500], ['cinco panes', 500], ['una libra de frijol', 900], ['un cartón de huevos', 3800], ['media libra de queso', 1400], ['tres cervezas', 3600], ['recarga', 1000], ['una recarga de diez', 1000], ['dos gaseosas', 1400], ['un cuarto de crema', 700], ['jabón', 650], ['una bolsa de detergente', 1250], ['cuatro huevos', 600], ['tortillas', 500], ['un litro de aceite', 2200], ['dos libras de azúcar', 1050], ['chicharrones', 800], ['una pastilla', 250], ['alka seltzer', 300], ['un rollo de papel', 450], ['champurradas', 400], ['dos tostadas', 200], ['un doblador', 700], ['escoba', 2500], ['tres topoyiyos', 300], ['un ciento de tortillas', 2500], ['leña', 3000], ['cubeta de huevos', 9500], ['', 5000], ['', 2000], ['lo del almuerzo', 2500], ['pañales', 1800], ['unas chucherías', 600], ['un tiempo de comida', 2500]];
const U = ['cero', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'], D = { 3: 'treinta', 4: 'cuarenta', 5: 'cincuenta', 6: 'sesenta', 7: 'setenta', 8: 'ochenta', 9: 'noventa' };
const pal = n => n < 30 ? U[n] : n < 100 ? D[Math.floor(n / 10)] + (n % 10 ? ' y ' + U[n % 10] : '') : n === 100 ? 'cien' : n < 200 ? 'ciento ' + pal(n - 100) : n < 1000 ? ['', '', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'][Math.floor(n / 100)] + (n % 100 ? ' ' + pal(n % 100) : '') : (n < 2000 ? 'mil' : pal(Math.floor(n / 1000)) + ' mil') + (n % 1000 ? ' ' + pal(n % 1000) : '');
function decirMonto(c, voz) { const q = Math.floor(c / 100), r = c % 100; if (!voz) return de([`${c / 100}`, `Q${c / 100}`]); const base = R() < .55 ? pal(q) : String(q); if (r) return R() < .5 && base === String(q) ? `${(c / 100).toFixed(2)}` : `${base} ${de(['con', ''])} ${r}`.replace('  ', ' ').replace(/ 50$/, base === String(q) ? ' 50' : ' cincuenta'); return base + (R() < .65 ? ' quetzales' : ''); }
function cliente(ya) { for (; ;) { const f = R() < .6, n = de(f ? F : H), k = R(); const s = k < .4 ? `${f ? de(['Doña', 'Seño', 'Doña']) : 'Don'} ${n}` : k < .72 ? `${n} ${de(A)}` : k < .86 ? n : `${n} ${f ? 'la' : 'el'} ${de(L)}`; if (!ya.some(c => norm(c.nombre) === norm(s))) return { id: 'c' + ya.length, nombre: s, tel: '55551234', paga: de(['quincena', 'quincena', 'quincena', 'semana', 'mes', 'nose']) }; } }
const ruido = (s, p) => s.split(' ').map(w => { if (R() > p || w.length < 4 || /\d/.test(w)) return w; const i = 1 + Math.floor(R() * (w.length - 1)); return R() < .5 ? w.slice(0, i) + w.slice(i + 1) : w.slice(0, i) + de([...'aeioulnrs']) + w.slice(i + 1); }).join(' ');
function frase(n, c, m, tipo, voz) {
  const q = decirMonto(m, voz);
  if (tipo === 'pago') return de([`${n} pagó ${q}`, `pagó ${n} ${q}`, `${n} abonó ${q}`, `${n} me dio ${q}`, `${n} abono ${q}`, `me pagó ${n} ${q}`, `${n} vino a pagar ${q}`, `abono de ${n} de ${q}`]);
  if (!voz) return `${n} ${c} ${q}`.replace(/\s+/g, ' ');
  return de([`${n} ${c} ${q}`, `${n} ${c} ${q}`, `${n} ${c} ${q}`, `apúntele a ${n} ${c} ${q}`, `${n} ${q} de ${c || 'fiado'}`, `${n} lleva ${c} son ${q}`, `${n} se llevó ${c} por ${q}`, `${n} debe ${q} de ${c || 'fiado'}`, `fíele ${q} a ${n}`, `${n} ${c} total ${q}`]).replace(/\s+/g, ' ');
}
const tot = []; const fallas = {};
for (const [nom, edad, nc, dia, voz, ru, tecla, miedo, priv] of P) {
  const real = []; for (let i = 0; i < nc; i++) real.push(cliente(real));
  const db = { ...K.nuevo(), tienda: 'T', clientes: [], movs: [] }, mapa = new Map();
  let n = 0, bien = 0, malCliente = 0, malMonto = 0, tApp = 0, tCua = 0, preg = 0, t0 = new Date(2026, 11, 1).getTime(), cobrables = 0, vistos = 0;
  const rec = []; let sinNota = 0; const toque = .9 + (edad > 50 ? .5 : 0), mirar = 1.2 + (edad > 50 ? .6 : 0);
  for (let d = 0; d < 30; d++) {
    for (let j = 0; j < dia; j++) {
      const c = real[Math.floor(R() ** 1.4 * nc)], deuda = db.movs.length && mapa.has(c.id) ? K.saldo(db, mapa.get(c.id)) : 0, pago = deuda > 2000 && R() < .3;
      const [con, base] = de(CON), m = pago ? Math.min(deuda, de([1000, 2000, 5000, 10000])) : base * (con ? 1 : de([1, 2, 5])) + (R() < .15 && base < 3000 ? 50 : 0), tipo = pago ? 'pago' : 'fio', v = R() < voz;
      // Sin voz y cliente conocido: buscarlo en la lista (o 3 letras), marcar la cantidad, tocar qué llevó y Fió.
      if (!v && mapa.has(c.id)) { const cerca = rec.indexOf(c.id) >= 0 && rec.indexOf(c.id) < 5, F = {}; for (const q of db.movs.slice(-400)) if (q.nota) F[q.nota] = (F[q.nota] || 0) + (q.cid === mapa.get(c.id) ? 20 : 1); const ficha = con && Object.keys(F).sort((a, b) => F[b] - F[a]).slice(0, 6).includes(con); if (con && !ficha && !pago) sinNota++; const dig = String(m / 100).length; tApp += (cerca ? mirar + toque : toque + 3 * tecla + mirar + toque) + mirar + dig * .55 * toque + (ficha ? toque : 0) + toque; bien++; n++; tCua += 3 + nc * .07 + (c.nombre.length * .25 + con.length + 5) * .28; db.movs.push({ id: '' + n, cid: mapa.get(c.id), tipo, c: m, nota: ficha ? con : '', t: t0 + d * K.DIA + 9 * 36e5 + j * 6e4 }); if (rec.includes(c.id)) rec.splice(rec.indexOf(c.id), 1); rec.unshift(c.id); continue; }
      let f = frase(c.nombre, con, m, tipo, v); if (v && R() < .5) f = f.toLowerCase();
      const alt = v ? [ruido(f, ru), ruido(f, ru), ruido(f, ru)] : [R() < .5 ? f.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase() : f];
      const r = mejor(alt, db.clientes), idr = mapa.get(c.id);
      let tm = v ? toque + 1 + f.length * .065 + 1 + mirar + toque : toque + f.length * tecla + toque + mirar + toque;
      let cual = r.cliente?.id, pregunto = r.opciones.length > 0; if (pregunto) { preg++; tm += mirar + toque; cual = r.opciones.some(o => o.id === idr) ? idr : undefined; if (cual) { tm -= mirar + toque; const k = db.clientes.find(o => o.id === cual), a = norm(r.nombre); if (a && a !== norm(k.nombre)) { for (const o of db.clientes) if (o.alias) o.alias = o.alias.filter(z => z !== a); (k.alias ??= []).push(a); } } }
      const okCli = idr ? cual === idr : !cual && norm(r.nombre) === norm(c.nombre), okMon = r.centavos === m && r.tipo === tipo;
      hablados++; if (r.solo) { solo++; tm -= mirar + toque; if (!okCli || !okMon) soloMal.push(`${r.texto} => ${r.nombre} ${r.centavos} ${r.tipo} (era ${c.nombre} ${m} ${tipo})`); }
      // Lo peor: cuenta de otra persona ya existente, sin preguntar
      const silencio = !okCli && cual && cual !== idr;
      if (!okCli || !okMon) { tm += mirar + 4 * toque + (okCli ? 0 : 6 * tecla); const k = silencio ? 'otra persona' : !okCli ? 'nombre' : r.tipo !== tipo ? 'tipo' : 'cantidad'; (fallas[k] ??= []).push(`${r.texto} => ${r.nombre}|${r.concepto}|${r.centavos}|${r.tipo} (era ${c.nombre} ${m} ${tipo})`); }
      if (silencio) malCliente++; if (!okMon) malMonto++;
      n++; if (okCli && okMon) bien++;
      tApp += tm; tCua += 3 + nc * .07 + (c.nombre.length * .25 + con.length + 5) * .28;
      if (!mapa.has(c.id)) { const k = { ...c, id: 'k' + c.id }; db.clientes.push(k); mapa.set(c.id, k.id); }
      if (rec.includes(c.id)) rec.splice(rec.indexOf(c.id), 1); rec.unshift(c.id);
      db.movs.push({ id: '' + n, cid: mapa.get(c.id), tipo, c: m, nota: con, t: t0 + d * K.DIA + 9 * 36e5 + j * 6e4 });
    }
    const ah = t0 + d * K.DIA + 18 * 36e5; const T = K.tocaHoy(db, ah); vistos += T.length; T.slice(0, 5).forEach(o => { o.c.aviso = ah; });
  }
  tot.push({ nom, n, bien: bien / n, otra: malCliente / n, vel: tCua / tApp, app: tApp / n, cua: tCua / n, preg: preg / n, sinNota: sinNota / n, cobros: vistos });
}
const pr = f => tot.reduce((s, o) => s + f(o), 0) / tot.length, p1 = v => (v * 100).toFixed(1);
if (process.argv.includes('--tabla')) for (const o of tot) console.log(o.nom.padEnd(20), 'bien', p1(o.bien), 'otra', p1(o.otra), 'app', o.app.toFixed(1), 'cuaderno', o.cua.toFixed(1), 'cobros', o.cobros);
console.log(JSON.stringify({ semilla, bien: +p1(pr(o => o.bien)), otraPersona: +p1(pr(o => o.otra)), pregunta: +p1(pr(o => o.preg)), sinConcepto: +p1(pr(o => o.sinNota)), segApp: +pr(o => o.app).toFixed(1), segCuaderno: +pr(o => o.cua).toFixed(1), masRapidos: tot.filter(o => o.vel > 1).length + '/' + tot.length, solaPct: +p1(solo / hablados), solaMal: soloMal.length, peor: tot.reduce((a, b) => a.bien < b.bien ? a : b).nom }));
if (verFallas) console.log('\n## apuntó sola y mal\n  ', soloMal.slice(0, 20).join('\n   '));
if (verFallas) for (const [k, v] of Object.entries(fallas)) { console.log('\n##', k, v.length); for (let i = 0; i < 16; i++) console.log('  ', v[Math.floor(i * v.length / 16)]); }
