import { useEffect } from 'react';
import * as Speech from 'expo-speech';
/** Leer en voz alta lo que hay en pantalla, con la voz del teléfono. Cada pantalla deja aquí sus frases y el botón las lee. */
let frases: string[] = [], hablando = false, turno = 0;
const oyen = new Set<(v: boolean) => void>();
const avisa = (v: boolean) => { hablando = v; oyen.forEach((f) => f(v)); };
/** Lo escrito corto se dice completo: «Q500» es «500 quetzales». */
const dicho = (x: string) => x.replace(/Q\s?([\d,]+)/g, '$1 quetzales').replace(/km\/h/g, 'kilómetros por hora').replace(/(\d) ?cm\b/g, '$1 centímetros').replace(/(\d) ?m\b/g, '$1 metros').replace(/\bart\. ?(\d)/g, 'artículo $1').replace(/\bpág\. ?(\d)/g, 'página $1').replace(/…/g, ',');
export const callar = () => { turno++; if (!hablando) return; avisa(false); try { Promise.resolve(Speech.stop()).catch(() => {}); } catch { /* sin voz */ } };
export function hablar() {
  const van = frases.filter(Boolean).map(dicho), mio = ++turno, fin = () => { if (mio === turno) avisa(false); };
  if (!van.length) return; avisa(true);
  try { van.forEach((x, k) => Speech.speak(x, { language: 'es-US', rate: 0.95, onError: fin, ...(k === van.length - 1 && { onDone: fin }) })); } catch { fin(); }
  // Hay teléfonos que no avisan cuando terminan: el botón se apaga solo.
  setTimeout(fin, 3000 + van.join(' ').length * 110);
}
export const alHablar = (f: (v: boolean) => void) => { oyen.add(f); return () => { oyen.delete(f); }; };
/** Lo que se leería ahora. Al cambiar de pregunta o de pantalla, se calla. */
export function useLeible(x: string[]) { useEffect(() => { callar(); frases = x; return () => { callar(); if (frases === x) frases = []; }; }, [x.join('|')]); }
