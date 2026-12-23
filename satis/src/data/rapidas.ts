import { entero, mezclar, uno, type Azar } from '../logic/azar.ts';
import { ELEMENTOS } from './quimica.ts';
import type { Materia } from './tipos.ts';

/** Preguntas de un vistazo para la neblina. Salen de listas y de números al azar, así no gastan las preguntas de la subida ni se repiten pronto.
 *  `k`: de qué trata; con eso se evita que vuelva a salir. `n`: 1 fácil, 3 difícil. */
export type Rapida = { m: Materia; n: 1 | 2 | 3; q: string; ok: string; no: string[]; k: string; x: string };
type Clase = { id: string; m: Materia; n: 1 | 2 | 3; hacer: (r: Azar) => Omit<Rapida, 'm' | 'n' | 'k'> & { k: string } };
const G: Clase[] = [];
const g = (m: Materia, n: 1 | 2 | 3, id: string, hacer: Clase['hacer']) => G.push({ id: `${m}-${id}`, m, n, hacer });
const tres = (l: readonly string[], r: Azar, sin: readonly string[] = []) => mezclar([...new Set(l)].filter((x) => !sin.includes(x)), r).slice(0, 3);
const w = (s: string) => s.split(' ');
/** Parejas: cada incorrecta es la respuesta de otra pareja de la misma lista. */
const parejas = (m: Materia, n: 1 | 2 | 3, id: string, l: readonly (readonly [string, string])[], q: (a: string) => string, x: (a: string, b: string) => string) => g(m, n, id, (r) => { const [a, b] = uno(r, l); return { q: q(a), ok: b, no: tres(l.map((y) => y[1]), r, [b]), k: a, x: x(a, b) }; });
const alReves = (l: readonly (readonly [string, string])[]) => l.map(([a, b]) => [b, a] as const);
/** Grupos: hay que reconocer cuál es del grupo que se pide. */
const grupos = (m: Materia, n: 1 | 2 | 3, id: string, l: Record<string, readonly string[]>, q: (g: string) => string, x: (p: string, g: string) => string, solo = Object.keys(l)) => g(m, n, id, (r) => { const a = uno(r, solo), ok = uno(r, l[a]); return { q: q(a), ok, no: tres(Object.entries(l).filter(([y]) => y !== a).flatMap(([, y]) => y), r), k: ok, x: x(ok, a) }; });

