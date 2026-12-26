// ¿Cuántas tiendas activas al día hacen falta para US$1,000 al mes? Todo son supuestos salvo el precio por mil.
const ECPM = { pausa: 1.3, premio: 1.8 }; // Android, Latinoamérica, oct-dic 2024 (Appodeal vía Playio). No hay dato de Guatemala.
const TIENDAS = [110000, 170000]; // Señorial 2020 y CGAB 2024
for (const [n, cierra, vistos, premio] of [['prudente', .4, .7, 1 / 30], ['medio', .6, .8, 2 / 30], ['optimista', .85, .9, 4 / 30]]) {
  const dia = cierra * vistos * ECPM.pausa / 1000 + premio * vistos * ECPM.premio / 1000, mes = dia * 30, nec = 1000 / mes;
  console.log(n.padEnd(10), 'US$' + mes.toFixed(3), 'por tienda al mes;', Math.round(nec).toLocaleString(), 'tiendas activas al día;', TIENDAS.map(t => (nec / t * 100).toFixed(0) + '%').reverse().join(' a '), 'de las tiendas del país');
}
const c = 9 * 30 * .9 * 1.3 / 1000; console.log('anuncio en cada apunte (prohibido por Play y arruina la app):', 'US$' + c.toFixed(2), Math.round(1000 / c).toLocaleString());
