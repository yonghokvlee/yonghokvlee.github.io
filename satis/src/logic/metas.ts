/** Las tres de cada día: subida, reto y ráfaga. Completarlas da una carpa. Dan una razón para quedarse un poco más, sin castigar a quien solo sube. */
export type Metas = { dia: number; rafaga: boolean; carpa: boolean };
export const SIN_METAS: Metas = { dia: 0, rafaga: false, carpa: false };
export function metasDe(d: { metas: Metas; reto: { dia: number; res: boolean[] }; racha: { ultimo: number } }, dia: number) {
  const subida = d.racha.ultimo === dia, reto = d.reto.dia === dia && d.reto.res.length === 5, rafaga = d.metas.dia === dia && d.metas.rafaga;
  return { subida, reto, rafaga, n: +subida + +reto + +rafaga, cobrada: d.metas.dia === dia && d.metas.carpa };
}
