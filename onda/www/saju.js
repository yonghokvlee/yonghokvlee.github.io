// Calendario coreano: los cuatro pilares (saju) y el día del cholq'ij maya. Sin red y sin librerías.
export const mod = (a, n) => ((a % n) + n) % n;
// Día juliano al mediodía de una fecha del calendario común.
export const jdn = (y, m, d) => Math.round(Date.UTC(y, m - 1, d) / 864e5) + 2440588;
export const fecha = j => { const d = new Date((j - 2440588) * 864e5); return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()]; };
export const hoyJ = (d = new Date()) => jdn(d.getFullYear(), d.getMonth() + 1, d.getDate());

// Pilares como número 0-59: tronco = n % 10, rama = n % 12.
export const pilarDia = j => mod(j + 49, 60);

// Longitud aparente del sol en grados (Meeus, precisión cercana a 0.01°, unos 15 minutos de reloj).
export function sol(jd) {
  const r = Math.PI / 180, T = (jd - 2451545) / 36525, M = (357.52911 + 35999.05029 * T) * r;
  const c = (1.914602 - 0.004817 * T) * Math.sin(M) + (0.019993 - 0.000101 * T) * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M);
  return mod(280.46646 + 36000.76983 * T + c - 0.00569 - 0.00478 * Math.sin((125.04 - 1934.136 * T) * r), 360);
}

// Minutos de diferencia con UTC en ese lugar y momento (toma en cuenta los horarios de verano pasados).
function desfase(ms, zona) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: zona, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(ms).map(x => [x.type, +x.value]));
  return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - ms) / 6e4);
}

// h = hora 0-23 o null si no se sabe. El año y el mes coreanos cambian con el sol, no el 1 de enero.
export function pilares({ y, m, d, h = null }, zona = "America/Guatemala") {
  const local = Date.UTC(y, m - 1, d, h ?? 12);
  const jd = (local - desfase(local, zona) * 6e4) / 864e5 + 2440587.5, L = sol(jd);
  const anio = y - (m < 3 && L < 315 && L > 180 ? 1 : 0); // ipchun: el sol llega a 315° cerca del 4 de febrero
  const pa = mod(anio - 4, 60), n = Math.floor(mod(L - 315, 360) / 30); // n = 0 es el mes del tigre
  const pm = mes60(mod((pa % 5) * 2 + 2 + n, 10), mod(n + 2, 12));
  const pd = pilarDia(jdn(y, m, d) + (h === 23 ? 1 : 0)); // a las 23 empieza el día siguiente
  let ph = null;
  if (h !== null) { const r = Math.floor(mod(h + 1, 24) / 2); ph = mes60(mod((pd % 5) * 2 + r, 10), r); }
  return { a: pa, m: pm, d: pd, h: ph };
}
const mes60 = (t, r) => { for (let i = t; i < 60; i += 10) if (i % 12 === r) return i; return null; };

export const TRONCOS = "甲乙丙丁戊己庚辛壬癸", RAMAS = "子丑寅卯辰巳午未申酉戌亥";
export const TR_KO = "갑을병정무기경신임계", RA_KO = "자축인묘진사오미신유술해";
export const elemT = t => Math.floor(t / 2);                         // 0 madera 1 fuego 2 tierra 3 metal 4 agua
export const elemR = r => [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4][r];
export function balance(p) { const c = [0, 0, 0, 0, 0]; for (const x of [p.a, p.m, p.d, p.h]) if (x !== null) { c[elemT(x % 10)]++; c[elemR(x % 12)]++; } return c; }

// Las diez relaciones entre mi tronco y el del día.
// 0 par 1 rival 2 creación 3 expresión 4 oportunidad 5 cosecha 6 reto 7 orden 8 intuición 9 cuidado
export const relacion = (yo, otro) => mod(elemT(otro) - elemT(yo), 5) * 2 + ((yo ^ otro) & 1);
// Relación entre dos ramas: 0 igual 1 armonía 2 equipo 3 choque 4 roce 5 neutra
export function ramas(a, b) {
  if (a === b) return 0;
  if (mod(a + b, 12) === 1) return 1;
  if (mod(a - b, 4) === 0) return 2;
  if (mod(a - b, 6) === 0) return 3;
  if (mod(a + b, 12) === 7 || (a % 3 === b % 3)) return 4;
  return 5;
}
// Entre dos personas: 0 iguales 1 yo le doy 2 yo le marco límites 3 me marca límites 4 me da 5 unión especial
export const vinculo = (a, b) => mod(a - b, 10) === 5 ? 5 : mod(elemT(b) - elemT(a), 5);

// Cholq'ij con la correlación GMT (584283): 21-12-2012 = 4 Ajpu'.
export const NAWALES = ["Imox", "Iq'", "Aq'ab'al", "K'at", "Kan", "Kame", "Kej", "Q'anil", "Toj", "Tz'i'", "B'atz'", "E", "Aj", "I'x", "Tz'ikin", "Ajmaq", "No'j", "Tijax", "Kawoq", "Ajpu'"];
export const nawal = j => ({ n: mod(j - 584283 + 3, 13) + 1, s: mod(j - 584283 + 19, 20) });
