// El libro de la obra: cada compra es un recibo ({ f, k, et, pago, xs: [{ id, n, p, et, kg }] }) y no cambia sola.
// k dice cómo se anotó: 'marca' (tocó el cuadro), 'parte' (escribió cuánto) o 'etapa' (compró todo lo de una etapa).
// pago es lo que se pagó en total; sin él, vale la suma de cantidad por precio.
export const vale = c => c.pago ?? c.xs.reduce((a, x) => a + x.n * (x.p || 0), 0);
export const sinValor = c => c.pago === undefined && c.xs.some(x => x.p === undefined);
export const gasto = cs => cs.reduce((a, c) => a + vale(c), 0);
// Lo marcado en la lista completa no es de una etapa: si la obra crece, llena primero las que se construyen antes.
// El cemento se guarda con el peso de su saco: si después cambia el saco, los kilos comprados son los mismos
export const cosas = (cs, saco) => cs.flatMap(c => (c.k === 'marca' && !c.et && !c.parte ? c.xs.map(x => ({ ...x, et: '' })) : c.xs)).map(x => (x.kg && x.kg !== saco ? { ...x, n: x.n * x.kg / saco } : x));
export const reunir = xs => { const m = {}; for (const { id, n } of xs) m[id] = +((m[id] || 0) + n).toFixed(2); return m; };
// Quitar la marca borra solo lo que se anotó marcando; lo escrito a mano y los recibos de etapa se quedan
// Marcado en la lista completa y quitado en una etapa: sale solo lo de esa etapa, con su parte de lo pagado
export const desmarcar = (cs, id, et = '') => {
  const u = cs.findLast(c => c.k === 'marca' && c.xs[0].id === id && (!et || c.xs.some(x => x.et === et))); if (!u) return cs; const quedan = et ? u.xs.filter(x => x.et !== et) : []; if (!quedan.length) return cs.filter(c => c !== u);
  const suma = xs => xs.reduce((a, x) => a + x.n, 0); return cs.map(c => (c === u ? { ...u, xs: quedan, parte: true, ...(u.pago === undefined ? {} : { pago: +(u.pago * suma(quedan) / suma(u.xs)).toFixed(2) }) } : c));
};
// El primer precio que se pone queda fijo en lo que se compró sin saberlo
export const ponerPrecio = (cs, id, p) => { if (p) for (const c of cs) if (c.pago === undefined) for (const x of c.xs) if (x.id === id && x.p === undefined) x.p = p; };
// De los formatos de antes
export const alDia = o => (o.compras || Object.entries(o.comprado || {}).map(([id, n]) => ({ id, n }))).filter(c => c.xs || c.id).map(c => (c.xs ? c : { f: c.f, k: 'parte', et: c.et || '', xs: [{ id: c.id, n: c.n, et: c.et || '', ...(c.p === undefined ? {} : { p: c.p }) }] }));
