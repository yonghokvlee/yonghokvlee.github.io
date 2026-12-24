// El teatro: la persona arma un renglón con palabras que ya lee y el renglón pasa en el escenario. Aquí está lo que se puede
// armar, los secretos y las pistas. Sin pantalla: lo usan la app y las pruebas.
import { UNIDADES, QUIEN, DONDE } from "./datos.js"; import { azar, escena } from "./motor.js";
const UN = new Map(UNIDADES.flatMap((u, i) => u.palabras.map(p => [p.t, i]))), IU = Object.fromEntries(UNIDADES.map((u, i) => [u.id, i]));
const mezcla = (l, r) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };

// Verbos que se van abriendo con las letras: unidad, texto, movimiento.
export const ACCIONES = "s|se asoma|asoma,r|se ríe|rie,p|pasea|pasea,al|salta|salta,c|canta|canta,d|nada|nada,ie|baila|baila,ie|duerme|duerme,v|vuela|vuela,g|gira|gira,tr|crece|crece".split(",").map(x => { const [u, t, m] = x.split("|"); return { u: IU[u], t, m }; });

// Secretos: quién|dónde|pista|dibujo que aparece|efecto|final. La pista se lee, y leerla dice qué armar.
// Efectos: sale (aparece algo), muchos (se llena el escenario), cambia (el personaje se vuelve otro), crece.
const X = t => t.trim().split("\n").map(x => x.trim());
const CRUDO = {
  m: X(`mamá|cama|Mi mamá en mi 🛏️.|🌙|sale|¡Oí a mi mamá!
    mamá|moto|Mi mamá en mi 🏍️.|❤️|muchos|¡Amo a mi mamá!`),
  l: X(`mula|ola|La mula ama la ola.|🫏|muchos|¡Ola mala!
    mamá|ola|Mi mamá lame la ola.|🍦|sale|¡Mi mamá ama la ola!
    mula|cama|La mula ama la 🛏️.|🌙|sale|¡Mula mala!`),
  s: X(`oso|sala|El oso se asoma a la sala.|❤️|sale|¡Amo a ese oso!
    oso|museo|El oso ama el museo.|😈|sale|¡Ese oso es malo!
    mamá|sala|Mi mamá amasa en la sala.|🥣|sale|¡Es la masa!`),
  r: X(`loro|río|El loro se mira en el río.|🦜|muchos|¡Mira ese loro raro!
    oso|río|El oso rema en el río.|🛶|sale|¡Rema, oso!
    loro|sala|El loro se ríe en la sala.|😂|muchos|¡Se ríe solo!`),
  p: X(`sapo|sopa|El sapo se mira en la sopa.|👨|cambia|¡Ese sapo era mi papá!
    perro|sala|El perro pasa por la sala.|👕|sale|¡Perro, esa es mi ropa!
    papá|sopa|Papá se asoma a la sopa.|🐸|sale|¡Papá, es un sapo!
    papá|río|Papá pisa el río.|👕|sale|¡Papá, mire su ropa!`),
  t: X(`pato|moto|El pato ama su moto.|🏁|sale|¡Pato, mire la meta!
    rata|maleta|La rata se mete a la maleta.|👕|muchos|¡La rata se mete a mi ropa!
    toro|sopa|El toro patea la sopa.|🍅|muchos|¡Toro, mi tomate!`),
  n: X(`mono|arena|El mono se tira en la arena.|⚽|sale|¡El mono anota!
    sirena|río|La sirena se asoma en el río.|🎵|muchos|¡La sirena tararea!
    rana|moto|La rana pasea en moto.|🌙|sale|¡La rana mira la luna!`),
  al: X(`león|pastel|El león tiene un pastel.|🐭|sale|¡Ese pastel tiene un ratón!
    ratón|mar|El ratón rema en el mar.|🏝️|sale|¡Una isla!
    perro|isla|El perro está solo en la isla.|☀️|sale|¡El perro ama el sol!
    león|maleta|El león se mete en la maleta.|👖|sale|¡Ese pantalón es mío, león!`),
  c: X(`caracol|casa|El caracol ama su casa.|🐌|muchos|¡Cinco caracoles en casa!
    mono|canasta|El mono se mete en la canasta.|🥥|sale|¡Le cae un coco!
    perro|taco|El perro come un taco.|🔥|sale|¡Ese taco pica!
    papá|cama|Papá ronca en la cama.|🐻|cambia|¡Papá ronca como un oso!`),
  q: X(`ratón|queso|El ratón ataca el queso.|🐭|crece|¡Qué rico queso!
    mosquito|cama|El mosquito está en la cama.|✋|sale|¡Ese mosquito me pica!
    mono|tuctuc|El mono toma el tuctuc.|🏁|sale|¡Qué mono tan loco!`),
  d: X(`pescado|sopa|El pescado nada en la sopa.|🍴|sale|¡No, no, no es comida!
    ratón|nido|El ratón se mete en el nido.|🕊️|sale|¡La paloma está molesta!
    pescado|moto|El pescado pide una moto.|💵|muchos|¡Eso sale caro, pescado!`),
  b: X(`bebé|barco|El bebé rema en el barco.|🏆|sale|¡Qué bebé tan listo!
    lobo|nube|El lobo sube a una nube.|🌙|sale|¡El lobo saluda a la luna!
    burro|árbol|El burro se sube al árbol.|🍌|muchos|¡Le caen los bananos!
    robot|bota|El robot se pone la bota.|🔋|sale|¡El robot no tiene pila!`),
  ie: X(`dinosaurio|piano|El dinosaurio toca el piano.|🎵|muchos|¡Qué bien suena!
    serpiente|escuela|La serpiente quiere ir a la escuela.|📓|sale|¡Quiere su cuaderno!
    sirena|auto|La sirena suena en el auto.|🔊|sale|¡Cuánto ruido!
    bebé|camión|El bebé se subió al camión.|🦷|sale|¡Si no tiene ni un diente!`),
  j: X(`abeja|caja|La abeja cuida su caja.|🍯|sale|¡Es una caja de miel!
    conejo|reloj|El conejo mira el reloj.|🏁|sale|¡Es tarde, conejo!
    conejo|cama|El conejo baja de la cama.|🐰|muchos|¡Debajo están seis conejos!`),
  f: X(`elefante|sofá|El elefante se sienta en el sofá.|😂|muchos|¡Adiós, sofá!
    delfín|museo|El delfín fue al museo.|📷|sale|¡Le sacan una foto!
    foca|pastel|La foca está de fiesta con su pastel.|🎉|muchos|¡Qué fiesta, foca!`),
  v: X(`vaca|nube|La vaca vive en una nube.|🥛|muchos|¡Del cielo caen vasos!
    venado|volcán|El venado baila en el volcán.|🔥|sale|¡Se quemó una pata!
    oveja|ventana|La oveja mira por la ventana.|🐺|sale|¡Oveja, viene el lobo!
    vaca|avión|La vaca viaja en avión.|🍇|sale|¡Le dieron uvas!`),
  ñ: X(`niña|baño|La niña canta en el baño.|🎵|muchos|¡Canta como una sirena!
    araña|montaña|La araña baja de la montaña.|🎀|sale|¡Tiene un moño!
    niño|nube|El niño sueña en una nube.|🌙|sale|¡Soñó con la luna!`),
  g: X(`gato|sopa|El gato pesca en la sopa.|🐟|sale|¡Agarró un pescado!
    tortuga|moto|La tortuga gana en su moto.|🏆|sale|¡Nadie le gana a la tortuga!
    pingüino|volcán|El pingüino pasea por el volcán.|💧|muchos|¡Agua, por favor!
    canguro|gorra|El canguro guarda una gorra.|👶|sale|¡Es la gorra del bebé!`),
  h: X(`hormiga|helado|La hormiga huele el helado.|🐜|muchos|¡Ahora vienen todas!
    búho|hotel|El búho duerme en el hotel.|☀️|sale|¡De día nadie hace ruido!
    pingüino|helado|El pingüino vive en un helado.|❤️|sale|¡Qué buena casa!`),
  z: X(`zorro|zapato|El zorro huele el zapato.|👃|crece|¡Zapato apestoso!
    pez|arroz|El pez nada en el arroz.|😂|sale|¡Así no se hace, pez!
    rata|zapato|La rata hizo su casa en un zapato.|🐀|muchos|¡Diez ratas en un zapato!`),
  ll: X(`gallina|nido|La gallina cuida su nido.|🐥|muchos|¡Nacieron los pollitos!
    caballo|silla|El caballo se sienta en la silla.|😂|sale|¡Esa silla no es para caballos!
    pollito|taco|El pollito baila en el taco.|🔥|sale|¡El pollito pide agua!
    ardilla|árbol|La ardilla guarda todo en el árbol.|🌰|muchos|¡Llenó el árbol de castañas!`),
  ch: X(`chompipe|mochila|El chompipe se esconde en la mochila.|👁️|sale|¡Chompipe, todos lo ven!
    león|chocolate|El león se come el chocolate.|🦁|crece|¡Se lo comió todo!
    ratón|mochila|El ratón duerme en la mochila.|🧀|sale|¡Ahí escondió el queso!`),
  y: X(`payaso|tuctuc|El payaso maneja un tuctuc.|🤡|muchos|¡Y caben ocho payasos!
    rey|baño|El rey ya se metió al baño.|👑|sale|¡Se le mojó la corona!
    rey|nube|El rey vive en una nube.|⚡|sale|¡Ay, un rayo!`),
  x: X(`koala|taxi|El koala maneja un taxi.|🥝|muchos|¡Le pagan con kiwis!
    loro|taxi|El loro pide un taxi.|🔊|sale|¡Taxi, taxi, taxi!
    gato|taxi|El gato boxea en el taxi.|🥊|sale|¡Ganó el gato!`),
  tr: X(`dragón|tren|El dragón cuida el tren.|🔥|sale|¡El tren corre más con fuego!
    tigre|sombrero|El tigre estrena sombrero.|⭐|muchos|¡Qué tigre tan elegante!
    cebra|piano|La cebra toca el piano.|🎹|muchos|¿Cuál es la cebra y cuál es el piano?
    cangrejo|tren|El cangrejo viaja en tren.|🦀|sale|¡Va para atrás!`),
  bl: X(`oso|bicicleta|El oso aprende a andar en bicicleta.|🏆|sale|¡Ya no se cae!
    elefante|globo|El elefante infla un globo.|🎈|muchos|¡El elefante vuela!
    gato|plato|El gato limpia su plato.|🐟|sale|¡Quiere otro pescado!`)
};
export const SECRETOS = UNIDADES.flatMap((U, u) => CRUDO[U.id].map(x => { const [q, d, pista, e, ef, fin] = x.split("|"); return { id: q + "+" + d, u, q, d, pista, e, ef, fin }; }));
export const AUDIOS_TEATRO = [...ACCIONES.map(a => "w:" + a.t), ...SECRETOS.flatMap(s => [...(/\p{Extended_Pictographic}/u.test(s.pista) ? [] : ["f:" + s.pista]), "f:" + s.fin])];

