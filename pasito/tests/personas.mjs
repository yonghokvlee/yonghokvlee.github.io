// 핵심 가상 부모 32명. truth = 아이의 실제 단계, said = 부모가 처음 고른 단계(틀릴 수 있음).
const P = (n, who, ageM, cond, truth, said, prio, mats, min, flags, x) => {
  const k = ["len", "soc", "aba", "mot", "auto"], o = a => Object.fromEntries(k.map((q, i) => [q, a[i]]));
  return { n, who, ageM, cond: cond.split(","), truth: o(truth), said: o(said), prio, mats: mats.split(" ").filter(Boolean), min, flags: Object.fromEntries((flags || "").split(" ").filter(Boolean).map(f => [f, true])), lit: 1, chaos: .3, skeptic: .3, ...x };
};
const COMMON = "calcetin caja papel crayon almohada silla olla palangana fruta masa cepillo botella";
export const CORE = [
  P("Marta", "28세 엄마, 과테말라시티 12구역. 말이 늦은 3세", 36, "delay", [1, 2, 2, 2, 2], [1, 2, 2, 2, 2], "len", COMMON, 10, "", {}),
  P("Juana", "34세 엄마, 토토니카판. 스페인어 읽기가 느림. 2세", 26, "delay", [1, 1, 1, 1, 1], [1, 1, 1, 2, 1], "len", "olla masa palangana fruta", 5, "mouth", { lit: .35, chaos: .5 }),
  P("Carlos", "31세 아빠, 믹스코 운전기사. ADHD 6세", 74, "adhd", [3, 2, 2, 3, 3], [3, 3, 1, 3, 3], "aba", COMMON, 5, "", { chaos: .6 }),
  P("Doña Elvira", "61세 할머니, 케찰테낭고. 폰이 낯섦. 자폐 4세", 50, "autism", [1, 1, 1, 2, 1], [2, 1, 1, 2, 1], "sen", "almohada olla fruta masa silla", 10, "noise", { lit: .55, chaos: .2 }),
  P("Sofía", "25세 엄마, 치말테낭고. 다운증후군 2세", 28, "dd", [1, 2, 1, 1, 1], [1, 2, 1, 1, 1], "mot", COMMON, 10, "mouth", {}),
  P("Lucía", "38세 엄마, 자폐와 ADHD 5세, 치료비로 지침", 64, "autism,adhd", [2, 1, 2, 2, 2], [2, 1, 2, 3, 2], "sen", COMMON + " tapitas ganchos", 10, "noise touch", { skeptic: .6 }),
  P("Rosa", "22세 엄마, 알타베라파스. 물건 거의 없음, 데이터 부족", 32, "delay", [1, 1, 1, 2, 1], [1, 1, 2, 2, 1], "len", "", 5, "", { lit: .5, chaos: .6 }),
  P("Ana Lucía", "33세 엄마, 휠체어 타는 뇌성마비 5세", 62, "dd", [2, 2, 2, 1, 1], [2, 2, 2, 1, 1], "auto", COMMON, 15, "nowalk", {}),
  P("Pedro", "40세 아빠, 에스쿠인틀라. 잘 못 듣는 4세", 49, "delay", [1, 2, 2, 2, 2], [1, 2, 1, 2, 2], "len", COMMON, 10, "nohear", { lit: .7 }),
  P("Gabriela", "29세 엄마, 저시력 3세", 40, "delay", [2, 1, 2, 1, 1], [2, 2, 2, 1, 1], "mot", COMMON, 10, "nosee", {}),
  P("Karen", "27세 콜센터 야간 근무. 자폐 3세", 38, "autism", [1, 1, 1, 2, 1], [1, 1, 1, 1, 1], "soc", COMMON, 5, "touch", { chaos: .7 }),
  P("Silvia", "36세 엄마, 아이 넷. ADHD 7세", 88, "adhd", [3, 3, 2, 3, 2], [3, 2, 2, 3, 3], "auto", COMMON + " tapitas ganchos", 5, "", { chaos: .8 }),
  P("Miguel", "35세 아빠, 의심 많음. 말이 늦은 2세", 24, "delay", [1, 1, 1, 1, 1], [2, 1, 1, 1, 1], "len", COMMON, 10, "mouth", { skeptic: .85 }),
  P("Tía Berta", "45세 이모, 페텐. 지적장애 8세를 돌봄", 98, "dd", [2, 2, 2, 2, 2], [2, 2, 1, 2, 2], "auto", "olla palangana ganchos caja calcetin fruta", 10, "", { lit: .6 }),
  P("Daniela", "31세 교사. 자폐 6세, 말을 잘함", 76, "autism", [3, 2, 3, 3, 3], [3, 2, 3, 3, 3], "soc", COMMON + " tapitas ganchos", 15, "noise", { chaos: .15 }),
  P("Heidy", "19세 엄마, 비야누에바. 18개월, 걱정됨", 18, "delay", [1, 1, 1, 1, 1], [1, 1, 1, 1, 1], "soc", "calcetin caja papel almohada", 5, "mouth", { chaos: .5 }),
  P("Óscar", "42세 아빠, 경련 병력이 있는 4세", 54, "dd", [2, 1, 2, 2, 1], [2, 1, 2, 1, 1], "auto", COMMON, 10, "seizure", {}),
  P("Marisol", "30세 엄마, 말을 잃은 2세 반", 30, "delay", [1, 1, 1, 2, 1], [1, 1, 1, 2, 1], "len", COMMON, 10, "lost mouth", { skeptic: .4 }),
  P("Wendy", "26세 엄마, 손 쓰기가 어려운 뇌성마비 3세", 42, "dd", [1, 2, 2, 1, 1], [1, 2, 2, 1, 1], "len", COMMON, 10, "nowalk nohands mouth", {}),
  P("Jorge", "37세 아빠, 미국에서 일하다 귀국. ADHD 5세", 60, "adhd", [3, 2, 1, 3, 2], [3, 2, 2, 2, 2], "sen", COMMON + " tapitas", 10, "", { skeptic: .5, chaos: .4 }),
  P("Don Chepe", "66세 할아버지, 할라파. 손주 둘을 봄, 글씨가 잘 안 보임", 58, "delay", [2, 2, 1, 2, 2], [2, 2, 2, 2, 2], "aba", "olla silla almohada fruta masa", 10, "", { lit: .45, chaos: .3 }),
  P("Ixchel", "24세 엄마, 솔롤라. 집에서는 카크치켈어를 씀. 2세 반", 31, "delay", [1, 1, 1, 1, 2], [1, 2, 1, 1, 2], "len", "olla masa palangana fruta calcetin", 5, "mouth", { lit: .4, chaos: .4 }),
  P("Brenda", "32세 엄마, 쌍둥이 4세 중 한 명이 자폐", 52, "autism", [1, 1, 2, 2, 2], [1, 2, 2, 2, 2], "soc", COMMON, 5, "noise", { chaos: .7 }),
  P("Kevin", "20세 형, 어머니가 일할 때 ADHD 동생 7세를 봄", 86, "adhd", [3, 2, 2, 3, 3], [3, 2, 1, 3, 3], "mot", COMMON + " tapitas", 10, "", { chaos: .55, skeptic: .5 }),
  P("Mirna", "39세 엄마, 가정부로 주 6일 근무. 다운증후군 6세", 72, "dd", [2, 2, 2, 1, 2], [2, 2, 2, 2, 2], "auto", COMMON, 5, "", { chaos: .75 }),
  P("Fernando", "34세 아빠, 개발자. 앱을 많이 써 봐서 금방 질림. 3세", 37, "delay", [1, 2, 2, 2, 2], [1, 2, 2, 2, 2], "len", COMMON + " tapitas ganchos", 15, "", { skeptic: .7, chaos: .35 }),
  P("Paola", "29세 엄마, 다른 치료 앱을 쓰다 지움. 자폐 4세", 47, "autism", [2, 1, 1, 2, 1], [2, 1, 2, 2, 1], "aba", COMMON, 10, "touch", { skeptic: .75 }),
  P("Seño Lety", "50세 어린이집 교사, 우에우에테낭고. 반 아이에게 씀. 5세", 63, "delay", [2, 2, 2, 2, 2], [2, 2, 2, 2, 2], "soc", COMMON + " tapitas ganchos", 15, "", { chaos: .2, skeptic: .2 }),
  P("Yesenia", "23세 엄마, 이사바르. 폰 한 대를 남편과 같이 씀. 2세", 27, "delay", [1, 1, 1, 1, 1], [1, 1, 1, 1, 1], "sen", "palangana fruta calcetin", 5, "mouth", { lit: .6, chaos: .65 }),
  P("Estuardo", "45세 아빠, 주말에만 아이를 만남. ADHD 8세", 100, "adhd", [3, 3, 2, 3, 3], [3, 3, 3, 3, 3], "aba", COMMON, 15, "", { chaos: .8, skeptic: .45 }),
  P("Claudia", "41세 엄마, 우울감으로 기운이 없음. 발달지연 3세", 44, "delay", [2, 1, 2, 2, 1], [1, 1, 1, 2, 1], "soc", COMMON, 5, "", { chaos: .6, skeptic: .55 }),
  P("Madre Inés", "55세 보호시설 돌봄이. 병력을 잘 모르는 9세, 보행 어려움", 108, "dd", [2, 1, 2, 1, 2], [2, 2, 2, 1, 1], "mot", "caja papel crayon almohada silla palangana", 10, "nowalk", { chaos: .4 }),
];
export function randomFamily(R, i) {
  const pick = a => a[Math.floor(R() * a.length)], ageM = 18 + Math.floor(R() * 91), top = ageM < 30 ? 1.5 : ageM < 54 ? 2.3 : 3;
  const lv = () => Math.max(1, Math.min(3, Math.round(top - R() * 1.6))), k = ["len", "soc", "aba", "mot", "auto"], truth = {}, said = {};
  for (const a of k) { truth[a] = lv(); said[a] = R() < .7 ? truth[a] : Math.max(1, Math.min(3, truth[a] + (R() < .5 ? -1 : 1))); }
  const flags = {}; for (const [f, p] of Object.entries({ mouth: ageM < 48 ? .4 : .12, nowalk: .06, nohands: .03, nohear: .05, nosee: .04, seizure: .07, noise: .25, touch: .2, lost: .05 })) if (R() < p) flags[f] = true;
  if (flags.nohands) truth.mot = said.mot = 1;
  const rich = R(), all = ["calcetin", "caja", "papel", "crayon", "almohada", "silla", "olla", "palangana", "fruta", "masa", "botella", "tapitas", "ganchos", "cepillo"];
  const r = R(), cond = r < .55 ? ["delay"] : r < .7 ? ["autism"] : r < .84 ? ["adhd"] : r < .95 ? ["dd"] : ["autism", "adhd"];
  return { n: "F" + i, ageM, cond, truth, said, prio: pick(["len", "len", "sen", "aba", "soc", "mot", "auto"]), mats: all.filter(() => R() < .25 + rich * .75), min: pick([5, 5, 10, 10, 15]), flags, lit: Math.min(1, .3 + R()), chaos: R() * .8, skeptic: R() * .9 };
}
