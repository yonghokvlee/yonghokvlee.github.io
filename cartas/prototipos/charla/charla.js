import { $, h, cara, carga, son } from './base.js';
import { gente } from './gente.js';
import { H } from './historia.js';
gente.jiu = ['Device ShortMessy Cheeky', [48,55,747,1110]]; gente.jiuB = ['Sweater ShortMessy Fear', [48,55,800,1110]]; gente.jiuC = ['Whatever ShortMessy SmileLol', [-89,40,1165,1130]]; gente.jiuA = ['Explaining ShortMessy Awe', [48,55,747,1110]]; gente.minseo = gente.vida2; gente.haneul = gente.adulto0;
const AV = { 지우: 'jiu', 민서: 'minseo', 하늘: 'haneul' }, won = n => (n > 0 ? '+' : n < 0 ? '-' : '') + Math.abs(n).toLocaleString('ko') + '원';
const vistos = new Set((() => { try { return JSON.parse(localStorage.getItem('fin') || '[]'); } catch { return []; } })());
let turno = 0, prisa = null;
// Una pausa que se acorta si la persona toca la pantalla.
const pausa = ms => new Promise(r => { const t = setTimeout(fin, ms); function fin() { clearTimeout(t); prisa = null; r(); } prisa = fin; });
$.addEventListener('pointerdown', e => { if (!e.target.closest('button')) prisa?.(); });
const av = (q, no) => `<span class="av ${no ? 'no' : ''}">${cara(AV[q], 1)}</span>`;
gente.viaje = ['StripedShirt ShortMessy SmileLol SunglassWayfarer', [48,55,747,1110]];
// Las fotos del viaje: el mismo Jiu, con lentes de sol, y los amigos que "no estaban" en la conversación.
const fotos = () => `<div class="fot"><span class="mar">${cara('viaje', 1.25)}</span><span class="sol">${cara('minseo', 1.1)}${cara('haneul', 1.1)}</span></div>`;
const S = { ant: '', debe: H.deuda };
function burbuja(ch, cl, x, q = '', crudo = false) { const d = document.createElement('div'); d.className = 'fi ' + cl; d.dataset.q = q; const de = q || (cl.includes('yo') ? 'yo' : 'otro'), rep = S.ant === de; S.ant = de; d.innerHTML = (/yo|der/.test(cl) ? '' : av(q || H.quien, rep)) + `<div>${q && !rep ? `<p class="nom">${q}</p>` : ''}${crudo ? x : `<div class="glo">${h(x)}</div>`}</div>`; ch.append(d); ch.scrollTop = 1e6; return d; }
const aviso = (ch, x) => { const d = document.createElement('p'); d.className = 'avis'; d.textContent = x; ch.append(d); ch.scrollTop = 1e6; S.ant = ''; };
const dinero = n => `<div class="din ${n < 0 ? 'mal' : ''}"><small>${n < 0 ? '내가 보냄' : '받은 돈'}</small><b>${Math.abs(n).toLocaleString('ko')}원</b></div>`;
const puntos = ch => { const d = burbuja(ch, '', '<div class="glo pun"><i></i><i></i><i></i></div>', '', true); return d; };
async function escribe(ch, l, yo) {
  for (const x of l) { if (yo !== turno) return;
    if (x[0] === '@') { await pausa(500); aviso(ch, x.slice(1)); if (/뒤|날|요일/.test(x)) { const t = document.querySelector('time'); if (t) t.textContent = x.includes('시간') ? '밤 11:52' : x.includes('5분') ? '밤 9:58' : x.slice(1).replace(' 저녁', ''); } await pausa(750); continue; }
    if (x[0] === '$') { await pausa(650); const n = +x.slice(1); burbuja(ch, n < 0 ? 'yo' : '', dinero(n), '', true); S.debe -= n; const d = document.querySelector('.top small'); if (d) d.textContent = S.debe > 0 ? `나한테 갚을 돈 ${S.debe.toLocaleString('ko')}원` : '다 갚았어'; son.bien(); navigator.vibrate?.(40); await pausa(700); continue; }
    const an = S.ant, p = puntos(ch); await pausa(x === '~' ? 1100 : x === '#fotos' ? 500 : 420 + Math.min(x.length, 26) * 34); p.remove(); S.ant = an; if (yo !== turno) return;
    if (x === '~') { await pausa(550); continue; }
    if (x === '#fotos') burbuja(ch, '', fotos(), '', true);
    else if (x.startsWith('x|')) { const b = burbuja(ch, 'fil', x.slice(2)); son.sello(); await pausa(2600); if (yo !== turno) return; b.className = 'fi bor'; b.querySelector('.glo').textContent = '삭제된 메시지입니다'; son.sale(); await pausa(700); continue; }
    else burbuja(ch, '', x);
    son.msj(); await pausa(220); }
}
const menu = (el, o) => new Promise(r => { el.innerHTML = o.map(([x], i) => `<button class="op ${x[0] === '*' ? 'nada' : x === 'CAP' ? 'cap' : ''}" data-i="${i}">${x === 'CAP' ? `<small>캡처 보내기</small>"${h(mem.cap.t)}"` : h(x.replace('*', ''))}</button>`).join(''); const c = document.querySelector('.chat'); if (c) c.scrollTop = 1e6; el.querySelectorAll('.op').forEach(b => b.onclick = () => { el.innerHTML = ''; r(o[+b.dataset.i]); }); });
const toca = (s = '.bt') => new Promise(r => document.querySelector(s).onclick = () => { son.tic(); r(); });
const pantalla = () => { $.innerHTML = `<div class="top">${av(H.quien)}<span><b>${H.quien}</b><small>나한테 갚을 돈 ${H.deuda.toLocaleString('ko')}원</small></span><time>밤 9:41</time></div><div class="chat"></div><div class="ops"></div>`; S.ant = ''; S.debe = H.deuda; return [document.querySelector('.chat'), document.querySelector('.ops')]; };
async function responde(ch, op, o, R) { const e = await menu(op, o); R.push(e); if (e[0][0] !== '*') { const b = e[0] === 'CAP' ? burbuja(ch, 'yo', `<div class="cpt"><small>${H.sala}</small><b>${mem.cap.q}</b>${h(mem.cap.t)}</div>`, '', true) : burbuja(ch, 'yo', e[0]); b.insertAdjacentHTML('beforeend', '<i class="uno">1</i>'); son.sale(); await pausa(520); b.querySelector('.uno')?.remove(); } else { aviso(ch, '읽음'); await pausa(300); } await pausa(260); return e; }

