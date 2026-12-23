import type { Estado } from './guardado.ts';
export const HAY_AVISOS = false;
export async function pedirAvisos(): Promise<boolean> { return false; }
export async function programar(_e: Estado, _practicoHoy: boolean) {}
