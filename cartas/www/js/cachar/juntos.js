// Un solo teléfono en medio de dos personas: las dos ven la misma maña, contestan a escondidas al mismo tiempo y se destapa.
// Abajo juega quien conoce (a); arriba, la persona del test (n). La mitad de arriba va de cabeza si están frente a frente.
export const J = {
  ko: {
    veces: ['전혀', '가끔', '맨날', '숨 쉬듯이'], vecesP: ['{N} 얼마나 자주 이럴까?', '너는 얼마나 자주 이래?'], atina: ['정확히 맞혔어', '{A} 정확히 맞혔어'], vecesNo: ['네 생각은 “{v}”. 틀려서 {n} 1점', '{a}의 생각은 “{v}”. 틀려서 네가 1점'],
    aqui: ['지금 옆에 있어', '폰 하나로 같이 하기'], lejos: ['멀리 있어', '답하고 사진 보내기'],
    pon: '폰을 둘 사이에 놓아', reglas: ['버릇이 하나씩 나오면 둘이 동시에 답해', '{N} 걸리면 {a} 1점, 몰랐던 걸 말해 주면 {n} 1점', '진 사람은 벌 받기'], soy: '내 이름', vos: '나', silla: ['마주 앉았어', '나란히 앉았어'], ya: '시작', falta: '네 이름도 적어 줘',
    listo: '골랐어!', espera: '{o}의 답을 기다리는 중', sig: '다음', fin: '결과 보기',
    quien: '둘 중 누가 더 이래?', yo: '나',
    si: ['딱 걸렸네!', '딱 걸렸네!'], no: '이건 아니래!', doble: '마지막 문제, 2점!',
    excusa: ['웃으면 안 돼!', '이랬다 치고 변명해 봐!'], excusaP: ['웃으면 {n} 1점, 참으면 네가 1점', '{a} 웃으면 네가 1점, 참으면 {a} 1점'], gratis: '우기기는 이번 한 번만 공짜', rio: ['안 웃었어', '{a} 웃었어!'], risa: ['웃었네!', '웃겼다!'], serio: ['잘 참았어', '안 웃네…'], otraEx: '이런 변명도 있어: “{x}”', pista: '둘이 똑같이 고르면 안 걸린 사람이 1점', pistaN: '{a} 맞히면 {a} 1점, 틀리면 {n} 1점', avisa: '이번에도 우기면 {a} 점수!',
    ciego: ['몰랐지?', '자백했네'], ciegoP: ['{N} 진짜 이렇대. 언제 그랬는지 물어봐', '{A}한테 언제 그랬는지 말해 줘'],
    niega: ['{N} 아니래!', '정말 아니야?'], niegaP: ['언제 그랬는지 {N}한테 말해 줘', '{a}의 증거를 듣고 다시 골라'], cede: ['아, 맞네', '그래도 아니야'],
    aguanta: ['증거 부족!', '끝까지 버텼네'], terca: ['또 우겼네!', '두 번은 안 통해!'], corrige: '다시 답하기', cambia: '답 바꾸기', otraMana: '다른 버릇으로 바꿀게', una: '우기기는 한 번만 공짜', otraVez: '두 번째 우기기는 {a} 점수', es: '이건 {x}!', esP: '둘이 똑같이 골랐어. {x} 1점', cruz: '서로 상대방이래!', cruzP: '누가 맞는지 증거를 대 봐. 이번엔 점수 없음', santos: '둘 다 자기래!',
    gana: '{x} 승리!', ganaP: '{Y}한테 시킬 벌을 골라', empate: '비겼어!', nada: '벌은 다음 판에', pie: '{X}가 {Y}한테: "{p}"', otra: '바꿔서 하기: 이번엔 {a} 테스트', msj: '{a} {i} 대 {n} {j}! {r}',
    apuesta: '{N} 몇 개나 인정할까?', apuestaP: '{N} 링크로 답하면 맞혔는지 알려 줄게', acerto: '몇 개 인정할지 딱 맞혔어!', fallo: (x, y) => `네 예상은 ${x}개, 실제로는 ${y}개`, otraPena: '벌 바꾸기', otroAmor: '말 바꾸기',
  },
  es: {
    veces: ['Nunca', 'A veces', 'A cada rato', 'Hasta en sueños'], vecesP: ['¿Qué tan seguido lo hace {n}?', '¿Qué tan seguido lo hacés vos?'], atina: ['¡Le atinaste!', '{a} le atinó'], vecesNo: ['Vos dijiste “{v}”. Punto para {n}', '{a} dijo “{v}” y no le atinó. Punto para vos'],
    aqui: ['Está aquí conmigo', 'Jugar con un solo celular'], lejos: ['Está lejos', 'Contesto y le mando la foto'],
    pon: 'Pongan el celular en medio', reglas: ['Sale una maña y contestan al mismo tiempo', 'Si {n} la acepta, punto para {a}. Si cuenta algo que no se sabía, punto para {n}', 'Quien pierde cumple un castigo'], soy: 'Tu nombre', vos: 'vos', silla: ['Frente a frente', 'Lado a lado'], ya: 'Empezar', falta: 'Falta tu nombre',
    listo: '¡Listo!', espera: 'Falta que conteste {o}', sig: 'La que sigue', fin: 'Ver quién ganó',
    quien: '¿Quién es más así?', yo: 'Yo',
    si: ['¡Te caché!', '¡Te cacharon!'], no: '¡Esa no!', doble: '¡Última, vale 2 puntos!',
    excusa: ['¡No te rías!', '¡Inventá una excusa!'], excusaP: ['Si te reís, punto para {n}. Si aguantás, para vos', 'Si {a} se ríe, punto para vos. Si aguanta, para {a}'], gratis: 'Negarlo sale gratis solo esta vez', rio: ['No se rió', '¡{a} se rió!'], risa: ['¡Te reíste!', '¡Dio risa!'], serio: ['Aguantaste', 'No le dio risa'], otraEx: 'Otra excusa para la próxima: “{x}”', pista: 'Si dicen lo mismo, el punto es para la otra persona', pistaN: 'Si {a} le atina, gana el punto. Si no, {n}', avisa: 'Si volvés a negarlo, suma {a}',
    ciego: ['¿A que no sabías?', 'Te delataste'], ciegoP: ['{n} dice que sí es así. Preguntale cuándo fue', 'Contale a {a} cuándo fue'],
    niega: ['¡{n} dice que no!', '¿En serio que no?'], niegaP: ['Contale a {n} cuándo le viste hacerlo', 'Oí lo que dice {a} y contestá otra vez'], cede: ['Ah, sí es cierto', 'Igual digo que no'],
    aguanta: ['Se salvó', '¡Te salvaste!'], terca: ['¡Otra vez que no!', '¡Dos veces no se vale!'], corrige: 'Corregir', cambia: 'Cambiar respuesta', otraMana: 'Va otra maña', una: 'Negarlo sale gratis solo una vez', otraVez: 'Ya van dos negadas: suma {a}', es: '¡{x}, sin duda!', esP: 'Dijeron lo mismo. Punto para {x}', cruz: '¡Se echaron la culpa!', cruzP: '¿Quién tiene pruebas? Esta no da puntos', santos: '¡Cada quien dijo “yo”!',
    gana: '¡Ganó {x}!', ganaP: 'Escogé el castigo de {y}', empate: '¡Empate!', nada: 'El castigo queda para la próxima', pie: '{x} a {y}: “{p}”', otra: 'Al revés: ahora le toca a {a}', msj: '{a} {i}, {n} {j}. {r}',
    apuesta: '¿Cuántas va a aceptar {n}?', apuestaP: 'Cuando {n} conteste con el enlace, vas a ver si le atinaste', acerto: '¡Le atinaste a cuántas iba a aceptar!', fallo: (x, y) => `Vos dijiste ${x} y aceptó ${y}`, otraPena: 'Cambiar castigo', otroAmor: 'Cambiar mensaje',
  },
  en: {
    veces: ['Never', 'Sometimes', 'Constantly', 'Even asleep'], vecesP: ['How often does {n} do this?', 'How often do you do this?'], atina: ['Spot on', '{a} got it right'], vecesNo: ['You said “{v}”. Point for {n}', '{a} guessed “{v}”. Point for you'],
    aqui: ['They’re right here', 'Play on one phone'], lejos: ['They’re far away', 'Answer and send a photo'],
    pon: 'Put the phone between you', reglas: ['A habit pops up and you both answer at once', '{n} gets caught: point for {a}. {n} confesses something new: point for {n}', 'Loser gets a penalty'], soy: 'Your name', vos: 'you', silla: ['Face to face', 'Side by side'], ya: 'Start', falta: 'Add your name too',
    listo: 'Locked in!', espera: 'Waiting for {o}', sig: 'Next', fin: 'See who won',
    quien: 'Which of you does this more?', yo: 'Me',
    si: ['Caught!', 'Caught you!'], no: 'Not this one!', doble: 'Last one, worth 2!',
    excusa: ['Don’t laugh!', 'Make up an excuse!'], excusaP: ['Laugh and {n} scores. Keep a straight face and you do', 'Make {a} laugh and you score. If not, {a} does'], gratis: 'Denying is free just this once', rio: ['No laugh', '{a} laughed!'], risa: ['You laughed!', 'Nailed it!'], serio: ['Stone cold', 'Tough crowd'], otraEx: 'Another excuse to try: “{x}”', pista: 'If you agree, the other one gets the point', pistaN: 'If {a} guesses right, point for {a}. If not, {n}', avisa: 'Deny it again and {a} scores',
    ciego: ['You had no idea!', 'You just told on yourself'], ciegoP: ['{n} really does this. Ask when it last happened', 'Tell {a} about the last time'],
    niega: ['{n} says no!', 'Are you sure?'], niegaP: ['Tell {n} exactly when it happened', 'Hear {a} out, then pick again'], cede: ['OK, that’s true', 'Still no'],
    aguanta: ['{n} got away with it', 'You held out'], terca: ['Denied again!', 'Not twice!'], corrige: 'Redo', cambia: 'Change my answer', otraMana: 'Here’s a different one', una: 'Denying is free only once', otraVez: 'Second denial: {a} scores', es: 'It’s {x}!', esP: 'You both agree. Point for {x}', cruz: 'You blamed each other!', cruzP: 'So who has proof? No points this time', santos: 'You both blamed yourselves!',
    gana: '{x} wins!', ganaP: 'Pick a penalty for {y}', empate: 'It’s a tie!', nada: 'Save the penalty for next time', pie: '{x} to {y}: “{p}”', otra: 'Swap: now test {a}', msj: '{a} {i}, {n} {j}. {r}',
    apuesta: 'How many will {n} own up to?', apuestaP: 'Once {n} answers your link, you’ll see if you guessed right', acerto: 'You guessed exactly how many!', fallo: (x, y) => `You said ${x}. They owned up to ${y}`, otraPena: 'Change penalty', otroAmor: 'Change message',
  },
};

