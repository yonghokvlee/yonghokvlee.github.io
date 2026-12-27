import { DEL_LUGAR } from '../src/lugares.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { elegir, elegirDia, espera, evaluar, finde, km, otroDia, type Contexto, aMano, DEPTOS, region } from '../src/elegir.ts';
import { calendario } from '../src/calendario.ts';
import { existsSync } from 'node:fs';
import { CENTROS, lugares, porCentro, porVenir } from '../src/agenda.ts';
import { agendaVieja, anunciosDe, desdeEdad, entreDos, errores, flojo, hoyGuate, leerAgenda, notaDe, paso, periodoEn, proxima, proximaVez, seguro, sinDatosDelDia, sinRevisar, sumar, type Evento, diasEntre } from '../src/logica.ts';
const agenda = JSON.parse(readFileSync(new URL('../datos/eventos.json', import.meta.url), 'utf8'));
const evs: Evento[] = agenda.eventos, de = (id: string) => evs.find((e) => e.id === id)!;
const ctx = (p: Partial<Contexto> = {}): Contexto => ({ edad: null, zona: null, siesta: null, gratis: false, lluvia: false, hoy: '2026-12-23', fecha: '2026-12-26', ahora: 600, ...p });
const ids = (c: Contexto) => elegir(evs, c).map((x) => x.evento.id);

