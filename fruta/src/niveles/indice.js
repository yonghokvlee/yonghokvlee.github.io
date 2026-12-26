import r1 from './region1.js';
export const NIVELES = [...r1];
export const porId = Object.fromEntries(NIVELES.map((n) => [n.id, n]));
