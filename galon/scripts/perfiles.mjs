// 36 personas simuladas. Precio = lo que ven en la bomba; espera = lo que una persona informada concluiría.
// [quién, idioma, depto, municipio, combustible, servicio, tanque, precio, espera, ancho, alto, letra]
const P = [
  ['Taxista, capital', 'es', 'Guatemala', 'Guatemala', 1, 'a', 11, 25.99, ['bueno', 'normal'], 360, 740, 1],
  ['Repartidor en moto', 'es', 'Guatemala', 'Mixco', 0, 'a', 3, 28.49, ['bueno', 'normal'], 360, 640, 1],
  ['Mamá con camioneta', 'es', 'Guatemala', 'Santa Catarina Pinula', 0, 'c', 18, 30.74, ['algo', 'caro'], 390, 844, 1],
  ['Jubilado, letra grande', 'es', 'Guatemala', 'Villa Nueva', 1, 'c', 12, 27.02, ['bueno', 'normal'], 360, 740, 1.3],
  ['Dueño de pickup diésel', 'es', 'Escuintla', 'Escuintla', 2, 'a', 20, 34.58, ['algo', 'caro'], 412, 915, 1],
  ['Transportista', 'es', 'Izabal', 'Puerto Barrios', 2, 'a', 60, 32.3, ['bueno', 'normal'], 412, 915, 1],
  ['Maestra rural', 'es', 'Baja Verapaz', 'Cubulco', 0, 'c', 10, 34, ['caro'], 360, 640, 1],
  ['Caficultor', 'es', 'Huehuetenango', 'La Democracia', 2, 'c', 19, 36.9, ['algo', 'caro'], 360, 740, 1],
  ['Tuctuquero', 'es', 'Sololá', 'Panajachel', 1, 'a', 2, 26.4, ['bueno', 'normal'], 320, 568, 1],
  ['Comerciante', 'es', 'Quetzaltenango', 'Quetzaltenango', 0, 'c', 14, 29.6, ['bueno', 'normal'], 360, 740, 1, 'xela'],
  ['Guía de turismo', 'es', 'Petén', 'Flores', 2, 'a', 18, 34.0, ['bueno', 'normal'], 390, 844, 1],
  ['Enfermera', 'es', 'Quiché', 'Santa Cruz del Quiché', 0, 'a', 11, 30.9, ['caro', 'algo'], 360, 740, 1],
  ['Estudiante USAC', 'es', 'Guatemala', 'Guatemala', 1, 'a', 10, 25.89, ['bueno'], 360, 640, 1],
  ['Vendedor en ruta', 'es', 'Zacapa', 'Zacapa', 0, 'a', 13, 32.5, ['caro'], 360, 740, 1],
  ['Abuela que maneja', 'es', 'Sacatepéquez', 'Antigua Guatemala', 0, 'c', 12, 29.2, ['bueno', 'normal'], 320, 568, 1.3],
  ['Mecánico', 'es', 'Jutiapa', 'Jutiapa', 2, 'c', 20, 34.4, ['bueno', 'normal'], 360, 740, 1],
  ['Conductora de Uber', 'es', 'Guatemala', 'San Miguel Petapa', 0, 'a', 10, 28.84, ['algo', 'normal'], 390, 844, 1],
  ['Ganadero', 'es', 'Santa Rosa', 'Taxisco', 2, 'a', 25, 35.2, ['caro', 'algo'], 412, 915, 1.3],
  ['Jubilada extranjera', 'en', 'Sacatepéquez', 'Antigua Guatemala', 0, 'c', 13, 31, ['algo', 'caro'], 390, 844, 1],
  ['Mochilero con carro', 'en', 'Alta Verapaz', 'Lanquín', 1, 'c', 12, 30.8, ['caro'], 360, 740, 1],
  ['Voluntaria', 'en', 'Totonicapán', 'Totonicapán', 1, 'a', 11, 26.3, ['bueno', 'normal'], 360, 640, 1.3],
  ['Gerente coreano', 'ko', 'Guatemala', 'Villa Nueva', 0, 'c', 15, 29.5, ['bueno', 'normal'], 390, 844, 1],
  ['Técnica coreana', 'ko', 'Sacatepéquez', 'San Lucas Sacatepéquez', 2, 'c', 18, 36.5, ['caro'], 360, 740, 1.3],
  ['Familia coreana', 'ko', 'Escuintla', 'San José', 1, 'a', 14, 26.0, ['bueno', 'normal'], 360, 640, 1, 'puerto san jose'],
  ['Pescador con lancha', 'es', 'Izabal', 'Livingston', 0, 'c', 6, 31.9, ['caro'], 360, 640, 1],
  ['Chofer de bus', 'es', 'Quetzaltenango', 'Coatepeque', 2, 'a', 50, 33.3, ['bueno', 'normal'], 360, 740, 1],
  ['Mujer que recién maneja', 'es', 'Guatemala', 'Mixco', 0, 'c', 11, 29.51, ['bueno', 'normal'], 390, 844, 1],
  ['Albañil en moto', 'es', 'Chimaltenango', 'Tecpán Guatemala', 1, 'a', 3, 27.5, ['caro'], 320, 640, 1],
  ['Pastor evangélico', 'es', 'Jalapa', 'Jalapa', 1, 'c', 13, 27.0, ['bueno', 'normal'], 360, 740, 1.3],
  ['Dueña de tortillería', 'es', 'Retalhuleu', 'Retalhuleu', 0, 'a', 10, 28.6, ['bueno', 'normal'], 360, 640, 1, 'reu'],
  ['Mensajero en moto', 'es', 'Guatemala', 'Guatemala', 0, 'a', 3, 28.84, ['algo', 'normal'], 360, 640, 1],
  ['Agricultor de melón', 'es', 'Zacapa', 'Estanzuela', 2, 'a', 22, 38.9, ['caro'], 412, 915, 1],
  ['Recién llegado a la app, poca vista', 'es', 'San Marcos', 'Malacatán', 1, 'a', 12, 29.4, ['caro'], 360, 740, 1.3],
  ['Repartidora de comida', 'es', 'Guatemala', 'Villa Nueva', 1, 'a', 3, 25.99, ['bueno', 'normal'], 360, 740, 1],
  ['Turista en carro rentado', 'en', 'Petén', 'San Benito', 0, 'c', 13, 32.5, ['caro'], 390, 844, 1],
  ['Supervisor coreano de planta', 'ko', 'Guatemala', 'Amatitlán', 2, 'c', 18, 34.2, ['bueno', 'normal'], 412, 915, 1],
];
export const PERFILES = P.map(([quien, idioma, dep, mun, comb, servicio, tanque, precio, espera, an, al, letra, busca]) => ({ quien, idioma, dep, mun, comb, servicio, tanque, precio, espera, an, al, letra, busca }));

