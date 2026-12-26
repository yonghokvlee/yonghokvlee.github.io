// Los encargos de las verduras: cada jefe que ya se hizo amigo pide tres cosas en el árbol sin fin, y cada una cambia las reglas.
// meta: [qué, cuánto] · platos: lo que ya se comió al empezar · raro: la sorpresa de todos los pisos · cor: corazones
// luna: gravedad floja · sombra: segundos de retraso · oscuro: noche encima de otra sorpresa · duro: pisos que se suman a la velocidad · limpio: un mordisco y se acabó
export const VERDURAS = ['pepino', 'brocoli', 'cebolla', 'remolacha', 'berenjena', 'chile', 'zanahoria', 'repollo'];
export const ENCARGOS = {
  pepino: [{ meta: ['sube', 3], platos: ['brinco', 'brinco', 'cascara'] }, { meta: ['fruta', 35], platos: ['cadena', 'cadena'] }, { meta: ['sube', 4], cor: 1, platos: ['cascara'] }],
  brocoli: [{ meta: ['sube', 4], luna: 0.5 }, { meta: ['casi', 8], platos: ['doble'] }, { meta: ['sube', 5], luna: 0.5, raro: 'noche', platos: ['sombrilla'] }],
  cebolla: [{ meta: ['sube', 4], raro: 'lluvia', platos: ['cascara'] }, { meta: ['sube', 2], limpio: 1, casa: 1, platos: ['doble', 'calma'] }, { meta: ['sube', 5], raro: 'prisa', platos: ['susto', 'cohete'] }],
  remolacha: [{ meta: ['sube', 4], raro: 'noche' }, { meta: ['racha', 9], platos: ['mano', 'doble'] }, { meta: ['sube', 5], raro: 'ladron', oscuro: 1, platos: ['doble'] }],
  berenjena: [{ meta: ['sube', 4], sombra: 3 }, { meta: ['zas', 25], platos: ['susto'] }, { meta: ['sube', 5], sombra: 2.6, oscuro: 1, platos: ['brinco'] }],
  chile: [{ meta: ['frenesi', 4], platos: ['vaso', 'vaso', 'fiesta'] }, { meta: ['sube', 6], platos: ['rebote', 'doble', 'cohete'], duro: 5 }, { meta: ['sube', 5], cor: 1, platos: ['oro', 'cascara', 'furia'] }],
  zanahoria: [{ meta: ['atrapa', 4], ladron: 2, platos: ['brinco'] }, { meta: ['oro', 10], raro: 'pepinos', platos: ['doble'] }, { meta: ['sube', 6], duro: 5, platos: ['calma', 'cohete'] }],
  repollo: [{ meta: ['fruta', 40], platos: ['mano', 'mano', 'iman', 'iman'] }, { meta: ['jefes', 3], jefes: [2, 4, 6], cor: 5 }, { meta: ['sube', 7], duro: 2, cor: 5, platos: ['doble', 'iman', 'calma'] }],
};
export const encargo = (c) => (c?.enc ? ENCARGOS[c.enc[0]][c.enc[1]] : null);
// Cuánto lleva: lo de los pisos anteriores más lo del piso en curso.
const mide = { fruta: (m) => m.comidas || 0, casi: (m) => m.casi, zas: (m) => m.zas, frenesi: (m) => m.fiestas || 0, atrapa: (m) => m.atrapados || 0, oro: (m) => m.doradas };
export function lleva(c, m) {
  const [q] = encargo(c).meta; if (q === 'sube' || q === 'jefes') return c.piso - 1 + (m?.terminado ? 1 : 0);
  return q === 'racha' ? Math.max(c.lleva || 0, m?.comboMax || 0) : (c.lleva || 0) + (m ? mide[q](m) : 0);
}