const tope = S => Math.min(S.u, UNIDADES.length - 1);
export const lee = (S, t) => UN.get(t) <= tope(S); // si todavía no lee la palabra, la tarjeta lleva el dibujo
export const abiertos = S => SECRETOS.filter(s => s.u <= tope(S)), hallados = S => new Set(S.sec || []);
export const verbos = S => ACCIONES.filter(a => a.u <= tope(S));
export const quienes = S => QUIEN.filter(x => lee(S, x.t));
const articulo = (l, t) => l.find(x => x.t === t).a;
export const renglon = (q, d, a) => `${articulo(QUIEN, q) === "la" ? "La" : "El"} ${q}${a ? " " + a : ""} en ${articulo(DONDE, d)} ${d}.`;

// La pista de ahora: primero los secretos que faltan, de la letra más nueva a la más vieja; después, encargos sin fin con palabras que toca repasar.
export function pista(S, hoy) {
  const h = hallados(S), l = abiertos(S).filter(s => !h.has(s.id)), n = S.obras || 0;
  if (l.length && n % 4 !== 3) return { ...l[l.length - 1 - (S.salta || 0) % l.length], secreto: true };
  const r = azar(hoy * 31 + n * 977 + 5 + (S.salta || 0)), toca = t => (S.m["w:" + t]?.d ?? 1e9) <= hoy ? 1 : 0, elige = L => mezcla(L, r).sort((a, b) => toca(b.t) - toca(a.t))[Math.floor(r() * Math.min(3, L.length))].t;
  const Q = quienes(S), O = DONDE.filter(x => lee(S, x.t)), V = verbos(S), q = elige(Q), dib = O.length < 4, d = dib ? mezcla(DONDE, r)[0].t : elige(O), a = V.length > 1 ? V[Math.floor(r() * V.length)].t : null, x = escena(QUIEN.find(y => y.t === q), DONDE.find(y => y.t === d));
  return { id: "e:" + n, q, d, a, pista: dib ? renglon(q, d, a).replace(new RegExp(` \\S+ ${d}\\.$`), ` ${x.d.e}.`) : renglon(q, d, a), ...SORPRESAS[Math.floor(r() * SORPRESAS.length)] };
}
const SORPRESAS = [["", "muchos"], ["🎵", "muchos"], ["😂", "sale"], ["", "crece"], ["⭐", "muchos"], ["🎉", "sale"], ["❤️", "muchos"], ["⚡", "sale"], ["💧", "muchos"], ["🏆", "sale"]].map(([e, ef]) => ({ e, ef }));