// --- Lenguaje
const ACENTO = {
  aguda: w('café sofá reloj papel color ciudad compás corazón jabón balón doctor pared feliz motor camión limón bambú jamás ajedrez verdad farol avión nariz tambor maní colibrí ratón'),
  grave: w('mesa árbol lápiz azúcar cárcel difícil ventana joven examen volumen imagen cráter dólar fértil ágil libro camisa zapato mármol túnel débil útil ángel césped hábil origen crimen martes'),
  esdrújula: w('música brújula página sábado público médico lágrima círculo teléfono número pájaro máquina rápido plátano químico límite gramática cámara óptimo pólvora régimen sílaba vehículo bolígrafo fábrica código péndulo murciélago'),
};
const DONDE: Record<string, string> = { aguda: 'última', grave: 'penúltima', esdrújula: 'antepenúltima' };
grupos('len', 1, 'acento', ACENTO, (a) => `¿Cuál es ${a}?`, (p, a) => `En «${p}» la fuerza va en la ${DONDE[a]} sílaba: es ${a}.`);
g('len', 2, 'clase-acento', (r) => { const a = uno(r, Object.keys(DONDE)), p = uno(r, ACENTO[a as 'grave']), M = (s: string) => s[0].toUpperCase() + s.slice(1); return { q: `¿Qué clase de palabra es «${p}»?`, ok: M(a), no: [...Object.keys(DONDE), 'sobresdrújula'].filter((y) => y !== a).map(M), k: p, x: `La fuerza va en la ${DONDE[a]} sílaba: es ${a}.` }; });
const LLEVAN = w('lápiz árbol cárcel difícil azúcar camión corazón café música teléfono sábado cráter túnel débil ángel césped jóvenes exámenes jabón avión pájaro rápido imágenes brújula colibrí'), NOLLEVAN = w('examen volumen imagen joven feliz pared reloj origen crimen ciudad nariz color dosis virus lunes tambor farol orden margen verdad papel bondad');
const pelada = (s: string) => s.replace(/[áéíóú]/g, (c) => 'aeiou'['áéíóú'.indexOf(c)]);
g('len', 3, 'tilde', (r) => { const p = uno(r, LLEVAN); return { q: 'Todas van sin tilde a propósito. ¿Cuál la necesita?', ok: pelada(p), no: tres(NOLLEVAN, r), k: p, x: `Se escribe «${p}».` }; });
const ESCRITAS = 'exhibir:exibir hervir:herbir absorber:absorver excepción:exepción exhausto:exausto tejer:teger proteger:protejer crujir:crugir dirigir:dirijir huérfano:uérfano orfanato:horfanato zanahoria:sanahoria almohada:almoada alcohol:alcol vehículo:veículo prohibir:proibir izquierda:isquierda cabeza:cabesa desarrollo:desarroyo ambiente:anbiente invierno:imbierno convencer:combencer también:tanbién subrayar:subrrayar enredar:enrredar honrado:honrrado alrededor:alrrededor sonrisa:sonrrisa conciencia:consiencia consciente:conciente discusión:discución decisión:desición ocasión:ocación necesario:nesesario inhalar:inalar exuberante:exhuberante espontáneo:expontáneo estricto:extricto escéptico:excéptico extranjero:estranjero extraño:estraño explicar:esplicar espectáculo:expectáculo vergüenza:verguenza pingüino:pinguino guitarra:gitarra ceniza:senisa trayecto:trallecto leyendo:lellendo gallina:gayina viaje:viage lenguaje:lenguage mensaje:mensage hereje:herege jirafa:girafa gimnasio:jimnasio movimiento:mobimiento obvio:ovio observar:obserbar rebaño:revaño árbitro:árvitro'.split(' ').map((x) => x.split(':') as [string, string]);
g('len', 2, 'escrita', (r) => { const [a, b] = uno(r, ESCRITAS); return { q: '¿Cuál está bien escrita?', ok: a, no: [b, ...tres(ESCRITAS.map((y) => y[1]), r, [b]).slice(0, 2)], k: a, x: `Se escribe «${a}».` }; });
g('len', 3, 'error', (r) => { const [a, b] = uno(r, ESCRITAS); return { q: '¿Cuál tiene un error?', ok: b, no: tres(ESCRITAS.map((y) => y[0]), r, [a]), k: a, x: `Se escribe «${a}».` }; });
const CLASES = {
  'un sustantivo': w('libertad montaña cuaderno volcán puente ternura maíz camión silencio justicia hormiga taller paciencia bosque'), 'un verbo': w('correr pensar subir escribir dormir cantar vender construir olvidar traer leer medir sembrar abrir'),
  'un adjetivo': w('amargo veloz enorme frágil tímido áspero útil profundo generoso lento hermoso cruel ágil barato feroz sabroso antiguo'), 'un adverbio': w('ayer aquí lentamente nunca siempre allá despacio felizmente tampoco anoche rápidamente'), 'una preposición': w('ante con desde hacia para sin según tras'), 'una conjunción': w('y pero aunque porque ni'),
};
grupos('len', 1, 'clase', CLASES, (a) => `¿Cuál es ${a}?`, (p, a) => `«${p}» es ${a}.`);
const IGUALES: Record<string, string> = {
  verbos: 'acatar:obedecer anhelar:desear culminar:terminar demorar:tardar derrochar:malgastar divulgar:difundir erradicar:eliminar eximir:liberar indagar:investigar mermar:disminuir ofuscar:confundir suscitar:provocar vacilar:dudar sosegar:calmar albergar:alojar',
  nombres: 'cautela:prudencia concordia:armonía desdén:desprecio estrépito:ruido hábito:costumbre júbilo:alegría pericia:habilidad quimera:ilusión tedio:aburrimiento vigor:fuerza yerro:error zozobra:angustia cúspide:cima óbito:muerte',
  adjetivos: 'apacible:tranquilo audaz:atrevido austero:sencillo colosal:gigantesco diáfano:transparente ecuánime:justo escuálido:flaco esporádico:ocasional fidedigno:confiable idóneo:adecuado indolente:perezoso insólito:raro lúgubre:sombrío nocivo:dañino opulento:rico primordial:fundamental pulcro:limpio recóndito:escondido remoto:lejano sagaz:astuto senil:viejo trivial:insignificante ufano:orgulloso intacto:entero',
};
for (const [t, s] of Object.entries(IGUALES)) { const l = w(s).map((x) => x.split(':') as [string, string]); parejas('len', 2, `igual-${t}`, l, (a) => `¿Qué significa «${a}»?`, (a, b) => `«${a}» y «${b}» son sinónimos.`); parejas('len', 3, `culta-${t}`, alReves(l), (a) => `Una palabra más formal para «${a}» es…`, (a, b) => `«${b}» y «${a}» son sinónimos.`); }
const CONTRARIOS = w('escaso:abundante fértil:estéril tacaño:generoso humilde:arrogante interno:externo diurno:nocturno dócil:rebelde nítido:borroso áspero:liso lento:veloz antiguo:moderno culpable:inocente complejo:simple sólido:frágil previo:posterior vacío:lleno oscuro:luminoso optimista:pesimista público:privado legal:ilícito rural:urbano superfluo:necesario').map((x) => x.split(':') as [string, string]);
parejas('len', 1, 'contrario', CONTRARIOS, (a) => `Lo contrario de «${a}» es…`, (a, b) => `«${b}» es el antónimo de «${a}».`); parejas('len', 1, 'contrario2', alReves(CONTRARIOS), (a) => `Lo contrario de «${a}» es…`, (a, b) => `«${b}» es el antónimo de «${a}».`);
grupos('len', 2, 'hiato', { hiato: w('poeta caer león teatro héroe país raíz día maíz baúl búho tío oído río caída'), diptongo: w('cuaderno tierra peine aire puerta ciudad causa viento cuidado deuda aceite nieve radio guante piano') }, (a) => `¿Cuál tiene ${a}?`, (p, a) => (a === 'hiato' ? `En «${p}» las dos vocales van en sílabas distintas.` : `En «${p}» las dos vocales suenan en la misma sílaba.`));
const RAICES = 'bio-:vida geo-:tierra hidro-:agua crono-:tiempo foto-:luz termo-:calor zoo-:animal neuro-:nervio hemo-:sangre cardio-:corazón dermo-:piel micro-:pequeño poli-:muchos mono-:uno tele-:lejos pseudo-:falso -fobia:miedo -logía:estudio -cracia:gobierno -grafía:escritura odonto-:diente demo-:pueblo'.split(' ').map((x) => x.split(':') as [string, string]);
parejas('len', 2, 'raiz', RAICES, (a) => `«${a}» quiere decir…`, (a, b) => `«${a}» viene del griego y significa ${b}.`);

