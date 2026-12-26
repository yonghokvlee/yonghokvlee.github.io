// ¿Cuántas veces la app recomendaría un horario que solo tuvo suerte? Uso: node scripts/suerte.mjs [personas]
// Personas inventadas que trabajan mediodía y noche, 6 días por semana, y miran la app todos los días.
import * as C from '../www/js/cuentas.js';
const N = +process.argv[2] || 400; let s = 7; const az = () => (s = (s * 16807) % 2147483647) / 2147483647, gauss = () => Math.sqrt(-2 * Math.log(az())) * Math.cos(2 * Math.PI * az());
for (const [nombre, dia, noche] of [['iguales (Q55 y Q55)', 55, 55], ['noche +15% (Q55 y Q63)', 55, 63], ['noche +30% (Q50 y Q65)', 50, 65], ['noche +60% (Q45 y Q72)', 45, 72]]) {
  const r = Object.fromEntries([14, 28, 56, 84].map(d => [d, { bien: 0, mal: 0, parejo: 0 }]));
  for (let i = 0; i < N; i++) {
    const S = C.nuevo('es', 'GTQ'); let mal = 0, bien = 0, parejo = 0;
    for (let d = 0; d < 84; d++) {
      const f = C.mas('2026-01-05', d); if (d % 7 !== 6) { C.apuntar(S, { f, fr: { d: { e: Math.max(20, Math.round((dia + 7 + gauss() * 15) * 3)), min: 180 }, n: { e: Math.max(20, Math.round((noche + 7 + gauss() * 15) * 4)), min: 240 } }, ech: d % 3 ? 0 : 60, dura: 3, km: 90 }); const q = C.consejo(S, C.mas(f, 1)); if (q.seguro) (q.k === 'n' && noche > dia) ? bien = 1 : mal = 1; parejo = q.parejo ? 1 : 0; }
      if (r[d + 1]) { r[d + 1].bien += bien; r[d + 1].mal += mal; r[d + 1].parejo += parejo; }
    }
  }
  console.log(nombre); for (const d in r) console.log(`  día ${d}: consejo cierto ${Math.round(r[d].bien / N * 100)}%, consejo por suerte ${Math.round(r[d].mal / N * 100)}%, ese día dice "parejos" ${Math.round(r[d].parejo / N * 100)}%`);
}
