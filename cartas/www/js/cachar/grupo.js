// De tres a ocho personas con un teléfono en la mesa: sale una maña y el grupo señala, levanta la mano o adivina la mímica. Al final, los premios.
export const G = {
  ko: {
    boton: ['여럿이 같이 하기', '3명부터 8명까지'], quien: '누가 같이 해?', salir: '정말 나갈래?', regla: '제일 많이 지목된 사람이 벌 받기', honesto: '손 들어도 벌점은 없어', sinP: '이번 판은 벌점 없음', vacio: '이름 없으면 빠져', quienP: '동물을 누르면 다른 동물로 바뀌어', nombre: i => `${i}번 이름`, mas: '한 명 더', quita: '빼기', ya: '시작', faltan: '세 명은 있어야 해', pasada: '지난번 결과 보기',
    G: ['이런 사람을 손가락으로 가리켜!', '하나, 둘, 셋', '가리켜!', '누가 제일 많이 지목됐어?'], S: ['이런 적 있으면 손 들어!', '하나, 둘, 셋', '손 들어!', '손 든 사람을 모두 눌러'], D: ['{a} 대 {b}! 둘 중 누가 더 그래?', '하나, 둘, 셋', '가리켜!', '누가 더 많이 지목됐어?'],
    tapa: '{X}만 봐!', tapaP: '다른 사람은 눈을 감아. 말없이 몸으로만 보여 줄 거야', ver: '눌러서 몰래 보기', va: '흉내 시작', actua: '{x}의 흉내를 보고 맞혀 봐', listo: '흉내 끝', adivina: '누가 맞혔어?', nadieM: '아무도 못 맞혔어', nadieS: '아무도 안 들었어', empate: '비겼으면 둘 다 눌러', corrige: '다시 고르기', sigue: '다음', fin: '결과 보기', era: '답은 이거였어', doble: '마지막, 두 배!',
    cae: '{x}, 딱 걸렸네!', caen: n => `${['', '', '둘', '셋', '넷', '다섯', '여섯', '일곱'][n]}이나 걸렸네!`, todos: '다 똑같네!', nadie: '정말 아무도 없어?', nadieP: '한 명은 거짓말 같은데', ojo: '{x}, 눈치 빠르네!', sinOjo: '너무 어려웠나?',
    redoble: '오늘 제일 많이 걸린 사람은…', rey: ['오늘의 주인공', '오늘의 주인공'], puntos: n => `벌점 ${n}점`, limpio: '숨기기 천재', listillo: '눈치왕', ningunoT: '아무도 안 걸렸어!', pena: '{y}의 벌을 다 같이 골라', penas: ['노래 한 소절 부르기', '한 명씩 칭찬해 주기', '간식 가져오기', '다음 판까지 존댓말 쓰기', '모두가 고른 사진을 프로필로 쓰기', '모델처럼 걸어 보기', '물 떠다 주기', '제일 웃긴 표정으로 단체 사진 찍기'], pie: '벌: {p}', otra: '한 판 더', mandar: '단톡방에 보내기', msj: Array(2).fill('오늘 제일 많이 걸린 사람은 {y}! 벌은 "{p}".'),
  },
  es: {
    boton: ['Jugar en grupo', 'De 3 a 8 personas'], quien: '¿Quiénes juegan?', salir: '¿Salir?', regla: 'A quien más señalen le toca castigo', honesto: 'Levantar la mano no suma para el castigo', sinP: 'Esta ronda no suma puntos', vacio: 'Sin nombre no juega', quienP: 'Tocá el animal para cambiarlo', nombre: i => `Nombre ${i}`, mas: 'Agregar a alguien', quita: 'Quitar', ya: 'Empezar', faltan: 'Mínimo tres nombres', pasada: 'Ver cómo quedó la última',
    G: ['¡Señalen con el dedo a quien hace esto!', 'Uno, dos, tres', '¡Señalen!', '¿A quién señalaron más?'], S: ['Quien haya hecho esto, ¡mano arriba!', 'Uno, dos, tres', '¡Manos arriba!', 'Tocá a quienes levantaron la mano'], D: ['¡{a} contra {b}! ¿Quién es más así?', 'Uno, dos, tres', '¡Señalen!', '¿A quién señalaron más?'],
    tapa: '¡Solo {x} puede ver!', tapaP: 'El resto, ojos cerrados. Toca hacer mímica, sin hablar', ver: 'Tocá para ver', va: 'Empezar la mímica', actua: 'Adiviná qué está haciendo {x}', listo: 'Terminar la mímica', adivina: '¿Quién adivinó?', nadieM: 'Nadie adivinó', nadieS: 'Nadie levantó la mano', empate: 'Si hay empate, tocá a quienes empataron', corrige: 'Corregir', sigue: 'La que sigue', fin: 'Ver quién cayó más', era: 'Era esta', doble: '¡La última vale doble!',
    cae: '¡Te cachamos, {x}!', caen: n => `¡Cayeron ${n}!`, todos: '¡Todo el grupo es igual!', nadie: '¿En serio nadie?', nadieP: 'Aquí alguien está mintiendo', ojo: '¡Qué buen ojo, {x}!', sinOjo: 'Esa estaba difícil',
    redoble: 'Y quien más cayó hoy es…', rey: ['Quien más cayó hoy', 'Quienes más cayeron hoy'], puntos: n => n === 1 ? '1 punto' : `${n} puntos`, limpio: 'Nadie le prueba nada', listillo: 'Ojo de águila', ningunoT: '¡Nadie cayó!', pena: 'Escojan en grupo el castigo de {y}', penas: ['Cantar un pedacito de una canción', 'Decirle algo bonito a cada quien', 'Traer algo para picar', 'Hablar de usted hasta la próxima ronda', 'Usar la foto de perfil que escoja el grupo', 'Caminar como en pasarela', 'Servirle agua a todo el grupo', 'Tomarse una foto con la peor cara'], pie: 'Castigo: {p}', otra: 'Jugar otra vez', mandar: 'Mandarlo al grupo', msj: ['¡Quien más cayó hoy fue {y}! Castigo: {p}.', '¡Quienes más cayeron hoy fueron {y}! Castigo: {p}.'],
  },
  en: {
    boton: ['Play as a group', '3 to 8 people'], quien: 'Who’s playing?', salir: 'Quit?', regla: 'Get pointed at the most and you do a penalty', honesto: 'Raising your hand won’t cost you points', sinP: 'No points this round', vacio: 'No name, no game', quienP: 'Tap an animal to change it', nombre: i => `Name ${i}`, mas: 'Add someone', quita: 'Remove', ya: 'Start', faltan: 'At least three names', pasada: 'See how the last one ended',
    G: ['Point your finger at whoever does this!', 'Three, two, one', 'Point!', 'Who got pointed at the most?'], S: ['Hands up if you’ve done this!', 'Three, two, one', 'Hands up!', 'Tap everyone with a hand up'], D: ['{a} vs. {b}! Who does this more?', 'Three, two, one', 'Point!', 'Who got pointed at more?'],
    tapa: 'Only {x} can look!', tapaP: 'Everyone else, eyes closed. Act it out, no talking', ver: 'Tap to peek', va: 'Start acting', actua: 'Guess what {x} is doing', listo: 'Stop acting', adivina: 'Who guessed it?', nadieM: 'Nobody got it', nadieS: 'No hands up', empate: 'If it’s a tie, tap both', corrige: 'Change that', sigue: 'Next', fin: 'See the results', era: 'It was this one', doble: 'Last one counts double!',
    cae: 'Caught you, {x}!', caen: n => `${n} people caught!`, todos: 'You’re all the same!', nadie: 'Really? Nobody?', nadieP: 'Somebody here is lying', ojo: 'Good eye, {x}!', sinOjo: 'That was a hard one',
    redoble: 'And today’s most caught is…', rey: ['Most caught today', 'Most caught today'], puntos: n => n === 1 ? '1 point' : `${n} points`, limpio: 'Hides it well', listillo: 'Eagle eye', ningunoT: 'Nobody got caught!', pena: 'Everyone picks a penalty for {y}', penas: ['Sing one line of a song', 'Say something nice to each person', 'Bring the snacks', 'Talk like a butler until the next game', 'Use a profile pic the group picks', 'Walk the runway', 'Get everyone some water', 'Take a photo with your worst face'], pie: 'Penalty: {p}', otra: 'Play again', mandar: 'Send it to the group', msj: Array(2).fill('Most caught today: {y}! Penalty: {p}.'),
  },
};
// Las mañas que se pueden actuar sin hablar.
const MIMO = [0, 2, 4, 7, 9, 14, 16, 20, 21, 26, 30, 36, 38, 39, 45, 49, 52, 55, 57, 60, 62, 63];
const MAX = 8, MIN = 3, RONDAS = 7;
// Los nombres largos se achican para que quepan enteros.
const talla = (n, base, ancho) => { const w = [...n].reduce((s, c) => s + (c > '\u1100' ? 1 : .6), 0); return `font-size:${Math.max(13, Math.min(base, ancho / w)).toFixed(1)}px`; };
// «Ana y Leo», «Leo e Inés»; en los otros idiomas, con coma o «and».
const junta = (l, id) => l.length < 2 || id === 'ko' ? l.join(', ') : `${l.slice(0, -1).join(', ')} ${id === 'en' ? 'and' : /^h?[ií](?!e)/i.test(l.at(-1)) ? 'e' : 'y'} ${l.at(-1)}`;