// --- Matemática, de cabeza
const N = (n: number) => String(n).replace('-', '−').replace(/\B(?=(\d{3})+$)/g, ',');
const cerca = (ok: number, tip: number[], u = ''): string[] => { const s: string[] = []; for (const y of [...tip, ok + 1, ok - 1, ok + 2, ok + 10, ok + 3]) { const t = N(y) + u; if (Number.isInteger(y) && y >= 0 && y !== ok && !s.includes(t)) s.push(t); } return s.slice(0, 3); };
const cuenta = (m: Materia, n: 1 | 2 | 3, id: string, f: (r: Azar) => [string, number, number[], string, string?]) => g(m, n, id, (r) => { const [q, ok, tip, x, u = ''] = f(r); return { q, ok: N(ok) + u, no: cerca(ok, tip, u), k: q, x }; });
cuenta('mat', 1, 'por', (r) => { const a = entero(r, 6, 12), b = entero(r, 3, 9); return [`${a} × ${b}`, a * b, [a * b + a, a * b - b, a * (b - 1)], `${a} × ${b} = ${a * b}`]; });
cuenta('mat', 1, 'mas', (r) => { const a = entero(r, 26, 78), b = entero(r, 15, 67); return [`${a} + ${b}`, a + b, [a + b - 10, a + b + 10, a + b + 1], `${a} + ${b} = ${a + b}`]; });
cuenta('mat', 1, 'menos', (r) => { const b = entero(r, 15, 48), a = b + entero(r, 14, 45); return [`${a} − ${b}`, a - b, [a - b + 10, a - b - 10, a - b + 2], `${a} − ${b} = ${a - b}`]; });
cuenta('mat', 2, 'pct', (r) => { const p = uno(r, [5, 10, 20, 25, 50, 75]), t = entero(r, 2, 15) * 20; return [`${p} % de ${t}`, (p * t) / 100, [(p * t) / 50, t / 10, t - (p * t) / 100], `${p} % de ${t} = ${(p * t) / 100}`]; });
cuenta('mat', 2, 'cuadrado', (r) => { const a = entero(r, 7, 15); return [`${a}²`, a * a, [2 * a, a * a + a, a * a - a], `${a}² = ${a} × ${a} = ${a * a}`]; });
cuenta('mat', 2, 'raiz', (r) => { const a = entero(r, 6, 16); return [`√${a * a}`, a, [a + 2, a - 1, a + 4], `${a} × ${a} = ${a * a}`]; });
cuenta('mat', 2, 'orden', (r) => { const a = entero(r, 3, 15), b = entero(r, 2, 9), c = entero(r, 2, 9); return [`${a} + ${b} × ${c}`, a + b * c, [(a + b) * c, a + b + c, a * b + c], `Primero ${b} × ${c} = ${b * c}, luego + ${a}.`]; });
cuenta('mat', 2, 'x', (r) => { const a = entero(r, 2, 9), x = entero(r, 2, 12), b = entero(r, 1, 12); return [`${a}x + ${b} = ${a * x + b}. ¿Cuánto vale x?`, x, [a * x, x + b, x + 3], `${a}x = ${a * x}, así que x = ${x}.`]; });
cuenta('mat', 3, 'dosx', (r) => { const x = entero(r, 2, 9), b = entero(r, 2, 4), a = b + entero(r, 1, 4), k = entero(r, 1, 9); return [`${a}x = ${b}x + ${(a - b) * x}. ¿Cuánto vale x?`, x, [(a - b) * x, x + k, a - b], `${a - b === 1 ? '' : a - b}x = ${(a - b) * x}, así que x = ${x}.`]; });
cuenta('mat', 3, 'pot', (r) => { const b = uno(r, [2, 3, 5]), n = entero(r, 3, b === 2 ? 8 : b === 3 ? 4 : 3); return [`${b}${'⁰¹²³⁴⁵⁶⁷⁸⁹'[n]}`, b ** n, [b * n, b ** (n - 1), b ** (n + 1)], `Es ${b} multiplicado ${n} veces por sí mismo: ${b ** n}.`]; });
cuenta('mat', 3, 'neg', (r) => { const a = entero(r, 2, 9), b = entero(r, 2, 9), c = entero(r, 2, 9); return [`${a} − (−${b}) × ${c}`, a + b * c, [Math.abs(a - b * c), (a + b) * c, a + b + c], `(−${b}) × ${c} = −${b * c}, y ${a} − (−${b * c}) = ${a + b * c}.`]; });
cuenta('mat', 1, 'maya', (r) => { const b = entero(r, 1, 3), p = entero(r, 1, 4); return [`Número maya: ${b} ${b > 1 ? 'barras' : 'barra'} y ${p} ${p > 1 ? 'puntos' : 'punto'}`, b * 5 + p, [b + p, b * 10 + p, p * 5 + b], `Barra = 5, punto = 1: ${b * 5 + p}.`]; });
cuenta('mat', 3, 'maya2', (r) => { const a = entero(r, 2, 9), b = entero(r, 1, 19); return [`Número maya: ${a} en el segundo nivel y ${b} en el primero`, a * 20 + b, [a * 10 + b, a + b, a * 5 + b], `${a} × 20 + ${b} = ${a * 20 + b}`]; });
g('mat', 2, 'fraccion', (r) => { const l = [['1/2', '0.5'], ['1/4', '0.25'], ['3/4', '0.75'], ['1/5', '0.2'], ['2/5', '0.4'], ['3/5', '0.6'], ['4/5', '0.8'], ['1/8', '0.125'], ['1/10', '0.1'], ['3/10', '0.3']], [a, b] = uno(r, l); return { q: `${a} en decimal`, ok: b, no: tres(l.map((y) => y[1]), r, [b]), k: a, x: `${a} = ${b}` }; });

