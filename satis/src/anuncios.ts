// La primera salida va SIN anuncios y sin la librería de anuncios. Este archivo guarda los lugares donde irían.
// Para encenderlos cuando haya suficiente gente: docs/광고.md y docs/codigo/anuncios-admob.ts.txt.
export async function prepararAnuncios() {}
export const hayAnuncioDePremio = () => false;
export async function mostrarCorte(): Promise<boolean> { return false; }
export async function mostrarPremio(): Promise<boolean> { return false; }
