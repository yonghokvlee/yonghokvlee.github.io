// Contenido de Ya Leo. El orden de las consonantes sigue la guía de 1.º primaria del Mineduc de Guatemala (TAS 2022):
// m, l, s, r, p, t, n, c, q, d, b, j, f, v, ñ, g, h, z, ll, y, x, w. Las vocales entran junto a la m para leer una palabra el primer día.
// Palabras: "sí-la-bas|emoji". Frases: "Texto.|emoji correcto|distractor|distractor".
// tests/contenido.mjs comprueba que ninguna palabra ni frase use algo que todavía no se ha enseñado.
const U = (id, nuevas, muestra, sil, palabras, frases) => ({ id, nuevas: nuevas.split(" "), muestra, sil: sil.split(" "), palabras: palabras.trim().split(/\s+/).map(p => { const [s, e] = p.split("|"); return { s: s.split("-"), t: s.replaceAll("-", ""), e }; }), frases: frases.trim().split("\n").map(f => { const [t, e, ...d] = f.trim().split("|"); return { t, e, d }; }) });

export const UNIDADES = [
  U("m", "a e i o u m", "m", "ma me mi mo mu a e i o u", "ma-má|👩 a-mo|❤️ mi-mo|🤗 o-í|👂",
    `Mi mamá.|👩|🍎|🐶
     Amo a mi mamá.|👩|🚗|🐟
     Mi mamá me ama.|👩|🏠|⚽`),
  U("l", "l", "l", "la le li lo lu", "a-la|🪽 o-la|🌊 lo-mo|🥩 lo-ma|⛰️ le-o|📖 mu-la|🫏 ma-lo|😈",
    `Leo a mi mamá.|📖|🌊|🫏
     La mula me ama.|🫏|👩|🌊
     Amo la ola.|🌊|🪽|📖`),
  U("s", "s", "s", "sa se si so su", "o-so|🐻 sa-la|🛋️ mu-se-o|🏛️ mi-sa|⛪ su-ma|➕ ma-sa|🥣",
    `Ese oso es malo.|🐻|🫏|🌊
     Mi mamá sale a la sala.|🛋️|🏝️|🐻
     Amo ese museo.|🏛️|🐻|📖`),
  U("r", "r rr", "r", "ra re ri ro ru rra rre rri rro rru", "ro-sa|🌹 ri-sa|😂 rí-o|🏞️ lo-ro|🦜 a-ro|⭕ ra-mo|💐 re-mo|🛶 mu-ro|🧱",
    `El loro se ríe.|🦜|🐻|🌹
     La rosa es rara.|🌹|🦜|🛶
     Remo solo en el río.|🛶|💐|😂`),
  U("p", "p", "p", "pa pe pi po pu", "pa-pá|👨 so-pa|🍲 pe-ra|🍐 ma-pa|🗺️ sa-po|🐸 pe-rro|🐶 ma-ri-po-sa|🦋 pa-lo-ma|🕊️ lu-pa|🔍 ro-pa|👕 pi-la|🔋 pu-ma|🐆 po-po-ro-po|🍿",
    `Mi papá me lee.|👨|🐸|🍐
     El sapo pasea.|🐸|🐶|🍲
     Mi perro pisa la ropa.|🐶|🦋|👨
     La mariposa pasa.|🦋|🐸|🗺️`),
  U("t", "t", "t", "ta te ti to tu", "to-ma-te|🍅 pa-to|🦆 pe-lo-ta|⚽ mo-to|🏍️ ma-le-ta|🧳 té|🍵 me-ta|🏁 ra-ta|🐀 pi-ra-ta|🏴‍☠️ to-ro|🐂 ma-ta|🌿 e-lo-te|🌽",
    `El pato toma la sopa.|🦆|🐸|🏍️
     Tu pelota está rota.|⚽|🍅|🧳
     Mi tío ama su moto.|🏍️|🍅|🦆
     La rata mete el tomate.|🐀|🦆|⚽`),
  U("n", "n", "n", "na ne ni no nu", "lu-na|🌙 ma-no|✋ mo-no|🐒 ra-na|🐸 pi-no|🌲 no-ta|🎵 u-no|1️⃣ pe-pi-no|🥒 a-re-na|🏖️ si-re-na|🧜‍♀️",
    `La luna sale.|🌙|🌲|✋
     El mono no es malo.|🐒|🐸|🌙
     La rana se asoma.|🐸|🐒|🎵
     Mi mano tiene arena.|✋|🌙|🌲`),
  U("al", "coda", "al", "al el as es an en ar or on in", "sol|☀️ pan|🍞 sal|🧂 li-món|🍋 le-ón|🦁 ra-tón|🐭 mar|🌊 me-lón|🍈 pas-tel|🎂 pan-ta-lón|👖 is-la|🏝️ tar-ta|🥧 an-te-na|📡",
    `El sol sale por el mar.|☀️|🍞|🐭
     El león tiene un ratón.|🦁|🍋|🎂
     Papá pone sal en el pan.|🍞|🦁|👖
     El ratón está en la isla.|🐭|🦁|☀️`),
  U("c", "c", "c", "ca co cu ce ci", "ca-sa|🏠 ca-ma|🛏️ co-co|🥥 ta-co|🌮 co-pa|🏆 ca-mi-sa|👔 ro-ca|🪨 ca-ra-col|🐌 co-ro-na|👑 co-ci-na|🍳 ci-ne|🎬 tuc-tuc|🛺 ca-nas-ta|🧺 cas-co|⛑️",
    `El caracol come en la cama.|🐌|🏠|👑
     Mi casa tiene cocina.|🏠|🚚|🥥
     Papá come un taco.|🌮|🥥|🛏️
     La corona está en la cama.|👑|🐌|🏠`),
  U("q", "q", "qu", "que qui", "que-so|🧀 pa-que-te|📦 ra-que-ta|🏸 mos-qui-to|🦟 es-quí|🎿 ta-qui-to|🌮",
    `El ratón come queso.|🧀|📦|🦟
     Aquí está mi paquete.|📦|🧀|🦟
     El mosquito me pica.|🦟|🧀|🎿`),
  U("d", "d", "d", "da de di do du", "de-do|☝️ da-do|🎲 ni-do|🪺 mo-ne-da|🪙 di-ne-ro|💵 can-da-do|🔒 en-sa-la-da|🥗 pes-ca-do|🐟 dos|2️⃣ so-da|🥤 san-dí-a|🍉 te-ne-dor|🍴",
    `El dado cae en el dedo.|🎲|🪺|🪙
     Dame dos monedas.|🪙|🥗|🔒
     El pescado nada solo.|🐟|🥗|🎲
     Papá come ensalada.|🥗|🎲|🪙`),
  U("b", "b", "b", "ba be bi bo bu", "be-bé|👶 bo-ta|🥾 bo-ca|👄 nu-be|☁️ ár-bol|🌳 lo-bo|🐺 bar-co|🚢 ba-na-no|🍌 bu-rro|🫏 ba-lón|🏀 ro-bot|🤖 ban-de-ra|🚩 cu-bo|🧊 ba-rri-le-te|🪁",
    `El bebé se ríe.|👶|🐺|🥾
     El lobo sube al barco.|🐺|👶|☁️
     El burro come banano.|🍌|🥾|🚢
     Una nube tapa el sol.|☁️|🌳|👄`),
  U("ie", "dip", "ie", "ie ue ia io ua ai", "pie|🦶 pia-no|🎹 miel|🍯 puer-ta|🚪 dien-te|🦷 rui-do|🔊 tien-da|🏪 cua-der-no|📓 es-cue-la|🏫 au-to|🚗 ser-pien-te|🐍 bai-le|💃 cien|💯 me-dias|🧦 seis|6️⃣ di-no-sau-rio|🦕 ca-mión|🚚",
    `La serpiente no tiene pies.|🐍|🎹|🚪
     El dinosaurio come miel.|🦕|🚪|📓
     Mi papá sube al camión.|🚚|🦷|🍯
     Mi cuaderno está en la escuela.|🏫|🦷|🍯
     La puerta de la tienda está sucia.|🚪|🐍|🎹`),
  U("j", "j", "j", "ja je ji jo ju", "o-jo|👁️ a-be-ja|🐝 ca-ja|📦 co-ne-jo|🐰 re-loj|⌚ ja-bón|🧼 o-re-ja|👂 na-ran-ja|🍊 pá-ja-ro|🐦 ti-je-ras|✂️ a-jo|🧄",
    `El conejo tiene orejas.|🐰|🍊|⌚
     La abeja pica al pájaro.|🐝|🐰|🧼
     La naranja está en la caja.|🍊|👁️|🐝
     El reloj es de papá.|⌚|🍊|✂️`),
  U("f", "f", "f", "fa fe fi fo fu", "ca-fé|☕ fo-ca|🦭 fo-to|📷 e-le-fan-te|🐘 te-lé-fo-no|☎️ so-fá|🛋️ del-fín|🐬 ji-ra-fa|🦒 fa-mi-lia|👪 fo-co|💡 fa-rol|🏮 fies-ta|🎉",
    `La foca saluda al delfín.|🦭|☕|🦒
     El elefante no cabe en el sofá.|🐘|📷|🐬
     Mi familia está en la foto.|📷|☕|🦭
     Papá toma café.|☕|🐘|💡`),
  U("v", "v", "v", "va ve vi vo vu", "va-ca|🐄 u-va|🍇 vol-cán|🌋 a-vión|✈️ ven-ta-na|🪟 va-so|🥛 ve-la|🕯️ vio-lín|🎻 o-ve-ja|🐑 ve-na-do|🦌 nue-ve|9️⃣ no-via|👰",
    `La vaca come uvas.|🐄|🌋|✈️
     El avión pasa por el volcán.|✈️|🐑|🍇
     La oveja ve por la ventana.|🐑|🎻|🌋
     El vaso está vacío.|🥛|🍇|🐄`),
  U("ñ", "ñ", "ñ", "ña ñe ñi ño ñu", "ni-ño|👦 ni-ña|👧 pi-ña|🍍 a-ra-ña|🕷️ mon-ta-ña|🏔️ mu-ñe-co|⛄ ba-ño|🛁 u-ña|💅 cas-ta-ña|🌰 mo-ño|🎀 a-ño|📅",
    `La niña come piña.|🍍|🕷️|🛁
     La araña sube la montaña.|🕷️|🍍|👦
     El niño se baña.|🛁|🌰|🕷️`),
  U("g", "g", "g", "ga go gu gue gui ge gi", "ga-to|🐱 go-ta|💧 tor-tu-ga|🐢 fue-go|🔥 gui-ta-rra|🎸 á-gui-la|🦅 gu-sa-no|🐛 man-go|🥭 can-gu-ro|🦘 go-ri-la|🦍 go-rra|🧢 gi-ra-sol|🌻 a-gua|🚰 pin-güi-no|🐧 a-mi-gos|👭",
    `El gato mira la gota.|🐱|🔥|🐢
     La tortuga gana la copa.|🐢|🦅|🎸
     Mi amigo toca la guitarra.|🎸|🐱|🥭
     El águila ve el fuego.|🦅|🐢|🧢`),
  U("h", "h", "h", "ha he hi ho hu", "he-la-do|🍦 hue-vo|🥚 ho-ja|🍃 hor-mi-ga|🐜 ho-tel|🏨 ha-da|🧚 hue-so|🦴 hi-lo|🧵 hon-go|🍄 bú-ho|🦉",
    `La hormiga sube a la hoja.|🐜|🥚|🦉
     Mi helado es de mora.|🍦|🦴|🍄
     El búho duerme de día.|🦉|🍦|🐜
     El perro busca un hueso.|🦴|🍃|🏨`),
  U("z", "z", "z", "za ce ci zo zu", "za-pa-to|👞 lá-piz|✏️ ta-za|☕ na-riz|👃 co-ra-zón|❤️ man-za-na|🍎 pez|🐟 zo-rro|🦊 za-na-ho-ria|🥕 ce-re-za|🍒 a-rroz|🍚 diez|🔟 bu-zón|📫",
    `El zorro perdió un zapato.|🦊|🍒|✏️
     Mi lápiz es azul.|✏️|👃|🍎
     Ahora comemos arroz.|🍚|👞|🦊
     El pez da vueltas.|🐟|🥕|👃`),
  U("ll", "ll", "ll", "lla lle lli llo llu", "lla-ve|🔑 si-lla|🪑 ga-lli-na|🐔 llu-via|🌧️ ga-llo|🐓 ca-ba-llo|🐴 a-ni-llo|💍 ce-pi-llo|🪥 ar-di-lla|🐿️ ba-lle-na|🐋 ce-bo-lla|🧅 mar-ti-llo|🔨 po-lli-to|🐥 ca-me-llo|🐪 tor-ti-lla|🫓",
    `El pollito come arroz.|🐥|🔑|🌧️
     La gallina se sube a la silla.|🐔|🐋|💍
     El caballo camina en la lluvia.|🐴|🪥|🐿️
     La ardilla tiene la llave.|🐿️|🪑|🐥`),
  U("ch", "ch", "ch", "cha che chi cho chu", "le-che|🥛 no-che|🌃 chi-le|🌶️ cu-cha-ra|🥄 mo-chi-la|🎒 o-cho|8️⃣ cho-co-la-te|🍫 chom-pi-pe|🦃 du-cha|🚿",
    `El chompipe no toma leche.|🦃|🌶️|🎒
     Mi mochila pesa mucho.|🎒|🌃|🥄
     De noche tomo chocolate.|🍫|🦃|🚿`),
  U("y", "y", "y", "ya ye yi yo yu", "yo-yo|🪀 pa-ya-so|🤡 ra-yo|⚡ a-yo-te|🎃 co-yo-te|🐺 rey|🤴 jo-ya|💎 yo-ga|🧘",
    `El payaso juega yoyo.|🤡|⚡|🎃
     Mamá hace dulce de ayote.|🎃|🪀|🤴
     El rey ya se cayó.|🤴|⚡|🤡`),
  U("x", "x k w", "x", "xa xi ki ka wi", "ta-xi|🚕 sa-xo-fón|🎷 ki-wi|🥝 ko-a-la|🐨 bo-xe-o|🥊 ka-ra-te|🥋",
    `El koala come kiwi.|🐨|🚕|🎷
     El taxi espera a mi tía.|🚕|🥝|🥊
     Mi tío toca el saxofón.|🎷|🐨|🚕`),
  U("tr", "trab_r", "tr", "tra tre bra bre cri cre dra pri fru gra gri", "tren|🚆 li-bro|📖 ca-bra|🐐 fre-sa|🍓 ti-gre|🐯 dra-gón|🐉 som-bre-ro|👒 es-tre-lla|⭐ trom-pe-ta|🎺 a-bri-go|🧥 can-gre-jo|🦀 ce-bra|🦓 re-tra-to|🖼️",
    `El tigre lee un libro.|📖|🚆|🍓
     El dragón tiene un sombrero.|🐉|🐐|🦀
     El tren va a Guatemala.|🚆|⭐|🐯
     La cabra come fresas.|🐐|🎺|🐉`),
  U("bl", "trab_l", "bl", "bla ble blo cla cle cli flo fla glo pla plo plu", "glo-bo|🎈 flor|🌸 pla-to|🍽️ bi-ci-cle-ta|🚲 plan-ta|🪴 re-gla|📏 plu-ma|🪶 flau-ta|🪈 cla-vel|🌺 blu-sa|👚 i-gle-sia|⛪",
    `El globo se fue volando.|🎈|🚲|🪴
     La flor está en la planta.|🌸|📏|🎈
     Voy en bicicleta a la iglesia.|🚲|🌸|🪶
     Ya sé leer un libro completo.|📖|🎈|🪴`)
];

