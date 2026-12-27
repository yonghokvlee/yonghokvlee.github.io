// En la web no hay anuncios. Las pruebas cuentan aquí los cortes que habrían salido.
const g = globalThis as unknown as { cortesVistos?: number };
export async function prepararAnuncios() {}
export const hayAnuncioDePremio = () => false;
export async function mostrarCorte(): Promise<boolean> { g.cortesVistos = (g.cortesVistos ?? 0) + 1; return true; }
export async function mostrarPremio(): Promise<boolean> { return false; }
