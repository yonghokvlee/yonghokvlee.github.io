/* node caigale/scripts/leer.test.js : mensajes como se escriben en Guatemala y lo que deben significar. */
global.btoa = s => Buffer.from(s, 'latin1').toString('base64'); global.atob = s => Buffer.from(s, 'base64').toString('latin1');
require('../www/js/enlace.js'); require('../www/js/leer.js');
const C = [ // mensaje, respuesta, total (null = debe dudar)
  ['Sí vamos, somos 4', 'si', 4], ['vamos 2 adultos y 3 niños', 'si', 5], ['solo vamos a ir 4', 'si', 4], ['Vamos a llegar 6', 'si', 6], ['Claro que sí, mi esposa, los 2 nenes y yo', 'si', 4],
  ['No me lo pierdo por nada!', 'si', 1], ['Nosotros 4 seguro', 'si', 4], ['Contá con nosotros, 3 adultos y 2 niños', 'si', 5], ['Cuenten conmigo', 'si', 1], ['Apuntame con 3', 'si', 3], ['Sin falta', 'si', 1],
  ['Voy con mis 2 niños', 'si', 3], ['No hay problema, llegamos', 'si', null], ['No me lo pierdo, ahí estaré', 'si', 1], ['No vamos a faltar, somos 4', 'si', 4], ['Sí vamos, no se preocupe', 'si', null],
  ['Tengo que ver si me dan permiso', 'tal', 1], ['Confirmo mañana', 'tal', 1], ['Sí, 4', 'si', 4], ['✅ 4', 'si', 4], ['Confirmo 4', 'si', 4], ['ahí estaremos los 5', 'si', 5], ['Vamos mi esposo y yo', 'si', 2], ['Voy yo y mis papás', 'si', 3],
  ['Vamos doce', 'si', 12], ['Vamos 100 personas', 'si', 100], ['Somos 4 y mi suegra', 'si', 5], ['Vamos 2 carros, 8 personas', 'si', 8], ['Vamos 2 horas tarde', 'si', null], ['Somos 5: 2 adultos y 3 niños', 'si', 5],
  ['We’re in, 4 of us', 'si', 4], ['I’m coming', 'si', 1], ['Sorry, can’t make it', 'no', 0], ['Qué pena, tengo otro compromiso', 'no', 0], ['No puedo, qué lástima', 'no', 0], ['No voy a poder llegar', 'no', 0], ['no creo, trabajo ese día', 'no', 0],
  ['Primero Dios ahí llegamos', 'si', null], ['👍', 'si', 1], ['Ahí estaré', 'si', 1], ['Si puedo llego', 'tal', 1], ['¿A qué hora es?', '-', 0], ['Feliz cumpleaños a la nena!', '', 0], ['Llego a las 4', 'si', 1], ['Va, ahí caemos 3', 'si', 3], ['Con mucho gusto, un abrazo', 'si', 1],
  ['Sí voy con mi novia', 'si', 2], ['Llegamos toda la familia', 'si', null], ['갈게요 3명', 'si', 3], ['네 명 참석합니다', 'si', 4], ['못 가요', 'no', 0], ['남편이랑 갈게요', 'si', 2], ['Yes! My husband and I', 'si', 2], ['maybe, let you know', 'tal', 1], ['Audio omitido', '-', 0]
];
let mal = 0;
const ve = (ok, ...x) => { if (!ok) { mal++; console.log('MAL', ...x); } };
for (const [m, r, n] of C) for (const l of ['[26/12, 14:55] Ana Paz: ', '26/12/26, 2:55 p. m. - Ana Paz: ', 'Ana Paz: ']) {
  const o = Leer.leer(l + m)[0], q = o ? o.r : '-', t = o && r !== 'no' && r ? o.a + o.k : 0;
  ve(q === r && (n === null ? o.duda : !r || r === '-' || (t === n && !o.duda)), l + m, '=>', JSON.stringify(o));
}
const lee = t => Leer.leer(t).map(x => [x.n, x.r, x.a + x.k].join(' ')).join(' | ');
const R = (n, r, a, ts, g) => 'https://x/#r=' + Enlace.respuesta({ ev: 'abcd12', g: g || 'gg', r, n, a, k: 0, t: [], ts: Date.now() + ts * 6e4 });
const E = (t, b) => ve(lee(t) === b, t, '=>', lee(t), ' debía ', b);
E('Ana: Sí vamos, somos 4\nTía Rosa: No puedo, qué lástima', 'Ana si 4 | Tía Rosa no 0');
E('[26/12, 1:00] Ana: Sí vamos, somos 4\n[26/12, 1:01] Ana: 👍', 'Ana si 4');
E('[26/12, 1:00] Anita Vecina: hola\n\nPara:\n' + R('Ana', 'si', 4, 1) + '\n[26/12, 1:01] Anita Vecina: 👍 Ahí estaremos', 'Ana si 4');
E('[26/12, 1:00] A: ' + R('Pedro', 'no', 0, 9) + '\n[26/12, 1:01] A: ' + R('Pedro', 'si', 4, 1), 'Pedro no 0');
E('[26/12, 1:00] Ana: Sí, 4\n[26/12, 1:01] Ana: Perdón, somos 5', 'Ana si 5'); E('[26/12, 1:00] Ana: Sí, 4\n[26/12, 1:01] Ana: ya no voy a poder', 'Ana no 0');
const inv = Enlace.invitacion({ id: 'abcd12', tipo: 'cumple', dis: 'dino', v: 2, idioma: 'es', pide: false, nombre: 'Sofía Ñandú', edad: '7', dia: '2027-01-16', hora: '15:00', lugar: 'Salón Las Flores, zona 11', tel: '50255551234', cosas: [] });
ve(Enlace.leerInvitacion(inv).dis === 'dino', 'diseño'); let c = 0; for (let i = 1; i < inv.length; i++) if (Enlace.leerInvitacion(inv.slice(0, i))) c++; ve(c <= 1, 'enlaces cortados aceptados', c);
console.log(mal ? mal + ' fallas' : 'bien, ' + C.length * 3 + ' mensajes'); process.exit(mal ? 1 : 0);
