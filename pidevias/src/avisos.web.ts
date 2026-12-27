import type { Estado } from './guardado.ts';
/** El navegador no puede avisar con la app cerrada. Con #avisos en la dirección se ven las pantallas, para revisarlas. */
export const HAY_AVISOS = typeof location !== 'undefined' && location.hash === '#avisos';
export async function pedirAvisos(): Promise<boolean> { return HAY_AVISOS; }
export function programar(_e: Estado, _practicoHoy: boolean) {}
export function alTocarAviso(_f: (id: string) => void) { return () => {}; }