// k: lo que presta app.js.
export function grupo(k, previo) {
  const { $, mem, f, esc, gente, COL, clase, son, al, baraja, espera, repite, placa, seguro, TIPOS, ROPAS, CAJA } = k, X = k.X(), t = X.g, q = s => $.querySelector(s), di = (s, d = {}) => esc(f(s, d));
  const cabeza = (p, g = 'Smile') => gente(p.d, g, CAJA.cara), sigueAqui = e => e.isConnected ? 0 : new Promise(() => { });

  // ---- quiénes juegan: el teléfono recuerda al grupo
  function arma() {
    const viejo = mem.lee('grupo'), libre = l => TIPOS.map((_, i) => i).filter(i => !l.some(p => p.d[0] === i)), nuevo = l => ({ n: '', d: [al(libre(l)), 0, Math.floor(Math.random() * ROPAS.length), Math.floor(Math.random() * 6)] }), l = viejo?.length >= MIN ? viejo.map(p => ({ ...p })) : [];
    while (l.length < MIN) l.push(nuevo(l));
    k.pinta(`<div class="top"><h2>${t.quien}</h2><button class="in">${X.inicio}</button></div><div class="casa gru"><p><b>${t.regla}</b><br>${t.quienP}</p><div class="gente"></div><button class="bt cl mas1">${t.mas}</button>${mem.lee('fiesta') ? `<button class="bt tx pas">${t.pasada}</button>` : ''}</div><div class="pie"><button class="bt va">${t.ya}</button></div>`, 1);
    const pinta = foco => {
      q('.gente').innerHTML = l.map((p, i) => `<div class="per"><button class="ani" data-i="${i}" aria-label="${t.quienP}" style="--m:${COL[i % 4]}">${cabeza(p)}</button><input maxlength="16" autocomplete="off" enterkeyhint="next" value="${esc(p.n)}" placeholder="${t.nombre(i + 1)}" aria-label="${t.nombre(i + 1)}">${l.length > MIN ? `<button class="qui" data-q="${i}" aria-label="${t.quita}">×</button>` : ''}</div>`).join('');
      q('.mas1').hidden = l.length >= MAX;
      $.querySelectorAll('.per input').forEach((e, i, todos) => { e.oninput = () => { l[i].n = e.value; mem.pon('grupo', l); e.classList.remove('mal'); }; e.onkeydown = v => { if (v.key === 'Enter') (todos[i + 1] || e)[todos[i + 1] ? 'focus' : 'blur'](); }; });
      $.querySelectorAll('.ani').forEach(b => b.onclick = () => { son.tic(); const p = l[+b.dataset.i]; let a = p.d[0]; do a = (a + 1) % TIPOS.length; while (l.some(o => o.d[0] === a)); p.d[0] = a; mem.pon('grupo', l); b.innerHTML = cabeza(p, 'Cute'); repite(b, 'brinca'); });
      $.querySelectorAll('.qui').forEach(b => b.onclick = () => { son.tic(); l.splice(+b.dataset.q, 1); mem.pon('grupo', l); pinta(); });
      if (foco) { const e = [...$.querySelectorAll('.per input')].pop(); e.focus(); e.scrollIntoView({ block: 'center' }); }
    };
    pinta(); q('.in').onclick = k.inicio; q('.mas1').onclick = () => { son.tic(); l.push(nuevo(l)); pinta(true); }; if (q('.pas')) q('.pas').onclick = () => { son.tic(); premios(mem.lee('fiesta')); };
    let avisado = false; q('.va').onclick = () => { // las filas vacías de más no cuentan: se avisa una vez y al segundo toque se quitan
      const con = l.filter(p => p.n.trim()); if (con.length < MIN) { const e = [...$.querySelectorAll('.per input')].find(x => !x.value.trim()); e.placeholder = t.faltan; e.classList.add('mal'); e.focus(); return; }
      const solas = [...$.querySelectorAll('.per input')].filter(x => !x.value.trim()); if (solas.length && !avisado) { avisado = true; son.pasa(); solas.forEach(e => { e.placeholder = t.vacio; e.classList.add('mal'); }); solas[0].scrollIntoView({ block: 'center' }); return; }
      const g = []; for (const p of con) { let n = p.n.trim(), i = 2; const n0 = n; while (g.some(o => o.n.toLowerCase() === n.toLowerCase())) n = `${n0} (${i++})`; g.push({ n, d: p.d }); } son.tic(); mem.pon('grupo', g); juega(g);
    };
  }

  // ---- la partida
  // G señalar, S levantar la mano, D dos personas, M mímica. Empieza y termina señalando; en medio cambia cada vez y no se repite seguido.
  function orden() { for (; ;) { const o = 'G' + baraja([...'SDDMG']).join('') + 'G'; if (![...o].some((c, i) => c === o[i + 1])) return o; } }
  async function juega(g, s) {
    const lista = s?.lista || k.reparte(), rondas = s?.rondas || orden(), v = s?.v || g.map(() => ({ c: [], v: 0, ojo: 0, d: 0 })), guarda = r => mem.pon('cursoG', { g, lista, rondas, v, actor, r });
    let actor = s?.actor ?? Math.floor(Math.random() * g.length);
    for (let r = s?.r || 0; r < RONDAS; r++) {
      guarda(r);
      const antesA = actor, tipo = rondas[r], i = tipo === 'M' ? MIMO[k.saca('mimo', MIMO.length, 1, MIMO.flatMap((x, j) => lista.includes(x) ? [j] : []))[0]] : lista[r], x = X.c[i], doble = r === RONDAS - 1, cuenta = doble ? 2 : 1, dos = tipo === 'D' ? baraja([...g.keys()]).sort((a, b) => v[a].d - v[b].d).slice(0, 2) : null, act = tipo === 'M' ? actor = (actor + 1) % g.length : -1;
      dos?.forEach(j => v[j].d++);
      const o = { g, x, i, r, tipo, doble, dos, act }; let elegidos = await ronda(o);
      // Se anota al escoger, para que cerrar el juego no borre el punto; "Corregir" lo quita y se escoge otra vez.
      for (; ;) {
        const antes = JSON.stringify(v);
        // Levantar la mano da apodo (h), no castigo.
        elegidos.forEach(j => { if (tipo === 'M') v[j].ojo++; else if (tipo === 'S') (v[j].h ||= []).push(i); else { v[j].c.push(i); v[j].v += cuenta; } });
        guarda(r + 1); if (await destapa({ ...o, elegidos, ultima: doble })) break;
        JSON.parse(antes).forEach((z, j) => { v[j] = z; }); { const a = actor; actor = antesA; guarda(r); actor = a; } elegidos = await marcan(o);
      }
    }
    guarda(RONDAS); fin(g, v, s?.pen);
  }
  const barra = r => `<div class="top"><b class="cta">${r + 1}/${RONDAS}</b><button class="in seguro">${X.inicio}</button></div>`;
  const fila = (g, quienes = [...g.keys()], gesto = 'Suspicious') => `<div class="ban n${quienes.length}">${quienes.map(j => `<figure>${cabeza(g[j], gesto)}<figcaption style="${talla(g[j].n, 15, innerWidth * (quienes.length > 6 ? .19 : .24))}">${esc(g[j].n)}</figcaption></figure>`).join('')}</div>`;
  async function cuentaAtras(grito) {
    const e = document.createElement('div'); e.className = 'atras'; $.append(e);
    for (const n of [3, 2, 1]) { e.innerHTML = `<b>${n}</b>`; son.tic(); await espera(750); await sigueAqui(e); }
    e.innerHTML = `<b class="gri">${grito}</b>`; son.sello(); await espera(1300); await sigueAqui(e); e.remove();
  }
  async function ronda({ g, x, i, r, tipo, doble, dos, act }) {
    const c = clase(i), aviso = doble ? `<small>${t.doble}</small>` : ''; const quienes = dos || [...g.keys()];
    if (tipo === 'M') {
      k.pinta(`${barra(r)}${fila(g, [act], 'Cheeky')}<div class="caso"><h2>${di(t.tapa, { x: g[act].n })}</h2><p>${t.tapaP}</p></div><div class="pie bl"><button class="bt cl ver">${t.ver}</button><button class="bt va" disabled>${t.va}</button></div>`, c); seguro(q('.in'));
      let cierra, desde = 0; const h = q('.caso'), antes = h.innerHTML, b = q('.ver'), mira = () => { h.innerHTML = `<h2>${esc(x[0])}</h2>`; clearTimeout(cierra); if (desde) return; desde = Date.now(); setTimeout(() => { if (b.isConnected) q('.va').disabled = false; }, 600); }, tapa = () => { if (!desde) return; const ya = Date.now() - desde; clearTimeout(cierra); if (ya < 2000) { cierra = setTimeout(tapa, 2000 - ya); return; } desde = 0; h.innerHTML = antes; }; b.onpointerdown = e => { e.preventDefault(); mira(); }; b.onpointerup = b.onpointerleave = b.onpointercancel = tapa; b.oncontextmenu = e => e.preventDefault(); b.onclick = e => { if (!e.detail) { mira(); tapa(); } };
      await new Promise(ok => q('.va').onclick = ok); son.pasa();
      k.pinta(`${barra(r)}${fila(g, [act], 'SmileBig')}<div class="caso"><h2>${di(t.actua, { x: g[act].n })}</h2><div class="reloj"><i></i></div></div><div class="pie bl"><button class="bt va">${t.listo}</button></div>`, c); seguro(q('.in'));
      const e = q('.reloj'); await new Promise(ok => { q('.va').onclick = ok; setTimeout(ok, 30000); }); await sigueAqui(e); son.sello();
    } else {
      const [orden, boton, grito] = t[tipo];
      k.pinta(`${barra(r)}${fila(g, quienes)}<div class="caso">${aviso}<h2>${esc(x[0])}</h2><p class="preg">${di(orden, dos ? { a: g[dos[0]].n, b: g[dos[1]].n } : {})}</p>${tipo === 'S' ? `<p>${t.honesto}</p>` : ''}</div><div class="pie bl"><button class="bt va">${boton}</button></div>`, c); seguro(q('.in'));
      await new Promise(ok => q('.va').onclick = ok); q('.va').disabled = true; await cuentaAtras(grito);
    }
    return marcan({ g, x, i, r, tipo, dos, act });
  }
  // Se tocan los animales que salieron; señalar permite empate y levantar la mano permite a todo el grupo.
  function marcan({ g, x, i, r, tipo, dos, act }) {
    const c = clase(i), mimo = tipo === 'M', varios = !mimo, quienes = dos || [...g.keys()].filter(j => j !== act), nadie = mimo ? t.nadieM : tipo === 'S' ? t.nadieS : '', pregunta = mimo ? t.adivina : t[tipo][3];
    return new Promise(ok => {
      const si = new Set(); k.pinta(`${barra(r)}<div class="esc ${quienes.length > 6 ? 'mu' : ''}"><small>${esc(x[0])}</small><h2>${pregunta}</h2>${tipo === 'G' || tipo === 'D' ? `<p class="sub">${t.empate}</p>` : ''}<div class="eli e${quienes.length}">${quienes.map(j => `<button data-j="${j}" aria-pressed="false">${cabeza(g[j], 'Blank')}<b style="${talla(g[j].n, 16, innerWidth * (quienes.length === 2 ? .38 : .23))}">${esc(g[j].n)}</b></button>`).join('')}</div></div><div class="pie">${nadie ? `<button class="bt cl nad">${nadie}</button>` : ''}${varios ? `<button class="bt va" disabled>${t.sigue}</button>` : ''}</div>`, c); seguro(q('.in'));
      $.querySelectorAll('.eli button').forEach(b => b.onclick = () => { const j = +b.dataset.j; son.tic(); if (!varios) return ok([j]); if (si.has(j)) si.delete(j); else si.add(j); $.querySelectorAll('.eli button').forEach(o => { const s = si.has(+o.dataset.j); if (o.getAttribute('aria-pressed') !== String(s)) { o.setAttribute('aria-pressed', s); o.querySelector('svg').outerHTML = cabeza(g[+o.dataset.j], s ? 'ConcernedFear' : 'Blank'); } }); q('.va').disabled = !si.size; });
      if (varios) q('.va').onclick = () => ok([...si]); if (nadie) q('.nad').onclick = () => ok([]);
    });
  }
  async function destapa({ g, x, i, tipo, elegidos: e, act, ultima }) {
    const uno = e.length === 1 ? g[e[0]] : null, mimo = tipo === 'M'; let tit, txt = '', cap = '';
    if (mimo) { tit = uno ? di(t.ojo, { x: uno.n }) : t.sinOjo; cap = t.era; txt = esc(x[0]); }
    else if (!e.length) { tit = t.nadie; txt = t.nadieP; }
    else { tit = uno ? di(t.cae, { x: uno.n }) : e.length === g.length ? t.todos : t.caen(e.length); cap = esc(x[2]); txt = `“${esc(x[1])}”`; }
    const sale = e.length ? e : mimo ? [act] : [...g.keys()], gesto = mimo ? uno ? 'LoveGrin' : 'Concerned' : e.length ? 'ConcernedFear' : 'Cheeky';
    k.pinta(`<div class="top"><button class="co1">${t.corrige}</button><button class="in seguro">${X.inicio}</button></div>${uno ? `<div class="cam"><div class="fig">${gente(uno.d, gesto)}</div>${placa(uno)}</div>` : fila(g, sale, gesto)}<div class="caso rev"><h2>${tit}</h2>${cap ? `<small>${cap}</small>` : ''}<p>${txt}</p>${tipo === 'S' || mimo ? `<small>${t.sinP}</small>` : ''}</div><div class="pie bl"><button class="bt va">${ultima ? t.fin : t.sigue}</button></div>`, clase(i));
    seguro(q('.in')); e.length ? son.sello() : son.pasa(); repite(q('.fig') || q('.ban'), 'susto'); const bien = await new Promise(ok => { q('.va').onclick = () => ok(true); q('.co1').onclick = () => ok(false); }); son.tic(); return bien;
  }

  // ---- el final: redoble, castigo y la foto con los premios de cada quien
  async function fin(g, v, pen) {
    const max = Math.max(...v.map(z => z.v)), reyes = max ? g.flatMap((_, j) => v[j].v === max ? [j] : []) : [], ojo = Math.max(...v.map(z => z.ojo)), usados = new Set(), premio = [];
    // Escoge primero quien tiene menos apodos, para que no se repitan.
    for (const j of [...g.keys()].sort((a, b) => v[a].c.length - v[b].c.length)) { const de = v[j].c.length ? v[j].c : v[j].h || [], c = de.filter(i => !usados.has(i)), i = al(c.length ? c : de); if (i != null) usados.add(i); premio[j] = i ?? null; }
    const y = junta(reyes.map(j => g[j].n), k.idioma());
    if (reyes.length) {
      k.pinta(`<div class="red"><h2>${t.redoble}</h2><i></i></div>`); const e = q('.red i');
      for (let n = 0; n < 14; n++) { e.innerHTML = cabeza(g[n % g.length], 'ConcernedFear'); son.tic(); await espera(70 + n * 14); await sigueAqui(e); }
      pen ||= k.saca('penasG', t.penas.length, 3); mem.pon('cursoG', { ...mem.lee('cursoG'), pen }); const ps = pen.map(i => [i, t.penas[i]]), p = await k.escoge(esc(y), ps, { d: g[reyes[0]], c: 3, cara: 'ConcernedFear', sub: `${g.map((o, j) => `${esc(o.n)} ${v[j].v}`).join(' · ')}<br>${di(t.pena, { y })}`, ...(reyes.length > 1 && { arriba: fila(g, reyes, 'ConcernedFear') }) });
      termina(p);
    } else termina(null);
    function termina(p) { const z = { g, premio, veces: v.map(o => o.v), ojo: v.map(o => ojo > 0 && o.ojo === ojo), reyes, p }; mem.pon('cursoG', null); mem.pon('fiesta', z); premios(z, true); }
  }
  const titulo = (z, j) => z.premio[j] == null ? z.ojo[j] ? t.listillo : t.limpio : X.c[z.premio[j]][2];
  async function premios(z, nuevo) {
    const y = junta(z.reyes.map(j => z.g[j].n), k.idioma()), pl = +(z.reyes.length > 1), c = await cartel(z, y, pl), img = c.toDataURL('image/jpeg', .9);
    k.pinta(`<div class="res solo"><div class="top"><span></span><button class="in">${X.inicio}</button></div><div class="afi"><img alt="${esc(y ? `${t.rey[pl]}: ${y}` : t.ningunoT)}" src="${img}"></div></div><div class="pie bl"><button class="bt ot">${t.otra}</button><button class="bt cl ma">${t.mandar}</button></div>`, 0);
    if (nuevo) k.flash(); if (!nuevo) k.vuelve(arma); q('.in').onclick = k.inicio; q('.ot').onclick = () => { son.tic(); nuevo ? juega(z.g) : arma(); }; q('.ma').onclick = () => { son.tic(); k.manda(() => y ? f(t.msj[pl], { y, p: t.penas[z.p] }) : t.ningunoT, img, false, null); };
  }
  // La foto del grupo: arriba quien más cayó, abajo un premio para cada persona.
  async function cartel(z, y, pl) {
    const W = 1080, H = 1440, c = document.createElement('canvas'), g = c.getContext('2d'), K = '#17150F', tit = k.fuente(), cu = 'Albert,"Apple SD Gothic Neo","Noto Sans KR",sans-serif', N = z.g.length, cols = N > 4 ? 2 : 1, filas = Math.ceil(N / cols);
    await Promise.all([document.fonts.load(`${tit[0]} 90px ${tit[1]}`, X.marca + y), document.fonts.load('800 40px Albert')]); c.width = W; c.height = H;
    const pon = (s, x, yy, max, z0, fam) => { let s0 = z0; do g.font = fam(s0--); while (g.measureText(s).width > max && s0 > 18); g.fillText(s, x, yy); }, T = z0 => `${tit[0]} ${z0}px ${tit[1]}`, A = z0 => `800 ${z0}px ${cu}`;
    g.fillStyle = COL[3]; g.fillRect(0, 0, W, H); g.fillStyle = '#17150f22'; for (let yy = 0; yy < 560; yy += 18) for (let x = (yy / 18 % 2) * 9; x < W; x += 18) { g.beginPath(); g.arc(x, yy, 2 + 4 * yy / 560, 0, 7); g.fill(); }
    // quien más cayó
    const R = z.reyes.length ? z.reyes.slice(0, 3) : z.g.map((_, j) => j).slice(0, 3), an = R.length === 1 ? 470 : R.length === 2 ? 400 : 330;
    for (const [n, j] of R.entries()) g.drawImage(await k.imagen(cabeza(z.g[j], z.reyes.length ? 'SmileLol' : 'Cute').replace('<svg ', '<svg width="680" height="680" ')), W / 2 - an * R.length / 2 + n * an, 540 - an, an, an);
    g.fillStyle = K; g.fillRect(0, 536, W, 9); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = A(38); const et = X.marca, w = g.measureText(et).width + 48; g.beginPath(); g.roundRect(30, 30, w + 14, 74, 20); g.fill(); g.fillStyle = COL[0]; g.beginPath(); g.roundRect(37, 37, w, 60, 15); g.fill(); g.fillStyle = K; g.fillText(et, 61, 80);
    g.fillStyle = '#fff'; g.fillRect(0, 545, W, H); g.fillStyle = K; g.textAlign = 'center'; if (y) { g.font = A(40); g.fillText(t.rey[pl], W / 2, 612); pon(y, W / 2, 706, 960, 96, T); } else pon(t.ningunoT, W / 2, 680, 960, 96, T);
    // los premios
    const y0 = 748, alto = (H - 150 - y0) / filas, an2 = (W - 60 - (cols - 1) * 20) / cols, lado = Math.min(alto - 18, cols > 1 ? 100 : 128);
    for (let j = 0; j < N; j++) {
      const x = 30 + (j % cols) * (an2 + 20), yy = y0 + Math.floor(j / cols) * alto; g.fillStyle = K; g.beginPath(); g.roundRect(x, yy, an2, alto - 12, 24); g.fill(); g.fillStyle = COL[z.premio[j] == null ? 0 : clase(z.premio[j])]; g.beginPath(); g.roundRect(x + 5, yy + 5, an2 - 10, alto - 22, 19); g.fill();
      g.drawImage(await k.imagen(cabeza(z.g[j], z.premio[j] == null ? 'Cute' : 'Cheeky').replace('<svg ', '<svg width="680" height="680" ')), x + 12, yy + (alto - 12 - lado) / 2, lado, lado);
      g.fillStyle = K; g.textAlign = 'left'; const xt = x + lado + (cols > 1 ? 16 : 26), mx = an2 - lado - (cols > 1 ? 28 : 44), m = yy + (alto - 12) / 2; pon(titulo(z, j), xt, m + 2, mx, 46, T); pon([z.g[j].n, (z.veces[j] || !z.ojo[j]) && t.puntos(z.veces[j]), z.ojo[j] && z.premio[j] != null && t.listillo].filter(Boolean).join(' · '), xt, m + 48, mx, 40, A);
    }
    g.fillStyle = K; g.fillRect(0, H - 128, W, 128); g.fillStyle = '#fff'; g.textAlign = 'center'; pon(y ? f(t.pie, { p: t.penas[z.p] }) : X.lema, W / 2, H - 48, 980, 48, A);
    return c;
  }
  previo ? juega(previo.g, previo) : arma();
}
