// Clave de 4 números para ver las cuentas. Se guarda aparte del cuaderno, solo en este teléfono, y no va en las copias.
// Protege de miradas en el mostrador; no es un cifrado del cuaderno.
import { DIA } from './core.js';
export const FUERA = 2 * 6e4, INTENTOS = 5, PAUSA = 3e4;
const huella = async (sal, pin) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(sal + pin)))].map(b => b.toString(16).padStart(2, '0')).join('');
export async function nueva(pin) { const sal = [...crypto.getRandomValues(new Uint8Array(8))].join('-'); return { sal, h: await huella(sal, pin), mal: 0, hasta: 0 }; }
// bien: abre. espera: demasiados intentos. cancelada: alguien había pedido quitarla y la persona dueña llegó antes.
export async function probar(k, pin, ahora = Date.now()) {
  if (ahora < (k.hasta || 0)) return { espera: Math.ceil((k.hasta - ahora) / 1000) };
  if (await huella(k.sal, pin) !== k.h) { k.mal = (k.mal || 0) + 1; if (k.mal >= INTENTOS) { k.mal = 0; k.hasta = ahora + PAUSA; return { espera: PAUSA / 1000 }; } return {}; }
  const cancelada = !!k.quitar; k.mal = 0; k.hasta = 0; delete k.quitar; return { bien: true, cancelada };
}
// Clave olvidada: se quita sola un día después de pedirlo. Así nadie pierde su cuaderno, y la persona dueña alcanza a enterarse.
export const olvidar = (k, ahora = Date.now()) => { k.quitar ||= ahora + DIA; return k.quitar; };
export const vencida = (k, ahora = Date.now()) => !!k?.quitar && ahora >= k.quitar;