// Seis tarjetas para un hueco. Siempre está la que pide la pista; las demás cambian con "otras".
export function mazo(S, hueco, p, vez = 0) {
  const r = azar((S.obras || 0) * 131 + vez * 17 + (hueco === "q" ? 3 : 7)), L = hueco === "q" ? QUIEN : DONDE, si = L.filter(x => lee(S, x.t)), no = L.filter(x => !lee(S, x.t)), quiere = p[hueco];
  const l = [...mezcla(si, r).sort((a, b) => (b.t[0] === quiere[0]) - (a.t[0] === quiere[0])).filter(x => x.t !== quiere).slice(0, 5), ...mezcla(no, r)].slice(0, 5).map(x => x.t); return mezcla([quiere, ...l], r);
}
// Qué pasa al abrir el telón. Nada está mal: si no es lo de la pista, la escena pasa igual, y un secreto cuenta aunque no se haya pedido.
export function funcion(S, p, q, d, a) {
  const s = abiertos(S).find(x => x.q === q && x.d === d), h = hallados(S), cumple = p.q === q && p.d === d && (!p.a || p.a === a), nuevo = !!s && !h.has(s.id);
  S.obras = (S.obras || 0) + 1; if (nuevo) (S.sec ||= []).push(s.id); if (cumple) S.salta = 0;
  const par = q + " " + d; S.esc ||= []; const primera = !S.esc.includes(par); if (primera) { S.esc.push(par); if (S.esc.length > 400) S.esc.shift(); } S.escena = [q, d];
  return { ...escena(QUIEN.find(x => x.t === q), DONDE.find(x => x.t === d)), a: a && ACCIONES.find(x => x.t === a), secreto: s, nuevo, cumple, primera, efecto: s ? { e: s.e, ef: s.ef } : cumple ? { e: p.e, ef: p.ef } : null, t: renglon(q, d, a) };
}