// --- Física
const UNIDAD = [['la fuerza', 'newton'], ['el trabajo', 'joule'], ['la potencia', 'watt'], ['la frecuencia', 'hertz'], ['la presión', 'pascal'], ['la carga eléctrica', 'coulomb'], ['la masa', 'kilogramo'], ['la temperatura', 'kelvin'], ['el tiempo', 'segundo'], ['la longitud', 'metro'], ['el voltaje', 'volt'], ['la resistencia eléctrica', 'ohm'], ['la aceleración', 'm/s²'], ['la velocidad', 'm/s'], ['la cantidad de movimiento', 'kg·m/s']] as const;
parejas('fis', 1, 'unidad', UNIDAD, (a) => `¿En qué se mide ${a} en el SI?`, (a, b) => `En el SI, ${a} se mide en ${b}.`); parejas('fis', 2, 'unidad2', alReves(UNIDAD), (a) => `¿Qué se mide en ${a}?`, (a, b) => `En ${a} se mide ${b}.`);
const FORMULA = [['la fuerza neta', 'm·a'], ['el trabajo', 'F·d'], ['la potencia', 'W/t'], ['la velocidad constante', 'd/t'], ['la cantidad de movimiento', 'm·v'], ['el impulso', 'F·t'], ['la energía cinética', '½·m·v²'], ['la energía potencial', 'm·g·h'], ['el peso', 'm·g'], ['la aceleración', 'Δv/t'], ['la densidad', 'm/V']] as const;
parejas('fis', 2, 'formula', FORMULA, (a) => `¿Con qué se calcula ${a}?`, (a, b) => `Para ${a} se usa ${b}.`); parejas('fis', 3, 'formula2', alReves(FORMULA), (a) => `¿Qué se calcula con ${a}?`, (a, b) => `Con ${a} se calcula ${b}.`);
grupos('fis', 1, 'vector', { escalar: ['la masa', 'el tiempo', 'la temperatura', 'la energía', 'la distancia', 'la rapidez', 'el volumen', 'la densidad', 'la potencia', 'el trabajo'], vectorial: ['la fuerza', 'la velocidad', 'la aceleración', 'el desplazamiento', 'el peso', 'el impulso', 'la cantidad de movimiento'] }, (a) => `¿Cuál es una magnitud ${a}?`, (p, a) => (a === 'escalar' ? `${p[0].toUpperCase()}${p.slice(1)} no tiene dirección: basta el número.` : `${p[0].toUpperCase()}${p.slice(1)} tiene dirección.`));
cuenta('fis', 1, 'fma', (r) => { const a = entero(r, 2, 9), b = entero(r, 2, 9); return [`${a} kg con aceleración de ${b} m/s². ¿Fuerza neta?`, a * b, [a + b, a * b + a, a * b * 10], `F = ${a} × ${b} = ${a * b} N`, ' N']; });
cuenta('fis', 1, 'peso', (r) => { const a = entero(r, 3, 95); return [`¿Cuánto pesan ${a} kg? (g = 10)`, a * 10, [a, a + 10, a * 100], `Peso = ${a} × 10 = ${a * 10} N`, ' N']; });
cuenta('fis', 1, 'vdt', (r) => { const v = entero(r, 3, 25), t = entero(r, 2, 9); return [`${v * t} m en ${t} s. ¿Velocidad?`, v, [v * t, v + t, v * 2], `v = ${v * t} ÷ ${t} = ${v} m/s`, ' m/s']; });
cuenta('fis', 2, 'caida', (r) => { const t = entero(r, 2, 9); return [`Cae desde el reposo ${t} s. ¿Velocidad? (g = 10)`, 10 * t, [5 * t, 10 + t, 5 * t * t], `v = 10 × ${t} = ${10 * t} m/s`, ' m/s']; });
cuenta('fis', 3, 'caida2', (r) => { const t = entero(r, 1, 6); return [`Cae desde el reposo ${t} s. ¿Cuánto bajó? (g = 10)`, 5 * t * t, [10 * t, 10 * t * t, 5 * t], `h = 5 × ${t}² = ${5 * t * t} m`, ' m']; });
cuenta('fis', 2, 'kmh', (r) => { const v = entero(r, 1, 8) * 5; return [`${N(v * 3.6)} km/h en m/s`, v, [v * 2, v + 5, v + 10], `${N(v * 3.6)} ÷ 3.6 = ${v}`, ' m/s']; });
cuenta('fis', 3, 'cinetica', (r) => { const m = entero(r, 1, 5) * 2, v = entero(r, 2, 8); return [`${m} kg a ${v} m/s. ¿Energía cinética?`, (m * v * v) / 2, [m * v, m * v * v, (m * v) / 2], `½ × ${m} × ${v * v} = ${(m * v * v) / 2} J`, ' J']; });
cuenta('fis', 2, 'trabajo', (r) => { const F = entero(r, 2, 12) * 5, d = entero(r, 2, 9); return [`${F} N a lo largo de ${d} m. ¿Trabajo?`, F * d, [F + d, F * d * 10, F * (d + 1)], `W = ${F} × ${d} = ${F * d} J`, ' J']; });

