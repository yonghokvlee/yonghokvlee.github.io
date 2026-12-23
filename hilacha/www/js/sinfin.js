// Nudos sin fin: después de la campaña se inventan en el teléfono, en segundo plano.
import { hacer } from './generador.js';
import { CAMPANA } from './niveles.js';
/** Si un nudo no sale (muy raro), se repite uno ya comprobado de la campaña. */
const respaldo = (i) => CAMPANA[100 + (i * 37) % (CAMPANA.length - 100)];
export function nudoSinFin(i) {
  return new Promise((si) => {
    const directo = () => setTimeout(() => si(hacer('c', i) || respaldo(i)), 30);
    try {
      const w = window.OBRERO ? new Worker(URL.createObjectURL(new Blob([window.OBRERO], { type: 'text/javascript' }))) : new Worker(new URL('./obrero.js', import.meta.url), { type: 'module' });
      const lim = setTimeout(() => { w.terminate(); si(respaldo(i)); }, 60000);
      w.onmessage = (e) => { clearTimeout(lim); w.terminate(); si(e.data || respaldo(i)); }; w.onerror = () => { clearTimeout(lim); w.terminate(); directo(); };
      w.postMessage(i);
    } catch { directo(); }
  });
}
