const num = (s: string) => Number(s.replace(/,/g, '').replace('−', '-'));
const escribe = (n: number) => { const [a, b] = String(Math.abs(+n.toFixed(2))).split('.'); return `${n < 0 ? '−' : ''}${a.replace(/\B(?=(\d{3})+$)/g, ',')}${b ? `.${b}` : ''}`; };
const HACE: Record<string, (a: number, b: number) => number> = { '×': (a, b) => a * b, '÷': (a, b) => a / b, '+': (a, b) => a + b, '−': (a, b) => a - b };
/** Con qué otra operación se confunde cada una, de la más común a la menos. */
const CONFUNDE: Record<string, string> = { '×': '+÷', '÷': '×−', '+': '−×', '−': '+÷' };
/** Parte «180 ÷ 3 = 60 km/h» en la cuenta, la respuesta y tres opciones de menor a mayor. undefined: el paso no termina en un solo número. */
export function partirCuenta(paso: string): { antes: string; ok: string; op: string[] } | undefined {
  const x = /^([^=:,]*\d[^=:,]*) = (−?\d[\d,]*(?:\.\d+)?)((?: ?[^\d\s=.,:]+)?)$/.exec(paso); if (!x) return undefined;
  const [, antes, n, unidad] = x, v = num(n), c = /^(−?\d[\d,.]*) ([×÷+−]) (−?\d[\d,.]*)$/.exec(antes), vecinas = c ? [...CONFUNDE[c[2]]].map((o) => HACE[o](num(c[1]), num(c[3]))) : [];
  // Otra operación da el error típico; si sale algo absurdo (cien veces más grande o con decimales), el doble o la mitad.
  const sale: number[] = [], sirve = (y: number) => Number.isFinite(y) && y !== v && !sale.includes(y) && (Number.isInteger(v) ? Number.isInteger(y) : +y.toFixed(2) === y) && (y < 0) === (v < 0) && y !== 0 && y / v < 100 && y / v > 0.01;
  for (const y of [...vecinas, v * 2, v / 2, v + 10, v + 1, v * 10]) if (sale.length < 2 && sirve(y)) sale.push(y);
  const con = (y: number) => `${escribe(y)}${unidad}`;
  return sale.length === 2 ? { antes, ok: con(v), op: [v, ...sale].sort((a, b) => a - b).map(con) } : undefined;
}
