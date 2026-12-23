// Dibujos de punto de cruz, 15 x 15 puntadas. Letras: hilos. '.' es tela sin bordar.
// Los simétricos se escriben por la mitad izquierda (8 columnas, la última es el centro).
const N = 15;
const mitad = t => t.trim().split(/\s+/).map(f => f + [...f.slice(0, 7)].reverse().join(''));
const entero = t => t.trim().split(/\s+/);
const forma = f => Array.from({ length: N }, (_, y) => Array.from({ length: N }, (_, x) => f(Math.abs(x - 7), Math.abs(y - 7)) || '.').join(''));
const may = (a, b) => a > b ? [a, b] : [b, a];

// r rojo, a amarillo, b blanco, v verde, c celeste, p rosado
export const MOTIVOS = {
  estrella: forma((x, y) => { const [m, n] = may(x, y); return n >= 1 && n <= 3 && m >= n && m <= n + 4 ? (m - n >= 2 ? 'r' : 'a') : (x + y === 0 ? 'b' : ''); }),
  rombo: forma((x, y) => { const d = x + y; return d === 7 ? 'b' : d === 5 || d === 4 ? 'r' : d <= 2 ? 'a' : d >= 11 && d <= 12 ? 'v' : ''; }),
  sol: forma((x, y) => { const [m, n] = may(x, y); return m * m + n * n <= 10 ? 'a' : (n === 0 && m >= 5) || (m === n && m >= 4 && m <= 5) || (n === 2 && m === 5) ? 'r' : ''; }),
  copo: forma((x, y) => { const [m, n] = may(x, y); return n === 0 ? 'b' : m === n && m <= 5 ? 'c' : (n === 1 && m === 6) || (n === 2 && m === 5) ? 'b' : ''; }),
  cruz: forma((x, y) => { const [m, n] = may(x, y); return n <= 1 && m >= 3 && m <= 6 ? 'r' : m <= 1 ? 'a' : m === 7 && n === 0 ? 'b' : m === n && m >= 3 && m <= 5 ? 'v' : ''; }),
  rejilla: forma((x, y) => { const [m, n] = may(x, y); return m === 7 ? (n % 2 ? 'r' : 'b') : (x + y) % 4 === 0 && m <= 5 ? 'a' : x + y === 2 ? 'r' : ''; }),
  flor: mitad(`...rr... ..rrrr.r ..rrrrrr ..rrrrra ...rrraa ....rraa .....rra ......rv .......v ..vv...v .vvvv..v .vvvvv.v ..vvvvvv ....vvvv .......v`),
  tulipan: mitad(`........ ...p...p ...pp.pp ...ppppp ...ppapp ...papap ....pppp .....ppp .......v ..v....v ..vv...v ..vvv..v ...vvv.v ....vvvv .....vvv`),
  corazon: mitad(`........ ..rrr... .rrrrr.. rrrrrrr. rrrrrrrr rrrrrrrr rrrrrrra .rrrrraa ..rrrrra ...rrrrr ....rrrr .....rrr ......rr .......r ........`),
  maiz: mitad(`.......a .....aaa .....aba .....aaa .v...aba .vv..aaa .vvv.aba .vvvvaaa ..vvvaba ..vvvvaa ...vvvvv ....vvvv .....vvv .......v .......v`),
  pino: mitad(`.......a .......v ......vv .....vvv ....vvvv ......vv .....vvv ....vvrv ...vvvvv .....vvv ....vvvv ...vrvvv ..vvvvvv .......r .......r`),
  casa: mitad(`........ .......r ......rr .....rrr ....rrrr ...rrrrr ..rrrrrr .rrrrrrr ..bbbbbb ..bccbbb ..bccbaa ..bbbbaa ..bbbbaa ..bbbbaa vvvvvvvv`),
  mariposa: mitad(`........ ......b. aaaa...b aaaaa..b aaraaa.b aarraaab .aaaaaab ..aaaaab ....ccab ...ccccb ..ccrccb ..ccccab ...cc..b .......b ........`),
  jarron: mitad(`.p...... ppp...r. .p.v.rrr ..v...r. ..vv..v. ...vv.v. ....vvvv ...ccccc ....cccc ....bbbb ...ccccc ..cccacc ..ccaaac ...cccac ....cccc`),
  volcan: mitad(`........ ......b. .....b.b .......r ......rr .....bbr .....bbb ....cbcb ....cccc ...ccccc ..cccccc .ccccccc cccccccc vvvvvvvv vavvvavv`),
  pinia: mitad(`..v....v ...vv.vv ....vvvv .....vvv ....aaaa ...aaraa ...araar ...aaraa ...araar ...aaraa ...araar ...aaraa ....aaar .....aaa ........`),
  taza: entero(`......b..b..... .....b..b...... ......b..b..... ............... ..rrrrrrrrrr... ..rbbbbbbbbrrr. ..rrrrrrrrrr.r. ..rrarrrrarr.r. ..raaarraaar.r. ..rrarrrrarrr.. ..rrrrrrrrrr... ...rrrrrrrr.... ............... .cccccccccccc.. ...............`),
  quetzal: entero(`......vv....... .....vvvv...... ....vvbvv...... ...avvvvv...... .....vvvvv..... ....rrvvvvv.... ....rrrvvvvv... ....rrrvvvvvv.. .....rrrvvvvv.. aaaaaaarvvvvaaa .........vvv... .........vv.... .........vvv... ..........vvv.. ...........vvv.`),
  gallo: entero(`...r.r......... ...rrr......v.. ..rbbr.....vv.v .aabbb....vvvvv ...rbbb..vvvv.. ...rrbbb.vvv... .....abbbbvv... ....aabbccbb... ....abbcccbb... ....bbbbccbb... .....bbbbbb.... ......bbbb..... .......aa...... .......a.a..... ......aa.aa....`),
  pez: entero(`............... ............... ......aa....... .....aaaa...... ...ccccccc....a ..ccccacccc..aa .ccbccaccaccaaa ccccccaccaccaa. .cccccaccaccaaa ..ccccacccc..aa ...ccccccc....a .....aaa....... ............... ..b..b..b..b..b ...............`),
  venado: entero(`.a.a.a......... .aaa.a......... ...aaa......... ...aaaa........ ..aabaa........ ..aaaaa........ ....aaa........ ....aaaaaaaaa.. ....aaaabaaaaa. ....abaaaaabaa. .....aaaabaaa.. .....aa....aa.. .....a.a...a.a. .....a.a...a.a. vvvvvvvvvvvvvvv`),
  olla: mitad(`......b. .......b ......b. ........ .....rrr .......r ..rrrrrr r.rrrrrr r.rrraar .rraarra .rrrrrrr .rrrrrrr ..rrrrrr ...rrrrr ........`),
  hoja: mitad(`.......v ......vv .....vva ....vvva ....vvaa ...vvvva ...vvavv ...vvvaa ...vvvva ...vvavv ....vvaa .....vva ......vv .......v .......v`),
  gato: entero(`............... .a...a......... .aa.aa.......a. .aaaaa.......aa .avava........a .aarraa.......a ..aaaaa......aa ...aaaaaaaa..a. ...abaaaraaaaa. ...abaaaaraaa.. ...aaaaraaaaa.. ...aaaaaraaaa.. ...aa.aa.aa.a.. ...aa.aa.aa.a.. rrrrrrrrrrrrrrr`),
  zapato: entero(`............... ............... .rr............ .rrr........... .rrrr.......... .rrrrr......... .rrrrrr........ .rrrrrrrarr.... .rrrrrrrarrrr.. .rr.rrrrrrrrrr. .rr...rrrrrrrr. .rr....bbbbbbb. .bb............ ............... vvvvvvvvvvvvvvv`),
  sobre: mitad(`........ ........ bbbbbbbb bcbbbbbb bbcbbbbb bbbcbbbb bbbbcbbb bbbbbcbb bbbbbbrr bbbbbbrr bbbbbbbb bbbbbbbb rbbcbbrb ........ ........`),
  hilo: mitad(`........ ..aaaaaa ..aaaaaa ...rrrrr ...rrrrr ...ppppp ...rrrrr ...rrrrr ...ppppp ...rrrrr ...rrrrr ..aaaaaa ..aaaaaa ........ ........`),
  canasta: mitad(`.....rrr ...rr... ..r..v.. ..r.vpv. .r..pap. .r.v.p.v aaaaaaaa araraara aaaaaaaa .araarar .aaaaaaa ..raarar ..aaaaaa ...aaaaa ........`),
  llave: entero(`............... ....aaa........ ...a...a....... ...a...a....... ...a...a....... ....aaa........ .....a......... .....a......... .....a......... .....a......... .....aaa....... .....a......... .....aaaa...... .....a......... ...............`),
  fresa: mitad(`.......v .......v ...vvvvv ..vvrvrv ..rrrrrr .rrarrra .rrrrrrr .rarrarr ..rrrrrr ..rrarra ...rrrrr ...rarrr ....rrrr .....rrr .......r`),
  barco: entero(`.......b....... .......bb...... ......rbbb..... .....rrbbbb.... ....rrrbbbbb... ...rrrrbbbbbb.. ..rrrrrbbbbbbb. .......a....... .aaaaaaaaaaaaa. ..aaaaaaaaaaa.. ...aaaaaaaaa... c.c.c.c.c.c.c.c .c.c.c.c.c.c.c. c...c...c...c.c ...............`),
  girasol: mitad(`.......a ...a..aa ....aaaa ..aaarrr ...arrrr .aaarrrr ...arrrr ..aaarrr ....aaaa ...a..av .......v ..vvv..v ...vvvvv .....vvv .......v`),
  violeta: mitad(`........ ...cc... ..cccc.. ..cccccc ...ccccc .cccccaa ccccccaa .ccccccc ..cccc.c ...cc..v .......v ..vv...v ..vvvv.v ...vvvvv .......v`),
  abeja: mitad(`........ .....b.. .bbb..b. bbbbb.aa bccbbaaa bcccbbbb .bbbbaaa ..bbbbbb ....baaa ....bbbb .....aaa .....bbb ......aa .......b ........`),
  greca: forma((x, y) => { const [m, n] = may(x, y); return m === 7 ? 'r' : m === 5 && n >= 2 ? 'a' : m === 3 && n <= 3 ? 'b' : x + y === 0 || (m === 1 && n === 1) ? 'r' : ''; }),
  telar: forma((x, y) => (x + 2 * y) % 6 === 0 ? 'a' : (x + 2 * y) % 6 === 1 || (x + 2 * y) % 6 === 5 ? 'r' : y % 7 === 0 ? 'b' : ''),
  campana: mitad(`.......r ......rr .......a ......aa .....aaa .....aaa ....aaaa ....aaaa ....aaaa ...aaaaa ...rrrrr ..aaaaaa .aaaaaaa ......bb .......b`),
  mazorcas: forma((x, y) => { const d = x + y; return x === 0 && y <= 6 ? 'v' : x === 3 && y <= 5 ? 'a' : (x === 2 || x === 4) && y <= 4 ? (y % 2 ? 'a' : 'r') : x === 6 && y <= 3 ? 'v' : ''; }),
  luna: entero(`.....aaaaa..... ...aaaaa....... ..aaaa.....b... .aaaa.....bbb.. .aaa.......b... aaaa........... aaaa....c...... aaaa........... aaaa.......c... aaaaa.......... .aaaa.......... .aaaaaa.....a.. ..aaaaaaaaaaa.. ....aaaaaaa.... ...............`),
};
for (const [k, m] of Object.entries(MOTIVOS)) if (m.length !== N || m.some(f => f.length !== N)) throw new Error('motivo ' + k + ' ' + m.map(f => f.length));
export const NOMBRES = Object.keys(MOTIVOS);

// Cada mantel nuevo cambia de tela. Un hilo del color de la tela no se vería, por eso cada tela trae los suyos.
export const TELAS = [
  { fondo: '#1E2A4C', trama: '#26345C', r: '#E0474C', a: '#F2B630', b: '#F4F2EA', v: '#5DB38A', c: '#86BCE3', p: '#EE92AC' },
  { fondo: '#7A1A2B', trama: '#882337', r: '#F0915A', a: '#F5BF3F', b: '#F7F1EA', v: '#8CC79A', c: '#9CCBE8', p: '#F4A9BC' },
  { fondo: '#17453B', trama: '#1E5347', r: '#F0605C', a: '#F4BC3B', b: '#F4F4EC', v: '#9AD08C', c: '#93CBE6', p: '#F2A2B6' },
  { fondo: '#26242B', trama: '#312E38', r: '#E9504F', a: '#F2B630', b: '#F2F0EC', v: '#62B889', c: '#7FB9E4', p: '#EE8FB0' },
];
