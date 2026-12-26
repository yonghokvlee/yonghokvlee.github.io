import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
// El Brocha: un dedo. Mantener = estirarse a jalar gente. Soltar = regresar a la puerta.
const cv = document.getElementById('hud'), g = cv.getContext('2d'), D = Math.min(3, window.devicePixelRatio || 1);
let W, H, S; const mide = () => { H = innerHeight; W = Math.min(innerWidth, H * 0.62); S = W / 393; cv.width = W * D; cv.height = H * D; cv.style.width = W + 'px'; cv.style.height = H + 'px'; }; mide(); addEventListener('resize', () => { const c = CY(); mide(); const d = CY() - c; for (const l of [z.cosas, z.vuelan, z.torre, z.letras]) for (const o of l) { o.y += d; if (o.y0) o.y0 += d; if (o.ty) o.ty += d; } });
const L = { es: { t: 'Chompi Bus', s: '¡Todo cabe en el techo!', zona0: 'El centro', zona1: 'El mercado', zona2: 'La calzada', zona3: 'La feria de noche', hito0: 'el reloj', hito1: 'la iglesia', hito2: 'la torre', hito3: 'la rueda', carreta: 'carretas', moto: 'motos', tuctuc: 'tuctucs', dia0: 'día de gallinas', dia1: 'día de globos', dia2: 'día de marimba', dia3: 'día de gigantes', dia4: 'día de pasajeros dobles', vuelta: 'Vuelta {n}', toda: '¡Toda la ciudad al techo!', manD: 'Mañana: {n}', hoyD: 'Hoy: {n}', vuela: '¡A volar!', hoyV: 'Hoy viaja: {n}', album: '¡Se va a la aldea!', tuAlbum: 'La aldea de la abuela', seguir: 'Seguir', real: 'Es un juego. En la vida real, viajá adentro.', sin: 'Este teléfono no puede mostrar el juego.', ap: 'Mantené apretado', su: '¡Soltá!', ota: 'Otra vez', rec: 'Récord', pelo: '¡Por un pelito!', nuevo: '¡Récord nuevo!', crece: '¡Creciste!', ya: '¡Ahora agarrás {n}!', gigante: '¡GIGANTE!', arranca: '¡Agarrá {n}!', encoge: '¡Te encogiste!', fiesta: '¡Fiesta!', casi: 'Te faltaron {n} para tu récord', cerca: '¡Casi te llevás {n}!', falta: 'Faltan {n} pasajeros', gano: '¡Ganaste camioneta!', llevas: 'Para la abuela', todas: 'Ya tenés todas las camionetas', c0: 'La abuela de Chompi nunca ha visto la ciudad.', c1: 'Chompi es chiquito, pero tuvo una idea.', c1b: '¡Yo se la traigo, abue!', c2: '¡La ciudad entera, en el techo!', salta: 'Saltar', abu0: '¡Qué linda tu ciudad, mijo!', abu1: '¿Otra ciudad? ¡Ya no cabe en el patio!', abu2: 'Y el volcán de enfrente, ¿para cuándo?', abu3: '¡Las vecinas no me lo van a creer!', empieza: 'Empezar', vuelve: 'Volver', abuN: '¡Ánimo, mijo! Aquí te espero.', abuL: '¡Ya me llegó {n}, mijo!', vec: 'Edificios {n}/4', gen: 'Vecinos {n}/12' },
  en: { t: 'Chompi Bus', s: 'Everything fits on the roof!', zona0: 'Downtown', zona1: 'The market', zona2: 'The avenue', zona3: 'Night fair', hito0: 'the clock tower', hito1: 'the church', hito2: 'the skyscraper', hito3: 'the Ferris wheel', carreta: 'carts', moto: 'motorbikes', tuctuc: 'tuk-tuks', dia0: 'chicken day', dia1: 'balloon day', dia2: 'marimba day', dia3: 'giants day', dia4: 'double passenger day', vuelta: 'Round {n}', toda: 'The whole city’s on the roof!', manD: 'Tomorrow: {n}', hoyD: 'Today: {n}', vuela: 'Up we go!', hoyV: 'Riding today: {n}', album: 'Off to the village!', tuAlbum: 'Grandma’s village', seguir: 'Keep going', real: 'It’s only a game. In real life, ride inside.', sin: 'This phone can’t show the game.', ap: 'Press and hold', su: 'Let go!', ota: 'Again', rec: 'Best', pelo: 'So close!', nuevo: 'New best!', crece: 'You grew!', ya: 'Now you can grab {n}!', gigante: 'GIANT!', arranca: 'Grab {n}!', encoge: 'You shrank!', fiesta: 'Party time!', casi: '{n} short of your best', cerca: 'You almost took {n}!', falta: '{n} passengers to go', gano: 'New bus!', llevas: 'For Grandma', todas: 'You own every bus', c0: 'Chompi’s grandma has never seen the city.', c1: 'Chompi is tiny, but he has an idea.', c1b: 'I’ll bring it to you, Grandma!', c2: 'The whole city, on one roof!', salta: 'Skip', abu0: 'What a beautiful city, sweetie!', abu1: 'Another one? The yard is full!', abu2: 'And can you fit that volcano next?', abu3: 'The neighbors won’t believe this!', empieza: 'Start', vuelve: 'Back', abuN: 'It’s okay, sweetie. I’ll wait!', abuL: 'I got {n}, sweetie!', vec: 'Buildings {n}/4', gen: 'Neighbors {n}/12' },
  ko: { t: '촘피 버스', s: '지붕에 뭐든지 다 실어요!', zona0: '시내', zona1: '시장 골목', zona2: '큰길', zona3: '밤 축제', hito0: '시계탑', hito1: '성당', hito2: '고층 빌딩', hito3: '관람차', carreta: '수레', moto: '오토바이', tuctuc: '툭툭', dia0: '닭의 날', dia1: '풍선의 날', dia2: '마림바의 날', dia3: '거인의 날', dia4: '손님 두 배의 날', vuelta: '{n}바퀴째', toda: '도시를 통째로 실었어요!', manD: '내일은 {n}', hoyD: '오늘은 {n}', vuela: '날아라!', hoyV: '오늘의 손님: {n}', album: '할머니 마을로 이사!', tuAlbum: '할머니 마을', seguir: '계속하기', real: '게임일 뿐이에요. 진짜 버스는 안에 타세요.', sin: '이 휴대폰에서는 게임을 보여 줄 수 없어요.', ap: '꾹 누르세요', su: '놓으세요!', ota: '한 판 더', rec: '최고', pelo: '아슬아슬!', nuevo: '최고 기록!', crece: '커졌다!', ya: '이제 {n}도 실어요!', gigante: '거인 촘피!', arranca: '{n}도 실어 버려요!', encoge: '작아졌어요!', fiesta: '신난다!', casi: '최고 기록까지 {n}점 모자랐어요', cerca: '아깝다! {n} 코앞이었어요', falta: '{n}명만 더 태우면 돼요', gano: '새 버스를 얻었어요!', llevas: '할머니께', todas: '버스를 모두 모았어요', c0: '촘피 할머니는 도시를 한 번도 못 보셨어요.', c1: '꼬마 촘피에게 좋은 생각이 났어요.', c1b: '할머니, 제가 실어 올게요!', c2: '도시를 통째로 지붕에!', salta: '건너뛰기', abu0: '아이고, 도시가 참 곱구나!', abu1: '또 실어 왔니? 마당이 꽉 찼다!', abu2: '다음엔 화산도 하나 실어 오련?', abu3: '옆집에서 들으면 안 믿겠구나!', empieza: '시작', vuelve: '돌아가기', abuN: '괜찮다, 천천히 오렴!', abuL: '{n}, 잘 받았다!', vec: '건물 {n}/4', gen: '이웃 {n}/12' } };
