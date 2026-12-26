// Las fiestas del barrio: ocho bolsas cada una. Lo que pidió cada vecino llega a la fiesta tal como quedó en la bolsa.
// Cada bolsa: q quién la lleva, j lo que tiene que llegar entero, come quién se lo puede comer, rara cómo se porta la bolsa,
// e cómo llegan las cosas (cuelga de un lazo, canasto, saca: hay unos colados adentro; si no, de la mesa),
// m con qué se cierra (gira, salta, tira, pica; si no, empujando), l lista fija, f forma (índice de FORMA), nueva lo que se estrena.
export const POR_FIESTA = 8,
  MINIMO = 6; // cuántas cosas enteras hacen falta para que haya fiesta
export const FIESTAS = [
  {
    id: 'cumple',
    q: 'nina',
    calle: 'calle',
    t: { es: 'El cumple de Nina', en: "Nina's birthday", ko: '니나의 생일' },
    b: [
      { q: 'nina', j: 'sandia', f: 0 },
      { q: 'chejo', j: 'leche', f: 1 },
      { q: 'lupita', j: 'corazon', m: 'gira', f: 3 },
      { q: 'kevin', j: 'balon', m: 'tira', l: ['pan', 'balon', 'leche', 'taxi', 'lata', 'cubeta', 'agua'], f: 2 },
      { q: 'gladis', j: 'huevos', m: 'salta', f: 4 },
      { q: 'tono', j: 'guitarra', e: 'saca', colado: 'gato', l: ['pan', 'gato', 'guitarra', 'gato', 'balon', 'gato', 'lata', 'gato'], f: 0 },
      { q: 'beto', j: 'pinata', e: 'cuelga', m: 'gira', f: 6 },
      { q: 'meches', j: 'pastel', f: 5, nueva: 'pastel' },
    ],
  },
  {
    id: 'lago',
    q: 'seno',
    calle: 'calle-lago',
    t: { es: 'Paseo al lago', en: 'A day at the lake', ko: '호수로 소풍 가요' },
    d: {
      es: 'Son bolsas con agua: lo liviano sube y flota.',
      en: 'Bags full of water! Light things float to the top.',
      ko: '물이 든 봉지예요. 가벼운 건 둥둥 떠요.',
    },
    b: [
      { q: 'profe', j: 'pato', m: 'pica', f: 0, nueva: 'pato' },
      { q: 'pili', j: 'tortuga', m: 'salta', f: 5 },
      { q: 'nacho', j: 'paraguas', rara: 'viento', e: 'cuelga', f: 3, nueva: 'paraguas' },
      { q: 'iris', j: 'huevos', m: 'pica', l: ['pato', 'huevos', 'pato', 'pato', 'pato'], f: 0 },
      { q: 'kevin', j: 'cereal', rara: 'mini', e: 'canasto', m: 'gira', f: 6 },
      {
        q: 'chusita',
        j: 'barrilete',
        e: 'saca',
        colado: 'gato',
        l: ['huevos', 'gato', 'barrilete', 'gato', 'pan', 'gato', 'gato', 'gato'],
        f: 7,
        nueva: 'barrilete',
      },
      { q: 'tono', j: 'pecera', e: 'cuelga', m: 'pica', f: 4, nueva: 'pecera' },
      { q: 'chente', j: 'sandiaG', l: ['tomate', 'huevos', 'sandiaG', 'pez', 'banano', 'pan'], f: 2 },
    ],
  },
  {
    id: 'boda',
    q: 'yoli',
    calle: 'calle-arco',
    t: { es: 'La boda de Yoli', en: "Yoli's wedding", ko: '욜리가 결혼해요' },
    d: {
      es: 'Hay invitados con hambre: aparte la comida del gato y de la gallina.',
      en: 'Hungry guests! Keep the food away from the cat and the hen.',
      ko: '고양이와 닭이 배고파요. 음식과 떨어뜨려 놓으세요.',
    },
    b: [
      { q: 'rolo', j: 'pez', come: 'gato', f: 5 },
      { q: 'mirna', j: 'maceta', e: 'cuelga', m: 'pica', f: 1 },
      { q: 'walter', j: 'mazorca', come: 'gallina', m: 'gira', f: 5, nueva: 'gallina' },
      { q: 'dj', j: 'radio', m: 'tira', f: 4, nueva: 'radio' },
      { q: 'tere', j: 'leche', rara: 'hule', f: 6 },
      {
        q: 'lic',
        j: 'taza',
        e: 'saca',
        colado: 'gallina',
        l: ['balon', 'gallina', 'taza', 'gallina', 'lata', 'gallina', 'gallina', 'huevos', 'gallina'],
        f: 0,
      },
      { q: 'paco', j: 'gallina', rara: 'mini', e: 'canasto', m: 'salta', f: 7 },
      { q: 'abuelo', j: 'pastelG', l: ['balon', 'gato', 'pastelG', 'pan', 'banano'], f: 2 },
    ],
  },
  {
    id: 'feria',
    q: 'dj',
    calle: 'calle-puerto',
    t: { es: 'La feria del puerto', en: 'The harbor fair', ko: '항구 축제' },
    d: {
      es: 'Tiran las cosas desde el barco. Mueva la bolsa y atrápelas.',
      en: 'They toss things off the boat. Slide the bag to catch them.',
      ko: '배에서 물건을 던져요. 봉지를 움직여 받으세요.',
    },
    b: [
      { q: 'pili', j: 'corazon', rara: 'lluvia', f: 4 },
      { q: 'chente', j: 'trompo', rara: 'hule', f: 7 },
      { q: 'gladis', j: 'pastel', rara: 'mini', e: 'canasto', m: 'gira', f: 1 },
      { q: 'nacho', j: 'escoba', rara: 'lluvia', m: 'salta', f: 4, nueva: 'escoba' },
      { q: 'iris', j: 'balon', rara: 'viento', e: 'cuelga', f: 5 },
      { q: 'walter', j: 'cohetes', m: 'tira', f: 7, nueva: 'cohetes' },
      { q: 'mirna', j: 'cereal', come: 'gallina', m: 'gira', f: 5 },
      { q: 'rolo', j: 'gatoG', rara: 'lluvia', l: ['pez', 'guitarra', 'gatoG', 'ovillo', 'balon'], f: 0 },
    ],
  },
  {
    id: 'serenata',
    q: 'beto',
    calle: 'calle',
    noche: 1,
    t: { es: 'Serenata a medianoche', en: 'Midnight serenade', ko: '한밤의 세레나데' },
    d: {
      es: 'Es sorpresa: empuje solo cuando truene el cohete.',
      en: "It's a surprise. Push only when the fireworks go off.",
      ko: '깜짝 파티예요. 폭죽이 터질 때만 누르세요.',
    },
    b: [
      { q: 'lupita', j: 'farol', rara: 'calla', f: 0, nueva: 'farol' },
      { q: 'paco', j: 'corazon', m: 'tira', f: 1 },
      { q: 'chusita', j: 'campana', rara: 'apaga', m: 'gira', f: 3, nueva: 'campana' },
      { q: 'lic', j: 'pez', rara: 'calla', f: 5 },
      { q: 'meches', j: 'maceta', rara: 'calla', l: ['cohetes', 'maceta', 'cohetes', 'cohetes', 'sandia'], f: 0 },
      { q: 'tere', j: 'tortuga', m: 'pica', f: 6 },
      { q: 'chejo', j: 'radio', rara: 'apaga', e: 'saca', colado: 'gato', l: ['gato', 'radio', 'gato', 'pan', 'gato', 'balon', 'gato'], f: 7 },
      { q: 'abuelo', j: 'guitarraG', rara: 'calla', l: ['pan', 'balon', 'guitarraG', 'chorizo', 'tomate'], f: 2 },
    ],
  },
  {
    id: 'mudanza',
    q: 'tere',
    calle: 'calle-arco',
    t: { es: 'La mudanza de Tere', en: "Tere's moving day", ko: '테레네 이사하는 날' },
    d: {
      es: 'El camino está feo. En cada bache, detenga las cosas con la mano.',
      en: 'Bumpy road! Hold everything down at each bump.',
      ko: '길이 울퉁불퉁해요. 덜컹할 때 손으로 눌러 주세요.',
    },
    b: [
      { q: 'profe', j: 'taza', rara: 'viaje', f: 0 },
      { q: 'seno', j: 'pecera', rara: 'hule', e: 'cuelga', f: 5 },
      { q: 'dj', j: 'farol', rara: 'mini', e: 'canasto', m: 'salta', f: 1 },
      { q: 'yoli', j: 'escoba', rara: 'viaje', f: 4 },
      { q: 'kevin', j: 'mazorca', m: 'tira', f: 6 },
      { q: 'gladis', j: 'pinata', rara: 'viaje', l: ['campana', 'pinata', 'campana', 'radio', 'campana', 'ovillo'], f: 0 },
      { q: 'nacho', j: 'barrilete', rara: 'viento', e: 'cuelga', m: 'gira', f: 7 },
      { q: 'mirna', j: 'huevosG', rara: 'viaje', l: ['pan', 'balon', 'huevosG', 'gato', 'banano'], f: 2 },
    ],
  },
];
export const NUEVAS = FIESTAS.flatMap((f, i) => f.b.flatMap((b, j) => (b.nueva ? [[b.nueva, i * POR_FIESTA + j]] : [])));
const semilla = s => () => (((s = Math.imul(s ^ (s >>> 15), 2246822519) + 1640531527) ^ (s >>> 13)) >>> 0) / 4294967296;
const DE_MAS = [
  'sandia',
  'leche',
  'corazon',
  'huevos',
  'guitarra',
  'pinata',
  'pastel',
  'pato',
  'tortuga',
  'paraguas',
  'cereal',
  'barrilete',
  'pecera',
  'maceta',
  'radio',
  'taza',
  'gallina',
  'balon',
  'trompo',
  'escoba',
  'cohetes',
  'farol',
  'campana',
  'tomate',
];
const PRESA = { pez: 'gato', leche: 'gato', mazorca: 'gallina', cereal: 'gallina' };
// Después de las seis escritas, el barrio sigue inventando fiestas.
export function fiesta(i) {
  if (FIESTAS[i]) return FIESTAS[i];
  const r = semilla(i * 7919 + 13),
    mezcla = l =>
      l
        .map(v => [r(), v])
        .sort((a, b) => a[0] - b[0])
        .map(v => v[1]),
    base = FIESTAS[i % FIESTAS.length],
    gente = mezcla(FIESTAS.flatMap(f => f.b.map(b => b.q)).filter((q, k, l) => l.indexOf(q) === k)),
    cosas = mezcla(DE_MAS),
    modos = mezcla(['gira', 'salta', 'tira', 'pica']),
    raras = mezcla(['lluvia', 'calla', 'viaje', 'mini', 'viento', 'hule', 'apaga']);
  return (FIESTAS[i] = {
    id: 'mas' + i,
    q: gente[8],
    calle: base.calle,
    noche: r() < 0.25,
    t: { es: `La fiesta n.º ${i + 1}`, en: `Party no. ${i + 1}`, ko: `${i + 1}번째 잔치` },
    b: cosas.slice(0, 8).map((j, k) => ({
      q: gente[k],
      j,
      f: (r() * 8) | 0,
      ...(k === 0
        ? { e: 'cuelga' }
        : k === 4
          ? { rara: 'mini', e: 'canasto', m: 'salta' }
          : k % 4 === 2
            ? { m: modos[k >> 2] }
            : k % 2
              ? { rara: raras[(k / 2) | 0] }
              : PRESA[j] && r() < 0.8
                ? { come: PRESA[j], f: 5 }
                : {}),
    })),
  });
}
export const bolsa = n => fiesta((n / POR_FIESTA) | 0).b[n % POR_FIESTA];
