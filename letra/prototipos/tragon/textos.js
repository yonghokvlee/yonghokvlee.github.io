export const T = {
  es: { letra: "Solo como cosas\nque empiezan con {}", menos: "¡Comé todo\nmenos {}!".replace("Comé", "Dame"), corta: "¡Con {}!", dos: "¡Con {} o con {}!", cat: "Hoy se me antoja...\n¡{}!", catL: "¡{} con {}!", sombra: "¡Se fue la luz!", grande: "¡Solo los\nGRANDES!", nada: "¡Estoy lleno!\n¡No toqués NADA!", nombre: "¡Quiero {}!", sigG: "GRANDE", sigN: "NADA", gruñe: "¡Tengo hambre!", popo: "¡Popó no!", causaN: "¡Te dije que nada!", causaG: "¡Ese era chiquito!", lluvia: "¡Cuidado, caen!", mal: ["¡Guácala!", "¡Qué asco!", "¡Eso no!", "¡Puaj!"], hambre: "¡Muy lento!\nMe comí un diente.", chile: "¡PICAAA! ¡Todo\nmenos el popó!", otra: "Otra vez", rec: "¡Récord!", falta: "Tu récord es {}", causa: "¿{}?\u00a0¿Con {}?", causaM: "¿{}? ¡Todo menos {}!", causaC: "¿{}? ¡Quería {}!", causaH: "¡Me dejaste con hambre!", premio: "¡Se ganó {}!", prox: "Con {} se gana {}",
    cats: { animal: "animales", comida: "comida", ropa: "ropa", vuela: "algo que vuele", rueda: "algo con ruedas" }, sig: { animal: "ANIMAL", comida: "COMIDA", ropa: "ROPA", vuela: "VUELA", rueda: "RUEDAS" }, catsL: { animal: "Un animal", comida: "Comida" } },
  en: { letra: "I only eat things\nthat start with {}", menos: "Give me anything\nbut {}!", corta: "With {}!", dos: "{} or {}!", cat: "Now I want...\n{}!", catL: "{} with {}!", sombra: "Who turned off the lights?", grande: "Only the\nBIG ones!", nada: "I'm full!\nDon't touch ANYTHING!", nombre: "I want {}!", sigG: "BIG", sigN: "NOTHING", gruñe: "I'm hungry!", popo: "Not the poop!", causaN: "I said NOTHING!", causaG: "That one was tiny!", lluvia: "Heads up, falling!", mal: ["Yuck!", "Eww!", "Not that!", "Blegh!"], hambre: "Too slow!\nI ate my tooth.", chile: "HOT! Tap everything\nbut the poop!", otra: "Again", rec: "New best!", falta: "Your best is {}", causa: "{}?\u00a0With {}?", causaM: "{}? Anything but {}!", causaC: "{}? I wanted {}!", causaH: "You let me starve!", premio: "He got {}!", prox: "Reach {} and he gets {}",
    cats: { animal: "animals", comida: "food", ropa: "clothes", vuela: "something that flies", rueda: "something on wheels" }, sig: { animal: "ANIMAL", comida: "FOOD", ropa: "CLOTHES", vuela: "FLIES", rueda: "WHEELS" }, catsL: { animal: "An animal", comida: "Food" } },
  ko: { letra: "난 {}으로 시작하는\n것만 먹어", menos: "{}만 빼고\n다 줘!", corta: "{}!", dos: "{} 아니면 {}!", cat: "이번엔...\n{} 먹을래!", catL: "{}으로 시작하는\n{}!", sombra: "앗, 정전이다!", grande: "무조건\n큰 것만!", nada: "배불러!\n아무것도 누르지 마!", nombre: "{} 줘!", sigG: "큰 것", sigN: "멈춰", gruñe: "배고파!", popo: "똥은 싫어!", causaN: "누르지 말라니까!", causaG: "그건 작잖아!", lluvia: "위에서 떨어진다!", mal: ["우웩!", "퉤퉤!", "이거 말고!", "으악!"], hambre: "느려!\n배고파서 이가 빠졌어.", chile: "앗, 매워!\n똥만 빼고 다 눌러!", otra: "한 판 더", rec: "최고 기록!", falta: "최고 기록은 {}", causa: "{}? {}으로 시작해야지!", causaM: "{}? {}만 빼라니까!", causaC: "{}? {} 달라니까!", causaH: "배고프다니까!", premio: "{} 생겼다!", prox: "{}개 먹으면 {} 생겨",
    cats: { animal: "동물", comida: "진짜 음식", ropa: "옷이랑 신발", vuela: "나는 거", rueda: "바퀴 달린 거" }, sig: { animal: "동물", comida: "음식", ropa: "옷", vuela: "나는 것", rueda: "바퀴" }, catsL: { animal: "동물", comida: "음식" } }
};
// récord de una partida -> adorno
export const JOYAS = [
  [15, "1f380", "un moño", "a bow", "리본이"], [25, "1f576", "lentes de sol", "shades", "선글라스가"], [40, "1f3a9", "un sombrero", "a top hat", "마술사 모자가"], [60, "1f98b", "una mariposa", "a butterfly", "나비 친구가"], [80, "1f451", "una corona", "a crown", "왕관이"], [120, "1f388", "un globo", "a balloon", "풍선이"]
];
const s = x => [...x].filter(c => c.codePointAt(0) !== 0xfe0f).map(c => c.codePointAt(0).toString(16));
// [sí, dudoso]: lo dudoso nunca sale en ese antojo
export const CATS = {
  animal: [s("🐶🐱🐭🐰🦊🐻🐼🦁🐯🐮🐷🐸🐵🐔🐧🦆🦉🦇🐺🐴🐝🦋🐌🐞🐜🕷🐢🐍🐙🦀🦈🐬🐳🐊🐘🦒🐪🦘🐐🐑🦙🦜🦩🦥🦔🐿🦎"), s("🍗🍣🥚🦄🐉🦖🧸🦴🪺👽🪶💀🌭🍯🤡👶👻")],
  comida: [s("🍎🍐🍊🍋🍌🍉🍇🍓🍒🍑🥭🍍🥥🥝🍅🥑🥕🌽🥔🧅🧄🍄🥒🍞🧀🥚🍗🍔🍕🌮🌭🍿🍦🍩🍪🍫🍰🍯🍜🍣🍙"), s("🎃🥛☕🐔🐷🦀🐙🦆🐮🐰🐑🐐🦈🪺🧊🌵🦴🌶🐸🐌🐜🐟👶🌻")],
  ropa: [s("👕👖👗🧦👟👠👢🧢🎩🧤🧣"), s("👑👓👜🎒💍☂")],
  vuela: [s("✈🚀🚁🦋🐝🦉🦇🦜🪁🎈🐉"), s("🐞🦆🐔🐧🦩🦄👽👻🌙⭐☁🪶☀🏹🌈⚡🐜⚽🏀🔥🦖🪺🐿")],
  rueda: [s("🚗🚕🚌🚑🚒🚜🚲🏍🚂"), s("✈🚁🚀🎒🪑🪣🍕🍩⛵🛏")]
};