// Cómo presenta la voz cada unidad.
export const PRESENTA = { m: "Esta es la eme.", l: "Esta es la ele.", s: "Esta es la ese.", r: "Esta es la erre.", p: "Esta es la pe.", t: "Esta es la te.", n: "Esta es la ene.", al: "Ahora la vocal va primero.", c: "Esta es la ce.", q: "Esta es la cu. Siempre va con la u.", d: "Esta es la de.", b: "Esta es la be.", ie: "Dos vocales se leen juntas.", j: "Esta es la jota.", f: "Esta es la efe.", v: "Esta es la uve.", ñ: "Esta es la eñe.", g: "Esta es la ge.", h: "Esta es la hache. No suena.", z: "Esta es la zeta.", ll: "Dos eles juntas: elle.", ch: "La ce y la hache juntas: che.", y: "Esta es la ye.", x: "La equis, la ka y la doble u.", tr: "Dos letras con la erre.", bl: "Dos letras con la ele." };
export const VOZ = { hola: "¡Hola! Vamos a leer.", oye: "Toca lo que oyes.", traza: "Ahora escríbela con el dedo.", arma: "Arma la palabra.", lee: "Ahora lee tú.", frase: "Lee todo, y toca el dibujo.", casi: "Casi. Mira otra vez.", bien1: "¡Muy bien!", bien2: "¡Eso es!", bien3: "¡Excelente!", tu: "¡Lo leíste tú!", fin: "¡Terminaste! Nos vemos mañana.", toca: "Toca y escucha." };
// Nombre de archivo de cada audio.
export const clave = t => t.toLowerCase().normalize("NFC").replace(/[^a-zñáéíóúü0-9 ]/g, "").trim().replace(/ /g, "-").replace(/[^a-z0-9-]/g, c => "_" + c.codePointAt(0).toString(16));
export const AUDIOS = () => [...new Set([...UNIDADES.flatMap(u => [...u.sil.map(s => "s:" + s), ...u.palabras.flatMap(p => [...p.s.map(s => "s:" + s), "w:" + p.t]), ...u.frases.map(f => "f:" + f.t)]), ...Object.values(PRESENTA).map(t => "f:" + t), ...Object.values(VOZ).map(t => "f:" + t)])];

// Letras que se escriben con el dedo en cada lección de la unidad.
export const TRAZA = { m: ["m", "a", "i"], l: ["l", "e"], s: ["s", "o"], r: ["r", "u"], p: ["p"], t: ["t"], n: ["n"], al: ["a", "l"], c: ["c"], q: ["q"], d: ["d"], b: ["b"], ie: ["e", "u"], j: ["j"], f: ["f"], v: ["v"], ñ: ["ñ"], g: ["g"], h: ["h"], z: ["z"], ll: ["l"], ch: ["c", "h"], y: ["y"], x: ["x", "k", "w"], tr: ["t", "r"], bl: ["b", "l"] };
