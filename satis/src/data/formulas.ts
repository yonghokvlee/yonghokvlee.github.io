/** Fórmulas escritas como en el cuaderno: `{arriba}/{abajo}` es una fracción y `√[…]` una raíz. Escritas en un renglón, «(−b ± √(b² − 4ac)) ÷ (2a)» se partían en dos y no se parecían a las del pizarrón. Un renglón por fórmula. */
const TEXTO = `
mat-2-6 | √[12] = √[4] × √[3] = 2√[3]
mat-2-7 | {1}/{2} + {1}/{3} = {3}/{6} + {2}/{6} = {5}/{6} | {2}/{3} × {3}/{4} = {6}/{12} = {1}/{2} | {1}/{2} ÷ {1}/{4} = {1}/{2} × {4}/{1} = 2
mat-3-0 | {2}/{3} = {x}/{12} | x = {2 × 12}/{3} = 8
mat-5-1 | x = {−b ± √[b² − 4ac]}/{2a}
mat-5-4 | P = 2a + 2b | a = {P − 2b}/{2}
mat-6-2 | {x² − 16}/{x + 4} = {(x + 4)(x − 4)}/{x + 4} = x − 4
mat-7-2 | m = {y₂ − y₁}/{x₂ − x₁}
mat-7-3 | x del vértice = {−b}/{2a}
mat-9-2 | c = √[a² + b²] | a = √[c² − b²]
mat-9-3 | sen = {opuesto}/{hipotenusa} | cos = {adyacente}/{hipotenusa} | tan = {opuesto}/{adyacente}
mat-9-4 | {a}/{sen A} = {b}/{sen B} | c² = a² + b² − 2ab cos C
mat-10-1 | media = {suma de los datos}/{cuántos son}
mat-10-4 | probabilidad = {casos que sirven}/{casos posibles}
mat-10-5 | nPr = {n!}/{(n − r)!}
mat-10-6 | nCr = {n!}/{r! (n − r)!}
fis-2-1 | v = {d}/{t}
fis-1-2 | Ax = A cos θ | Ay = A sen θ
fis-1-4 | A · B = AB cos θ | tamaño de A × B = AB sen θ
fis-2-2 | v = v₀ + at
fis-2-3 | a = {v − v₀}/{t} | d = v₀t + {1}/{2} at² | v² = v₀² + 2ad
fis-3-1 | a = {v²}/{r}
fis-4-0 | v = gt | h = {1}/{2} gt²
fis-5-1 | a = {F}/{m}
fis-6-0 | W = F d cos θ | potencia = {W}/{t}
fis-6-1 | K = {1}/{2} mv²
fis-8-1 | v = {m₁v₁ + m₂v₂}/{m₁ + m₂}
qui-1-0 | densidad = {masa}/{volumen}
qui-5-0 | moles = {gramos}/{masa molar}
qui-5-3 | % = {masa del elemento}/{masa molar} × 100
`;
export type Trozo = string | { r: Trozo[] } | { n: Trozo[]; d: Trozo[] };
/** De «x = {a}/{b}» a sus trozos. */
export function partir(s: string): Trozo[] {
  const sale: Trozo[] = [], hasta = (i: number, abre: string, cierra: string) => { let n = 0; for (let k = i; k < s.length; k++) { if (s[k] === abre) n++; if (s[k] === cierra && !--n) return k; } throw new Error(`sin cerrar: ${s}`); };
  let t = ''; const suelta = () => { if (t.trim()) sale.push(t.trim()); t = ''; };
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '√' && s[i + 1] === '[') { suelta(); const f = hasta(i + 1, '[', ']'); sale.push({ r: partir(s.slice(i + 2, f)) }); i = f; }
    else if (s[i] === '{') { suelta(); const f = hasta(i, '{', '}'), g = hasta(f + 2, '{', '}'); sale.push({ n: partir(s.slice(i + 1, f)), d: partir(s.slice(f + 3, g)) }); i = g; }
    else t += s[i];
  }
  suelta(); return sale;
}
export const FORMULAS: Record<string, string[]> = Object.fromEntries(TEXTO.trim().split('\n').map((l) => { const [k, ...f] = l.split(' | '); return [k, f]; }));
/** Cómo se lee en voz alta. */
export const leida = (s: string) => s.replace(/\{([^{}]*)\}\/\{([^{}]*)\}/g, '($1) entre ($2)').replace(/√\[([^\]]*)\]/g, 'raíz de ($1)').replace(/\{([^{}]*)\}\/\{([^{}]*)\}/g, '($1) entre ($2)');
