import type { Datos } from './logica';
/** En la web no hay revisión en segundo plano: el interruptor no se muestra. */
export const HAY_AVISOS = false;
export const activarAvisos = async (_si: boolean, _canal: string, _d: Datos) => false;