// --- Química
const SIMB = ELEMENTOS.map(([a, b]) => [a.toLowerCase(), b] as const);
parejas('qui', 1, 'simbolo', SIMB, (a) => `Símbolo: ${a}`, (a, b) => `${b} es ${a}.`); parejas('qui', 1, 'simbolo2', alReves(SIMB), (a) => `¿Qué elemento es ${a}?`, (a, b) => `${a} es ${b}.`);
grupos('qui', 2, 'familia', { 'un gas noble': ['Helio', 'Neón', 'Argón', 'Kriptón', 'Xenón'], 'un halógeno': ['Flúor', 'Cloro', 'Bromo', 'Yodo'], 'un metal alcalino': ['Litio', 'Sodio', 'Potasio', 'Rubidio', 'Cesio'], 'un metal alcalinotérreo': ['Magnesio', 'Calcio', 'Bario', 'Estroncio'], 'un metal de transición': ['Hierro', 'Cobre', 'Zinc', 'Plata', 'Oro', 'Níquel'] }, (a) => `¿Cuál es ${a}?`, (p, a) => `${p} es ${a}.`);
const CAMBIO = [['de sólido a líquido', 'Fusión'], ['de líquido a sólido', 'Solidificación'], ['de líquido a gas', 'Vaporización'], ['de gas a líquido', 'Condensación'], ['de sólido a gas', 'Sublimación'], ['de gas a sólido', 'Deposición']] as const;
parejas('qui', 1, 'cambio', CAMBIO, (a) => `El paso ${a} se llama…`, (a, b) => `${b}: ${a}.`); parejas('qui', 2, 'cambio2', alReves(CAMBIO), (a) => `La ${a.toLowerCase()} es el paso…`, (a, b) => `${a}: ${b}.`);
grupos('qui', 2, 'materia', { 'un elemento': ['Oxígeno', 'Hierro', 'Oro', 'Cobre', 'Helio', 'Azufre'], 'un compuesto': ['Agua pura', 'Sal de mesa', 'Amoníaco', 'Dióxido de carbono', 'Metano'], 'una mezcla': ['Aire', 'Agua de mar', 'Café con leche', 'Acero', 'Jugo de naranja', 'Bronce'] }, (a) => `¿Cuál es ${a}?`, (p, a) => `${p} es ${a}.`);
grupos('qui', 1, 'acido', { ácido: ['Jugo de limón', 'Vinagre', 'Jugo gástrico', 'Agua gaseosa'], básico: ['Jabón', 'Cloro de lavar', 'Leche de magnesia', 'Agua con bicarbonato'] }, (a) => `¿Cuál es ${a}?`, (p, a) => `${p}: su pH es ${a === 'ácido' ? 'menor' : 'mayor'} que 7.`);
const ION = [['sodio', '1+'], ['potasio', '1+'], ['calcio', '2+'], ['magnesio', '2+'], ['aluminio', '3+'], ['cloro', '1−'], ['oxígeno', '2−'], ['flúor', '1−'], ['azufre', '2−'], ['litio', '1+'], ['bario', '2+']] as const;
parejas('qui', 3, 'ion', ION, (a) => `Al formar una sal u óxido, el ion del ${a} suele tener carga…`, (a, b) => `El ion del ${a} es ${b}.`);
cuenta('qui', 2, 'neutrones', (r) => { const z = entero(r, 5, 30), n = z + entero(r, 0, 9); return [`Z = ${z} y A = ${z + n}. ¿Cuántos neutrones?`, n, [z, 2 * z + n, n + 2], `${z + n} − ${z} = ${n}`]; });
cuenta('qui', 3, 'moles', (r) => { const [f, m] = uno(r, [['H₂O', 18], ['CO₂', 44], ['CH₄', 16], ['NaOH', 40], ['O₂', 32], ['NH₃', 17]] as const), n = entero(r, 2, 6); return [`${n} moles de ${f} (${m} g/mol) pesan…`, n * m, [m + n, m, (n + 1) * m], `${n} × ${m} = ${n * m} g`, ' g']; });
cuenta('qui', 2, 'kelvin', (r) => { const t = entero(r, 1, 95); return [`${t} °C en kelvin (usá 273)`, t + 273, [273 - t, t + 263, t + 283], `${t} + 273 = ${t + 273} K`, ' K']; });
cuenta('qui', 1, 'densidad', (r) => { const d = entero(r, 2, 9), v = entero(r, 2, 9); return [`${d * v} g ocupan ${v} mL. ¿Densidad?`, d, [d * v, d + v, d * 2], `${d * v} ÷ ${v} = ${d} g/mL`, ' g/mL']; });