const idioma = new URLSearchParams(location.search).get('l') || (navigator.language || 'es').slice(0, 2), tr = (k, n) => (L[idioma] || L.es)[k].replace('{n}', n);
const GR = "'Bowlby',CoreanoFuerte,'Malgun Gothic','Apple SD Gothic Neo',sans-serif", TX = "'BarlowS','Malgun Gothic','Apple SD Gothic Neo',sans-serif";
// ---------- sonido ----------
let ac = null; const buf = {}; function audio() { if (ac) { if (ac.state !== 'running' && !G.mudo) ac.resume(); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); if (G.mudo) ac.suspend(); for (const k in SON) ac.decodeAudioData(Uint8Array.from(atob(SON[k]), (c) => c.charCodeAt(0)).buffer).then((b) => { buf[k] = b; }); } catch { ac = null; } }
const suena = (k, r = 1, v = 0.6) => { if (!ac || ac.state !== 'running' || !buf[k]) return; const s = ac.createBufferSource(), q = ac.createGain(); s.buffer = buf[k]; s.playbackRate.value = r; q.gain.value = v; s.connect(q).connect(ac.destination); s.start(); };
const zum = (f0, f1, d, v = 0.12, tipo = 'triangle') => { if (!ac || ac.state !== 'running') return; const o = ac.createOscillator(), q = ac.createGain(), t = ac.currentTime; o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); q.gain.setValueAtTime(v, t); q.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(q).connect(ac.destination); o.start(); o.stop(t + d); };
const ESCALA = [1, 1.122, 1.26, 1.498, 1.682, 2, 2.245, 2.52, 2.997, 3.364], vibra = (n) => { try { navigator.vibrate && navigator.vibrate(n); } catch { /* sin vibrador */ } };
// Marimba que se toca sola: sube de velocidad con la camioneta y se llena de voces cuando la torre crece.
let paso16 = 0, tSig = 0; const nota = (f, t, v, d = 0.32) => { for (const [m, k, q] of [[1, 1, d], [3.93, 0.28, 0.07]]) { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = f * m; a.gain.setValueAtTime(v * k, t); a.gain.exponentialRampToValueAtTime(0.0008, t + q); o.connect(a).connect(ac.destination); o.start(t); o.stop(t + q); } };
const MEL = [[7, 0, 4, 0, 7, 9, 7, 0, 4, 2, 4, 0], [9, 0, 5, 0, 9, 12, 9, 0, 5, 4, 5, 0], [7, 0, 11, 0, 14, 11, 7, 0, 5, 4, 2, 0], [4, 0, 7, 0, 12, 0, 7, 9, 7, 4, 2, 0]], ACO = [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]], hz = (s) => 261.63 * 2 ** (s / 12);
function musica() { if (!ac || ac.state !== 'running' || z.est !== 'juega' && z.est !== 'portada') { tSig = 0; return; } if (!tSig || tSig < ac.currentTime - 0.3) tSig = ac.currentTime + 0.05; const lleno = z.fiesta > 0 ? 3 : Math.min(3, z.tam - 1), dur = z.fiesta > 0 ? 0.105 : 0.15 - Math.min(0.035, (z.vel - 245) / 4700);
  while (tSig < ac.currentTime + 0.12) { const c = Math.floor(paso16 / 12) % 4, i = paso16 % 12, a = ACO[c], m = MEL[(c + Math.floor(paso16 / 96)) % 4 === 3 ? 3 : c][i]; if (i % 6 === 0) nota(hz(a[i ? 2 : 0]) / 4, tSig, 0.17, 0.4); if (i % 3 === 0 && i % 6) for (const s of a) nota(hz(s) / 2, tSig, 0.028); if (m) { nota(hz(m), tSig, 0.055); if (lleno > 0) nota(hz(m) * 2, tSig, 0.03, 0.2); } if (lleno > 1 && i % 2) nota(hz(a[(i >> 1) % 3]) * 2, tSig, 0.022, 0.15); if (lleno > 2) nota(hz(a[i % 3]) * 4, tSig, 0.012, 0.09); paso16++; tSig += dur; } }
