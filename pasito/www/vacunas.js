// Esquema de vacunación infantil del MSPAS, Guatemala. Fuente y fecha a la vista en la app.
export const VAC_SRC = { url: "https://ddrisstotonicapan.gob.gt/2026/01/12/esquema-de-vacunacion-del-ministerio-de-salud-publica-y-asistencia-social-en-guatemala-mspas/", pub: "2026-01-12", check: "2026-12-23" };
export const BROTE = { url: "https://saludjuntos.gt/preguntas-frecuentes/", date: "2026-12-21" };
// [id, meses de edad, vacunas es, en, ko]
export const VAC = [
  ["m0", 0, ["Hepatitis B (primeras 24 horas)", "BCG (antes del año)"], ["Hepatitis B (first 24 hours)", "BCG (before age 1)"], ["B형 간염 (태어나고 24시간 안)", "BCG 결핵 (돌 전)"]],
  ["m2", 2, ["Pentavalente y polio, o hexavalente (1.ª)", "Neumococo (1.ª)", "Rotavirus (1.ª)"], ["Pentavalent and polio, or hexavalent (1st)", "Pneumococcal (1st)", "Rotavirus (1st)"], ["5가와 폴리오, 또는 6가 (1차)", "폐렴구균 (1차)", "로타바이러스 (1차)"]],
  ["m4", 4, ["Pentavalente y polio, o hexavalente (2.ª)", "Neumococo (2.ª)", "Rotavirus (2.ª)"], ["Pentavalent and polio, or hexavalent (2nd)", "Pneumococcal (2nd)", "Rotavirus (2nd)"], ["5가와 폴리오, 또는 6가 (2차)", "폐렴구균 (2차)", "로타바이러스 (2차)"]],
  ["m6", 6, ["Pentavalente y polio, o hexavalente (3.ª)", "Influenza (1.ª)"], ["Pentavalent and polio, or hexavalent (3rd)", "Influenza (1st)"], ["5가와 폴리오, 또는 6가 (3차)", "독감 (1차)"]],
  ["m12", 12, ["SPR: sarampión, paperas, rubéola (1.ª)", "Neumococo (refuerzo)", "Influenza (2.ª)"], ["MMR: measles, mumps, rubella (1st)", "Pneumococcal (booster)", "Influenza (2nd)"], ["MMR 홍역·볼거리·풍진 (1차)", "폐렴구균 (추가)", "독감 (2차)"]],
  ["m15", 15, ["Varicela (1.ª)"], ["Chickenpox (1st)"], ["수두 (1차)"]],
  ["m18", 18, ["SPR (2.ª)", "Pentavalente y polio, o hexavalente (refuerzo)"], ["MMR (2nd)", "Pentavalent and polio, or hexavalent (booster)"], ["MMR (2차)", "5가와 폴리오, 또는 6가 (추가)"]],
  ["m48", 48, ["DPT (2.º refuerzo)", "Polio (2.º refuerzo)", "Varicela (refuerzo)"], ["DPT (2nd booster)", "Polio (2nd booster)", "Chickenpox (booster)"], ["DPT (2차 추가)", "폴리오 (2차 추가)", "수두 (추가)"]],
  ["m108", 108, ["VPH, una dosis (de 9 a 16 años)"], ["HPV, one dose (ages 9 to 16)"], ["HPV 1회 (9~16세)"]],
  ["m120", 120, ["Td: tétanos y difteria (refuerzo)"], ["Td: tetanus and diphtheria (booster)"], ["Td 파상풍·디프테리아 (추가)"]],
].map(([id, m, es, en, ko]) => ({ id, m, es, en, ko }));
// Suma meses a "AAAA-MM-DD". Si el mes no tiene ese día, usa el último del mes. Devuelve número de día.
export function addMonths(iso, m) {
  const [y, mo, d] = iso.split("-").map(Number), t = mo - 1 + m, last = new Date(Date.UTC(y, t + 1, 0)).getUTCDate();
  return Math.floor(Date.UTC(y, t, Math.min(d, last)) / 864e5);
}
export function vacPlan(birth, done = [], today) {
  return VAC.map(v => { const d = addMonths(birth, v.m), ok = done.includes(v.id); return { ...v, d, st: ok ? "ok" : d >= today ? "next" : "ask" }; });
}
export const ageMonths = (birth, today) => { let m = 0; while (addMonths(birth, m + 1) <= today) m++; return m; };