// --- Biología
const ORGANELO = [['la mitocondria', 'produce energía (ATP)'], ['el ribosoma', 'fabrica proteínas'], ['el núcleo', 'guarda el ADN'], ['el cloroplasto', 'hace la fotosíntesis'], ['el lisosoma', 'digiere desechos'], ['el aparato de Golgi', 'empaca y reparte proteínas'], ['la membrana celular', 'controla qué entra y qué sale'], ['la pared celular', 'da rigidez a la célula vegetal'], ['el retículo liso', 'fabrica lípidos']] as const;
parejas('bio', 1, 'organelo', ORGANELO, (a) => `¿Qué hace ${a}?`, (a, b) => `${a[0].toUpperCase()}${a.slice(1)} ${b}.`); parejas('bio', 2, 'organelo2', alReves(ORGANELO), (a) => `¿Qué parte de la célula ${a}?`, (a, b) => `${b[0].toUpperCase()}${b.slice(1)} ${a}.`);
const SISTEMA = { circulatorio: ['Corazón', 'Arterias', 'Venas', 'Capilares'], digestivo: ['Estómago', 'Hígado', 'Intestino delgado', 'Esófago', 'Vesícula biliar'], respiratorio: ['Pulmones', 'Tráquea', 'Bronquios', 'Alvéolos'], urinario: ['Riñones', 'Vejiga', 'Uréteres'], nervioso: ['Cerebro', 'Médula espinal', 'Cerebelo', 'Nervios'], óseo: ['Fémur', 'Costillas', 'Cráneo', 'Vértebras'], endocrino: ['Tiroides', 'Hipófisis', 'Glándulas suprarrenales'], muscular: ['Bíceps', 'Cuádriceps', 'Deltoides'] };
grupos('bio', 1, 'sistema', SISTEMA, (a) => `¿Cuál es del sistema ${a}?`, (p, a) => `${p}: sistema ${a}.`);
g('bio', 2, 'sistema2', (r) => { const a = uno(r, Object.keys(SISTEMA)), p = uno(r, SISTEMA[a as 'óseo']), M = (s: string) => s[0].toUpperCase() + s.slice(1); return { q: `${p}: ¿a qué sistema pertenece?`, ok: M(a), no: tres(Object.keys(SISTEMA), r, [a]).map(M), k: p, x: `${p}: sistema ${a}.` }; });
grupos('bio', 2, 'reino', { Fungi: ['Champiñón', 'Levadura', 'Moho del pan'], Monera: ['Cianobacteria', 'Salmonela', 'Bacteria del yogur'], Protista: ['Ameba', 'Paramecio', 'Euglena'], Plantae: ['Ceiba', 'Helecho', 'Musgo', 'Maíz', 'Pino'], Animalia: ['Quetzal', 'Coral', 'Esponja de mar', 'Lombriz', 'Medusa', 'Mariposa'] }, (a) => `¿Cuál es del reino ${a}?`, (p, a) => `${p}: reino ${a}.`);
grupos('bio', 1, 'cadena', { 'productor': ['Maíz', 'Ceiba', 'Pasto', 'Algas'], 'herbívoro': ['Venado', 'Conejo', 'Vaca', 'Saltamontes'], 'carnívoro': ['Jaguar', 'Barba amarilla', 'Puma', 'Gavilán'], 'descomponedor': ['Hongos del suelo', 'Bacterias del suelo'] }, (a) => `En una cadena alimenticia, ¿cuál es ${a}?`, (p, a) => `${p}: ${a}.`);
grupos('bio', 1, 'alimento', { carbohidratos: ['Tortilla', 'Arroz', 'Papa', 'Pan'], proteínas: ['Clara de huevo', 'Pechuga de pollo', 'Atún', 'Carne sin grasa'], grasas: ['Aceite', 'Mantequilla', 'Manteca'] }, (a) => `¿Qué alimento da sobre todo ${a}?`, (p, a) => `${p} da sobre todo ${a}.`);
parejas('bio', 2, 'vitamina', [['falta de vitamina C', 'Escorbuto'], ['falta de vitamina D en la niñez', 'Raquitismo'], ['falta de hierro', 'Anemia'], ['falta de yodo', 'Bocio'], ['falta de vitamina A', 'Ceguera nocturna'], ['falta de insulina', 'Diabetes tipo 1']], (a) => `¿Qué puede causar la ${a}?`, (a, b) => `${b}: ${a}.`);
const PAR: Record<string, string> = { A: 'T', T: 'A', C: 'G', G: 'C' }, cadena = (r: Azar, n: number) => Array.from({ length: n }, () => uno(r, w('A T C G')));
const mal = (l: string[], r: Azar, letras: string[]) => { const s = new Set<string>(); while (s.size < 3) { const c = [...l], i = entero(r, 0, c.length - 1); c[i] = uno(r, letras.filter((y) => y !== c[i])); s.add(c.join('-')); } return [...s]; };
g('bio', 2, 'adn', (r) => { const c = cadena(r, 4), ok = c.map((y) => PAR[y]); return { q: `Cadena complementaria de ADN: ${c.join('-')}`, ok: ok.join('-'), no: mal(ok, r, w('A T C G')), k: c.join(''), x: 'A va con T, y C va con G.' }; });
g('bio', 3, 'arn', (r) => { const c = cadena(r, 4), ok = c.map((y) => (y === 'A' ? 'U' : PAR[y])); return { q: `ARN mensajero que sale del ADN ${c.join('-')}`, ok: ok.join('-'), no: mal(ok, r, w('A U C G')), k: c.join(''), x: 'En el ARN no hay T: frente a la A va U.' }; });
g('bio', 3, 'cruce', (r) => { const l = [['Aa × Aa', '75 %'], ['Aa × aa', '50 %'], ['AA × aa', '100 %'], ['aa × aa', '0 %'], ['AA × Aa', '100 %']], [a, b] = uno(r, l); return { q: `${a}. ¿Qué parte muestra el rasgo dominante?`, ok: b, no: tres(['75 %', '50 %', '100 %', '0 %', '25 %'], r, [b]), k: a, x: 'Basta una A para mostrar el rasgo dominante.' }; });

export const RAPIDAS: readonly Clase[] = G;
/** Una pregunta que no trate de lo mismo que las últimas. */
export function rapida(mats: Materia[], n: number, vistas: ReadonlySet<string>, r: Azar): Rapida {
  const l = G.filter((c) => mats.includes(c.m)), deMat = uno(r, mats), pesa = (c: Clase) => (c.n === n ? 6 : Math.abs(c.n - n) === 1 ? 2 : 0.3), casa = l.filter((c) => c.m === deMat), total = casa.reduce((a, c) => a + pesa(c), 0);
  let mejor: Rapida | null = null;
  for (let i = 0; i < 40; i++) {
    let x = r() * total, c = casa[0]; for (const y of casa) { c = y; x -= pesa(y); if (x <= 0) break; }
    const h = c.hacer(r); mejor = { ...h, m: c.m, n: c.n, k: `${c.id}:${h.k}` }; if (!vistas.has(mejor.k)) return mejor;
  }
  return mejor!;
}
