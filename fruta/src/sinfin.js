// El árbol sin fin: pisos cortos con algo que sube, tres corazones y un plato a elegir en cada descanso.
// Aquí solo están las reglas y los números; la pantalla vive en ui.js y la física en motor/mundo.js.
import { crearMundo } from './motor/mundo.js';
import { nivelDe } from './niveles/indice.js';
import { VERDURAS, ENCARGOS, encargo, lleva } from './encargos.js';

export const CORAZONES = 3, TOPE = 6, POR_CORAZON = 20, PISOS = 8; // pisos ya comprobados por región

// Cada plato es uno de los que se sirven en la mesa. [árbol del plato, veces que se puede repetir, qué cambia]
// Los INICIALES están desde el principio; los demás se pueden hallar cuando ya se cocinaron.
export const PODERES = {
  corazon: ['r1a2', 9, () => {}],
  brinco: ['r1a4', 3, (h) => { h.salto *= 1.1; }],
  mano: ['r1a5', 3, (h) => { h.radio *= 1.25; }],
  vaso: ['r1a6', 2, (h) => { h.jugo = (h.jugo || 1) * 1.6; }],
  calma: ['r1a7', 3, (h) => { h.calma = (h.calma || 1) * 0.82; }],
  cascara: ['r1a8', 2, (h) => { h.cascara = (h.cascara || 0) + 1; }],
  sombrilla: ['r1a3', 1, (h) => { h.sombrilla = 1; }],
  iman: ['r1a9', 3, (h) => { h.iman = (h.iman || 60) + 70; }],
  doble: ['r2a3', 1, (h) => { h.doble = 1; }],
  amiga: ['r2a5', 2, (h) => { h.amiga = (h.amiga || 0) + 2; }],
  fiesta: ['r3a2', 2, (h) => { h.fiesta = (h.fiesta || 1) * 1.4; }],
  susto: ['r3a5', 2, (h) => { h.susto = (h.susto || 0) + 70; }],
  hambre: ['r4a3', 2, (h) => { h.hambre = (h.hambre || 0) + 5; }],
  lleno: ['r5a1', 1, (h) => { h.lleno = 1; }],
  oro: ['r6a4', 1, (h) => { h.oro = 1; }],
  cadena: ['r1a10', 3, (h) => { h.cadena = (h.cadena || 0) + 1; }],
  rebote: ['r2a1', 1, (h) => { h.rebote = 1; }],
  furia: ['r2a7', 1, (h) => { h.furia = 1; }],
  bomba: ['r3a1', 1, (h) => { h.bomba = 1; }],
  cohete: ['r7a1', 2, (h) => { h.fuerza *= 1.08; }],
};
export const INICIALES = ['corazon', 'brinco', 'calma', 'cascara', 'iman', 'doble', 'cadena', 'rebote', 'sombrilla', 'furia'];
const PRIMEROS = ['doble', 'iman', 'cadena', 'rebote', 'sombrilla', 'fiesta', 'bomba']; // el primer plato siempre cambia cómo se juega

// Cosas raras que pueden pasar en un piso. El quinto de cada cinco es un descanso: nada sube y todo se come.
export const RAROS = ['noche', 'prisa', 'lluvia', 'ladron', 'pepinos', 'panza', 'trueno'];
// Cada diez pisos no se descansa: espera un jefe ya conocido.
export const esDescanso = (p) => p % 5 === 0;
const JEFES = [2, 3, 4, 5, 6], conJefe = (c) => c.piso % 10 === 0 && !c.enc && JEFES.filter((z) => c.zonas.includes(z + 1));
// Desde el primer piso se oye el agua cerca: quien se queda parado la siente antes de medio minuto.
export const velocidad = (p) => Math.min(300, 30 + p * 3.2 + Math.max(0, p - 7) * 10);

export const nueva = (zonas, semilla) => ({ piso: 1, cor: CORAZONES, tope: CORAZONES, platos: [], frutas: 0, puntos: 0, zonas, s: semilla >>> 0, usados: [] });
// Quien ya llegó lejos arranca a media altura, con un plato por cada dos pisos que se salta.
export function empezar(zonas, semilla, mejor, abiertos) {
  const k = mejor > 0 ? (semilla >>> 3) % zonas.length : 0, c = nueva([...zonas.slice(k), ...zonas.slice(0, k)], semilla), p = Math.min(16, Math.floor(mejor / 2)); if (p < 3) return preparar(c);
  c.desde = c.piso = p + 1 - (esDescanso(p + 1) ? 1 : 0); for (let i = 0; i < Math.floor(p / 2); i++) { const l = ofrecer(c, abiertos); comer(c, l[Math.floor(dado(c) * l.length)]); } return preparar(c);
}
export function dado(c) { c.s = (Math.imul(c.s, 1664525) + 1013904223) >>> 0; return c.s / 4294967296; }

