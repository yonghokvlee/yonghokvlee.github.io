// Cuentos que la persona decide: cada opción es un renglón sin dibujo, así que hay que leerlo para elegir. Tres pantallas y cuatro finales por cuento.
// "dibujos movimiento texto". Las líneas con sangría son: opción > lo que pasa. El movimiento es el de las escenas del teatro.
import { IDX } from "./motor.js";
const R = (u, titulo, texto) => {
  const n = { "": null }, l = texto.trim().split("\n").map(x => x.trim()), ve = x => { const [e, m, ...t] = x.trim().split(" "); return { e: e.split("+"), m, t: t.join(" ") }; };
  for (const x of l) { const [, k, op, r] = /^(\w*): (?:(.+?) > )?(.+)$/.exec(x); n[k === "o" ? "" : k] = { ...ve(r), op }; }
  return { id: u, u: IDX[u], titulo, n, finales: Object.keys(n).filter(k => k.length === 2) };
};
export const RAMAS = [
  R("s", "El oso solo", `o: 🐻+🛋️ asoma El oso está solo en la sala.
    A: Sale a la loma. > 🐻+⛰️ rie El oso se asoma a la loma.
    AA: Se mete a la ola. > 🐻+🌊 moja ¡Ola mala! ¡Oso malo!
    AB: Sale la mula. > 🫏+⛰️ salta ¡El oso ama a la mula!
    B: Amasa la masa. > 🐻+🥣 rie El oso amasa esa masa.
    BA: Mi mamá se asoma. > 👩+🥣 asoma ¡Mamá ama esa masa!
    BB: El oso lame la masa. > 🐻+🥣 come ¡Oso, esa es mi masa!`),
  R("p", "La sopa mira", `o: 🐸+🍲 asoma Pepe el sapo mira la sopa.
    A: Pepe se mete a la sopa. > 🐸+🍲 moja ¡La sopa es su río!
    AA: Papá se asoma. > 👨+🍲 asoma Papá mira la sopa. ¡La sopa lo mira!
    AB: Pasa el perro. > 🐶+🍲 come ¡El perro lame la sopa y a Pepe!
    B: Pepe pasea solo. > 🐸+🏞️ pasea Pepe pasea por el río.
    BA: Se asoma la paloma. > 🕊️+🏞️ vuela ¡La paloma pasea a Pepe!
    BB: Pepe pisa la ropa. > 🐸+👕 salta ¡Papá, Pepe usa su ropa!`),
  R("n", "El mono y la luna", `o: 🐒+🌙 salta El mono mira la luna.
    A: Le tira una pelota. > ⚽+🌙 vuela La pelota pasa por la luna.
    AA: Sale una sirena. > 🧜‍♀️+🌊 baila ¡La sirena tiene la pelota!
    AB: La pelota no se para. > ⚽+🏁 rueda ¡La pelota anota en la meta!
    B: Toma su moto. > 🐒+🏍️ rueda El mono pasa en su moto.
    BA: Se topa a una rana. > 🐸+🏍️ rueda ¡La rana se mete a la moto!
    BB: Se mete a la arena. > 🏍️+🏖️ moja ¡La arena tapa la moto!`),
  R("c", "El caracol sin casa", `o: 🐌+🏠 pasea El caracol sale sin su casa.
    A: Se mete en una copa. > 🐌+🏆 asoma Su casa es una copa.
    AA: Se come un taco. > 🐌+🌮 come ¡Le cae salsa en la cara!
    AB: Un ratón se asoma. > 🐭+🏆 duerme ¡El ratón pone su cama en la copa!
    B: Toma un tuctuc. > 🐌+🛺 rueda El tuctuc corre con el caracol.
    BA: Para en el cine. > 🐌+🎬 crece ¡El caracol sale en el cine!
    BB: Para en la cocina. > 🐌+🍳 salta ¡Su casa está en la cocina!`),
  R("b", "El robot en la cama", `o: 🤖+🛏️ duerme El robot no sale de la cama.
    A: El perro le da un beso. > 🐶+🤖 salta El robot saluda al perro.
    AA: Salen a la arena. > 🤖+🏖️ gira ¡El robot tiene arena en la boca!
    AB: Salen en el barco. > 🤖+🚢 rueda ¡El robot es el capitán!
    B: Le ponen una pila. > 🤖+🔋 baila ¡El robot no para de saltar!
    BA: Salta a la nube. > 🤖+☁️ vuela ¡El robot le da un beso a la luna!
    BB: Salta al pastel. > 🤖+🎂 come ¡El robot se come todo el pastel!`),
  R("ie", "Un dinosaurio en la escuela", `o: 🦕+🏫 asoma Un dinosaurio toca la puerta de la escuela.
    A: El dinosaurio se sienta. > 🦕+🏫 brinca ¡Se rompe el piso!
    AA: Todos salen al patio. > 🦕+⚽ salta ¡Patea la pelota a la luna!
    AB: Suena el piano. > 🦕+🎹 baila ¡El dinosaurio baila con la cola!
    B: Se sube al camión. > 🦕+🚚 rueda El camión no puede con él.
    BA: Pide miel en la tienda. > 🦕+🏪 come ¡Se come la miel y la tienda!
    BB: El camión suena. > 🚚+🔊 canta ¡Cuánto ruido! Toda la ciudad sale.`),
  R("f", "La foto de la foca", `o: 🦭+📷 baila La foca quiere una foto.
    A: Posa en el sofá. > 🦭+🛋️ moja El sofá se moja todo.
    AA: El elefante se sienta. > 🐘+🛋️ crece ¡En la foto solo sale el elefante!
    AB: La jirafa se asoma. > 🦒+📷 asoma ¡En la foto solo salen sus patas!
    B: Posa en la fiesta. > 🦭+🎉 baila La foca baila en la fiesta.
    BA: Toma café. > 🦭+☕ gira ¡La foca no se duerme en un mes!
    BB: Come pastel. > 🦭+🎂 come ¡Sale en la foto con la cara sucia!`),
  R("g", "El gato en el volcán", `o: 🐱+🌋 pasea El gato sube al volcán.
    A: Le da agua al volcán. > 🐱+💧 rie El volcán se apaga.
    AA: Baja el pingüino. > 🐧+🌋 gira ¡El pingüino patina en el volcán!
    AB: Toca la guitarra. > 🐱+🎸 canta ¡El volcán canta con el gato!
    B: Busca un amigo. > 🐢+🌋 pasea La tortuga lo saluda.
    BA: Juegan a correr. > 🐢+🏁 rueda ¡Gana la tortuga! El gato se durmió.
    BB: Comen mango. > 🐱+🥭 come ¡Les queda la cara de mango!`),
  R("ll", "La llave del gallo", `o: 🐓+🔑 salta El gallo halló una llave.
    A: Busca a la ardilla. > 🐿️+🌳 asoma La ardilla guarda una caja.
    AA: La llave sirve. > 🐥+📦 salta ¡La caja está llena de pollitos!
    AB: La llave no sirve. > 🐿️+🔨 rie ¡La ardilla usa el martillo!
    B: Se la da al caballo. > 🐴+🔑 pasea El caballo corre con la llave.
    BA: Llega a un hotel. > 🐴+🏨 duerme ¡El caballo duerme en la mejor cama!
    BB: Se cae al río. > 🐟+🔑 nada ¡Un pez se lleva la llave!`),
  R("tr", "El dragón sin fuego", `o: 🐉+💧 asoma El dragón perdió su fuego.
    A: Come chile. > 🐉+🌶️ come Le sale humo por la nariz.
    AA: Come otro más. > 🐉+🔥 crece ¡Le salió un fuego enorme!
    AB: Toma leche. > 🐉+🥛 rie ¡Ahora le salen burbujas!
    B: Viaja en tren. > 🐉+🚆 rueda En el tren conoce a un tigre.
    BA: El tigre lee un cuento. > 🐯+📖 rie ¡El dragón se duerme y sueña con fuego!
    BB: El tigre le presta su sombrero. > 🐉+👒 baila ¡Del sombrero sale una estrella!`)
];
export const AUDIOS_RAMAS = RAMAS.flatMap(r => Object.values(r.n).filter(Boolean).flatMap(x => ["f:" + x.t, ...(x.op ? ["f:" + x.op] : [])]));
export const leidas = S => new Set(S.finales || []);
export const listos = S => RAMAS.filter(r => r.u <= S.u);
