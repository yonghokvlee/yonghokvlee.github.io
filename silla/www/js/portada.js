// Portada de la primera vez: el día se pinta a brochazos de esmalte y queda un rato libre por llenar.
import { T, fHora } from './textos.js';
import { OFICIOS } from './core.js';

/** Brochazo: entra por la izquierda y termina con las cerdas abiertas. */
function brocha(w, h, s) {
  let r = s * 7919 + 17; const az = () => (r = r * 48271 % 2147483647) / 2147483647, n = 13, p = [`M-30 ${2 + az() * 3}`, `C${w * .3} ${-2 + az() * 4} ${w * .6} ${2 + az() * 4} ${w - 14} ${az() * 3}`];
  for (let i = 0; i <= n; i++) { const y = i * h / n, x = w - 16 + Math.sin(i / n * Math.PI) * 13; const a = x + az() * 8, b = x - 3 - az() * az() * 30, u = h / n; p.push(`L${a.toFixed(1)} ${(y + u * .1).toFixed(1)}`); if (i < n) p.push(`Q${(a - 2).toFixed(1)} ${(y + u * .4).toFixed(1)} ${b.toFixed(1)} ${(y + u * (.5 + az() * .25)).toFixed(1)}`); }
  p.push(`C${w * .6} ${h + 2 - az() * 4} ${w * .3} ${h + 2} -30 ${h - az() * 4}Z`); return p.join('');
}
export const trazo = (w, h, s, color) => `<path d="${brocha(w, h, s)}" fill="${color}"/>`;

const GENTE = { es: ['Karla', 'Andrea', 'Doña Marta', 'Sofi'], en: ['Karla', 'Andrea', 'Martha', 'Sophie'], ko: ['김서연', '최수민', '박지현', '정하나'] }, ELLOS = { es: ['Diego', 'Luis', 'Don Beto', 'Óscar'], en: ['Diego', 'Luke', 'Ben', 'Oscar'], ko: ['김민준', '이도윤', '박성호', '최준영'] };

export function portada(l, v, COLORES) {
  const x = T[l], of = v[0], q = OFICIOS[of], n = (of === 'barberia' ? ELLOS : GENTE)[l], tono = [1, 7, 3, 5], W = [296, 232, 240, 268], hs = [540, 630, 780, 900], H = 60, G = 72;
  const fila = i => { const [f, t] = COLORES[tono[i]], k = i === 2; return `<g transform="translate(0 ${i * G})"><g class="${k ? 'ultimo' : 'brochazo'}" style="--i:${i}">${trazo(W[i], H, i + 3, f)}<path d="M-20 13C${W[i] * .3} 9 ${W[i] * .6} 14 ${W[i] - 46} 11" stroke="#fff" stroke-opacity=".38" stroke-width="3.500" fill="none" stroke-linecap="round"/><text x="24" y="33" fill="${t}" class="n">${n[i]}</text><text x="24" y="50" fill="${t}" class="s">${fHora(l, hs[i])} · ${x.srv[q[i % q.length][0]]}</text></g>${k ? `<g class="pincel"><path d="M${W[2] - 12} 5C${W[2] + 18} 6 ${W[2] + 34} 15 ${W[2] + 46} 19V41C${W[2] + 34} 45 ${W[2] + 18} 54 ${W[2] - 12} 55C${W[2] - 4} 40 ${W[2] - 4} 20 ${W[2] - 12} 5Z" fill="#241014"/><path d="M${W[2] - 12} 5C${W[2] + 6} 6 ${W[2] + 14} 9 ${W[2] + 20} 11V49C${W[2] + 14} 51 ${W[2] + 6} 54 ${W[2] - 12} 55C${W[2] - 4} 40 ${W[2] - 4} 20 ${W[2] - 12} 5Z" fill="${f}"/><rect x="${W[2] + 46}" y="24" width="34" height="12" fill="#CFC8CA"/><rect x="${W[2] + 78}" y="10" width="220" height="40" rx="5" fill="#160B0E"/><rect x="${W[2] + 82}" y="15" width="212" height="5" rx="2.500" fill="#fff" opacity=".2"/></g>` : ''}</g>`; };
  return `<svg class="cuadro" viewBox="0 -10 360 306" preserveAspectRatio="xMinYMid meet" aria-hidden="true"><g transform="rotate(-5 180 150)">${[0, 1, 3, 2].map(fila).join('')}</g></svg>`;
}