// Decide el piso que viene: región (cambia cada dos pisos), cuál de los comprobados, espejo o no, y si trae sorpresa.
export function preparar(c) {
  const p = c.piso, z = c.zonas[Math.floor((p - 1) / 2) % c.zonas.length], n = Math.min(PISOS, 1 + Math.floor((p - 1) * 0.7));
  const l = []; for (let k = Math.max(1, n - 3); k <= Math.max(n, 3); k++) for (const e of 'tu') { const id = `${e}${z}n${k}`; if (!c.usados.includes(id.slice(1)) && nivelDe(id)) l.push(id); }
  if (p < 6) { const b = l.filter((k) => nivelDe(k).alto < 2500); if (b.length) l.splice(0, 99, ...b); } // los pisos largos esperan a que uno agarre ritmo
  const id = l.length ? l[Math.floor(dado(c) * l.length)] : `t${z}n1`; c.usados.push(id.slice(1)); if (c.usados.length > 16) c.usados.shift();
  const E = encargo(c), J = conJefe(c); if (E) { c.id = E.jefes ? `r${E.jefes[p - 1] || 2}c` : id; c.raro = E.jefes ? 'jefe' : E.raro || null; return c; }
  if (J?.length) { c.id = `r${J[Math.floor(p / 10 - 1) % J.length]}c`; c.raro = 'jefe'; return c; }
  c.id = id; c.raro = esDescanso(p) ? 'descanso' : p > 3 && dado(c) < 0.55 ? RAROS[Math.floor(dado(c) * RAROS.length)] : null; return c;
}
export function ofrecer(c, abiertos) {
  if (!c.platos.length) abiertos = abiertos.filter((k) => PRIMEROS.includes(k));
  const cuenta = (k) => c.platos.filter((q) => q === k).length, l = abiertos.filter((k) => cuenta(k) < PODERES[k][1] && (k !== 'corazon' || c.cor < TOPE)), r = [];
  while (r.length < 3 && l.length) r.push(...l.splice(Math.floor(dado(c) * l.length), 1)); 
  for (const k of ['calma', 'corazon', 'vaso']) if (r.length < 3 && !r.includes(k)) r.push(k); // quien ya comió de todo repite lo que siempre sirve
  return r;
}
export function comer(c, k) { c.platos.push(k); if (k === 'corazon') { c.tope = Math.min(TOPE, Math.max(c.tope, c.cor + 1)); c.cor = Math.min(c.tope, c.cor + 1); } }

export function mundoDe(c, animal) {
  const base = nivelDe(c.id), n = { ...base, sinfin: c.piso, ambiente: { ...base.ambiente } }, raro = c.raro;
  const E = encargo(c), duro = c.piso + (E?.duro || 0);
  n.marea = raro === 'descanso' || raro === 'jefe' || raro === 'panza' ? undefined : { ...base.marea, h0: -190, espera: Math.max(2, 5 - c.piso * 0.5), v: velocidad(duro) * (raro === 'prisa' ? 1.35 : 1) };
  if (raro === 'panza') { n.hambre = Math.max(4.8, 8 - c.piso * 0.18); n.colgantes = n.colgantes.map((q) => (q.clase === 'fruta' && !q.dorada ? { ...q, renace: 7 } : q)); } // nada sube: lo que apura es el hambre
  if (raro === 'trueno') { n.tormenta = Math.max(4.4, 6.8 - c.piso * 0.12); n.ambiente.oscuro = 360; }
  if (raro === 'noche') n.ambiente.oscuro = 340; if (raro === 'lluvia') n.ambiente.lluvia = 1; if (raro === 'ladron') n.ladron = 1;
  if (raro === 'descanso') { n.colgantes = n.colgantes.filter((q) => q.clase !== 'verdura'); n.andantes = []; }
  if (raro === 'pepinos') n.colgantes = n.colgantes.map((q, i) => (q.clase === 'verdura' || q.dorada || i % 5 ? q : { ...q, dorada: true, extra: true })); // algunos se volvieron dorados
  if (E) { if (E.luna) n.ambiente.g = E.luna; if (E.sombra) n.sombra = E.sombra; if (E.oscuro) n.ambiente.oscuro = 340; if (E.ladron) n.ladron = E.ladron; if (E.limpio) n.limpio = 1; }
  const m = crearMundo(n, animal); for (const k of c.platos) PODERES[k][2](m.hab);
  m.yaSalvo = !!c.salvo; if (m.hab.sombrilla) n.ambiente.paraguas = 1; m.cor = c.cor; m.corTope = c.tope; m.cuentaCor = c.frutas % paga(c); m.paga = paga(c); m.cascaras = m.hab.cascara || 0; m.amigas = m.hab.amiga || 0; if (m.hab.lleno || raro === 'descanso') m.jugo = 1;
  return m;
}
export const paga = (c) => POR_CORAZON + Math.max(0, c.piso - 8) * 2 - 5 * c.platos.filter((k) => k === 'hambre').length;
// Al terminar un piso (o la partida) se guarda lo ganado en la partida.
// Un piso sin un solo golpe devuelve un corazón: jugar con cuidado también es una manera de llegar lejos.
export function sumar(c, m) { if (c.enc && !['sube', 'jefes'].includes(encargo(c).meta[0])) c.lleva = lleva(c, m); c.salvo = m.yaSalvo; c.sano = !!m.terminado && m.cor < m.corTope && (c.raro === 'descanso' || !m.golpes); c.cor = m.cor + (c.sano ? 1 : 0); c.tope = m.corTope; c.puntos += m.puntos; c.frutas += m.comidas || 0; return c; }
// Una subida por encargo: sin elegir platos, con las reglas de quien lo pide.
export function porEncargo(quien, i, zonas, semilla) {
  // Cada verdura recibe en su propia tierra: así ningún encargo empieza igual que otro.
  const casa = ENCARGOS[quien][i].casa || VERDURAS.indexOf(quien) + 1, c = nueva([casa, ...zonas.filter((z) => z !== casa)], semilla); c.enc = [quien, i]; const E = encargo(c); c.cor = c.tope = E.cor || CORAZONES; for (const k of E.platos || []) c.platos.push(k); return preparar(c);
}