// ---------- partida ----------
let best = 0; try { best = +localStorage.getItem('brocha2') || 0; } catch { /* sin guardado */ }
const G = { tot: 0, bus: 0, enc: 0, lleva: 0, mudo: 0, sabe: [], cuento: 0, dia: '', album: [], esp: 0, hitos: [], vuelta: 0 }; try { Object.assign(G, JSON.parse(localStorage.getItem('brocha-g') || '{}')); } catch { /* sin guardado */ }
const fecha = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }, tema = (m = 0) => (nDia() + m) % 5, cuenta = (n) => { G.tot += n; return 0; };
// El personaje que toca m días después de hoy, entre los que faltan.
const toca = (m = 0) => { const f = []; for (let i = 0; i < 12; i++) { const q = (nDia() + i) % 12; if (!G.album.includes(q) || (m && q === G.esp)) f.push(q); } const k = f.indexOf(G.esp); return m ? f[(k + 1) % f.length] ?? (nDia() + 1) % 12 : f[0] ?? nDia() % 12; }, dia = () => { if (G.dia !== fecha()) { G.dia = fecha(); G.esp = toca(); } };
// Cada día viaja un personaje. Se gana al dejarlo en una parada; si un día no se juega, vuelve otro día.
const FAMA = [['El luchador', 'The wrestler', '레슬러'], ['La quinceañera', 'The birthday girl', '생일 소녀'], ['El astronauta', 'The astronaut', '우주인'], ['El payaso', 'The clown', '광대'], ['La reina', 'The queen', '여왕'], ['El portero', 'The goalkeeper', '골키퍼'], ['La bruja', 'The witch', '마녀'], ['El chef', 'The chef', '요리사'], ['El pirata', 'The pirate', '해적'], ['La abeja', 'The bee', '꿀벌'], ['El robot', 'The robot', '로봇'], ['El rey', 'The king', '임금님']];
const fama = (i) => FAMA[i][{ en: 1, ko: 2 }[idioma] || 0], nDia = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); };
const guarda = () => { try { localStorage.setItem('brocha-g', JSON.stringify(G)); } catch { /* sin guardado */ } };
const suelta = () => { if (z.est !== 'juega') return; cuenta(z.gente - z.yaTot); z.yaTot = z.gente; if (z.puntos > best) { z.previo0 ??= best; best = z.puntos; try { localStorage.setItem('brocha2', best); } catch { /* sin guardado */ } } guarda(); };
let z, dedo = false; const X0 = 158, X1 = 322, CY = () => H / S * 0.70, carril = { moto: 201, orilla: 274, lejos: 316 };
const LEJOS = 900; let salto = 0; // la primera gente ya va entrando a la pantalla
function nueva(est) {
  dia(); const nuevo = est === 'juega' && !best;
  z = { est, t: 0, y: 0, vel: est === 'juega' ? 245 + Math.min(8, G.vuelta) * 16 : 245, vence: 0, deja: 0, r: 0, cosas: [], prox: est === 'juega' ? -1230 : -900, torre: [], puntos: 0, gente: 0, yaTot: 0, vuelan: [], chispas: [], letras: [],
    tam: 1, crec: 0, tope: 1, gig: 0, hito: null, hitos: [], ruta: nuevo ? [0, 1, 2, 3] : ruta(), nz: 0, esc: 0, aviso: 0, perdona: G.vuelta > 1 ? 1 : 2, calma: 2,
    sac: 0, lento: 0, inv: 0, tramo: 0, racha: 0, tieso: 0, brillo: 0, ancho: 1, fiesta: 0, vuela: 0, avisa: 0, tut: nuevo ? 0 : 9, guiado: nuevo, nMar: 0, postes: 0,
    tema: tema(), espN: 4, espGano: G.album.length < 12 && G.album.includes(G.esp) ? 2 : 0, pausa: 0, bus: G.bus, muere: 0, mece: 0, mv: 0, visto: 0, golpe: 0, pun: 0 };
  if (est === 'juega') { z.esc = z.ruta[0]; if (!nuevo) z.aviso = 2.4; }
  if (est === 'portada') { z.tam = 3; for (let i = 0; i < 18; i++) { const [x, y] = lugar(i); z.torre.push({ v: 1, c: (i * 5 + (i >> 2)) % 6, que: { 3: 'moto', 9: 'tuctuc', 14: 'gallina' }[i] || 'p', x, y, x0: x, y0: y, e: 1, ya: 1, f: i }); } z.hito = { i: 0, e: 9 }; }
}
const az = (a, b) => a + Math.random() * (b - a), uno = (l) => l[Math.floor(Math.random() * l.length)];
const pon = (k, x, dy, m = {}) => z.cosas.push({ k, x, y: -90 - LEJOS - dy * z.ancho + salto, c: Math.floor(Math.random() * 6), f: Math.random() * 6, ...m });
// Chepe crece con lo que carga: lo que antes esquivaba, ahora se lo lleva. NEED es lo que pide cada tamaño.
const COME = { carreta: 2, moto: 3, tuctuc: 4, torito: 5, poste: 5 }, VALE = { gallina: 2, gigante: 8, esp: 10, carreta: 4, moto: 5, tuctuc: 6, torito: 8, poste: 4 }, NEED = [0, 11, 16, 22, 28], pide = () => Math.round(NEED[z.tam] * (1 + 0.25 * z.nz + 0.05 * Math.min(8, G.vuelta))), cabeYa = (k) => z.tam >= (COME[k] || 0), LARGO_HITO = 4.5;
const OBST = ['poste', 'moto', 'carreta', 'tuctuc', 'torito'], RICO = ['p', 'gallina', 'marimba', 'globo', 'gigante', 'esp'];
// Cada tramo es una pregunta: ¿hasta dónde te estirás y cuándo regresás?
const T = {
  fila: () => { const n = 3 + Math.floor(Math.random() * 2); for (let i = 0; i < n; i++) pon('p', carril.orilla + az(-6, 6), i * 46); return n * 46 + 70; },
  lejos: () => { for (let i = 0; i < 3; i++) pon('p', carril.lejos, i * 44); return 210; },
  poste: () => { for (let i = 0; i < 2; i++) pon('p', carril.orilla, i * 46); pon('poste', 256, 170); for (let i = 0; i < 2; i++) pon('p', carril.orilla + 14, 262 + i * 46); return 390; },
  moto: () => { pon('p', carril.orilla, 0); pon('p', carril.lejos, 46); pon('moto', carril.moto, 190, { v: 90 }); pon('p', carril.orilla, 250); return 340; },
  carreta: () => { pon('p', carril.orilla, 0); pon('p', carril.orilla, 46); pon('carreta', carril.lejos + 4, 60); pon('p', carril.lejos, 180); pon('p', carril.lejos, 224); return 330; },
  codicia: () => { pon('poste', 256, 0); for (let i = 0; i < 5; i++) pon('p', i % 2 ? carril.lejos : carril.orilla, 78 + i * 40); pon('poste', 256, 330); return 450; },
  doble: () => { pon('moto', carril.moto, 0, { v: 60 }); for (let i = 0; i < 3; i++) pon('p', carril.orilla, 110 + i * 40); pon('moto', carril.moto, 330, { v: 60 }); return 430; },
  gallina: () => { pon('gallina', 270, 90); pon('p', carril.orilla, 210); pon('p', carril.lejos, 250); return 330; },
  dona: () => { pon('p', carril.lejos, 0, { v3: 1, c: 4 }); pon('poste', 256, 130); pon('p', carril.orilla, 220, { v3: 1, c: 2 }); return 320; },
  marimba: () => { pon('marimba', 316, 60); return 170; },
  puestos: () => { for (let i = 0; i < 3; i++) { pon('carreta', carril.lejos + 4, i * 170); pon('p', carril.orilla, i * 170 + 60, i === 1 ? { v3: 1 } : {}); pon('p', carril.orilla, i * 170 + 104); } return 540; },
  caravana: () => { for (let i = 0; i < 4; i++) { pon('moto', carril.moto, i * 175, { v: 45 }); pon('p', i % 2 ? carril.lejos : carril.orilla, i * 175 + 88); } return 720; },
  corral: () => { for (let i = 0; i < 4; i++) pon('gallina', 270, i * 62); pon('poste', 256, 300); return 380; },
  globero: () => { pon('p', carril.orilla, 0); pon('globo', carril.lejos - 6, 70); for (let i = 0; i < 3; i++) { pon('poste', 256, 210 + i * 130); pon('p', carril.lejos, 250 + i * 130); pon('p', carril.orilla, 292 + i * 130); } return 640; },
  tuctuc: () => { pon('p', carril.orilla, 0); pon('tuctuc', 208, 120, { v: 40 }); pon('p', carril.orilla, 210); pon('p', carril.lejos, 250); pon('tuctuc', 208, 390, { v: 40 }); return 480; },
  torito: () => { pon('p', carril.orilla, 0); pon('p', carril.lejos, 40); pon('torito', 292, 170); pon('p', carril.orilla, 290); pon('p', carril.lejos, 330); return 400; },
  gigante: () => { pon('gigante', carril.lejos - 8, 60); pon('poste', 256, 190); pon('gigante', carril.lejos - 8, 300); return 390; },
  esp: () => { if (z.guiado) { pon('esp', 300, 90); return 230; } pon('poste', 256, 0); pon('esp', 300, 185); pon('poste', 256, 370); return 520; },
  banquete: () => { const l = ['tuctuc', 'p', 'torito', 'p', 'carreta', 'p', 'moto', 'gigante', 'p', 'poste']; l.forEach((k, i) => pon(k, { p: carril.lejos, moto: 222, tuctuc: 226, torito: 292, poste: 262 }[k] || carril.lejos - 6, i * 62)); return 640; },
  gentio: () => { for (let i = 0; i < 22; i++) pon('p', i % 2 ? carril.lejos : carril.orilla, i * 34); return 800; },
  slalom: () => { for (let i = 0; i < 3; i++) { pon('poste', 256, i * 190); pon('p', carril.orilla, 80 + i * 190); pon('p', carril.lejos, 112 + i * 190); } return 610; },
};
// Cada tamaño trae lo que ya puede llevarse y lo que todavía no; el barrio pone su sabor.
const POR = [0, ['fila', 'carreta', 'poste', 'fila', 'dona', 'carreta'], ['puestos', 'moto', 'dona', 'carreta', 'doble', 'poste'], ['caravana', 'tuctuc', 'doble', 'puestos', 'codicia'], ['tuctuc', 'caravana', 'torito', 'puestos', 'tuctuc', 'slalom']];
const BARRIO = [['gallina', 'globero', 'codicia'], ['puestos', 'dona', 'gallina'], ['caravana', 'tuctuc', 'moto'], ['torito', 'gigante', 'gentio']];
// El recorrido cambia cada día y es el mismo para todos los viajes de ese día.
const ruta = () => { const d = new Date(), s = Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5), o = [0, 1, 2]; const a = s % 3, b = (s >> 1) % 2; const x = o.splice(a, 1)[0], y = o.splice(b, 1)[0]; return [x, y, 3, o[0]]; };
const ORDEN = ['carreta', 'fila', 'puestos', 'lejos', 'gallina', 'moto', 'fila', 'caravana', 'marimba', 'gentio', 'tuctuc'];
function siembra() { z.ancho = Math.min(1.42, Math.max(1, z.vel / 285)) * Math.max(0.6, 1 - z.nz * 0.1 - Math.min(8, G.vuelta) * 0.02); return siembra1() * z.ancho; }
function siembra1() {
  if (z.tut === 0) { z.tut = 1; for (let i = 0; i < 4; i++) pon('p', carril.orilla, i * 46); pon('poste', 256, 330, { ens: 1 }); for (let i = 0; i < 4; i++) pon('p', i % 2 ? carril.lejos : carril.orilla, 430 + i * 44); return 700; }
  if (z.tam === 5) return T.banquete();
  const n = z.tramo++; if (!z.espGano && z.nz > (z.guiado ? 0 : 1) && n >= z.espN) { z.espN = n + 9; return T.esp(); }
  // El primer viaje enseña en orden. Después, cada viaje sale barajado.
  if (z.guiado && n < ORDEN.length) return T[ORDEN[n]]();
  const deTema = ['corral', 'globero', 'marimba', 'gigante'][z.tema], pool = [...POR[z.tam], ...BARRIO[z.esc], ...BARRIO[z.esc], ...(deTema && (deTema !== 'marimba' || n - z.nMar > 7) ? [deTema, deTema] : [])];
  const cual = z.ult === 'marimba' ? 'gentio' : n > 5 && n - z.nMar > 10 && Math.random() < 0.25 ? 'marimba' : uno((z.calma-- > 0 ? ['fila', 'lejos', 'gallina'] : pool).filter((c) => c !== z.ult)); if (cual === 'marimba') z.nMar = n; z.ult = cual;
  return T[cual]() + Math.max(0, 30 - n * 3);
}
const letra = (t, x, y, tam = 26, c = '#FFC61A') => { if (tam >= 28 && y < CY() - 90) z.letras = z.letras.filter((l) => l.tam < 28 || l.y > CY() - 90 || l.y0 === z.t);  z.letras = z.letras.filter((l) => Math.abs(l.y - l.e * 34 - y) > (l.tam + tam) * 0.55 || Math.abs(l.x - x) > 150); return z.letras.push({ t, x, y, tam, c, e: 0 }); };
const chispa = (x, y, n, c) => { for (let i = 0; i < n; i++) z.chispas.push({ x, y, vx: az(-150, 150), vy: az(-240, 20), e: 0, c: c || uno(['#FFC61A', '#E8609A', '#2C8C99', '#FFF6E0']), l: az(3, 7) }); };
const lugar = (i) => { const f = Math.floor(i / 4), k = i % 4; return [80 + (k - 1.5) * 31 + (f % 2 ? 8 : -8), CY() - 92 - f * 27]; };
const juega3 = () => z.est === 'juega';
function jala(o) {
  const que = o.k; o.k = 'x'; z.golpe = Math.max(z.golpe, 0.2);
  if (que === 'marimba') { z.fiesta = 4.5; letra(tr('fiesta'), 196, 235, 48); suena('marimba', 1, 1); chispa(o.x, o.y, 30); z.golpe = 1; return; }
  if (que === 'globo') { z.vuela = z.vuela || 5; letra(tr('vuela'), 196, 235, 52); suena('marimba', 1.3, 0.8); zum(300, 1200, 0.6, 0.12); chispa(o.x, o.y - 40, 24); return; }
  if (que === 'esp') { z.espGano = 1; if (!G.album.includes(G.esp)) G.album.push(G.esp); guarda(); letra(tr('album'), 196, 235, 44, '#7BE0A0'); suena('marimba', 1.2, 1); chispa(o.x, o.y - 30, 50); }
  const n = z.torre.length, v = o.v3 ? 3 : VALE[que] || 1, pts = z.hito || z.gig && z.deja ? 0 : v * z.tam, [x, y] = lugar(n % 40);
  if (z.est === 'portada' && n > 27) z.torre.length = 19;
  if (n < 40) z.torre.push({ v, que, v3: o.v3, c: o.c, x: o.x, y: o.y, x0: o.x, y0: o.y, tx: x, ty: y, e: 0, f: Math.random() * 6 });
  z.racha++; z.mv += 0.9; suena('bulto', ESCALA[Math.min(9, z.racha - 1)] * 0.9, 0.7); vibra(v > 3 ? 25 : 8); chispa(o.x, o.y - 10, v > 3 ? 14 : 4, v > 3 ? null : '#FFF6E0');
  if (!juega3()) return;
  z.puntos += pts; z.gente += Math.min(3, v) * (z.tema === 4 && !z.guiado ? 2 : 1); if (v > 1 && pts) letra('+' + pts, o.x - 30, o.y - 50, Math.min(44, 26 + v * 2)); if (OBST.includes(que)) { suena('cabal', 0.8 + v * 0.06, 0.8); z.golpe = 1; z.sac = Math.max(z.sac, 0.25); }
  if (!z.gig && !z.hito) { z.crec += v; z.pun = 0.3; if (z.crec >= pide()) crece(); }
}
function crece() {
  z.crec = 0; z.tam++; z.tope = Math.max(z.tope, z.tam); z.lento = 0.22; z.golpe = 1.4; z.brillo = 0.6; z.letras = []; vibra([20, 30, 40]); suena('marimba', 0.9 + z.tam * 0.1, 1); zum(180, 180 + z.tam * 160, 0.5, 0.2); chispa(alc(), CY() - 30, 40, '#FFC61A'); z.vel = Math.min(1000, z.vel + 8);
  if (z.tam === 5) { z.gig = 0.01; letra(tr('gigante'), 196, 235, 62); ponHito(LARGO_HITO); } else { letra(tr('crece'), 196, 215, 52); letra(tr('ya', tr(['', '', 'carreta', 'moto', 'tuctuc'][z.tam])), 196, 285, 27, '#FFF6E0'); }
}
// El edificio del barrio viene por la calle: hay que estirarse para arrancarlo.
const ponHito = (seg, otra = 0) => z.cosas.push({ otra, k: 'hito', x: 300, y: CY() - Math.min(2400, z.vel * seg), i: z.esc, f: 0, c: 0 });
function arranca(o) {
  o.k = 'x'; z.gig = 0; z.hito = { i: o.i, e: 0, y: o.y }; z.hitos.push(o.i); if (!G.hitos.includes(o.i)) G.hitos.push(o.i); const p = 200; z.puntos += p; z.lento = 0.35; z.sac = 1; z.letras = []; letra('+' + p, 196, 235, 84); suena('bulto', 0.45, 1); zum(90, 400, 0.9, 0.25, 'sawtooth'); vibra([60, 40, 90]); chispa(o.x, CY() - 60, 60); guarda();
}
function otroBarrio() {
  z.torre.forEach((p, i) => { if (i < 30) z.vuelan.push({ ...p, baja: 1, d: i * 0.012, e: 0, x0: p.x, y0: p.y, tx: 262 + (i % 4) * 28, ty: CY() - 80 + Math.floor(i / 4) * 24 }); });
  z.torre = []; z.hito = null; z.tam = 2; z.crec = 0; z.perdona = 0; z.inv = 2.5; z.calma = 2; z.deja = 0; z.letras = []; z.nz++; z.esc = z.ruta[z.nz % 4]; z.aviso = 2.4; z.brillo = 2; z.cosas = []; z.prox = -900; z.vel = Math.min(1000, z.vel + 60); suena('bocina', 1, 0.9); suena('marimba', 1.1, 0.8);
}
function choca(o) {
  if (z.inv > 0) return; const n = z.torre.length; z.inv = Math.max(1.1, 2.3 - z.nz * 0.4); z.lento = 0.45; z.sac = 1; z.golpe = 1; z.tieso = 0.7; z.racha = 0; z.tut = Math.max(3, z.tut); z.letras = []; suena('paso', 0.7, 0.9); zum(240, 50, 0.35, 0.3, 'sawtooth'); vibra(90); chispa(alc(), CY(), 14, '#FFF6E0');
  if (o.k === 'moto' || o.k === 'tuctuc') { o.v = 420; o.gira = 1; }
  if (z.tam === 1 && z.perdona) z.perdona--; else if (z.tam === 1) { z.est = 'muere'; z.muere = 0; }
  else { z.tam = Math.max(1, z.tam - (z.nz > 1 ? 2 : 1)); letra(tr('encoge'), 196, 215, 36, '#FFF6E0'); }
  z.crec = 0; const q = z.est === 'muere' ? 0 : Math.floor(n * 0.5); z.torre.splice(q).forEach((p, i) => z.vuelan.push({ ...p, baja: 1, sus: 1, d: i * 0.006, e: 0, x0: p.x, y0: p.y, tx: az(262, 345), ty: CY() - az(-60, 170) }));
}
nueva('portada');
const alc = () => X0 + z.r * (X1 - X0);
function paso(dt) { if (z.pausa) return;
  if (cuento) sigueCuento(dt); if (llega() && z.fin < ESPERA && z.fin + dt >= ESPERA) suena('cabal', 1.2, 0.5);
  z.t += dt; if (z.aviso > 0) z.aviso -= dt; if (z.lento > 0) { z.lento -= dt; dt *= 0.22; } const cy = CY(), juega = z.est === 'juega';
  // Primera vez: el mundo casi se detiene hasta que se suelta frente al poste.
  let k = 1; if (juega && z.tut < 3) { if (z.tut === 1 && z.cosas.some((o) => o.k === 'p' && cy - o.y < 40) && !dedo) k = 0.06; if (z.tut === 1 && dedo) z.tut = 3; }
  const nv = juega && z.tut > 2 && z.cosas.find((o) => OBST.includes(o.k) && !o.dio && !cabeYa(o.k) && !G.sabe.includes(o.k) && o.y < cy && cy - o.y < (o.v ? 125 : 95)); z.avisa = nv && dedo ? 1 : 0; if (z.avisa) k = 0.05;
  const v = z.est === 'fin' ? 40 : z.est === 'muere' ? z.vel * Math.max(0, 1 - z.muere) : z.vel * (z.gig || z.hito && z.est === 'juega' ? 1.12 : 1), dy = v * dt * k; z.y += dy; if (juega) z.vel = Math.min(1100, z.vel + dt * (z.t > 90 ? 5 : z.vel < 470 ? 2.3 : 1.7));
  if (juega || z.est === 'portada') { z.prox -= dy; while (z.prox <= 0) { salto = -z.prox; z.prox += z.est === 'portada' ? (T.fila(), 260) : siembra(); } salto = 0; }
  if (z.est === 'portada') dedo = z.t % 2.6 > 0.7 && z.r < 0.82;
  z.tieso = Math.max(0, z.tieso - dt); const quiere = dedo && !z.tieso && z.est !== 'muere' && z.est !== 'fin' ? 1 : 0, r0 = z.r; z.r += quiere ? Math.min(1 - z.r, dt * 3.4) : -Math.min(z.r, dt * 7); if (z.r > 0.3) z.visto = z.t; if (juega3() && !dedo && z.t - z.visto > 10) { z.visto = z.t; z.pausa = 1; } if (r0 > 0.05 && z.r <= 0.05) { z.racha = 0; z.mv += 1.5; } if (z.gig) z.gig += dt; if (z.hito && juega) { z.hito.e += dt; if (z.hitos.length > 3 && z.hito.e > 1.1 && !z.hito.toda) { z.hito.toda = 1; z.letras = [];  suena('marimba', 1, 1); vibra([50, 40, 50, 40, 120]); } if (z.hitos.length > 3 && Math.random() < dt * 30) chispa(az(30, 360), CY() - az(150, 420), 3); if (z.hito.e > (z.hitos.length > 3 ? 3.4 : 2.1)) { if (z.hitos.length > 3) { z.torre = []; z.hito = { i: z.hito.i, e: 9 }; z.vence = 1; z.est = 'muere'; z.muere = 0.76; G.vuelta++; chispa(196, CY() - 250, 90); suena('bocina', 1.1, 1); } else otroBarrio(); } }
  const x = alc(); z.inv -= dt;
  for (const o of z.cosas) { const a = o.y; o.y += dy + (o.v || 0) * dt * k; if (o.k === 'gallina') o.x = 262 + Math.sin(z.t * 2.6 + o.f) * 66; if (o.k === 'torito') { o.x = 292 + Math.sin(z.t * 1.7 + o.f) * 34; if (Math.random() < dt * 26 && o.y > -300) z.chispas.push({ x: o.x + az(-8, 8), y: o.y, vx: az(-70, 70), vy: az(-190, -60), e: 0.2, c: uno(['#FFE27A', '#FF8A1F', '#FFFFFF']), l: 3, w: [PX(o.x), 2.3, PZ(o.y) + 0.4] }); }
    if (o.k === 'hito') { if (juega && Math.abs(o.y - cy) < 75 && z.r > 0.35) arranca(o); else if (juega && a <= cy + 80 && o.y > cy + 80) {  z.vel = Math.min(1000, z.vel + 50); if (o.otra) { if (++z.deja > 4) { z.est = 'muere'; z.muere = 0; } z.tam = 4; z.crec = 0; z.gig = 0; z.letras = []; letra(tr('encoge'), 196, 215, 36, '#FFF6E0'); } else { z.deja++; ponHito(3, 1); } } }
    else if ((RICO.includes(o.k) || COME[o.k] && cabeYa(o.k) && !o.dio) && (juega || z.est === 'portada') && (z.fiesta > 0 ? dedo && z.r > 0.5 && o.y > cy - 230 && o.y < cy + 20 : Math.abs(o.y - cy) < 24 + z.tam * 4 && x > o.x - 18 - z.tam * 4 && z.r > 0.1)) jala(o);
    else if (OBST.includes(o.k)) { const m = { carreta: 24, moto: 20, tuctuc: 26, torito: 22, poste: 17 }[o.k], cb = { poste: 20, moto: 6, tuctuc: 8 }[o.k] || 12, al = o.x - ({ carreta: 30, tuctuc: 24, torito: 26 }[o.k] || 14), d = o.y - cy - cb, salvo = z.fiesta > 0 || z.vuela > 0;
      if (Math.abs(d) < m) { if (x > al && juega && !salvo && !o.dio) { o.dio = 1; choca(o); } else if (juega && !salvo && !o.dio && !o.pel && z.inv <= 0 && z.tut > 2 && G.sabe.includes(o.k) && z.t - (o.toca ?? -9) < 0.15) { o.pel = 1; z.puntos += 3 * z.tam; z.crec = Math.min(pide() - 1, z.crec + 2); z.pun = 0.3; letra(tr('pelo'), 230, cy - 78, 23, '#FFF6E0'); suena('cabal', 1.4, 0.7); vibra(15); z.golpe = 0.8; chispa(o.x - 20, cy, 10, '#FFC61A'); } } else if (d < 0 && d > -260 && x > al) o.toca = z.t;
      if (juega && a <= cy + 32 && o.y > cy + 32 && !o.dio && !salvo && z.tut > 2 && !G.sabe.includes(o.k)) { if (o.k !== 'poste' || ++z.postes > 1) G.sabe.push(o.k); } }
  }
  z.cosas = z.cosas.filter((o) => o.k !== 'x' && o.y < H / S + 60 && o.y > -2600);
  if (z.fiesta > 0 && Math.random() < dt * 14) chispa(az(30, 360), cy - az(120, 330), 2); z.fiesta = Math.max(0, z.fiesta - dt); z.vuela = Math.max(0, z.vuela - dt); z.pun = Math.max(0, z.pun - dt); z.brillo = Math.max(0, z.brillo - dt * 1.6);
  z.torre.forEach((p, i) => { p.e = Math.min(1, p.e + dt * 3.6); [p.tx, p.ty] = lugar(i); const e = p.e; p.x = p.x0 + (p.tx - p.x0) * e; p.y = p.y0 + (p.ty - p.y0) * e - Math.sin(e * Math.PI) * 90; if (e >= 1 && !p.ya) { p.ya = 1; z.golpe = Math.max(z.golpe, 0.25); } });
  for (const p of z.vuelan) { p.e += dt; if (p.baja) { const e = Math.max(0, Math.min(1, (p.e - p.d) * 2.2)); p.x = p.x0 + (p.tx - p.x0) * e; p.y = p.y0 + (p.ty - p.y0) * e - Math.sin(e * Math.PI) * 80 + (e >= 1 ? 0 : 0); if (e >= 1) p.ty += dy; if (e >= 1) p.y = p.ty; } else { p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.g * dt; } } z.vuelan = z.vuelan.filter((p) => p.y < H / S + 80);
  for (const c of z.chispas) { c.e += dt; c.vy += 620 * dt; c.x += c.vx * dt; c.y += c.vy * dt; } z.chispas = z.chispas.filter((c) => c.e < 0.8); for (const l of z.letras) l.e += dt; z.letras = z.letras.filter((l) => l.e < 1.1);
  // La torre se mece como resorte: se inclina hacia donde va Chepe.
  const meta = -z.r * 0.5 + Math.sin(z.t * 6) * 0.12; z.mv += (meta - z.mece) * 60 * dt; z.mv *= Math.exp(-5 * dt); z.mece += z.mv * dt * 3; z.sac = Math.max(0, z.sac - dt * 2.6); z.golpe = Math.max(0, z.golpe - dt * 4);
  if (z.est === 'muere') { z.muere += dt; if (z.muere > 0.75) { z.est = 'fin'; z.fin = 0; z.tot0 = G.tot - z.yaTot; cuenta(z.gente - z.yaTot); z.gano = -1; BUSES.forEach((b, i) => { if (b[6] > z.tot0 && b[6] <= G.tot) z.gano = i; }); if (z.gano > 0) G.bus = z.gano; guarda(); z.previo = z.previo0 ?? best; z.nuevo = z.puntos > z.previo; if (z.nuevo) { best = z.puntos; try { localStorage.setItem('brocha2', best); } catch { /* sin guardado */ } suena('marimba', 1, 0.8); } } } else if (z.est === 'fin') { const a = z.fin; z.fin += dt; if (z.vence && z.fin < 4 && Math.random() < dt * 16) chispa(az(20, 370), CY() - az(200, 420), 4); if (z.gano > 0 && a < 1 && z.fin >= 1) { z.bus = z.gano; z.golpe = 1; chispa(80, CY() - 100, 70); chispa(140, CY() - 60, 40); suena('marimba', 1.1, 1); } }
}