/** 96 personas al azar (semilla fija) que no se usan para ajustar. Lo que esperan sale de los datos, sin pasar por la app. */
export function control(d) {
  let s = 20261223; const az = (n) => { s = (s * 48271) % 2147483647; return s % n; }, de = (a) => a[az(a.length)];
  const cap = Object.keys(d.capital).sort(), f = Object.keys(d.departamentos).sort().at(-1), deps = Object.keys(d.referencia.municipios);
  return Array.from({ length: 96 }, (_, i) => {
    const dep = az(3) ? de(deps) : 'Guatemala', m = de(d.referencia.municipios[dep]), comb = az(3), servicio = de(['a', 'a', 'c']);
    const mueve = (x) => d.capital[cap.at(-1)][comb] - d.capital[cap.filter((y) => y <= x).at(-1)][comb];
    const ref = m[comb + 1] + mueve(d.referencia.fecha) + (servicio === 'c' ? 1 : 0), prom = d.departamentos[f][dep][servicio][comb] + mueve(f), alto = Math.max(ref, prom);
    // Precios claramente baratos, en el promedio o claramente caros; nadie discute esos tres casos
    const caso = az(3), precio = caso === 0 ? Math.min(ref, prom) - 0.4 : caso === 1 ? prom : alto + 2.5, [an, al] = de([[360, 640], [360, 740], [390, 844], [412, 915]]);
    return { quien: `control ${i + 1}`, idioma: de(['es', 'es', 'es', 'en', 'ko']), dep, mun: m[0], comb, servicio, tanque: 2 + az(24), precio, espera: caso === 0 ? ['bueno'] : caso === 1 ? ['bueno', 'normal'] : ['caro'], an, al, letra: de([1, 1, 1.15, 1.3]) };
  });
}
