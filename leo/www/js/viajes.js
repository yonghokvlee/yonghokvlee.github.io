// Los lugares del viaje: qué estorba, qué sílabas hay y qué puede hacer cada cosa.
import { UNIDADES } from "./datos.js";
const L = s => s.split(" ");
// Palabras que solo salen en el viaje.
const NUEVAS = [["palo", "pa lo"], ["papa", "pa pa"], ["nave", "na ve"], ["capa", "ca pa"], ["cuna", "cu na"], ["jarra", "ja rra"], ["cometa", "co me ta"], ["manta", "man ta"]];
const cp = e => [...e].map(c => c.codePointAt(0).toString(16)).join("-");
export const COSAS = Object.fromEntries([...UNIDADES.flatMap(u => u.palabras.map(p => [p.t, { t: p.t, s: p.s, img: cp(p.e) }])), ...NUEVAS.map(([t, s]) => [t, { t, s: L(s), img: "v-" + t }])]);
for (const [t, s, f] of [["bosque", "bos que"], ["calle", "ca lle"], ["milpa", "mil pa"], ["desierto", "de sier to"]]) COSAS[t] = { t, s: L(s), img: "fiesta/" + t }; // lugares a donde se va
COSAS.caja.img = "v-caja"; // en las lecciones comparte dibujo con "paquete"; aquí es una caja de cartón
// Una cosa puede servir de varias maneras: la cama es trampolín en el muro y abriga en el frío.
export const PROPS = Object.entries({
  flota: "barco cubo canasta pelota balón palo cuna bota", vuela: "globo barrilete nube avión mariposa paloma águila dragón hada pájaro búho nave capa cometa ala", nada: "foca pato delfín ballena tortuga pez pingüino rana sirena",
  salta: "cama sofá", rompe: "toro moto tren camión dinosaurio elefante gorila martillo auto", palanca: "palo", monta: "mula burro caballo vaca camello jirafa elefante canguro dinosaurio cebra",
  luz: "luna sol vela foco farol estrella fuego rayo cometa nave", abre: "llave", ruido: "gallo nota piano guitarra flauta trompeta violín saxofón teléfono reloj loro perro león robot mano",
  come: "sopa papa pera tomate pepino elote pan melón pastel tarta taco queso ensalada pescado pez banano sandía miel naranja uva piña mango helado huevo manzana cereza arroz cebolla tortilla chocolate fresa coco limón zanahoria hongo ajo kiwi chile ayote poporopo castaña",
  fresco: "vaso helado agua sandía limón melón coco soda uva piña mango nube sombrero gorra ducha árbol kiwi jarra", tapa: "sombrero gorra casco casa hoja canasta abrigo hotel tienda mochila capa manta caja", calor: "fuego abrigo camisa café sopa chocolate cama sol té ropa pantalón vela casa manta blusa",
  flor: "flor rosa miel girasol clavel planta ramo", alegra: "globo payaso pelota helado paquete yoyo muñeco pastel barrilete perro chocolate guitarra balón mamá papá amigos bebé conejo mono loro robot flor queso sopa",
  va: "moto tren taxi tuctuc camión auto bicicleta caballo burro mula avión camello nave cebra ala"
}).reduce((m, [k, l]) => (L(l).forEach(w => (m[w] ||= []).push(k)), m), {});
export const VIVO = new Set(L("mula burro caballo vaca camello cebra toro foca pato delfín pingüino rana paloma búho loro perro león gallo mono rata cabra conejo canguro gato mamá papá payaso robot dragón hada sirena pirata rey"));
export const SE_PONE = new Set(L("sombrero gorra casco"));
// Cada estorbo: qué lo resuelve, en qué fondos sale y quién está ahí. El orden de los niveles va de sílabas simples a trabadas.
export const TIPOS = {
  rio: { sirve: "flota vuela nada", fondos: "lago bosque", s: ["be co fo nu pa to|bo cu lu na ra ta", "bú ho lo ma pa ro|ba hi lo lón ma pa", "bo ca fo glo nas ta|bar co glo bo pan ta|güi lo ma no pa pin"] },
  hambre: { sirve: "come", fondos: "milpa mercado", quien: "puma", s: ["co ma no pa so ta", "cas no pe pi ta ña|go lón man me ta tar", "go hon man pas pez tel"] },
  muro: { sirve: "vuela salta monta rompe", fondos: "escenario bosque", s: ["ca la ma mu sa va|lo au nu be ro to", "fá lo ma pa sal so|bu lo ma pa ro rro", "ca fá ma mión so va|bra ca ce fo mión va"] },
  noche: { sirve: "luz", fondos: "calle bosque", s: ["la lu mu na ro ve", "fa lu na ra rol yo", "fue go lu na ra yo"] },
  reja: { sirve: "abre rompe vuela", fondos: "mercado calle", s: ["", "lla ve to ro pa lo", "au bú ho pa ro to"] },
  siesta: { sirve: "ruido", fondos: "playa milpa", quien: "vaca", s: ["lo ma me no ro ta", "gui lo ma no rra ta|le lo ma no ta ón", "flau ma no pia ta tren|flau no pe rro ta trom"] },
  lluvia: { sirve: "tapa", fondos: "bosque milpa", s: ["", "ca ho ja mi sa tel|go ho ja mar rra tel", "da ho ja pas tel tien"] },
  calor: { sirve: "fresco", fondos: "desierto", s: ["be da nu so u va", "li món pi u va ña|go li man món rra sol", "go ki man pie rra wi"] },
  roca: { sirve: "rompe vuela palanca", fondos: "desierto escenario", s: ["be lo nu pa ro to", "llo lo ma mar pa ti", "au dra gón pa ro to"] },
  abejas: { sirve: "flor", fondos: "milpa escenario", s: ["", "gi ra ro sa sol yo", "cla ma no plan ta vel"] },
  frio: { sirve: "calor", fondos: "nieve", s: ["la mu pa ro so ve", "ca fé ja ma mi sa", "ca flor fé ma mi sa"] },
  triste: { sirve: "alegra", fondos: "playa lago", quien: "pato", s: ["", "lo mo no pe rro ta|pa pá que so te ya", "bot pa pá que ro te"] },
  lejos: { sirve: "va", fondos: "desierto escenario", s: ["a la mo mu sa to", "ba ca llo lón ma me", "a au mo to vión ño"] }
};
export const ESCENAS = Object.entries(TIPOS).flatMap(([tipo, t]) => t.s.flatMap((x, nivel) => x ? x.split("|").map((s, i) => ({ id: tipo + nivel + (i || ""), tipo, nivel, s: L(s) })) : []));
export const resuelve = (tipo, w) => (PROPS[w] || []).find(p => L(TIPOS[tipo].sirve).includes(p));
// Todas las palabras que se pueden armar en un lugar (hasta tres sílabas, sin repetir ficha).
export function arma(e) { const r = []; const va = a => { const w = a.join(""); if (COSAS[w]?.s.length === a.length) r.push(w); if (a.length < 3) for (const s of e.s) if (!a.includes(s)) va([...a, s]); }; va([]); return r; }
export const maneras = e => arma(e).filter(w => resuelve(e.tipo, w));
// Palabras de verdad que no tienen dibujo: salen escritas en un letrero.
export const LETRERO = new Set(L("sota cala topa nulo cota rasa ñata aula beso cabo callo caso casta cava coma cono cura fuera gira giro laca lana lava lema llavero loba loto maja mala mantel mero metano mola morro mucama musa nabo nata pala palomar paro paso pata pecas pelo pepita peña picas pita piñata rabo raro roma romano rota roto saca sola solapa solo sono sotano soya tapa tara tarro tomo uso velo vena veto yate lave toca toco tape tapan tapia talón tilo caro paca mami canas mica mota tosa quepa robe trompe"));
// Una sílaba sola que ya es palabra.
export const MONO = new Set(L("yo ya te no si sí la lo me se tu tú su mi mí de da ve va le es un"));
// A dónde se puede ir después: la palabra que se lee y el fondo donde termina el viaje.
export const DESTINOS = [["mar", "playa"], ["río", "lago"], ["isla", "playa"], ["desierto", "desierto"], ["bosque", "bosque"], ["milpa", "milpa"], ["fiesta", "feria"], ["tienda", "mercado"], ["montaña", "nieve"], ["calle", "calle"]].map(([t, f]) => ({ t, f }));