async function sala(ch, l, yo, vel = 1) { for (const x of l) { if (yo !== turno) return; if (x[0] === '@') { aviso(ch, x.slice(1)); await pausa(700); continue; } const [q, m] = x.split('|'); await pausa((330 + Math.min(m.length, 30) * 30) * vel); burbuja(ch, q === H.quien ? 'der' : '', m, q).dataset.t = m; son.msj(); } }
const cuarto = (b, sub) => { $.innerHTML = `<div class="osc"><div class="top"><span><b>${H.sala}</b><small>${sub}</small></span></div><div class="chat"></div><div class="pieb">${b ? `<button class="bt" hidden>${b}</button>` : ''}</div></div>`; S.ant = ''; return document.querySelector('.chat'); };
let mem = null;
// Se puede guardar una sola captura del cuarto. De eso depende con qué se vuelve al chat.
const captura = (ch, base, cap) => new Promise(r => { document.querySelector('.pieb').innerHTML = '<p class="pg">캡처는 한 장만.<br>어떤 말을 찍을래?</p>'; const l = [...ch.querySelectorAll('.fi')]; l.forEach((d, i) => { const k = i - base; if (cap.includes(k)) { d.classList.add('foto'); const b = d.querySelector('.glo'); b.setAttribute('role', 'button'); b.tabIndex = 0; b.onclick = () => { son.tic(); navigator.vibrate?.(30); ch.closest('.osc').classList.add('flash'); setTimeout(() => r({ k, q: d.dataset.q || '', t: d.dataset.t }), 420); }; } else d.classList.add('apag'); }); l.find((d, i) => cap.includes(i - base))?.scrollIntoView({ block: 'center', behavior: 'smooth' }); });