test('la fecha es la de Guatemala, no la UTC', () => {
  assert.equal(hoyGuate(Date.parse('2026-12-27T05:59:00Z')), '2026-12-26');
  assert.equal(hoyGuate(Date.parse('2026-12-27T06:00:00Z')), '2026-12-27');
});
test('agenda incluida sin errores ni ids repetidos', () => {
  for (const e of evs) assert.deepEqual(errores(e), [], e.id);
  assert.equal(new Set(evs.map((e) => e.id)).size, evs.length);
});
test('"solo ese día" y "último día" solo cuando es cierto', () => {
  const r = (id: string, fecha: string) => evaluar(de(id), ctx({ fecha }))!.razones;
  assert.ok(r('cayaland-galletas-1227', '2026-12-27').includes('soloHoy'));
  assert.ok(!r('historia-nacimiento-2026', '2026-12-26').includes('soloHoy'));
  assert.ok(!r('historia-nacimiento-2026', '2026-12-27').includes('ultimo') && r('historia-nacimiento-2026', '2026-12-29').includes('ultimo'));
});
test('respeta días de la semana, cierres y fin', () => {
  assert.equal(periodoEn(de('zoo-aurora'), '2026-12-28'), undefined); // lunes
  assert.equal(periodoEn(de('zoo-aurora'), '2026-12-31'), undefined); assert.ok(periodoEn(de('zoo-aurora'), '2027-01-01'));
  assert.equal(proxima(de('zoo-aurora'), '2026-12-28'), '2026-12-29');
  assert.equal(proxima(de('cayaland-galletas-1227'), '2026-12-28'), null);
});
test('tres planes distintos, sin repetir lugar', () => {
  const r = elegir(evs, ctx()); assert.equal(r.length, 3);
  assert.equal(new Set(r.map((x) => x.evento.lugar.split(',')[0])).size, 3);
});
test('la siesta quita lo que empieza en ese rato, pero no lo que abre todo el día', () => {
  assert.equal(evaluar(de('pla-chocolateria-1226'), ctx({ siesta: '14-16' })), null);
  assert.ok(evaluar(de('museo-ninos-fin-2026'), ctx({ siesta: '13-15' })));
});
test('hoy no ofrece lo que ya empezó o está por cerrar', () => {
  assert.equal(evaluar(de('pla-chocolateria-1226'), ctx({ hoy: '2026-12-26', ahora: 16 * 60 })), null);
  assert.equal(evaluar(de('zoo-aurora'), ctx({ hoy: '2026-12-26', ahora: 15 * 60 + 30 })), null);
  assert.ok(evaluar(de('zoo-aurora'), ctx({ ahora: 15 * 60 + 30 })), 'mañana sí');
});
test('gratis exige precio 0; la edad no oculta lo que no se sabe', () => {
  assert.ok(ids(ctx({ gratis: true })).every((id) => de(id).precio === 0));
  assert.equal(evaluar({ ...de('zoo-aurora'), edad: [6, 12] }, ctx({ edad: 4 })), null);
  assert.ok(evaluar(de('zoo-aurora'), ctx({ edad: 4 })));
});
test('con lluvia no manda al aire libre si hay techo', () => assert.ok(ids(ctx({ lluvia: true })).every((id) => de(id).techo !== false)));
test('la zona acerca los planes', () => {
  assert.equal(km('Zona 1', 'Zona 1'), 0); assert.equal(km('Zona 1', 'Marte'), null);
  assert.ok(evaluar(de('miraflores-museo'), ctx({ zona: 'Zona 11' }))!.puntos > evaluar(de('miraflores-museo'), ctx({ zona: 'Zona 18' }))!.puntos);
});
test('mañana aparece algo distinto, pero lo de un solo día no se castiga', () => {
  const hoy = '2027-01-12', c = ctx({ hoy, fecha: hoy, ahora: 480 }), a = ids(c), b = ids({ ...c, vistos: { '2027-01-11': a } });
  assert.notDeepEqual(b, a); assert.deepEqual(ids({ ...c, vistos: { [hoy]: a } }), a);
  const d = ctx({ hoy: '2026-12-27', fecha: '2026-12-27' }); assert.ok(ids({ ...d, vistos: { '2026-12-26': ['cayaland-galletas-1227'] } }).includes('cayaland-galletas-1227'));
});
test('si el día está flojo propone otro', () => assert.equal(otroDia(evs, ctx({ fecha: '2026-12-25' })), '2026-12-26'));
test('avisa cuando pasó más de una semana sin revisar', () => {
  assert.equal(sinRevisar(evs[0], sumar(evs[0].verificado, 7)), false);
  assert.equal(sinRevisar(evs[0], sumar(evs[0].verificado, 8)), true);
  const z = de('zoo-aurora'); assert.equal(sinRevisar(z, sumar(z.verificado, 35)), false); assert.equal(sinRevisar(z, sumar(z.verificado, 36)), true);
});
test('redes sociales solo si lo mandó el organizador; enlaces solo https', () => {
  const con = (url: string, tipo: string) => errores({ ...evs[0], fuente: { nombre: 'x', url, tipo } });
  assert.equal(con('https://www.instagram.com/p/abc/', 'oficial').length, 1);
  assert.equal(con('https://www.instagram.com/p/abc/', 'organizador').length, 0);
  assert.equal(con('javascript:alert(1)', 'oficial').length, 1);
});
test('los anuncios van aparte, con fechas y enlace https, y rotan por día', () => {
  const p = (id: string) => ({ id, negocio: 'Prueba', titulo: evs[0].titulo, texto: evs[0].titulo, url: 'https://ejemplo.com/', desde: '2026-12-01', hasta: '2026-12-31' });
  const a = leerAgenda({ ...agenda, anuncios: [p('a'), p('b'), { ...p('c'), url: 'javascript:alert(1)' }, { ...p('d'), hasta: 'x' }] })!;
  assert.deepEqual(a.anuncios!.map((x) => x.id), ['a', 'b']);
  assert.notEqual(anunciosDe(a, '2026-12-26', 1)[0]!.id, anunciosDe(a, '2026-12-27', 1)[0]!.id);
  assert.deepEqual(anunciosDe(a, '2027-01-01', 2), [undefined, undefined]);
});
test('la app no se queda vacía si pasan meses sin actualizar, y un lugar fijo nunca dice que es el último día', () => {
  for (const f of ['2027-02-02', '2027-03-10', '2027-07-07']) assert.equal(elegir(evs, ctx({ fecha: f, hoy: f, ahora: 540 })).length, 3, f);
  for (const e of evs.filter((x) => x.fijo)) { const f = e.cuando.map((p) => p.hasta).sort().at(-1)!; assert.ok(!evaluar(e, ctx({ fecha: f, hoy: f, ahora: 540 }))?.razones.includes('ultimo')); }
});
test('la edad cambia los planes y a un bebé no le toca un parque de trampolines', () => {
  for (let d = 0; d < 14; d++) { const f = new Date(Date.parse('2026-12-26') + d * 864e5).toISOString().slice(0, 10), v = (edad: number) => elegir(evs, ctx({ fecha: f, hoy: f, ahora: 540, edad, lluvia: d % 2 === 0 })).map((x) => x.evento.id); assert.ok(!v(0).some((id) => id === 'air-square' || id.startsWith('skyzone'))); }
});
test('una descarga dañada no rompe la agenda', () => {
  assert.equal(leerAgenda(null), null);
  assert.equal(leerAgenda({ version: 2 }), null);
  assert.equal(leerAgenda({ ...agenda, eventos: [evs[0], { id: 'malo' }, null] })!.eventos.length, 1);
});
test('todo plan dice en una línea qué van a hacer', () => { for (const e of agenda.eventos) assert.ok(e.gancho?.es && e.gancho.en && e.gancho.ko, e.id); });
test('el enlace del calendario lleva la hora solo si el plan es con cita', () => {
  const e = evs.find((x) => x.puntual && x.cuando[0].de)!, p = e.cuando[0], u = new URL(calendario(e, p, p.desde, 'es'));
  assert.match(u.searchParams.get('dates')!, new RegExp(`^${p.desde.replaceAll('-', '')}T${p.de!.replace(':', '')}00/`)); assert.equal(u.searchParams.get('ctz'), 'America/Guatemala');
  const abierto = evs.find((x) => !x.puntual)!; assert.match(new URL(calendario(abierto, abierto.cuando[0], '2026-12-31', 'es')).searchParams.get('dates')!, /^20261231\/20270101$/);
});
test('la foto que nombra cada evento existe', () => { for (const e of evs) assert.ok(!e.foto || existsSync(`assets/fotos/${e.foto}.webp`), e.id); });
test('una foto de un centro comercial solo entra con permiso, crédito y copia en nuestro sitio', () => {
  const bien = { url: 'https://yonghokvlee.github.io/finde/fotos/ejemplo.webp', credito: 'Ejemplo', permiso: '2027-01-05' };
  assert.deepEqual(errores({ ...evs[0], imagen: bien }), []);
  for (const malo of [{ permiso: undefined }, { credito: ' ' }, { url: 'https://www.instagram.com/p/abc/media.jpg' }, { url: 'http://yonghokvlee.github.io/finde/fotos/ejemplo.webp' }]) assert.equal(errores({ ...evs[0], imagen: { ...bien, ...malo } }).length, 1);
});
test('cada foto de un lugar dice autor, año, licencia libre y ficha original', () => {
  for (const [n, x] of Object.entries(DEL_LUGAR)) {
    assert.ok(x, n);
    assert.ok(existsSync(`assets/fotos/${n}.webp`), n); assert.ok(x.autor && x.titulo && /^((19|20)\d\d)?$/.test(x.anio), n);
    assert.match(x.licencia, /^(CC BY(-SA)? \d\.\d|CC0|dominio público)$/); assert.match(x.url, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
  }
});
const nadie = { edad: null, zona: null, siesta: null, gratis: false };
test('hoy va primero algo a lo que ya se puede salir, y lo de un solo día sigue entre los tres', () => {
  for (const zona of ['Zona 1', 'Zona 10', 'Zona 21', 'Zona 18', 'Mixco', 'Fraijanes']) for (const edad of [2, 4, 6]) {
    const c = ctx({ zona, edad, hoy: '2026-12-26', ahora: 510 }), v = elegir(evs, c);
    assert.ok(espera(v[0].periodo, c) <= 120 && !v[0].evento.dudoso, `${zona} ${edad}`); assert.ok(v.some((x) => x.razones.includes('soloHoy')), `${zona} ${edad}`);
  }
});
test('abriendo la app cuatro veces por semana hay algo nuevo cada semana hasta mediados de febrero', () => {
  for (const [zona, edad] of [['Zona 11', 2], ['Zona 10', 3], ['Mixco', 5], ['Carretera a El Salvador', 4]] as const) {
    const vistos: Record<string, string[]> = {}, nuevas = new Set<number>();
    for (let k = 0; k < 49; k++) {
      const f = sumar('2026-12-26', k); if (![0, 2, 4, 6].includes(new Date(f).getUTCDay())) continue;
      const v = ids(ctx({ hoy: f, fecha: f, ahora: 540, edad, zona, vistos })), antes = Object.values(vistos).flat(); if (v.some((id) => !antes.includes(id))) nuevas.add(Math.floor(k / 7)); vistos[f] = v;
    }
    assert.equal(nuevas.size, 7, `${zona} ${edad}`);
  }
});
test('al ver la semana entera, el primero cambia de un día a otro', () => {
  for (const zona of ['Zona 1', 'Zona 7', 'Zona 18']) { const v = Array.from({ length: 7 }, (_, k) => elegirDia(evs, ctx({ hoy: '2027-01-16', fecha: sumar('2027-01-16', k), ahora: 540, edad: 2, zona }), '2027-01-16')[0].evento.id); assert.ok(new Set(v).size >= 6, `${zona} ${v}`); }
});
test('lo que la familia aparta no vuelve hasta la fecha', () => {
  const c = ctx(), a = ids(c)[0]; assert.ok(!ids({ ...c, fuera: { [a]: c.fecha } }).includes(a)); assert.ok(ids({ ...c, fuera: { [a]: '2026-12-25' } }).includes(a));
});
test('suma adulto y niño, y respeta la edad que no paga', () => {
  assert.equal(entreDos(de('zoo-aurora'), 3), 90); assert.equal(entreDos(de('museo-ninos-fin-2026'), 1), 50); assert.equal(entreDos(de('museo-ninos-fin-2026'), 2), 100); assert.equal(entreDos(de('ok-toyland'), 3), null);
});
test('al mediodía no manda a un museo que cierra para almorzar', () => {
  const d = '2027-01-10', p = periodoEn(de('historia-museo'), d)!; assert.deepEqual(p.pausa, ['13:00', '14:00']); assert.equal(espera(p, { fecha: d, hoy: d, ahora: 13 * 60 + 15 }), 45); assert.equal(espera(p, { fecha: d, hoy: d, ahora: 11 * 60 }), 0);
});
test('la lista de lugares nunca queda vacía, va de cerca a lejos y no repite eventos', () => {
  const v = lugares(evs, { ...nadie, zona: 'Zona 10' }, '2027-02-13', 540); assert.ok(v.length > 30 && v.every((x) => x.evento.fijo)); assert.deepEqual(v.map((x) => x.lejos), v.map((x) => x.lejos!).sort((a, b) => a - b));
});
test('lo primero que se ve trae precio y datos de este año', () => {
  for (let d = 0; d < 21; d++) { const f = sumar('2026-12-24', d); for (const edad of [null, 0, 2, 4, 6]) for (const zona of [null, 'Zona 1', 'Zona 10', 'Zona 21', 'Mixco']) { const x = elegir(aMano(evs, zona), ctx({ hoy: f, fecha: f, ahora: 540, edad, zona }))[0]?.evento; assert.ok(x && !(x.publicado && diasEntre(x.publicado, f) > 365) && (x.precio !== null || x.compra), `${f} ${edad} ${zona} ${x?.id}`); } }
});
test('la lista de eventos va por fecha, sin lo que ya pasó ni los parques de siempre', () => {
  const v = porVenir(evs, nadie, '2026-12-26', 17 * 60), l = v.map((x) => x.plan.evento.id);
  assert.ok(!l.includes('iv-circo-1226') && !l.includes('zoo-aurora') && l.includes('iv-pinatas-1227') && l.includes('ok-toyland'));
  assert.deepEqual(v.map((x) => x.fecha), v.map((x) => x.fecha).sort());
  assert.ok(porVenir(evs, { ...nadie, gratis: true }, '2026-12-26', 540).every((x) => x.plan.evento.precio === 0));
});
test('cada centro comercial junta lo suyo y su Instagram es el mismo que trae la agenda', () => {
  const v = porCentro(evs, nadie, '2026-12-26', 540), iv = v.find((x) => x.nombre === 'Interplaza Villalobos')!;
  assert.ok(iv.planes.length >= 9); assert.equal(v.length, CENTROS.filter((x) => !x.depto).length);
  // Metronorte no tiene evento que incluir hoy; su cuenta sale de metronorte.com.gt (27/12/2026).
  for (const x of CENTROS) if (x.instagram && x.nombre !== 'Metronorte') assert.ok(evs.some((e) => x.en.test(e.lugar) && e.instagram === `https://www.instagram.com/${x.instagram}/`), x.nombre);
  // Los malls de otros departamentos solo le salen a quien vive cerca.
  const xela = porCentro(evs, { ...nadie, zona: 'Quetzaltenango' }, '2026-12-28', 600); assert.equal(xela[0].nombre, 'Pradera Xela'); assert.ok(!xela.some((x) => x.nombre === 'Pradera Zacapa')); assert.ok(!porCentro(evs, { ...nadie, zona: 'Zona 1' }, '2026-12-28', 600).some((x) => x.depto && !['Pradera Chimaltenango', 'Pradera Escuintla', 'Interplaza Escuintla'].includes(x.nombre)));
});
test('sin una revisión reciente no se asegura que esté abierto', () => {
  const e = de('zoo-aurora'); assert.ok(seguro(e, '2027-01-20')); assert.ok(!seguro(e, '2027-03-01')); assert.ok(!seguro({ ...e, dudoso: true }, '2027-01-20')); assert.ok(!seguro({ ...e, publicado: '2025-06-19' }, '2027-01-20'));
  assert.ok(!agendaVieja({ actualizado: '2026-12-26' }, '2027-01-09')); assert.ok(agendaVieja({ actualizado: '2026-12-26' }, '2027-01-10'));
  assert.ok(sinDatosDelDia(evs, '2027-05-01')); assert.ok(!sinDatosDelDia(evs, '2027-04-30'));
});
test('el teléfono es de Guatemala o no entra', () => { assert.ok(evs.some((e) => e.telefono)); assert.ok(errores({ ...de('zoo-aurora'), telefono: '2213-8989' }).length); });
test('el fin de semana trae sábado y domingo distintos, y el sábado mantiene lo propuesto', () => {
  const fijos = evs.filter((e) => e.fijo);
  for (const zona of ['Zona 1', 'Zona 10', 'Mixco']) for (const edad of [1, 3, 5]) {
    const c = ctx({ hoy: '2027-01-20', fecha: '2027-01-20', ahora: 540, edad, zona }), v = finde(fijos, c, '2027-01-20');
    assert.deepEqual(v.map((x) => x.fecha), ['2027-01-23', '2027-01-24']); assert.notEqual(v[0].plan.evento.id, v[1].plan.evento.id);
    const prometidos = Object.fromEntries(v.map((x) => [x.fecha, x.plan.evento.id])), vistos: Record<string, string[]> = {};
    for (const f of ['2027-01-20', '2027-01-21', '2027-01-22', '2027-01-23']) { const t = elegirDia(fijos, { ...c, hoy: f, fecha: f, prometidos, vistos }, f).map((x) => x.evento.id); vistos[f] = t; if (f.endsWith('23')) assert.equal(t[0], prometidos[f], `${zona} ${edad}`); }
  }
  assert.deepEqual(finde(fijos, ctx({ hoy: '2027-01-23', fecha: '2027-01-23' }), '2027-01-23').map((x) => x.fecha), ['2027-01-24']); assert.deepEqual(finde(fijos, ctx({ hoy: '2027-01-24', fecha: '2027-01-24' }), '2027-01-24'), []);
});
test('una duda de la fuente llega a la tarjeta, al mensaje y al calendario', () => {
  const b = de('biblio-nacional'), p = periodoEn(b, '2026-12-28')!; assert.ok(flojo(b, p) && !seguro(b, '2026-12-28', p)); assert.ok(seguro(b, '2027-01-12', periodoEn(b, '2027-01-12')!));
  assert.ok(notaDe(b, '2026-12-28')); assert.equal(notaDe(b, '2027-01-12'), null); assert.match(calendario(b, p, '2026-12-28', 'es', 'Confirmá antes de ir.'), /Confirm%C3%A1/);
  for (const id of ['campos-roosevelt', 'erick-barrondo', 'paz-pescadito']) assert.ok(flojo(de(id), periodoEn(de(id), '2027-01-15')!), id);
});
test('desde cierta edad el niño paga como adulto', () => { assert.equal(entreDos(de('ciudad-nueva'), 5), 25); assert.equal(entreDos(de('ciudad-nueva'), 6), 30); });
test('después del cierre pasa al siguiente día y nunca dice que sigue abierto', () => {
  const z = de('zoo-aurora'), p = periodoEn(z, '2026-12-30')!; assert.ok(!paso(z, p, 15 * 60) && paso(z, p, 18 * 60 + 50)); assert.equal(proximaVez(z, '2026-12-30', 9 * 60), '2026-12-30'); assert.ok(proximaVez(z, '2026-12-30', 18 * 60 + 50)! > '2026-12-30');
  assert.equal(proximaVez(de('iv-dulcero-1230'), '2026-12-30', 16 * 60 + 30), null);
});
test('en diciembre los lugares de siempre siguen en su lista y no entre los eventos', () => {
  assert.ok(lugares(evs, nadie, '2027-12-13', 540).length > 30); assert.ok(!porVenir(evs, nadie, '2027-12-13', 540).some((x) => x.plan.evento.id === 'zoo-aurora')); assert.ok(porVenir(evs, nadie, '2026-12-26', 540).some((x) => x.plan.evento.id === 'ok-toyland'));
});
test('primero sale lo que ya es para su edad, y no se manda a un lugar que está por cerrar', () => {
  for (const [zona, edad] of [['Zona 11', 2], ['Mixco', 3], ['Zona 7', 2]] as const) {
    const vistos: Record<string, string[]> = {}; let grandes = 0;
    for (let k = 0; k < 30; k++) { const f = sumar('2026-12-26', k), v = elegir(evs, ctx({ edad, zona, hoy: f, fecha: f, ahora: 540, vistos })); vistos[f] = v.map((x) => x.evento.id); if (desdeEdad(v[0].evento) > edad) grandes++; }
    assert.ok(grandes <= 3, `${zona} ${edad} ${grandes}`);
  }
  for (const zona of ['Zona 11', 'Antigua Guatemala']) for (const x of elegir(evs, ctx({ edad: 2, zona, hoy: '2027-01-07', fecha: '2027-01-07', ahora: 960 }))) if (!x.evento.puntual && x.periodo.a) assert.ok(+x.periodo.a.slice(0, 2) * 60 + +x.periodo.a.slice(3) - 960 >= 60 + 2 * (x.lejos ?? 0), x.evento.id);
});

test('fuera de la capital siempre hay algo, dicho con su distancia, y a la capital no le salen otros departamentos', () => {
  const hoy = '2026-12-29', lejanos = Object.keys(DEPTOS);
  for (const zona of lejanos) {
    const v = elegir(aMano(evs, zona), ctx({ edad: 3, zona, hoy, fecha: hoy, ahora: 540 })), r = region(evs, zona, hoy)!; assert.ok(v.length, zona); assert.ok(r.lejos < 90, zona);
    for (const x of v) assert.ok(!x.evento.alerta || x.evento.alerta.para.includes(zona), `${zona} ${x.evento.id}`);
  }
  assert.equal(elegir(aMano(evs, 'Cobán'), ctx({ edad: 3, zona: 'Cobán', hoy, fecha: hoy, ahora: 540 }))[0].evento.zona, 'Cobán');
  for (const zona of ['Zona 1', 'Mixco', null]) assert.ok(!aMano(evs, zona).some((e) => /Cobán|Petén|Jutiapa/.test(e.zona)));
  assert.equal(region(evs, 'Zona 1', hoy), null); assert.equal(region(evs, 'Salamá', hoy)!.cerca, 0);
});

test('buscar encuentra por tema, lugar o zona, sin tildes y en los tres idiomas', async () => {
  const { buscar, parecido } = await import('../src/buscar.ts');
  const p = { edad: 2, edades: [2, 6], zona: 'Zona 6', gratis: false, siesta: null }, ids = (x: string, i: 'es' | 'en' | 'ko' = 'es') => buscar(agenda.eventos, x, p, i, '2027-01-09', 570).planes.map((y) => y.plan.evento.id);
  for (const [x, i] of [['trenes', 'es'], ['Tren', 'es'], ['train', 'en'], ['기차', 'ko']] as const) assert.ok(ids(x, i).includes('pradera-trencito') && ids(x, i).includes('ferrocarril'), x);
  assert.ok(ids('cayala').length > 0 && ids('petén').length > 0 && ids('xetulul').includes('xetulul'));
  assert.ok(ids('nadar').length > 0 && !ids('nadar').includes('vistares-construccion')); assert.ok(ids('bajo techo').includes('ferrocarril') && ids('lluvia').length === ids('bajo techo').length);
  const sab = buscar(agenda.eventos, 'animales', p, 'es', '2027-01-24', 600, '2027-01-30').planes; assert.equal(sab[0].fecha, '2027-01-30'); assert.equal(sab.find((x) => x.plan.evento.id === 'zoo-aurora')!.fecha, '2027-01-30');
  const ani = buscar(agenda.eventos, 'animales', p, 'es', '2027-01-24', 600).planes.map((x) => km('Zona 6', x.plan.evento.zona)!), corte = ani.findIndex((x) => x > 60); assert.ok(corte > 0 && ani.slice(corte).every((x) => x > 60), 'lo lejano va al final'); assert.ok(ids('비', 'ko').includes('ferrocarril') || ids('실내', 'ko').includes('ferrocarril'));
  const z6 = buscar(agenda.eventos, 'zona 6', p, 'es', '2027-01-08', 1140); assert.equal(z6.vacia, 'Zona 6'); assert.ok(z6.planes.length > 0 && z6.planes.every((x) => km('Zona 6', x.plan.evento.zona)! <= 12));
  assert.ok(buscar(agenda.eventos, 'Zona 1', p, 'es', '2027-01-08', 1140).planes.every((x) => x.plan.evento.zona === 'Zona 1')); const pic = buscar(agenda.eventos, 'picina', p, 'es', '2027-01-08', 1140); assert.equal(pic.enVez, 'piscina'); assert.ok(pic.planes.length > 5);
  assert.ok(ids('donde correr').length > 10); assert.ok(!ids('carros').includes('cerro-cruz'));
  assert.equal(buscar(agenda.eventos, 'parque erik', p, 'es', '2027-01-08', 1140).planes[0].plan.evento.id, 'erick-barrondo'); assert.ok(ids('fútbol').length > 1);
  assert.ok(ids('bebé').length > 5);
  assert.ok(ids('juegos baratos').length > 2);
  for (const x of ['gratis', 'free', '무료', 'gratis sábado']) { const r = buscar(agenda.eventos, x, p, 'es', '2027-01-14', 540).planes.map((y) => y.plan.evento); assert.ok(r.length > 5 && r.every((e) => e.precio === 0 && !e.adulto), x); }
  assert.ok(ids('el domingo en la tarde').length > 20); assert.equal(ids('zoo', 'en')[0], 'zoo-aurora');
  assert.deepEqual(buscar(agenda.eventos, 'zoologico domingo', p, 'es', '2027-01-09', 480).planes.slice(0, 1).map((x) => [x.plan.evento.id, x.fecha]), [['zoo-aurora', '2027-01-10']]); assert.ok(buscar(agenda.eventos, 'mañana', p, 'es', '2027-01-09', 480).planes.every((x) => x.fecha === '2027-01-10'));
  for (const x of ['비 올 때', '비 오는 날', '비가 와요', '키즈카페', '14구역', '싼 곳']) assert.ok(ids(x).length > 2, x);
  assert.deepEqual(ids('   '), []); assert.deepEqual(ids('zzzz'), []);
  assert.equal(parecido(agenda.eventos[0], 'de la', 'es'), 0);
});