// Las rondas: P pregunta normal, Q quién de las dos lo hace más, E excusa sin risa, N qué tan seguido. Lo de en medio cambia en cada partida y la última vale doble.
const mezcla = () => { for (; ;) { const o = [...'QEN', 'PQ'[Math.floor(Math.random() * 2)]].map(c => [Math.random(), c]).sort((a, b) => a[0] - b[0]).map(x => x[1]).join(''); if (!/QQ/.test(o)) return `P${o}P`; } };
// Mañas de una sola vez: no se puede preguntar qué tan seguido.
const UNA_VEZ = [13, 17, 19, 24, 36];
export const cuantas = 10; // cuatro de repuesto: si las dos dicen que no, se cambia de maña

// k: lo que presta app.js. Devuelve los puntos y las mañas que n aceptó, o no termina si salieron al inicio.
// d.v: la persona del test está sentada abajo (al jugar al revés nadie se mueve de su lugar).
export async function juega(d, lista, k) {
  const P = k.previo, RONDAS = P?.ron || mezcla();
  const { $, X, f, esc, gente, COL, clase, son, seguro, frente } = k, t = X.j, di = (s, mas) => esc(f(s, { ...d, ...mas })), pts = P?.pts || [0, 0], g = P?.g || [], h = P?.h || [0, 0, 0, 0], bolsa = P?.bolsa || [...lista];
  const q = s => $.querySelector(s), lado = d.v ? ['.jar', '.jab'] : ['.jab', '.jar'], nombre = [d.a, d.n];
  k.pinta(`<div class="ju ${frente ? 'fr' : ''} ${[d.a, d.n].some(n => [...n].reduce((s, c) => s + (c > '\u1100' ? 1.7 : 1), 0) > 18) ? 'lar' : ''}"><section class="mi jar"></section><div class="med"><i class="bic"></i></div><section class="mi jab"></section></div>`);
  const ju = q('.ju'), cara = (g, salta) => { q('.bic').innerHTML = gente(d.d, g, k.CARA); if (salta) k.repite(q('.bic'), salta); }, sigue = () => ju.isConnected ? 0 : new Promise(() => { });
  // Dos dedos a la vez no producen «click» en el teléfono: se usa el toque directo, y el click queda para el teclado.
  // Un botón recién puesto no hace caso medio segundo: el toque de «siguiente» no debe contestar lo que viene.
  const toca = (b, fn0, calma = 500) => { const desde = Date.now(), fn = () => { if (Date.now() - desde > calma) fn0(); }; b.onpointerdown = e => { e.preventDefault(); fn(); }; b.onclick = e => { if (!e.detail) fn(); }; };
  const pon = (i, h) => { const m = q(lado[i]); m.innerHTML = `<div class="cab"><b class="no">${esc(nombre[i])}</b><b class="pj">${pts[i]}</b>${lado[i] === '.jar' ? '' : `<button class="sal seguro">${X.inicio}</button>`}</div>${h}`; const s = m.querySelector('.sal'); if (s) seguro(s); };
  // Los dos botones se ven iguales y su orden varía de una persona a otra, para que el dedo no delate la respuesta.
  // El orden queda fijo en cada lado del teléfono, también en las siguientes partidas.
  let orden = k.mem.lee('orden'); if (!Array.isArray(orden)) k.mem.pon('orden', orden = [Math.random() < .5, Math.random() < .5]);
  const giro = !frente ? [orden[0], orden[0]] : d.v ? [orden[1], orden[0]] : orden;
  const botones = (i, textos, fn) => { const e = document.createElement('div'); e.className = `dos ${textos.length > 2 ? 'cuatro' : ''}`; (textos.length > 2 ? [0, 1, 2, 3] : giro[i] ? [0, 1] : [1, 0]).forEach(j => { const b = document.createElement('button'); b.className = 'bt gr cl'; b.dataset.v = j; b.textContent = textos[j]; toca(b, () => fn(j)); e.append(b); }); q(lado[i]).append(e); };
  let negadas = P?.negadas || 0, frase = ['', ''], vale = 1, ronda = '';
  const dice = (i, a, b = '', c = '', gana) => pon(i, `<div class="cen dst"><small>${esc(frase[i])}</small><h2>${a}${gana === i ? ` <em>+${vale}</em>` : ''}</h2>${b ? `<p>${b}</p>` : ''}${c ? `<q>${c}</q>` : ''}</div>`);
  const ambos = (a, b, c, gana) => [0, 1].forEach(j => dice(j, [a].flat()[j] ?? a, [b].flat()[j] ?? b, c && (j ? `“${esc(c)}”` : `${esc(d.n)}: “${esc(c)}”`), gana));
  // Cada mitad contesta sin ver a la otra; con las dos respuestas, un redoble y se destapa.
  const responden = textos => new Promise(ok => {
    const v = [null, null];
    const pide = j => botones(j, textos[j], z => {
      if (v[j] != null) return; v[j] = z; son.tic(); pon(j, `<div class="cen"><h2>${t.listo}</h2><p>${v[1 - j] == null ? di(t.espera, { o: nombre[1 - j] }) : ''}</p></div>`);
      if (v[1 - j] == null) { // mientras la otra persona no conteste, se puede cambiar
        const b = document.createElement('button'); b.className = 'bt tx'; b.textContent = t.cambia; q(lado[j]).append(b); toca(b, () => { if (v[1 - j] != null) return; v[j] = null; son.tic(); cabeza(j, ...visto[j]); pide(j); }); return;
      }
      pon(1 - j, `<div class="cen"><h2>${t.listo}</h2></div>`); cara('Explaining'); q('.bic').classList.add('tiembla'); [0, 180, 360].forEach(m => setTimeout(son.tic, m)); setTimeout(() => { q('.bic')?.classList.remove('tiembla'); ok(v); }, 650);
    });
    pide(0); pide(1);
  });
  // Mientras contesta una sola persona, el otro lado dice a quién se espera.
  const elige = (i, textos) => new Promise(ok => { q(lado[1 - i] + ' .cen').insertAdjacentHTML('beforeend', `<small class="esp">${di(t.espera, { o: nombre[i] })}</small>`); botones(i, textos, ok); });
  const visto = [], cabeza = (j, h, p) => { visto[j] = [h, p]; pon(j, `<div class="cen"><small>${ronda}</small><h2>${h}</h2><p class="preg">${p}</p></div>`); };
  const guarda = r => k.guarda?.({ ron: RONDAS, pts, g, h, bolsa, negadas, r });
  for (let r = P?.r || 0; r < RONDAS.length && bolsa.length; r++) {
    guarda(r); const antes = JSON.stringify([pts, g, h, bolsa]), negadas0 = negadas, tipo = RONDAS[r], [i] = bolsa.splice(tipo === 'N' ? Math.max(0, bolsa.findIndex(z => !UNA_VEZ.includes(z))) : 0, 1), x = X.c[i], ultima = r === RONDAS.length - 1; let gana = null;
    vale = ultima ? 2 : 1; ronda = ultima ? t.doble : `${r + 1}/${RONDAS.length}`; $.style.setProperty('--c', COL[clase(i)]); cara('Suspicious', 'brinca'); ju.dataset.g = ''; ju.classList.remove('dq'); frase = [x[0], x[tipo === 'Q' ? 0 : 3]];
    if (tipo === 'Q') {
      [0, 1].forEach(j => cabeza(j, esc(x[0]), `${t.quien}<small>${t.pista}</small>`)); ju.classList.add('dq'); const [a, b] = await responden([0, 1].map(j => [nombre[1 - j], t.yo])); await sigue(); // 1 = yo
      if (a !== b) { const es = a ? 0 : 1; gana = 1 - es; if (es) g.push(i); ambos(di(t.es, { x: nombre[es] }), di(t.esP, { x: nombre[gana] }), es ? x[1] : '', gana); son.sello(); cara(es ? 'ConcernedFear' : 'SmileBig', 'susto'); }
      else { ambos(a ? t.santos : t.cruz, t.cruzP); son.pasa(); cara('SmileLol', 'brinca'); }
    } else if (tipo === 'N') { // la persona dice cuántas veces y la otra le adivina
      { const p = `<small>${di(t.pistaN)}</small>`; cabeza(0, esc(x[0]), di(t.vecesP[0]) + p); cabeza(1, esc(x[3]), t.vecesP[1] + p); } const [a, b] = await responden([t.veces, t.veces]); await sigue();
      gana = a === b ? 0 : 1; if (b > 1) g.push(i); ambos(t.veces[b], (a === b ? t.atina : t.vecesNo).map(s => di(s, { v: t.veces[a] })), '', gana); a === b ? son.sello() : son.pasa(); cara(b > 1 ? 'SmileLol' : 'Cheeky', 'susto');
    } else if (tipo === 'E') { // n inventa una excusa en voz alta; a no se debe reír
      [0, 1].forEach(j => cabeza(j, t.excusa[j], di(t.excusaP[j]))); [0, 1].forEach(j => q(lado[j]).querySelector('small').textContent = `${ronda} · ${frase[j]}`); cara('Cheeky', 'brinca');
      await k.espera(1200); await sigue(); const rio = await elige(1, t.rio.map(s => f(s, d))); await sigue();
      gana = rio ? 1 : 0; ambos(rio ? t.risa : t.serio, di(t.otraEx, { x: x[1] }), '', gana); rio ? son.sello() : son.pasa(); cara(rio ? 'SmileLol' : 'Contempt', 'brinca');
    } else {
      cabeza(0, esc(x[0]), di(X.preg)); cabeza(1, esc(x[3]), X.pregYo); const [a, b] = await responden([[X.nohace[0], X.hace[0]], [X.noSoyYo[0], X.soyYo[0]]]); await sigue();
      if (!a && !b) { // no pasa nada: mientras haya de repuesto, se cambia de maña sin gastar la ronda
        const otra = bolsa.length > RONDAS.length - r - 1; ambos(t.no, otra ? t.otraMana : ''); son.pasa(); cara('Cute', 'brinca'); if (otra) { await k.espera(1600); await sigue(); r--; continue; }
      } else if (a && b) { gana = 0; g.push(i); son.sello(); ambos(t.si, '', x[1], 0); cara('ConcernedFear', 'susto'); }
      else if (b) { gana = 1; g.push(i); son.sello(); ambos(t.ciego, t.ciegoP.map(s => di(s)), '', 1); cara('SmileLol', 'susto'); }
      else { // dice que no: quien acusa cuenta la prueba y la persona decide. Negarlo hasta el final sale gratis una vez; después da punto a quien acusa.
        son.pasa(); cara('Angry', 'susto'); ambos(t.niega.map(s => di(s)), [di(t.niegaP[0]), di(t.niegaP[1]) + `<br>${di(negadas ? t.avisa : t.gratis)}`]);
        await k.espera(900); await sigue(); const cede = await elige(1, [t.cede[1], t.cede[0]]); await sigue();
        if (cede) { gana = 0; g.push(i); son.sello(); ambos(t.si, '', x[1], 0); } else { son.pasa(); if (negadas++) gana = 0; ambos((gana === 0 ? t.terca : t.aguanta).map(s => di(s)), di(gana === 0 ? t.otraVez : t.una), '', gana); } cara(cede ? 'ConcernedFear' : 'Cheeky', 'brinca');
      }
    }
    if (tipo !== 'E') h[clase(i)]++;
    if (gana != null) { pts[gana] += vale; ju.dataset.g = lado[gana] === '.jab' ? 0 : 1; const b = q(`${lado[gana]} .pj`); b.textContent = pts[gana]; k.repite(b, 'brinca'); }
    guarda(r + 1); await k.espera(700); await sigue();
    const bien = await new Promise(ok => { const c = document.createElement('button'); c.className = 'co1'; c.textContent = t.corrige; q('.jab .pj').after(c); toca(c, () => { son.tic(); ok(false); }, 250); [0, 1].forEach(j => { const b = document.createElement('button'); b.className = 'bt sig'; b.textContent = ultima ? t.fin : t.sig; q(lado[j]).append(b); toca(b, () => { son.tic(); ok(true); }, 250); }); }); await sigue();
    // Corregir: todo vuelve a como estaba y sale la misma pregunta.
    if (!bien) { JSON.parse(antes).forEach((z, j) => [pts, g, h, bolsa][j].splice(0, Infinity, ...z)); negadas = negadas0; r--; }
  }
  guarda(RONDAS.length); return { pts, g, h };
}