async function partida(desde) {
  const yo = ++turno; let ch, op, id, ya = [];
  if (!desde) {
    const R = []; [ch, op] = pantalla(); id = 'ini';
    if (ult) aviso(ch, '석 달 뒤. 지우는 또 5만 원을 빌려 갔다.');
    while (!H.vias[id]) { const n = H.n[id]; await escribe(ch, id === 'ini' && ult ? ['야 ' + H.f[ult].alias, n.m[1]] : n.m, yo); if (yo !== turno) return; id = (await responde(ch, op, n.o, R))[2]; }
    const V = H.vias[id], ult2 = R.at(-1)[0].replace('*', ''); await escribe(ch, V.leak, yo); if (yo !== turno) return; const s = await responde(ch, op, H.n.s.o, []);
    const html = ch.innerHTML, hora = document.querySelector('time').textContent;
    $.innerHTML = `<div class="puer"><h1>지우 폰을<br>잠깐 훔쳐보자</h1><p>방금 그 톡을 보내려던 방이야. 너만 없는 방.</p><div class="ven">${cara('jiuB')}</div><button class="bt">몰래 보기</button></div>`; son.sello(); await toca();
    const c = cuarto('', '지우 폰을 몰래 보는 중'), pi = [`${H.quien}|${V.leak.find(x => x.startsWith('x|')).slice(2)}`, ...H.pillo[s[1]]]; await sala(c, [...pi, ...V.sala.map(x => x.replace('{x}', ult2))], yo, oidas.has(id) ? .3 : 1); oidas.add(id); await pausa(500);
    const cap = await captura(c, pi.length, V.cap); mem = { s: s[1], via: id, R, html, hora, cap };
  }
  const V = H.vias[mem.via]; [ch, op] = pantalla(); document.querySelector('time').textContent = mem.hora; ch.innerHTML = mem.html; ch.querySelectorAll('.fi').forEach(x => x.style.animation = 'none'); if (/삭제|읽음/.test(ch.lastElementChild.textContent) === false) S.ant = ''; aviso(ch, '지우는 네가 그 방까지 본 걸 모른다'); await pausa(400);
  let l = [...H.tapa[mem.s], ...V.pide], o = V.o, e; id = null;
  while (!H.f[id]) {
    await escribe(ch, l, yo); if (yo !== turno) return; e = await responde(ch, op, o, ya); id = e[2];
    if (e[0] === 'CAP' && mem.cap.k !== H.capOk[mem.via]) { l = V.falla; o = V.o.slice(1); id = null; } else if (H.n[id]) { l = H.n[id].m; o = H.n[id].o; }
  }
  const f = H.f[id]; if (f.sala) { const c = cuarto('어떻게 됐나 보기', '지우, 민서, 하늘, 나'); await sala(c, f.sala, yo); document.querySelector('.bt').hidden = false; await toca(); }
  else { await escribe(ch, f.m, yo); if (yo !== turno) return; op.innerHTML = '<button class="bt">어떻게 됐나 보기</button>'; await toca(); }
  final(id, mem.R[0], e);
}
let ult = null; const oidas = new Set();
const corto = g => (g > 0 ? '+' : g < 0 ? '−' : '') + (g ? Math.abs(g) / 10000 + '만' : '0원');
function final(id, pri, fi) {
  const f = H.f[id]; vistos.add(id); ult = id; try { localStorage.setItem('fin', JSON.stringify([...vistos])); } catch { }
  const ids = Object.keys(H.f), aqui = ids.filter(k => k[0] === mem.via), falta = aqui.some(k => !vistos.has(k)), cita = x => x[0] === 'CAP' ? '(캡처를 보냈다)' : x[0][0] === '*' ? '(읽고 답을 안 했다)' : `"${x[0]}"`; S.ant = '';
  const epi = document.createElement('div'); f.e.forEach(x => { if (x[0] === '@') aviso(epi, x.slice(1)); else { const [q, m] = x.split('|'); burbuja(epi, q === H.quien ? 'der' : '', m, q); } });
  $.innerHTML = `<div class="fin" style="--c:${f.g > 0 ? 'var(--lima)' : f.g < 0 ? 'var(--sal)' : 'var(--cielo)'}"><div class="fcab"><p class="mon">${f.g ? won(f.g) : '0원'}</p><h1>${h(f.t)}</h1>${cara('jiu' + f.cara)}</div><div class="cue"><h2>${h(f.tipo)}</h2><p class="l">${h(f.txt)}</p>
  <div class="ali">${av(H.quien)}<span><small>지우 폰에 저장된 네 이름</small><b>${h(f.alias)}</b></span></div>
  <div class="dij"><span><small>처음에 너는</small>${h(cita(pri))}</span><span><small>마지막에 너는</small>${h(cita(fi))}</span></div>
  <div class="epi"><b>그 시각, 그 방</b>${epi.innerHTML}</div><h2 class="chi">첫 답을 바꾸면 방에서 하는 얘기도 달라져</h2>${Object.entries(H.vias).filter(([v]) => v === mem.via).map(([v, x]) => `<p class="p">${x.nom}</p><div class="fis">${ids.filter(k => k[0] === v).map(k => `<span class="${vistos.has(k) ? 'si' : ''} ${H.f[k].g < 0 ? 'mal' : H.f[k].g ? '' : 'cer'} ${k === id ? 'aho' : ''}">${vistos.has(k) ? `${H.f[k].nom}<small>${corto(H.f[k].g)}</small>` : '?'}</span>`).join('')}</div>`).join('')}</div></div>
  <div class="fijo"><button class="bt pri">${falta ? '마지막에 다르게 말해 보기' : '첫 답부터 다르게 해 보기'}</button><div class="doz"><button class="bt cl seg">${falta ? '처음부터 다시' : '마지막만 다시'}</button><button class="bt cl man">친구한테 보내기</button></div></div>`;
  if (f.g > 0) son.bien(); else son.sello(); const q = s => document.querySelector(s); q('.pri').onclick = () => partida(falta); q('.seg').onclick = () => partida(!falta);
  q('.man').onclick = () => { const t = `지우 폰에 저장된 내 이름: ${f.alias}\n5만 원 빌려 간 친구한테 톡이 왔는데 나는 ${f.g ? won(f.g) : '0원'}. 너는 받아 낼 수 있어?`; const v = document.createElement('div'); v.className = 'velo'; v.innerHTML = `<div class="hoja"><p class="p">이렇게 보내져</p><div class="fi yo"><div><div class="glo">${h(t).replace('\n', '<br>')}</div></div></div><a class="bt" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(t)}">WhatsApp으로 보내기</a><button class="bt cop">글 복사해서 카톡에 붙이기</button><button class="bt cl">닫기</button></div>`; $.append(v); v.onclick = async e => { if (e.target.matches('.cop')) { try { await navigator.clipboard.writeText(t); e.target.textContent = '복사했어'; } catch { e.target.textContent = '복사가 막혀 있어. 위 글을 길게 눌러 줘'; } } else if (e.target === v || e.target.matches('button')) v.remove(); }; };
}
await carga(['viaje', 'jiu', 'jiuA', 'jiuB', 'jiuC', 'minseo', 'haneul']);
$.innerHTML = `<div class="por"><h1>${H.titulo}</h1><p class="sub">${H.sub}</p><div class="esce"><p class="avi">야</p><p class="avi">살아 있냐ㅋㅋ</p>${cara('jiu')}</div><button class="bt">톡 열기</button></div>`;
await toca(); partida();
