// El mismo juego se llama distinto en cada país, y no en todos se dice "vos". Se mira la zona horaria del teléfono
// porque muchos teléfonos de Guatemala traen el español de Estados Unidos o de México.
const ZONA = { Guatemala: "GT", El_Salvador: "SV", Tegucigalpa: "HN", Managua: "NI", Costa_Rica: "CR", Panama: "PA", Mexico_City: "MX", Monterrey: "MX", Merida: "MX", Cancun: "MX", Chihuahua: "MX", Ciudad_Juarez: "MX", Hermosillo: "MX", Mazatlan: "MX", Tijuana: "MX", Bahia_Banderas: "MX", Matamoros: "MX", Ojinaga: "MX", Bogota: "CO", Caracas: "VE", Lima: "PE", La_Paz: "BO", Guayaquil: "EC", Santiago: "CL", Punta_Arenas: "CL", Asuncion: "PY", Montevideo: "UY", Buenos_Aires: "AR", Santo_Domingo: "DO", Puerto_Rico: "PR", Havana: "CU", Madrid: "ES", Canary: "ES",
  New_York: "US", Chicago: "US", Denver: "US", Phoenix: "US", Los_Angeles: "US", Detroit: "US" };
export const pais = (zona, lengua = "") => { const z = zona || ""; return /\/Argentina\//.test(z) ? "AR" : ZONA[z.split("/").pop()] || /-([A-Z]{2})$/.exec(lengua)?.[1] || "GT"; };
const NOMBRE = { AR: "tutti frutti", UY: "tutti frutti", PY: "tutti frutti", PE: "tutti frutti", CL: "bachillerato", CO: "stop", VE: "stop", BO: "stop", NI: "stop", CR: "stop", PR: "stop", DO: "stop", ES: "stop" };
export const juego = p => NOMBRE[p] || "basta";
const TU = [["Terminás", "Terminas"], ["ganás", "ganas"], ["Escribila", "Escríbela"], ["Escribí", "Escribe"], ["Tocá", "Toca"], ["Activá", "Activa"], ["Vos", "Tú"], [/(^|[^\p{L}])vos(?!\p{L})/gu, "$1tú"], [/seño(?!\p{L})/gu, "profe"], ["¡Palabra chapina!", "¡De Guatemala!"], [/chapina(s?)$/gu, "de Guatemala"]];
export const frase = p => { const vos = ["GT", "SV", "HN", "NI", "CR", "AR", "UY", "PY"].includes(p), stop = juego(p) === "stop"; return s => { if (!vos) for (const [a, b] of TU) s = s.replaceAll?.(a, b) ?? s; return stop ? s.replaceAll("¡Basta!", "¡Stop!") : s; }; };
// Cambia todas las frases de un idioma, también las que son funciones.
export function adaptar(o, p) { const f = frase(p); for (const k in o) { const v = o[k]; o[k] = typeof v === "string" ? f(v) : typeof v === "function" ? (...a) => f(v(...a)) : v; } return o; }
